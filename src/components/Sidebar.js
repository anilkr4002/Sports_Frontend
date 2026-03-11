import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useYear } from '../context/YearContext';

const navItems = [
  { path: '/auction', label: 'Auction List', icon: '🔨' },
  { path: '/teams', label: 'Teams', icon: '🛡️' },
  { path: '/sports', label: 'Sports', icon: '⚽' },
  { path: '/results', label: 'Results', icon: '🏆' },
  { path: '/announcements', label: 'Announcements', icon: '📢' },
  { path: '/trending', label: 'Trending', icon: '🔥' },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, college, logout } = useAuth();
  const { selectedYear, setSelectedYear, years } = useYear();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const linkStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '11px 14px', borderRadius: 10, marginBottom: 4,
    textDecoration: 'none',
    color: isActive ? '#000' : 'var(--text-secondary)',
    background: isActive ? 'var(--gradient-hero)' : 'transparent',
    fontFamily: 'Rajdhani, sans-serif', fontWeight: 600, fontSize: '0.92rem',
    letterSpacing: 0.5, textTransform: 'uppercase', transition: 'all 0.2s ease',
  });

  return (
    <>
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 200 }} onClick={onClose} />
      )}
      <aside className="sidebar" style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, width: 260,
        background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', zIndex: 300,
        transition: 'transform 0.3s ease',
      }}>
        {/* Logo + College */}
        <div style={{ padding: '18px 18px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '1.5rem', letterSpacing: 3, background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            🏟️ SportsPulse
          </div>
          {college && (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                🏛️ {college.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--accent-electric)', fontFamily: 'Bebas Neue', letterSpacing: 2, marginTop: 2 }}>
                ID: {college.collegeId}
              </div>
            </div>
          )}
        </div>

        {/* Year Selector */}
        <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <label style={{ color: 'var(--text-muted)', fontSize: '0.68rem', letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'Rajdhani', display: 'block', marginBottom: 5 }}>
            Tournament Year
          </label>
          <select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))} className="form-select" style={{ padding: '7px 10px', fontSize: '0.88rem' }}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} onClick={onClose}
              style={({ isActive }) => linkStyle(isActive)}
              className={({ isActive }) => isActive ? '' : 'sidebar-link-hover'}
            >
              <span style={{ fontSize: '1.05rem' }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {user?.role === 'owner' && (
            <>
              <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
              <NavLink to="/admin" onClick={onClose} style={({ isActive }) => linkStyle(isActive)} className={({ isActive }) => isActive ? '' : 'sidebar-link-hover'}>
                <span style={{ fontSize: '1.05rem' }}>⚙️</span> Admin Panel
              </NavLink>
            </>
          )}
        </nav>

        {/* User info */}
        <div style={{ padding: '14px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', background: 'var(--gradient-hero)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              color: '#000', fontWeight: 700, fontSize: '0.8rem', overflow: 'hidden'
            }}>
              {user?.avatar
                ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (user?.name?.[0] || 'U').toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <span className={`badge badge-${user?.role}`} style={{ fontSize: '0.62rem', padding: '1px 6px' }}>{user?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '7px', fontSize: '0.82rem' }}>
            🚪 Logout
          </button>
        </div>
      </aside>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { transform: ${mobileOpen ? 'translateX(0)' : 'translateX(-100%)'}; }
        }
        .sidebar-link-hover:hover { background: var(--bg-card) !important; color: var(--text-primary) !important; }
      `}</style>
    </>
  );
}
