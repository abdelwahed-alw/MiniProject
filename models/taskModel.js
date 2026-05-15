const { readTasks, writeTasks } = require('./db');

const getUserTasks = (userId) => {
  const tasks = readTasks();
  return tasks.filter(t => t.userId === userId);
};

const createTask = (userId, title, description = '') => {
  const tasks = readTasks();
  const newTask = {
    id: Date.now().toString(),
    userId,
    title,
    description,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  tasks.push(newTask);
  writeTasks(tasks);
  return newTask;
};

const updateTask = (taskId, userId, updates) => {
  const tasks = readTasks();
  const taskIndex = tasks.findIndex(t => t.id === taskId && t.userId === userId);
  if (taskIndex === -1) return null;

  tasks[taskIndex] = { ...tasks[taskIndex], ...updates, updatedAt: new Date().toISOString() };
  writeTasks(tasks);
  return tasks[taskIndex];
};

const deleteTask = (taskId, userId) => {
  const tasks = readTasks();
  const filtered = tasks.filter(t => !(t.id === taskId && t.userId === userId));
  if (filtered.length === tasks.length) return false;
  writeTasks(filtered);
  return true;
};

module.exports = { getUserTasks, createTask, updateTask, deleteTask };
