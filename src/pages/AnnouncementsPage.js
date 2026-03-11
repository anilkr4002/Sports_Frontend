import React, { useState, useEffect } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { announcementsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TYPE_COLORS = {
  announcement: '#ff6b00',
  event: '#00d4ff',
  result: '#00ff88',
  general: '#a0a0c0',
};

const TYPE_ICONS = {
  announcement: '📢',
  event: '📅',
  result: '🏆',
  general: '💬',
};

export default function AnnouncementsPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', venue: '', eventDate: '', type: 'general', isPinned: false });
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const res = await announcementsAPI.getAll(selectedYear);
      setAnnouncements(res.data);
    } catch (e) { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [selectedYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await announcementsAPI.update(selectedYear, editItem._id, form);
        toast.success('Updated!');
      } else {
        await announcementsAPI.create(selectedYear, form);
        toast.success('Posted!');
      }
      setForm({ title: '', content: '', venue: '', eventDate: '', type: 'general', isPinned: false });
      setShowAdd(false);
      setEditItem(null);
      load();
    } catch (e) { toast.error('Failed to save'); }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title,
      content: item.content,
      venue: item.venue || '',
      eventDate: item.eventDate ? item.eventDate.slice(0, 10) : '',
      type: item.type,
      isPinned: item.isPinned,
    });
    setShowAdd(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await announcementsAPI.delete(selectedYear, id);
      toast.success('Deleted');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const handleTogglePin = async (item) => {
    try {
      await announcementsAPI.update(selectedYear, item._id, { isPinned: !item.isPinned });
      load();
    } catch (e) { toast.error('Failed'); }
  };

  return (
    <div className="page">
      <div className="page-header flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">📢 Announcements</h1>
          <p className="page-subtitle">{selectedYear} Tournament Updates</p>
        </div>
        {isEditor && (
          <button className="btn btn-primary btn-sm" onClick={() => { setShowAdd(!showAdd); setEditItem(null); setForm({ title: '', content: '', venue: '', eventDate: '', type: 'general', isPinned: false }); }}>
            {showAdd ? '✕ Cancel' : '+ New Announcement'}
          </button>
        )}
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 14 }}>
            {editItem ? 'Edit Announcement' : 'New Announcement'}
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Title *</label>
                <input className="form-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                  <option value="general">General</option>
                  <option value="announcement">Announcement</option>
                  <option value="event">Event</option>
                  <option value="result">Result</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Venue</label>
                <input className="form-input" value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} placeholder="Location / venue" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Event Date</label>
                <input className="form-input" type="date" value={form.eventDate} onChange={e => setForm(p => ({ ...p, eventDate: e.target.value }))} />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Content *</label>
              <textarea className="form-textarea" value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} required rows={4} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <input type="checkbox" id="pinCheck" checked={form.isPinned} onChange={e => setForm(p => ({ ...p, isPinned: e.target.checked }))} style={{ width: 16, height: 16 }} />
              <label htmlFor="pinCheck" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer' }}>
                📌 Pin this announcement
              </label>
            </div>
            <div className="flex gap-8">
              <button type="submit" className="btn btn-primary btn-sm">{editItem ? '💾 Update' : '📢 Post'}</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setShowAdd(false); setEditItem(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="spinner" /> : (
        announcements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No Announcements</h3>
            <p>No announcements have been posted yet.</p>
          </div>
        ) : (
          announcements.map(ann => (
            <div
              key={ann._id}
              className={`announcement-card ${ann.isPinned ? 'pinned' : ann.type}`}
              style={{ borderLeftColor: TYPE_COLORS[ann.type] }}
            >
              <div className="flex-between" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {ann.isPinned && <span title="Pinned">📌</span>}
                  <span style={{ fontSize: '1rem' }}>{TYPE_ICONS[ann.type]}</span>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>{ann.title}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span style={{
                    background: TYPE_COLORS[ann.type] + '22',
                    color: TYPE_COLORS[ann.type],
                    border: `1px solid ${TYPE_COLORS[ann.type]}44`,
                    padding: '2px 8px',
                    borderRadius: 20,
                    fontSize: '0.72rem',
                    fontFamily: 'Rajdhani',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}>
                    {ann.type}
                  </span>
                  {isEditor && (
                    <>
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => handleTogglePin(ann)} title="Toggle pin">
                        {ann.isPinned ? '📌' : '📍'}
                      </button>
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => handleEdit(ann)}>✏️</button>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(ann._id)}>🗑️</button>
                    </>
                  )}
                </div>
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 10 }}>
                {ann.content}
              </p>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {ann.venue && <span>📍 {ann.venue}</span>}
                {ann.eventDate && <span>📅 {format(new Date(ann.eventDate), 'dd MMM yyyy')}</span>}
                <span>🕐 {format(new Date(ann.createdAt), 'dd MMM yyyy, hh:mm a')}</span>
                {ann.createdBy?.name && <span>👤 {ann.createdBy.name}</span>}
              </div>
            </div>
          ))
        )
      )}
    </div>
  );
}
