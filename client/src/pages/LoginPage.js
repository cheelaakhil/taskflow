import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await signup(form.name, form.email, form.password, form.role);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="orb orb1" />
        <div className="orb orb2" />
        <div className="grid-lines" />
      </div>

      <div className="login-card">
        <div className="login-logo">
          <span className="login-logo-icon">⬡</span>
          <span className="login-logo-text">TaskFlow</span>
        </div>
        <p className="login-tagline">Organize. Assign. Ship.</p>

        <div className="login-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign In</button>
          <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Create Account</button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode === 'signup' && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input type="text" placeholder="Jane Smith" value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="field">
                <label>Role</label>
                <select value={form.role} onChange={e => set('role', e.target.value)}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@company.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder={mode === 'signup' ? 'Min. 6 characters' : '••••••••'} value={form.password} onChange={e => set('password', e.target.value)} required />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}}/> Loading…</> : mode === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>

        <div className="login-demo">
          <p>Demo accounts:</p>
          <button onClick={() => { setForm({ email: 'admin@demo.com', password: 'demo123', name: '', role: 'member' }); setMode('login'); }}>
            Admin demo
          </button>
          <button onClick={() => { setForm({ email: 'member@demo.com', password: 'demo123', name: '', role: 'member' }); setMode('login'); }}>
            Member demo
          </button>
        </div>
      </div>
    </div>
  );
}
