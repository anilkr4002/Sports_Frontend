import React, { useState, useEffect } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { sportsAPI, teamsAPI } from '../services/api';
import toast from 'react-hot-toast';

const SPORT_ICONS = ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏏', '🏑', '🏒', '🏓', '🏸', '🥊', '🤼', '🏊', '🏃', '🚴', '🏹', '🤸', '🏋️', '🤺', '🎯', '⛳'];

function SportDetail({ sport, onBack, isEditor, year, teams }) {
  const [results, setResults] = useState(sport.teamResults || []);
  const [valuablePlayers, setValuablePlayers] = useState(sport.valuablePlayers || []);
  const [editResults, setEditResults] = useState(false);
  const [sortBy, setSortBy] = useState('points'); // points | name

  const sortedResults = [...results].sort((a, b) => sortBy === 'points' ? b.points - a.points : a.teamName.localeCompare(b.teamName));
  const maxPoints = Math.max(...results.map(r => r.points), 1);

  const addTeamToResult = (team) => {
    if (results.find(r => r.teamName === team.name)) return;
    setResults(p => [...p, { teamId: team._id, teamName: team.name, points: 0, rank: 0 }]);
  };

  const saveResults = async () => {
    try {
      await sportsAPI.updateResults(year, sport._id, results);
      toast.success('Results saved!');
      setEditResults(false);
    } catch (e) { toast.error('Failed to save'); }
  };

  const addValuablePlayer = () => {
    setValuablePlayers(p => [...p, { playerName: '', teamName: '', points: 0 }]);
  };

  const saveValuablePlayers = async () => {
    try {
      await sportsAPI.updateValuablePlayers(year, sport._id, valuablePlayers);
      toast.success('Players saved!');
    } catch (e) { toast.error('Failed'); }
  };

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>
        ← Back to Sports
      </button>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div style={{ fontSize: '3rem' }}>{sport.icon}</div>
          <div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '2rem', letterSpacing: 3 }}>{sport.name}</div>
            {sport.description && <div className="text-muted">{sport.description}</div>}
          </div>
        </div>

        {/* Sort options */}
        <div className="flex-between" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div className="tabs">
            <button className={`tab ${sortBy === 'points' ? 'active' : ''}`} onClick={() => setSortBy('points')}>By Points</button>
            <button className={`tab ${sortBy === 'name' ? 'active' : ''}`} onClick={() => setSortBy('name')}>By Name</button>
          </div>
          {isEditor && (
            <button className="btn btn-primary btn-sm" onClick={() => setEditResults(!editResults)}>
              {editResults ? 'View Mode' : '✏️ Edit Results'}
            </button>
          )}
        </div>

        {/* Add teams (editor) */}
        {editResults && (
          <div style={{ marginBottom: 16 }}>
            <div className="form-label">Add Teams to This Sport</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {teams.filter(t => !results.find(r => r.teamName === t.name)).map(team => (
                <button key={team._id} className="btn btn-secondary btn-sm" onClick={() => addTeamToResult(team)}>
                  + {team.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results table */}
        {sortedResults.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <p>No results added yet. {isEditor && 'Click Edit Results to add teams.'}</p>
          </div>
        ) : (
          <div>
            {sortedResults.map((result, i) => (
              <div key={result.teamName} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 0',
                borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ minWidth: 32, fontFamily: 'Bebas Neue', fontSize: '1.2rem' }}
                  className={`rank-${i + 1}`}>
                  {i + 1 <= 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{result.teamName}</div>
                  <div className="points-bar">
                    <div className="points-bar-fill" style={{ width: `${(result.points / maxPoints) * 100}%` }} />
                  </div>
                </div>
                {editResults ? (
                  <input
                    type="number"
                    value={result.points}
                    onChange={e => setResults(prev => prev.map(r => r.teamName === result.teamName ? { ...r, points: Number(e.target.value) } : r))}
                    className="form-input"
                    style={{ width: 80, textAlign: 'center' }}
                  />
                ) : (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{result.points}</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>PTS</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {editResults && (
          <button className="btn btn-primary btn-sm mt-16" onClick={saveResults}>💾 Save Results</button>
        )}
      </div>

      {/* Valuable Players */}
      <div className="card">
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.3rem', letterSpacing: 2, color: 'var(--accent-secondary)' }}>
            ⭐ Valuable Players
          </div>
          {isEditor && (
            <div className="flex gap-8">
              <button className="btn btn-secondary btn-sm" onClick={addValuablePlayer}>+ Add Player</button>
              <button className="btn btn-primary btn-sm" onClick={saveValuablePlayers}>💾 Save</button>
            </div>
          )}
        </div>
        {valuablePlayers.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px 0' }}><p>No valuable players listed yet.</p></div>
        ) : (
          valuablePlayers.map((vp, i) => (
            <div key={i} className="player-row">
              <div style={{ minWidth: 28, color: 'var(--accent-secondary)', fontWeight: 700 }}>#{i + 1}</div>
              <div className="player-avatar-placeholder">⭐</div>
              {isEditor ? (
                <>
                  <input className="form-input" placeholder="Player name" value={vp.playerName} onChange={e => setValuablePlayers(prev => prev.map((p, j) => j === i ? { ...p, playerName: e.target.value } : p))} style={{ flex: 1 }} />
                  <input className="form-input" placeholder="Team" value={vp.teamName} onChange={e => setValuablePlayers(prev => prev.map((p, j) => j === i ? { ...p, teamName: e.target.value } : p))} style={{ flex: 1 }} />
                  <input type="number" className="form-input" placeholder="Points" value={vp.points} onChange={e => setValuablePlayers(prev => prev.map((p, j) => j === i ? { ...p, points: Number(e.target.value) } : p))} style={{ width: 80 }} />
                  <button className="btn btn-danger btn-sm btn-icon" onClick={() => setValuablePlayers(prev => prev.filter((_, j) => j !== i))}>🗑️</button>
                </>
              ) : (
                <>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{vp.playerName}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>{vp.teamName}</div>
                  </div>
                  <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', color: 'var(--accent-secondary)' }}>{vp.points} pts</div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function SportsPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSport, setSelectedSport] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', icon: '⚽', description: '' });
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const [sr, tr] = await Promise.all([sportsAPI.getAll(selectedYear), teamsAPI.getAll(selectedYear)]);
      setSports(sr.data);
      setTeams(tr.data);
    } catch (e) { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); setSelectedSport(null); }, [selectedYear]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      await sportsAPI.create(selectedYear, form);
      toast.success('Sport added!');
      setForm({ name: '', icon: '⚽', description: '' });
      setShowAdd(false);
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this sport?')) return;
    try {
      await sportsAPI.delete(selectedYear, id);
      toast.success('Deleted');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  if (selectedSport) {
    return (
      <div className="page">
        <SportDetail
          sport={selectedSport}
          onBack={() => { setSelectedSport(null); load(); }}
          isEditor={isEditor}
          year={selectedYear}
          teams={teams}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">⚽ Sports</h1>
          <p className="page-subtitle">{selectedYear} Tournament · {sports.length} Sports</p>
        </div>
        {isEditor && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Add Sport</button>
        )}
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 14 }}>Add Sport</div>
          <form onSubmit={handleAdd}>
            <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Sport Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Description</label>
                <input className="form-input" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Icon</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {SPORT_ICONS.map(ic => (
                  <button key={ic} type="button" onClick={() => setForm(p => ({ ...p, icon: ic }))}
                    style={{ fontSize: '1.4rem', background: form.icon === ic ? 'var(--accent-primary)' : 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 8px', cursor: 'pointer' }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-8">
              <button type="submit" className="btn btn-primary btn-sm">Add Sport</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="spinner" /> : (
        sports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">⚽</div>
            <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No Sports Added</h3>
            <p>Add sports for this tournament year.</p>
          </div>
        ) : (
          <div className="grid-4">
            {sports.map(sport => (
              <div key={sport._id} className="sport-card" onClick={() => setSelectedSport(sport)}>
                <div className="sport-icon">{sport.icon}</div>
                <div className="sport-name">{sport.name}</div>
                {sport.description && <div className="text-muted" style={{ fontSize: '0.8rem', position: 'relative', marginTop: 4 }}>{sport.description}</div>}
                <div style={{ position: 'relative', marginTop: 8, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  {(sport.teamResults || []).length} teams competing
                </div>
                {isEditor && (
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ position: 'absolute', top: 8, right: 8, padding: '4px 8px', fontSize: '0.75rem' }}
                    onClick={(e) => { e.stopPropagation(); handleDelete(sport._id, e); }}
                  >
                    🗑️
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
