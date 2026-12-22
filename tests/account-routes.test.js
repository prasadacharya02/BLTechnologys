import {
  buildAccountPath,
  getServiceRequestPath,
  normalizeAccountRole,
  normalizeAccountTab,
  normalizeServiceId,
} from '../lib/account-routes';

import {
  CONTACT_SERVICE_OPTIONS,
  getServiceById,
  NAV_LINKS,
  SERVICE_CATALOG,
  SERVICE_OPTIONS,
  serviceRequestPath,
  UNVERIFIED_SERVICES,
} from '../data/siteData';

describe('Account and service request routes', () => {
  test('limits Account roles and tabs to known values', () => {
    expect(normalizeAccountRole('partner')).toBe('partner');
    expect(normalizeAccountRole('anything')).toBe('client');
    expect(normalizeAccountTab('register')).toBe('register');
    expect(normalizeAccountTab('external')).toBe('signin');
  });

  test('accepts only catalog service identifiers and never arbitrary return URLs', () => {
    expect(normalizeServiceId('cctv-surveillance')).toBe('cctv-surveillance');
    expect(normalizeServiceId('https://example.test')).toBe('');
    expect(normalizeServiceId(['cctv-surveillance'])).toBe('');
    expect(getServiceRequestPath('cctv-surveillance')).toBe('/client/enquiries/new?service=cctv-surveillance');
    expect(getServiceRequestPath('invalid')).toBe('/services');
  });

  test('builds a local allowlisted Account URL and keeps service context only for Clients', () => {
    expect(buildAccountPath({
      tab: 'register',
      role: 'client',
      serviceId: 'burglar-alarm',
    })).toBe('/account?tab=register&role=client&service=burglar-alarm');
    expect(buildAccountPath({
      tab: 'signin',
      role: 'admin',
      serviceId: 'burglar-alarm',
      logoutUnconfirmed: true,
    })).toBe('/account?tab=signin&role=admin&logout=unconfirmed');
  });

  test('keeps Account as the only authentication item in public navigation', () => {
    expect(NAV_LINKS.map(({ label }) => label)).toEqual(['Home', 'About', 'Services', 'FAQ', 'Contact', 'Account']);
    expect(serviceRequestPath('cctv-surveillance')).toContain('/client/enquiries/new?service=');
    expect(getServiceById('cctv-surveillance').title).toBe('CCTV');
  });

  test('matches the complete official service list with unique, requestable identifiers', () => {
    const officialTitles = [
      'CCTV',
      'Biometric Time Attendance',
      'Projectors',
      'Burglar Alarm System',
      'EPBAX',
      'Fire Suppressor',
      'Networking',
      'GPS Tracking System',
      'Web Development',
      'Mobile App Development',
      'Servers',
      'Face Detection System',
      'Smoke Detector',
      'Access Control',
      'Laptop',
      'Mother Board',
      'Printer',
      'UPS and Inverter',
      'Toner Refilling',
      'Computer Sales and Services',
      'Intercom',
      'Security System',
    ];
    const ids = SERVICE_CATALOG.map((service) => service.id);

    expect(SERVICE_CATALOG.map((service) => service.title)).toEqual(officialTitles);
    expect(new Set(ids).size).toBe(officialTitles.length);
    for (const service of SERVICE_CATALOG) {
      expect(serviceRequestPath(service.id)).toBe(`/client/enquiries/new?service=${encodeURIComponent(service.id)}`);
      expect(service.description).toBe('');
    }
    expect(SERVICE_OPTIONS).toEqual(officialTitles);
    expect(CONTACT_SERVICE_OPTIONS).toEqual([...officialTitles, 'Other']);
  });

  test('preserves unverified offerings outside the public enquiry catalogue', () => {
    expect(UNVERIFIED_SERVICES.map((service) => service.title)).toEqual([
      'IT and Security Solutions',
      'Desktop Repair',
      'Data Recovery',
    ]);
    for (const service of UNVERIFIED_SERVICES) {
      expect(getServiceById(service.id)).toBeNull();
      expect(SERVICE_OPTIONS).not.toContain(service.title);
    }
  });
});
