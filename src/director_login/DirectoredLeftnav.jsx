import React, { useState, useContext, useEffect } from "react";
import { Nav, Offcanvas, Collapse, Button } from "react-bootstrap";
import {
  FaTachometerAlt,
  FaSignOutAlt,
  FaChevronDown,
  FaChevronRight,
  FaImages,
  FaUsers,
  FaBook,
  FaBuilding,
  FaImage,
  FaTools,
  FaComments,
  FaCube,
  FaProjectDiagram,
  FaServer,
  FaUserCircle,
  FaCalendarAlt,
  FaPlusSquare,
  FaListUl,
  FaEdit,
  FaMusic,
  FaGlassCheers,
  FaChalkboardTeacher,
  FaIndustry,
  FaQuestionCircle,
  FaChartBar,
  FaUserTie,
} from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaInfoCircle,
  FaBullseye,
  FaTasks,
  FaClipboardList
} from "react-icons/fa";


import "../dpo_login/dpoleftnav.css";
import { useAuth } from "../context/AuthContext";
import { imageUrl } from "../utils/imageUrl.js";



const SIDEBAR_PROFILE = {
  image: imageUrl('p1.png'),
  imageAlt: 'श्री बंशी लाल राणा, निदेशक',
  name: 'श्री बंशी लाल राणा (आई.ए.एस.)',
  designations: [
    'निदेशक',
    'महिला सशक्तीकरण एवं बाल विकास विभाग, उत्तराखंड',
    'उपाध्यक्ष, प्रबंध कार्यकारिणी',
  ],
};

const DirectoredLeftnav = ({ sidebarOpen, setSidebarOpen, isMobile, isTablet }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

    const [userRole, setUserRole] = useState(null);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const toggleSubmenu = (index) => {
    setOpenSubmenu(openSubmenu === index ? null : index);
  };

  // Automatically close sidebar when navigating on mobile or tablet views
  // This fixes the "opening again after clicking" and "two clicks" issues
  useEffect(() => {
    if (isMobile || isTablet) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile, isTablet, setSidebarOpen]);

const menuItems = [
   {
    icon: <FaBook />,
    label: "Dashboard",
    path: "/DirectoredDashBoard",
    active: true,
  },
 
 
 
  {
    icon: <FaUsers />,
    label: " एकल महिला स्वरोजगार योजना",
    submenu: [
     {
  label: "एकल महिला स्वरोजगार योजना 2026-27",
  path: "/EkalMahilaDetailsDirector2026_27",
  icon: <FaPlusSquare />,
},
{
  label: "एकल महिला स्वरोजगार योजना 2027-28",
  path: "#",
  icon: <FaPlusSquare />,
  disabled: true,
},
{
  label: "एकल महिला स्वरोजगार योजना 2028-29",
  path: "#",
  icon: <FaPlusSquare />,
  disabled: true,
},

    ],
  },

  
 
];

  //  Auto-close sidebar when switching to mobile or tablet

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`user-Left ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        <div className="sidebar-header">
          <div className={`sidebar-profile ${sidebarOpen ? 'sidebar-profile-expanded' : 'sidebar-profile-collapsed'}`}>
            <img className="sidebar-profile-avatar" src={SIDEBAR_PROFILE.image} alt={SIDEBAR_PROFILE.imageAlt} />
            {sidebarOpen && (
              <div className="sidebar-profile-copy">
                <h2 className="sidebar-profile-name">{SIDEBAR_PROFILE.name}</h2>
                {SIDEBAR_PROFILE.designations.map((designation) => (
                  <p className="sidebar-profile-designation" key={designation}>{designation}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        <Nav className="sidebar-nav flex-column">
          
        {menuItems
  .filter(item =>
    item.allowedRoles ? item.allowedRoles.includes(userRole) : true
  )
  .map((item, index) => (
    <div key={index}>
      {/* If submenu exists */}
      {item.submenu ? (
        <Nav.Link
          className={`nav-item ${item.active ? "active" : ""}`}
          onClick={() => toggleSubmenu(index)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-text">{item.label}</span>
          <span className="submenu-arrow">
            {openSubmenu === index ? <FaChevronDown /> : <FaChevronRight />}
          </span>
        </Nav.Link>
      ) : (
        <Link
          to={item.path}
          className={`nav-item nav-link ${item.active ? "active" : ""}`}
          onClick={() => setSidebarOpen(false)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-text">{item.label}</span>
        </Link>
      )}

      {/* Submenu */}
      {item.submenu && (
        <Collapse in={openSubmenu === index}>
          <div className="submenu-container-user">
            {item.submenu.map((subItem, subIndex) => (
              <Link
                key={subIndex}
                to={subItem.disabled ? undefined : subItem.path}
                className={`submenu-item-user nav-link${subItem.disabled ? " disabled" : ""}`}
                onClick={(e) => {
                  if (subItem.disabled) {
                    e.preventDefault();
                    return;
                  }
                  setSidebarOpen(false);
                }}
              >
                <span className="submenu-icon">{subItem.icon}</span>
                <span className="nav-text br-text-sub">{subItem.label}</span>
              </Link>
            ))}
          </div>
        </Collapse>
      )}
    </div>
  ))}

        </Nav>

        <div className="sidebar-footer">
          <Nav.Link
            className="nav-item logout-btn"
            onClick={() => {
              if (typeof logout === "function") {
                logout();
                navigate("/login");
              }
            }}
          >
            <span className="nav-icon">
              <FaSignOutAlt />
            </span>
            <span className="nav-text">Logout</span>
          </Nav.Link>
        </div>
      </div>

      {/*  Mobile / Tablet Sidebar (Offcanvas) */}
  <Offcanvas
  show={(isMobile || isTablet) && sidebarOpen}
  onHide={() => setSidebarOpen(false)}
  className="admin-mobile-offcanvas"
  placement="start"
  backdrop={true}
  scroll={false}
  enforceFocus={false} //  ADD THIS LINE — fixes close button focus issue
>
  <Offcanvas.Header 
      closeButton 
      className="admin-offcanvas-header"
    >
      <Offcanvas.Title className="br-off-title">Menu</Offcanvas.Title>
    </Offcanvas.Header>

  <Offcanvas.Body className="admin-offcanvas-body">
    <Nav className="flex-column">
      {menuItems.map((item, index) => (
        <div key={index}>
          {item.submenu ? (
            <Nav.Link
              className={`nav-item ${item.active ? "active" : ""}`}
              onClick={() => toggleSubmenu(index)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text br-nav-text-mob">{item.label}</span>
              <span className="submenu-arrow">
                {openSubmenu === index ? <FaChevronDown /> : <FaChevronRight />}
              </span>
            </Nav.Link>
          ) : (
            <Link
              to={item.path}
              className={`nav-item nav-link ${item.active ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text br-nav-text-mob">{item.label}</span>
            </Link>
          )}

          {item.submenu && (
            <Collapse in={openSubmenu === index}>
              <div className="submenu-container-user">
                {item.submenu.map((subItem, subIndex) => (
                  <Link
                    key={subIndex}
                    to={subItem.disabled ? undefined : subItem.path}
                    className={`submenu-item nav-link${subItem.disabled ? " disabled" : ""}`}
                    onClick={(e) => {
                      if (subItem.disabled) {
                        e.preventDefault();
                        return;
                      }
                      setSidebarOpen(false);
                    }}
                  >
                    <span className="nav-text">{subItem.label}</span>
                  </Link>
                ))}
              </div>
            </Collapse>
          )}
        </div>
      ))}
    </Nav>
  </Offcanvas.Body>
</Offcanvas>

    </>
  );
};

export default DirectoredLeftnav;