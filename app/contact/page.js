import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import ContactForm from '../../components/ContactForm';
import { COMPANY, EMAIL_HREF, PHONE_HREF, PHONE_LINKS, whatsappLink } from '../../data/siteData';
import { resolveContactService } from '../../lib/contact-query';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'Contact Us',
  description:
    'Contact BL Technologys in Chandapura, Bangalore by phone, email or WhatsApp, or send an enquiry about a listed service.',
  path: '/contact',
});

const addressQuery = COMPANY.address.join(', ');
const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(addressQuery)}&z=15&output=embed`;
const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressQuery)}`;

export default async function ContactPage({ searchParams }) {
  const query = await searchParams;
  const initialService = resolveContactService(query);

  return (
    <>
      <section className="page-banner" aria-labelledby="contact-banner-title">
        <div className="container">
          <h1 id="contact-banner-title" className="page-banner__title">
            Contact Us
          </h1>
          <p className="page-banner__subtitle">
            Send an enquiry, ask a question or call us directly.
          </p>
        </div>
      </section>

      <section className="section section--muted" aria-labelledby="quote-title">
        <div className="container">
          <div className="row g-4 g-xl-5">
            <div className="col-lg-7">
              <ContactForm initialService={initialService} />
            </div>

            <div className="col-lg-5 contact-aside">
              <div className="form-card">
                <h2 className="card-title">Contact Details</h2>
                <ul className="contact-details-list">
                  <li>
                  <MapPin className="contact-details-icon" size={20} />
                    <div>
                      <strong>Service Locations</strong>
                      <p>Bangalore, Mangalore and Mysore</p>
                      <p>Contact us to confirm availability.</p>
                    </div>
                  </li>
                  <li>
                    <Phone className="contact-details-icon" size={20} />
                    <div>
                      <strong>Phone</strong>
                      <p>
                        {PHONE_LINKS.map(({ number, href }, index) => (
                          <span key={number}>
                            {index > 0 ? ', ' : ''}
                            <a href={href}>{number}</a>
                          </span>
                        ))}
                      </p>
                    </div>
                  </li>
                  <li>
                    <Mail className="contact-details-icon" size={20} />
                    <div>
                      <strong>Email</strong>
                      <p><a href={EMAIL_HREF}>{COMPANY.email}</a></p>
                    </div>
                  </li>
                  <li>
                    <Clock className="contact-details-icon" size={20} />
                    <div>
                      <strong>Working Hours</strong>
                      {COMPANY.workingHours.map((slot) => (
                        <p key={slot.label}>{slot.label}: {slot.time}</p>
                      ))}
                    </div>
                  </li>
                </ul>
                <div className="contact-actions mt-3">
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-bl btn-bl--whatsapp btn-bl--block mb-2"
                  >
                    <MessageCircle size={20} />
                    Chat on WhatsApp
                  </a>
                  <a href={PHONE_HREF} className="btn-bl btn-bl--outline btn-bl--block">
                    <Phone size={18} />
                    Call Now
                  </a>
                </div>
              </div>

              <div className="form-card map-card mt-4">
                <h2 className="card-title">Find Us</h2>
                <iframe
                  className="map-frame"
                  title="Google Maps search for BL Technologys' published office address"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <a href={mapLink} target="_blank" rel="noopener noreferrer" className="map-link">
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
