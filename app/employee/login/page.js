// next-app/app/employee/login/page.js
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Briefcase
} from 'lucide-react';

export default function EmployeeLoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusAlert, setStatusAlert] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setErrorMessage('');
    setStatusAlert(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.identifier.trim()) {
      setErrorMessage('Please enter your Work Email or Employee ID.');
      return;
    }

    if (!formData.password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setStatusAlert(null);

    try {
      const res = await fetch('/api/employee/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.identifier.trim(),
          password: formData.password,
          isOtpLogin: false,
        }),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('bltech_employee_auth', JSON.stringify(result.employee));
        }
        router.push('/employee/dashboard');
      } else {
        if (result.statusRestricted) {
          setStatusAlert({
            status: result.currentStatus,
            message: result.message,
          });
        } else {
          setErrorMessage(result.message || 'Invalid Employee ID or password. Please try again.');
        }
      }
    } catch (err) {
      setErrorMessage('Network connection error. Please verify your connection and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="section bg-light py-5 min-vh-100 d-flex align-items-center">
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5 col-xl-4">

            {/* Header Badge & Title */}
            <div className="text-center mb-4">
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-2 fw-semibold"
                style={{ backgroundColor: '#ecfdf5', color: '#0d5c3b', fontSize: '0.8rem', border: '1px solid #a7f3d0' }}
              >
                <Briefcase size={14} />
                <span>Staff &amp; Field Engineering Desk</span>
              </div>
              <h1 className="h3 fw-bold text-dark mb-1">Employee Login</h1>
              <p className="text-muted small mb-0">
                Authorized portal for field engineers and support technicians.
              </p>
            </div>

            {/* Login Card */}
            <div className="card border-0 shadow-sm rounded-4 p-4 p-sm-5 bg-white">

              {/* Error Message */}
              {errorMessage && (
                <div className="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 rounded-3 mb-3" role="alert">
                  <AlertCircle size={16} className="flex-shrink-0 text-danger" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Status Alert for Unapproved / Pending applicants */}
              {statusAlert && (
                <div className="alert alert-warning py-3 px-3 small rounded-3 mb-3" role="alert">
                  <div className="fw-bold d-flex align-items-center gap-2 mb-1">
                    <AlertCircle size={16} className="text-warning-emphasis" />
                    <span>Application Status: {statusAlert.status}</span>
                  </div>
                  <p className="mb-2 text-muted" style={{ fontSize: '0.82rem' }}>
                    {statusAlert.message}
                  </p>
                  <Link
                    href="/employee/track"
                    className="fw-bold text-dark text-decoration-underline d-inline-flex align-items-center gap-1"
                  >
                    <span>Check Application Tracker</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                {/* Employee ID / Email */}
                <div>
                  <label className="form-label text-dark fw-semibold small mb-1">
                    Work Email or Employee ID
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted d-flex align-items-center pointer-events-none"
                    >
                      <Mail size={17} />
                    </span>
                    <input
                      type="text"
                      name="identifier"
                      required
                      value={formData.identifier}
                      onChange={handleChange}
                      placeholder="e.g. BLT-EMP-1001 or staff@bltech.in"
                      className="form-control rounded-3 ps-5 py-2"
                      style={{ fontSize: '0.9rem', borderColor: '#cbd5e1' }}
                      autoComplete="username"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label text-dark fw-semibold small mb-0">
                      Password
                    </label>
                    <Link
                      href="/contact"
                      className="text-success small fw-semibold text-decoration-none"
                      style={{ fontSize: '0.8rem' }}
                    >
                      Need Access?
                    </Link>
                  </div>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted d-flex align-items-center pointer-events-none"
                    >
                      <Lock size={17} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className="form-control rounded-3 ps-5 pe-5 py-2"
                      style={{ fontSize: '0.9rem', borderColor: '#cbd5e1' }}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="btn position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent pe-3 d-flex align-items-center"
                      style={{ zIndex: 10 }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff size={18} style={{ color: '#000000' }} />
                      ) : (
                        <Eye size={18} style={{ color: '#000000' }} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-success fw-bold py-2 rounded-3 mt-2 shadow-sm"
                  style={{ backgroundColor: '#0d5c3b', borderColor: '#0d5c3b', transition: 'all 0.2s' }}
                >
                  {loading ? 'Authenticating Staff Access...' : 'Sign In to Staff Desk'}
                </button>
              </form>

              {/* Card Footer Links */}
              <div className="mt-4 pt-3 border-top text-center">
                <div className="d-flex align-items-center justify-content-center gap-1 text-muted mb-2" style={{ fontSize: '0.78rem' }}>
                  <ShieldCheck size={14} className="text-success" />
                  <span>Secure BL Technologys Internal System</span>
                </div>

                <div className="d-flex justify-content-center align-items-center gap-2 small fw-semibold">
                  <Link
                    href="/employee/register"
                    className="text-success text-decoration-none"
                  >
                    Apply for Position (KYC)
                  </Link>
                  <span className="text-muted">&bull;</span>
                  <Link
                    href="/employee/track"
                    className="text-muted text-decoration-none hover-dark"
                  >
                    Track Application
                  </Link>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
