const categories = ['Personal', 'Work', 'Study', 'Shopping', 'Fitness', 'Finance', 'Travel', 'Others'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const statuses = ['Pending', 'In Progress', 'Completed', 'Cancelled', 'Archived'];

const validateTask = (req, res, next) => {
  const { title, category, priority, status, estimatedHours, dueDate, reminderDate } = req.body;
  const errors = {};

  if (!title || title.trim() === '') {
    errors.title = 'Title is required';
  } else if (title.length > 100) {
    errors.title = 'Title cannot be longer than 100 characters';
  }

  if (category && !categories.includes(category)) {
    errors.category = `Category must be one of: ${categories.join(', ')}`;
  }

  if (priority && !priorities.includes(priority)) {
    errors.priority = `Priority must be one of: ${priorities.join(', ')}`;
  }

  if (status && !statuses.includes(status)) {
    errors.status = `Status must be one of: ${statuses.join(', ')}`;
  }

  if (estimatedHours !== undefined) {
    const hours = Number(estimatedHours);
    if (isNaN(hours) || hours < 0) {
      errors.estimatedHours = 'Estimated hours must be a non-negative number';
    }
  }

  if (dueDate) {
    const date = new Date(dueDate);
    if (isNaN(date.getTime())) {
      errors.dueDate = 'Due date must be a valid date';
    }
  }

  if (reminderDate) {
    const date = new Date(reminderDate);
    if (isNaN(date.getTime())) {
      errors.reminderDate = 'Reminder date must be a valid date';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    });
  }

  next();
};

module.exports = { validateTask };
