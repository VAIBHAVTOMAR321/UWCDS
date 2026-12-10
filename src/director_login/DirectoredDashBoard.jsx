import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from '../services/authApi.js';
import { useApplicationSessionCount } from '../hooks/useApplicationSessionCount.js';

import DirectoredLeftnav from "./DirectoredLeftnav.jsx";
import DirectoredHeader from "./DirectoredHeader.jsx";

const EKAL_MAHILA_SCHEME = "मुख्यमंत्री एकल महिला स्वरोजगार योजना";

const SCHEMES = [
  "उत्तराखंड महिला एवं बाल विकास समिति",
  "उत्तराखंड महिला समेकित विकास योजना",
  "मुख्यमंत्री महिला सतत आजीविका योजना",
  "मेरी सहेली सैनेटरी नैपकिन योजना",
  "आंगनवाड़ी कल्याण कोष",
  "बाल कल्याण निधि (किशोरी बालिका प्रोत्साहन योजना)",
  "मुख्यमंत्री महिला एवं बाल बहुमुखी निधि",
  "मुख्यमंत्री एकल महिला स्वरोजगार योजना",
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
    SCHEMES.forEach((s) => (map[s] = 0));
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

  return (
    <div className="dashboard-container">
      <DirectoredLeftnav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />
      <div className="main-content-dash">
        <DirectoredHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <div className="dashboard-content">
          <Container fluid className="dashboard-box">
            <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
              <label htmlFor="application-session" className="mb-0">Session</label>
              <select
                id="application-session"
                className="form-select"
                value={selectedSession}
                onChange={(event) => setSelectedSession(event.target.value)}
                style={{ maxWidth: '180px' }}
              >
                {sessions.map((session) => <option key={session} value={session}>{session}</option>)}
              </select>
            </div>
            {sessionCountError && <p className="text-danger" role="alert">{sessionCountError}</p>}
            <div className="row g-3">
              {SCHEMES.map((name) => (
                <div className="col-12 col-sm-6 col-lg-3" key={name}>
                  <div className="card h-100">
                    <div className="card-body">
                      <h6 className="card-title">{name}</h6>
                      <p className="card-text fs-4 fw-bold mb-0">
                        {name === EKAL_MAHILA_SCHEME
                          ? sessionCountLoading ? '…' : sessionCountError ? '—' : ekalMahilaCount
                          : counts[name]}
                      </p>
                    </div>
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
