
import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";

import "../Secretary_login/SecretaryLeftnav.css";

import { requestWithSession } from "../services/authApi.js";

import SocietyHeader from "./SocietyHeader.jsx";
import SocietyLeftNav from "./SocietyLeftNav.jsx";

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
      map[scheme] = 0;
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

  return (
    <div className="dashboard-container">
      <SocietyLeftNav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />

      <div className="main-content-dash">
        <SocietyHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <div className="dashboard-content">
          <Container fluid className="dashboard-box">

            {/* Dashboard Heading */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
              <div>
                <h4 className="mb-1">Society Dashboard</h4>
                <p className="text-muted mb-0">
                  Scheme-wise registration overview
                </p>
              </div>
            </div>

            {/* Total Registration Card */}
            <div className="row g-3 mb-3">
              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body">
                    <h6 className="text-muted mb-2">
                      Total Registrations
                    </h6>

                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : error ? "—" : totalRegistrations}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {/* Scheme Cards */}
            <div className="row g-3">
              {SCHEMES.map((name, index) => (
                <div
                  className="col-12 col-sm-6 col-lg-3"
                  key={name}
                >
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body d-flex flex-column justify-content-between">
                      <div>
                        <small className="text-muted">
                          Scheme {index + 1}
                        </small>

                        <h6 className="card-title mt-2 mb-3">
                          {name}
                        </h6>
                      </div>

                      <p className="card-text fs-3 fw-bold mb-0">
                        {loading
                          ? "..."
                          : error
                            ? "—"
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

export default SocietyDashBoard;
