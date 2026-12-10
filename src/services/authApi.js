import { API_BASE_URL } from './apiConfig.js';

export const ADMIN_LOGIN_ROLES = ['secretory', 'director', 'dpo', 'society', 'it-cell'];
export const ADMIN_OTP_LOGIN_ROLES = ['secretory', 'director', 'dpo', 'society'];
export const ADMIN_PASSWORD_LOGIN_ROLE = 'it-cell';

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

async function request(path, {
  method = 'GET',
  body,
  csrf = false,
  retryAfterRefresh = false,
} = {}) {
  const queryIndex = path.indexOf('?');
  const pathName = queryIndex === -1 ? path : path.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : path.slice(queryIndex);
  const normalizedPath = pathName.replace(/^\/+|\/+$/g, '');
  const requestUrl = `${API_BASE_URL}${normalizedPath}/${query}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = { Accept: 'application/json' };
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';
  if (csrf) headers['X-CSRFToken'] = getCsrfToken();

  const response = await fetch(requestUrl, {
    method,
    credentials: 'include',
    headers,
    body: body === undefined
      ? undefined
      : isFormData
        ? body
        : JSON.stringify(body),
  });

  if (response.status === 401 && retryAfterRefresh) {
    try {
      await refreshSession();
      return await request(path, { method, body, csrf, retryAfterRefresh: false });
    } catch (error) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('uwcds:session-expired'));
      }
      throw error;
    }
  }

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
  if (role !== ADMIN_PASSWORD_LOGIN_ROLE) {
    throw new Error('Password login is only enabled for the IT Cell role.');
  }
  return request('login', {
    method: 'POST',
    body: { role, username, password },
  });
}

export function sendAdminLoginOtp(phone, role) {
  if (!ADMIN_OTP_LOGIN_ROLES.includes(role)) {
    throw new Error('OTP login is not enabled for this role.');
  }
  return request('send-otp-login', {
    method: 'POST',
    body: { phone, role },
  });
}

export async function verifyAdminLoginOtp(phone, role, otp) {
  if (!ADMIN_OTP_LOGIN_ROLES.includes(role)) {
    throw new Error('OTP login is not enabled for this role.');
  }
  const result = await request('verify-otp-login', {
    method: 'POST',
    body: { phone, role, otp },
  });
  if (result.success !== true || result.role !== role) {
    throw new Error(result.message || `The server did not confirm a ${role} login.`);
  }
  return result;
}

export function loginUser(username, password) {
  return request('login', {
    method: 'POST',
    body: { role: 'user', username, password },
  });
}

export function refreshSession() {
  return request('refresh-token', { method: 'POST', csrf: true }).then((result) => {
    if (result.success !== true) {
      throw new AuthApiError(
        result.message || 'Your session has timed out. Please log in again.',
        401
      );
    }
    return result;
  });
}

export function requestWithSession(path, { method = 'GET', body } = {}) {
  return request(path, {
    method,
    body,
    csrf: method.toUpperCase() !== 'GET' && hasCsrfToken(),
    retryAfterRefresh: true,
  });
}

export function getAuthenticatedUser() {
  return request('test-cookie-auth');
}

export async function getMyRegistration() {
  const result = await requestWithSession('my-registration');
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
  return requestWithSession('application/step1', {
    method: 'POST',
    body: payload,
  });
}

export function logoutSession() {
  return requestWithSession('logout', { method: 'POST' });
}

export function isUnauthenticatedError(error) {
  return error instanceof AuthApiError && error.status === 401;
}
