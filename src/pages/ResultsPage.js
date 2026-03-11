import React, { useState, useEffect } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { resultsAPI, sportsAPI, teamsAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ResultsPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [overall, setOverall] = useState([]);
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('points');
  const [editMode, setEditMode] = useState(false);
  const [editStandings, setEditStandings] = useState([]);
  const [selectedSport, setSelectedSport] = useState(null);
  const [sportResult, setSportResult] = useState(null);
  const [sportSortBy, setSportSortBy] = useState('points');
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const [or, sr, tr] = await Promise.all([
        resultsAPI.getOverall(selectedYear),
        sportsAPI.getAll(selectedYear),
        teamsAPI.getAll(selectedYear),
      ]);
      setOverall(or.data);
      setSports(sr.data);
      setTeams(tr.data);
      setEditStandings(tr.data.map(t => ({ teamId: t._id, teamName: t.name, points: t.totalPoints })));
    } catch (e) { toast.error('Failed to load results'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [selectedYear]);

  const handleSportClick = async (sport) => {
    setSelectedSport(sport);
    try {
      const res = await resultsAPI.getSportResult(selectedYear, sport._id);
      setSportResult(res.data);
    } catch (e) { toast.error('Failed to load sport results'); }
  };

  const handleSaveStandings = async () => {
    try {
      await resultsAPI.updateOverall(selectedYear, editStandings);
      toast.success('Standings updated!');
      setEditMode(false);
      load();
    } catch (e) { toast.error('Failed to save'); }
  };

  const sortedOverall = [...overall].sort((a, b) =>
    sortBy === 'points' ? b.totalPoints - a.totalPoints : a.name.localeCompare(b.name)
  );
  const maxPts = Math.max(...overall.map(t => t.totalPoints || 0), 1);

  const rankBadge = (i) => {
    if (i === 0) return <span style={{ fontSize: '1.4rem' }}>🥇</span>;
    if (i === 1) return <span style={{ fontSize: '1.4rem' }}>🥈</span>;
    if (i === 2) return <span style={{ fontSize: '1.4rem' }}>🥉</span>;
    return <span style={{ color: 'var(--text-muted)', fontFamily: 'Bebas Neue', fontSize: '1.1rem' }}>#{i + 1}</span>;
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">🏆 Results & Standings</h1>
        <p className="page-subtitle">{selectedYear} Tournament</p>
      </div>

      {/* Overall Standings */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="flex-between" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.5rem', letterSpacing: 3, background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Overall Championship Standings
          </div>
          <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button className={`tab ${sortBy === 'points' ? 'active' : ''}`} onClick={() => setSortBy('points')}>By Points</button>
              <button className={`tab ${sortBy === 'name' ? 'active' : ''}`} onClick={() => setSortBy('name')}>By Name</button>
            </div>
            {isEditor && (
              <button className={`btn ${editMode ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => editMode ? handleSaveStandings() : setEditMode(true)}>
                {editMode ? '💾 Save' : '✏️ Edit Points'}
              </button>
            )}
            {editMode && <button className="btn btn-secondary btn-sm" onClick={() => setEditMode(false)}>Cancel</button>}
          </div>
        </div>

        {loading ? <div className="spinner" /> : (
          sortedOverall.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <p>No teams registered yet.</p>
            </div>
          ) : (
            sortedOverall.map((team, i) => (
              <div key={team._id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 0',
                borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ minWidth: 40, textAlign: 'center' }}>{rankBadge(i)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>{team.name}</div>
                  <div className="points-bar">
                    <div className="points-bar-fill" style={{ width: `${((team.totalPoints || 0) / maxPts) * 100}%` }} />
                  </div>
                </div>
                {editMode ? (
                  <input
                    type="number"
                    value={editStandings.find(s => s.teamId === team._id)?.points ?? team.totalPoints}
                    onChange={e => setEditStandings(prev => prev.map(s => s.teamId === team._id ? { ...s, points: Number(e.target.value) } : s))}
                    className="form-input"
                    style={{ width: 90, textAlign: 'center' }}
                  />
                ) : (
                  <div style={{ textAlign: 'right', minWidth: 70 }}>
                    <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.6rem', color: 'var(--accent-primary)', lineHeight: 1 }}>{team.totalPoints || 0}</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>POINTS</div>
                  </div>
                )}
              </div>
            ))
          )
        )}
      </div>

      {/* Sport-wise results */}
      <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.5rem', letterSpacing: 3, marginBottom: 16, color: 'var(--text-secondary)' }}>
        Sport-wise Performance
      </div>

      {selectedSport && sportResult ? (
        <div className="card" style={{ marginBottom: 20 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedSport(null); setSportResult(null); }} style={{ marginBottom: 16 }}>
            ← All Sports
          </button>
          <div className="flex-between" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '2rem' }}>{sportResult.sport?.icon}</span>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: 2 }}>{sportResult.sport?.name}</div>
            </div>
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button className={`tab ${sportSortBy === 'points' ? 'active' : ''}`} onClick={() => setSportSortBy('points')}>By Points</button>
              <button className={`tab ${sportSortBy === 'name' ? 'active' : ''}`} onClick={() => setSportSortBy('name')}>By Name</button>
            </div>
          </div>

          {[...sportResult.results].sort((a, b) => sportSortBy === 'points' ? b.points - a.points : a.teamName.localeCompare(b.teamName)).map((r, i) => (
            <div key={r.teamName} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ minWidth: 40, textAlign: 'center' }}>{rankBadge(i)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{r.teamName}</div>
                <div className="points-bar"><div className="points-bar-fill" style={{ width: `${(r.points / Math.max(...sportResult.results.map(x => x.points), 1)) * 100}%` }} /></div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{r.points}</div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>PTS</div>
              </div>
            </div>
          ))}

          {sportResult.valuablePlayers?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: 2, color: 'var(--accent-secondary)', marginBottom: 10 }}>⭐ Valuable Players</div>
              {sportResult.valuablePlayers.map((vp, i) => (
                <div key={i} className="player-row">
                  <div className="player-avatar-placeholder">⭐</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{vp.playerName}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>{vp.teamName}</div>
                  </div>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', color: 'var(--accent-secondary)' }}>{vp.points} pts</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid-3">
          {sports.map(sport => (
            <div key={sport._id} className="card card-clickable" onClick={() => handleSportClick(sport)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: '1.6rem' }}>{sport.icon}</span>
                <div style={{ fontFamily: 'Bebas Neue', fontSize: '1rem', letterSpacing: 2 }}>{sport.name}</div>
              </div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                {(sport.teamResults || []).length} teams · Click to view →
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
