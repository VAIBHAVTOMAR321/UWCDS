import React, { useState } from 'react';
import { imageUrl } from '../utils/imageUrl.js';

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [schemesOpen, setSchemesOpen] = useState(false);
  return (
    <header className="site-header registration-header">
      <div className="registration-container registration-nav-row">
        <a className="registration-brand" href="/">
          <img src={imageUrl('p4.jpeg')} alt="" />
          <span><strong>UWCDS</strong><small>Uttarakhand Women &amp; Child Development Society</small><strong>Deptt. Of Women Empowerment &amp; Child Development Uttarakhand</strong></span>
        </a>
        <button className="menu-toggle registration-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(v => !v)}><span></span><span></span><span></span><b lang="en">Menu</b></button>
        <nav className={`header-nav-bar registration-nav-bar ${menuOpen ? 'navigation-open' : ''}`} aria-label="Main navigation" lang="en">
          <div className="registration-navigation-inner">
            <div className="primary-navigation" id="primary-navigation">
              <a className="nav-link" href="/">Home</a>
              <a className="nav-link" href="/about-uwcds">About UWCDS</a>
              <div className={`scheme-dropdown ${schemesOpen ? 'is-open' : ''}`}>
                <button className="nav-link scheme-dropdown-toggle" type="button" aria-expanded={schemesOpen} aria-controls="scheme-dropdown-list" onClick={() => setSchemesOpen(v => !v)}>Our Schemes <i className="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                <div className="scheme-dropdown-menu" id="scheme-dropdown-list">
                  <a href="/mukhyamantri-ekal-mahila-swarojgar-yojana">मुख्यमंत्री एकल महिला स्वरोजगार योजना</a>
                  <a href="/uttarakhand-mahila-samekit-vikas-yojana">उत्तराखण्ड महिला समेकित विकास योजना</a>
                  <a href="/mukhyamantri-mahila-satat-ajivika-yojana">मुख्यमंत्री महिला सतत आजीविका योजना</a>
                  <a href="/meri-saheli-sanitary-napkin-yojana">मेरी सहेली सैनेटरी नैपकिन योजना</a>
                  <a href="/anganwadi-kalyan-kosh">आंगनवाड़ी कल्याण कोष</a>
                  <a href="/bal-kalyan-nidhi">बाल कल्याण निधि (किशोरी बालिका प्रोत्साहन योजना)</a>
                  <a href="/mukhyamantri-mahila-bal-bahumukhi-nidhi">मुख्यमंत्री महिला एवं बाल बहुमुखी निधि</a>
                </div>
              </div>
              <a className="nav-link" href="/login">User Login</a>
              <a className="nav-link" href="/admin-login">Admin Login</a>
            </div>
            <a className="registration-login" href="/registration">Ekal Mahila Registration</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
