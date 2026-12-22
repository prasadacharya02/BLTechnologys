import { CONTACT_SERVICE_OPTIONS } from '../data/siteData';

export function resolveContactService(searchParams) {
  const value = Array.isArray(searchParams?.service) ? searchParams.service[0] : searchParams?.service;
  return typeof value === 'string' && CONTACT_SERVICE_OPTIONS.includes(value) ? value : '';
}
