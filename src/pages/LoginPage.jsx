import React, { useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocation, useNavigate } from 'react-router-dom';
import SendOtp from '../components/SendOtp.jsx';
import VerifyOtp from '../components/VerifyOtp.jsx';
import Logo  from "../assets/images/p4.jpeg"
import { API_BASE_URL } from '../services/apiConfig.js';

const CHANGE_PASSWORD_URL = `${API_BASE_URL}mahila-registration/change-password/`;

/** Converted from the supplied login.html; original wording and structure retained. */
export default function LoginPage() {
  const { loginUser, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState(() => location.state?.sessionExpiredMessage || '');
  const [isError, setIsError] = useState(() => Boolean(location.state?.sessionExpiredMessage));

  const [forgotStep, setForgotStep] = useState(null); // null | 'mobile' | 'otp' | 'password'
  const [mobile, setMobile] = useState('');
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotPassword, setForgotPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [forgotErrors, setForgotErrors] = useState({});
  const [forgotLoading, setForgotLoading] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');
    setIsError(false);

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const mobileNumber = formData.get('mobile').trim();

    try {
      await loginUser(mobileNumber, formData.get('password'));
      navigate('/userdashboard');
    } catch (error) {
      setIsError(true);
      setStatus(error.message || 'लॉगिन नहीं हो सका। कृपया फिर से प्रयास करें।');
    }
  }

  const validateForgotPassword = () => {
    const newErrors = {};

    if (!forgotPassword) {
      newErrors.password = 'Please enter a new password.';
    } else if (forgotPassword.length <= 6) {
      newErrors.password = 'Password must be more than 6 characters.';
    } else if (!/[A-Z]/.test(forgotPassword)) {
      newErrors.password = 'Password must contain at least one capital letter (A-Z).';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(forgotPassword)) {
      newErrors.password = 'Password must contain at least one special character (e.g. !@#$%^&*).';
    }

    if (!forgotConfirmPassword) {
      newErrors.confirm_password = 'Please confirm your new password.';
    } else if (forgotPassword !== forgotConfirmPassword) {
      newErrors.confirm_password = 'Passwords do not match.';
    }

    setForgotErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleForgotOtpSent = () => {
    setForgotStep('otp');
    setOtpModalOpen(true);
  };

  const handleForgotOtpClose = () => {
    setOtpModalOpen(false);
    setForgotStep('mobile');
  };

  const handleForgotOtpVerified = () => {
    setOtpModalOpen(false);
    setForgotStep('password');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setStatus('');
    setIsError(false);

    if (!validateForgotPassword()) return;

    setForgotLoading(true);
    try {
      const response = await fetch(CHANGE_PASSWORD_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ mobile: forgotMobile, new_password: forgotPassword }),
      });
      const responseText = await response.text();
      let data = {};
      if (!responseText) {
        setIsError(true);
        setStatus('The server returned an empty response. Please try again.');
        return;
      }
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          setIsError(true);
          setStatus('The server returned an invalid response. Please try again.');
          return;
        }
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        setIsError(true);
        setStatus('The server returned an invalid response. Please try again.');
        return;
      }
      if (!response.ok || data.success === false) {
        setIsError(true);
        setStatus(data.message || data.detail || data.error || 'Failed to reset password. Please try again.');
        return;
      }
      setStatus(data.message || 'Password reset successfully. You can now log in.');
      setIsError(false);
      setForgotStep(null);
      setForgotMobile('');
      setForgotPassword('');
      setForgotConfirmPassword('');
      setForgotErrors({});
      setOtpModalOpen(false);
    } catch (error) {
      setIsError(true);
      setStatus('Unable to connect to the server. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <section className="login-section">
    <div className="registration-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo"><img src={Logo} alt="" /></div>
          <p className="login-kicker" lang="en">Applicant portal</p>
          <h1>आवेदक लॉगिन</h1>
          <p className="login-subtitle">अपने पंजीकृत मोबाइल नंबर और पासवर्ड से लॉगिन करें।</p>
        </div>

        {forgotStep === null && (
          <>
            <form className="login-form" id="password-login-form" onSubmit={handleSubmit}>
              <div className="form-notice">
                <span aria-hidden="true"><i className="fa-solid fa-circle-info"></i></span>
                <p>अपने पंजीकृत मोबाइल नंबर और पासवर्ड से लॉगिन करें।</p>
              </div>
              <div className="fields-grid">
                <label className="field">
                  <span>मोबाइल नंबर <b>*</b></span>
                  <input
                    name="mobile"
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    required
                    placeholder="10 अंकों का मोबाइल नंबर दर्ज करें"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </label>
                <label className="field">
                  <span>पासवर्ड <b>*</b></span>
                  <input name="password" type="password" autoComplete="current-password" required placeholder="अपना पासवर्ड दर्ज करें" />
                </label>
              </div>
              <div className="login-actions"> <button className="btn btn-primary" type="submit" disabled={loading}><i className="fa-solid fa-right-to-bracket" aria-hidden="true"></i> {loading ? 'लॉगिन हो रहा है…' : 'लॉगिन'}</button> </div>
              <div className={`submission-message${isError ? ' error' : ''}`} role="status" aria-live="polite" hidden={!status}>{status}</div>
            </form>
            <div className="login-links"> <a className="text-link" href="/cmekalmahilayojana/registration">रजिस्टर</a> <span aria-hidden="true">|</span> <button type="button" className="text-link btn-like" onClick={() => setForgotStep('mobile')}>Forgot Password</button> <span aria-hidden="true">|</span> <a className="text-link" href="/cmekalmahilayojana/">मुखपृष्ठ पर वापस जाएं</a> </div>
          </>
        )}

        {forgotStep === 'mobile' && (
          <>
            <div className="login-forgot-header">
              <div className="login-logo"><img src={imageUrl('p4.jpeg')} alt="" /></div>
              <p className="login-kicker" lang="en">Applicant portal</p>
              <h1>Forgot Password</h1>
              <p className="login-subtitle">Enter your registered mobile number to reset your password.</p>
            </div>
            <form className="login-form" noValidate>
              <div className="fields-grid">
                <label className="field">
                  <span>Mobile Number <b>*</b></span>
                  <input
                    name="mobile"
                    type="tel"
                    autoComplete="tel"
                    required
                    placeholder="Enter 10-digit mobile number"
                    value={forgotMobile}
                    onChange={(e) => setForgotMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    inputMode="numeric"
                  />
                </label>
              </div>
              <div className="login-forgot-actions">
                <SendOtp
                  phone={forgotMobile}
                  onOtpSent={handleForgotOtpSent}
                  disabled={!/^[6-9]\d{9}$/.test(forgotMobile)}
                />
              </div>
              <button type="button" className="login-back-link" onClick={() => setForgotStep(null)}>Back to login</button>
              <div className={`submission-message${isError ? ' error' : ''}`} role="status" aria-live="polite" hidden={!status}>{status}</div>
            </form>
          </>
        )}

        {forgotStep === 'password' && (
          <>
            <div className="login-forgot-header">
              <div className="login-logo"><img src={imageUrl('p4.jpeg')} alt="" /></div>
              <p className="login-kicker" lang="en">Applicant portal</p>
              <h1>Reset Password</h1>
              <p className="login-subtitle">Set a new password for your account.</p>
            </div>
            <form className="login-form" noValidate onSubmit={handleResetPassword}>
              <div className="fields-grid">
                <label className="field">
                  <span>New Password <b>*</b></span>
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    placeholder="New password"
                    value={forgotPassword}
                    onChange={(e) => setForgotPassword(e.target.value)}
                  />
                  {forgotErrors.password && <span className="field-error">{forgotErrors.password}</span>}
                </label>
                <label className="field">
                  <span>Confirm Password <b>*</b></span>
                  <input
                    name="confirm_password"
                    type="password"
                    autoComplete="new-password"
                    required
                    placeholder="Re-enter new password"
                    value={forgotConfirmPassword}
                    onChange={(e) => setForgotConfirmPassword(e.target.value)}
                  />
                  {forgotErrors.confirm_password && <span className="field-error">{forgotErrors.confirm_password}</span>}
                </label>
              </div>
              <div className="login-forgot-actions">
                <button className="btn btn-primary" type="submit" disabled={forgotLoading}>
                  {forgotLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
              <button type="button" className="login-back-link" onClick={() => setForgotStep('mobile')}>Back</button>
              <div className={`submission-message${isError ? ' error' : ''}`} role="status" aria-live="polite" hidden={!status}>{status}</div>
            </form>
          </>
        )}

        {forgotStep === 'otp' && (
          <VerifyOtp
            phone={forgotMobile}
            isOpen={otpModalOpen}
            onClose={handleForgotOtpClose}
            onVerified={handleForgotOtpVerified}
          />
        )}
      </div>
      <aside className="login-sidebar" aria-label="लॉगिन सहायता">
        <div className="sidebar-card">
          <h3><i className="fa-solid fa-circle-info" aria-hidden="true"></i> लॉगिन सहायता</h3>
          <p>अपने खाते में प्रवेश के लिए पंजीकृत मोबाइल नंबर और पासवर्ड भरें।</p>
          <ul>
            <li>पंजीकरण के समय दिया गया 10 अंकों का मोबाइल नंबर दर्ज करें।</li>
            <li>यदि लॉगिन में समस्या हो तो विभागीय सहायता लें।</li>
          </ul>
        </div>
        <div className="sidebar-card sidebar-card-tint">
          <h3><i className="fa-solid fa-user-plus" aria-hidden="true"></i> पहली बार आए हैं?</h3>
          <p>आवेदन शुरू करने के लिए पहले पंजीकरण करें।</p>
          <a href="/cmekalmahilayojana/registration">पंजीकरण पृष्ठ पर जाएं</a>
        </div>
      </aside>
    </div>
  </section>
</main> <SiteFooter />  
    </div>
  );
}
