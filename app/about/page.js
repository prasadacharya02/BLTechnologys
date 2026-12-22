// next-app/app/about/page.js
import Link from 'next/link';
import {
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Zap,
  Award,
  Users,
  Compass,
  Target,
  CheckCircle2,
  Server,
  Eye,
  Cpu,
  Building2,
  Radio,
  ListChecks,
  Workflow,
  BadgeCheck,
  Scale
} from 'lucide-react';
import Clients from '../../components/Clients';
import ResponsiveImage from '../../components/ResponsiveImage';
import {
  ABOUT_POINTS,
  COMPANY,
  EMAIL_HREF,
  MISSION,
  PHONE_LINKS,
  REFERENCE_IMAGES,
  VISION,
  whatsappLink,
} from '../../data/siteData';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  title: 'About Us | BL Technologys - Security, Biometrics & IT Infrastructure',
  description: COMPANY.description,
  path: '/about',
});

// Icon Registry Map
const ICON_MAP = {
  ListChecks,
  Workflow,
  BadgeCheck,
  Scale,
  Target,
  Eye,
  Compass,
  Check,
  ShieldCheck,
  Zap,
  Award,
  Users,
  Server,
  Cpu,
  Radio,
  Building2,
  CheckCircle2,
};

function resolveIcon(iconOrName, fallback = Check) {
  if (typeof iconOrName === 'function' || (typeof iconOrName === 'object' && iconOrName !== null)) {
    return iconOrName;
  }
  if (typeof iconOrName === 'string' && ICON_MAP[iconOrName]) {
    return ICON_MAP[iconOrName];
  }
  return fallback;
}

const MissionIcon = resolveIcon(MISSION?.icon || MISSION?.iconName, Target);
const VisionIcon = resolveIcon(VISION?.icon || VISION?.iconName, Compass);

// Extended Mission Pillars
const MISSION_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Precision & Reliability',
    text: 'Delivering end-to-end security, biometric, and audiovisual infrastructure engineered to operate flawlessly under demanding 24/7 commercial conditions.',
  },
  {
    icon: Zap,
    title: 'Rapid Response Service',
    text: 'Setting the regional benchmark for after-sales support with same-day on-site troubleshooting, direct hardware replacements, and dedicated technical engineers.',
  },
  {
    icon: Award,
    title: 'Enterprise-Grade Quality',
    text: 'Sourcing only OEM-certified hardware and building customized solutions that adhere strictly to industry safety and networking standards.',
  },
  {
    icon: Users,
    title: 'Client-Centric Partnerships',
    text: 'Treating every client engagement as a lasting strategic collaboration, scaling our systems as your enterprise footprint grows across South India.',
  },
];

// Extended Vision Goals
const VISION_GOALS = [
  'Pioneer intelligent AI-driven surveillance and automated biometric access ecosystems across South India.',
  'Empower 5,000+ commercial, educational, and industrial establishments with unified IT & security infrastructure by 2030.',
  'Bridge the gap between physical security hardware and digital workflows through bespoke engineering.',
  'Maintain a 99.8% customer satisfaction index through transparent service warranties and proactive lifecycle management.',
];

// Core Technology Pillars
const CORE_PILLARS = [
  {
    icon: Eye,
    title: 'AI Video Surveillance',
    description: 'High-definition 4K ColorVu IP cameras, thermal imaging, license plate recognition (ANPR), and centralized NVR/VMS control rooms.',
  },
  {
    icon: Cpu,
    title: 'Biometric Access Control',
    description: 'Touchless facial recognition, optical fingerprint terminals, RFID turnstiles, and automated attendance & payroll integrations.',
  },
  {
    icon: Radio,
    title: 'Intercom & EPABX Systems',
    description: 'Multi-line hybrid EPABX, IP PBX telephone systems, digital intercoms, and public address sound engineering.',
  },
  {
    icon: Server,
    title: 'Structured Network Cabling',
    description: 'Cat6/Cat6A certified network cabling, fiber optic backbone splicing, server rack management, and managed PoE switching.',
  },
];

// Regional Footprint
const REGIONAL_HUBS = [
  {
    city: 'Bangalore Central (HQ)',
    coverage: 'Electronic City, Whitefield, Peenya, Attibele, Anekal & Chandapura',
    detail: 'Central hardware staging warehouse, chip-level diagnostics laboratory, and chief engineering dispatch desk.',
  },
  {
    city: 'Mysore Hub',
    coverage: 'Hebbal Industrial Estate, Hunsur Road, Saraswathipuram & Nanjangud',
    detail: 'Specialized support unit for universities, manufacturing plants, heritage institutions, and commercial facilities.',
  },
  {
    city: 'Mangalore Coastal Hub',
    coverage: 'Baikampady, Hampankatta, Surathkal, Udupi & Manipal',
    detail: 'Surveillance setups, logistics facility monitoring, and multi-branch commercial institution installations.',
  },
];

function FeatureCard({ icon, iconName, title, children }) {
  const IconComponent = resolveIcon(icon || iconName, Check);
  return (
    <article className="feature-card h-100">
      <span className="icon-badge" aria-hidden="true">
        <IconComponent size={24} strokeWidth={1.8} />
      </span>
      <h3 className="feature-card__title">{title}</h3>
      <p className="feature-card__text">{children}</p>
    </article>
  );
}

export default function AboutPage() {
  return (
    <>
      {/* About Introduction */}
      <section className="about-intro" aria-labelledby="about-title">
        <div className="about-intro__visual">
          <ResponsiveImage
            className="about-intro__image"
            src={REFERENCE_IMAGES.aboutPhoto || '/images/about-technology-green.jpg'}
            alt="BL Technologys enterprise security and networking solutions"
            width={1536}
            height={1024}
            sizes="(max-width: 767px) 100vw, 50vw"
            preload
          />
        </div>

        <div className="about-intro__content">
          <div className="about-intro__copy">
            <p className="about-badge">About Us</p>

            <h1 id="about-title" className="about-title">
              BL Technologys: Beyond Expectations, Built on Service
            </h1>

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
          </div>
        </div>
      </section>

      {/* Core Infrastructure Pillars */}
      <section className="section py-5 bg-white" aria-labelledby="core-pillars-title">
        <div className="container">
          <div className="section-title text-center mb-5">
            <p className="eyebrow text-uppercase fw-bold text-success mb-1" style={{ letterSpacing: '1px' }}>
              What Defines Us
            </p>
            <h2 id="core-pillars-title" className="section-title__heading fw-bold">
              Engineering Expertise &amp; Core Pillars
            </h2>
            <p className="section-title__description mx-auto" style={{ maxWidth: '720px' }}>
              We design, deploy, and maintain integrated physical security and IT ecosystems that safeguard corporate assets and accelerate institutional operations.
            </p>
          </div>

          <div className="row g-4">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="col-md-6 col-lg-3">
                  <div className="card h-100 border rounded-4 p-4 shadow-sm hover-shadow transition">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-3 mb-3"
                      style={{ width: '52px', height: '52px', backgroundColor: '#ecfdf5', color: '#0d5c3b' }}
                    >
                      <Icon size={26} />
                    </div>
                    <h3 className="h6 fw-bold text-dark mb-2">{pillar.title}</h3>
                    <p className="text-muted small mb-0">{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section
        className="section section--muted"
        aria-labelledby="how-we-work-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Key points</p>

            <h2 id="how-we-work-title" className="section-title__heading">
              How We Work
            </h2>

            <p className="section-title__description">
              The processes, workflow and principles behind every project,
              from the first enquiry to after-sales support.
            </p>
          </div>

          <div className="row g-4">
            {ABOUT_POINTS.map((point) => (
              <div key={point.title} className="col-sm-6 col-lg-3">
                <FeatureCard icon={point.icon} iconName={point.iconName} title={point.title}>
                  {point.text}
                </FeatureCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Extended Mission and Vision */}
      <section
        className="section section--dark"
        aria-labelledby="mission-vision-title"
      >
        <div className="container">
          <div className="section-heading text-center mb-5">
            <p className="eyebrow">Purpose &amp; Ambition</p>

            <h2 id="mission-vision-title" className="section-heading__title">
              Mission &amp; Vision
            </h2>
            <p className="text-light-emphasis max-w-2xl mx-auto mt-2" style={{ maxWidth: '680px', margin: '0 auto' }}>
              The core principles driving our technical engineering, field operations, and long-term commitment to our enterprise clients.
            </p>
          </div>

          <div className="row g-4 mb-5">
            {/* Mission Statement Card */}
            <div className="col-lg-6">
              <article className="mission-card h-100 p-4 p-md-5 rounded-4 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span
                      className="icon-badge icon-badge--inverse"
                      aria-hidden="true"
                    >
                      <MissionIcon size={26} strokeWidth={1.8} />
                    </span>
                    <h3 className="mb-0 text-white fw-bold">{MISSION?.title || 'Our Mission'}</h3>
                  </div>

                  <p className="text-light opacity-90 fs-6 lh-lg mb-4">
                    {MISSION?.text || 'To deliver reliable, high-performance technology solutions backed by unmatched after-sales service and genuine technical expertise.'}
                  </p>

                  <div className="pt-3 border-top border-secondary-subtle">
                    <h4 className="h6 text-uppercase tracking-wider fw-bold mb-3" style={{ color: '#4ade80', fontSize: '0.82rem', letterSpacing: '0.08em' }}>
                      Core Mission Pillars
                    </h4>
                    <div className="d-flex flex-column gap-3">
                      {MISSION_PILLARS.map((pillar) => {
                        const PillarIcon = pillar.icon;
                        return (
                          <div key={pillar.title} className="d-flex align-items-start gap-2">
                            <PillarIcon size={18} className="mt-1 flex-shrink-0" style={{ color: '#22c55e' }} />
                            <div>
                              <strong className="text-white d-block small">{pillar.title}</strong>
                              <span className="text-light opacity-75 small">{pillar.text}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            </div>

            {/* Vision Statement Card */}
            <div className="col-lg-6">
              <article className="mission-card h-100 p-4 p-md-5 rounded-4 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span
                      className="icon-badge icon-badge--inverse"
                      aria-hidden="true"
                    >
                      <VisionIcon size={26} strokeWidth={1.8} />
                    </span>
                    <h3 className="mb-0 text-white fw-bold">{VISION?.title || 'Our Vision'}</h3>
                  </div>

                  <p className="text-light opacity-90 fs-6 lh-lg mb-4">
                    {VISION?.text || 'To be the most trusted technology infrastructure and digital solutions partner for enterprises, institutions, and growing businesses across Karnataka and beyond.'}
                  </p>

                  <div className="pt-3 border-top border-secondary-subtle">
                    <h4 className="h6 text-uppercase tracking-wider fw-bold mb-3" style={{ color: '#4ade80', fontSize: '0.82rem', letterSpacing: '0.08em' }}>
                      Strategic Vision 2030
                    </h4>
                    <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                      {VISION_GOALS.map((goal, idx) => (
                        <li key={idx} className="d-flex align-items-start gap-2">
                          <CheckCircle2 size={18} className="mt-1 flex-shrink-0" style={{ color: '#22c55e' }} />
                          <span className="text-light opacity-75 small lh-base">{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Operational Footprint */}
      <section className="section py-5 bg-light" aria-labelledby="regional-presence-title">
        <div className="container">
          <div className="section-title text-center mb-5">
            <p className="eyebrow text-uppercase fw-bold text-success mb-1" style={{ letterSpacing: '1px' }}>
              Service Network
            </p>
            <h2 id="regional-presence-title" className="section-title__heading fw-bold">
              Regional Footprint Across Karnataka
            </h2>
            <p className="section-title__description mx-auto" style={{ maxWidth: '680px' }}>
              With fully equipped regional service nodes, our field engineers provide rapid deployment and guaranteed 4-hour breakdown response times across South India.
            </p>
          </div>

          <div className="row g-4">
            {REGIONAL_HUBS.map((hub) => (
              <div key={hub.city} className="col-md-4">
                <div className="card h-100 border-0 shadow-sm p-4 rounded-4 bg-white d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <Building2 size={20} className="text-success" />
                      <h3 className="h6 fw-bold text-dark mb-0">{hub.city}</h3>
                    </div>
                    <p className="small text-success fw-semibold mb-3">{hub.coverage}</p>
                    <p className="small text-muted mb-0">{hub.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients and Partners */}
      <section className="section" aria-labelledby="about-clients-title">
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Our network</p>

            <h2 id="about-clients-title" className="section-title__heading">
              Our Clients &amp; Partners
            </h2>
          </div>

          <Clients />
        </div>
      </section>

      {/* Contact Details */}
      <section
        className="section section--muted"
        aria-labelledby="contact-details-title"
      >
        <div className="container">
          <div className="section-title">
            <p className="eyebrow">Get in touch</p>

            <h2 id="contact-details-title" className="section-title__heading">
              Contact Details
            </h2>

            <p className="section-title__description">
              Call, message or visit us. You can also send a request through
              the Contact page.
            </p>
          </div>

          <div className="row g-4 contact-details-row mb-4">
            {/* Office Address */}
            <div className="col-md-4">
              <div className="contact-detail-card h-100 p-4 bg-white rounded-3 shadow-sm text-center">
                <MapPin className="text-bl-primary mb-2" size={28} />

                <h3 className="h6 fw-bold">Office Address</h3>

                <address className="mb-0 text-muted small">
                  {COMPANY.address.map((line) => (
                    <span key={line} className="d-block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </div>

            {/* Phone Number */}
            <div className="col-md-4">
              <div className="contact-detail-card h-100 p-4 bg-white rounded-3 shadow-sm text-center">
                <Phone className="text-bl-primary mb-2" size={28} />

                <h3 className="h6 fw-bold">Phone Number</h3>

                <p className="mb-0 small">
                  {PHONE_LINKS.map(({ number, href }, index) => (
                    <span key={number}>
                      {index > 0 ? ', ' : ''}
                      <a href={href} className="text-dark fw-semibold">
                        {number}
                      </a>
                    </span>
                  ))}
                </p>

                <small className="text-muted">Mon–Sat: 9am–7pm</small>
              </div>
            </div>

            {/* Email */}
            <div className="col-md-4">
              <div className="contact-detail-card h-100 p-4 bg-white rounded-3 shadow-sm text-center">
                <Mail className="text-bl-primary mb-2" size={28} />

                <h3 className="h6 fw-bold">Email Enquiry</h3>

                <p className="mb-0 small">
                  <a href={EMAIL_HREF} className="text-dark fw-semibold">
                    {COMPANY.email}
                  </a>
                </p>

                <small className="text-muted">Online 24/7</small>
              </div>
            </div>
          </div>

          {/* Contact Buttons */}
          <div className="button-row button-row--center d-flex justify-content-center gap-3 flex-wrap">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-bl btn-bl--whatsapp btn-bl--lg"
            >
              <MessageCircle size={20} />
              WhatsApp Us
            </a>

            <Link href="/contact" className="btn-bl btn-bl--outline btn-bl--lg">
              Send an Enquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
