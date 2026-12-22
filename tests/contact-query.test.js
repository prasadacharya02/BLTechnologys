import { resolveContactService } from '../lib/contact-query';

describe('contact service query parsing', () => {
  test('accepts a configured service name', () => {
    expect(resolveContactService({ service: 'CCTV' })).toBe('CCTV');
  });

  test('selects the first value for repeated query parameters and accepts Contact-only Other', () => {
    expect(resolveContactService({ service: ['GPS Tracking System', 'Other'] })).toBe('GPS Tracking System');
    expect(resolveContactService({ service: 'Other' })).toBe('Other');
  });

  test('rejects unknown values and missing parameters', () => {
    expect(resolveContactService({ service: 'Not a service' })).toBe('');
    expect(resolveContactService({})).toBe('');
  });
});
