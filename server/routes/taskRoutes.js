const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  patchTaskStatus,
  patchTaskArchive,
  patchTaskRestore,
  duplicateTask,
} = require('../controllers/taskController');

const { protect } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/sanitize');
const { validateTask } = require('../validators/taskValidator');

// Apply protection to all task routes
router.use(protect);

// Task CRUD and custom status/archive/duplication routes
router.route('/')
  .get(getTasks)
  .post(sanitizeInput, validateTask, createTask);

router.route('/:id')
  .get(getTaskById)
  .put(sanitizeInput, validateTask, updateTask)
  .delete(deleteTask);

router.patch('/:id/status', sanitizeInput, patchTaskStatus);
router.patch('/:id/archive', patchTaskArchive);
router.patch('/:id/restore', patchTaskRestore);
router.post('/:id/duplicate', duplicateTask);

module.exports = router;
