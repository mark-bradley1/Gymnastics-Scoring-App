import { API_URL } from './config';

// Credentials are sent with every request using HTTP Basic auth (over HTTPS in production)
let credentials = null;

export function setCredentials(creds) {
  credentials = creds;
}

function toBase64(text) {
  return btoa(unescape(encodeURIComponent(text)));
}

function authHeaders() {
  if (!credentials) return {};
  return { Authorization: `Basic ${toBase64(`${credentials.email}:${credentials.password}`)}` };
}

async function request(method, path, body, { auth = true } = {}) {
  const headers = { Accept: 'application/json', ...(auth ? authHeaders() : {}) };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error("Can't reach the server. Check your internet connection.");
  }

  if (res.status === 401) {
    throw new Error('Email or password is incorrect');
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error((data && data.message) || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Accounts
  register: (dto) => request('POST', '/users/register', dto, { auth: false }),
  me: () => request('GET', '/users/me'),
  getUsers: () => request('GET', '/users'),
  setUserRole: (id, role) => request('PUT', `/users/${id}/role`, { role }),
  createAccount: (dto) => request('POST', '/users', dto),
  // Signed-in user changes their own password (needs the current one)
  changeMyPassword: (currentPassword, newPassword) =>
    request('PUT', '/users/me/password', { currentPassword, newPassword }),
  // Admin sets a temporary password for another account
  resetUserPassword: (id, newPassword) => request('PUT', `/users/${id}/password`, { newPassword }),

  // Gyms
  getGyms: () => request('GET', '/gyms'),
  createGym: (dto) => request('POST', '/gyms', dto),
  updateGym: (id, dto) => request('PUT', `/gyms/${id}`, dto),
  deleteGym: (id) => request('DELETE', `/gyms/${id}`),

  // Gymnasts
  getGymnasts: () => request('GET', '/gymnasts'),
  getGymnast: (id) => request('GET', `/gymnasts/${id}`),
  createGymnast: (dto) => request('POST', '/gymnasts', dto),
  updateGymnast: (id, dto) => request('PUT', `/gymnasts/${id}`, dto),
  deleteGymnast: (id) => request('DELETE', `/gymnasts/${id}`),
  addGymnastParent: (id, email) => request('POST', `/gymnasts/${id}/parents`, { email }),
  removeGymnastParent: (id, parentId) => request('DELETE', `/gymnasts/${id}/parents/${parentId}`),
  getGymnastScores: (gymnastId) => request('GET', `/scores/gymnast/${gymnastId}`),

  // Follows: gymnasts the signed-in user follows
  getFollowedGymnastIds: () => request('GET', '/follows'),
  followGymnast: (gymnastId) => request('PUT', `/follows/${gymnastId}`),
  unfollowGymnast: (gymnastId) => request('DELETE', `/follows/${gymnastId}`),

  // Meets
  getMeets: () => request('GET', '/meets'),
  getMeet: (id) => request('GET', `/meets/${id}`),
  createMeet: (dto) => request('POST', '/meets', dto),
  updateMeet: (id, dto) => request('PUT', `/meets/${id}`, dto),
  deleteMeet: (id) => request('DELETE', `/meets/${id}`),
  getMeetResults: (meetId) => request('GET', `/meets/${meetId}/results`),
  // place: a whole number, or null to go back to the calculated place. event: null for all-around.
  setMeetPlace: (meetId, { gymnastId, event, place }) =>
    request('PUT', `/meets/${meetId}/places`, { gymnastId, event, place }),

  // Meet entries (which gymnasts are in which meet)
  getMeetEntries: (meetId) => request('GET', `/meet-entries?meetId=${meetId}`),
  createMeetEntry: (gymnastId, meetId) => request('POST', '/meet-entries', { gymnastId, meetId }),
  deleteMeetEntry: (id) => request('DELETE', `/meet-entries/${id}`),

  // Scores
  createScore: (dto) => request('POST', '/scores', dto),
  updateScore: (id, dto) => request('PUT', `/scores/${id}`, dto),
  deleteScore: (id) => request('DELETE', `/scores/${id}`),
};
