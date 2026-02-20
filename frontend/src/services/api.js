import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response.data,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setAuthToken(token) {
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  // Generic methods
  async get(url, config) {
    return this.client.get(url, config);
  }

  async post(url, data, config) {
    return this.client.post(url, data, config);
  }

  async put(url, data, config) {
    return this.client.put(url, data, config);
  }

  async patch(url, data, config) {
    return this.client.patch(url, data, config);
  }

  async delete(url, config) {
    return this.client.delete(url, config);
  }

  // Case-specific methods
  async getCases(params) {
    return this.get('/cases', { params });
  }

  async getCaseById(id) {
    return this.get(`/cases/${id}`);
  }

  async createCase(data) {
    return this.post('/cases', data);
  }

  async updateCase(id, data) {
    return this.put(`/cases/${id}`, data);
  }

  async updateCaseStatus(id, status, reason) {
    return this.patch(`/cases/${id}/status`, { status, reason });
  }

  async assignCase(id, assignedToId) {
    return this.patch(`/cases/${id}/assign`, { assignedToId });
  }

  async deleteCase(id) {
    return this.delete(`/cases/${id}`);
  }

  async addCaseNote(caseId, noteData) {
    return this.post(`/cases/${caseId}/notes`, noteData);
  }

  // Evidence methods
  async uploadEvidence(caseId, formData) {
    return this.post(`/evidence/${caseId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async getCaseEvidence(caseId) {
    return this.get(`/evidence/${caseId}`);
  }

  async downloadEvidence(id) {
    const response = await this.client.get(`/evidence/download/${id}`, {
      responseType: 'blob'
    });
    return response;
  }

  async deleteEvidence(id) {
    return this.delete(`/evidence/${id}`);
  }

  async verifyEvidence(id) {
    return this.patch(`/evidence/${id}/verify`);
  }

  // User methods
  async getUsers(params) {
    return this.get('/users', { params });
  }

  async getUserById(id) {
    return this.get(`/users/${id}`);
  }

  async updateUser(id, data) {
    return this.put(`/users/${id}`, data);
  }

  async deleteUser(id) {
    return this.delete(`/users/${id}`);
  }

  async getInvestigators() {
    return this.get('/users/investigators');
  }

  // Dashboard methods
  async getStatistics() {
    return this.get('/dashboard/statistics');
  }

  async getAnalytics(timeRange) {
    return this.get('/dashboard/analytics', { params: { timeRange } });
  }
}

const api = new ApiService();

// Set token from localStorage if it exists
const token = localStorage.getItem('token');
if (token) {
  api.setAuthToken(token);
}

export default api;
