import React, { useState, useEffect } from 'react';
import { useYear } from '../context/YearContext';
import { useAuth } from '../context/AuthContext';
import { teamsAPI } from '../services/api';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : '';

function getVal(data, key) {
  if (!data) return '-';
  if (typeof data.get === 'function') return data.get(key) ?? '-';
  return data[key] ?? '-';
}

// ─────────────────────────────────────────────────────────────
// Team Detail / Players View
// ─────────────────────────────────────────────────────────────
function TeamDetail({ team: initialTeam, onBack, isEditor, year }) {
  const [team, setTeam] = useState(initialTeam);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ name: '', playerId: '' });
  const [editingPlayer, setEditingPlayer] = useState(null); // { _id, name, playerId }
  const [search, setSearch] = useState('');

  const players = team.players || [];
  const columns = team.columns || [];

  const refreshTeam = async () => {
    try {
      const res = await teamsAPI.getOne(year, team._id);
      setTeam(res.data);
    } catch (e) {}
  };

  const handleUploadPlayers = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const tid = toast.loading('Parsing players...');
    try {
      const res = await teamsAPI.uploadPlayers(year, team._id, file);
      toast.success('Players imported!', { id: tid });
      setTeam(res.data.team);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed', { id: tid });
    }
    e.target.value = '';
  };

  const handleAddPlayer = async () => {
    if (!newPlayer.name.trim()) { toast.error('Player name required'); return; }
    try {
      const res = await teamsAPI.addPlayer(year, team._id, newPlayer);
      setTeam(res.data);
      setNewPlayer({ name: '', playerId: '' });
      setShowAddPlayer(false);
      toast.success('Player added');
    } catch (e) { toast.error('Failed to add player'); }
  };

  const handleEditPlayer = async () => {
    if (!editingPlayer?.name.trim()) { toast.error('Name required'); return; }
    try {
      const res = await teamsAPI.editPlayer(year, team._id, editingPlayer._id, { name: editingPlayer.name, playerId: editingPlayer.playerId });
      setTeam(res.data);
      setEditingPlayer(null);
      toast.success('Player updated');
    } catch (e) { toast.error('Failed to update'); }
  };

  const handleDeletePlayer = async (playerId) => {
    if (!window.confirm('Remove this player?')) return;
    try {
      const res = await teamsAPI.deletePlayer(year, team._id, playerId);
      setTeam(res.data.team);
      toast.success('Player removed');
    } catch (e) { toast.error('Failed to remove player'); }
  };

  const filteredPlayers = players.filter(p =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.playerId?.toLowerCase().includes(search.toLowerCase())
  );

  const extraCols = columns.filter(c => {
    const cl = c.toLowerCase();
    return cl !== 'name' && cl !== 'id' && cl !== 'playerid' && cl !== 'player_id';
  }).slice(0, 3);

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 20 }}>← Back to Teams</button>

      {/* Captain Banner */}
      <div className="captain-banner" style={{ borderRadius: '16px 16px 0 0', marginBottom: 0 }}>
        {team.captainPhoto ? (
          <img src={`${API_BASE}${team.captainPhoto}`} alt={team.captainName} className="captain-photo" />
        ) : (
          <div className="captain-photo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', background: 'var(--bg-secondary)' }}>👤</div>
        )}
        <div className="captain-label">Captain</div>
        <div className="captain-name">{team.captainName || 'Not assigned'}</div>
      </div>

      {/* Team info bar */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderTop: 'none', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: isEditor ? 12 : 0, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {team.logo && <img src={`${API_BASE}${team.logo}`} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'contain', border: '1px solid var(--border)' }} />}
            <div>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.5rem', letterSpacing: 2 }}>{team.name}</div>
              <div className="text-muted">{players.length} Players · {team.totalPoints} pts</div>
            </div>
          </div>
          {isEditor && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                📂 Upload Players CSV
                <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={handleUploadPlayers} />
              </label>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddPlayer(!showAddPlayer)}>
                {showAddPlayer ? '✕ Cancel' : '+ Add Player'}
              </button>
            </div>
          )}
        </div>

        {/* Add player form */}
        {showAddPlayer && isEditor && (
          <div style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: 14, marginTop: 8 }}>
            <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 1, color: 'var(--accent-primary)', marginBottom: 10 }}>New Player</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input className="form-input" placeholder="Player Name *" value={newPlayer.name} onChange={e => setNewPlayer(p => ({ ...p, name: e.target.value }))} style={{ flex: '1 1 160px', minWidth: 120 }} />
              <input className="form-input" placeholder="Player ID / Roll No." value={newPlayer.playerId} onChange={e => setNewPlayer(p => ({ ...p, playerId: e.target.value }))} style={{ flex: '1 1 130px' }} />
              <button className="btn btn-primary btn-sm" onClick={handleAddPlayer}>Add</button>
            </div>
          </div>
        )}
      </div>

      {/* Search players */}
      {players.length > 5 && (
        <div style={{ background: 'var(--bg-card)', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)', padding: '10px 20px' }}>
          <input className="form-input" placeholder="🔍 Search players..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
        </div>
      )}

      {/* Players list */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderTop: 'none', borderRadius: '0 0 16px 16px', overflow: 'hidden' }}>
        {filteredPlayers.length === 0 ? (
          <div className="empty-state" style={{ padding: '32px 0' }}>
            <div className="empty-state-icon">👥</div>
            <p>{search ? `No players matching "${search}"` : 'No players added yet'}</p>
          </div>
        ) : filteredPlayers.map((player, i) => (
          <div key={player._id || i}>
            {/* Edit form inline */}
            {editingPlayer?._id === player._id ? (
              <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', minWidth: 28 }}>#{i + 1}</span>
                  <input className="form-input" value={editingPlayer.name} onChange={e => setEditingPlayer(p => ({ ...p, name: e.target.value }))} style={{ flex: '1 1 150px' }} />
                  <input className="form-input" placeholder="Player ID" value={editingPlayer.playerId} onChange={e => setEditingPlayer(p => ({ ...p, playerId: e.target.value }))} style={{ flex: '1 1 120px' }} />
                  <button className="btn btn-primary btn-sm" onClick={handleEditPlayer}>💾 Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditingPlayer(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="player-row" key={player._id || i}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', minWidth: 28, fontWeight: 700 }}>{i + 1}</div>
                {player.photo ? (
                  <img src={`${API_BASE}${player.photo}`} alt={player.name} className="player-avatar" />
                ) : (
                  <div className="player-avatar-placeholder">👤</div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{player.name}</div>
                  {player.playerId && <div className="text-muted" style={{ fontSize: '0.78rem' }}>ID: {player.playerId}</div>}
                </div>
                {/* Extra columns from CSV */}
                {extraCols.map(col => (
                  <div key={col} style={{ textAlign: 'right', minWidth: 70 }}>
                    <div className="text-muted" style={{ fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: 1 }}>{col}</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{getVal(player.data, col)}</div>
                  </div>
                ))}
                {isEditor && (
                  <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
                    <button
                      className="btn btn-secondary btn-sm btn-icon"
                      onClick={() => setEditingPlayer({ _id: player._id, name: player.name, playerId: player.playerId || '' })}
                      style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                      title="Edit player"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-danger btn-sm btn-icon"
                      onClick={() => handleDeletePlayer(player._id)}
                      style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                      title="Delete player"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Teams Page
// ─────────────────────────────────────────────────────────────
export default function TeamsPage() {
  const { selectedYear } = useYear();
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [form, setForm] = useState({ name: '', captainName: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [captainFile, setCaptainFile] = useState(null);
  const [search, setSearch] = useState('');
  const isEditor = ['editor', 'owner'].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const res = await teamsAPI.getAll(selectedYear);
      setTeams(res.data);
    } catch (e) { toast.error('Failed to load teams'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); setSelectedTeam(null); }, [selectedYear]);

  const handleAddTeam = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('captainName', form.captainName);
      if (logoFile) fd.append('logo', logoFile);
      if (captainFile) fd.append('captainPhoto', captainFile);
      await teamsAPI.create(selectedYear, fd);
      toast.success('Team created!');
      setForm({ name: '', captainName: '' });
      setLogoFile(null); setCaptainFile(null);
      setShowAddTeam(false);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to create team'); }
  };

  const handleUploadTeams = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await teamsAPI.uploadTeams(selectedYear, file);
      toast.success('Teams imported!');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed'); }
    e.target.value = '';
  };

  const handleDeleteTeam = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this team and all its players?')) return;
    try {
      await teamsAPI.delete(selectedYear, id);
      toast.success('Team deleted');
      load();
    } catch (e) { toast.error('Failed'); }
  };

  const filtered = teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  if (selectedTeam) {
    return (
      <div className="page">
        <TeamDetail
          team={selectedTeam}
          onBack={() => { setSelectedTeam(null); load(); }}
          isEditor={isEditor}
          year={selectedYear}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 className="page-title">🛡️ Teams</h1>
          <p className="page-subtitle">{selectedYear} Tournament · {teams.length} Teams</p>
        </div>
        {isEditor && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
              📂 Upload CSV
              <input type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={handleUploadTeams} />
            </label>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddTeam(!showAddTeam)}>
              {showAddTeam ? '✕ Cancel' : '+ Add Team'}
            </button>
          </div>
        )}
      </div>

      {showAddTeam && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: 2, color: 'var(--accent-primary)', marginBottom: 12 }}>New Team</div>
          <form onSubmit={handleAddTeam}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Team Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Captain Name</label>
                <input className="form-input" value={form.captainName} onChange={e => setForm(p => ({ ...p, captainName: e.target.value }))} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Team Logo</label>
                <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="form-input" style={{ padding: 6 }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Captain Photo</label>
                <input type="file" accept="image/*" onChange={e => setCaptainFile(e.target.files[0])} className="form-input" style={{ padding: 6 }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="submit" className="btn btn-primary btn-sm">Create Team</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddTeam(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <input className="form-input" placeholder="🔍 Search teams..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
        {search && <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>Clear</button>}
      </div>

      {loading ? <div className="spinner" /> : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🛡️</div>
          <h3 style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>No Teams Yet</h3>
          <p>Add teams manually or upload a CSV file.</p>
        </div>
      ) : (
        filtered.map(team => (
          <div key={team._id} className="team-card" onClick={() => setSelectedTeam(team)}>
            {team.logo ? (
              <img src={`${API_BASE}${team.logo}`} alt={team.name} className="team-logo" />
            ) : (
              <div className="team-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', background: 'var(--bg-secondary)' }}>🛡️</div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.2rem', letterSpacing: 1.5 }}>{team.name}</div>
              {team.captainName && <div className="text-muted" style={{ fontSize: '0.82rem' }}>Captain: {team.captainName}</div>}
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>{(team.players || []).length} players · Click to manage</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{team.totalPoints}</div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>POINTS</div>
            </div>
            {isEditor && (
              <button className="btn btn-danger btn-sm btn-icon" onClick={(e) => handleDeleteTeam(team._id, e)} style={{ padding: '6px 10px' }}>🗑️</button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
