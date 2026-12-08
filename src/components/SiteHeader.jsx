import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { imageUrl } from '../utils/imageUrl.js';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [schemesOpen, setSchemesOpen] = useState(false);
  return (
    <header className="site-header registration-header">
      <div className="registration-container registration-nav-row">
        <Link className="registration-brand" to="/">
          <img src={imageUrl('p4.jpeg')} alt="" />
          <span><small>Uttarakhand Women &amp; Child Development Society</small><strong>Deptt. Of Women Empowerment &amp; Child Development Uttarakhand</strong></span>
        </Link>
        <button className="menu-toggle registration-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(v => !v)}><span></span><span></span><span></span><b lang="en">Menu</b></button>
        <nav className={`header-nav-bar registration-nav-bar ${menuOpen ? 'navigation-open' : ''}`} aria-label="Main navigation" lang="en">
          <div className="registration-navigation-inner">
            <div className="primary-navigation" id="primary-navigation">
              <Link className="nav-link" to="/">Home</Link>
              <Link className="nav-link" to="/about-uwcds">About UWCDS</Link>
              <div className={`scheme-dropdown ${schemesOpen ? 'is-open' : ''}`}>
                <button className="nav-link scheme-dropdown-toggle" type="button" aria-expanded={schemesOpen} aria-controls="scheme-dropdown-list" onClick={() => setSchemesOpen(v => !v)}>Our Schemes <i className="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                <div className="scheme-dropdown-menu" id="scheme-dropdown-list">
                  <Link to="/mukhyamantri-ekal-mahila-swarojgar-yojana">मुख्यमंत्री एकल महिला स्वरोजगार योजना</Link>
                  <Link to="/uttarakhand-mahila-samekit-vikas-yojana">उत्तराखण्ड महिला समेकित विकास योजना</Link>
                  <Link to="/mukhyamantri-mahila-satat-ajivika-yojana">मुख्यमंत्री महिला सतत आजीविका योजना</Link>
                  <Link to="/meri-saheli-sanitary-napkin-yojana">मेरी सहेली सैनेटरी नैपकिन योजना</Link>
                  <Link to="/anganwadi-kalyan-kosh">आंगनवाड़ी कल्याण कोष</Link>
                  <Link to="/bal-kalyan-nidhi">बाल कल्याण निधि (किशोरी बालिका प्रोत्साहन योजना)</Link>
                  <Link to="/mukhyamantri-mahila-bal-bahumukhi-nidhi">मुख्यमंत्री महिला एवं बाल बहुमुखी निधि</Link>
                </div>
              </div>
              <Link className="nav-link" to="/login">User Login</Link>
              <Link className="nav-link" to="/admin-login">Admin Login</Link>
            </div>
            <Link className="registration-login" to="/registration">Ekal Mahila Registration</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
