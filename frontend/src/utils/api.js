/**
 * PatrolAI API Client
 * Handles communication with Backend and AI Service
 */

export const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
export const AI_SERVICE_URL = import.meta.env.VITE_AI_URL || 'http://localhost:5056';

// ── Backend API ──────────────────────────────────────────────────────────────

export const api = {
  // Dashboard
  async getDashboardStats() {
    const res = await fetch(`${BACKEND_URL}/api/dashboard/stats`);
    return res.json();
  },

  // Officers
  async getOfficers() {
    const res = await fetch(`${BACKEND_URL}/api/officers`);
    return res.json();
  },

  async addOfficer(data) {
    const res = await fetch(`${BACKEND_URL}/api/officers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateOfficer(id, data) {
    const res = await fetch(`${BACKEND_URL}/api/officers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteOfficer(id) {
    const res = await fetch(`${BACKEND_URL}/api/officers/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Incidents
  async getIncidents(filters = {}) {
    const params = new URLSearchParams(filters);
    const res = await fetch(`${BACKEND_URL}/api/incidents?${params}`);
    return res.json();
  },

  async reportIncident(data) {
    const formData = new FormData();
    Object.entries(data).forEach(([key, val]) => {
      if (val !== null && val !== undefined) formData.append(key, val);
    });
    const res = await fetch(`${BACKEND_URL}/api/incidents`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },

  async updateIncident(id, data) {
    const res = await fetch(`${BACKEND_URL}/api/incidents/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Notifications
  async getNotifications() {
    const res = await fetch(`${BACKEND_URL}/api/notifications`);
    return res.json();
  },

  async markNotificationRead(id) {
    const res = await fetch(`${BACKEND_URL}/api/notifications/${id}/read`, { method: 'PUT' });
    return res.json();
  },

  async markAllRead() {
    const res = await fetch(`${BACKEND_URL}/api/notifications/read-all`, { method: 'PUT' });
    return res.json();
  },

  // CSV Upload
  async uploadCSV(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BACKEND_URL}/api/upload-csv`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },
};

// ── AI Service API ───────────────────────────────────────────────────────────

export const aiApi = {
  async getHotspots(clusters = 8) {
    const res = await fetch(`${AI_SERVICE_URL}/api/hotspots?clusters=${clusters}`);
    return res.json();
  },

  async getTimeAnalysis() {
    const res = await fetch(`${AI_SERVICE_URL}/api/time-analysis`);
    return res.json();
  },

  async getRoutes(patrols = 4) {
    const res = await fetch(`${AI_SERVICE_URL}/api/routes?patrols=${patrols}`);
    return res.json();
  },

  async getSmartSuggestion(hour = null) {
    const params = hour !== null ? `?hour=${hour}` : '';
    const res = await fetch(`${AI_SERVICE_URL}/api/smart-suggestion${params}`);
    return res.json();
  },

  async predictRisk(latitude, longitude, hour) {
    const res = await fetch(`${AI_SERVICE_URL}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude, longitude, hour }),
    });
    return res.json();
  },

  async getAnalytics() {
    const res = await fetch(`${AI_SERVICE_URL}/api/analytics`);
    return res.json();
  },

  async getCrimes(filters = {}) {
    const params = new URLSearchParams(filters);
    const res = await fetch(`${AI_SERVICE_URL}/api/crimes?${params}`);
    return res.json();
  },

  async runSimulation(hour, extraPatrols) {
    const res = await fetch(`${AI_SERVICE_URL}/api/simulation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hour, extra_patrols: extraPatrols }),
    });
    return res.json();
  },

  async uploadData(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${AI_SERVICE_URL}/api/upload-data`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

export function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - new Date(timestamp)) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function riskColor(score) {
  if (score >= 8) return 'var(--accent-red)';
  if (score >= 6) return 'var(--accent-orange)';
  if (score >= 4) return 'var(--accent-yellow)';
  return 'var(--accent-green)';
}

export function riskLabel(score) {
  if (score >= 8) return 'CRITICAL';
  if (score >= 6) return 'HIGH';
  if (score >= 4) return 'MODERATE';
  return 'LOW';
}

export function severityBadge(severity) {
  if (severity >= 5) return 'badge-critical';
  if (severity >= 4) return 'badge-high';
  if (severity >= 3) return 'badge-medium';
  return 'badge-low';
}
