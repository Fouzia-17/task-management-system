const express = require('express');
const validateId = require('../middleware/validateId');
const {
  createTask, getTasks, getTask, updateTask, deleteTask, getStats,
} = require('../controllers/taskController');

const router = express.Router();

router.route('/').post(createTask).get(getTasks);
router.get('/stats', getStats); // must come before /:id
router
  .route('/:id')
  .all(validateId)
  .get(getTask)
  .patch(updateTask)
  .delete(deleteTask);

module.exports = router;
