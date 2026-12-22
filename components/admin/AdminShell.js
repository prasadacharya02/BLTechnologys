'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Inbox,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Star,
} from 'lucide-react';

const ITEMS = [
  {
    href: '/admin/dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
    match: (path) => path === '/admin' || path === '/admin/dashboard',
  },
  {
    href: '/admin/enquiries',
    label: 'Enquiries',
    icon: Inbox,
    match: (path) => path.startsWith('/admin/enquiries'),
  },
  {
    href: '/admin/registrations',
    label: 'Registrations',
    icon: ShieldCheck,
    match: (path) => path.startsWith('/admin/registrations'),
  },
  {
    href: '/admin/reviews',
    label: 'Reviews',
    icon: Star,
    match: (path) => path.startsWith('/admin/reviews'),
  },
];

export default function AdminShell({ children, title, subtitle, session }) {
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        router.replace('/account?tab=signin&role=admin');
        router.refresh();
        return;
      }

      if (response.status === 503) {
        router.replace('/account?tab=signin&role=admin&logout=unconfirmed');
        router.refresh();
        return;
      }

      setLogoutError(result.error || 'Sign-out failed. Please try again.');
    } catch {
      setLogoutError('Could not reach the sign-out service. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  }

  const displayEmail =
    session?.email || 'bltechnologysservice@gmail.com';

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin sidebar">
        <Link className="admin-brand" href="/admin/dashboard" aria-label="BL Technologys admin overview">
          <span className="admin-brand__mark" aria-hidden="true">BL</span>
          <span className="admin-brand__text">
            <strong>BL Technologys</strong>
            <small>Admin portal</small>
          </span>
        </Link>

        <div className="admin-nav-label">WORKSPACE</div>
        <nav className="admin-navigation" aria-label="Admin navigation">
          {ITEMS.map(({ href, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                className={`admin-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar__bottom">
          <div className="admin-secure-note">
            <ShieldCheck size={18} aria-hidden="true" />
            <span>Private workspace</span>
          </div>
          <a className="admin-public-link" href="/" target="_blank" rel="noopener noreferrer">
            Back to website <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <button className="admin-logout" type="button" onClick={handleLogout} disabled={loggingOut}>
            <LogOut size={18} aria-hidden="true" />
            <span>{loggingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
          {logoutError ? <p className="admin-inline-error" role="alert">{logoutError}</p> : null}
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div className="admin-topbar__copy">
            <p className="admin-eyebrow">BL TECHNOLOGYS · ADMIN</p>
            <h1>{title}</h1>
            {subtitle ? <p className="admin-page-subtitle">{subtitle}</p> : null}
          </div>
          <div className="admin-topbar__identity">
            <div className="admin-topbar__badge" aria-label="Secure admin session">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Secure session</span>
            </div>
            <span className="admin-topbar__email">
              Signed in as Administrator · {displayEmail}
            </span>
          </div>
        </header>
        <div className="admin-page-content">{children}</div>
      </section>
    </div>
  );
}
