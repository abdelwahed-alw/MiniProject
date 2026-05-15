const express = require('express');
const { getTasks, addTask, editTask, removeTask } = require('../controllers/taskController');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);
router.get('/', getTasks);
router.post('/', addTask);
router.put('/:id', editTask);
router.delete('/:id', removeTask);

module.exports = router;
