'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import { getServiceRequestPath, normalizeServiceId } from '../lib/account-routes';

const DASHBOARD_BY_ROLE = {
  admin: '/admin/dashboard',
  client: '/client/dashboard',
  partner: '/partner/dashboard',
};

export default function AuthLoginForm({
  initialRole = 'client',
  logoutUnconfirmed = false,
  serviceId = '',
}) {
  const router = useRouter();

  const [role, setRole] = useState(
    DASHBOARD_BY_ROLE[initialRole] ? initialRole : 'client'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');

    if (!email.trim() || !email.includes('@')) {
      setMessage('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setMessage('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password.trim(),
          isOtpLogin: false,
          role,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || (result.role && result.role !== role)) {
        setMessage(
          typeof result.error === 'string'
            ? result.error
            : 'Sign-in failed. Please check your credentials and try again.'
        );
        return;
      }

      const safeServiceId = role === 'client' ? normalizeServiceId(serviceId) : '';
      router.replace(
        safeServiceId ? getServiceRequestPath(safeServiceId) : DASHBOARD_BY_ROLE[role]
      );
      router.refresh();
    } catch {
      setMessage('Sign-in service is currently unavailable. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {logoutUnconfirmed && (
        <p className="auth-message auth-message--error" role="status">
          The browser session was cleared. Please sign in again.
        </p>
      )}

      {message && (
        <p className="auth-message auth-message--error" role="alert">
          {message}
        </p>
      )}

      {/* Role Selector */}
      <label className="auth-field" htmlFor="auth-role">
        Account type
        <select
          id="auth-role"
          value={role}
          onChange={(event) => {
            setRole(event.target.value);
            setMessage('');
          }}
          disabled={isSubmitting}
        >
          <option value="client">Client</option>
          <option value="partner">Partner</option>
          <option value="admin">Administrator</option>
        </select>
      </label>

      {/* Email Address */}
      <label className="auth-field" htmlFor="auth-email">
        Email address
        <input
          id="auth-email"
          type="email"
          autoComplete="username"
          maxLength={254}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isSubmitting}
          placeholder="name@company.com"
        />
      </label>

      {/* Password with Black Eye Toggle */}
      <label className="auth-field" htmlFor="auth-password">
        Password
        <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
          <input
            id="auth-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            maxLength={72}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            placeholder="Enter your password"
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

      <button
        className="btn-bl btn-bl--primary auth-submit"
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        <LogIn size={18} aria-hidden="true" />
        {isSubmitting ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}
