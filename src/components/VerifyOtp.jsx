import React, { useState } from "react";
import { API_BASE_URL } from "../services/apiConfig.js";
import "./sendandverifyotp.css";

const VERIFY_OTP_URL = `${API_BASE_URL}mahila-registration/verify-otp/`;

export default function VerifyOtp({ phone, isOpen, onClose, onVerified }) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch(VERIFY_OTP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ phone, otp }),
      });
      const responseText = await response.text();
      let data = {};
      if (!responseText) {
        setMessage("The server returned an empty response. Please try again.");
        setMessageType("error");
        return;
      }
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          setMessage("The server returned an invalid response. Please try again.");
          setMessageType("error");
          return;
        }
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        setMessage("The server returned an invalid response. Please try again.");
        setMessageType("error");
        return;
      }
      if (!response.ok || data.success === false) {
        setMessage(data.message || data.detail || data.error || "Invalid OTP. Please try again.");
        setMessageType("error");
        return;
      }
      setMessage(data.message || "OTP verified successfully.");
      setMessageType("success");
      if (onVerified) onVerified();
    } catch (error) {
      setMessage("Unable to connect to the server. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="otp-modal-overlay" onClick={onClose}>
      <div className="otp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="otp-modal-header">
          <h3>Verify OTP</h3>
          <button type="button" className="otp-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <div className="otp-modal-body">
          <p>Enter the OTP sent to <strong>{phone}</strong></p>
          {message && (
            <div className={`otp-message ${messageType}`} role="alert" aria-live="polite">
              <p>{message}</p>
            </div>
          )}
          <form onSubmit={handleVerify} className="otp-form">
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP"
              autoComplete="one-time-code"
              disabled={loading}
              required
            />
            <button type="submit" className="verify-otp-btn" disabled={loading || otp.length !== 6}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
