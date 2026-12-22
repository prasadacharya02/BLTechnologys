'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, X, Search, ExternalLink, User } from 'lucide-react';
import BrandIdentity from './BrandIdentity';
import { NAV_LINKS } from '../data/siteData';
import { buildAccountPath } from '../lib/account-routes';

const DASHBOARD_BY_ROLE = {
  admin: '/admin/dashboard',
  client: '/client/dashboard',
  partner: '/partner/dashboard',
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [account, setAccount] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const pathname = usePathname() || '/';
  const router = useRouter();

  const hrmsUrl = process.env.NEXT_PUBLIC_HRMS_URL || 'https://hrms.bltech.in';

  // Search submit
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/services?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsOpen(false);
    }
  };

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/auth/me', {
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return null;
        const result = await response.json().catch(() => ({}));
        const role = result?.data?.role;
        return DASHBOARD_BY_ROLE[role] ? { role } : null;
      })
      .then((currentAccount) => {
        if (!controller.signal.aborted && currentAccount) {
          setAccount(currentAccount);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setAuthError('');

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });

      if (response.ok || response.status === 503) {
        const accountRole = account?.role || 'client';
        setAccount(null);
        router.replace(
          buildAccountPath({
            tab: 'signin',
            role: accountRole,
            logoutUnconfirmed: response.status === 503,
          })
        );
        router.refresh();
        return;
      }

      const result = await response.json().catch(() => ({}));
      setAuthError(result.error || 'Sign-out failed. Please try again.');
    } catch {
      setAuthError('Sign-out service is unavailable. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  }

  // Filter out 'Locations' and 'Client Portal' from top navbar
  const rawLinks = Array.isArray(NAV_LINKS) ? NAV_LINKS : [];
  const baseNavLinks = rawLinks.filter(
    (l) =>
      l.label !== 'Locations' &&
      l.label !== 'Client Portal' &&
      l.to !== '/locations' &&
      l.to !== '/client/login' &&
      l.label !== 'Account' &&
      l.to !== '/account'
  );

  // Fallback links if NAV_LINKS is missing items
  const mainLinks =
    baseNavLinks.length > 0
      ? baseNavLinks
      : [
          { label: 'Home', to: '/' },
          { label: 'About', to: '/about' },
          { label: 'Services', to: '/services' },
          { label: 'Products & Brands', to: '/products' },
          { label: 'FAQ', to: '/faq' },
          { label: 'Contact', to: '/contact' },
        ];

  // Ensure Partner is in navigation
  if (!mainLinks.some((l) => l.to === '/partner' || l.label === 'Partner')) {
    mainLinks.push({ label: 'Partner', to: '/partner' });
  }

  // Build Account / Dashboard navigation item
  const accountHref = account
    ? DASHBOARD_BY_ROLE[account.role] || '/account'
    : '/account';
  const accountLabel = account ? 'Dashboard' : 'Account';

  const links = [
    ...mainLinks,
    { label: accountLabel, to: accountHref, isAccount: true },
  ];

  return (
    <header className="site-header">
      <div className="container site-header__bar">
        {/* Graphical Logo */}
        <Link href="/" className="brand-link" aria-label="BL Technologies home">
          <BrandIdentity />
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Navigation Area */}
        <nav
          id="primary-navigation"
          className={`site-nav${isOpen ? ' is-open' : ''}`}
          aria-label="Main navigation"
        >
          <ul className="nav-links">
            {/* Search Input Bar */}
            <li className="d-flex align-items-center me-2">
              <form onSubmit={handleSearch} className="position-relative">
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#ffffff',
                    borderRadius: '20px',
                    padding: '4px 12px 4px 28px',
                    fontSize: '12px',
                    outline: 'none',
                    width: '150px',
                  }}
                />
                <Search
                  size={13}
                  style={{
                    position: 'absolute',
                    left: '9px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'rgba(255, 255, 255, 0.7)',
                    pointerEvents: 'none',
                  }}
                />
              </form>
            </li>

            {/* Main Nav Links (Home, About, Services, Products & Brands, FAQ, Contact, Partner, Account) */}
            {links.map((link) => {
              const isActive =
                link.to === '/'
                  ? pathname === '/'
                  : pathname === link.to ||
                    pathname.startsWith(`${link.to}/`) ||
                    (link.isAccount &&
                      (pathname.startsWith('/account') ||
                        pathname.startsWith('/client/dashboard') ||
                        pathname.startsWith('/partner/dashboard') ||
                        pathname.startsWith('/admin/dashboard') ||
                        pathname.startsWith('/client/login') ||
                        pathname.startsWith('/client/register')));

              return (
                <li key={link.to}>
                  <Link
                    href={link.to}
                    className={`nav-link${isActive ? ' active' : ''}${
                      link.isAccount ? ' d-inline-flex align-items-center gap-1' : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {link.isAccount ? <User size={14} /> : null}
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}

            {/* HRMS Redirection Link */}
            <li>
              <a
                href={hrmsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-link text-decoration-none d-inline-flex align-items-center gap-1"
                style={{
                  color: '#6ee7b7',
                  fontWeight: 600,
                  fontSize: '13px',
                }}
                title="Redirect to External HRMS Portal"
              >
                <span>HRMS</span>
                <ExternalLink size={12} />
              </a>
            </li>

            {/* Sign Out Button when authenticated */}
            {account ? (
              <li>
                <button
                  type="button"
                  className="nav-link nav-link--button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  aria-busy={isSigningOut}
                >
                  <LogOut size={16} aria-hidden="true" />
                  {isSigningOut ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            ) : null}
          </ul>

          {authError ? (
            <p className="nav-auth-error" role="alert">
              {authError}
            </p>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
