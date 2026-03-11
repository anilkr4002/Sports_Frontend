import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/auction', label: 'Auction', icon: '🔨' },
  { path: '/teams', label: 'Teams', icon: '🛡️' },
  { path: '/sports', label: 'Sports', icon: '⚽' },
  { path: '/results', label: 'Results', icon: '🏆' },
  { path: '/announcements', label: 'News', icon: '📢' },
  { path: '/trending', label: 'Trending', icon: '🔥' },
];

export default function MobileNav() {
  const { user } = useAuth();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      zIndex: 200,
      padding: '6px 0',
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {navItems.map(item => (
        <NavLink
          key={item.path}
          to={item.path}
          style={({ isActive }) => ({
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            padding: '4px 0',
            textDecoration: 'none',
            color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
            fontSize: '0.6rem',
            fontFamily: 'Rajdhani',
            fontWeight: 600,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
            transition: 'color 0.2s',
          })}
        >
          <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
