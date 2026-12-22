/** @jest-environment node */

import { isSameOriginMutation } from '../lib/admin-api';

describe('admin mutation origin protection', () => {
  test('accepts exact same-origin requests using trusted forwarded preview headers', () => {
    const request = new Request('http://0.0.0.0:3001/api/admin/login', {
      method: 'POST',
      headers: {
        origin: 'https://preview.example.test',
        host: 'internal:3001',
        'x-forwarded-host': 'preview.example.test',
        'x-forwarded-proto': 'https',
      },
    });
    expect(isSameOriginMutation(request)).toBe(true);
  });

  test('accepts same-origin browser fetches that send Referer but omit Origin', () => {
    const request = new Request('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: {
        host: 'localhost:3001',
        referer: 'http://localhost:3001/login',
        'sec-fetch-site': 'same-origin',
      },
    });
    expect(isSameOriginMutation(request)).toBe(true);
  });

  test('rejects missing, malformed and cross-origin source headers', () => {
    const missing = new Request('http://localhost:3001/api/admin/logout', { method: 'POST' });
    const invalid = new Request('http://localhost:3001/api/admin/logout', {
      method: 'POST',
      headers: {
        origin: 'null',
        referer: 'http://localhost:3001/admin',
      },
    });
    const crossOrigin = new Request('http://localhost:3001/api/admin/logout', {
      method: 'POST',
      headers: { origin: 'https://attacker.example' },
    });
    const crossOriginReferer = new Request('http://localhost:3001/api/admin/logout', {
      method: 'POST',
      headers: { referer: 'https://attacker.example/page' },
    });
    const crossSiteFetch = new Request('http://localhost:3001/api/admin/logout', {
      method: 'POST',
      headers: {
        origin: 'http://localhost:3001',
        'sec-fetch-site': 'cross-site',
      },
    });
    expect(isSameOriginMutation(missing)).toBe(false);
    expect(isSameOriginMutation(invalid)).toBe(false);
    expect(isSameOriginMutation(crossOrigin)).toBe(false);
    expect(isSameOriginMutation(crossOriginReferer)).toBe(false);
    expect(isSameOriginMutation(crossSiteFetch)).toBe(false);
  });
});
