const Task = require('../models/Task');

// Helper to emit socket event
const emitTaskEvent = (req, eventType, data) => {
  const io = req.app.get('io');
  if (io) {
    // Send to the specific user room to prevent cross-user leak
    io.to(`user_${req.user.id}`).emit(eventType, data);
  }
};

// @desc    Get all tasks with search, filtering, sorting, and pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let query = { userId };

    // Search query
    const { search, category, priority, status, archived, dueDateStart, dueDateEnd, sortBy, page = 1, limit = 10 } = req.query;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { labels: { $regex: search, $options: 'i' } },
      ];
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Priority filter
    if (priority) {
      query.priority = priority;
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Archived filter
    if (archived === 'true') {
      query.archived = true;
    } else {
      query.archived = false;
    }

    // Date range filter
    if (dueDateStart || dueDateEnd) {
      query.dueDate = {};
      if (dueDateStart) {
        query.dueDate.$gte = new Date(dueDateStart);
      }
      if (dueDateEnd) {
        query.dueDate.$lte = new Date(dueDateEnd);
      }
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // Default: Newest first
    if (sortBy) {
      switch (sortBy) {
        case 'oldest':
          sortOptions = { createdAt: 1 };
          break;
        case 'dueDate':
          sortOptions = { dueDate: 1 };
          break;
        case 'alphabetical':
          sortOptions = { title: 1 };
          break;
        case 'recentlyUpdated':
          sortOptions = { updatedAt: -1 };
          break;
        case 'priority':
          // Custom sort on app level if needed, but in DB:
          // Low, Medium, High, Urgent is not alphanumeric, so we sort by priority field:
          sortOptions = { priority: 1 };
          break;
        default:
          sortOptions = { createdAt: -1 };
      }
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const totalTasks = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        tasks,
        pagination: {
          total: totalTasks,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(totalTasks / parseInt(limit)),
        },
      },
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Task retrieved successfully',
      data: task,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, status, labels, estimatedHours, dueDate, reminderDate } = req.body;

    const task = await Task.create({
      userId: req.user.id,
      title,
      description,
      category,
      priority,
      status,
      labels,
      estimatedHours,
      dueDate,
      reminderDate,
      completedAt: status === 'Completed' ? new Date() : undefined,
    });

    emitTaskEvent(req, 'task_created', task);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
      errors: null,
      statusCode: 201,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    const updates = req.body;
    
    // Set completedAt date if status is changing to Completed
    if (updates.status && updates.status === 'Completed' && task.status !== 'Completed') {
      updates.completedAt = new Date();
    } else if (updates.status && updates.status !== 'Completed') {
      updates.completedAt = null;
    }

    // Apply updates
    Object.keys(updates).forEach((key) => {
      task[key] = updates[key];
    });

    const updatedTask = await task.save();

    emitTaskEvent(req, 'task_updated', updatedTask);

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    emitTaskEvent(req, 'task_deleted', { id: req.params.id });

    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: null,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Patch task status
// @route   PATCH /api/tasks/:id/status
// @access  Private
const patchTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    task.status = status;
    if (status === 'Completed') {
      task.completedAt = new Date();
    } else {
      task.completedAt = null;
    }

    const updatedTask = await task.save();
    emitTaskEvent(req, 'task_updated', updatedTask);

    res.json({
      success: true,
      message: 'Task status updated successfully',
      data: updatedTask,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Archive task
// @route   PATCH /api/tasks/:id/archive
// @access  Private
const patchTaskArchive = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    task.archived = true;
    const updatedTask = await task.save();
    emitTaskEvent(req, 'task_updated', updatedTask);

    res.json({
      success: true,
      message: 'Task archived successfully',
      data: updatedTask,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Restore task from archive
// @route   PATCH /api/tasks/:id/restore
// @access  Private
const patchTaskRestore = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    task.archived = false;
    const updatedTask = await task.save();
    emitTaskEvent(req, 'task_updated', updatedTask);

    res.json({
      success: true,
      message: 'Task restored successfully',
      data: updatedTask,
      errors: null,
      statusCode: 200,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Duplicate task
// @route   POST /api/tasks/:id/duplicate
// @access  Private
const duplicateTask = async (req, res, next) => {
  try {
    const originalTask = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!originalTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        data: null,
        errors: null,
        statusCode: 404,
        timestamp: new Date().toISOString(),
      });
    }

    const duplicatedTask = await Task.create({
      userId: req.user.id,
      title: `${originalTask.title} (Copy)`,
      description: originalTask.description,
      category: originalTask.category,
      priority: originalTask.priority,
      status: originalTask.status === 'Completed' ? 'Pending' : originalTask.status, // default status back to Pending if copy of Completed
      labels: originalTask.labels,
      estimatedHours: originalTask.estimatedHours,
      dueDate: originalTask.dueDate,
      reminderDate: originalTask.reminderDate,
      archived: false,
      completedAt: null,
    });

    emitTaskEvent(req, 'task_created', duplicatedTask);

    res.status(201).json({
      success: true,
      message: 'Task duplicated successfully',
      data: duplicatedTask,
      errors: null,
      statusCode: 201,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  patchTaskStatus,
  patchTaskArchive,
  patchTaskRestore,
  duplicateTask,
};
