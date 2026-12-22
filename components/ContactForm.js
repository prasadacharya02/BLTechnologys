'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { CONTACT_SERVICE_OPTIONS } from '../data/siteData';
import { validateContactField } from '../lib/contact-validation';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  service: '',
  area: '',
  city: '',
  state: '',
  address: '',
  mapLink: '',
  message: '',
  companyWebsite: '',
};
const VALIDATED_FIELDS = [
  'name',
  'phone',
  'email',
  'message',
  'area',
  'city',
  'state',
  'address',
  'mapLink',
];
const SUCCESS_MESSAGE = 'Thank you. Your request has been received, and our team will get back to you soon.';
const DUPLICATE_MESSAGE = 'We already received this request. Contact us directly if you need to add details.';
const ERROR_MESSAGE =
  'We could not send your request right now. Please try again, or call or WhatsApp us directly.';

function createSubmissionId() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function validateForm(values) {
  const errors = {};
  VALIDATED_FIELDS.forEach((field) => {
    const message = validateContactField(field, values[field]);
    if (message) errors[field] = message;
  });
  return errors;
}

export default function ContactForm({ initialService = '' }) {
  const [values, setValues] = useState({ ...EMPTY_FORM, service: initialService });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState('');

  useEffect(() => {
    if (initialService) {
      setValues((current) => ({ ...current, service: initialService }));
    }
  }, [initialService]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSubmissionId('');
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validateContactField(name, value) }));
    }
    if (status.type === 'error') setStatus({ type: '', message: '' });
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setErrors((current) => ({ ...current, [name]: validateContactField(name, value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    const firstInvalidField = VALIDATED_FIELDS.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      setStatus({ type: '', message: '' });
      document.getElementById(`contact-${firstInvalidField}`)?.focus();
      return;
    }

    const requestSubmissionId = submissionId || createSubmissionId();
    if (!submissionId) setSubmissionId(requestSubmissionId);
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          service: values.service,
          message: values.message,
          companyWebsite: values.companyWebsite,
          submissionId: requestSubmissionId,
          location: {
            area: values.area,
            city: values.city,
            state: values.state,
            address: values.address,
            mapLink: values.mapLink,
          },
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (response.status === 201) {
        setValues({ ...EMPTY_FORM });
        setErrors({});
        setSubmissionId('');
        setStatus({ type: 'success', message: SUCCESS_MESSAGE });
      } else if (response.status === 200 && result.duplicate === true) {
        setValues({ ...EMPTY_FORM });
        setErrors({});
        setSubmissionId('');
        setStatus({ type: 'success', message: DUPLICATE_MESSAGE });
      } else {
        setStatus({
          type: 'error',
          message: typeof result.error === 'string' ? result.error : ERROR_MESSAGE,
        });
      }
    } catch {
      setStatus({ type: 'error', message: ERROR_MESSAGE });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    className: `form-control${errors[name] ? ' field-invalid' : ''}`,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    'aria-required': name === 'email' ? 'false' : 'true',
    required: name !== 'email',
    disabled: isSubmitting,
  });

  return (
    <div className="form-card">
      <h2 id="quote-title" className="card-title">
        Request a Quote
      </h2>
      <p className="card-text">
        Fields marked <span className="required-mark" aria-hidden="true">*</span> are required. The more detail you
        share, the easier it is to prepare your quote.
      </p>

      {status.message && (
        <div
          className={`form-status form-status--${status.type}`}
          role={status.type === 'error' ? 'alert' : 'status'}
        >
          {status.type === 'success' ? <CheckCircle2 size={22} /> : <AlertCircle size={22} />}
          <span>{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="visually-hidden" aria-hidden="true">
          <label htmlFor="contact-company-website">Leave this field empty</label>
          <input
            id="contact-company-website"
            name="companyWebsite"
            type="text"
            value={values.companyWebsite}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="contact-name" className="form-label">
              Full name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              {...inputProps('name')}
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              maxLength={100}
            />
            {errors.name && <p id="contact-name-error" className="field-error">{errors.name}</p>}
          </div>

          <div className="col-md-6">
            <label htmlFor="contact-phone" className="form-label">
              Phone number <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              {...inputProps('phone')}
              type="tel"
              placeholder="Mobile or phone number"
              autoComplete="tel"
              maxLength={20}
            />
            {errors.phone && <p id="contact-phone-error" className="field-error">{errors.phone}</p>}
          </div>

          <div className="col-md-6">
            <label htmlFor="contact-email" className="form-label">
              Email address <span className="form-hint">(optional)</span>
            </label>
            <input
              {...inputProps('email')}
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              maxLength={100}
            />
            {errors.email && <p id="contact-email-error" className="field-error">{errors.email}</p>}
          </div>

          <div className="col-md-6">
            <label htmlFor="contact-service" className="form-label">Service required</label>
            <select
              id="contact-service"
              name="service"
              className="form-select"
              value={values.service}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="">Select a service (optional)</option>
              {CONTACT_SERVICE_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label htmlFor="contact-message" className="form-label">
              Message <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              {...inputProps('message')}
              rows={5}
              placeholder="Tell us about your site, the number of cameras, doors, users or vehicles, and your location."
              maxLength={1000}
            />
            {errors.message && <p id="contact-message-error" className="field-error">{errors.message}</p>}
          </div>

          <div className="col-12">
            <button
              type="submit"
              className="btn-bl btn-bl--primary btn-bl--lg btn-bl--block"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              <Send size={18} />
              {isSubmitting ? 'Sending…' : 'Send Request'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
