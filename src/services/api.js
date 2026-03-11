import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  google: (data) => API.post('/auth/google', data),
  me: () => API.get('/auth/me'),
};

export const collegesAPI = {
  register: (data) => API.post('/colleges/register', data),
  find: (collegeId) => API.get(`/colleges/find/${collegeId}`),
  getMine: () => API.get('/colleges/mine'),
  updateMine: (data) => API.patch('/colleges/mine', data),
};

export const usersAPI = {
  getAll: () => API.get('/users'),
  addEditor: (data) => API.post('/users/add-editor', data),
  updateRole: (id, role) => API.patch(`/users/${id}/role`, { role }),
  delete: (id) => API.delete(`/users/${id}`),
};

export const auctionAPI = {
  getAll: (year) => API.get(`/auction/${year}`),
  add: (year, data) => API.post(`/auction/${year}`, data),
  upload: (year, file) => { const fd = new FormData(); fd.append('file', file); return API.post(`/auction/${year}/upload`, fd); },
  delete: (year, id) => API.delete(`/auction/${year}/${id}`),
  clear: (year) => API.delete(`/auction/${year}`),
};

export const teamsAPI = {
  getAll: (year) => API.get(`/teams/${year}`),
  getOne: (year, id) => API.get(`/teams/${year}/${id}`),
  create: (year, formData) => API.post(`/teams/${year}`, formData),
  update: (year, id, formData) => API.patch(`/teams/${year}/${id}`, formData),
  uploadTeams: (year, file) => { const fd = new FormData(); fd.append('file', file); return API.post(`/teams/${year}/upload`, fd); },
  addPlayer: (year, id, data) => API.post(`/teams/${year}/${id}/players`, data),
  editPlayer: (year, teamId, playerId, data) => API.patch(`/teams/${year}/${teamId}/players/${playerId}`, data),
  deletePlayer: (year, teamId, playerId) => API.delete(`/teams/${year}/${teamId}/players/${playerId}`),
  uploadPlayers: (year, id, file) => { const fd = new FormData(); fd.append('file', file); return API.post(`/teams/${year}/${id}/players/upload`, fd); },
  updatePoints: (year, id, points) => API.patch(`/teams/${year}/${id}/points`, { points }),
  delete: (year, id) => API.delete(`/teams/${year}/${id}`),
};

export const sportsAPI = {
  getAll: (year) => API.get(`/sports/${year}`),
  getOne: (year, id) => API.get(`/sports/${year}/${id}`),
  create: (year, data) => API.post(`/sports/${year}`, data),
  updateResults: (year, id, teamResults) => API.patch(`/sports/${year}/${id}/results`, { teamResults }),
  updateValuablePlayers: (year, id, valuablePlayers) => API.patch(`/sports/${year}/${id}/valuable-players`, { valuablePlayers }),
  delete: (year, id) => API.delete(`/sports/${year}/${id}`),
};

export const resultsAPI = {
  getOverall: (year) => API.get(`/results/${year}/overall`),
  getSportResult: (year, sportId) => API.get(`/results/${year}/sport/${sportId}`),
  updateOverall: (year, standings) => API.patch(`/results/${year}/overall`, { standings }),
};

export const announcementsAPI = {
  getAll: (year) => API.get(`/announcements/${year}`),
  create: (year, data) => API.post(`/announcements/${year}`, data),
  update: (year, id, data) => API.patch(`/announcements/${year}/${id}`, data),
  delete: (year, id) => API.delete(`/announcements/${year}/${id}`),
};

export const trendingAPI = {
  getAll: (year) => API.get(`/trending/${year}`),
  upload: (year, formData) => API.post(`/trending/${year}`, formData),
  interact: (year, id, action) => API.patch(`/trending/${year}/${id}/interact`, { action }),
  delete: (year, id) => API.delete(`/trending/${year}/${id}`),
};

export default API;
