import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['todo', 'in_progress', 'review', 'done'];

export default function TaskDetailModal({ task, onClose, onStatusChange, isAdmin, onEdit }) {
  const { user } = useAuth();
  const [detail, setDetail] = useState(null);
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    api(`/tasks/${task.id}`).then(setDetail);
  }, [task.id]);

  const postComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    try {
      const c = await api(`/tasks/${task.id}/comments`, { method: 'POST', body: { content: comment } });
      setDetail(d => ({ ...d, comments: [...(d.comments || []), c] }));
      setComment('');
    } finally { setPosting(false); }
  };

  const handleStatus = async (s) => {
    await onStatusChange(task.id, s);
    setDetail(d => ({ ...d, status: s }));
  };

  const t = detail || task;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 620 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`badge badge-${t.priority}`}>{t.priority}</span>
            <span style={{ fontSize: 12, color: 'var(--text2)' }}>{t.project_name}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {isAdmin && <button className="btn btn-ghost btn-sm" onClick={() => onEdit(t)}>Edit</button>}
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
        </div>

        <h2 style={{ fontSize: 20, marginBottom: 12 }}>{t.title}</h2>
        {t.description && <p style={{ color: 'var(--text2)', marginBottom: 20, fontSize: 14, lineHeight: 1.7 }}>{t.description}</p>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Assignee</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{t.assignee_name || '—'}</div>
          </div>
          <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Due Date</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{t.due_date ? new Date(t.due_date).toLocaleDateString() : '—'}</div>
          </div>
          <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reporter</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{t.reporter_name}</div>
          </div>
          <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</div>
            <select
              value={t.status}
              onChange={e => handleStatus(e.target.value)}
              style={{ background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 6, padding: '4px 8px', fontSize: 13 }}
            >
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
            Comments {detail?.comments?.length > 0 && `(${detail.comments.length})`}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16, maxHeight: 200, overflowY: 'auto' }}>
            {detail?.comments?.length === 0 && (
              <div style={{ color: 'var(--text3)', fontSize: 13 }}>No comments yet</div>
            )}
            {detail?.comments?.map(c => (
              <div key={c.id} style={{ display: 'flex', gap: 10 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent),#5b4de0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {c.user_name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.user_name}</span>
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{c.content}</div>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={postComment} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Add a comment…"
              style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={posting || !comment.trim()}>
              {posting ? '…' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
