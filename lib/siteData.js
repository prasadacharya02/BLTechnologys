import {
  BadgeCheck,
  BellRing,
  Camera,
  ClipboardCheck,
  Cpu,
  Eye,
  Fingerprint,
  Flame,
  Globe,
  HardDrive,
  Headset,
  Laptop,
  Layers,
  ListChecks,
  Monitor,
  Navigation,
  Network,
  PhoneCall,
  Projector,
  Scale,
  ShieldCheck,
  Target,
  UserCheck,
  Workflow,
  Wrench,
} from 'lucide-react';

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

export const SOCIAL_LINKS = {
  youtube: 'https://youtube.com/@bltechnologys?si=0TlywMh3dgXbhg1y',
  instagram: 'https://www.instagram.com/bltechnologys?utm_source=qr&rpxt=MXhva2g5MjhwcTNrcA%3D%3D',
  x: 'https://x.com/BLTechnologs',
};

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

export function whatsappLink(message = 'Hello BL Technologys, I would like to enquire about your IT & Security Solutions.') {
  return `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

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

export const SERVICES = [
  {
    id: 'cctv-ip-camera',
    title: 'CCTV & IP Camera',
    shortTitle: 'CCTV & IP Camera',
    description:
      'High-definition IP cameras, 4K bullet/dome systems, NVRs, DVRs, remote smartphone live streaming, and night vision installation for corporate and residential security.',
    icon: Camera,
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
    icon: Fingerprint,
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
    icon: BadgeCheck,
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
    icon: Network,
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
    icon: Laptop,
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
    icon: Monitor,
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
    icon: Cpu,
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
    icon: Layers,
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
    icon: Target,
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
    icon: ShieldCheck,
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
    icon: BellRing,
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
    icon: Flame,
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
    icon: Wrench,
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

export function getServiceById(serviceId) {
  if (typeof serviceId !== 'string') return null;
  return SERVICES.find((service) => service.id === serviceId) || null;
}

export function getServiceByTitle(serviceTitle) {
  if (typeof serviceTitle !== 'string') return null;
  return SERVICES.find((service) => service.title.toLowerCase() === serviceTitle.toLowerCase()) || null;
}

export function serviceRequestPath(serviceId) {
  const targetPath = `/contact?service=${encodeURIComponent(serviceId)}`;
  return `/account?tab=signin&redirect=${encodeURIComponent(targetPath)}`;
}

export function quoteLink(serviceTitle) {
  const service = getServiceByTitle(serviceTitle);
  return service ? serviceRequestPath(service.id) : '/contact';
}
