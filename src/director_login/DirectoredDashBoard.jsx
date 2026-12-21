import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from '../services/authApi.js';
import { useApplicationSessionCount } from '../hooks/useApplicationSessionCount.js';

import DirectoredLeftnav from "./DirectoredLeftnav.jsx";
import DirectoredHeader from "./DirectoredHeader.jsx";

const EKAL_MAHILA_SCHEME = "मुख्यमंत्री एकल महिला स्वरोजगार योजना";

const SCHEMES = [
  { name: "उत्तराखंड महिला एवं बाल विकास समिति", color: "#3b82f6" },
  { name: "उत्तराखंड महिला समेकित विकास योजना", color: "#3b82f6" },
  { name: "मुख्यमंत्री महिला सतत आजीविका योजना", color: "#3b82f6" },
  { name: "मेरी सहेली सैनेटरी नैपकिन योजना", color: "#3b82f6" },
  { name: "आंगनवाड़ी कल्याण कोष", color: "#3b82f6" },
  { name: "बाल कल्याण निधि (किशोरी बालिका प्रोत्साहन योजना)", color: "#3b82f6" },
  { name: "मुख्यमंत्री महिला एवं बाल बहुमुखी निधि", color: "#3b82f6" },
  { name: "मुख्यमंत्री एकल महिला स्वरोजगार योजना", color: "#3b82f6" },
];

const DirectoredDashBoard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const width = window.innerWidth;
      return width >= 1024;
    }
    return true;
  });
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const {
    sessions,
    selectedSession,
    setSelectedSession,
    count: ekalMahilaCount,
    loading: sessionCountLoading,
    error: sessionCountError,
  } = useApplicationSessionCount('director-session-count');

  const counts = useMemo(() => {
    const map = {};
    SCHEMES.forEach((s) => (map[s.name] = 0));
    registrations.forEach((r) => {
      if (r.scheme_name && map[r.scheme_name] !== undefined) map[r.scheme_name] += 1;
    });
    return map;
  }, [registrations]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await requestWithSession('director/mahila-registrations');
        if (data.success === true && Array.isArray(data.data)) setRegistrations(data.data);
        else throw new Error(data.message || 'Failed to load registrations.');
      } catch (e) {
        console.error('Failed to fetch registrations:', e);
      }
    };
    load();
  }, []);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

  const cardStyle = (color) => ({
    borderLeft: `4px solid ${color}`,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  });

  return (
    <div className="dashboard-container" style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <DirectoredLeftnav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />
      <div className="main-content-dash" style={{ padding: '0' }}>
        <DirectoredHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <div className="dashboard-content" style={{ padding: '2rem', flex: 1 }}>
          <Container fluid className="dashboard-box" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2.5rem' }}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                    Director Dashboard
                  </h2>
                  <p style={{ color: '#64748b', margin: '0.25rem 0 0', fontSize: '0.95rem' }}>
                    Scheme-wise registration overview
                  </p>
                </div>
                <div style={{ maxWidth: '220px' }}>
                  <label htmlFor="application-session" style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>
                    Session
                  </label>
                  <select
                    id="application-session"
                    className="form-select"
                    value={selectedSession}
                    onChange={(event) => setSelectedSession(event.target.value)}
                    style={{
                      maxWidth: '180px',
                      padding: '0.6rem 0.9rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      fontSize: '0.9rem',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                    }}
                  >
                    {sessions.map((session) => <option key={session} value={session}>{session}</option>)}
                  </select>
                </div>
              </div>
              {sessionCountError && (
                <p className="text-danger" role="alert" style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca' }}>
                  {sessionCountError}
                </p>
              )}
            </div>

            <div className="row g-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
              {SCHEMES.map((scheme) => (
                <div key={scheme.name} style={{ ...cardStyle(scheme.color), background: '#fff', borderRadius: '16px', padding: '1.25rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', cursor: 'default', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: scheme.color }} />
                  <div style={{ zIndex: 1, position: 'relative' }}>
                    <h6 className="card-title" style={{ fontSize: '0.85rem', fontWeight: '600', color: scheme.color, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {scheme.name}
                    </h6>
                    <p className="card-text fs-4 fw-bold mb-0" style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                      {name === EKAL_MAHILA_SCHEME
                        ? sessionCountLoading ? '…' : sessionCountError ? '—' : ekalMahilaCount
                        : counts[scheme.name]}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem', fontWeight: '500' }}>
                      Registrations
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </div>
      </div>
    </div>
  );
};

export default DirectoredDashBoard;
