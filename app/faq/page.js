import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import FAQ from '../../components/FAQ';
import { whatsappLink } from '../../data/siteData';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Frequently Asked Questions',
  description:
    'Answers to common questions about BL Technologys services, installation and after-sales support, quotes, service areas and warranties.',
  path: '/faq',
});

export default function FAQPage() {
  return (
    <>
      <section className="page-banner" aria-labelledby="faq-banner-title">
        <div className="container">
          <h1 id="faq-banner-title" className="page-banner__title">
            Frequently Asked Questions
          </h1>
          <p className="page-banner__subtitle">
            Answers to common questions about our services, quotes and support.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="container container-narrow">
          <div className="section-title">
            <h2 id="faq-title" className="section-title__heading">
              Common Questions
            </h2>
            <p className="section-title__description">Select a question to read the answer.</p>
          </div>
          <FAQ />
        </div>
      </section>

      <section className="cta-band" aria-labelledby="faq-cta-title">
        <div className="container cta-band__inner">
          <div className="cta-band__content">
            <h2 id="faq-cta-title" className="cta-band__title">
              Still have questions?
            </h2>
            <p className="cta-band__text">
              Our team is ready to help. Call us, message us on WhatsApp or send a request through the Contact page.
            </p>
          </div>
          <div className="cta-band__actions">
            <Link href="/contact" className="btn-bl btn-bl--light btn-bl--lg">
              Contact Us
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-bl btn-bl--whatsapp btn-bl--lg"
            >
              <MessageCircle size={20} />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
