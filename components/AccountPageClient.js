'use client';

import { useState } from 'react';
import Link from 'next/link';
import { KeyRound, UserRound, Wrench, ShieldCheck, Search, ArrowRight, UserPlus } from 'lucide-react';
import { getServiceById } from '../data/siteData';
import { REGISTRATION_ROLES } from '../lib/account-routes';
import AuthLoginForm from './AuthLoginForm';
import RegistrationForm from './RegistrationForm';

export default function AccountPageClient({
  initialTab = 'signin',
  initialRole = 'client',
  serviceId = '',
  logoutUnconfirmed = false,
}) {
  const [activeTab, setActiveTab] = useState(initialTab === 'register' ? 'register' : 'signin');
  const initialRegistrationRole = REGISTRATION_ROLES.includes(initialRole) ? initialRole : 'client';
  const [registrationRole, setRegistrationRole] = useState(initialRegistrationRole);
  const service = getServiceById(serviceId);
  const selectedServiceId = service?.id || '';

  function handleTabKeyDown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const nextTab =
      event.key === 'Home'
        ? 'signin'
        : event.key === 'End'
        ? 'register'
        : activeTab === 'signin'
        ? 'register'
        : 'signin';
    setActiveTab(nextTab);
    document.getElementById(`account-tab-${nextTab}`)?.focus();
  }

  return (
    <section className="auth-screen" aria-labelledby="account-title">
      <div className="auth-card">
        <Link className="auth-brand" href="/" aria-label="BL Technologys home">
          <span className="auth-brand__mark" aria-hidden="true">BL</span>
          <span>
            <strong>BL Technologys</strong>
            <small>Secure account access</small>
          </span>
        </Link>

        <div className="auth-card__icon" aria-hidden="true">
          {activeTab === 'signin' ? <KeyRound size={24} /> : <UserRound size={24} />}
        </div>

        <p className="auth-eyebrow">ACCOUNT PORTAL</p>
        <h1 id="account-title">Your account</h1>
        <p className="auth-intro">
          {activeTab === 'signin'
            ? 'Sign in as an Administrator, Client, or Partner. Field Technicians can sign in via the Staff Portal below.'
            : 'Register for a Client, Partner, or Field Employee (KYC) account.'}
        </p>

        {service ? (
          <p className="account-service-context" role="status">
            Selected service: <strong>{service.title}</strong>
          </p>
        ) : null}

        {/* Tab Switcher */}
        <div className="account-tabs" role="tablist" aria-label="Account actions" onKeyDown={handleTabKeyDown}>
          <button
            id="account-tab-signin"
            type="button"
            role="tab"
            className="account-tab"
            aria-selected={activeTab === 'signin'}
            aria-controls="account-tab-panel"
            tabIndex={activeTab === 'signin' ? 0 : -1}
            onClick={() => setActiveTab('signin')}
          >
            Sign In
          </button>
          <button
            id="account-tab-register"
            type="button"
            role="tab"
            className="account-tab"
            aria-selected={activeTab === 'register'}
            aria-controls="account-tab-panel"
            tabIndex={activeTab === 'register' ? 0 : -1}
            onClick={() => setActiveTab('register')}
          >
            Register
          </button>
        </div>

        <div id="account-tab-panel" role="tabpanel" aria-labelledby={`account-tab-${activeTab}`}>
          {activeTab === 'signin' ? (
            <>
              <AuthLoginForm
                initialRole={initialRole === 'employee' ? 'client' : initialRole}
                serviceId={selectedServiceId}
                logoutUnconfirmed={logoutUnconfirmed}
              />

              {/* Technician Sign In Callout */}
              <div
                className="mt-3 p-3 rounded-3 text-start"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                }}
              >
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <span className="fw-semibold text-white d-block" style={{ fontSize: '13px' }}>
                      Field Technician?
                    </span>
                    <span className="text-white-50" style={{ fontSize: '12px' }}>
                      Access your assigned work orders & tasks.
                    </span>
                  </div>
                  <Link
                    href="/employee/login"
                    className="btn btn-sm btn-success rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1"
                    style={{ fontSize: '12px' }}
                  >
                    <span>Staff Login</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <>
              <label className="auth-field account-register-role" htmlFor="account-register-role">
                Account type
                <select
                  id="account-register-role"
                  value={registrationRole}
                  onChange={(event) => setRegistrationRole(event.target.value)}
                >
                  <option value="client">Client</option>
                  <option value="partner">Partner</option>
                  <option value="employee">Employee / Field Technician (KYC)</option>
                </select>
              </label>

              {/* Role Context Notices */}
              {service && registrationRole === 'client' ? (
                <p className="auth-hint account-service-hint">
                  After your account is approved, sign in to continue with this service enquiry.
                </p>
              ) : null}

              {service && registrationRole === 'partner' ? (
                <p className="auth-hint account-service-hint">
                  Service enquiries require an approved Client account.
                </p>
              ) : null}

              {/* Render Forms Based on Selection */}
              {registrationRole === 'employee' ? (
                <div
                  className="p-3 my-3 rounded-3 text-start text-white"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <div className="d-flex align-items-center gap-2 mb-2 text-info">
                    <ShieldCheck size={20} />
                    <span className="fw-bold" style={{ fontSize: '14px' }}>
                      Staff KYC & Recruitment Registration
                    </span>
                  </div>
                  <p className="text-white-50 mb-3" style={{ fontSize: '12.5px', lineHeight: '1.5' }}>
                    Join BL Technologys as a certified field engineer, CCTV specialist, or biometric technician. Registration requires government-verified PAN and Aadhaar details.
                  </p>

                  <div className="d-grid gap-2">
                    <Link
                      href="/employee/register"
                      className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 py-2 rounded-pill fw-semibold"
                      style={{ fontSize: '13px' }}
                    >
                      <UserPlus size={16} />
                      <span>Start Employee KYC Registration</span>
                    </Link>

                    <Link
                      href="/employee/track"
                      className="btn btn-outline-light d-inline-flex align-items-center justify-content-center gap-2 py-2 rounded-pill"
                      style={{ fontSize: '13px' }}
                    >
                      <Search size={14} />
                      <span>Track Application Status</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <RegistrationForm
                  role={registrationRole}
                  serviceId={registrationRole === 'client' ? selectedServiceId : ''}
                />
              )}
            </>
          )}
        </div>

        {/* Global Staff Quick-Access Footer */}
        <div
          className="mt-4 pt-3 border-top border-secondary border-opacity-25"
          style={{ fontSize: '12px' }}
        >
          <p className="text-white-50 mb-2">Staff & Field Technician Quick Links:</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link
              href="/employee/login"
              className="text-decoration-none px-2.5 py-1 rounded-pill"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#86efac',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              Technician Login
            </Link>

            <Link
              href="/employee/register"
              className="text-decoration-none px-2.5 py-1 rounded-pill"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#bae6fd',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              Staff Registration (KYC)
            </Link>

            <Link
              href="/employee/track"
              className="text-decoration-none px-2.5 py-1 rounded-pill"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#e2e8f0',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              Track Application
            </Link>
          </div>
        </div>

        <div className="auth-links mt-3">
          <Link href="/">Back to website</Link>
        </div>
      </div>
      <p className="auth-copyright">© {new Date().getFullYear()} BL Technologys</p>
    </section>
  );
}
