import React, { useState, useEffect, useCallback } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { auctionAPI } from '../services/api';
import toast from 'react-hot-toast';

// Helper: safely get value from Map or plain object
function getVal(data, key) {
  if (!data) return '-';
  if (data instanceof Map || (typeof data === 'object' && data.get)) {
    return data.get(key) ?? '-';
  }
  return data[key] ?? '-';
}

export default function AuctionPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newRow, setNewRow] = useState({});
  const [addLoading, setAddLoading] = useState(false);
  const [newColName, setNewColName] = useState('');
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await auctionAPI.getAll(selectedYear);
      const data = res.data;
      setItems(data);
      if (data.length > 0) {
        // columns may be an array in the document
        const cols = data[0].columns;
        if (Array.isArray(cols) && cols.length > 0) {
          setColumns(cols);
        } else {
          // fallback: derive from data keys
          const first = data[0].data;
          if (first) {
            const keys = first instanceof Map ? Array.from(first.keys()) : Object.keys(first);
            setColumns(keys);
          }
        }
      } else {
        setColumns([]);
      }
    } catch (e) {
      toast.error('Failed to load auction list');
    } finally { setLoading(false); }
  }, [selectedYear]);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const toastId = toast.loading('Parsing file...');
    try {
      const res = await auctionAPI.upload(selectedYear, file);
      toast.success(`${res.data.count} items imported!`, { id: toastId });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed', { id: toastId });
    }
    e.target.value = '';
  };

  const handleAdd = async () => {
    if (columns.length === 0) { toast.error('Add columns first'); return; }
    setAddLoading(true);
    try {
      await auctionAPI.add(selectedYear, { data: newRow, columns });
      toast.success('Item added');
      setNewRow({});
      setShowAdd(false);
      load();
    } catch (e) {
      toast.error('Failed to add item');
    } finally { setAddLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await auctionAPI.delete(selectedYear, id);
      toast.success('Deleted');
      load();
    } catch (e) { toast.error('Failed to delete'); }
  };

  const handleClear = async () => {
    if (!window.confirm(`Clear ALL ${items.length} auction items for ${selectedYear}? This cannot be undone.`)) return;
    try {
      await auctionAPI.clear(selectedYear);
      toast.success('All items cleared');
      setItems([]);
      setColumns([]);
    } catch (e) { toast.error('Failed'); }
  };

  const addColumn = () => {
    const name = newColName.trim();
    if (!name) return;
    if (columns.includes(name)) { toast.error('Column already exists'); return; }
    setColumns(p => [...p, name]);
    setNewColName('');
  };

  // Search: check across all column values
  const filtered = items.filter(item => {
    if (!search) return true;
    const q = search.toLowerCase();
    return columns.some(col => {
      const v = getVal(item.data, col);
      return String(v).toLowerCase().includes(q);
    });
  });

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 className="page-title">🔨 Auction List</h1>
            <p className="page-subtitle">{selectedYear} Tournament · {items.length} Entries</p>
          </div>
          {isEditor && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                📂 Upload CSV/Excel
                <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={handleUpload} />
              </label>
              <button className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }} onClick={() => { setShowAdd(!showAdd); setNewRow({}); }}>
                {showAdd ? '✕ Cancel' : '+ Add Row'}
              </button>
              <button className="btn btn-danger btn-sm" style={{ whiteSpace: 'nowrap' }} onClick={handleClear} disabled={items.length === 0}>
                🗑️ Clear All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 360 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}>🔍</span>
          <input
            className="form-input"
            placeholder="Search by any field..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 36 }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}>
              ✕
            </button>
          )}
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
          {filtered.length} of {items.length} results
        </span>
      </div>

      {/* Manual add form */}
      {showAdd && isEditor && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 12 }}>
            Add Row Manually
          </div>

          {columns.length === 0 ? (
            <div style={{ marginBottom: 12 }}>
              <div className="alert alert-info" style={{ marginBottom: 10 }}>
                No columns defined yet. Upload a CSV/Excel file first, or define columns manually:
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="form-input" placeholder="Column name (e.g. Name, ID, Price...)" value={newColName}
                  onChange={e => setNewColName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addColumn())}
                  style={{ flex: 1 }} />
                <button className="btn btn-secondary btn-sm" onClick={addColumn}>Add Column</button>
              </div>
              {columns.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {columns.map(c => (
                    <span key={c} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: '2px 8px', borderRadius: 6, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {c}
                      <button onClick={() => setColumns(prev => prev.filter(x => x !== c))} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}>✕</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10, marginBottom: 14 }}>
              {columns.map(col => (
                <div key={col}>
                  <label className="form-label">{col}</label>
                  <input className="form-input" value={newRow[col] || ''} onChange={e => setNewRow(p => ({ ...p, [col]: e.target.value }))} />
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={handleAdd} disabled={addLoading || columns.length === 0}>
              {addLoading ? 'Adding...' : '+ Add Row'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => { setShowAdd(false); setNewRow({}); }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="spinner" />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔨</div>
          <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No Auction Data</h3>
          <p>Upload a CSV/Excel file or add entries manually to get started.</p>
          {isEditor && (
            <label className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 16, cursor: 'pointer' }}>
              📂 Upload File
              <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={handleUpload} />
            </label>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p>No results for "<strong>{search}</strong>"</p>
          <button className="btn btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={() => setSearch('')}>Clear search</button>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', position: 'sticky', top: 0 }}>
                <th style={thStyle}>#</th>
                {columns.map(col => <th key={col} style={thStyle}>{col}</th>)}
                {isEditor && <th style={{ ...thStyle, width: 60 }}>Del</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => (
                <tr key={item._id} style={{ borderTop: '1px solid var(--border)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <td style={tdStyle}><span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{item.serialNo || idx + 1}</span></td>
                  {columns.map(col => (
                    <td key={col} style={tdStyle}>{getVal(item.data, col)}</td>
                  ))}
                  {isEditor && (
                    <td style={tdStyle}>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(item._id)} style={{ padding: '4px 8px' }}>🗑️</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle = {
  padding: '10px 14px',
  textAlign: 'left',
  fontFamily: 'Rajdhani, sans-serif',
  fontWeight: 600,
  letterSpacing: 1,
  textTransform: 'uppercase',
  color: 'var(--text-secondary)',
  fontSize: '0.78rem',
  whiteSpace: 'nowrap',
  borderRight: '1px solid var(--border)',
};

const tdStyle = {
  padding: '10px 14px',
  whiteSpace: 'nowrap',
  borderRight: '1px solid var(--border)',
};
