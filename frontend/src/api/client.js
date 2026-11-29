const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('spendwise_token');

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${response.status}`);
  }

  return response.json();
}

export async function ensureDemoLogin() {
  let token = localStorage.getItem('spendwise_token');
  if (token) return token;

  const data = await apiRequest('/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'aarav@spendwise.test',
      password: 'password123',
    }),
  });

  if (data.token) {
    localStorage.setItem('spendwise_token', data.token);
    return data.token;
  }
  return null;
}
