const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

function getLoginId() {
  try {
    const raw = localStorage.getItem('summarizer_user');
    if (!raw) return null;
    return JSON.parse(raw).login_id || null;
  } catch {
    return null;
  }
}

function parseErrorDetail(data) {
  if (!data?.detail) return 'Request failed';
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail.map((e) => e.msg || JSON.stringify(e)).join('; ');
  }
  return String(data.detail);
}

async function request(path, options = {}) {
  const loginId = getLoginId();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (loginId && !options.skipAuth) {
    headers['X-Login-Id'] = loginId;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      'Cannot reach the API. Start the backend: cd backend && python run.py'
    );
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(parseErrorDetail(error) || `HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  health: () => request('/health', { skipAuth: true }),

  register: (body) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  login: (body) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  me: () => request('/auth/me'),

  stats: () => request('/auth/stats'),

  analyze: (body) =>
    request('/summaries/analyze', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listSummaries: ({ q, mode, starredOnly, page = 1, pageSize = 20 } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (mode) params.set('mode', mode);
    if (starredOnly) params.set('starred_only', 'true');
    params.set('page', String(page));
    params.set('page_size', String(pageSize));
    return request(`/summaries?${params}`);
  },

  getSummary: (id) => request(`/summaries/${id}`),

  toggleStar: (id) => request(`/summaries/${id}/star`, { method: 'PATCH' }),

  deleteSummary: (id) => request(`/summaries/${id}`, { method: 'DELETE' }),
};
