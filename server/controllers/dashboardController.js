const Task = require('../models/Task');

// @desc    Get dashboard metrics, statistics, and analytics
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    
    // Core statistics
    const totalTasks = await Task.countDocuments({ userId, archived: false });
    const completedTasks = await Task.countDocuments({ userId, status: 'Completed', archived: false });
    const pendingTasks = await Task.countDocuments({ userId, status: { $ne: 'Completed' }, archived: false });
    
    // Overdue tasks count
    const overdueTasks = await Task.countDocuments({
      userId,
      status: { $ne: 'Completed' },
      dueDate: { $lt: now },
      archived: false,
    });

    // High Priority Tasks count (High or Urgent)
    const highPriorityTasks = await Task.countDocuments({
      userId,
      priority: { $in: ['High', 'Urgent'] },
      archived: false,
    });

    // Percentages
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const pendingRate = totalTasks > 0 ? Math.round((pendingTasks / totalTasks) * 100) : 0;
    const overdueRate = totalTasks > 0 ? Math.round((overdueTasks / totalTasks) * 100) : 0;

    // Breakdown by Category
    const categoryAggregation = await Task.aggregate([
      { $match: { userId, archived: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    
    const categoryStats = {
      Personal: 0, Work: 0, Study: 0, Shopping: 0, Fitness: 0, Finance: 0, Travel: 0, Others: 0
    };
    categoryAggregation.forEach(item => {
      if (categoryStats.hasOwnProperty(item._id)) {
        categoryStats[item._id] = item.count;
      }
    });

    // Breakdown by Priority
    const priorityAggregation = await Task.aggregate([
      { $match: { userId, archived: false } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    
    const priorityStats = {
      Low: 0, Medium: 0, High: 0, Urgent: 0
    };
    priorityAggregation.forEach(item => {
      if (priorityStats.hasOwnProperty(item._id)) {
        priorityStats[item._id] = item.count;
      }
    });

    // Weekly activity trend (last 7 days)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    oneWeekAgo.setHours(0, 0, 0, 0);

    const recentTasks = await Task.find({
      userId,
      archived: false,
      $or: [
        { createdAt: { $gte: oneWeekAgo } },
        { completedAt: { $gte: oneWeekAgo } }
      ]
    });

    // Generate last 7 days list
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
      const dayStart = new Date(d);
      dayStart.setHours(0,0,0,0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23,59,59,999);

      // Count created and completed on this specific day
      const createdCount = recentTasks.filter(t => t.createdAt >= dayStart && t.createdAt <= dayEnd).length;
      const completedCount = recentTasks.filter(t => t.completedAt && t.completedAt >= dayStart && t.completedAt <= dayEnd).length;

      weeklyActivity.push({
        day: dateString,
        created: createdCount,
        completed: completedCount,
      });
    }

    // Get 5 most recent tasks
    const topRecentTasks = await Task.find({ userId, archived: false })
      .sort({ createdAt: -1 })
      .limit(5);

    // Get 5 upcoming due tasks
    const upcomingTasks = await Task.find({
      userId,
      status: { $ne: 'Completed' },
      archived: false,
      dueDate: { $gte: now }
    })
      .sort({ dueDate: 1 })
      .limit(5);

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: {
        user: {
          name: req.user.name,
          role: req.user.role,
        },
        counts: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          overdue: overdueTasks,
          highPriority: highPriorityTasks,
        },
        rates: {
          completionRate,
          pendingRate,
          overdueRate,
        },
        categoryStats,
        priorityStats,
        weeklyActivity,
        recentTasks: topRecentTasks,
        upcomingTasks,
      },
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData };
