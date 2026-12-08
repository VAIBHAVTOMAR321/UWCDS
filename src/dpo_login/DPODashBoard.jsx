import React, { useState, useEffect } from "react";
import { Container } from "react-bootstrap";
import DPOLeftnav from "./DPOLeftnav.jsx";
import DPOHeader from "./DPOHeader.jsx";
import "./dpoleftnav.css";

const DPODashBoard = () => {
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

  const toggleSidebar = () => setSidebarOpen((open) => !open);

   return (
    <div className="dashboard-container">
      <DPOLeftnav
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isMobile={isMobile}
        isTablet={isTablet}
      />
      <div className="main-content-dash">
        <DPOHeader
          toggleSidebar={toggleSidebar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <div className="dashboard-content">
          <Container fluid className="dashboard-box">
           hello
           </Container>
         </div>
       </div>

     
     </div>
  );
};

export default DPODashBoard;