import { metadata } from '../app/contact/page';
import { resolveContactService } from '../lib/contact-query';

describe('Contact route metadata and query selection', () => {
  test('exports contact metadata and canonical path', () => {
    expect(metadata.alternates.canonical).toBe('/contact');
    expect(metadata.title).toBe('Contact Us');
    expect(metadata.openGraph.url).toBe('/contact');
  });

  test('maps a service query to a valid Contact dropdown option', () => {
    expect(resolveContactService({ service: 'Biometric Time Attendance' })).toBe('Biometric Time Attendance');
    expect(resolveContactService({ service: 'unknown' })).toBe('');
  });
});
