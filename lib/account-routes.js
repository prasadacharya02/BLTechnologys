import { getServiceById, serviceRequestPath } from '../data/siteData';

export const ACCOUNT_ROLES = Object.freeze(['admin', 'client', 'partner', 'employee']);
export const REGISTRATION_ROLES = Object.freeze(['client', 'partner', 'employee']);

/**
 * Maps any legacy service identifier aliases to the 13 official business card services
 */
const LEGACY_SERVICE_MAP = {
  'cctv-surveillance': 'cctv-ip-camera',
  'biometric-systems': 'biometric-attendance',
  'access-control': 'access-control-card',
  'networking-solutions': 'networking-intercom',
  'laptop-desktop-repair': 'laptop-motherboards-printers',
  'mother-board': 'laptop-motherboards-printers',
  'printer': 'laptop-motherboards-printers',
  'epbax-intercom': 'networking-intercom',
  'intercom': 'networking-intercom',
  'burglar-alarm': 'security-systems',
  'security-system': 'security-systems',
  'fire-suppression': 'fire-alarm-system',
  'smoke-detector': 'fire-alarm-system',
  'face-detection-system': 'biometric-attendance',
  'gps-tracking': 'security-systems',
  'servers': 'all-it-solutions',
};

export function normalizeAccountRole(value, fallback = 'client') {
  return ACCOUNT_ROLES.includes(value) ? value : fallback;
}

export function normalizeAccountTab(value) {
  return value === 'register' ? 'register' : 'signin';
}

export function normalizeServiceId(value) {
  if (typeof value !== 'string') return '';
  const cleanValue = value.trim();
  const remapped = LEGACY_SERVICE_MAP[cleanValue] || cleanValue;
  return getServiceById(remapped) ? remapped : '';
}

/**
 * Builds local account URLs for signin/register tabs, safely preserving role and selected service.
 */
export function buildAccountPath({
  tab = 'signin',
  role = 'client',
  serviceId = '',
  logoutUnconfirmed = false,
} = {}) {
  const params = new URLSearchParams();
  params.set('tab', normalizeAccountTab(tab));
  params.set('role', normalizeAccountRole(role));

  const safeServiceId = normalizeServiceId(serviceId);
  if (safeServiceId && normalizeAccountRole(role) === 'client') {
    params.set('service', safeServiceId);
  }
  if (logoutUnconfirmed) params.set('logout', 'unconfirmed');
  return `/account?${params.toString()}`;
}

export function getServiceRequestPath(serviceId) {
  return serviceRequestPath(normalizeServiceId(serviceId));
}
