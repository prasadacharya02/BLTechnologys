import {
  MAX_CONTACT_BODY_BYTES,
  validateContactField,
  validateContactPayload,
} from '../lib/contact-validation';

describe('server-side contact validation and sanitization', () => {
  const validPayload = {
    submissionId: '123e4567-e89b-42d3-a456-426614174000',
    name: 'Jane Rao',
    email: 'jane@example.com',
    phone: '+91 98765 43210',
    service: 'CCTV',
    message: 'Please provide a CCTV installation quote.',
  };

  test('normalizes text and accepts the existing Contact form fields', () => {
    const result = validateContactPayload({
      ...validPayload,
      name: '  Jane   Rao  ',
      phone: ' +91 98765 43210 ',
      email: ' jane@example.com ',
      message: 'Please provide a CCTV quote.\r\nThank you.\u0000',
    });

    expect(result).toEqual({
      ok: true,
      spam: false,
      submissionId: '123e4567-e89b-42d3-a456-426614174000',
      contact: {
        name: 'Jane Rao',
        email: 'jane@example.com',
        phone: '+91 98765 43210',
        service: 'CCTV',
        message: 'Please provide a CCTV quote.\nThank you.',
      },
    });
  });

  test('rejects missing required fields and malformed phone, email or service values', () => {
    expect(validateContactPayload({})).toMatchObject({ ok: false, error: 'Please enter your full name.' });
    expect(validateContactPayload({ ...validPayload, phone: '123' })).toMatchObject({
      ok: false,
      error: 'Enter a valid phone number with 10 to 15 digits.',
    });
    expect(validateContactPayload({ ...validPayload, email: 'invalid' })).toMatchObject({
      ok: false,
      error: expect.stringContaining('valid email address'),
    });
    expect(validateContactPayload({ ...validPayload, service: 'Unknown service' })).toMatchObject({
      ok: false,
      error: 'Please select a valid service.',
    });
    expect(validateContactPayload({ ...validPayload, submissionId: 'not-a-uuid' })).toMatchObject({
      ok: false,
      error: 'The submission could not be verified. Please try again.',
    });
    expect(validateContactPayload({ ...validPayload, message: 'short' })).toMatchObject({
      ok: false,
      error: expect.stringContaining('at least 10 characters'),
    });
  });

  test('enforces field lengths, plain object input and the allowed field list', () => {
    expect(validateContactPayload({ ...validPayload, name: 'x'.repeat(101) })).toMatchObject({
      ok: false,
      error: 'Name must be 100 characters or fewer.',
    });
    expect(validateContactPayload({ ...validPayload, message: 'x'.repeat(1001) })).toMatchObject({
      ok: false,
      error: 'Message must be 1000 characters or fewer.',
    });
    expect(validateContactPayload(['not', 'an', 'object'])).toMatchObject({ ok: false });
    expect(validateContactPayload({ ...validPayload, admin: true })).toMatchObject({
      ok: false,
      error: 'The request contains unsupported fields.',
    });
    expect(MAX_CONTACT_BODY_BYTES).toBe(8192);
    expect(validateContactField('email', '')).toBe('');
  });

  test('flags a filled honeypot without treating it as an enquiry', () => {
    expect(validateContactPayload({ ...validPayload, companyWebsite: 'https://bot.example' })).toEqual({
      ok: true,
      spam: true,
    });
  });
});
