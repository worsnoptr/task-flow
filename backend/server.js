const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database connection
const dbPath = path.join(__dirname, 'taskflow.db');
const db = new Database(dbPath);

// Helper function to add task history
function addHistory(taskId, action, oldValue, newValue, user) {
  const stmt = db.prepare(`
    INSERT INTO task_history (task_id, action, old_value, new_value, user, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  stmt.run(taskId, action, oldValue, newValue, user, Date.now());
}

// API Routes

// Get all tasks (excluding archived)
app.get('/api/tasks', (req, res) => {
  try {
    const { status, includeArchived } = req.query;
    let query = 'SELECT * FROM tasks WHERE archived = 0';
    const params = [];

    if (includeArchived === 'true') {
      query = 'SELECT * FROM tasks';
    }

    if (status) {
      query += includeArchived === 'true' ? ' WHERE status = ?' : ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const tasks = stmt.all(...params);
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Get a single task by ID
app.get('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
    const task = stmt.get(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// Get task history
app.get('/api/tasks/:id/history', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM task_history WHERE task_id = ? ORDER BY timestamp DESC');
    const history = stmt.all(id);
    res.json(history);
  } catch (error) {
    console.error('Error fetching task history:', error);
    res.status(500).json({ error: 'Failed to fetch task history' });
  }
});

// Create a new task
app.post('/api/tasks', (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const id = uuidv4();
    const now = Date.now();

    const stmt = db.prepare(`
      INSERT INTO tasks (id, title, description, status, created_at, updated_at)
      VALUES (?, ?, ?, 'todo', ?, ?)
    `);

    stmt.run(id, title, description || '', now, now);
    addHistory(id, 'created', null, 'todo', 'system');

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task status
app.patch('/api/tasks/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, user } = req.body;

    const validStatuses = ['todo', 'in-progress', 'done'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const stmt = db.prepare('UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?');
    stmt.run(status, Date.now(), id);

    addHistory(id, 'status_changed', currentTask.status, status, user || 'anonymous');

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task status:', error);
    res.status(500).json({ error: 'Failed to update task status' });
  }
});

// Claim a task
app.patch('/api/tasks/:id/claim', (req, res) => {
  try {
    const { id } = req.params;
    const { assignee } = req.body;

    if (!assignee) {
      return res.status(400).json({ error: 'Assignee is required' });
    }

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const stmt = db.prepare('UPDATE tasks SET assignee = ?, updated_at = ? WHERE id = ?');
    stmt.run(assignee, Date.now(), id);

    addHistory(id, 'claimed', currentTask.assignee, assignee, assignee);

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error claiming task:', error);
    res.status(500).json({ error: 'Failed to claim task' });
  }
});

// Archive a task
app.patch('/api/tasks/:id/archive', (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req.body;

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const stmt = db.prepare('UPDATE tasks SET archived = 1, updated_at = ? WHERE id = ?');
    stmt.run(Date.now(), id);

    addHistory(id, 'archived', '0', '1', user || 'anonymous');

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error archiving task:', error);
    res.status(500).json({ error: 'Failed to archive task' });
  }
});

// Unarchive a task
app.patch('/api/tasks/:id/unarchive', (req, res) => {
  try {
    const { id } = req.params;
    const { user } = req.body;

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const stmt = db.prepare('UPDATE tasks SET archived = 0, updated_at = ? WHERE id = ?');
    stmt.run(Date.now(), id);

    addHistory(id, 'unarchived', '1', '0', user || 'anonymous');

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error unarchiving task:', error);
    res.status(500).json({ error: 'Failed to unarchive task' });
  }
});

// Update task details
app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, user } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const stmt = db.prepare('UPDATE tasks SET title = ?, description = ?, updated_at = ? WHERE id = ?');
    stmt.run(title, description || '', Date.now(), id);

    if (currentTask.title !== title) {
      addHistory(id, 'title_changed', currentTask.title, title, user || 'anonymous');
    }
    if (currentTask.description !== (description || '')) {
      addHistory(id, 'description_changed', currentTask.description, description || '', user || 'anonymous');
    }

    const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;

    const currentTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    db.prepare('DELETE FROM task_history WHERE task_id = ?').run(id);
    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Start server
app.listen(PORT, () => {
  console.log(`TaskFlow Backend Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.close();
  process.exit(0);
});
