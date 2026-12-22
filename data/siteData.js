/* ==========================================================================
   BL Technologys - Central Website Data & Brand Catalog Configuration
   ========================================================================== */

export const COMPANY = {
  name: 'BL Technologys',
  tagline: 'WE BUILD BUSINESS TOGETHER',
  brandTagline: 'Built on Service',
  subTagline: "Your business, intelligently optimized. That's the power of BL Technologys.",
  description:
    'Established in 2022 by young engineers, BL Technologys provides comprehensive IT infrastructure, security surveillance, networking, access control, and hardware engineering solutions across Karnataka with dedicated after-sales support.',
  descriptionDetail:
    'We employ rigorous R&D to deliver world-class technology products and reliable maintenance at economical, business-friendly prices.',

  logo: '/images/logo.png',

  phoneNumbers: ['9164583640', '8660308159'],
  phoneDisplay: '+91 91645 83640 / +91 86603 08159',
  phoneTel: '9164583640',

  whatsappNumber: '9164583640',

  email: 'bltechnologysservice@gmail.com',

  address: [
    'No24, 1 Main Road, Terrecom Homes',
    'Lakshmi Sagara Road, Old Chandapura',
    'Attibele, Anekal Taluk, Bangalore – 560 099',
  ],

  workingHours: [
    { label: 'Monday – Saturday', time: '9:00 AM – 7:00 PM' },
    { label: 'Sunday', time: '10:00 AM – 3:00 PM' },
  ],
};

/* --------------------------------------------------------------------------
 * BRANCH LOCATIONS & VERIFIED GOOGLE MAPS LINKS
 * -------------------------------------------------------------------------- */

export const LOCATIONS = [
  {
    id: 'bangalore',
    city: 'Bangalore',
    badge: 'Head Office',
    address: [
      'No24, 1 Main Road, Terrecom Homes',
      'Lakshmi Sagara Road, Old Chandapura',
      'Attibele, Anekal Taluk, Bangalore – 560 099.',
    ],
    mapLink: 'https://maps.app.goo.gl/LhAdb6hoxkVipdE57?g_st=aw',
    embedUrl:
      'https://maps.google.com/maps?q=No24+Terrecom+Homes+Lakshmi+Sagara+Road+Old+Chandapura+Attibele+Bangalore+560099&z=14&output=embed',
  },
  {
    id: 'mysore',
    city: 'Mysore',
    badge: 'Branch Office',
    address: [
      'BL Technologys Service Center',
      'Mysore Division, Karnataka',
    ],
    mapLink: 'https://maps.app.goo.gl/9Xvet39U3Ap7hvGe6?g_st=aw',
    embedUrl:
      'https://maps.google.com/maps?q=Mysore+Karnataka+India&z=13&output=embed',
  },
  {
    id: 'mangalore',
    city: 'Mangalore',
    badge: 'Branch Office',
    address: [
      'BL Technologys Service Center',
      'Mangalore Division, Karnataka',
    ],
    mapLink: '',
    embedUrl:
      'https://maps.google.com/maps?q=Mangalore+Karnataka+India&z=13&output=embed',
  },
];

/* --------------------------------------------------------------------------
 * SOCIAL MEDIA LINKS
 * -------------------------------------------------------------------------- */

export const SOCIAL_LINKS = {
  youtube: 'https://youtube.com/@bltechnologys?si=0TlywMh3dgXbhg1y',
  instagram: 'https://www.instagram.com/bltechnologys?utm_source=qr&rpxt=MXhva2g5MjhwcTNrcA%3D%3D',
  x: 'https://x.com/BLTechnologs',
};

/* --------------------------------------------------------------------------
 * GENERAL REFERENCE IMAGES
 * -------------------------------------------------------------------------- */

export const REFERENCE_IMAGES = {
  logo: '/images/logo.png',
  heroBanner: '/images/hero-banner.jpg',
  aboutPhoto: '/images/about-technology-green.jpg',
  ogImage: '/images/og-image.jpg',
};

export const PHONE_HREF = `tel:${COMPANY.phoneTel}`;

export const PHONE_LINKS = COMPANY.phoneNumbers.map((number) => ({
  number,
  href: `tel:${number}`,
}));

export const EMAIL_HREF = `mailto:${COMPANY.email}`;

const DEFAULT_WHATSAPP_MESSAGE =
  'Hello BL Technologys, I would like to enquire about your IT & Security Solutions.';

export function whatsappLink(message = DEFAULT_WHATSAPP_MESSAGE) {
  return `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* --------------------------------------------------------------------------
 * NAVIGATION LINKS
 * -------------------------------------------------------------------------- */

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Products & Brands', to: '/products' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
  { label: 'Partner', to: '/partner' },
  { label: 'Account', to: '/account' },
];

/* --------------------------------------------------------------------------
 * 13 OFFICIAL SERVICES (From BL Technologys Business Card)
 * -------------------------------------------------------------------------- */

export const SERVICES = [
  {
    id: 'cctv-ip-camera',
    title: 'CCTV & IP Camera',
    shortTitle: 'CCTV & IP Camera',
    description:
      'High-definition IP cameras, 4K bullet/dome systems, NVRs, DVRs, remote smartphone live streaming, and night vision installation for corporate and residential security.',
    iconName: 'Camera',
    image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'CCTV & IP Camera Security Systems',
    popular: true,
  },
  {
    id: 'biometric-attendance',
    title: 'Biometric Fingerprints Attendance System',
    shortTitle: 'Biometric Attendance',
    description:
      'AI facial recognition, optical fingerprint scanners, RFID card check-in, payroll software integration, and cloud-synced multi-branch attendance systems.',
    iconName: 'Fingerprint',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Biometric Fingerprint & Face Attendance System',
    popular: true,
  },
  {
    id: 'access-control-card',
    title: 'Access Control Card',
    shortTitle: 'Access Control',
    description:
      'RFID smart card readers, electronic magnetic EM door locks, flap barriers, turnstiles, and automated restricted-area entry systems with audit trails.',
    iconName: 'BadgeCheck',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Access Control Card & EM Door Lock Systems',
    popular: false,
  },
  {
    id: 'networking-intercom',
    title: 'Networking & Intercom',
    shortTitle: 'Networking & Intercom',
    description:
      'Cat6 structured cabling, fiber optic splicing, managed gigabit switches, server rack installation, Wi-Fi 6 mesh, and multi-line EPABX / IP PBX intercom systems.',
    iconName: 'Network',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Networking Solutions & EPABX Intercom Systems',
    popular: true,
  },
  {
    id: 'computer-sales-services',
    title: 'Computer Sales & Services',
    shortTitle: 'Computer Sales & Services',
    description:
      'Brand new and certified refurbished commercial desktops, workstations, custom PC assemblies for graphic/CAD workflows, and complete computer hardware repairs.',
    iconName: 'Laptop',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Computer Sales and Hardware Engineering Services',
    popular: true,
  },
  {
    id: 'desktop',
    title: 'Desktop',
    shortTitle: 'Desktop Solutions',
    description:
      'Enterprise desktop procurement, RAM & NVMe SSD speed upgrades, power supply (SMPS) diagnostics, OS formatting, and hardware component replacement.',
    iconName: 'Monitor',
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Desktop Computers and Workstation Maintenance',
    popular: false,
  },
  {
    id: 'laptop-motherboards-printers',
    title: 'Laptop, Mother Boards, Printers',
    shortTitle: 'Laptops, Boards & Printers',
    description:
      'Micro-soldering motherboard repair, broken laptop screen/hinge/battery replacements, and laser/ink-tank printer head repairs and maintenance.',
    iconName: 'Cpu',
    image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Laptop Motherboard Repairs and Printer Servicing',
    popular: true,
  },
  {
    id: 'ups-inverter',
    title: 'UPS & Inverter',
    shortTitle: 'UPS & Inverter',
    description:
      'Online true sine-wave UPS systems for IT server racks, commercial inverters, tubular battery banks, and zero-switchover power backup solutions.',
    iconName: 'Layers',
    image: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Online UPS and Commercial Inverter Backup Systems',
    popular: false,
  },
  {
    id: 'toner-refilling',
    title: 'Toner Refilling',
    shortTitle: 'Toner Refilling',
    description:
      'High-yield laser cartridge toner powder refilling, drum replacement, wiper blade servicing, and chip resets for HP, Canon, Brother, and Ricoh printers.',
    iconName: 'Target',
    image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Laser Printer Toner Refilling and Drum Replacement',
    popular: false,
  },
  {
    id: 'security-systems',
    title: 'Security Systems',
    shortTitle: 'Security Systems',
    description:
      'Integrated security automation including perimeter burglar alarm beams, motion sensors, GSM alarm auto-dialers, and 24/7 facility monitoring systems.',
    iconName: 'ShieldCheck',
    image: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Complete Commercial & Home Security Systems',
    popular: false,
  },
  {
    id: 'school-bell-alarm',
    title: 'School Bell Alarm',
    shortTitle: 'School Bell Alarm',
    description:
      'Microcontroller-based automated electronic school bells, pre-recorded audio chime bells, examination period sirens, and programmable factory shift alarms.',
    iconName: 'BellRing',
    image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Automated Electronic School and Factory Bell Systems',
    popular: false,
  },
  {
    id: 'fire-alarm-system',
    title: 'Fire Alarm System',
    shortTitle: 'Fire Alarm System',
    description:
      'Addressable and conventional fire alarm control panels, optical smoke detectors, thermal heat sensors, manual call points (MCP), and emergency hooters.',
    iconName: 'Flame',
    image: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'Fire Alarm Panels and Smoke Detection Systems',
    popular: false,
  },
  {
    id: 'all-it-solutions',
    title: 'All IT Solutions & Troubleshooting',
    shortTitle: 'All IT Solutions',
    description:
      'On-site and remote IT troubleshooting, Windows/Linux server administration, firewall configuration, virus cleanup, and automated NAS data backup systems.',
    iconName: 'Wrench',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=600&q=80',
    imageAlt: 'All IT Solutions and On-Site Troubleshooting Support',
    popular: true,
  },
];

export const HOME_SERVICES = SERVICES;
export const SERVICE_CATALOG = SERVICES;

export const SERVICE_OPTIONS = SERVICES.map((service) => service.title);
export const CONTACT_SERVICE_OPTIONS = [...SERVICE_OPTIONS, 'Other Custom Requirement'];

/* --------------------------------------------------------------------------
 * BRANDS DATABASE BY SERVICE
 * -------------------------------------------------------------------------- */

export const BRANDS_BY_SERVICE = {
  'cctv-ip-camera': [
    {
      name: 'CP PLUS',
      badge: 'India Leader',
      description: 'Orange series IP cameras, Cosmic HD analog cameras, and 4K NVRs with CP PLUS Guard viewer.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/CP_PLUS_Logo.png/640px-CP_PLUS_Logo.png',
      origin: 'India / Global',
    },
    {
      name: 'Hikvision',
      badge: 'Global Pioneer',
      description: 'ColorVu full-time color IP cameras, AcuSense AI human/vehicle detection, and Turbo HD DVRs.',
      image: '/images/partners/hikvision.png',
      origin: 'Global',
    },
    {
      name: 'Dahua Technology',
      badge: 'Enterprise Security',
      description: 'WizSense AI perimeter protection, Full-Color Starlight cameras, and thermal surveillance.',
      image: '/images/partners/dahua.png',
      origin: 'Global',
    },
    {
      name: 'Bosch Security',
      badge: 'Premium German',
      description: 'Intelligent video analytics, high-grade industrial cameras for factories and infrastructure.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Bosch-Logo.svg/640px-Bosch-Logo.svg.png',
      origin: 'Germany',
    },
    {
      name: 'Honeywell',
      badge: 'Commercial Grade',
      description: 'Performance series IP cameras, cloud-connected NVRs for enterprise security compliance.',
      image: '/images/partners/honeywell.png',
      origin: 'USA',
    },
  ],

  'biometric-attendance': [
    {
      name: 'eSSL Security',
      badge: 'Market Leader',
      description: 'Identix, SilkBio, K30, and MB20 multi-biometric fingerprint and face recognition terminals.',
      image: '/images/partners/essl.png',
      origin: 'India',
    },
    {
      name: 'ZKTeco',
      badge: 'Global Pioneer',
      description: 'Visible Light facial recognition, palm vein scanners, and BioTime cloud attendance platform.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/ZKTeco_logo.svg/640px-ZKTeco_logo.svg.png',
      origin: 'Global',
    },
  ],

  'networking-intercom': [
    {
      name: 'Cisco',
      badge: 'Enterprise Networking',
      description: 'Layer 2/3 managed gigabit switches, business routers, and enterprise Wi-Fi controllers.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Cisco_logo_blue_2016.svg/640px-Cisco_logo_blue_2016.svg.png',
      origin: 'USA',
    },
    {
      name: 'D-Link',
      badge: 'Commercial Standard',
      description: 'Cat6 copper cables, 8/16/24-port PoE switches, patch panels, and unmanaged networking hubs.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/D-Link_wordmark.svg/640px-D-Link_wordmark.svg.png',
      origin: 'Taiwan',
    },
  ],

  'computer-sales-services': [
    {
      name: 'Dell Technologies',
      badge: 'Enterprise Benchmark',
      description: 'OptiPlex commercial desktops, Inspiron workstations, Precision CAD rigs, and genuine Dell parts.',
      image: '/images/partners/dell.png',
      origin: 'USA',
    },
    {
      name: 'HP',
      badge: 'Corporate Standard',
      description: 'ProDesk, EliteDesk commercial towers, HP Pavilion desktops, and HP display monitors.',
      image: '/images/partners/hp.png',
      origin: 'USA',
    },
    {
      name: 'Lenovo',
      badge: 'Engineered Reliability',
      description: 'ThinkCentre desktop towers, IdeaCentre all-in-one PCs, and high-performance workstations.',
      image: '/images/partners/lenovo.png',
      origin: 'Global',
    },
    {
      name: 'ASUS',
      badge: 'Performance',
      description: 'ExpertCenter office towers, TUF Gaming desktop builds, and ProArt design rigs.',
      image: '/images/partners/asus.png',
      origin: 'Taiwan',
    },
  ],

  'ups-inverter': [
    {
      name: 'APC by Schneider Electric',
      badge: 'IT Power',
      description: 'Smart-UPS Online double-conversion UPS for servers, networking, and critical equipment.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/APC_by_Schneider_Electric_logo.svg/640px-APC_by_Schneider_Electric_logo.svg.png',
      origin: 'Global',
    },
    {
      name: 'Luminous Power Technologies',
      badge: 'India Favorite',
      description: 'Cruze commercial sine wave inverters, high-capacity tall tubular batteries.',
      image: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ef/Luminous_Power_Technologies_logo.png/640px-Luminous_Power_Technologies_logo.png',
      origin: 'India',
    },
  ],

  'fire-alarm-system': [
    {
      name: 'System Sensor by Honeywell',
      badge: 'Global Precision',
      description: 'Multi-criteria photoelectric smoke sensors, high-decibel fire strobe hooters.',
      image: '/images/partners/system-sensor.png',
      origin: 'USA',
    },
  ],
};

/* --------------------------------------------------------------------------
 * UTILITY & ROUTING HELPERS
 * -------------------------------------------------------------------------- */

export function getServiceById(serviceId) {
  if (typeof serviceId !== 'string') return null;
  return SERVICES.find((service) => service.id === serviceId) || null;
}

export function getServiceByTitle(serviceTitle) {
  if (typeof serviceTitle !== 'string') return null;
  return SERVICES.find((service) => service.title.toLowerCase() === serviceTitle.toLowerCase()) || null;
}

export function getBrandsForService(serviceId) {
  return BRANDS_BY_SERVICE[serviceId] || [];
}

export function serviceRequestPath(serviceId) {
  const targetPath = `/contact?service=${encodeURIComponent(serviceId)}`;
  return `/account?tab=signin&redirect=${encodeURIComponent(targetPath)}`;
}

export function quoteLink(serviceTitle) {
  const service = getServiceByTitle(serviceTitle);
  return service ? serviceRequestPath(service.id) : '/contact';
}

/* --------------------------------------------------------------------------
 * WHY CHOOSE US
 * -------------------------------------------------------------------------- */

export const WHY_CHOOSE_US = [
  {
    title: 'Certified Technicians',
    text: 'Trained hardware and network engineers for installation, configuration, testing, and continuous maintenance.',
    iconName: 'UserCheck',
  },
  {
    title: 'Multi-Brand Expertise',
    text: 'Complete sales and service across all leading brands available in India at transparent and economical prices.',
    iconName: 'Layers',
  },
  {
    title: 'Direct After-Sales Support',
    text: 'We stand by every product sold and service delivered with swift on-site support and genuine components.',
    iconName: 'ClipboardCheck',
  },
  {
    title: 'Rapid Response Team',
    text: 'Direct contact via phone, WhatsApp, and emergency ticketing desk for businesses across Bangalore and Karnataka.',
    iconName: 'Headset',
  },
];

/* --------------------------------------------------------------------------
 * ABOUT PAGE DATA
 * -------------------------------------------------------------------------- */

export const ABOUT_HIGHLIGHTS = [
  'Complete IT and Electronic Security services under one roof',
  'Certified hardware engineering and CCTV network installations',
  'Prompt after-sales support with genuine spare parts',
  'Direct communication via Phone, WhatsApp, and Dedicated Client Desk',
];

export const ABOUT_POINTS = [
  {
    title: 'Structured Processes',
    text: 'Systematic workflow from initial requirement assessment to procurement, installation, rigorous testing, and handover.',
    iconName: 'ListChecks',
  },
  {
    title: 'Streamlined Workflow',
    text: 'Instant digital enquiry, clear quotation, scheduled on-site deployment, and lifetime after-sales assistance.',
    iconName: 'Workflow',
  },
  {
    title: 'Uncompromised Trust',
    text: 'Transparent pricing, OEM-quality parts, authentic brand equipment, and dedicated technical accountability.',
    iconName: 'BadgeCheck',
  },
  {
    title: 'Business-Optimized',
    text: 'Customized IT and security architecture designed to match your site layout and budget without overselling.',
    iconName: 'Scale',
  },
];

export const MISSION = {
  title: 'Our Mission',
  text: 'To deliver affordable, robust, and technologically advanced IT infrastructure and electronic security solutions to businesses, institutions, and homes across Karnataka, ensuring peak operational continuity and reliable security.',
  iconName: 'Target',
};

export const VISION = {
  title: 'Our Vision',
  text: 'To be Karnataka’s most dependable IT and security solutions provider by relentlessly innovating, mastering emerging hardware technologies, and keeping customer service at the absolute center of our business.',
  iconName: 'Eye',
};

/* --------------------------------------------------------------------------
 * FREQUENTLY ASKED QUESTIONS (FAQS)
 * -------------------------------------------------------------------------- */

export const FAQS = [
  {
    question: 'Which IT and security solutions does BL Technologys offer?',
    answer:
      'BL Technologys provides 13 core solutions: CCTV & IP Camera, Biometric Fingerprint Attendance, Access Control Cards, Networking & Intercom, Computer Sales & Services, Desktop Repairs, Laptop/Motherboard/Printer Servicing, UPS & Inverters, Laser Toner Refilling, Security Systems, Automated School Bells, Fire Alarm Systems, and All IT Troubleshooting.',
  },
  {
    question: 'How do I submit a service request or request a quote?',
    answer:
      'Click on any service card on our website. You will be prompted to log in or register via our OTP system, which instantly takes you to the Client Service Request desk with your chosen service pre-selected. You can also contact us directly by phone or WhatsApp.',
  },
  {
    question: 'Do you provide on-site technical support outside Bangalore?',
    answer:
      'Yes. Our head office is in Bangalore (Old Chandapura, Attibele) and we have dedicated branch operations in Mysore and Mangalore to handle deployments and service calls across Karnataka.',
  },
  {
    question: 'What brands do you support and install?',
    answer:
      'We service and install all major brands available in India including CP PLUS, Hikvision, Dahua, eSSL, ZKTeco, Cisco, D-Link, TP-Link, Dell, HP, Lenovo, ASUS, Canon, Epson, APC Schneider, Luminous, Microtek, Godrej, and Ravel.',
  },
  {
    question: 'Do you take responsibility for after-sales service?',
    answer:
      'Yes! BL Technologys was founded on the motto "Built on Service". We take complete responsibility for after-sales support, on-site diagnostics, component replacements, and troubleshooting for all products and setups we deliver.',
  },
  {
    question: 'How fast can a technician visit our site in Bangalore or Mysore?',
    answer:
      'For standard service requests, our certified technicians are dispatched within 24 to 48 hours. Urgent network outages or critical security camera failures receive prioritized same-day dispatch.',
  },
];

/* --------------------------------------------------------------------------
 * CLIENT LOGOS
 * -------------------------------------------------------------------------- */

export const CLIENTS = [
  {
    id: 'vro-hospitality',
    name: 'VRO Hospitality',
    logo: '/images/clients/vro-hospitality.png',
  },
  {
    id: 'ultrafilter-international',
    name: 'Ultrafilter International',
    logo: '/images/clients/ultrafilter-international.png',
  },
  {
    id: 'lal',
    name: 'LAL',
    logo: '/images/clients/lal.png',
  },
  {
    id: 'paradise-residential-school',
    name: 'The Paradise Residential School',
    logo: '/images/clients/paradise-residential-school.png',
  },
  {
    id: 'garg-traders',
    name: 'Garg Traders',
    logo: '/images/clients/garg-traders.png',
  },
  {
    id: 'jubilant-foodworks',
    name: 'Jubilant FoodWorks',
    logo: '/images/clients/jubilant-foodworks.png',
  },
  {
    id: 'erm-group',
    name: 'ERM Group',
    logo: '/images/clients/erm-group.png',
  },
  {
    id: 'techno-pack',
    name: 'Techno Pack',
    logo: '/images/clients/techno-pack.png',
  },
  {
    id: 'gi-passion-to-perform',
    name: 'Gi Passion to Perform',
    logo: '/images/clients/gi-passion-to-perform.png',
  },
  {
    id: 'vnr-precisions',
    name: 'VNR Precisions',
    logo: '/images/clients/vnr-precisions.png',
  },
  {
    id: 'mbm-green-woods',
    name: 'MBM Green Woods',
    logo: '/images/clients/mbm-green-woods.png',
  },
  {
    id: 'auk-computing',
    name: 'AUK Computing',
    logo: '/images/clients/auk-computing.png',
  },
];

/* --------------------------------------------------------------------------
 * TECHNOLOGY & BRAND PARTNERS (With Live High-Res Image URLs)
 * -------------------------------------------------------------------------- */

export const PARTNERS = [
  {
    id: 'cpplus',
    name: 'CP PLUS',
    category: 'CCTV & Surveillance',
    logo: '/images/partners/cpplus.png',
  },
  {
    id: 'hikvision',
    name: 'Hikvision',
    category: 'CCTV & Surveillance',
    logo: '/images/partners/hikvision.png',
  },
  {
    id: 'dahua',
    name: 'Dahua',
    category: 'Video Surveillance',
    logo: '/images/partners/dahua.png',
  },
  {
    id: 'essl',
    name: 'eSSL',
    category: 'Biometric & Access Control',
    logo: '/images/partners/essl.png',
  },
  {
    id: 'dell',
    name: 'Dell',
    category: 'Computing & Servers',
    logo: '/images/partners/dell.png',
  },
  {
    id: 'hp',
    name: 'HP',
    category: 'Desktops, Laptops & Printers',
    logo: '/images/partners/hp.png',
  },
  {
    id: 'lenovo',
    name: 'Lenovo',
    category: 'Commercial Computing',
    logo: '/images/partners/lenovo.png',
  },
  {
    id: 'asus',
    name: 'ASUS',
    category: 'Computing Hardware',
    logo: '/images/partners/asus.png',
  },
  {
    id: 'bosch',
    name: 'Bosch',
    category: 'Security & Automation',
    logo: '/images/partners/bosch.png',
  },
  {
    id: 'honeywell',
    name: 'Honeywell',
    category: 'Security & Fire Alarm',
    logo: '/images/partners/honeywell.png',
  },
  {
    id: 'system-sensor',
    name: 'System Sensor',
    category: 'Fire Detection Systems',
    logo: '/images/partners/system-sensor.png',
  },
];

/* --------------------------------------------------------------------------
 * TESTIMONIALS
 * -------------------------------------------------------------------------- */

export const TESTIMONIALS = [
  {
    id: 1,
    quote:
      'BL Technologys provided the perfect solution to a long-standing IT networking challenge we faced. Their prompt on-site diagnostics and high-quality hardware upgrades have kept our operations running without a glitch.',
    name: 'Sharath Kumar',
    role: 'Operations Head',
    company: 'Bangalore Logistics Hub',
    avatar: '',
  },
  {
    id: 2,
    quote:
      'BL Technologys installed our complete office biometric attendance and 16-channel IP CCTV system. The installation was neat, fast, and the mobile live-feed works seamlessly. Truly built on dependable service!',
    name: 'Pavan',
    role: 'Director',
    company: 'Commercial Facility',
    avatar: '',
  },
  {
    id: 3,
    quote:
      'Their quick response for laptop repairs, printer maintenance, and toner refilling has saved us hours of downtime. The team is polite, technically capable, and always dependable.',
    name: 'Vidya',
    role: 'Administration Lead',
    company: 'Tech Park Offices',
    avatar: '',
  },
];

export const TESTIMONIAL = TESTIMONIALS[0];
