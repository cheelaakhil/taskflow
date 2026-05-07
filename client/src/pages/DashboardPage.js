import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow, isPast, parseISO } from 'date-fns';
import './DashboardPage.css';

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', review: 'Review', done: 'Done' };
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api('/tasks/stats'),
      api('/tasks/my'),
      api('/tasks/overdue'),
      api('/projects'),
    ]).then(([s, my, od, pr]) => {
      setStats(s);
      setMyTasks(my.slice(0, 5));
      setOverdue(od.slice(0, 5));
      setProjects(pr.slice(0, 4));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  const statusMap = {};
  stats?.byStatus?.forEach(s => statusMap[s.status] = s.count);

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="subtitle">Here's what's happening across your workspace</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        {[
          { label: 'Total Tasks', value: stats?.total || 0, icon: '◻', color: 'var(--accent)' },
          { label: 'My Tasks', value: stats?.myTasks || 0, icon: '◈', color: 'var(--blue)' },
          { label: 'In Progress', value: statusMap['in_progress'] || 0, icon: '⟳', color: 'var(--yellow)' },
          { label: 'Overdue', value: stats?.overdue || 0, icon: '⚠', color: 'var(--red)' },
          { label: 'Completed', value: statusMap['done'] || 0, icon: '✓', color: 'var(--green)' },
          { label: 'Projects', value: projects?.length || 0, icon: '⬡', color: 'var(--accent2)' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ color: s.color, background: s.color + '18' }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="dashboard-grid">
        <div className="card">
          <h3 className="section-title">Task Status</h3>
          <div className="status-bars">
            {Object.entries(STATUS_LABELS).map(([key, label]) => {
              const count = statusMap[key] || 0;
              const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div className="status-bar-item" key={key}>
                  <div className="status-bar-header">
                    <span className={`badge badge-${key}`}>{label}</span>
                    <span className="status-bar-count">{count}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%` }} data-status={key} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent projects */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Projects</h3>
            <Link to="/projects" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {projects.length === 0 ? (
            <div className="empty"><span className="empty-icon">◈</span><p>No projects yet</p></div>
          ) : (
            <div className="project-list">
              {projects.map(p => {
                const pct = p.task_count ? Math.round((p.done_count / p.task_count) * 100) : 0;
                return (
                  <Link to={`/projects/${p.id}`} key={p.id} className="project-item">
                    <div className="project-dot" style={{ background: p.color }} />
                    <div className="project-item-body">
                      <div className="project-item-name">{p.name}</div>
                      <div className="project-progress-row">
                        <div className="mini-progress">
                          <div style={{ width: `${pct}%`, background: p.color }} />
                        </div>
                        <span>{pct}%</span>
                      </div>
                    </div>
                    <div className="project-item-count">{p.task_count} tasks</div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* My tasks */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Assigned to Me</h3>
            <Link to="/tasks" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {myTasks.length === 0 ? (
            <div className="empty"><span className="empty-icon">◻</span><p>No tasks assigned</p></div>
          ) : (
            <div className="task-list">
              {myTasks.map(t => (
                <div key={t.id} className="task-row">
                  <span className={`badge badge-${t.status}`}>{STATUS_LABELS[t.status]}</span>
                  <span className="task-row-title">{t.title}</span>
                  <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title" style={{ color: overdue.length ? 'var(--red)' : 'inherit' }}>
              ⚠ Overdue Tasks {overdue.length > 0 && `(${overdue.length})`}
            </h3>
          </div>
          {overdue.length === 0 ? (
            <div className="empty"><span className="empty-icon">✓</span><p>No overdue tasks!</p></div>
          ) : (
            <div className="task-list">
              {overdue.map(t => (
                <div key={t.id} className="task-row overdue-row">
                  <span className="task-row-title">{t.title}</span>
                  <span className="overdue-date">
                    {t.due_date ? formatDistanceToNow(parseISO(t.due_date), { addSuffix: true }) : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}
