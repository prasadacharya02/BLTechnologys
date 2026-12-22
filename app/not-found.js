import Link from 'next/link';

export const metadata = {
  title: 'Page Not Found',
  description: 'The page you are looking for could not be found.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="not-found__title">Page not found</h1>
        <p className="not-found__text">The page you are looking for may have moved or no longer exists.</p>
        <div className="button-row button-row--center">
          <Link href="/" className="btn-bl btn-bl--primary btn-bl--lg">
            Back to home
          </Link>
          <Link href="/contact" className="btn-bl btn-bl--outline btn-bl--lg">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
