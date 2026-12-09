import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getAuthenticatedUser,
  getMyRegistration,
  saveStep1,
  isAdminRole,
  isUnauthenticatedError,
  ADMIN_OTP_LOGIN_ROLES,
  ADMIN_PASSWORD_LOGIN_ROLE,
  loginAdmin,
  loginUser as loginUserRequest,
  logoutSession,
  refreshSession,
  sendAdminLoginOtp as sendAdminLoginOtpRequest,
  verifyAdminLoginOtp as verifyAdminLoginOtpRequest,
} from '../services/authApi.js';

const AuthContext = createContext(null);
const AUTH_ROLE_STORAGE_KEY = 'uwcds.auth.role';

function isAuthenticatedRole(role) {
  return role === 'user' || isAdminRole(role);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(null);

  const endSession = useCallback((role) => {
    const savedRole = typeof window !== 'undefined'
      ? window.sessionStorage.getItem(AUTH_ROLE_STORAGE_KEY)
      : null;
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
    }
    setUser(null);
    setSessionExpired({
      role: role || savedRole,
      message: 'Your session has timed out. Please log in again.',
    });
  }, []);

  const clearSessionExpired = useCallback(() => setSessionExpired(null), []);

  useEffect(() => {
    const handleSessionExpired = () => endSession();
    window.addEventListener('uwcds:session-expired', handleSessionExpired);
    return () => window.removeEventListener('uwcds:session-expired', handleSessionExpired);
  }, [endSession]);

  const restoreSession = useCallback(async () => {
    const expectedRole = window.sessionStorage.getItem(AUTH_ROLE_STORAGE_KEY);
    let restoredRole = expectedRole;
    let refreshCompleted = false;
    setLoading(true);
    try {
      let authenticatedUser;
      if (expectedRole) {
        await refreshSession();
        refreshCompleted = true;
        authenticatedUser = await getAuthenticatedUser();
      } else {
        try {
          authenticatedUser = await getAuthenticatedUser();
        } catch (error) {
          if (error.status !== 403 && !isUnauthenticatedError(error)) throw error;
          try {
            await refreshSession();
            refreshCompleted = true;
          } catch (refreshError) {
            if (
              isUnauthenticatedError(refreshError)
              || refreshError.message === 'The CSRF cookie is missing. Please reload the page and try again.'
            ) return null;
            throw refreshError;
          }
          authenticatedUser = await getAuthenticatedUser();
        }
        restoredRole = authenticatedUser.role;
        if (!refreshCompleted) {
          await refreshSession();
          refreshCompleted = true;
        }
      }

      restoredRole = authenticatedUser.role;
      if (!isAuthenticatedRole(restoredRole) || (expectedRole && restoredRole !== expectedRole)) {
        throw new Error('The active session is not an authorized account.');
      }
      setUser(authenticatedUser);
      window.sessionStorage.setItem(AUTH_ROLE_STORAGE_KEY, restoredRole);
      setSessionExpired(null);
      return authenticatedUser;
    } catch (error) {
      if (expectedRole || restoredRole) {
        endSession(expectedRole || restoredRole);
        return null;
      }
      if (error.status === 403 || isUnauthenticatedError(error)) return null;
      throw error;
    } finally {
      setLoading(false);
    }
  }, [endSession]);

  useEffect(() => {
    restoreSession().catch((error) => {
      console.error('Unable to restore the authentication session:', error);
    });
  }, [restoreSession]);

  useEffect(() => {
    if (!user) return undefined;

    let refreshInProgress = false;
    const intervalId = window.setInterval(async () => {
      if (refreshInProgress) return;
      refreshInProgress = true;
      try {
        await refreshSession();
      } catch {
        endSession(user.role);
      } finally {
        refreshInProgress = false;
      }
    }, 120000);

    return () => window.clearInterval(intervalId);
  }, [user, endSession]);

  const login = useCallback(async (username, password, role) => {
    setLoading(true);
    try {
      if (role !== ADMIN_PASSWORD_LOGIN_ROLE) {
        throw new Error('Password login is only enabled for the IT Cell role.');
      }

      const result = await loginAdmin(username, password, role);
      if (!result.success || result.role !== role) {
        throw new Error(result.message || `The server did not confirm a ${role} login.`);
      }

      const authenticatedUser = {
        role: result.role,
        username: typeof result.username === 'string' ? result.username : username,
        ...(typeof result.unique_id === 'string' ? { unique_id: result.unique_id } : {}),
      };
      setUser(authenticatedUser);
      window.sessionStorage.setItem(AUTH_ROLE_STORAGE_KEY, authenticatedUser.role);
      setSessionExpired(null);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const sendAdminLoginOtp = useCallback(async (phone, role) => {
    if (!ADMIN_OTP_LOGIN_ROLES.includes(role)) {
      throw new Error('OTP login is not enabled for this role.');
    }

    setLoading(true);
    try {
      const result = await sendAdminLoginOtpRequest(phone, role);
      if (result.success !== true || result.role !== role) {
        throw new Error(result.message || `The server did not confirm OTP delivery for ${role}.`);
      }
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const loginAdminWithOtp = useCallback(async (phone, role, otp) => {
    if (!ADMIN_OTP_LOGIN_ROLES.includes(role)) {
      throw new Error('OTP login is not enabled for this role.');
    }

    setLoading(true);
    try {
      const result = await verifyAdminLoginOtpRequest(phone, role, otp);
      const authenticatedUser = {
        role: result.role,
        username: typeof result.username === 'string' ? result.username : phone,
        ...(typeof result.unique_id === 'string' ? { unique_id: result.unique_id } : {}),
      };
      setUser(authenticatedUser);
      window.sessionStorage.setItem(AUTH_ROLE_STORAGE_KEY, authenticatedUser.role);
      setSessionExpired(null);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const loginUser = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const result = await loginUserRequest(username, password);
      if (!result || result.success === false) {
        throw new Error(result && result.message ? result.message : 'The server did not confirm a user login.');
      }

      const authenticatedUser = { role: 'user', username };
      setUser(authenticatedUser);
      window.sessionStorage.setItem(AUTH_ROLE_STORAGE_KEY, authenticatedUser.role);
      setSessionExpired(null);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await logoutSession();
      setUser(null);
      window.sessionStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
      setSessionExpired(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyRegistration = useCallback(async () => {
    return await getMyRegistration();
  }, []);

  const submitStep1 = useCallback(async (payload) => {
    return await saveStep1(payload);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      sessionExpired,
      clearSessionExpired,
      login,
      sendAdminLoginOtp,
      loginAdminWithOtp,
      loginUser,
      logout,
      restoreSession,
      fetchMyRegistration,
      submitStep1,
    }),
    [user, loading, sessionExpired, clearSessionExpired, login, sendAdminLoginOtp, loginAdminWithOtp, loginUser, logout, restoreSession, fetchMyRegistration, submitStep1]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
