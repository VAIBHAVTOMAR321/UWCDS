import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Badge,
  Dropdown,
  Image,
  Spinner,
  Alert,
} from "react-bootstrap";
import {
  FaBars,
  FaBell,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
  FaSearch,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { imageUrl } from "../utils/imageUrl.js";

const HEADER_PROFILE = {
  image: imageUrl('p3.png'),
  name: 'श्री चन्द्रेश कुमार यादव (आई.ए.एस.)',
};

// 1. Accept searchTerm and setSearchTerm as props
function SecretaryHeader({ toggleSidebar, searchTerm, setSearchTerm }) {
  
  const navigate = useNavigate();


   // Use AuthContext (matching UserProfile)
   const { accessToken, uniqueId, logout } = useAuth();

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      text: "New employee joined - Rahul Sharma",
      time: "10 min ago",
      read: false,
    },
    {
      id: 2,
      text: "HR meeting scheduled at 4 PM",
      time: "1 hour ago",
      read: false,
    },
    {
      id: 3,
      text: "Payroll processed successfully",
      time: "3 hours ago",
      read: true,
    },
  ]);

  const [unreadCount, setUnreadCount] = useState(2);
  
   const [error, setError] = useState(null);
   const [imageError, setImageError] = useState(false);

   // Fetch user profile on mount (matching UserProfile)


  const getDisplayName = () => HEADER_PROFILE.name;

  // Function to fetch user data with auth handling


  // Fetch user data when component mounts
 

  const markAsRead = (id) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((prev) => prev - 1);
  };
  
   // Get user photo URL
  const getUserPhotoUrl = () => imageError ? null : HEADER_PROFILE.image;
  
  // Handle image loading error
  const handleImageError = (event) => {
    console.error('Error loading profile image:', event.currentTarget.src);
    setImageError(true);
  };
  
  // Handle logout
  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };
  return (
    <header className="dashboard-header">
      <Container fluid>
        <Row className="align-items-center">
          <Col xs="auto">
            <Button
              variant="light"
              className="sidebar-toggle"
              onClick={toggleSidebar}
            >
              <FaBars />
            </Button>
          </Col>

           <Col>
             {error && (
               <Alert variant="warning" className="mb-0 py-1">
                 <small>{error}</small>
               </Alert>
             )}
           </Col>
          <Col xs="auto">
            <div className="header-actions">
              <Dropdown align="end">
                {/* <Dropdown.Toggle variant="light" className="notification-btn">
                  <FaBell />
                  {unreadCount > 0 && (
                    <Badge pill bg="danger" className="notification-badge">
                      {unreadCount}
                    </Badge>
                  )}
                </Dropdown.Toggle> */}

                {/* <Dropdown.Menu className="notification-dropdown">
                  <div className="notification-header">
                    <h6>Notifications</h6>
                  </div>

                  {notifications.map((notif) => (
                    <Dropdown.Item
                      key={notif.id}
                      className={`notification-item ${
                        !notif.read ? "unread" : ""
                      }`}
                      onClick={() => markAsRead(notif.id)}
                    >
                      <p>{notif.text}</p>
                      <small>{notif.time}</small>
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu> */}
              </Dropdown>

              <Dropdown align="end">
  <Dropdown.Toggle variant="light" className="user-profile-btn" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    {getUserPhotoUrl() ? (
      <Image
        src={getUserPhotoUrl()}
        roundedCircle
        className="user-avatar"
        onError={handleImageError}
        style={{ width: 40, height: 40, objectFit: "cover", border: "2px solid #e5e7eb" }}
        alt={HEADER_PROFILE.name}
      />
    ) : (
      <FaUserCircle style={{ fontSize: 40, color: "#6366f1" }} />
    )}
    <span className="header-staff-name" title={HEADER_PROFILE.name} style={{ fontWeight: 600, color: "#1e293b" }}>
      {getDisplayName()}
    </span>
  </Dropdown.Toggle>
  <Dropdown.Menu>
    <Dropdown.Item onClick={handleLogout}>
      <FaSignOutAlt className="me-2" /> Logout
    </Dropdown.Item>
  </Dropdown.Menu>
</Dropdown>
            </div>
          </Col>
        </Row>
      </Container>
    </header>
  );
}

export default SecretaryHeader;