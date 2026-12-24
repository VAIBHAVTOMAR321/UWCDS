import React, { useState } from "react";
import { API_BASE_URL } from "../services/apiConfig.js";
import "./sendandverifyotp.css";

const SEND_OTP_URL = `${API_BASE_URL}mahila-registration/send-otp/`;
const VERIFY_OTP_URL = `${API_BASE_URL}mahila-registration/verify-otp/`;

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const responseText = await response.text();
  if (!responseText) {
    throw new Error("The server returned an empty response. Please try again.");
  }

  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!response.ok || data.success === false) {
    throw new Error(data.message || data.detail || data.error || "The request failed. Please try again.");
  }
  return data;
}

export default function PasswordResetOtpModal({ isOpen, initialPhone = "", onClose, onVerified }) {
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  if (!isOpen) return null;

  const handleSendOtp = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const result = await postJson(SEND_OTP_URL, { phone, role: "user" });
      setOtpSent(true);
      setOtp("");
      setMessage(result.message || "OTP sent successfully to your mobile number.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to send OTP. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const result = await postJson(VERIFY_OTP_URL, { phone, role: "user", otp });
      setMessage(result.message || "OTP verified successfully.");
      setMessageType("success");
      onVerified(phone);
    } catch (error) {
      setMessage(error.message || "Unable to verify OTP. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    if (!loading) onClose();
  };

  return (
    <div className="otp-modal-overlay" onClick={closeModal}>
      <section
        className="otp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-reset-otp-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="otp-modal-header">
          <h3 id="password-reset-otp-title">Reset Password</h3>
          <button
            type="button"
            className="otp-close"
            onClick={closeModal}
            aria-label="Close"
            disabled={loading}
          >
            &times;
          </button>
        </header>
        <div className="otp-modal-body">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="otp-form">
              <p>Enter your registered mobile number to receive a reset OTP.</p>
              <label className="field">
                <span>Mobile number</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="numeric"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  required
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="Enter 10-digit mobile number"
                  disabled={loading}
                />
              </label>
              <button
                type="submit"
                className="send-otp-btn"
                disabled={loading || !/^[6-9]\d{9}$/.test(phone)}
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="otp-form">
              <p>
                Enter the OTP sent to <strong>{phone}</strong>.
              </p>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit OTP"
                disabled={loading}
                aria-label="6-digit OTP"
              />
              <button
                type="submit"
                className="verify-otp-btn"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="send-otp-btn"
                  onClick={handleSendOtp}
                  disabled={loading}
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  className="login-back-link"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setMessage("");
                  }}
                  disabled={loading}
                >
                  Change mobile
                </button>
              </div>
            </form>
          )}
          {message && (
            <div className={`otp-message ${messageType}`} role="status" aria-live="polite">
              <p>{message}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
