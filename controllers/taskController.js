const { getUserTasks, createTask, updateTask, deleteTask } = require('../models/taskModel');

const getTasks = (req, res) => {
  let tasks = getUserTasks(req.userId);

  if (req.query.completed !== undefined) {
    const completed = req.query.completed === 'true';
    tasks = tasks.filter(t => t.completed === completed);
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const start = (page - 1) * limit;
  const paginatedTasks = tasks.slice(start, start + limit);

  res.json({ tasks: paginatedTasks, total: tasks.length, page, limit });
};

const addTask = (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const task = createTask(req.userId, title, description);
  res.status(201).json(task);
};

const editTask = (req, res) => {
  const { id } = req.params;
  const { title, description, completed } = req.body;
  const updated = updateTask(id, req.userId, { title, description, completed });
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
};

const removeTask = (req, res) => {
  const { id } = req.params;
  const deleted = deleteTask(id, req.userId);
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
};

module.exports = { getTasks, addTask, editTask, removeTask };
