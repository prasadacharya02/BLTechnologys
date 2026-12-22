import { NextResponse } from 'next/server';

// Global shared store for dynamic services, brands, categories, and products
if (!global.bltechCatalogStore) {
  global.bltechCatalogStore = {
    categories: [
      {
        id: 'cat-1',
        name: 'CCTV & Surveillance',
        slug: 'cctv',
        description: 'AI IP cameras, 4K NVRs, and thermal optical sensors',
        image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'cat-2',
        name: 'Solar Energy & Inverters',
        slug: 'solar',
        description: 'Monocrystalline panels, hybrid on-grid/off-grid inverters & lithium storage',
        image: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'cat-3',
        name: 'Access Control & Biometrics',
        slug: 'access-control',
        description: 'Facial recognition, RFID turnstiles, and electromagnetic strike locks',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'cat-4',
        name: 'Fire Safety & Alarms',
        slug: 'fire-safety',
        description: 'Addressable smoke detectors, MCPs, and automated suppression systems',
        image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=600&q=80'
      }
    ],
    brands: [
      {
        id: 'br-1',
        name: 'Hikvision',
        category: 'CCTV & Surveillance',
        logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
        tier: 'Authorized OEM Partner'
      },
      {
        id: 'br-2',
        name: 'Dahua Technology',
        category: 'CCTV & Surveillance',
        logo: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=200&q=80',
        tier: 'Tier-1 System Integrator'
      },
      {
        id: 'br-3',
        name: 'Luminous Solar',
        category: 'Solar Power Systems',
        logo: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=200&q=80',
        tier: 'Certified Solar Distributor'
      },
      {
        id: 'br-4',
        name: 'ZKTeco',
        category: 'Access Control & Biometrics',
        logo: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=200&q=80',
        tier: 'Strategic Security Partner'
      },
      {
        id: 'br-5',
        name: 'Honeywell',
        category: 'Fire Safety & Automation',
        logo: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=200&q=80',
        tier: 'Enterprise Automation Partner'
      }
    ],
    services: [
      {
        id: 'srv-1',
        title: 'CCTV Setup & AI Video Analytics',
        category: 'New Enquiry',
        suggestedTypes: ['8-Channel 4K NVR Installation', 'Perimeter AI Tripwire Setup', 'PTZ Optical Zoom Camera Wiring'],
        basePrice: 'Starting ₹3,499',
        warrantyPeriod: '1 Year On-Site Warranty',
        iconUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
        active: true
      },
      {
        id: 'srv-2',
        title: 'Rooftop Solar PV Engineering',
        category: 'Service with Warranty',
        suggestedTypes: ['3kW / 5kW On-Grid Net Metering', 'Lithium Battery Storage Retrofit', 'Solar Inverter Annual Health Check'],
        basePrice: 'Custom Site Quote',
        warrantyPeriod: '5 Years Inverter / 25 Years Panel',
        iconUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=600&q=80',
        active: true
      },
      {
        id: 'srv-3',
        title: 'Biometric Attendance & Turnstile Sync',
        category: 'Service without Warranty',
        suggestedTypes: ['Cloud Payroll Multi-branch Sync', 'Facial Recognition Sensor Calibration', 'Electromagnetic Lock Breakdown Repair'],
        basePrice: '₹999 Inspection Fee',
        warrantyPeriod: '90-Day Post Service Assurance',
        iconUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
        active: true
      }
    ],
    products: [
      {
        id: 'prd-1',
        title: 'Hikvision 4K AcuSense ColorVu Bullet IP Camera',
        category: 'CCTV & Surveillance',
        brand: 'Hikvision',
        model: 'DS-2CD2087G2-LU',
        price: '₹7,850',
        image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
        specs: ['8 MP 4K Resolution', '24/7 Full Color Imaging', 'Human & Vehicle Target Classification', 'IP67 Weatherproof'],
        inStock: true
      },
      {
        id: 'prd-2',
        title: 'Luminous 5kVA 48V MPPT Hybrid Solar Inverter',
        category: 'Solar Energy & Inverters',
        brand: 'Luminous Solar',
        model: 'Solarverter PRO 5000',
        price: '₹54,200',
        image: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=600&q=80',
        specs: ['Pure Sine Wave Output', 'High-Efficiency Dual MPPT', 'Smart Mobile App WiFi Monitoring', 'Supports Li-FePO4 Batteries'],
        inStock: true
      },
      {
        id: 'prd-3',
        title: 'ZKTeco SpeedFace Touchless AI Access Terminal',
        category: 'Access Control & Biometrics',
        brand: 'ZKTeco',
        model: 'SpeedFace-V5L[TI]',
        price: '₹22,400',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
        specs: ['0.2s Ultra-Fast Face Recognition', 'Anti-Spoofing Algorithm', 'Thermal Temperature Sensing', 'RFID Card + PIN Backup'],
        inStock: true
      }
    ]
  };
}

// GET entire catalog or specific collection
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const collection = searchParams.get('collection');

    if (collection && global.bltechCatalogStore[collection]) {
      return NextResponse.json(
        { success: true, collection, data: global.bltechCatalogStore[collection] },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { success: true, data: global.bltechCatalogStore },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve catalog data.' },
      { status: 500 }
    );
  }
}

// POST: Add new item to a collection
export async function POST(request) {
  try {
    const body = await request.json();
    const { collection, item } = body;

    if (!collection || !item || !global.bltechCatalogStore[collection]) {
      return NextResponse.json(
        { success: false, message: 'Invalid collection or payload provided.' },
        { status: 400 }
      );
    }

    const newItem = {
      ...item,
      id: item.id || `${collection.slice(0, 3)}-${Date.now()}`
    };

    global.bltechCatalogStore[collection].unshift(newItem);

    return NextResponse.json(
      {
        success: true,
        message: `New item added to ${collection} successfully.`,
        item: newItem,
        total: global.bltechCatalogStore[collection].length
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to create catalog entry.' },
      { status: 500 }
    );
  }
}

// PUT: Update existing item
export async function PUT(request) {
  try {
    const body = await request.json();
    const { collection, item } = body;

    if (!collection || !item?.id || !global.bltechCatalogStore[collection]) {
      return NextResponse.json(
        { success: false, message: 'Invalid collection or item ID.' },
        { status: 400 }
      );
    }

    const index = global.bltechCatalogStore[collection].findIndex((it) => it.id === item.id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: `Item with ID ${item.id} not found.` },
        { status: 404 }
      );
    }

    global.bltechCatalogStore[collection][index] = {
      ...global.bltechCatalogStore[collection][index],
      ...item
    };

    return NextResponse.json(
      {
        success: true,
        message: `Item ${item.id} in ${collection} updated successfully.`,
        item: global.bltechCatalogStore[collection][index]
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update catalog entry.' },
      { status: 500 }
    );
  }
}

// DELETE: Remove item from collection
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const collection = searchParams.get('collection');
    const id = searchParams.get('id');

    if (!collection || !id || !global.bltechCatalogStore[collection]) {
      return NextResponse.json(
        { success: false, message: 'Collection and valid ID are required.' },
        { status: 400 }
      );
    }

    const initialLength = global.bltechCatalogStore[collection].length;
    global.bltechCatalogStore[collection] = global.bltechCatalogStore[collection].filter(
      (it) => it.id !== id
    );

    if (global.bltechCatalogStore[collection].length === initialLength) {
      return NextResponse.json(
        { success: false, message: `Item ID ${id} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Item ${id} deleted successfully from ${collection}.`
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete catalog item.' },
      { status: 500 }
    );
  }
}
