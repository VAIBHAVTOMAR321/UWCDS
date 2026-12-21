
import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from "../services/authApi.js";

import SocietyHeader from "./SocietyHeader.jsx";
import SocietyLeftNav from "./SocietyLeftNav.jsx";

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

const SocietyDashBoard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Scheme-wise registration counts
  const counts = useMemo(() => {
    const map = {};

    SCHEMES.forEach((scheme) => {
      map[scheme.name] = 0;
    });

    registrations.forEach((registration) => {
      const schemeName = registration.scheme_name;

      if (schemeName && map[schemeName] !== undefined) {
        map[schemeName] += 1;
      }
    });

    return map;
  }, [registrations]);

  // Total registrations
  const totalRegistrations = useMemo(() => {
    return registrations.length;
  }, [registrations]);

  // Responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Fetch registrations using the same API as Director dashboard
  useEffect(() => {
    let isMounted = true;

    const loadRegistrations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await requestWithSession(
          "director/mahila-registrations"
        );

        if (response.success === true && Array.isArray(response.data)) {
          if (isMounted) {
            setRegistrations(response.data);
          }
        } else {
          throw new Error(
            response.message || "Failed to load registrations."
          );
        }
      } catch (err) {
        console.error("Failed to fetch Society registrations:", err);

        if (isMounted) {
          setError(err.message || "Unable to load registration data.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadRegistrations();

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((open) => !open);
  };

  const cardStyle = (color) => ({
    borderLeft: `4px solid ${color}`,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  });

  return (
    <div className="dashboard-container" style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <SocietyLeftNav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />

      <div className="main-content-dash" style={{ padding: '0' }}>
        <SocietyHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <div className="dashboard-content" style={{ padding: '2rem', flex: 1 }}>
          <Container fluid className="dashboard-box" style={{ maxWidth: '1200px', margin: '0 auto' }}>

            {/* Dashboard Heading */}
            <div style={{ marginBottom: '2rem' }}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h4 className="mb-1" style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                    Society Dashboard
                  </h4>
                  <p className="text-muted mb-0" style={{ color: '#64748b', fontSize: '0.95rem' }}>
                    Scheme-wise registration overview
                  </p>
                </div>
              </div>
              {error && (
                <div className="alert alert-danger" role="alert" style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca' }}>
                  {error}
                </div>
              )}
            </div>

            {/* Total Registration Card */}
            <div className="row g-4 mb-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              <div style={{ ...cardStyle('#3b82f6'), background: '#fff', borderRadius: '16px', padding: '1.25rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: '#3b82f6' }} />
                <div style={{ zIndex: 1, position: 'relative' }}>
                  <h6 className="text-muted mb-2" style={{ fontSize: '0.85rem', fontWeight: '600', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Total Registrations
                  </h6>
                  <h3 className="fw-bold mb-0" style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                    {loading ? "..." : error ? "—" : totalRegistrations}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem', fontWeight: '500' }}>
                    Total applications received
                  </p>
                </div>
              </div>
              {SCHEMES.map((scheme, index) => (
                <div key={scheme.name} style={{ ...cardStyle(scheme.color), background: '#fff', borderRadius: '16px', padding: '1.25rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: scheme.color }} />
                  <div style={{ zIndex: 1, position: 'relative' }}>
                    <small className="text-muted" style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Scheme {index + 1}
                    </small>
                    <h6 className="card-title mt-2 mb-3" style={{ fontSize: '0.85rem', fontWeight: '600', color: scheme.color, margin: 0 }}>
                      {scheme.name}
                    </h6>
                    <p className="card-text fs-3 fw-bold mb-0" style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                      {loading ? "..." : error ? "—" : counts[scheme.name]}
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

export default SocietyDashBoard;
