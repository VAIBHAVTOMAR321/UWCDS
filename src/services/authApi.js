import { API_BASE_URL } from './apiConfig.js';

export const ADMIN_LOGIN_ROLES = ['secretory', 'director', 'dpo', 'society', 'it-cell'];

export function isAdminRole(role) {
  return ADMIN_LOGIN_ROLES.includes(role) || role === 'admin';
}

class AuthApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
  }
}

function getCsrfToken() {
  const csrfCookie = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith('csrftoken='));

  if (!csrfCookie) {
    throw new Error('The CSRF cookie is missing. Please reload the page and try again.');
  }

  return decodeURIComponent(csrfCookie.slice('csrftoken='.length));
}

export function hasCsrfToken() {
  return document.cookie.split(';').some((cookie) => cookie.trim().startsWith('csrftoken='));
}

async function request(path, { method = 'GET', body, csrf = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrf) headers['X-CSRFToken'] = getCsrfToken();

  const response = await fetch(`${API_BASE_URL}${path}/`, {
    method,
    credentials: 'include',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseText = await response.text();
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new AuthApiError('The authentication service returned an invalid response.', response.status);
    }
  }

  if (!response.ok || data.success === false) {
    throw new AuthApiError(
      data.message || `Authentication request failed (${response.status}).`,
      response.status
    );
  }

  return data;
}

export function loginAdmin(username, password, role) {
  return request('login', {
    method: 'POST',
    body: { role, username, password },
  });
}

export function loginUser(username, password) {
  return request('login', {
    method: 'POST',
    body: { role: 'user', username, password },
  });
}

export function refreshSession() {
  return request('refresh-token', { method: 'POST', csrf: true });
}

export function getAuthenticatedUser() {
  return request('test-cookie-auth');
}

export async function getMyRegistration() {
  let result;
  try {
    result = await request('my-registration');
  } catch (error) {
    if (!(error instanceof AuthApiError) || error.status !== 401) throw error;
    await refreshSession();
    result = await request('my-registration');
  }
  if (result.success !== true || !Array.isArray(result.data)) {
    throw new Error('The registration service returned an invalid response.');
  }

  const registration = result.data[0];
  if (registration == null) return null;
  if (typeof registration !== 'object' || Array.isArray(registration)) {
    throw new Error('The registration service returned an invalid record.');
  }

  return registration;
}

export function saveStep1(payload) {
  return request('application/step1', {
    method: 'POST',
    body: payload,
  });
}

export function logoutSession() {
  return request('logout', { method: 'POST', csrf: true });
}

export function isUnauthenticatedError(error) {
  return error instanceof AuthApiError && error.status === 401;
}
