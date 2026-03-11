import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { YearProvider } from './context/YearContext';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import LoginPage from './pages/LoginPage';
import AuctionPage from './pages/AuctionPage';
import TeamsPage from './pages/TeamsPage';
import SportsPage from './pages/SportsPage';
import ResultsPage from './pages/ResultsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import TrendingPage from './pages/TrendingPage';
import AdminPage from './pages/AdminPage';
import './index.css';

function LoadingScreen() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: '2rem' }}>🏟️</div>
      <div className="spinner" style={{ margin: 0 }} />
      <div style={{ color: 'var(--text-muted)', fontFamily: 'Rajdhani', letterSpacing: 2, fontSize: '0.85rem', textTransform: 'uppercase' }}>Loading SportsPulse...</div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function AppLayout() {
  const { user, college } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="main-content">
        {/* Mobile topbar */}
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.1rem' }}>🏟️</span>
            <div>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1rem', letterSpacing: 2, background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 }}>SportsPulse</div>
              {college && <div style={{ fontSize: '0.62rem', color: 'var(--accent-electric)', letterSpacing: 1 }}>{college.name}</div>}
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(true)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '1rem' }}>
            ☰
          </button>
        </div>

        <Routes>
          <Route path="/" element={<Navigate to="/auction" />} />
          <Route path="/auction" element={<AuctionPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/sports" element={<SportsPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
      <MobileNav />
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/*" element={<ProtectedRoute><AppLayout /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <YearProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-bright)',
                borderRadius: 10,
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.88rem',
              },
              success: { iconTheme: { primary: '#00ff88', secondary: '#000' } },
              error: { iconTheme: { primary: '#ff5050', secondary: '#000' } },
            }}
          />
        </YearProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
