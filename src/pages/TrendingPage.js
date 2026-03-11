import React, { useState, useEffect, useRef } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { trendingAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const API_BASE = process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : '';

export default function TrendingPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', description: '', tags: '' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const fileRef = useRef();
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const res = await trendingAPI.getAll(selectedYear);
      setItems(res.data);
    } catch (e) { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [selectedYear]);

  const handleFileSelect = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.type.startsWith('video/') && f.size > 50 * 1024 * 1024) {
      toast.error('Video must be under 50MB');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview({ url: ev.target.result, type: f.type.startsWith('video/') ? 'video' : 'image' });
    reader.readAsDataURL(f);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', uploadForm.title);
      fd.append('description', uploadForm.description);
      fd.append('tags', JSON.stringify(uploadForm.tags.split(',').map(t => t.trim()).filter(Boolean)));
      await trendingAPI.upload(selectedYear, fd);
      toast.success('Media uploaded!');
      setShowUpload(false);
      setFile(null);
      setPreview(null);
      setUploadForm({ title: '', description: '', tags: '' });
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await trendingAPI.delete(selectedYear, id);
      toast.success('Deleted');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const handleLike = async (item) => {
    try {
      await trendingAPI.interact(selectedYear, item._id, 'like');
      setItems(prev => prev.map(i => i._id === item._id ? { ...i, likes: i.likes + 1 } : i));
    } catch (e) {}
  };

  return (
    <div className="page">
      <div className="page-header flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">🔥 Trending</h1>
          <p className="page-subtitle">{selectedYear} Highlights & Media</p>
        </div>
        {isEditor && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowUpload(!showUpload)}>
            {showUpload ? '✕ Cancel' : '📸 Upload Media'}
          </button>
        )}
      </div>

      {showUpload && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 14 }}>
            Upload Media
          </div>
          <form onSubmit={handleUpload}>
            <div
              className={`upload-zone ${file ? 'dragover' : ''}`}
              style={{ marginBottom: 16 }}
              onClick={() => fileRef.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { const ev = { target: { files: [f] } }; handleFileSelect(ev); } }}
            >
              {preview ? (
                preview.type === 'video' ? (
                  <video src={preview.url} style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} controls />
                ) : (
                  <img src={preview.url} alt="preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, objectFit: 'contain' }} />
                )
              ) : (
                <div>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>📁</div>
                  <div style={{ fontFamily: 'Rajdhani', fontWeight: 600 }}>Drop image/video here or click to browse</div>
                  <div style={{ fontSize: '0.8rem', marginTop: 4 }}>Max 50MB for videos, images any size</div>
                </div>
              )}
              <input type="file" ref={fileRef} style={{ display: 'none' }} accept="image/*,video/*" onChange={handleFileSelect} />
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Title *</label>
                <input className="form-input" value={uploadForm.title} onChange={e => setUploadForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" value={uploadForm.tags} onChange={e => setUploadForm(p => ({ ...p, tags: e.target.value }))} placeholder="cricket, final, 2024" />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={uploadForm.description} onChange={e => setUploadForm(p => ({ ...p, description: e.target.value }))} rows={2} />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={uploading}>
              {uploading ? '⏳ Uploading...' : '🚀 Upload'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div className="spinner" /> : (
        items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔥</div>
            <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No Trending Content</h3>
            <p>Upload images and videos to showcase tournament highlights.</p>
          </div>
        ) : (
          <div className="trending-grid">
            {items.map(item => (
              <div key={item._id} className="trending-card">
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setLightbox(item)}>
                  {item.type === 'video' ? (
                    <div style={{ position: 'relative', width: '100%', height: 200, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ fontSize: '3rem' }}>▶️</div>
                      <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: '0.75rem' }}>VIDEO</div>
                    </div>
                  ) : (
                    <img src={`${API_BASE}${item.url}`} alt={item.title} className="trending-media" />
                  )}
                </div>
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ fontWeight: 700, marginBottom: 4, fontSize: '0.95rem' }}>{item.title}</div>
                  {item.description && <div className="text-muted" style={{ fontSize: '0.82rem', marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{item.description}</div>}
                  {item.tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                      {item.tags.map(tag => (
                        <span key={tag} style={{ background: 'rgba(255,107,0,0.1)', color: 'var(--accent-primary)', padding: '1px 8px', borderRadius: 20, fontSize: '0.72rem', fontFamily: 'Rajdhani', fontWeight: 600 }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex-between" style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <button onClick={() => handleLike(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                        ❤️ {item.likes}
                      </button>
                      <span>👁️ {item.views}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{format(new Date(item.createdAt), 'dd MMM')}</span>
                      {isEditor && (
                        <button className="btn btn-danger btn-sm btn-icon" style={{ padding: '2px 6px', fontSize: '0.8rem' }} onClick={() => handleDelete(item._id)}>🗑️</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="modal-overlay" onClick={() => setLightbox(null)}>
          <div onClick={e => e.stopPropagation()} style={{ maxWidth: 900, width: '100%', background: 'var(--bg-card)', borderRadius: 16, overflow: 'hidden' }}>
            {lightbox.type === 'video' ? (
              <video src={`${API_BASE}${lightbox.url}`} controls style={{ width: '100%', maxHeight: '70vh' }} autoPlay />
            ) : (
              <img src={`${API_BASE}${lightbox.url}`} alt={lightbox.title} style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain' }} />
            )}
            <div style={{ padding: '16px 20px' }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{lightbox.title}</div>
              {lightbox.description && <div className="text-muted" style={{ fontSize: '0.85rem' }}>{lightbox.description}</div>}
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => setLightbox(null)}>✕ Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
