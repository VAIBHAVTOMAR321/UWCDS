import React, { useState, useEffect } from "react";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import ContactAccessibilityBar from "../components/ContactAccessibilityBar";
import SendOtp from "../components/SendOtp";
import VerifyOtp from "../components/VerifyOtp";
import { API_BASE_URL } from "../services/apiConfig.js";
import "./RegistrationPage.css";

// Django registration API
const API_URL = `${API_BASE_URL}register/`;

// Fixed scheme name
const SCHEME_NAME = "मुख्यमंत्री एकल महिला स्वरोजगार योजना";

const getCurrentSession = (date = new Date()) => {
  const startYear = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
};

const calculateAge = (dateOfBirth, today = new Date()) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null;
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  const birthDate = new Date(year, month - 1, day);
  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day ||
    birthDate > currentDate
  ) return null;

  const addMonths = (date, amount) => {
    const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
  };
  const toUtcDay = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

  let years = currentDate.getFullYear() - birthDate.getFullYear();
  let yearAnchor = addMonths(birthDate, years * 12);
  if (yearAnchor > currentDate) {
    years -= 1;
    yearAnchor = addMonths(birthDate, years * 12);
  }

  let months = (currentDate.getFullYear() - yearAnchor.getFullYear()) * 12
    + currentDate.getMonth() - yearAnchor.getMonth();
  let monthAnchor = addMonths(yearAnchor, months);
  if (monthAnchor > currentDate) {
    months -= 1;
    monthAnchor = addMonths(yearAnchor, months);
  }

  const days = Math.round((toUtcDay(currentDate) - toUtcDay(monthAnchor)) / 86400000);
  return { years, months, days };
};

// Districts API
const DISTRICTS_URL = `${API_BASE_URL}districts/list/`;
// Districts loaded from API

// Extract a readable message from Django REST Framework responses
const getErrorMessage = (data) => {
  if (!data) {
    return "Registration failed. Please try again.";
  }

  const getText = (value) => {
    if (typeof value === "string") return value;

    if (Array.isArray(value)) {
      return value.map(getText).filter(Boolean).join(" ");
    }

    if (value && typeof value === "object") {
      return Object.values(value).map(getText).filter(Boolean).join(" ");
    }

    return "";
  };

  // Duplicate registration
  if (data.duplicate) {
    return getText(data.duplicate) ||
      "You have already registered for this scheme.";
  }

  // Other common DRF error formats
  if (data.detail) return getText(data.detail);
  if (data.message) return getText(data.message);
  if (data.error) return getText(data.error);
  if (data.non_field_errors) return getText(data.non_field_errors);

  // Check if backend returned a unique constraint error
  const allErrors = getText(data);

  if (
    allErrors.toLowerCase().includes("unique_mahila_scheme_registration") ||
    allErrors.toLowerCase().includes("duplicate entry")
  ) {
    return "You have already registered for this scheme.";
  }

  return allErrors || "Registration failed. Please check your details.";
};

const RegistrationPage = () => {
  const [formData, setFormData] = useState({
    mahila_name: "",
    mobile: "",
    email: "",
    adhar_no: "",
    district: "",
  });
  const [session, setSession] = useState(getCurrentSession);
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);

  const [step, setStep] = useState("details"); // 'details' | 'otp' | 'password' | 'done'
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const applicantAge = calculateAge(dateOfBirth);
  const isApplicantAgeEligible = Boolean(
    applicantAge && applicantAge.years >= 21 && applicantAge.years <= 50
  );

  useEffect(() => {
    const now = new Date();
    const nextSessionStartYear = now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
    const nextSessionStart = new Date(nextSessionStartYear, 3, 1);
    const timeout = window.setTimeout(
      () => setSession(getCurrentSession()),
      Math.max(0, nextSessionStart.getTime() - now.getTime()) + 1000,
    );
    return () => window.clearTimeout(timeout);
  }, [session]);

  // Fetch districts from API on mount
  useEffect(() => {
    let cancelled = false;
    const fetchDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const response = await fetch(DISTRICTS_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
        });
        const data = await response.json().catch(() => ({}));
        if (!cancelled && data && Array.isArray(data.districts)) {
          setDistricts(data.districts.map((d) => d.district).filter(Boolean));
        }
      } catch (error) {
        console.error("Failed to load districts:", error);
      } finally {
        if (!cancelled) setDistrictsLoading(false);
      }
    };
    fetchDistricts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "adhar_no") {
      updatedValue = value.replace(/\D/g, "").slice(0, 12);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
    setMessageType("");
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    if (name === "password") {
      setPassword(value);
    } else if (name === "confirm_password") {
      setConfirmPassword(value);
    }

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage("");
    setMessageType("");
  };

  // Validate personal info before sending OTP
  const validatePersonalInfo = () => {
    const newErrors = {};

    if (!formData.mahila_name.trim()) {
      newErrors.mahila_name = "Please enter your full name.";
    } else if (formData.mahila_name.trim().length < 2) {
      newErrors.mahila_name = "Name must contain at least 2 characters.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^\d{12}$/.test(formData.adhar_no)) {
      newErrors.adhar_no = "Enter a valid 12-digit Aadhaar number.";
    }

    if (!dateOfBirth) {
      newErrors.date_of_birth = "Please enter your date of birth.";
    } else if (!applicantAge) {
      newErrors.date_of_birth = "Please enter a valid date of birth.";
    } else if (!isApplicantAgeEligible) {
      newErrors.date_of_birth = "Applicant age must be between 21 and 50 years.";
    }

    if (!formData.district) {
      newErrors.district = "Please select your district.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const personalInfoValid = Boolean(
    formData.mahila_name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(formData.mobile) &&
    (!formData.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) &&
    /^\d{12}$/.test(formData.adhar_no) &&
    isApplicantAgeEligible &&
    formData.district
  );

  // Validate password before final registration
  const validatePassword = () => {
    const newErrors = {};

    if (!password) {
      newErrors.password = "Please create a password.";
    } else if (password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters.";
    } else if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      newErrors.password =
        "Password must contain uppercase, lowercase and numeric characters.";
    }

    if (!confirmPassword) {
      newErrors.confirm_password = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirm_password = "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleOtpSent = () => {
    setStep("otp");
    setOtpModalOpen(true);
  };

  const handleOtpClose = () => {
    setOtpModalOpen(false);
    setStep("details");
  };

  const handleOtpVerified = () => {
    setOtpModalOpen(false);
    setStep("password");
  };

  // Submit registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!validatePersonalInfo()) {
      setMessage("Please correct the personal information.");
      setMessageType("error");
      return;
    }

    if (!validatePassword()) {
      setMessage("Please correct the errors in the form.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        mahila_name: formData.mahila_name.trim(),
        mobile: formData.mobile,
        email: formData.email.trim().toLowerCase(),
        adhar_no: formData.adhar_no,
        district: formData.district,
        scheme_name: SCHEME_NAME,
        session,
        password,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      // Handle all unsuccessful responses, including HTTP 400
      if (!response.ok) {
        const errorMessage = getErrorMessage(data);

        // If backend requires OTP verification before registration,
        // re-show the Send OTP button and do not reveal password fields.
        const otpRequired =
          /otp/i.test(errorMessage) ||
          /verify your mobile/i.test(errorMessage) ||
          /mobile number with otp/i.test(errorMessage);

        if (otpRequired) {
          setStep("details");
          setOtpModalOpen(false);
          setMessage(errorMessage);
          setMessageType("error");
          setLoading(false);
          return;
        }

        setMessage(errorMessage);
        setMessageType("error");

        // Map backend field errors to form fields
        if (data && typeof data === "object") {
          const fieldErrors = {};

          [
            "mahila_name",
            "mobile",
            "email",
            "adhar_no",
            "district",
            "password",
          ].forEach((field) => {
            if (data[field]) {
              fieldErrors[field] = Array.isArray(data[field])
                ? data[field].join(" ")
                : data[field];
            }
          });

          if (Object.keys(fieldErrors).length > 0) {
            setErrors((prev) => ({
              ...prev,
              ...fieldErrors,
            }));
          }
        }

        return;
      }

      // Successful registration
      const loginId =
        data.unique_id ||
        data.user_id ||
        data.username ||
        "";

      setMessage(
        loginId
          ? `Registration successful! Your Login ID is ${loginId}. Please use this ID to log in.`
          : "Registration successful! You can now log in using your registered login credentials."
      );

      setMessageType("success");

      // Reset form after successful registration
      setFormData({
        mahila_name: "",
        mobile: "",
        email: "",
        adhar_no: "",
        district: "",
      });
      setDateOfBirth("");
      setPassword("");
      setConfirmPassword("");
      setErrors({});
      setShowPassword(false);
      setStep("done");

    } catch (error) {
      console.error("Registration request failed:", error);

      setMessage(
        "Unable to connect to the server. Please check your internet connection and try again."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-page registration-form-page">

      <ContactAccessibilityBar />
      <SiteHeader />

      {/* Hero Section */}
      <section className="registration-hero">
        <div className="registration-container">
          <div className="registration-hero-inner"> 
            <div>
              <span className="registration-hero-label">
                Government Scheme Registration
              </span>

              <h1>मुख्यमंत्री एकल महिला स्वरोजगार योजना</h1>

              <p>
                Register yourself for the Mukhyamantri Ekal Mahila
                Swarojgar Yojana.
              </p>
            </div>

            <div className="registration-hero-art">
              <div className="registration-hero-icon">
                <span>♀</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="application-section registration-application">
        <div className="registration-container registration-content registration-centered-content">

          <div className="application-card registration-form">

            <div className="business-form-header">
              <div>
                <h2>Applicant Registration</h2>
                <p>
                  Please enter your details carefully to create your
                  registration account.
                </p>
              </div>
            </div>

            <div className="form-notice">
              <strong>Important:</strong> Please provide correct
              Aadhaar and mobile number details. Your login ID will
              be generated after successful registration.
            </div>

            <form onSubmit={handleSubmit} noValidate>

              <div className="form-step is-visible">

                <div className="form-step-heading">
                  <h3>Personal Information</h3>
                  <p>Enter your basic applicant details.</p>
                </div>

                <div className="fields-grid">

                  {/* Applicant Name */}
                  <div className="field">
                    <label htmlFor="mahila_name">
                      Applicant Full Name <span>*</span>
                    </label>

                    <input
                      type="text"
                      id="mahila_name"
                      name="mahila_name"
                      placeholder="Enter your full name"
                      value={formData.mahila_name}
                      onChange={handleChange}
                      maxLength={255}
                      autoComplete="name"
                      disabled={loading}
                    />

                    {errors.mahila_name && (
                      <small className="field-error">
                        {errors.mahila_name}
                      </small>
                    )}
                  </div>

                  {/* Mobile */}
                  <div className="field">
                    <label htmlFor="mobile">
                      Mobile Number <span>*</span>
                    </label>

                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      placeholder="Enter 10-digit mobile number"
                      value={formData.mobile}
                      onChange={handleChange}
                      maxLength={10}
                      inputMode="numeric"
                      autoComplete="tel"
                      disabled={loading}
                    />

                    {errors.mobile && (
                      <small className="field-error">
                        {errors.mobile}
                      </small>
                    )}
                  </div>

                  {/* Email */}
                  <div className="field">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email address (optional)"
                      value={formData.email}
                      onChange={handleChange}
                      maxLength={254}
                      autoComplete="email"
                      disabled={loading}
                    />

                    {errors.email && (
                      <small className="field-error">
                        {errors.email}
                      </small>
                    )}
                  </div>

                  {/* Aadhaar */}
                  <div className="field">
                    <label htmlFor="adhar_no">
                      Aadhaar Number <span>*</span>
                    </label>

                    <input
                      type="text"
                      id="adhar_no"
                      name="adhar_no"
                      placeholder="Enter 12-digit Aadhaar number"
                      value={formData.adhar_no}
                      onChange={handleChange}
                      maxLength={12}
                      inputMode="numeric"
                      autoComplete="off"
                      disabled={loading}
                    />

                    {errors.adhar_no && (
                      <small className="field-error">
                        {errors.adhar_no}
                      </small>
                    )}
                  </div>

                  {/* Date of Birth */}
                  <div className="field">
                    <label htmlFor="date_of_birth">
                      Date of Birth <span>*</span>
                    </label>

                    <input
                      type="date"
                      id="date_of_birth"
                      name="date_of_birth"
                      value={dateOfBirth}
                      onChange={(event) => {
                        setDateOfBirth(event.target.value);
                        setErrors((previous) => ({ ...previous, date_of_birth: "" }));
                        setMessage("");
                        setMessageType("");
                      }}
                      disabled={loading}
                    />

                    {dateOfBirth && applicantAge ? (
                      <small className={isApplicantAgeEligible ? "field-success" : "field-error"}>
                        Age: {applicantAge.years} years, {applicantAge.months} months, {applicantAge.days} days.
                        {isApplicantAgeEligible
                          ? " Eligible for registration."
                          : " Applicant age must be between 21 and 50 years."}
                      </small>
                    ) : dateOfBirth ? (
                      <small className="field-error">
                        Please enter a valid date of birth that is not in the future.
                      </small>
                    ) : errors.date_of_birth ? (
                      <small className="field-error">{errors.date_of_birth}</small>
                    ) : null}
                  </div>

                  {/* District */}
                  <div className="field">
                    <label htmlFor="district">
                      District <span>*</span>
                    </label>

                    <select
                      id="district"
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="">Select District</option>

                    {districtsLoading ? (
                      <option value="" disabled>
                        Loading districts...
                      </option>
                    ) : districts.length === 0 ? (
                      <option value="" disabled>
                        No districts available
                      </option>
                    ) : (
                      districts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))
                    )}
                    </select>

                    {errors.district && (
                      <small className="field-error">
                        {errors.district}
                      </small>
                    )}
                  </div>

                  {/* Scheme Name */}
                  <div className="field full-width">
                    <label htmlFor="scheme_name">
                      Scheme Name
                    </label>

                    <input
                      type="text"
                      id="scheme_name"
                      value={SCHEME_NAME}
                      readOnly
                      disabled
                    />
                  </div>

                  {/* Session */}
                  <div className="field">
                    <label htmlFor="session">
                      Session
                    </label>

                    <input
                      type="text"
                      id="session"
                      name="session"
                      value={session}
                      readOnly
                      disabled
                    />
                  </div>

                </div>

                {/* Password Section (shown only after OTP is verified) */}
                {step === "password" && (
                  <>
                    <div className="form-step-heading registration-password-heading">
                      <h3>Create Login Password</h3>
                      <p>
                        Create a password to access your registration account.
                      </p>
                    </div>

                    <div className="fields-grid">

                      {/* Password */}
                      <div className="field">
                        <label htmlFor="password">
                          Password <span>*</span>
                        </label>

                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          placeholder="Create password"
                          value={password}
                          onChange={handlePasswordChange}
                          autoComplete="new-password"
                          disabled={loading}
                        />

                        {errors.password && (
                          <small className="field-error">
                            {errors.password}
                          </small>
                        )}
                      </div>

                      {/* Confirm Password */}
                      <div className="field">
                        <label htmlFor="confirm_password">
                          Confirm Password <span>*</span>
                        </label>

                        <input
                          type={showPassword ? "text" : "password"}
                          id="confirm_password"
                          name="confirm_password"
                          placeholder="Re-enter password"
                          value={confirmPassword}
                          onChange={handlePasswordChange}
                          autoComplete="new-password"
                          disabled={loading}
                        />

                        {errors.confirm_password && (
                          <small className="field-error">
                            {errors.confirm_password}
                          </small>
                        )}

                        {confirmPassword &&
                          password === confirmPassword && (
                          <small className="field-success">
                            Passwords match.
                          </small>
                        )}
                      </div>

                    </div>

                    {/* Show Password */}
                    <div className="password-visibility">
                      <label>
                        <input
                          type="checkbox"
                          checked={showPassword}
                          onChange={(e) =>
                            setShowPassword(e.target.checked)
                          }
                          disabled={loading}
                        />
                        Show password
                      </label>
                    </div>
                  </>
                )}

                {/* API Success/Error Message */}
                {message && (
                  <div
                    className={`submission-message ${
                      messageType === "success" ? "success" : "error"
                    }`}
                    role={messageType === "error" ? "alert" : "status"}
                    aria-live="polite"
                  >
                    <strong>
                      {messageType === "success"
                        ? "Registration Successful"
                        : "Registration Error"}
                    </strong>

                    <p>{message}</p>
                  </div>
                )}

                {/* Submit / Send OTP actions */}
                {step !== "done" && (
                  <div className="registration-form-actions">
                    {step === "details" && (
                      <SendOtp
                        phone={formData.mobile}
                        onOtpSent={handleOtpSent}
                        disabled={!personalInfoValid}
                      />
                    )}
                    {step === "password" && (
                      <button
                        type="submit"
                        className="registration-submit"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="registration-loader"></span>
                            Registering...
                          </>
                        ) : (
                          "Register"
                        )}
                      </button>
                    )}
                  </div>
                )}

                <p className="registration-required-note">
                  Fields marked with (*) are mandatory.
                </p>

              </div>

            </form>
          </div>
        </div>
      </section>

      {/* OTP Verification Modal */}
      {step === "otp" && (
        <VerifyOtp
          phone={formData.mobile}
          isOpen={otpModalOpen}
          onClose={handleOtpClose}
          onVerified={handleOtpVerified}
        />
      )}

      <SiteFooter />

    </div>
  );
};

export default RegistrationPage;
