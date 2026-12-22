import Link from 'next/link';
import { CircleAlert, RefreshCw } from 'lucide-react';

export default function AdminUnavailable({ title = 'Admin workspace unavailable' }) {
  return (
    <section className="admin-unavailable" role="alert">
      <span className="admin-unavailable__icon"><CircleAlert size={25} aria-hidden="true" /></span>
      <p className="admin-eyebrow">SECURE WORKSPACE</p>
      <h1>{title}</h1>
      <p>We could not verify the administrator session right now. Please try again in a moment.</p>
      <div className="admin-unavailable__actions">
        <Link className="btn-bl btn-bl--outline" href="/admin">
          <RefreshCw size={16} aria-hidden="true" /> Try again
        </Link>
        <Link className="admin-text-link" href="/admin/login">Return to sign in</Link>
      </div>
    </section>
  );
}
