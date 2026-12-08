import React, { useState } from "react";
import { API_BASE_URL } from "../services/apiConfig.js";
import "./sendandverifyotp.css";

const SEND_OTP_URL = `${API_BASE_URL}mahila-registration/send-otp/`;

export default function SendOtp({ phone, onOtpSent, disabled }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch(SEND_OTP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ phone }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(data.message || "Failed to send OTP. Please try again.");
        setMessageType("error");
        return;
      }
      setMessage(data.message || "OTP sent successfully to your mobile number.");
      setMessageType("success");
      if (onOtpSent) onOtpSent();
    } catch (error) {
      setMessage("Unable to connect to the server. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="send-otp-wrapper">
      {message && (
        <div className={`otp-message ${messageType}`} role="alert" aria-live="polite">
          <p>{message}</p>
        </div>
      )}
      <button
        type="button"
        className="send-otp-btn"
        onClick={handleSendOtp}
        disabled={disabled || loading || !phone}
      >
        {loading ? "Sending OTP..." : "Send OTP"}
      </button>
    </div>
  );
}
