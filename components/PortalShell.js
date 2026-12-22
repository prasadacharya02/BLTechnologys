
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogOut } from 'lucide-react';
import { buildAccountPath } from '../lib/account-routes';

const ROLE_LABELS = { client: 'Client portal', partner: 'Partner portal' };

export default function PortalShell({ role, session, children }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setError('');
    setIsSigningOut(true);

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        router.replace(buildAccountPath({ tab: 'signin', role }));
        router.refresh();
        return;
      }

      if (response.status === 503) {
        router.replace(buildAccountPath({ tab: 'signin', role, logoutUnconfirmed: true }));
        router.refresh();
        return;
      }

      setError(result.error || 'Sign-out failed. Please try again.');
    } catch {
      setError('Sign-out service is unavailable. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className={`portal-shell portal-shell--${role}`}>
      <header className="portal-header">
        <Link className="portal-header__brand" href={`/${role}/dashboard`}>
          <span className="portal-header__mark" aria-hidden="true">BL</span>
          <span>
            <strong>BL Technologys</strong>
            <small>{ROLE_LABELS[role] || 'Account portal'}</small>
          </span>
        </Link>

        <div className="portal-header__actions">
          <Link className="portal-back-website" href="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Website
          </Link>

          <span className="portal-header__email">{session?.email || ''}</span>

          <button
            className="portal-logout"
            type="button"
            onClick={signOut}
            disabled={isSigningOut}
            aria-busy={isSigningOut}
          >
            <LogOut size={16} aria-hidden="true" />
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>

      <section className="portal-content">
        {error ? <p className="portal-inline-error" role="alert">{error}</p> : null}
        {children}
      </section>
    </div>
  );
}
