import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Don't set Content-Type for FormData - let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (voterId, password, role) => 
    api.post('/auth/login', { voterId, password, role }),
  
  getMe: () => 
    api.get('/auth/me'),
  
  // Public registration removed - only admins can add voters
};

// Voter API
export const voterAPI = {
  getCandidates: () => 
    api.get('/voters/candidates'),
  
  castVote: (candidateId) => 
    api.post(`/voters/vote/${candidateId}`)
};

// Admin API
export const adminAPI = {
  addCandidate: (formData) =>
    api.post('/admin/addCandidate', formData),

  updateCandidate: (id, formData) =>
    api.put(`/admin/updateCandidate/${id}`, formData),
  
  deleteCandidate: (id) =>
    api.delete(`/admin/deleteCandidate/${id}`),
  
  getResults: () =>
    api.get('/admin/results'),
  
  getSettings: () =>
    api.get('/admin/settings'),
  
  updateSettings: (settings) =>
    api.put('/admin/settings', settings),
  
  getVoters: () =>
    api.get('/admin/voters'),
  
  addVoter: (voterId, name, password) =>
    api.post('/admin/voters', { voterId, name, password }),

  updateVoter: (id, voterId, name, password) =>
    api.put(`/admin/voters/${id}`, { voterId, name, password }),

  deleteVoter: (id) =>
    api.delete(`/admin/voters/${id}`),

  importVoters: (voters) =>
    api.post('/admin/voters/import', { voters }),

  exportVoters: () =>
    api.get('/admin/voters/export', { responseType: 'blob' }),

  exportResults: () =>
    api.get('/admin/results/export', { responseType: 'blob' }),

  exportCandidates: () =>
    api.get('/admin/candidates/export', { responseType: 'blob' }),
  
  getTurnout: () =>
    api.get('/admin/turnout'),

  getVoteHistory: (page = 1, limit = 50, electionId = 'all') =>
    api.get(`/admin/vote-history?page=${page}&limit=${limit}&electionId=${electionId}`),

  getElections: () =>
    api.get('/admin/elections'),

  startNewElection: (options) =>
    api.post('/admin/start-new-election', options)
};

export default api;

