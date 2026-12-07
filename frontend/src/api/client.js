const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

let cachedSubjects = null;
let cachedHistory = null;

export function getCachedSubjects() {
  return cachedSubjects;
}

export function getCachedMatchHistory() {
  return cachedHistory;
}

async function apiRequest(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export async function fetchSubjects() {
  const res = await apiRequest('/api/subjects');
  if (Array.isArray(res.subjects)) {
    cachedSubjects = res.subjects;
  }
  return res;
}

export function fetchQuestionsByDifficulty(difficulty, params = {}) {
  const qs = new URLSearchParams();
  if (params.subject) qs.set('subject', params.subject);
  if (params.limit) qs.set('limit', String(params.limit));
  if (Array.isArray(params.exclude) && params.exclude.length > 0) {
    qs.set('exclude', params.exclude.join(','));
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest(`/api/questions/difficulty/${encodeURIComponent(difficulty)}${suffix}`);
}

export function createMatchApi(payload) {
  return apiRequest('/api/matches', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function replenishMatchApi(matchId, payload) {
  return apiRequest(`/api/matches/${encodeURIComponent(matchId)}/replenish`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function completeMatchApi(matchId, payload) {
  const res = await apiRequest(`/api/matches/${encodeURIComponent(matchId)}/complete`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  cachedHistory = null;
  return res;
}

export async function fetchMatchHistoryApi(limit = 15) {
  const res = await apiRequest(`/api/matches/history?limit=${limit}`);
  if (Array.isArray(res.matches)) {
    cachedHistory = res.matches;
  }
  return res;
}
