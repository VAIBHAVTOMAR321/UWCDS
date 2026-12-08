import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  getAuthenticatedUser,
  getMyRegistration,
  saveStep1,
  hasCsrfToken,
  isUnauthenticatedError,
  loginAdmin,
  loginUser as loginUserRequest,
  logoutSession,
  refreshSession,
} from '../services/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      try {
        const authenticatedUser = await getAuthenticatedUser();
        setUser(authenticatedUser);
        return authenticatedUser;
      } catch (error) {
        if (!isUnauthenticatedError(error) && error.status !== 403) throw error;
        if (!hasCsrfToken()) {
          setUser(null);
          return null;
        }
      }

      try {
        await refreshSession();
      } catch (error) {
        if (isUnauthenticatedError(error)) {
          setUser(null);
          return null;
        }
        throw error;
      }

      const authenticatedUser = await getAuthenticatedUser();
      if (authenticatedUser.role !== 'admin') {
        throw new Error('The active session is not an administrator account.');
      }
      setUser(authenticatedUser);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (emailOrPhone, password) => {
    setLoading(true);
    try {
      const result = await loginAdmin(emailOrPhone, password);
      if (!result.success || result.role !== 'admin') {
        throw new Error(result.message || 'The server did not confirm an admin login.');
      }

      const authenticatedUser = await getAuthenticatedUser();
      if (authenticatedUser.role !== 'admin') {
        throw new Error('The authenticated account does not have the admin role.');
      }
      setUser(authenticatedUser);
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
      login,
      loginUser,
      logout,
      restoreSession,
      fetchMyRegistration,
      submitStep1,
    }),
    [user, loading, login, loginUser, logout, restoreSession, fetchMyRegistration, submitStep1]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
