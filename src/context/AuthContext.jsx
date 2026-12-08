import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  getAuthenticatedUser,
  getMyRegistration,
  saveStep1,
  hasCsrfToken,
  isAdminRole,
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
        if (!isAdminRole(authenticatedUser.role)) {
          throw new Error('The active session is not an authorized administrator account.');
        }
        setUser(authenticatedUser);
        return authenticatedUser;
      } catch (error) {
        if (error.status === 403) {
          setUser(null);
          return null;
        }
        if (!isUnauthenticatedError(error)) throw error;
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
      if (!isAdminRole(authenticatedUser.role)) {
        throw new Error('The active session is not an authorized administrator account.');
      }
      setUser(authenticatedUser);
      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username, password, role) => {
    setLoading(true);
    try {
      if (!isAdminRole(role) || role === 'admin') {
        throw new Error('Select a valid administrator role.');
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
