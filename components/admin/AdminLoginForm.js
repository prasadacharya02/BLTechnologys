'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react';

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(body.error || 'Unable to sign in. Please try again.');
        return;
      }
      setPassword('');
      router.replace('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Could not reach the sign-in service. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-login-form" onSubmit={handleSubmit}>
      <label className="admin-field" htmlFor="admin-email">
        <span>Email address</span>
        <input
          id="admin-email"
          type="email"
          name="email"
          autoComplete="username"
          inputMode="email"
          maxLength={254}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
        />
      </label>

      <label className="admin-field" htmlFor="admin-password">
        <span>Password</span>
        <input
          id="admin-password"
          type="password"
          name="password"
          autoComplete="current-password"
          minLength={12}
          maxLength={72}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
        />
      </label>

      <div className="admin-login-help">
        <LockKeyhole size={15} aria-hidden="true" />
        <span>Sign-in is limited to provisioned administrators.</span>
      </div>

      {error ? <p className="admin-form-error" role="alert">{error}</p> : null}

      <button className="btn-bl btn-bl--primary admin-login-submit" type="submit" disabled={busy}>
        {busy ? <LoaderCircle className="admin-spin" size={18} aria-hidden="true" /> : <ShieldCheck size={18} aria-hidden="true" />}
        <span>{busy ? 'Signing in…' : 'Sign in securely'}</span>
        {!busy ? <ArrowRight size={17} aria-hidden="true" /> : null}
      </button>
    </form>
  );
}
