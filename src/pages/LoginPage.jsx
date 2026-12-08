import React, { useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied login.html; original wording and structure retained. */
export default function LoginPage() {
  const { loginUser, loading } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');
    setIsError(false);

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const username = formData.get('username').trim();

    try {
      await loginUser(username, formData.get('password'));
      navigate('/userdashboard');
    } catch (error) {
      setIsError(true);
      setStatus(error.message || 'लॉगिन नहीं हो सका। कृपया फिर से प्रयास करें।');
    }
  }

  return (
    <div className="registration-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <section className="login-section">
    <div className="registration-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo"><img src={imageUrl('p4.jpeg')} alt="" /></div>
          <p className="login-kicker" lang="en">Applicant portal</p>
          <h1>आवेदक लॉगिन</h1>
          <p className="login-subtitle">अपने यूज़रनेम और पासवर्ड से लॉगिन करें।</p>
        </div>
        <form className="login-form" id="password-login-form" onSubmit={handleSubmit}>
          <div className="form-notice">
            <span aria-hidden="true"><i className="fa-solid fa-circle-info"></i></span>
            <p>अपने पंजीकरण के बाद प्राप्त यूज़रनेम और पासवर्ड से लॉगिन करें।</p>
          </div>
          <div className="fields-grid"> <label className="field"> <span>यूज़रनेम / उपयोगकर्ता आईडी <b>*</b></span> <input name="username" type="text" autoComplete="username" required placeholder="उदाहरण: USER_001" /> </label> <label className="field"> <span>पासवर्ड <b>*</b></span> <input name="password" type="password" autoComplete="current-password" required placeholder="अपना पासवर्ड दर्ज करें" /> </label> </div>
          <div className="login-actions"> <button className="btn btn-primary" type="submit" disabled={loading}><i className="fa-solid fa-right-to-bracket" aria-hidden="true"></i> {loading ? 'लॉगिन हो रहा है…' : 'लॉगिन'}</button> </div>
          <div className={`submission-message${isError ? ' error' : ''}`} role="status" aria-live="polite" hidden={!status}>{status}</div>
        </form>
        <div className="login-links"> <a className="text-link" href="/registration">नया पंजीकरण</a> <span aria-hidden="true">|</span> <a className="text-link" href="/">मुखपृष्ठ पर वापस जाएं</a> </div>
      </div>
      <aside className="login-sidebar" aria-label="लॉगिन सहायता">
        <div className="sidebar-card">
          <h3><i className="fa-solid fa-circle-info" aria-hidden="true"></i> लॉगिन सहायता</h3>
          <p>अपने खाते में प्रवेश के लिए प्राप्त यूज़रनेम और पासवर्ड भरें।</p>
          <ul>
            <li>यूज़रनेम वही दर्ज करें जो पंजीकरण के बाद मिला है।</li>
            <li>यदि लॉगिन में समस्या हो तो विभागीय सहायता लें।</li>
          </ul>
        </div>
        <div className="sidebar-card sidebar-card-tint">
          <h3><i className="fa-solid fa-user-plus" aria-hidden="true"></i> पहली बार आए हैं?</h3>
          <p>आवेदन शुरू करने के लिए पहले पंजीकरण करें।</p>
          <a href="/registration">पंजीकरण पृष्ठ पर जाएं</a>
        </div>
      </aside>
    </div>
  </section>
</main> <SiteFooter />  
    </div>
  );
}
