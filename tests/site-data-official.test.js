import {
  COMPANY,
  EMAIL_HREF,
  PHONE_HREF,
  PHONE_LINKS,
  whatsappLink,
} from '../data/siteData';

describe('verified official company data', () => {
  test('matches the official company description and tagline', () => {
    expect(COMPANY.tagline).toBe(
      "Your business, intelligently optimized. That's the power of our BL Technologys."
    );
    expect(COMPANY.brandTagline).toBe('Built on Service');
    expect(COMPANY.description).toMatch(/Started in 2022.*after-sales service/i);
    expect(COMPANY.descriptionDetail).toMatch(/rigorous R&D.*economical prices/i);
  });

  test('uses only the published phone, WhatsApp, email, and office address values', () => {
    expect(COMPANY.phoneNumbers).toEqual(['9164583640', '8660308159']);
    expect(COMPANY.phoneDisplay).toBe('9164583640, 8660308159');
    expect(PHONE_HREF).toBe('tel:9164583640');
    expect(PHONE_LINKS).toEqual([
      { number: '9164583640', href: 'tel:9164583640' },
      { number: '8660308159', href: 'tel:8660308159' },
    ]);
    expect(COMPANY.whatsappNumber).toBe('9164583640');
    expect(whatsappLink()).toMatch(/^https:\/\/wa\.me\/9164583640\?text=/);
    expect(COMPANY.email).toBe('bltechnologysservice@gmail.com');
    expect(EMAIL_HREF).toBe('mailto:bltechnologysservice@gmail.com');
    expect(COMPANY.address.join(', ')).toBe(
      'No24, 1 Main Road,Terrecom Homes, Lakshmi Sagara Road, Old Chandapura, Attibele, Anekal Taluk, Bangalore– 560 099.'
    );
  });
});
