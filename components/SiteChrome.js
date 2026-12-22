'use client';

import { usePathname } from 'next/navigation';

export default function SiteChrome({ children, publicHeader, publicFooter }) {
  const pathname = usePathname() || '/';
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isRolePortalRoute = pathname.startsWith('/client/') || pathname.startsWith('/partner/');
  const isAuthRoute = pathname === '/account' || pathname === '/login' || pathname === '/admin/login' || pathname === '/register' || pathname.startsWith('/register/');
  const isPrivateRoute = isAdminRoute || isRolePortalRoute || isAuthRoute;
  const mainClass = isAdminRoute ? 'admin-root' : isPrivateRoute ? 'portal-root' : 'site-main';

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      {!isPrivateRoute ? publicHeader : null}
      <main id="main-content" className={mainClass} tabIndex={-1}>
        {children}
      </main>
      {!isPrivateRoute ? publicFooter : null}
    </>
  );
}
