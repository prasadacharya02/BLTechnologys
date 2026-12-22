'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  MapPin,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Camera,
  FileText,
  Send,
  Loader2,
  ShieldCheck,
  Clock,
  Sparkles,
  ExternalLink,
  Wrench,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';

// Dynamic Service Suggestions based on Category
const CATEGORY_SERVICES = {
  'New Enquiry': [
    'Site Survey & Feasibility Assessment',
    'CCTV Surveillance System Installation',
    'Biometric & Time Attendance Setup',
    'Interactive Smart Projector Installation',
    'Burglar Alarm & Perimeter Security',
    'Intercom & EPABX Telecom Setup',
    'Fire Alarm & Smoke Detection System',
    'Structured Network Cabling & Server Rack Setup',
    'Biometric Access Control & EM Locks',
    'Annual Maintenance Contract (AMC) Setup',
    'Custom IT & Software Consultation'
  ],
  'Service with Warranty': [
    'In-Warranty CCTV Camera / DVR Diagnosis',
    'Biometric Sensor Warranty Servicing & Calibration',
    'Projector Lamp / Optical Realignment under Warranty',
    'Burglar Alarm Sensor / Siren Replacement under Warranty',
    'EPABX / Intercom Board Diagnostics under Warranty',
    'Warranty Hardware Component Replacement',
    'Firmware Upgrade & Configuration Reset'
  ],
  'Service without Warranty': [
    'Chip-Level Circuit & Motherboard Repair',
    'CCTV Emergency Breakdown Troubleshooting',
    'Biometric Terminal Power Supply / Display Repair',
    'Projector Ballast / Mainboard Repair & Optical Dust Cleaning',
    'Cat6 / Fiber Optic Cable Splicing & Re-termination',
    'Fire Alarm Sensor Recalibration & Hooter Repair',
    'Complete System Refurbishment & Re-wiring'
  ]
};

export default function ServiceRequestForm({ initialClient }) {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service') || '';

  // Form State
  const [category, setCategory] = useState('New Enquiry');
  const [serviceType, setServiceType] = useState(preselectedService || CATEGORY_SERVICES['New Enquiry'][0]);
  const [customService, setCustomService] = useState('');
  const [priority, setPriority] = useState('Medium');

  // Client Contact Details (Pre-filled from session)
  const [fullName, setFullName] = useState(initialClient?.fullName || initialClient?.name || '');
  const [email, setEmail] = useState(initialClient?.email || '');
  const [phone, setPhone] = useState(initialClient?.phone || initialClient?.mobile || '');
  const [company, setCompany] = useState(initialClient?.company || initialClient?.organization || '');
  const [address, setAddress] = useState(initialClient?.address || '');

  // GPS Coordinates & Maps Link
  const [gpsLocation, setGpsLocation] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Description & Attachments
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState([]); // Array of base64 images

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [ticketResult, setTicketResult] = useState(null);

  // Sync category changes to update suggested service options
  const handleCategoryChange = (newCat) => {
    setCategory(newCat);
    if (CATEGORY_SERVICES[newCat]?.length > 0) {
      setServiceType(CATEGORY_SERVICES[newCat][0]);
    }
  };

  // If a ?service= query was passed from the services page, select it
  useEffect(() => {
    if (preselectedService) {
      // Check if it fits in any category
      for (const [cat, list] of Object.entries(CATEGORY_SERVICES)) {
        const found = list.find(s => s.toLowerCase().includes(preselectedService.toLowerCase()) || preselectedService.toLowerCase().includes(s.toLowerCase()));
        if (found) {
          setCategory(cat);
          setServiceType(found);
          return;
        }
      }
      setServiceType(preselectedService);
    }
  }, [preselectedService]);

  // GPS Geolocation Handler
  const handleGetLocation = () => {
    setGpsLoading(true);
    setGpsError('');

    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setGpsLocation({
          lat: latitude.toFixed(6),
          lng: longitude.toFixed(6),
          accuracy: Math.round(accuracy),
          mapsLink
        });
        setGpsLoading(false);
      },
      (error) => {
        let msg = 'Unable to retrieve location. Please check browser permissions.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission denied. Please allow location access in your browser.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out. Please try again.';
        }
        setGpsError(msg);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  // Multi-Photo Upload Handler (Convert to Base64)
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (attachments.length + files.length > 5) {
      setErrorMessage('You can upload a maximum of 5 photos.');
      return;
    }

    files.forEach((file) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrorMessage(`"${file.name}" is not an image file.`);
        return;
      }

      // Max size: 5MB per file
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage(`"${file.name}" exceeds 5MB size limit.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachments((prev) => [
          ...prev,
          {
            name: file.name,
            size: (file.size / 1024).toFixed(1) + ' KB',
            dataUrl: event.target.result
          }
        ]);
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    e.target.value = '';
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !description.trim()) {
      setErrorMessage('Please fill in all required fields (Name, Email, Phone, Problem Description).');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      clientId: initialClient?.id || initialClient?._id || 'direct-client',
      clientName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company.trim() || 'Individual Client',
      address: address.trim(),
      category,
      serviceType: serviceType === 'Other' ? customService.trim() || 'Custom Requirement' : serviceType,
      priority,
      gpsCoordinates: gpsLocation ? `${gpsLocation.lat}, ${gpsLocation.lng}` : null,
      googleMapsLink: gpsLocation?.mapsLink || null,
      description: description.trim(),
      attachments: attachments.map(a => a.dataUrl),
      createdAt: new Date().toISOString()
    };

    try {
      const response = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setTicketResult({
          ticketId: data.ticketId || data.data?.ticketId || `BLT-SR-${Date.now().toString().slice(-6)}`,
          category,
          serviceType: payload.serviceType,
          priority,
          createdAt: new Date().toLocaleString('en-IN')
        });
      } else {
        setErrorMessage(data.error || 'Failed to submit service request. Please try again.');
      }
    } catch (err) {
      setErrorMessage('Network error occurred. Please verify your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Confirmation Screen
  if (ticketResult) {
    return (
      <div
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '24px',
          padding: '40px 24px',
          color: '#ffffff',
          textAlign: 'center',
          maxWidth: '680px',
          margin: '0 auto',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
        }}
      >
        <div
          style={{
            width: '72px',
            height: '72px',
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            border: '2px solid #10b981'
          }}
        >
          <CheckCircle2 style={{ width: '40px', height: '40px', color: '#10b981' }} />
        </div>

        <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Ticket Successfully Dispatched
        </span>

        <h2 style={{ fontSize: '28px', fontWeight: '800', marginTop: '16px', marginBottom: '8px' }}>
          Service Request Logged
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', maxWidth: '480px', margin: '0 auto 24px', lineHeight: '1.6' }}>
          Your ticket has been assigned to the BL Technologies engineering queue. A certified technician will review your case and contact you shortly.
        </p>

        {/* Ticket Details Card */}
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '20px',
            textAlign: 'left',
            marginBottom: '28px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '12px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Ticket Number:</span>
            <span style={{ color: '#38bdf8', fontWeight: '800', fontSize: '14px', fontFamily: 'monospace' }}>{ticketResult.ticketId}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '12px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Category:</span>
            <span style={{ color: '#ffffff', fontWeight: '600', fontSize: '13px' }}>{ticketResult.category}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '12px' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Requested Service:</span>
            <span style={{ color: '#ffffff', fontWeight: '600', fontSize: '13px' }}>{ticketResult.serviceType}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>Logged Timestamp:</span>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>{ticketResult.createdAt}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              setTicketResult(null);
              setDescription('');
              setAttachments([]);
              setGpsLocation(null);
            }}
            style={{
              padding: '12px 24px',
              backgroundColor: '#0d5c3b',
              color: '#ffffff',
              borderRadius: '10px',
              border: 'none',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '24px',
        padding: '32px 24px',
        color: '#ffffff',
        maxWidth: '820px',
        margin: '0 auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(16px)'
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '28px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <Wrench style={{ width: '22px', height: '22px', color: '#10b981' }} />
          <h2 style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
            Create Service Ticket
          </h2>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
          Specify your equipment requirements or service breakdown. Our certified field engineers will be dispatched with OEM replacement parts.
        </p>
      </div>

      {errorMessage && (
        <div
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fca5a5',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px'
          }}
        >
          <AlertCircle style={{ width: '18px', height: '18px', shrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

        {/* STEP 1: SERVICE CATEGORY SELECTION (3 Options) */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            1. Select Service Category <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>

            {/* Category: New Enquiry */}
            <div
              onClick={() => handleCategoryChange('New Enquiry')}
              style={{
                backgroundColor: category === 'New Enquiry' ? 'rgba(13, 92, 59, 0.35)' : 'rgba(255, 255, 255, 0.04)',
                border: category === 'New Enquiry' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                padding: '16px 14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Sparkles style={{ width: '16px', height: '16px', color: '#10b981' }} />
                <span style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>New Enquiry</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: '1.4' }}>
                New installation, site survey & commercial turnkey projects.
              </p>
            </div>

            {/* Category: Service with Warranty */}
            <div
              onClick={() => handleCategoryChange('Service with Warranty')}
              style={{
                backgroundColor: category === 'Service with Warranty' ? 'rgba(13, 92, 59, 0.35)' : 'rgba(255, 255, 255, 0.04)',
                border: category === 'Service with Warranty' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                padding: '16px 14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <ShieldCheck style={{ width: '16px', height: '16px', color: '#38bdf8' }} />
                <span style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>Service with Warranty</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: '1.4' }}>
                Covered under OEM manufacturer or BL Tech active AMC.
              </p>
            </div>

            {/* Category: Service without Warranty */}
            <div
              onClick={() => handleCategoryChange('Service without Warranty')}
              style={{
                backgroundColor: category === 'Service without Warranty' ? 'rgba(13, 92, 59, 0.35)' : 'rgba(255, 255, 255, 0.04)',
                border: category === 'Service without Warranty' ? '2px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                padding: '16px 14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <ShieldAlert style={{ width: '16px', height: '16px', color: '#fbbf24' }} />
                <span style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>Service without Warranty</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: '1.4' }}>
                Out-of-warranty repairs, chip replacement & emergency fixes.
              </p>
            </div>

          </div>
        </div>

        {/* STEP 2: DYNAMIC SERVICE DROPDOWN */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
              Specific Service Required <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                padding: '12px 14px',
                borderRadius: '10px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            >
              {CATEGORY_SERVICES[category]?.map((svc, idx) => (
                <option key={idx} value={svc} style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                  {svc}
                </option>
              ))}
              <option value="Other" style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                Other / Custom Requirement
              </option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
              Urgency / Priority Level <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                padding: '12px 14px',
                borderRadius: '10px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            >
              <option value="Low" style={{ backgroundColor: '#0f172a' }}>Low - Routine Maintenance</option>
              <option value="Medium" style={{ backgroundColor: '#0f172a' }}>Medium - Standard Response (24-48 hrs)</option>
              <option value="High" style={{ backgroundColor: '#0f172a' }}>High - Priority Resolution (12 hrs)</option>
              <option value="Urgent Breakdown" style={{ backgroundColor: '#0f172a', color: '#f87171' }}>Urgent Breakdown - Immediate Field Visit</option>
            </select>
          </div>
        </div>

        {serviceType === 'Other' && (
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
              Specify Custom Service / Hardware Model <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Hikvision 16-Ch NVR Boot Failure"
              value={customService}
              onChange={(e) => setCustomService(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
                padding: '12px 14px',
                borderRadius: '10px',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        )}

        {/* STEP 3: CONTACT INFORMATION */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#94a3b8', marginBottom: '4px' }}>
              Client Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              required
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#94a3b8', marginBottom: '4px' }}>
              Email Address <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#94a3b8', marginBottom: '4px' }}>
              Phone / WhatsApp <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#94a3b8', marginBottom: '4px' }}>
              Company / Branch Name
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. BL Tech Bangalore Hub"
              style={{
                width: '100%',
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* STEP 4: SITE ADDRESS & BROWSER GPS CAPTURE */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: '700', color: '#cbd5e1', margin: 0 }}>
              Installation / Service Site Address
            </label>

            {/* GPS Capture Button */}
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={gpsLoading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                backgroundColor: gpsLocation ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.15)',
                color: gpsLocation ? '#6ee7b7' : '#38bdf8',
                border: gpsLocation ? '1px solid #10b981' : '1px solid rgba(56, 189, 248, 0.4)',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: gpsLoading ? 'not-allowed' : 'pointer'
              }}
            >
              {gpsLoading ? (
                <>
                  <Loader2 style={{ width: '14px', height: '14px', animation: 'spin 1s linear infinite' }} />
                  <span>Fetching GPS...</span>
                </>
              ) : gpsLocation ? (
                <>
                  <CheckCircle2 style={{ width: '14px', height: '14px' }} />
                  <span>GPS Captured ({gpsLocation.lat}, {gpsLocation.lng})</span>
                </>
              ) : (
                <>
                  <MapPin style={{ width: '14px', height: '14px' }} />
                  <span>Attach Exact GPS Site Coordinates</span>
                </>
              )}
            </button>
          </div>

          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Floor, Building Name, Street, Landmark, Area & Pincode..."
            style={{
              width: '100%',
              backgroundColor: 'rgba(30, 41, 59, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '13.5px',
              outline: 'none',
              boxSizing: 'border-box',
              resize: 'vertical'
            }}
          />

          {gpsError && (
            <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px', marginBottom: 0 }}>
              {gpsError}
            </p>
          )}

          {gpsLocation && (
            <div style={{ marginTop: '6px', fontSize: '12px', color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📍 Coordinates Verified (Accuracy ~{gpsLocation.accuracy}m).</span>
              <a
                href={gpsLocation.mapsLink}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#38bdf8', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
              >
                <span>View on Google Maps</span>
                <ExternalLink style={{ width: '11px', height: '11px' }} />
              </a>
            </div>
          )}
        </div>

        {/* STEP 5: DETAILED PROBLEM / REQUIREMENT DESCRIPTION */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
            Problem Description / Project Requirements <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please detail the symptoms (e.g., 'CCTV Channel 3 video loss after storm', 'Fingerprint sensor rejecting registered templates', or 'Require Cat6 cabling for 24 workstations')."
            required
            style={{
              width: '100%',
              backgroundColor: 'rgba(30, 41, 59, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff',
              padding: '12px 14px',
              borderRadius: '10px',
              fontSize: '13.5px',
              outline: 'none',
              boxSizing: 'border-box',
              resize: 'vertical',
              lineHeight: '1.5'
            }}
          />
        </div>

        {/* STEP 6: MULTI-PHOTO ATTACHMENTS (with previews & remove) */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
            Attach Equipment Photos / Error Screens (Optional, Max 5)
          </label>

          {/* Upload Dropzone */}
          <div
            style={{
              border: '2px dashed rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              cursor: 'pointer'
            }}
            onClick={() => document.getElementById('photo-upload-input').click()}
          >
            <Camera style={{ width: '28px', height: '28px', color: '#94a3b8', margin: '0 auto 8px' }} />
            <p style={{ fontSize: '13.5px', color: '#cbd5e1', margin: '0 0 4px', fontWeight: '600' }}>
              Click to select photos from phone / computer
            </p>
            <p style={{ fontSize: '11.5px', color: '#64748b', margin: 0 }}>
              Supports JPG, PNG, WEBP up to 5MB each
            </p>
            <input
              id="photo-upload-input"
              type="file"
              multiple
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
          </div>

          {/* Photo Previews */}
          {attachments.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '14px' }}>
              {attachments.map((file, idx) => (
                <div
                  key={idx}
                  style={{
                    position: 'relative',
                    width: '90px',
                    height: '90px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.2)'
                  }}
                >
                  <img
                    src={file.dataUrl}
                    alt={file.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => removeAttachment(idx)}
                    aria-label="Remove photo"
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      backgroundColor: 'rgba(220, 38, 38, 0.9)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <X style={{ width: '12px', height: '12px' }} />
                  </button>
                  <span style={{ position: 'absolute', bottom: '2px', left: '2px', backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '9px', padding: '1px 4px', borderRadius: '4px' }}>
                    {file.size}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SUBMIT BUTTON */}
        <div style={{ marginTop: '10px' }}>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '14px 24px',
              backgroundColor: '#0d5c3b',
              color: '#ffffff',
              borderRadius: '12px',
              border: 'none',
              fontSize: '15px',
              fontWeight: '700',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(13, 92, 59, 0.4)',
              transition: 'background-color 0.2s ease'
            }}
          >
            {isSubmitting ? (
              <>
                <Loader2 style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} />
                <span>Dispatching Ticket to BL Tech Engineers...</span>
              </>
            ) : (
              <>
                <Send style={{ width: '18px', height: '18px' }} />
                <span>Submit Service Request Ticket</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
