import { CONTACT_SERVICE_OPTIONS } from '../data/siteData';

export const MAX_CONTACT_BODY_BYTES = 8 * 1024;
export const MAX_CONTACT_MESSAGE_LENGTH = 1000;

const ALLOWED_FIELDS = new Set(['name', 'email', 'phone', 'service', 'message', 'companyWebsite', 'submissionId']);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

function cleanSingleLine(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFC')
    .replace(CONTROL_CHARACTERS, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanMessage(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_CHARACTERS, '')
    .trim();
}

/** Shared with the client form so the first-line UX and server rules agree. */
export function validateContactField(name, rawValue) {
  const value = name === 'message' ? cleanMessage(rawValue) : cleanSingleLine(rawValue);

  switch (name) {
    case 'name':
      if (!value) return 'Please enter your full name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
      if (value.length > 100) return 'Name must be 100 characters or fewer.';
      return '';
    case 'phone': {
      if (!value) return 'Please enter your phone number.';
      if (value.length > 20) return 'Phone number must be 20 characters or fewer.';
      const digits = value.replace(/[\s()-]/g, '');
      return /^\+?\d{10,15}$/.test(digits) ? '' : 'Enter a valid phone number with 10 to 15 digits.';
    }
    case 'email':
      if (!value) return '';
      if (value.length > 100) return 'Email address must be 100 characters or fewer.';
      return EMAIL_PATTERN.test(value) ? '' : 'Enter a valid email address, for example name@example.com.';
    case 'service':
      if (!value) return '';
      if (value.length > 100 || !CONTACT_SERVICE_OPTIONS.includes(value)) return 'Please select a valid service.';
      return '';
    case 'message':
      if (!value) return 'Please describe your requirement.';
      if (value.length < 10) return 'Please add a few more details (at least 10 characters).';
      if (value.length > MAX_CONTACT_MESSAGE_LENGTH) return 'Message must be 1000 characters or fewer.';
      return '';
    default:
      return '';
  }
}

function failure(error) {
  return { ok: false, error };
}

/** Validate and normalize only the known public form fields. */
export function validateContactPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return failure('Please submit a valid JSON object.');
  }

  if (Object.keys(body).some((key) => !ALLOWED_FIELDS.has(key))) {
    return failure('The request contains unsupported fields.');
  }
  for (const field of ['name', 'email', 'phone', 'service', 'message', 'submissionId']) {
    if (body[field] !== undefined && typeof body[field] !== 'string') {
      return failure(`The ${field} field must be text.`);
    }
  }

  // A filled honeypot is treated as a non-persisted submission by the route.
  if (typeof body.companyWebsite === 'string' && cleanSingleLine(body.companyWebsite)) {
    return { ok: true, spam: true };
  }
  if (body.companyWebsite !== undefined && typeof body.companyWebsite !== 'string') {
    return { ok: true, spam: true };
  }

  const submissionId = body.submissionId === undefined ? '' : cleanSingleLine(body.submissionId);
  if (body.submissionId !== undefined && !UUID_V4_PATTERN.test(submissionId)) {
    return failure('The submission could not be verified. Please try again.');
  }

  const contact = {
    name: cleanSingleLine(body.name),
    email: cleanSingleLine(body.email),
    phone: cleanSingleLine(body.phone),
    service: cleanSingleLine(body.service),
    message: cleanMessage(body.message),
  };

  for (const field of ['name', 'phone', 'email', 'service', 'message']) {
    const error = validateContactField(field, contact[field]);
    if (error) return failure(error);
  }

  return {
    ok: true,
    spam: false,
    contact,
    submissionId,
  };
}
