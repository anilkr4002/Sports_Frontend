import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [addType, setAddType] = useState('email');

  if (user?.role !== 'owner') {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-state-icon">🔒</div>
          <h3 style={{ color: 'var(--text-secondary)' }}>Access Denied</h3>
          <p>Only the owner can access this panel.</p>
        </div>
      </div>
    );
  }

  const load = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll();
      setUsers(res.data);
    } catch (e) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAddEditor = async (e) => {
    e.preventDefault();
    try {
      await usersAPI.addEditor(form);
      toast.success('Editor added!');
      setForm({ name: '', email: '', phone: '' });
      setShowAdd(false);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await usersAPI.updateRole(id, role);
      toast.success('Role updated');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await usersAPI.delete(id);
      toast.success('User deleted');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const stats = {
    total: users.length,
    editors: users.filter(u => u.role === 'editor').length,
    viewers: users.filter(u => u.role === 'viewer').length,
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">⚙️ Admin Panel</h1>
        <p className="page-subtitle">Manage users & roles</p>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 24, gap: 12 }}>
        {[
          { label: 'Total Users', value: stats.total, icon: '👥', color: 'var(--accent-electric)' },
          { label: 'Editors', value: stats.editors, icon: '✏️', color: 'var(--accent-primary)' },
          { label: 'Viewers', value: stats.viewers, icon: '👁️', color: 'var(--text-secondary)' },
        ].map(stat => (
          <div key={stat.label} className="card">
            <div style={{ fontSize: '1.6rem', marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', color: stat.color }}>{stat.value}</div>
            <div className="text-muted" style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: 1, fontFamily: 'Rajdhani' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Add Editor */}
      <div className="flex-between" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: 2 }}>User Management</div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? '✕ Cancel' : '+ Add Editor'}
        </button>
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 12 }}>
            Add New Editor
          </div>
          <div className="tabs" style={{ marginBottom: 14 }}>
            <button className={`tab ${addType === 'email' ? 'active' : ''}`} onClick={() => setAddType('email')}>By Email</button>
            <button className={`tab ${addType === 'phone' ? 'active' : ''}`} onClick={() => setAddType('phone')}>By Phone</button>
          </div>
          <form onSubmit={handleAddEditor}>
            <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{addType === 'email' ? 'Email *' : 'Phone *'}</label>
                {addType === 'email' ? (
                  <input className="form-input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                ) : (
                  <input className="form-input" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required />
                )}
              </div>
            </div>
            <div className="alert alert-info" style={{ marginBottom: 12 }}>
              💡 If user already exists, their role will be upgraded to editor. If new, account will be created.
            </div>
            <div className="flex gap-8">
              <button type="submit" className="btn btn-primary btn-sm">Add Editor</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Users table */}
      {loading ? <div className="spinner" /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: u.role === 'owner' ? 'var(--gradient-hero)' : u.role === 'editor' ? 'rgba(0,212,255,0.2)' : 'var(--bg-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.8rem', fontWeight: 700, flexShrink: 0,
                        color: u.role === 'owner' ? '#000' : 'var(--text-primary)'
                      }}>
                        {u.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                      {u._id === user._id && <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>(you)</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.85rem' }}>
                      {u.email && <div>📧 {u.email}</div>}
                      {u.phone && <div>📱 {u.phone}</div>}
                    </div>
                  </td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    {format(new Date(u.createdAt), 'dd MMM yyyy')}
                  </td>
                  <td>
                    {u._id !== user._id && u.role !== 'owner' && (
                      <div className="flex gap-6">
                        <select
                          value={u.role}
                          onChange={e => handleRoleChange(u._id, e.target.value)}
                          style={{
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-primary)',
                            borderRadius: 6,
                            padding: '4px 8px',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="viewer">Viewer</option>
                          <option value="editor">Editor</option>
                        </select>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(u._id)}>🗑️</button>
                      </div>
                    )}
                    {u.role === 'owner' && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Owner</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
