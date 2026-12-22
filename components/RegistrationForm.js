'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserPlus, MailCheck, RefreshCw, CheckCircle2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { getServiceById } from '../data/siteData';
import { buildAccountPath, normalizeServiceId } from '../lib/account-routes';

const ROLE_LABEL = {
  client: 'Client',
  partner: 'Partner',
};

const RESEND_COOLDOWN_SECONDS = 60;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;

export default function RegistrationForm({ role, serviceId = '' }) {
  const safeServiceId = role === 'client' ? normalizeServiceId(serviceId) : '';
  const requestedService = getServiceById(safeServiceId);

  const signInHref = buildAccountPath({
    tab: 'signin',
    role,
    serviceId: safeServiceId,
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP State
  const [otp, setOtp] = useState('');
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [devOtpPreview, setDevOtpPreview] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [resendCountdown, setResendCountdown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (resendCountdown <= 0) return undefined;

    const timer = setTimeout(() => {
      setResendCountdown((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCountdown]);

  if (!ROLE_LABEL[role]) return null;

  // 1. Initial Form Submit -> Requests Email OTP
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!SPECIAL_CHAR_REGEX.test(password)) {
      setError('Password must contain at least one special character (e.g. !@#$%^&*).');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          email: email.trim().toLowerCase(),
          purpose: `${role}_register`,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || 'Failed to send OTP verification code.');
        return;
      }

      setRequiresOtp(true);
      setResendCountdown(RESEND_COOLDOWN_SECONDS);
      setDevOtpPreview(result.devOtp || '');
      setSuccess(`A 6-digit verification code has been sent to ${email}`);
    } catch {
      setError('Registration service is unavailable. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // 2. Verify OTP & Finalize Account Creation
  async function handleVerifyOtp(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsVerifying(true);

    try {
      // Step A: Verify OTP
      const otpRes = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: email.trim().toLowerCase(),
          otp,
          purpose: `${role}_register`,
        }),
      });

      const otpResult = await otpRes.json();

      if (!otpRes.ok || !otpResult.success) {
        setError(otpResult.message || 'Invalid or expired verification code.');
        return;
      }

      // Step B: Submit Registration Payload
      const registerRes = await fetch(`/api/auth/register/${role}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email: email.trim().toLowerCase(),
          password,
          confirmPassword,
        }),
      });

      const regResult = await registerRes.json().catch(() => ({}));

      if (!registerRes.ok && regResult.error) {
        setError(regResult.error || 'Account creation failed.');
        return;
      }

      setIsVerified(true);
      setRequiresOtp(false);
      setOtp('');
      setSuccess('Email verified! Your account is active. You can now sign in.');
    } catch {
      setError('Verification service error. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  }

  // 3. Resend OTP
  async function handleResendOtp() {
    if (resendCountdown > 0 || isResending) return;

    setError('');
    setSuccess('');
    setIsResending(true);

    try {
      const response = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          email: email.trim().toLowerCase(),
          purpose: `${role}_register`,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || 'Unable to resend the verification code.');
        return;
      }

      setOtp('');
      setResendCountdown(RESEND_COOLDOWN_SECONDS);
      setDevOtpPreview(result.devOtp || '');
      setSuccess(`A new verification code has been sent to ${email}`);
    } catch {
      setError('Unable to resend code. Please try again later.');
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={requiresOtp ? handleVerifyOtp : handleSubmit}>
      {error && (
        <p className="auth-message auth-message--error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <div className="auth-message auth-message--success" role="status">
          <p>{success}</p>

          {isVerified && (
            <div className="mt-2">
              {requestedService && (
                <p className="mb-2">
                  Selected service: <strong>{requestedService.title}</strong>
                </p>
              )}
              <Link
                href={signInHref}
                className="btn-bl btn-bl--primary auth-submit d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>Sign In Now</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      )}

      {!requiresOtp && !isVerified && (
        <>
          <label className="auth-field" htmlFor="register-full-name">
            Full name
            <input
              id="register-full-name"
              type="text"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. John Doe"
            />
          </label>

          <label className="auth-field" htmlFor="register-email">
            Email address (Requires OTP)
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              placeholder="name@company.com"
            />
          </label>

          {/* Password with Black Eye Toggle */}
          <label className="auth-field" htmlFor="register-password">
            Password (Min 8 characters with special character)
            <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                placeholder="Min 8 chars with special char (e.g. Pass@123)"
                style={{ paddingRight: '44px', width: '100%' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#000000',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                }}
              >
                {showPassword ? <EyeOff size={20} strokeWidth={2.2} /> : <Eye size={20} strokeWidth={2.2} />}
              </button>
            </div>
          </label>

          {/* Confirm Password with Black Eye Toggle */}
          <label className="auth-field" htmlFor="register-confirm-password">
            Confirm password
            <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSubmitting}
                placeholder="Re-enter password"
                style={{ paddingRight: '44px', width: '100%' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#000000',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                }}
              >
                {showConfirmPassword ? <EyeOff size={20} strokeWidth={2.2} /> : <Eye size={20} strokeWidth={2.2} />}
              </button>
            </div>
          </label>

          <button
            className="btn-bl btn-bl--primary auth-submit"
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            <UserPlus size={18} aria-hidden="true" />
            {isSubmitting ? 'Sending OTP…' : `Send OTP & Register ${ROLE_LABEL[role]}`}
          </button>
        </>
      )}

      {requiresOtp && (
        <>
          <div className="auth-message auth-message--success">
            <p>
              <MailCheck
                size={20}
                aria-hidden="true"
                style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }}
              />
              Verify your email address
            </p>
            <p>
              Enter the 6-digit code sent to <strong>{email}</strong>.
            </p>
          </div>

          {devOtpPreview && (
            <div
              style={{
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#93c5fd',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <span>Testing OTP: <strong style={{ color: '#fff', letterSpacing: '1px' }}>{devOtpPreview}</strong></span>
              <button
                type="button"
                onClick={() => setOtp(devOtpPreview)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Auto-fill
              </button>
            </div>
          )}

          <label className="auth-field" htmlFor="register-otp">
            Email verification code
            <input
              id="register-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              placeholder="------"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={isVerifying || isResending}
              style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '18px', fontWeight: 'bold' }}
            />
          </label>

          <button
            className="btn-bl btn-bl--primary auth-submit"
            type="submit"
            disabled={isVerifying || isResending || otp.length !== 6}
            aria-busy={isVerifying}
          >
            <MailCheck size={18} aria-hidden="true" />
            {isVerifying ? 'Verifying…' : 'Verify Email & Complete Registration'}
          </button>

          <div className="auth-hint">
            Didn't receive the code? Check spam or resend below.
          </div>

          <button
            className="btn-bl btn-bl--secondary auth-submit"
            type="button"
            onClick={handleResendOtp}
            disabled={isResending || isVerifying || resendCountdown > 0}
            aria-busy={isResending}
          >
            <RefreshCw size={18} aria-hidden="true" />
            {isResending
              ? 'Sending…'
              : resendCountdown > 0
              ? `Resend code in ${resendCountdown}s`
              : 'Resend verification code'}
          </button>
        </>
      )}
    </form>
  );
}
