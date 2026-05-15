const { readUsers, writeUsers } = require('./db');
const bcrypt = require('bcryptjs');

const createUser = async (email, password) => {
  const users = readUsers();
  const existing = users.find(u => u.email === email);
  if (existing) throw new Error('User already exists');

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now().toString(), email, password: hashedPassword };
  users.push(newUser);
  writeUsers(users);
  return { id: newUser.id, email: newUser.email };
};

const findUserByEmail = (email) => {
  const users = readUsers();
  return users.find(u => u.email === email);
};

module.exports = { createUser, findUserByEmail };
