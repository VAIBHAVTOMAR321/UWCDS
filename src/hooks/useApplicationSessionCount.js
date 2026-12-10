import { useEffect, useMemo, useRef, useState } from 'react';
import { requestWithSession } from '../services/authApi.js';
import {
  getCurrentApplicationSession,
  getSelectedApplicationSession,
  saveSelectedApplicationSession,
} from '../utils/applicationSession.js';

export function useApplicationSessionCount(endpoint) {
  const [sessionCounts, setSessionCounts] = useState([]);
  const [currentSession, setCurrentSession] = useState(getCurrentApplicationSession);
  const [selectedSession, setSelectedSession] = useState(getSelectedApplicationSession);
  const previousCurrentSession = useRef(currentSession);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadCounts = async () => {
      try {
        const response = await requestWithSession(endpoint);
        if (response.success !== true || !Array.isArray(response.data)) {
          throw new Error(response.message || 'Session application counts could not be loaded.');
        }

        const counts = response.data.map((item) => {
          if (
            !item
            || typeof item.session !== 'string'
            || !item.session.trim()
            || typeof item.total_applications !== 'number'
            || !Number.isFinite(item.total_applications)
          ) {
            throw new Error('The session count service returned invalid data.');
          }
          return {
            session: item.session.trim(),
            total_applications: item.total_applications,
          };
        });

        if (active) setSessionCounts(counts);
      } catch (requestError) {
        if (active) {
          setSessionCounts([]);
          setError(requestError.message || 'Session application counts could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    setLoading(true);
    setError('');
    loadCounts();

    return () => {
      active = false;
    };
  }, [endpoint]);

  useEffect(() => {
    if (previousCurrentSession.current === currentSession) return;
    previousCurrentSession.current = currentSession;
    setSelectedSession(currentSession);
    saveSelectedApplicationSession(currentSession);
  }, [currentSession]);

  const selectSession = (session) => {
    setSelectedSession(session);
    saveSelectedApplicationSession(session);
  };

  useEffect(() => {
    let timeout;
    const scheduleSessionUpdate = () => {
      const now = new Date();
      const startYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      const nextSessionStart = new Date(startYear + 1, 3, 1);
      timeout = window.setTimeout(() => {
        setCurrentSession(getCurrentApplicationSession());
        scheduleSessionUpdate();
      }, Math.max(0, nextSessionStart.getTime() - now.getTime()) + 1000);
    };

    scheduleSessionUpdate();
    return () => window.clearTimeout(timeout);
  }, []);

  const sessions = useMemo(() => {
    const uniqueSessions = new Set(sessionCounts.map(({ session }) => session));
    uniqueSessions.add(currentSession);
    return [...uniqueSessions].sort((left, right) => right.localeCompare(left, undefined, { numeric: true }));
  }, [currentSession, sessionCounts]);

  useEffect(() => {
    if (!loading && !sessions.includes(selectedSession)) {
      setSelectedSession(currentSession);
      saveSelectedApplicationSession(currentSession);
    }
  }, [currentSession, loading, selectedSession, sessions]);

  const count = sessionCounts.find(({ session }) => session === selectedSession)?.total_applications ?? 0;

  return {
    sessions,
    selectedSession,
    setSelectedSession: selectSession,
    count,
    loading,
    error,
  };
}
