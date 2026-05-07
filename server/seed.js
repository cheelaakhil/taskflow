#!/usr/bin/env node
/**
 * Seed script — creates demo admin + member accounts + sample project + tasks
 * Run: node server/seed.js
 */
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

async function seed() {
  console.log('🌱 Seeding demo data...');

  // Clear existing demo data
  const adminEmail = 'admin@demo.com';
  const memberEmail = 'member@demo.com';

  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  const existingMember = db.prepare('SELECT id FROM users WHERE email = ?').get(memberEmail);

  let adminId = existingAdmin?.id;
  let memberId = existingMember?.id;

  if (!adminId) {
    adminId = uuidv4();
    const hash = await bcrypt.hash('demo123', 10);
    db.prepare('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)').run(adminId, 'Alex Admin', adminEmail, hash, 'admin');
    console.log('✓ Created admin@demo.com (pw: demo123)');
  }

  if (!memberId) {
    memberId = uuidv4();
    const hash = await bcrypt.hash('demo123', 10);
    db.prepare('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)').run(memberId, 'Morgan Member', memberEmail, hash, 'member');
    console.log('✓ Created member@demo.com (pw: demo123)');
  }

  // Create sample project
  const existingProject = db.prepare("SELECT id FROM projects WHERE name = 'Product Launch Q1'").get();
  if (!existingProject) {
    const projectId = uuidv4();
    db.prepare('INSERT INTO projects (id, name, description, owner_id, color) VALUES (?, ?, ?, ?, ?)').run(
      projectId, 'Product Launch Q1', 'Coordinate all tasks for the Q1 product launch', adminId, '#7c6fff'
    );
    db.prepare('INSERT INTO project_members (id, project_id, user_id, role) VALUES (?, ?, ?, ?)').run(uuidv4(), projectId, adminId, 'admin');
    db.prepare('INSERT INTO project_members (id, project_id, user_id, role) VALUES (?, ?, ?, ?)').run(uuidv4(), projectId, memberId, 'member');

    const tasks = [
      { title: 'Design landing page mockups', status: 'done', priority: 'high', assignee: memberId },
      { title: 'Set up CI/CD pipeline', status: 'done', priority: 'medium', assignee: adminId },
      { title: 'Write API documentation', status: 'in_progress', priority: 'medium', assignee: memberId },
      { title: 'Implement user authentication', status: 'in_progress', priority: 'urgent', assignee: adminId },
      { title: 'Create email templates', status: 'todo', priority: 'low', assignee: memberId },
      { title: 'Performance testing', status: 'todo', priority: 'high', assignee: null },
      { title: 'Beta user onboarding flow', status: 'review', priority: 'high', assignee: memberId },
    ];

    const twoWeeksAgo = new Date(); twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 7);

    const dueDates = [twoWeeksAgo, yesterday, nextWeek, nextWeek, null, nextWeek, yesterday];

    tasks.forEach((t, i) => {
      db.prepare(`
        INSERT INTO tasks (id, title, status, priority, project_id, assignee_id, reporter_id, due_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(uuidv4(), t.title, t.status, t.priority, projectId, t.assignee, adminId, dueDates[i] ? dueDates[i].toISOString().split('T')[0] : null);
    });

    console.log(`✓ Created project "Product Launch Q1" with ${tasks.length} tasks`);
  }

  console.log('\n✅ Seed complete!');
  console.log('   admin@demo.com  / demo123  (Admin)');
  console.log('   member@demo.com / demo123  (Member)');
}

seed().catch(console.error);
