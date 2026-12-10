const SESSION_STORAGE_KEY = 'uwcds.applicationSession';

export function getCurrentApplicationSession(date = new Date()) {
  const startYear = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
}

export function getSelectedApplicationSession() {
  const savedSession = typeof window !== 'undefined'
    ? window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    : '';
  return /^\d{4}-\d{2}$/.test(savedSession || '')
    ? savedSession
    : getCurrentApplicationSession();
}

export function saveSelectedApplicationSession(session) {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, session);
  }
}
