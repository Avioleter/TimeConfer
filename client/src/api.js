const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '请求失败');
  return data;
}

export const auth = {
  register: (username, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
  login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  me: () => request('/auth/me'),
};

export const schedules = {
  list: () => request('/schedules'),
  get: (id) => request(`/schedules/${id}`),
  getByType: (dayType) => request(`/schedules/type/${dayType}`),
  update: (id, data) => request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

export const logs = {
  getToday: () => request('/logs/today'),
  saveToday: (data) => request('/logs/today', { method: 'POST', body: JSON.stringify(data) }),
  toggleTask: (taskName) => request('/logs/toggle-task', { method: 'POST', body: JSON.stringify({ task_name: taskName }) }),
  getWeek: () => request('/logs/week'),
  getStats: () => request('/logs/stats'),
};
