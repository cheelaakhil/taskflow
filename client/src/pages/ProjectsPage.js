import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import './ProjectsPage.css';

const COLORS = ['#7c6fff', '#42b8ff', '#22c984', '#f5c842', '#ff8c42', '#ff5b5b', '#a594ff', '#5bc8ff'];

function CreateProjectModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const p = await api('/projects', { method: 'POST', body: form });
      onCreated(p);
      onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>New Project</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label>Project Name</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Product Launch" required />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description..." />
          </div>
          <div className="field">
            <label>Color</label>
            <div className="color-picker">
              {COLORS.map(c => (
                <button type="button" key={c} className={`color-swatch ${form.color === c ? 'selected' : ''}`}
                  style={{ background: c }} onClick={() => setForm(f => ({ ...f, color: c }))} />
              ))}
            </div>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api('/projects').then(setProjects).finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  return (
    <div className="projects-page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} in your workspace</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Project</button>
        )}
      </div>

      <div className="search-bar">
        <span className="search-icon">⌕</span>
        <input type="text" placeholder="Search projects…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="empty" style={{ height: '50vh' }}>
          <span className="empty-icon">◈</span>
          <h3>No projects {search ? 'found' : 'yet'}</h3>
          <p>{user?.role === 'admin' ? 'Create your first project to get started' : 'You haven\'t been added to any projects yet'}</p>
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map(p => {
            const pct = p.task_count ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <Link to={`/projects/${p.id}`} key={p.id} className="project-card">
                <div className="project-card-header" style={{ borderTopColor: p.color }}>
                  <div className="project-card-icon" style={{ background: p.color + '20', color: p.color }}>◈</div>
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </div>
                <div className="project-card-body">
                  <h3 className="project-card-name">{p.name}</h3>
                  {p.description && <p className="project-card-desc">{p.description}</p>}
                </div>
                <div className="project-card-footer">
                  <div className="project-stats">
                    <span>👤 {p.member_count}</span>
                    <span>◻ {p.task_count} tasks</span>
                  </div>
                  <div className="project-progress">
                    <div className="project-progress-bar">
                      <div style={{ width: `${pct}%`, background: p.color }} />
                    </div>
                    <span>{pct}%</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={p => setProjects(prev => [p, ...prev])}
        />
      )}
    </div>
  );
}
