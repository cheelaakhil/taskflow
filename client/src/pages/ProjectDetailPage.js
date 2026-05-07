import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import './ProjectDetailPage.css';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: 'var(--text3)' },
  { key: 'in_progress', label: 'In Progress', color: 'var(--blue)' },
  { key: 'review', label: 'Review', color: 'var(--yellow)' },
  { key: 'done', label: 'Done', color: 'var(--green)' },
];

const PRIORITY_COLORS = { low: 'var(--text3)', medium: 'var(--blue)', high: 'var(--yellow)', urgent: 'var(--red)' };

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [viewTask, setViewTask] = useState(null);
  const [tab, setTab] = useState('board');
  const [allUsers, setAllUsers] = useState([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [addMemberId, setAddMemberId] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [p, t, u] = await Promise.all([
        api(`/projects/${id}`),
        api(`/tasks/project/${id}`),
        api('/auth/users'),
      ]);
      setProject(p);
      setTasks(t);
      setAllUsers(u);
    } catch (e) {
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const isAdmin = user?.role === 'admin' || project?.members?.find(m => m.id === user?.id)?.project_role === 'admin';

  const handleAddMember = async () => {
    try {
      await api(`/projects/${id}/members`, { method: 'POST', body: { user_id: addMemberId } });
      setAddMemberId('');
      setShowAddMember(false);
      load();
    } catch (e) { setError(e.message); }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    await api(`/projects/${id}/members/${userId}`, { method: 'DELETE' });
    load();
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api(`/tasks/${taskId}`, { method: 'DELETE' });
    setTasks(t => t.filter(x => x.id !== taskId));
  };

  const handleStatusChange = async (taskId, newStatus) => {
    const updated = await api(`/tasks/${taskId}`, { method: 'PATCH', body: { status: newStatus } });
    setTasks(t => t.map(x => x.id === taskId ? updated : x));
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  const tasksByStatus = {};
  COLUMNS.forEach(c => tasksByStatus[c.key] = tasks.filter(t => t.status === c.key));

  const nonMembers = allUsers.filter(u => !project?.members?.find(m => m.id === u.id));

  return (
    <div className="project-detail">
      <div className="project-detail-header">
        <div className="project-detail-info">
          <button className="back-btn" onClick={() => navigate('/projects')}>← Projects</button>
          <div className="project-detail-dot" style={{ background: project?.color }} />
          <h1>{project?.name}</h1>
          <span className={`badge badge-${project?.status}`}>{project?.status}</span>
        </div>
        <div className="project-detail-actions">
          {isAdmin && <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Task</button>}
        </div>
      </div>

      {project?.description && <p className="project-desc">{project.description}</p>}

      <div className="project-tabs">
        {['board', 'list', 'members'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'members' && <span className="tab-count">{project?.members?.length}</span>}
            {t === 'board' && <span className="tab-count">{tasks.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'board' && (
        <div className="kanban-board">
          {COLUMNS.map(col => (
            <div key={col.key} className="kanban-col">
              <div className="kanban-col-header">
                <div className="kanban-col-dot" style={{ background: col.color }} />
                <span className="kanban-col-label">{col.label}</span>
                <span className="kanban-col-count">{tasksByStatus[col.key].length}</span>
              </div>
              <div className="kanban-cards">
                {tasksByStatus[col.key].map(task => (
                  <div key={task.id} className="kanban-card" onClick={() => setViewTask(task)}>
                    <div className="kanban-card-priority" style={{ background: PRIORITY_COLORS[task.priority] }} />
                    <div className="kanban-card-title">{task.title}</div>
                    {task.description && <div className="kanban-card-desc">{task.description}</div>}
                    <div className="kanban-card-footer">
                      {task.assignee_name && (
                        <div className="kanban-assignee" title={task.assignee_name}>
                          {task.assignee_name[0].toUpperCase()}
                        </div>
                      )}
                      {task.due_date && (
                        <span className="kanban-due">{new Date(task.due_date).toLocaleDateString()}</span>
                      )}
                      <div className="kanban-card-actions" onClick={e => e.stopPropagation()}>
                        {isAdmin && (
                          <>
                            <button className="icon-btn" onClick={() => setEditTask(task)} title="Edit">✎</button>
                            <button className="icon-btn danger" onClick={() => handleDeleteTask(task.id)} title="Delete">✕</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {tasksByStatus[col.key].length === 0 && (
                  <div className="kanban-empty">No tasks</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'list' && (
        <div className="task-table-wrap">
          <table className="task-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No tasks yet</td></tr>
              ) : tasks.map(t => (
                <tr key={t.id} onClick={() => setViewTask(t)} style={{ cursor: 'pointer' }}>
                  <td className="task-table-title">{t.title}</td>
                  <td><span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                  <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                  <td className="task-table-assignee">{t.assignee_name || <span style={{ color: 'var(--text3)' }}>—</span>}</td>
                  <td>{t.due_date ? new Date(t.due_date).toLocaleDateString() : <span style={{ color: 'var(--text3)' }}>—</span>}</td>
                  {isAdmin && (
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="icon-btn" onClick={() => setEditTask(t)}>✎</button>
                        <button className="icon-btn danger" onClick={() => handleDeleteTask(t.id)}>✕</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'members' && (
        <div className="members-section">
          {isAdmin && (
            <div className="add-member-row">
              {showAddMember ? (
                <div className="add-member-form">
                  <select value={addMemberId} onChange={e => setAddMemberId(e.target.value)}>
                    <option value="">Select user…</option>
                    {nonMembers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                  </select>
                  {error && <span style={{ color: 'var(--red)', fontSize: 12 }}>{error}</span>}
                  <button className="btn btn-primary btn-sm" onClick={handleAddMember} disabled={!addMemberId}>Add</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowAddMember(false)}>Cancel</button>
                </div>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => setShowAddMember(true)}>+ Add Member</button>
              )}
            </div>
          )}
          <div className="members-grid">
            {project?.members?.map(m => (
              <div key={m.id} className="member-card">
                <div className="member-avatar">{m.name[0].toUpperCase()}</div>
                <div className="member-info">
                  <div className="member-name">{m.name}</div>
                  <div className="member-email">{m.email}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <span className={`badge badge-${m.project_role}`}>{m.project_role}</span>
                  {isAdmin && m.id !== user?.id && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleRemoveMember(m.id)}>Remove</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(showCreate || editTask) && (
        <TaskModal
          projectId={id}
          task={editTask}
          onClose={() => { setShowCreate(false); setEditTask(null); }}
          onSaved={(saved) => {
            if (editTask) setTasks(t => t.map(x => x.id === saved.id ? saved : x));
            else setTasks(t => [saved, ...t]);
          }}
        />
      )}

      {viewTask && (
        <TaskDetailModal
          task={viewTask}
          onClose={() => setViewTask(null)}
          onStatusChange={handleStatusChange}
          isAdmin={isAdmin}
          onEdit={(t) => { setViewTask(null); setEditTask(t); }}
        />
      )}
    </div>
  );
}
