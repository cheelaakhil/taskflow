import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';
import './TasksPage.css';

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', review: 'Review', done: 'Done' };

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [viewTask, setViewTask] = useState(null);
  const [editTask, setEditTask] = useState(null);

  const load = () => {
    const endpoint = user?.role === 'admin' ? '/tasks' : '/tasks/my';
    api(endpoint).then(setTasks).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    const updated = await api(`/tasks/${taskId}`, { method: 'PATCH', body: { status: newStatus } });
    setTasks(t => t.map(x => x.id === taskId ? updated : x));
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete task?')) return;
    await api(`/tasks/${taskId}`, { method: 'DELETE' });
    setTasks(t => t.filter(x => x.id !== taskId));
  };

  const filtered = tasks.filter(t => {
    const statusOk = filter === 'all' || t.status === filter;
    const priOk = priorityFilter === 'all' || t.priority === priorityFilter;
    return statusOk && priOk;
  });

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1>{user?.role === 'admin' ? 'All Tasks' : 'My Tasks'}</h1>
          <p className="subtitle">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Task</button>
      </div>

      <div className="tasks-filters">
        <div className="filter-group">
          <span className="filter-label">Status:</span>
          {['all', 'todo', 'in_progress', 'review', 'done'].map(s => (
            <button key={s} className={`filter-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
              {s === 'all' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Priority:</span>
          {['all', 'urgent', 'high', 'medium', 'low'].map(p => (
            <button key={p} className={`filter-btn ${priorityFilter === p ? 'active' : ''}`} onClick={() => setPriorityFilter(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty" style={{ height: '50vh' }}>
          <span className="empty-icon">◻</span>
          <h3>No tasks found</h3>
          <p>Try adjusting your filters or create a new task</p>
        </div>
      ) : (
        <div className="tasks-list">
          {filtered.map(task => (
            <div key={task.id} className="task-card" onClick={() => setViewTask(task)}>
              <div className={`task-card-priority-bar priority-${task.priority}`} />
              <div className="task-card-body">
                <div className="task-card-main">
                  <div className="task-card-title">{task.title}</div>
                  {task.description && <div className="task-card-desc">{task.description}</div>}
                </div>
                <div className="task-card-meta">
                  <span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <span className="task-card-project" style={{ background: task.project_color + '18', color: task.project_color }}>
                    {task.project_name}
                  </span>
                  {task.assignee_name && (
                    <span className="task-card-assignee">👤 {task.assignee_name}</span>
                  )}
                  {task.due_date && (
                    <span className="task-card-due">📅 {new Date(task.due_date).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="task-card-actions" onClick={e => e.stopPropagation()}>
                <select
                  value={task.status}
                  onChange={e => handleStatusChange(task.id, e.target.value)}
                  className="status-select"
                  onClick={e => e.stopPropagation()}
                >
                  {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="icon-btn" onClick={() => { setViewTask(null); setEditTask(task); }}>✎</button>
                {(user?.role === 'admin' || task.reporter_id === user?.id) && (
                  <button className="icon-btn danger" onClick={() => handleDelete(task.id)}>✕</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <TaskModal
          onClose={() => setShowCreate(false)}
          onSaved={(t) => setTasks(prev => [t, ...prev])}
        />
      )}

      {editTask && (
        <TaskModal
          task={editTask}
          onClose={() => setEditTask(null)}
          onSaved={(t) => setTasks(prev => prev.map(x => x.id === t.id ? t : x))}
        />
      )}

      {viewTask && (
        <TaskDetailModal
          task={viewTask}
          onClose={() => setViewTask(null)}
          onStatusChange={handleStatusChange}
          isAdmin={user?.role === 'admin' || viewTask.reporter_id === user?.id}
          onEdit={(t) => { setViewTask(null); setEditTask(t); }}
        />
      )}
    </div>
  );
}
