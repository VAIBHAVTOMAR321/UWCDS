import React, { useEffect, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { imageUrl } from '../utils/imageUrl.js';
import { ADMIN_LOGIN_ROLES } from '../services/authApi.js';
import { useNavigate } from 'react-router-dom';
import './AdminLoginPage.css';

/** Converted from the supplied admin-login.html; original wording and structure retained. */
export default function AdminLoginPage() {
  const { user, loading, login, logout, restoreSession } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const [selectedRole, setSelectedRole] = useState('secretory');

  const roleLabels = {
    secretory: 'अध्यक्ष, प्रबंध कार्यकारिणी',
    director: 'उपाध्यक्ष, प्रबंध कार्यकारिणी',
    dpo: 'DPO',
    society: 'Society',
    'it-cell': 'IT Cell',
  };
  const roles = ADMIN_LOGIN_ROLES.map((value) => ({ value, label: roleLabels[value] }));

  useEffect(() => {
    restoreSession().catch((error) => {
      setIsError(true);
      setStatus(error.message || 'Unable to verify the existing admin session.');
    });
  }, [restoreSession]);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');
    setIsError(false);
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      await login(formData.get('username').trim(), formData.get('password'), selectedRole);
      setStatus('Login successful.');
      form.reset();
      if (selectedRole === 'secretory') navigate('/SecretaryDashBoard', { replace: true });
    } catch (error) {
      setIsError(true);
      setStatus(error.message || 'Unable to sign in. Please try again.');
    }
  }

  async function handleLogout() {
    setStatus('');
    setIsError(false);
    try {
      await logout();
      setStatus('You have been logged out.');
    } catch (error) {
      setIsError(true);
      setStatus(error.message || 'Unable to log out. Please try again.');
    }
  }

  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <section className="admin-login-section">
    <div className="registration-container">
      <div className="admin-login-layout">
        <div className="admin-login-intro">
          <div className="admin-login-scheme-carousel" data-admin-scheme-carousel="" role="img" aria-label="UWCDS की सात योजनाओं की तस्वीरें">
            <figure className="admin-login-scheme-slide is-active" data-admin-scheme-slide="" aria-hidden="false">
              <img src={imageUrl('p7.jpeg')} alt="" />
              <figcaption>मुख्यमंत्री एकल महिला स्वरोजगार योजना</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p5.jpeg')} alt="" />
              <figcaption>उत्तराखण्ड महिला समेकित विकास योजना</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p9.jpeg')} alt="" />
              <figcaption>मुख्यमंत्री महिला सतत आजीविका योजना</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p10.jpeg')} alt="" />
              <figcaption>मेरी सहेली सैनेटरी नैपकिन योजना</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p8.jpeg')} alt="" />
              <figcaption>आंगनवाड़ी कल्याण कोष</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p6.jpeg')} alt="" />
              <figcaption>बाल कल्याण निधि</figcaption>
            </figure>
            <figure className="admin-login-scheme-slide" data-admin-scheme-slide="" aria-hidden="true">
              <img src={imageUrl('p8.jpeg')} alt="" />
              <figcaption>मुख्यमंत्री महिला एवं बाल बहुमुखी निधि</figcaption>
            </figure>
            <div className="admin-login-scheme-indicators" aria-hidden="true"> <span className="is-current"></span><span></span><span></span><span></span><span></span><span></span><span></span> </div>
          </div>
          <div className="admin-login-intro-copy" lang="en">
            <p className="scheme-detail-kicker">Official administrative access</p>
            <h1>UWCDS</h1>
            <p className="admin-login-full-name">Uttarakhand Women and Child Development Society</p>
            <p>Secure sign-in for authorized administrator accounts.</p>
          </div>
        </div>
        <div className="admin-login-grid">
          <section className="admin-login-card" aria-labelledby="admin-login-title" lang="en">
            <div className="admin-login-card-header">
              <span className="admin-login-icon" aria-hidden="true"><i className="fa-solid fa-building-columns"></i></span>
              <div>
                <h2 id="admin-login-title">{roles.find((role) => role.value === selectedRole)?.label} Sign In</h2>
                <p>Administrator access</p>
              </div>
            </div>
            <form className="admin-login-form" onSubmit={handleSubmit}>
              <fieldset className="admin-login-role-selector">
                <legend>Select Role</legend>
                <div className="role-radio-group">
                  {roles.map((role) => (
                    <label key={role.value} className="role-radio-label">
                      <input
                        type="radio"
                        name="role"
                        value={role.value}
                        checked={selectedRole === role.value}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        disabled={loading || Boolean(user)}
                      />
                      <span className="role-radio-text">{role.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="field"><span>Mobile / Username</span><input name="username" type="text" autoComplete="username" required placeholder="Enter your mobile number or username" disabled={loading || Boolean(user)} /></label>
              <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required placeholder="Enter your password" disabled={loading || Boolean(user)} /></label>
              <p className="admin-login-notice">Sign in with your authorized account. Your session is secured using HTTP cookies.</p>
              {user && <p className="admin-login-notice">Signed in as {user.username || user.unique_id} ({user.role}).</p>}
              <button className="admin-login-submit" type="submit" disabled={loading || Boolean(user)}>
                {loading ? 'Please wait…' : 'Sign In'}
              </button>
              {user && <button className="admin-login-secondary" type="button" onClick={handleLogout} disabled={loading}>Sign Out</button>}
              <p className={`admin-login-status${isError ? ' error' : ''}`} role="status" aria-live="polite" hidden={!status}>{status}</p>
            </form>
          </section>
        </div>
      </div>
      <p className="admin-login-footer-note" lang="en"><i className="fa-solid fa-lock" aria-hidden="true"></i> Authorized administrative personnel only.</p>
    </div>
  </section>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">हमारी योजनाएँ</a></div>
    <p className="reference-footer-motto">सशक्त नारी · समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
