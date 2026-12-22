'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserCheck, CheckCircle2, KeyRound, ShieldAlert, Send } from 'lucide-react';

export default function EmployeeRegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    roleApplied: 'Security & CCTV Field Technician',
    panNumber: '',
    aadhaarNumber: '',
    qualification: '',
    experience: '1-2 Years',
    city: 'Bangalore',
    address: '',
  });

  // OTP State Management
  const [otpState, setOtpState] = useState({
    code: '',
    sent: false,
    verified: false,
    loading: false,
    message: '',
    error: '',
    countdown: 0,
    devPreview: '',
  });

  const [status, setStatus] = useState({ state: 'idle', message: '', appId: '' });

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (otpState.countdown > 0) {
      timer = setInterval(() => {
        setOtpState((prev) => ({ ...prev, countdown: prev.countdown - 1 }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpState.countdown]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // 1. Send OTP to Email
  const handleSendOtp = async () => {
    if (!formData.email || !formData.email.includes('@')) {
      setOtpState((prev) => ({ ...prev, error: 'Please enter a valid email address first.' }));
      return;
    }

    setOtpState((prev) => ({ ...prev, loading: true, error: '', message: '' }));

    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          email: formData.email,
          purpose: 'employee_register',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send OTP.');

      setOtpState((prev) => ({
        ...prev,
        sent: true,
        loading: false,
        countdown: 60,
        message: 'Verification code sent to your email!',
        devPreview: data.devOtp || '',
      }));
    } catch (err) {
      setOtpState((prev) => ({ ...prev, loading: false, error: err.message }));
    }
  };

  // 2. Verify Entered OTP
  const handleVerifyOtp = async () => {
    if (!otpState.code || otpState.code.length < 6) {
      setOtpState((prev) => ({ ...prev, error: 'Enter the 6-digit verification code.' }));
      return;
    }

    setOtpState((prev) => ({ ...prev, loading: true, error: '', message: '' }));

    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: formData.email,
          otp: otpState.code,
          purpose: 'employee_register',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid code.');

      setOtpState((prev) => ({
        ...prev,
        verified: true,
        loading: false,
        message: 'Email verified successfully!',
        error: '',
      }));
    } catch (err) {
      setOtpState((prev) => ({ ...prev, loading: false, error: err.message }));
    }
  };

  // 3. Final Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otpState.verified) {
      setStatus({
        state: 'error',
        message: 'Email verification is mandatory. Please verify your email with OTP.',
        appId: '',
      });
      return;
    }

    setStatus({ state: 'submitting', message: 'Submitting your employee registration...', appId: '' });

    try {
      const res = await fetch('/api/employee/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Submission failed');

      setStatus({
        state: 'success',
        message: 'Your registration has been submitted for HR review!',
        appId: data.applicationId,
      });
    } catch (err) {
      setStatus({ state: 'error', message: err.message, appId: '' });
    }
  };

  return (
    <div className="py-5 bg-light min-vh-100">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="p-4 p-md-5 text-white" style={{ background: 'linear-gradient(135deg, #0d5c3b, #063120)' }}>
            <span className="badge rounded-pill bg-white text-dark px-3 py-2 mb-2">
              <UserCheck size={14} className="me-1 text-success" /> Careers &amp; Staff Onboarding
            </span>
            <h1 className="h2 fw-bold text-white mb-2">Employee Registration Portal</h1>
            <p className="mb-0 text-light opacity-80 small">
              Email OTP verification and Government KYC (PAN &amp; Aadhaar) are required for all engineering applicants.
            </p>
          </div>

          <div className="p-4 p-md-5 bg-white">
            {status.state === 'success' ? (
              <div className="text-center py-4">
                <CheckCircle2 size={64} className="text-success mb-3 mx-auto" />
                <h2 className="h4 fw-bold text-dark">Application Successfully Registered!</h2>
                <p className="text-muted mb-4">
                  Your Application Reference ID is:
                  <span className="d-block fs-3 fw-bold text-success mt-2">{status.appId}</span>
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <Link href="/employee/track" className="btn btn-outline-success rounded-pill px-4">
                    Track Application Status
                  </Link>
                  <Link href="/employee/login" className="btn btn-success rounded-pill px-4" style={{ backgroundColor: '#0d5c3b' }}>
                    Employee Login
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {status.message && (
                  <div className="alert alert-danger mb-4">{status.message}</div>
                )}

                <div className="row g-3">
                  <div className="col-12">
                    <h5 className="fw-bold text-dark border-bottom pb-2">1. Personal &amp; Verified Email Details</h5>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Legal Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="As per Government ID"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  {/* Email Field with OTP Controls */}
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Email Address (Requires OTP Verification) *</label>
                    <div className="input-group">
                      <input
                        type="email"
                        name="email"
                        required
                        disabled={otpState.verified}
                        value={formData.email}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="name@company.com"
                      />
                      {!otpState.verified ? (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={otpState.loading || otpState.countdown > 0}
                          className="btn btn-outline-success px-4"
                        >
                          {otpState.loading ? 'Sending...' : otpState.countdown > 0 ? `Resend in ${otpState.countdown}s` : 'Send OTP'}
                        </button>
                      ) : (
                        <span className="input-group-text bg-success-subtle text-success fw-bold px-3">
                          <CheckCircle2 size={16} className="me-1" /> Verified
                        </span>
                      )}
                    </div>

                    {/* OTP Messages and Errors */}
                    {otpState.error && <p className="text-danger small mt-1 mb-0">{otpState.error}</p>}
                    {otpState.message && <p className="text-success small mt-1 mb-0">{otpState.message}</p>}

                    {/* Developer Demo OTP Display */}
                    {otpState.devPreview && !otpState.verified && (
                      <div className="mt-2 p-2 bg-light border border-info rounded text-info small d-flex align-items-center justify-between">
                        <span><strong>Testing OTP Code:</strong> <code className="fs-6 text-dark">{otpState.devPreview}</code></span>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-info text-decoration-none p-0"
                          onClick={() => setOtpState((prev) => ({ ...prev, code: prev.devPreview }))}
                        >
                          Auto-paste
                        </button>
                      </div>
                    )}

                    {/* OTP Input Section (Visible once OTP is sent) */}
                    {otpState.sent && !otpState.verified && (
                      <div className="mt-3 p-3 bg-light rounded-3 border">
                        <label className="form-label small fw-bold text-dark">Enter 6-Digit Email OTP</label>
                        <div className="d-flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={otpState.code}
                            onChange={(e) => setOtpState((prev) => ({ ...prev, code: e.target.value.replace(/\D/g, '') }))}
                            placeholder="Enter 6-digit code"
                            className="form-control text-center letter-spacing-2 fw-bold"
                            style={{ letterSpacing: '4px', maxWidth: '240px' }}
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={otpState.loading || otpState.code.length < 6}
                            className="btn btn-success fw-semibold px-4"
                            style={{ backgroundColor: '#0d5c3b' }}
                          >
                            {otpState.loading ? 'Checking...' : 'Confirm OTP'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="col-12 mt-4">
                    <label className="form-label small fw-semibold">Set Portal Password *</label>
                    <input
                      type="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Min 6 characters"
                    />
                  </div>

                  <div className="col-12 mt-4">
                    <h5 className="fw-bold text-dark border-bottom pb-2">2. Identity &amp; Government Verification</h5>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">PAN Card Number *</label>
                    <input
                      type="text"
                      name="panNumber"
                      required
                      maxLength={10}
                      value={formData.panNumber}
                      onChange={handleChange}
                      className="form-control text-uppercase"
                      placeholder="e.g. ABCDE1234F"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Aadhaar Card Number *</label>
                    <input
                      type="text"
                      name="aadhaarNumber"
                      required
                      maxLength={14}
                      value={formData.aadhaarNumber}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="XXXX XXXX XXXX"
                    />
                  </div>

                  <div className="col-12 mt-4">
                    <h5 className="fw-bold text-dark border-bottom pb-2">3. Role, Experience &amp; Location</h5>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Position Applied For *</label>
                    <select
                      name="roleApplied"
                      value={formData.roleApplied}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="Security & CCTV Field Technician">Security &amp; CCTV Field Technician</option>
                      <option value="Biometric & Access Control Specialist">Biometric &amp; Access Control Specialist</option>
                      <option value="Audiovisual & Projector Engineer">Audiovisual &amp; Projector Engineer</option>
                      <option value="Network Infrastructure Specialist">Network Infrastructure Specialist</option>
                      <option value="Full-Stack Web & Mobile Developer">Full-Stack Web &amp; Mobile Developer</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Years of Experience</label>
                    <select
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="Fresher / < 1 Year">Fresher / &lt; 1 Year</option>
                      <option value="1-2 Years">1-2 Years</option>
                      <option value="3-5 Years">3-5 Years</option>
                      <option value="5+ Years">5+ Years</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Highest Educational Qualification</label>
                    <input
                      type="text"
                      name="qualification"
                      value={formData.qualification}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="e.g. Diploma / B.E / BCA"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Preferred Operating City</label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="Bangalore">Bangalore</option>
                      <option value="Mysore">Mysore</option>
                      <option value="Mangalore">Mangalore</option>
                      <option value="Hubli">Hubli / Dharwad</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Residential Address</label>
                    <textarea
                      name="address"
                      rows="2"
                      value={formData.address}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="Street, Area, Pin Code"
                    ></textarea>
                  </div>

                  <div className="col-12 mt-4">
                    <button
                      type="submit"
                      disabled={status.state === 'submitting' || !otpState.verified}
                      className="btn btn-success btn-lg w-100 rounded-pill fw-bold"
                      style={{ backgroundColor: otpState.verified ? '#0d5c3b' : '#6c757d' }}
                    >
                      {status.state === 'submitting'
                        ? 'Submitting Application...'
                        : !otpState.verified
                        ? 'Verify Email via OTP to Complete Application'
                        : 'Register Employee Application'}
                    </button>
                  </div>

                  <div className="col-12 text-center mt-3">
                    <span className="text-muted small">Already registered? </span>
                    <Link href="/employee/track" className="text-success fw-bold small me-3">Track Status</Link>
                    <Link href="/employee/login" className="text-dark fw-bold small">Employee Login</Link>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
