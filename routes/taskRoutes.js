const express = require('express');
const validateId = require('../middleware/validateId');
const { protect } = require('../middleware/authMiddleware');
const {
  createTask,
  getTasks,
  getOverdueTasks,
  getTask,
  updateTask,
  deleteTask,
  getStats,
} = require('../controllers/taskController');

const router = express.Router();

// Every task endpoint requires a valid JWT access token.
router.use(protect);

router.route('/').post(createTask).get(getTasks);
router.get('/stats', getStats); // must come before /:id
router.get('/overdue', getOverdueTasks); // must come before /:id
router
  .route('/:id')
  .all(validateId)
  .get(getTask)
  .patch(updateTask)
  .delete(deleteTask);

module.exports = router;
