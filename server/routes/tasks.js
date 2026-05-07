const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticate, requireProjectAccess } = require('../middleware');

const router = express.Router();
router.use(authenticate);

const taskQuery = `
  SELECT t.*,
    u1.name as assignee_name, u1.email as assignee_email,
    u2.name as reporter_name,
    p.name as project_name, p.color as project_color
  FROM tasks t
  LEFT JOIN users u1 ON t.assignee_id = u1.id
  LEFT JOIN users u2 ON t.reporter_id = u2.id
  LEFT JOIN projects p ON t.project_id = p.id
`;

// GET /api/tasks - all tasks for current user (dashboard)
router.get('/', (req, res) => {
  let tasks;
  if (req.user.role === 'admin') {
    tasks = db.prepare(taskQuery + ' ORDER BY t.created_at DESC').all();
  } else {
    tasks = db.prepare(
      taskQuery + `
      WHERE t.project_id IN (
        SELECT project_id FROM project_members WHERE user_id = ?
      )
      ORDER BY t.created_at DESC`
    ).all(req.user.id);
  }
  res.json(tasks);
});

// GET /api/tasks/my - tasks assigned to me
router.get('/my', (req, res) => {
  const tasks = db.prepare(taskQuery + ' WHERE t.assignee_id = ? ORDER BY t.due_date ASC').all(req.user.id);
  res.json(tasks);
});

// GET /api/tasks/overdue
router.get('/overdue', (req, res) => {
  const now = new Date().toISOString().split('T')[0];
  let tasks;
  if (req.user.role === 'admin') {
    tasks = db.prepare(
      taskQuery + ` WHERE t.due_date < ? AND t.status != 'done' ORDER BY t.due_date ASC`
    ).all(now);
  } else {
    tasks = db.prepare(
      taskQuery + `
      WHERE t.due_date < ? AND t.status != 'done'
      AND t.project_id IN (SELECT project_id FROM project_members WHERE user_id = ?)
      ORDER BY t.due_date ASC`
    ).all(now, req.user.id);
  }
  res.json(tasks);
});

// GET /api/tasks/stats - dashboard stats
router.get('/stats', (req, res) => {
  const now = new Date().toISOString().split('T')[0];
  let whereClause = req.user.role === 'admin'
    ? ''
    : `WHERE t.project_id IN (SELECT project_id FROM project_members WHERE user_id = '${req.user.id}')`;

  const total = db.prepare(`SELECT COUNT(*) as c FROM tasks t ${whereClause}`).get().c;
  const byStatus = db.prepare(`SELECT status, COUNT(*) as count FROM tasks t ${whereClause} GROUP BY status`).all();
  const byPriority = db.prepare(`SELECT priority, COUNT(*) as count FROM tasks t ${whereClause} GROUP BY priority`).all();
  const overdue = db.prepare(`SELECT COUNT(*) as c FROM tasks t ${whereClause} ${whereClause ? 'AND' : 'WHERE'} t.due_date < '${now}' AND t.status != 'done'`).get().c;
  const myTasks = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE assignee_id = ?`).get(req.user.id).c;

  res.json({ total, byStatus, byPriority, overdue, myTasks });
});

// GET /api/tasks/project/:projectId
router.get('/project/:projectId', requireProjectAccess, (req, res) => {
  const tasks = db.prepare(taskQuery + ' WHERE t.project_id = ? ORDER BY t.created_at DESC').all(req.params.projectId);
  res.json(tasks);
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { title, description, status = 'todo', priority = 'medium', project_id, assignee_id, due_date } = req.body;
  if (!title || !project_id) return res.status(400).json({ error: 'Title and project_id required' });

  // Verify access
  const member = req.user.role === 'admin'
    ? db.prepare('SELECT id FROM projects WHERE id = ?').get(project_id)
    : db.prepare('SELECT id FROM project_members WHERE project_id = ? AND user_id = ?').get(project_id, req.user.id);
  if (!member) return res.status(403).json({ error: 'No access to this project' });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, reporter_id, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, title.trim(), description || '', status, priority, project_id, assignee_id || null, req.user.id, due_date || null);

  const task = db.prepare(taskQuery + ' WHERE t.id = ?').get(id);
  res.status(201).json(task);
});

// GET /api/tasks/:taskId
router.get('/:taskId', (req, res) => {
  const task = db.prepare(taskQuery + ' WHERE t.id = ?').get(req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const comments = db.prepare(`
    SELECT tc.*, u.name as user_name FROM task_comments tc
    JOIN users u ON tc.user_id = u.id
    WHERE tc.task_id = ? ORDER BY tc.created_at ASC
  `).all(req.params.taskId);
  res.json({ ...task, comments });
});

// PATCH /api/tasks/:taskId
router.patch('/:taskId', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Members can only update their own tasks or assigned tasks; admins can update any
  if (req.user.role !== 'admin' && task.reporter_id !== req.user.id && task.assignee_id !== req.user.id) {
    const isMember = db.prepare('SELECT id FROM project_members WHERE project_id = ? AND user_id = ?').get(task.project_id, req.user.id);
    if (!isMember) return res.status(403).json({ error: 'No access' });
  }

  const { title, description, status, priority, assignee_id, due_date } = req.body;
  db.prepare(`
    UPDATE tasks SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      status = COALESCE(?, status),
      priority = COALESCE(?, priority),
      assignee_id = CASE WHEN ? IS NOT NULL THEN ? ELSE assignee_id END,
      due_date = CASE WHEN ? IS NOT NULL THEN ? ELSE due_date END,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(title || null, description || null, status || null, priority || null,
    assignee_id !== undefined ? assignee_id : null,
    assignee_id !== undefined ? assignee_id : null,
    due_date !== undefined ? due_date : null,
    due_date !== undefined ? due_date : null,
    req.params.taskId);

  const updated = db.prepare(taskQuery + ' WHERE t.id = ?').get(req.params.taskId);
  res.json(updated);
});

// DELETE /api/tasks/:taskId
router.delete('/:taskId', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (req.user.role !== 'admin' && task.reporter_id !== req.user.id) {
    return res.status(403).json({ error: 'Only the task reporter or admin can delete this task' });
  }
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.taskId);
  res.json({ message: 'Task deleted' });
});

// POST /api/tasks/:taskId/comments
router.post('/:taskId/comments', (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const id = uuidv4();
  db.prepare('INSERT INTO task_comments (id, task_id, user_id, content) VALUES (?, ?, ?, ?)').run(id, req.params.taskId, req.user.id, content);
  const comment = db.prepare(`
    SELECT tc.*, u.name as user_name FROM task_comments tc
    JOIN users u ON tc.user_id = u.id WHERE tc.id = ?
  `).get(id);
  res.status(201).json(comment);
});

module.exports = router;
