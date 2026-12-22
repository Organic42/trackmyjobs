const TOKEN_KEY = 'trackmyjobs_token';
export const SESSION_EXPIRED = 'session-expired';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Error thrown for any non-2xx response; carries the server's field details. */
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** One place for every API call: adds the token, parses JSON, normalises errors. */
async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the API running?', 0);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // A rejected token means the session ended; AuthContext listens and logs the user out.
    if (res.status === 401 && token) window.dispatchEvent(new Event(SESSION_EXPIRED));
    throw new ApiError(data.error?.message || 'Request failed', res.status, data.error?.details);
  }
  return data;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
};

export const applicationsApi = {
  list: () => request('/applications'),
  insights: () => request('/applications/insights'),
  get: (id) => request(`/applications/${id}`),
  create: (body) => request('/applications', { method: 'POST', body }),
  update: (id, body) => request(`/applications/${id}`, { method: 'PATCH', body }),
  logFollowUp: (id) => request(`/applications/${id}/follow-ups`, { method: 'POST' }),
  remove: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
  loadSample: () => request('/applications/sample', { method: 'POST' }),
};
