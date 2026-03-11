import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collegesAPI } from '../services/api';
import toast from 'react-hot-toast';

// Google Sign-In script loader
function useGoogleAuth(onSuccess) {
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    if (!clientId) return;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: onSuccess,
        auto_select: false,
      });
    };
    document.body.appendChild(script);
  }, [onSuccess]);
}

// ────────────────────────────────────────────────────────────
export default function LoginPage() {
  const [screen, setScreen] = useState('landing'); // landing | login | register | institute-register
  const [authType, setAuthType] = useState('email');
  const [loading, setLoading] = useState(false);
  const [collegeInfo, setCollegeInfo] = useState(null);
  const [collegeCodeInput, setCollegeCodeInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [pendingGoogleData, setPendingGoogleData] = useState(null);

  const [loginForm, setLoginForm] = useState({ email: '', phone: '', password: '' });
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', collegeCode: '' });
  const [instForm, setInstForm] = useState({ collegeName: '', address: '', ownerName: '', email: '', phone: '', password: '', confirmPassword: '' });

  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleGoogleCallback = async (response) => {
    // In production: send response.credential to backend for verification
    // For demo without GOOGLE_CLIENT_ID, we simulate with a mock
    toast.error('Configure REACT_APP_GOOGLE_CLIENT_ID in .env to enable Google login');
  };

  useGoogleAuth(handleGoogleCallback);

  // ── College code lookup ──────────────────────────────────────
  const lookupCollege = async (code) => {
    if (code.length !== 6) { setCollegeInfo(null); return; }
    setLookupLoading(true);
    try {
      const res = await collegesAPI.find(code);
      setCollegeInfo(res.data);
    } catch (e) {
      setCollegeInfo(null);
    } finally { setLookupLoading(false); }
  };

  const handleCollegeCodeChange = (val, formSetter, field) => {
    const upper = val.toUpperCase().slice(0, 6);
    formSetter(p => ({ ...p, [field]: upper }));
    lookupCollege(upper);
  };

  // ── Login submit ────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = loginForm.email
        ? { email: loginForm.email, password: loginForm.password }
        : { phone: loginForm.phone, password: loginForm.password };
      await login(data);
      toast.success('Welcome back!');
      navigate('/auction');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  // ── Register submit ─────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    if (regForm.password !== regForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (regForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (!collegeInfo) { toast.error('Please enter a valid 6-digit Institute ID'); return; }
    setLoading(true);
    try {
      const data = {
        name: regForm.name, password: regForm.password, collegeCode: regForm.collegeCode,
        ...(authType === 'email' ? { email: regForm.email } : { phone: regForm.phone }),
      };
      await register(data);
      toast.success('Account created! Welcome.');
      navigate('/auction');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  // ── Institute registration ───────────────────────────────────
  const handleInstRegister = async (e) => {
    e.preventDefault();
    if (instForm.password !== instForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (instForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await collegesAPI.register(instForm);
      toast.success(`Institute registered! Your ID: ${res.data.college.collegeId}`);
      // After registering the institute, log in immediately
      await login({ email: instForm.email || undefined, phone: instForm.phone || undefined, password: instForm.password });
      navigate('/auction');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  // ═══════════════════════════════════════════════════════════
  // LANDING SCREEN
  // ═══════════════════════════════════════════════════════════
  if (screen === 'landing') {
    return (
      <div style={styles.page}>
        <BgDecor />
        <div style={styles.landingWrap}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: '4rem', marginBottom: 8 }}>🏟️</div>
            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '3rem', letterSpacing: 5, background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              SportsPulse
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', letterSpacing: 3, textTransform: 'uppercase', fontFamily: 'Rajdhani', marginTop: 4 }}>
              Tournament Manager — For Every Institute
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: 16, maxWidth: 420, margin: '16px auto 0', lineHeight: 1.6, fontSize: '0.92rem' }}>
              Manage your annual sports tournament — teams, players, auction lists, results & highlights — all in one place.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 16, flexDirection: 'column', width: '100%', maxWidth: 380 }}>
            <button className="btn btn-primary" style={{ padding: '14px', fontSize: '1rem', justifyContent: 'center' }} onClick={() => setScreen('login')}>
              🚀 Login to Your Institute
            </button>
            <button className="btn btn-secondary" style={{ padding: '14px', fontSize: '1rem', justifyContent: 'center' }} onClick={() => setScreen('register')}>
              👤 Join an Institute
            </button>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', margin: '4px 0' }}>or</div>
            <button
              style={{
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '10px',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontFamily: 'Rajdhani',
                letterSpacing: 0.5,
              }}
              onClick={() => setScreen('institute-register')}
            >
              🏛️ Register a New Institute / College
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // LOGIN SCREEN
  // ═══════════════════════════════════════════════════════════
  if (screen === 'login') {
    return (
      <div style={styles.page}>
        <BgDecor />
        <div style={styles.card}>
          <BackBtn onClick={() => setScreen('landing')} />
          <Logo />
          <h2 style={styles.title}>Login</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20, textAlign: 'center' }}>
            Enter your credentials to access your institute's portal
          </p>

          <AuthTypeTabs authType={authType} setAuthType={setAuthType} />

          <form onSubmit={handleLogin}>
            {authType === 'email' ? (
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={loginForm.email}
                  onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" type="tel" placeholder="+91 98765 43210" value={loginForm.phone}
                  onChange={e => setLoginForm(p => ({ ...p, phone: e.target.value }))} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={loginForm.password}
                onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading}>
              {loading ? '⏳ Logging in...' : '🚀 Login'}
            </button>
          </form>

          <GoogleBtn onClick={handleGoogleCallback} />

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Lnk onClick={() => setScreen('register')}>Register here</Lnk>
            {' · '}
            <Lnk onClick={() => setScreen('institute-register')}>Register Institute</Lnk>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // USER REGISTER SCREEN (join existing institute)
  // ═══════════════════════════════════════════════════════════
  if (screen === 'register') {
    return (
      <div style={styles.page}>
        <BgDecor />
        <div style={{ ...styles.card, maxWidth: 500 }}>
          <BackBtn onClick={() => setScreen('landing')} />
          <Logo />
          <h2 style={styles.title}>Join an Institute</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20, textAlign: 'center' }}>
            You need a 6-digit Institute ID from your admin to register
          </p>

          <AuthTypeTabs authType={authType} setAuthType={setAuthType} />

          <form onSubmit={handleRegister}>
            {/* Institute ID first */}
            <div className="form-group">
              <label className="form-label">Institute ID (6-digit code) *</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-input"
                  placeholder="e.g. A3F9C1"
                  value={regForm.collegeCode}
                  onChange={e => handleCollegeCodeChange(e.target.value, setRegForm, 'collegeCode')}
                  required
                  maxLength={6}
                  style={{ fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: 4, paddingRight: 100 }}
                />
                {lookupLoading && <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Checking...</span>}
                {collegeInfo && <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: 'var(--accent-green)' }}>✓ Found</span>}
                {!collegeInfo && regForm.collegeCode.length === 6 && !lookupLoading && (
                  <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: '#ff5050' }}>✗ Not found</span>
                )}
              </div>
              {collegeInfo && (
                <div style={{ marginTop: 6, padding: '8px 12px', background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.3)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--accent-green)' }}>
                  🏛️ {collegeInfo.name}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" type="text" placeholder="Your name" value={regForm.name}
                onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} required />
            </div>

            {authType === 'email' ? (
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={regForm.email}
                  onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="form-input" type="tel" placeholder="+91 98765 43210" value={regForm.phone}
                  onChange={e => setRegForm(p => ({ ...p, phone: e.target.value }))} required />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min 6 chars" value={regForm.password}
                  onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Confirm Password *</label>
                <input className="form-input" type="password" placeholder="Repeat password" value={regForm.confirmPassword}
                  onChange={e => setRegForm(p => ({ ...p, confirmPassword: e.target.value }))} required />
              </div>
            </div>

            <div className="alert alert-info" style={{ marginTop: 12, marginBottom: 12, fontSize: '0.8rem' }}>
              💡 You'll join as a <strong>Viewer</strong>. Ask your institute admin to upgrade your role.
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading || !collegeInfo}>
              {loading ? '⏳ Creating...' : '✨ Create Account'}
            </button>
          </form>

          <GoogleBtn onClick={handleGoogleCallback} />

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Already have an account? <Lnk onClick={() => setScreen('login')}>Login</Lnk>
            {' · '}
            <Lnk onClick={() => setScreen('institute-register')}>Register Institute</Lnk>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // INSTITUTE REGISTRATION SCREEN
  // ═══════════════════════════════════════════════════════════
  if (screen === 'institute-register') {
    return (
      <div style={styles.page}>
        <BgDecor />
        <div style={{ ...styles.card, maxWidth: 540 }}>
          <BackBtn onClick={() => setScreen('landing')} />
          <Logo />
          <h2 style={styles.title}>Register Your Institute</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20, textAlign: 'center' }}>
            Register your college/institute to get a unique 6-digit ID. Share it with your students to join.
          </p>

          <form onSubmit={handleInstRegister}>
            <div style={{ padding: '12px 16px', background: 'rgba(255,107,0,0.07)', border: '1px solid rgba(255,107,0,0.2)', borderRadius: 10, marginBottom: 16 }}>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, color: 'var(--accent-primary)', letterSpacing: 1, marginBottom: 6, fontSize: '0.85rem', textTransform: 'uppercase' }}>
                🏛️ Institute Details
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label">Institute / College Name *</label>
                <input className="form-input" placeholder="e.g. IIT Delhi, DU South Campus" value={instForm.collegeName}
                  onChange={e => setInstForm(p => ({ ...p, collegeName: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Address / City</label>
                <input className="form-input" placeholder="City, State" value={instForm.address}
                  onChange={e => setInstForm(p => ({ ...p, address: e.target.value }))} />
              </div>
            </div>

            <div style={{ padding: '12px 16px', background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 10, marginBottom: 16 }}>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, color: 'var(--accent-electric)', letterSpacing: 1, marginBottom: 6, fontSize: '0.85rem', textTransform: 'uppercase' }}>
                👑 Admin / Owner Account
              </div>
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label">Your Full Name *</label>
                <input className="form-input" placeholder="Admin's name" value={instForm.ownerName}
                  onChange={e => setInstForm(p => ({ ...p, ownerName: e.target.value }))} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" placeholder="admin@college.edu" value={instForm.email}
                    onChange={e => setInstForm(p => ({ ...p, email: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label className="form-label">Phone</label>
                  <input className="form-input" type="tel" placeholder="+91 XXXXX XXXXX" value={instForm.phone}
                    onChange={e => setInstForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" placeholder="Min 6 chars" value={instForm.password}
                    onChange={e => setInstForm(p => ({ ...p, password: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Confirm Password *</label>
                  <input className="form-input" type="password" placeholder="Repeat" value={instForm.confirmPassword}
                    onChange={e => setInstForm(p => ({ ...p, confirmPassword: e.target.value }))} required />
                </div>
              </div>
            </div>

            <div className="alert alert-info" style={{ fontSize: '0.8rem', marginBottom: 16 }}>
              🔑 After registration, you'll receive a <strong>6-digit Institute ID</strong>. Share this with your students so they can join your institute's portal.
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={loading}>
              {loading ? '⏳ Registering...' : '🏛️ Register Institute & Continue'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Already registered? <Lnk onClick={() => setScreen('login')}>Login</Lnk>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Shared sub-components ────────────────────────────────────
function BgDecor() {
  return (
    <>
      <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,0,0.12), transparent)', top: -100, right: -100, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.07), transparent)', bottom: -100, left: -100, pointerEvents: 'none' }} />
    </>
  );
}

function Logo() {
  return (
    <div style={{ textAlign: 'center', marginBottom: 20 }}>
      <div style={{ fontSize: '2rem', marginBottom: 4 }}>🏟️</div>
      <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '1.6rem', letterSpacing: 3, background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        SportsPulse
      </div>
    </div>
  );
}

function BackBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
      ← Back
    </button>
  );
}

function AuthTypeTabs({ authType, setAuthType }) {
  return (
    <div className="tabs" style={{ marginBottom: 16, width: '100%' }}>
      <button className={`tab ${authType === 'email' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthType('email')}>📧 Email</button>
      <button className={`tab ${authType === 'phone' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthType('phone')}>📱 Phone</button>
    </div>
  );
}

function GoogleBtn({ onClick }) {
  const hasClientId = !!process.env.REACT_APP_GOOGLE_CLIENT_ID;
  return (
    <div>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', margin: '14px 0 10px' }}>or continue with</div>
      <button
        onClick={() => {
          if (!hasClientId) {
            toast.error('Google login requires REACT_APP_GOOGLE_CLIENT_ID in frontend .env');
            return;
          }
          window.google?.accounts.id.prompt();
        }}
        className="btn btn-secondary"
        style={{ width: '100%', justifyContent: 'center', padding: 10, opacity: hasClientId ? 1 : 0.6 }}
        title={!hasClientId ? 'Set REACT_APP_GOOGLE_CLIENT_ID to enable' : ''}
      >
        <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z"/><path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z"/><path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.3z"/></svg>
        {hasClientId ? 'Continue with Google' : 'Google (configure .env to enable)'}
      </button>
    </div>
  );
}

function Lnk({ onClick, children }) {
  return (
    <button onClick={onClick} style={{ color: 'var(--accent-primary)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', fontSize: 'inherit' }}>
      {children}
    </button>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  landingWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    maxWidth: 480,
    position: 'relative',
  },
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 460,
    position: 'relative',
    maxHeight: '95vh',
    overflowY: 'auto',
  },
  title: {
    fontFamily: 'Bebas Neue, cursive',
    fontSize: '1.6rem',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 4,
    color: 'var(--text-primary)',
  },
};
