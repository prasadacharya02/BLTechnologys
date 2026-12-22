// next-app/app/page.js
import { Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import Hero from '../components/Hero';
import Services from '../components/Services';
import Clients from '../components/Clients';
import FAQ from '../components/FAQ';
import ResponsiveImage from '../components/ResponsiveImage';
import TestimonialsCarousel from './components/TestimonialsCarousel';
import ServiceLocations from '../components/ServiceLocations';

import {
  ABOUT_POINTS,
  COMPANY,
  FAQS,
  HOME_SERVICES,
  REFERENCE_IMAGES,
} from '../data/siteData';

import { pageMetadata, SITE_NAME } from '../lib/metadata';
import { siteUrl } from '../lib/site-config';

const homeTitle = 'BL Technologys | Services in Bangalore';
const homeDescription = COMPANY.description;

export const metadata = pageMetadata({
  title: homeTitle,
  description: homeDescription,
  path: '/',
  absoluteTitle: true,
});

function WebsiteStructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    description: homeDescription,
    url: siteUrl.toString(),
  };

  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

export default function HomePage() {
  return (
    <>
      <WebsiteStructuredData />

      {/* Hero Section */}
      <Hero />

      {/* About BL Technologys */}
      <section
        className="about-intro about-intro--home"
        aria-labelledby="home-about-title"
      >
        <div className="about-intro__visual">
          <ResponsiveImage
            className="about-intro__image"
            src={
              REFERENCE_IMAGES.aboutPhoto ||
              '/images/about-technology-green.jpg'
            }
            alt="Abstract green security technology illustration"
            width={1536}
            height={1024}
            sizes="(max-width: 767px) 100vw, 50vw"
          />
        </div>

        <div className="about-intro__content">
          <div className="about-intro__copy">
            <p className="about-badge">About Us</p>

            <h2 id="home-about-title" className="about-title">
              BL Technologys: Beyond Expectations, Built on Service
            </h2>

            <p className="lead-text">{COMPANY.description}</p>

            <p className="body-text">{COMPANY.descriptionDetail}</p>

            <ul className="checklist" aria-label="How we work">
              {ABOUT_POINTS.map((point) => (
                <li key={point.title}>
                  <span className="check-dot" aria-hidden="true">
                    <Check size={16} strokeWidth={3} />
                  </span>

                  <span>{point.title}</span>
                </li>
              ))}
            </ul>

            <div className="about-intro__actions">
              <Link
                href="/about"
                className="btn-bl btn-bl--outline btn-bl--lg"
              >
                Learn More About Us
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        className="section section--muted"
        aria-labelledby="services-overview-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">What we do</p>

            <h2
              id="services-overview-title"
              className="section-title__heading"
            >
              Our Services
            </h2>

            <p className="section-title__description">
              A selection of services listed by BL Technologys.
            </p>
          </div>

          <Services services={HOME_SERVICES} />

          <div className="section-cta">
            <Link
              href="/services"
              className="btn-bl btn-bl--outline btn-bl--lg"
            >
              View all services
            </Link>
          </div>
        </div>
      </section>

      {/* Service Locations */}
      <section
        className="section"
        aria-labelledby="home-locations-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Where we serve</p>
            <h2
              id="home-locations-title"
              className="section-title__heading"
            >
              Our Service Locations
            </h2>
            <p className="section-title__description">
              Contact BL Technologys to enquire about service availability
              in your location.
            </p>
          </div>

          <ServiceLocations />
        </div>
      </section>

      {/* FAQ Section */}
      <section
        className="section"
        aria-labelledby="home-faq-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Popular FAQs</p>

            <h2
              id="home-faq-title"
              className="section-title__heading"
            >
              Frequently Asked Questions
            </h2>

            <p className="section-title__description">
              Quick answers about our services, installation and support.
            </p>
          </div>

          <FAQ items={FAQS} />

          <div className="section-cta">
            <Link
              href="/faq"
              className="btn-bl btn-bl--outline btn-bl--lg"
            >
              View all questions
            </Link>
          </div>
        </div>
      </section>

      {/* Our Clients */}
      <section
        className="section section--muted"
        aria-labelledby="clients-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Our clients</p>

            <h2
              id="clients-title"
              className="section-title__heading"
            >
              Our Clients
            </h2>
          </div>

          <Clients />
        </div>
      </section>

      {/* Client Testimonials - Sliding Carousel */}
      <section
        className="section testimonials"
        aria-labelledby="testimonials-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Client feedback</p>

            <h2
              id="testimonials-title"
              className="section-title__heading"
            >
              Hear From Our Clients
            </h2>

            <p className="section-title__description">
              Discover what our clients say about working with
              BL Technologys.
            </p>
          </div>

          <TestimonialsCarousel />
        </div>
      </section>

      {/* Contact Call to Action */}
      <section
        className="cta-band"
        aria-labelledby="home-cta-title"
      >
        <div className="container cta-band__inner">
          <div className="cta-band__content">
            <h2
              id="home-cta-title"
              className="cta-band__title"
            >
              Let’s plan the right solution for your business
            </h2>

            <p className="cta-band__text">
              Tell us what you need. Our team will help you plan the right
              setup and prepare a quote.
            </p>
          </div>

          <div className="cta-band__actions">
            <Link
              href="/contact"
              className="btn-bl btn-bl--light btn-bl--lg"
            >
              Contact Us
            </Link>

            <Link
              href="/services"
              className="btn-bl btn-bl--outline-light btn-bl--lg"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
