const Task = require('../models/taskModel');

// Only these fields may be set by the client
const FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const pickFields = (body = {}) => {
  const data = {};
  FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  return data;
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: 'Task not found' });

const badRequest = (res, message) =>
  res.status(400).json({ success: false, message });

const createTask = async (req, res) => {
  const task = await Task.create(pickFields(req.body));
  res.status(201).json({ success: true, message: 'Task created', data: task });
};

const getTasks = async (req, res) => {
  const { status, priority, search, sort = 'latest' } = req.query;
  const filter = {};

  if (status !== undefined) {
    if (!Task.schema.path('status').enumValues.includes(status)) {
      return badRequest(res, 'Invalid status filter');
    }
    filter.status = status;
  }

  if (priority !== undefined) {
    if (!Task.schema.path('priority').enumValues.includes(priority)) {
      return badRequest(res, 'Invalid priority filter');
    }
    filter.priority = priority;
  }

  if (search !== undefined) {
    // Escape special characters so the text is searched literally
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: safe, $options: 'i' }; // i = ignore case
  }

  const sortOptions = {
    latest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    dueDate: { dueDate: 1 },
  };
  if (!Object.hasOwn(sortOptions, sort)) {
    return badRequest(res, 'Sort must be latest, oldest or dueDate');
  }

  const tasks = await Task.find(filter).sort(sortOptions[sort]);
  res.status(200).json({
    success: true,
    message: 'Tasks retrieved',
    count: tasks.length,
    data: tasks,
  });
};

const getTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);
  res.status(200).json({ success: true, message: 'Task retrieved', data: task });
};

const updateTask = async (req, res) => {
  const updates = pickFields(req.body);
  if (Object.keys(updates).length === 0) {
    return badRequest(res, 'Provide at least one field to update');
  }

  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);

  task.set(updates);
  await task.save(); // runs schema validation
  res.status(200).json({ success: true, message: 'Task updated', data: task });
};

const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFound(res);
  res.status(200).json({ success: true, message: 'Task deleted' });
};

const getStats = async (req, res) => {
  const [total, pending, inProgress, completed] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'Pending' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Completed' }),
  ]);
  res.status(200).json({
    success: true,
    message: 'Task summary retrieved',
    data: { total, pending, inProgress, completed },
  });
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask, getStats };
