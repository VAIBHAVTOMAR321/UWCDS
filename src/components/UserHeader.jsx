import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo  from "../assets/images/p4.jpeg"

export default function UserHeader({ applicantName = '' }) {
  const { logout } = useAuth();
  const displayName = applicantName.trim() || 'आवेदक पोर्टल';

  async function handleLogout() {
    if (!window.confirm('क्या आप लॉग आउट करना चाहते हैं?')) return;
    try {
      await logout();
      window.location.assign('/cmekalmahilayojana/login');
    } catch (error) {
      window.alert(error.message || 'लॉग आउट नहीं हो सका। कृपया फिर से प्रयास करें।');
    }
  }

  return (
    <header className="user-dashboard-header">
      <a className="user-dashboard-brand" href="/" aria-label="UWCDS homepage">
        <img src={Logo} alt="" />
        <div className="user-dashboard-brand-text">
         
          <span>

Uttarakhand Women & Child Development Society</span>
<span>Deptt. Of Women Empowerment & Child Development Uttarakhand</span>
        </div>
      </a>
      <div className="user-dashboard-header-right">
        <span className="user-dashboard-avatar" aria-hidden="true">
          <i className="fa-solid fa-user"></i>
        </span>
        <div>
          <strong>{displayName}</strong>
          <small>मुख्यमंत्री एकल महिला स्वरोजगार योजना</small>
        </div>
        <button className="user-dashboard-logout" type="button" onClick={handleLogout}>
          <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
          <span>लॉग आउट</span>
        </button>
      </div>
    </header>
  );
}
