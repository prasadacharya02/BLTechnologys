// next-app/lib/mockStore.js

let servicesData = [
  {
    id: "srv-cctv",
    name: "AI & IP CCTV Surveillance Systems",
    slug: "cctv-surveillance",
    category: "Security & Surveillance",
    description: "High-definition IP cameras, night-vision PTZ units, NVR storage arrays, and real-time AI perimeter detection systems.",
    features: [
      "4K Ultra HD & ColorVu Night Vision",
      "AI Human & Vehicle Motion Detection",
      "Remote Live View on Mobile & Desktop",
      "Cloud Backup & Extended Local NVR Storage"
    ],
    pricing: "Custom quote based on site survey",
    status: "active"
  },
  {
    id: "srv-biometric",
    name: "Biometric & Time-Attendance Access Control",
    slug: "biometric-access-control",
    category: "Access & Identity",
    description: "Touchless facial recognition terminals, multi-spectral fingerprint scanners, and RFID turnstile integrations linked to payroll.",
    features: [
      "0.2s Ultra-fast Face Recognition",
      "Automated Shift & Overtime Payroll Sync",
      "Anti-passback & Multi-door Interlocking",
      "Cloud & On-premise Centralized Logging"
    ],
    pricing: "Starts at ₹8,500 per terminal",
    status: "active"
  },
  {
    id: "srv-projector",
    name: "Interactive Smart Projectors & AV Solutions",
    slug: "interactive-projectors",
    category: "Audio Visual & Smart Classrooms",
    description: "Ultra-short throw interactive laser projectors, motorized projection screens, and integrated auditorium sound systems.",
    features: [
      "Laser Light Source with 30,000 hrs life",
      "Multi-touch Interactive Pen & Finger Support",
      "Wireless Screen Sharing & HDMI Switching",
      "Acoustic Calibration & Digital Signal Processing"
    ],
    pricing: "Starts at ₹42,000 per setup",
    status: "active"
  },
  {
    id: "srv-networking",
    name: "Structured Cabling & Server Rack Integration",
    slug: "structured-cabling",
    category: "IT Infrastructure",
    description: "End-to-end Cat6/Cat6A structured cabling, fiber optic backbone splicing, patch panel dressing, and server rack management.",
    features: [
      "Fluke Certified Testing & Documentation",
      "Standard 42U / 24U Server Rack Dressing",
      "High-speed Core & PoE Distribution Switching",
      "Clean Cable Trays & Cable Management"
    ],
    pricing: "Custom estimation per node / floor",
    status: "active"
  },
  {
    id: "srv-amc",
    name: "Annual Maintenance Contracts (AMC & SLA)",
    slug: "annual-maintenance-contracts",
    category: "Support & Maintenance",
    description: "Comprehensive 24/7 SLA maintenance coverage for enterprise CCTV, biometrics, projectors, and network switching hardware.",
    features: [
      "Guaranteed 4-hour Emergency Breakdown Response",
      "Quarterly Preventive Maintenance & Deep Cleaning",
      "Standby Replacement Hardware Included",
      "Dedicated Escalation Desk & Support Portal"
    ],
    pricing: "Tailored customized annual plans",
    status: "active"
  }
];

let brandsData = [
  { id: "b1", name: "Hikvision", logo: "/brands/hikvision.png", category: "CCTV & Security" },
  { id: "b2", name: "CP PLUS", logo: "/brands/cpplus.png", category: "Surveillance" },
  { id: "b3", name: "Dahua Technology", logo: "/brands/dahua.png", category: "IP Surveillance" },
  { id: "b4", name: "eSSL Security", logo: "/brands/essl.png", category: "Biometrics & Access" },
  { id: "b5", name: "Matrix Comsec", logo: "/brands/matrix.png", category: "Telecom & Biometrics" },
  { id: "b6", name: "Epson", logo: "/brands/epson.png", category: "Interactive Projectors" },
  { id: "b7", name: "BenQ", logo: "/brands/benq.png", category: "Smart Displays" },
  { id: "b8", name: "D-Link / Cisco", logo: "/brands/dlink.png", category: "Enterprise Networking" }
];

let productsData = [
  {
    id: "p1",
    name: "Hikvision 4K AcuSense ColorVu Bullet Camera",
    category: "CCTV",
    sku: "DS-2CD2087G2-LU",
    price: 6850,
    inStock: true
  },
  {
    id: "p2",
    name: "eSSL SilkBio-101TC Face & Fingerprint Terminal",
    category: "Biometrics",
    sku: "ESSL-SILKBIO-101",
    price: 14200,
    inStock: true
  },
  {
    id: "p3",
    name: "Epson EB-735Fi Laser Interactive Display Projector",
    category: "Projectors",
    sku: "EPSON-EB735FI",
    price: 124000,
    inStock: true
  },
  {
    id: "p4",
    name: "D-Link 24-Port Gigabit Managed PoE+ Switch",
    category: "Networking",
    sku: "DGS-1210-28P",
    price: 21500,
    inStock: true
  }
];

let enquiriesData = [
  {
    id: "ENQ-2025-0101",
    name: "Manipal Academy of Higher Education",
    contactPerson: "Dr. Arvind Rao",
    email: "facilities.campus@manipal.edu",
    phone: "+91 98450 11223",
    service: "AI & IP CCTV Surveillance Systems",
    city: "Bangalore",
    message: "Seeking complete campus surveillance renewal with 64 AI IP cameras and central control room setup.",
    status: "new",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "ENQ-2025-0102",
    name: "Infosys BPM Technologies",
    contactPerson: "Shalini Menon",
    email: "shalini.menon@infosysbpm.com",
    phone: "+91 99801 33445",
    service: "Interactive Smart Projectors & AV Solutions",
    city: "Mysore",
    message: "Requirement for 8 interactive laser projection conference rooms with acoustic ceiling mic systems.",
    status: "in-progress",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  }
];

let partnersData = [
  {
    id: "PTR-2025-001",
    companyName: "Apex Infotech Solutions Pvt Ltd",
    contactPerson: "Kishore Bhat",
    email: "partner@bltech.in",
    phone: "+91 98860 45450",
    businessType: "Channel Partner / Reseller",
    tier: "Gold Partner",
    gstNumber: "29AABCA1234F1Z8",
    city: "Bangalore",
    state: "Karnataka",
    status: "verified",
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
  }
];

let employeeApplicationsData = [
  {
    id: "EMP-APP-2025-001",
    fullName: "Ramesh Kumar N",
    email: "ramesh.k@gmail.com",
    phone: "+91 98440 12345",
    role: "Senior CCTV & Network Field Engineer",
    experience: "5 Years",
    location: "Bangalore Central",
    panNumber: "ABCDE1234F",
    aadhaarNumber: "8472-9102-3341",
    status: "pending",
    submittedAt: new Date(Date.now() - 3600000 * 3).toISOString()
  }
];

let serviceRequestsData = [
  {
    id: "SR-20250501-101",
    ticketNumber: "BLT-TK-101",
    clientName: "Rajesh Hegde (Brigade Enterprises)",
    clientEmail: "client@bltech.in",
    clientPhone: "+91 98450 44556",
    category: "Service without Warranty",
    suggestedService: "Biometric Terminal Power Supply / Display Repair",
    priority: "high",
    address: "Brigade Towers, 4th Floor, MG Road, Bangalore",
    city: "Bangalore",
    latitude: "12.9745",
    longitude: "77.6080",
    mapsLink: "https://www.google.com/maps?q=12.9745,77.6080",
    description: "Main reception eSSL facial terminal display is flickering and not authenticating punches.",
    attachments: [],
    status: "pending",
    assignedTechnician: null,
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: "SR-20250501-102",
    ticketNumber: "BLT-TK-102",
    clientName: "Anita Deshmukh (Kalyani Tech Park)",
    clientEmail: "anita.d@kalyanigroup.com",
    clientPhone: "+91 99880 77665",
    category: "Service with Warranty",
    suggestedService: "In-Warranty Camera/DVR Diagnosis",
    priority: "urgent",
    address: "Tower B, Kalyani Tech Park, Whitefield, Bangalore",
    city: "Bangalore",
    latitude: "12.9866",
    longitude: "77.7371",
    mapsLink: "https://www.google.com/maps?q=12.9866,77.7371",
    description: "Camera 14 & 15 on Basement 2 video loss on Hikvision 32-ch NVR.",
    attachments: [],
    status: "assigned",
    assignedTechnician: "Suresh Patil",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

let techniciansData = [
  {
    id: "TECH-001",
    name: "Suresh Patil",
    email: "suresh.patil@bltech.in",
    phone: "+91 98451 90001",
    region: "Bangalore Central & East",
    activeTasks: 1,
    rating: 4.9
  },
  {
    id: "TECH-002",
    name: "Praveen Gowda",
    email: "praveen.gowda@bltech.in",
    phone: "+91 98451 90002",
    region: "Mysore Hub",
    activeTasks: 0,
    rating: 4.8
  }
];

// Individual function exports
export function getServices() { return [...servicesData]; }
export function getBrands() { return [...brandsData]; }
export function getProducts() { return [...productsData]; }
export function addService(service) {
  const newService = {
    id: `srv-${Date.now()}`,
    slug: service.name ? service.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") : `service-${Date.now()}`,
    status: "active",
    ...service
  };
  servicesData.unshift(newService);
  return newService;
}
export function updateService(id, updates) {
  const index = servicesData.findIndex((s) => s.id === id);
  if (index === -1) return null;
  servicesData[index] = { ...servicesData[index], ...updates };
  return servicesData[index];
}
export function deleteService(id) {
  const index = servicesData.findIndex((s) => s.id === id);
  if (index === -1) return false;
  servicesData.splice(index, 1);
  return true;
}

export function getEnquiries() { return [...enquiriesData]; }
export function addEnquiry(enquiry) {
  const newEnquiry = { id: `ENQ-${Date.now()}`, status: "new", createdAt: new Date().toISOString(), ...enquiry };
  enquiriesData.unshift(newEnquiry);
  return newEnquiry;
}

export function getPartners() { return [...partnersData]; }
export function addPartner(partner) {
  const newPartner = { id: `PTR-${Date.now()}`, status: "pending_review", createdAt: new Date().toISOString(), ...partner };
  partnersData.unshift(newPartner);
  return newPartner;
}

export function getEmployeeApplications() { return [...employeeApplicationsData]; }
export function addEmployeeApplication(application) {
  const newApp = { id: `EMP-APP-${Date.now()}`, status: "pending", submittedAt: new Date().toISOString(), ...application };
  employeeApplicationsData.unshift(newApp);
  return newApp;
}
export function updateEmployeeApplication(id, updates) {
  const index = employeeApplicationsData.findIndex((a) => a.id === id || a.trackingId === id);
  if (index === -1) return null;
  employeeApplicationsData[index] = { ...employeeApplicationsData[index], ...updates };
  return employeeApplicationsData[index];
}

export function getServiceRequests() { return [...serviceRequestsData]; }
export function addServiceRequest(request) {
  const newRequest = {
    id: `SR-${Date.now()}`,
    ticketNumber: `BLT-TK-${Math.floor(100 + Math.random() * 900)}`,
    status: "pending",
    assignedTechnician: null,
    createdAt: new Date().toISOString(),
    ...request
  };
  serviceRequestsData.unshift(newRequest);
  return newRequest;
}
export function updateServiceRequest(id, updates) {
  const index = serviceRequestsData.findIndex((r) => r.id === id || r.ticketNumber === id);
  if (index === -1) return null;
  serviceRequestsData[index] = { ...serviceRequestsData[index], ...updates };
  return serviceRequestsData[index];
}

export function getTechnicians() { return [...techniciansData]; }

// Unified mockStore object export
export const mockStore = {
  services: servicesData,
  brands: brandsData,
  products: productsData,
  enquiries: enquiriesData,
  partners: partnersData,
  employeeApplications: employeeApplicationsData,
  serviceRequests: serviceRequestsData,
  technicians: techniciansData,
  getServices,
  getBrands,
  getProducts,
  addService,
  updateService,
  deleteService,
  getEnquiries,
  addEnquiry,
  getPartners,
  addPartner,
  getEmployeeApplications,
  addEmployeeApplication,
  updateEmployeeApplication,
  getServiceRequests,
  addServiceRequest,
  updateServiceRequest,
  getTechnicians
};

export default mockStore;
