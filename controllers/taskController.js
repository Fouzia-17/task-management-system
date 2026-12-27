const Task = require('../models/taskModel');

// Only these fields may be set by the client
const FIELDS = ['title', 'description', 'status', 'priority', 'category', 'dueDate'];
const CATEGORIES = Task.schema.path('category').enumValues;
const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1 },
};
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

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

const parsePositiveInteger = (value, fallback) => {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return NaN;
  return Number(value);
};

// Validates filter, search, sort and pagination query parameters.
// Returns { error } when a parameter is invalid, otherwise the query details.
const buildListQuery = (req, { overdueOnly = false } = {}) => {
  const { status, priority, category, search, sort = 'latest' } = req.query;
  const filter = {};

  if (!overdueOnly && status !== undefined) {
    if (!Task.schema.path('status').enumValues.includes(status)) {
      return { error: 'Invalid status filter' };
    }
    filter.status = status;
  }

  if (priority !== undefined) {
    if (!Task.schema.path('priority').enumValues.includes(priority)) {
      return { error: 'Invalid priority filter' };
    }
    filter.priority = priority;
  }

  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) {
      return { error: 'Invalid category filter. Allowed: General, Work, Personal, Study, Other' };
    }
    filter.category = category;
  }

  if (search !== undefined) {
    // Escape special characters so the text is searched literally
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: safe, $options: 'i' }; // i = ignore case
  }

  if (overdueOnly) {
    filter.dueDate = { $ne: null, $lt: new Date() };
    filter.status = { $ne: 'Completed' };
  }

  if (!Object.hasOwn(SORT_OPTIONS, sort)) {
    return { error: 'Sort must be latest, oldest or dueDate' };
  }

  const page = parsePositiveInteger(req.query.page, 1);
  if (!Number.isInteger(page) || page < 1) {
    return { error: 'Page must be a positive integer' };
  }

  const limit = parsePositiveInteger(req.query.limit, DEFAULT_LIMIT);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return { error: `Limit must be a positive integer between 1 and ${MAX_LIMIT}` };
  }

  return { filter, sort: SORT_OPTIONS[sort], page, limit };
};

const listTasks = async (req, res, { overdueOnly = false, message = 'Tasks retrieved' } = {}) => {
  const query = buildListQuery(req, { overdueOnly });
  if (query.error) return badRequest(res, query.error);

  const { filter, sort, page, limit } = query;
  const skip = (page - 1) * limit;
  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);

  return res.status(200).json({
    success: true,
    message,
    count: tasks.length,
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    data: tasks,
  });
};

const createTask = async (req, res) => {
  const task = await Task.create(pickFields(req.body));
  res.status(201).json({ success: true, message: 'Task created', data: task });
};

const getTasks = async (req, res) => listTasks(req, res);

const getOverdueTasks = async (req, res) =>
  listTasks(req, res, { overdueOnly: true, message: 'Overdue tasks retrieved' });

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
  const now = new Date();
  const overdueFilter = {
    dueDate: { $ne: null, $lt: now },
    status: { $ne: 'Completed' },
  };

  const [total, pending, inProgress, completed, overdue, priorityRows, categoryRows] =
    await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'In Progress' }),
      Task.countDocuments({ status: 'Completed' }),
      Task.countDocuments(overdueFilter),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

  const byPriority = { Low: 0, Medium: 0, High: 0 };
  priorityRows.forEach((row) => {
    if (Object.hasOwn(byPriority, row._id)) byPriority[row._id] = row.count;
  });

  const byCategory = { General: 0, Work: 0, Personal: 0, Study: 0, Other: 0 };
  categoryRows.forEach((row) => {
    if (Object.hasOwn(byCategory, row._id)) byCategory[row._id] = row.count;
  });

  res.status(200).json({
    success: true,
    message: 'Task summary retrieved',
    data: { total, pending, inProgress, completed, overdue, byPriority, byCategory },
  });
};

module.exports = {
  createTask,
  getTasks,
  getOverdueTasks,
  getTask,
  updateTask,
  deleteTask,
  getStats,
};
