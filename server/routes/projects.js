const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticate, requireProjectAccess } = require('../middleware');

const router = express.Router();
router.use(authenticate);

// GET /api/projects - list projects for current user
router.get('/', (req, res) => {
  let projects;
  if (req.user.role === 'admin') {
    projects = db.prepare(`
      SELECT p.*, u.name as owner_name,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as task_count,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done') as done_count,
        (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as member_count
      FROM projects p
      JOIN users u ON p.owner_id = u.id
      ORDER BY p.created_at DESC
    `).all();
  } else {
    projects = db.prepare(`
      SELECT p.*, u.name as owner_name,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as task_count,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done') as done_count,
        (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as member_count,
        pm.role as my_role
      FROM projects p
      JOIN users u ON p.owner_id = u.id
      JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = ?
      ORDER BY p.created_at DESC
    `).all(req.user.id);
  }
  res.json(projects);
});

// POST /api/projects - create project (admin only)
router.post('/', (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can create projects' });
  }
  const { name, description, color = '#6366f1' } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });

  const id = uuidv4();
  db.prepare(
    'INSERT INTO projects (id, name, description, owner_id, color) VALUES (?, ?, ?, ?, ?)'
  ).run(id, name.trim(), description || '', req.user.id, color);

  // Add owner as admin member
  db.prepare(
    'INSERT INTO project_members (id, project_id, user_id, role) VALUES (?, ?, ?, ?)'
  ).run(uuidv4(), id, req.user.id, 'admin');

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  res.status(201).json(project);
});

// GET /api/projects/:projectId
router.get('/:projectId', requireProjectAccess, (req, res) => {
  const project = db.prepare(`
    SELECT p.*, u.name as owner_name
    FROM projects p JOIN users u ON p.owner_id = u.id
    WHERE p.id = ?
  `).get(req.params.projectId);
  const members = db.prepare(`
    SELECT u.id, u.name, u.email, u.role as system_role, pm.role as project_role
    FROM project_members pm JOIN users u ON pm.user_id = u.id
    WHERE pm.project_id = ?
  `).all(req.params.projectId);
  res.json({ ...project, members });
});

// PATCH /api/projects/:projectId
router.patch('/:projectId', requireProjectAccess, (req, res) => {
  if (req.user.role !== 'admin' && req.projectRole !== 'admin') {
    return res.status(403).json({ error: 'Only project admins can update the project' });
  }
  const { name, description, status, color } = req.body;
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.projectId);
  db.prepare(`
    UPDATE projects SET name=?, description=?, status=?, color=? WHERE id=?
  `).run(name || project.name, description ?? project.description, status || project.status, color || project.color, req.params.projectId);
  res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.projectId));
});

// DELETE /api/projects/:projectId (admin only)
router.delete('/:projectId', requireProjectAccess, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.projectId);
  res.json({ message: 'Project deleted' });
});

// POST /api/projects/:projectId/members
router.post('/:projectId/members', requireProjectAccess, (req, res) => {
  if (req.user.role !== 'admin' && req.projectRole !== 'admin') {
    return res.status(403).json({ error: 'Only project admins can add members' });
  }
  const { user_id, role = 'member' } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const existing = db.prepare(
    'SELECT id FROM project_members WHERE project_id = ? AND user_id = ?'
  ).get(req.params.projectId, user_id);
  if (existing) return res.status(409).json({ error: 'User already a member' });

  db.prepare(
    'INSERT INTO project_members (id, project_id, user_id, role) VALUES (?, ?, ?, ?)'
  ).run(uuidv4(), req.params.projectId, user_id, role);
  res.status(201).json({ message: 'Member added' });
});

// DELETE /api/projects/:projectId/members/:userId
router.delete('/:projectId/members/:userId', requireProjectAccess, (req, res) => {
  if (req.user.role !== 'admin' && req.projectRole !== 'admin') {
    return res.status(403).json({ error: 'Only project admins can remove members' });
  }
  db.prepare(
    'DELETE FROM project_members WHERE project_id = ? AND user_id = ?'
  ).run(req.params.projectId, req.params.userId);
  res.json({ message: 'Member removed' });
});

module.exports = router;
