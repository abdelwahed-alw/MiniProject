const fs = require('fs');
const path = require('path');

const usersPath = path.join(__dirname, '../data/users.json');
const tasksPath = path.join(__dirname, '../data/tasks.json');

if (!fs.existsSync(usersPath)) fs.writeFileSync(usersPath, '[]');
if (!fs.existsSync(tasksPath)) fs.writeFileSync(tasksPath, '[]');

const readUsers = () => JSON.parse(fs.readFileSync(usersPath));
const writeUsers = (data) => fs.writeFileSync(usersPath, JSON.stringify(data, null, 2));

const readTasks = () => JSON.parse(fs.readFileSync(tasksPath));
const writeTasks = (data) => fs.writeFileSync(tasksPath, JSON.stringify(data, null, 2));

module.exports = { readUsers, writeUsers, readTasks, writeTasks };
