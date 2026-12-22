import 'server-only';

export const ADMIN_ENQUIRY_PAGE_SIZE_DEFAULT = 10;
export const ADMIN_ENQUIRY_PAGE_SIZE_MAX = 50;
export const ADMIN_ENQUIRY_SEARCH_MAX_LENGTH = 100;
export const ADMIN_ENQUIRY_ID_PATTERN = /^[a-f\d]{24}$/i;

export const ADMIN_ENQUIRY_PROJECTION = {
  _id: 1,
  name: 1,
  email: 1,
  phone: 1,
  service: 1,
  message: 1,
  created_at: 1,
  status: 1,
  location: 1,
};

function parseInteger(value, fallback, min, max) {
  if (value === null || value === '') return { ok: true, value: fallback };
  if (!/^\d+$/.test(value)) return { ok: false };
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return { ok: false };
  return { ok: true, value: parsed };
}

function parseDate(value, inclusiveEnd = false) {
  if (!value) return { ok: true, value: null };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { ok: false };
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return { ok: false };
  if (inclusiveEnd) date.setUTCDate(date.getUTCDate() + 1);
  return { ok: true, value: date };
}

/** Decode UTF-8 search text sent in a base64url header, not the logged URL. */
export function decodeAdminSearchHeader(encoded) {
  if (!encoded) return { ok: true, search: '' };
  if (typeof encoded !== 'string' || encoded.length > 400 || !/^[A-Za-z\d_-]+$/.test(encoded)) {
    return { ok: false };
  }

  try {
    const bytes = Buffer.from(encoded, 'base64url');
    if (bytes.length > 300 || bytes.toString('base64url') !== encoded) return { ok: false };
    const search = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (search.length > ADMIN_ENQUIRY_SEARCH_MAX_LENGTH) return { ok: false };
    return { ok: true, search };
  } catch {
    return { ok: false };
  }
}

export function parseAdminEnquiryQuery(searchParams, searchHeader = '') {
  if (searchParams.has('search')) return { ok: false };
  const pageResult = parseInteger(searchParams.get('page'), 1, 1, 100000);
  const pageSizeResult = parseInteger(
    searchParams.get('limit'),
    ADMIN_ENQUIRY_PAGE_SIZE_DEFAULT,
    1,
    ADMIN_ENQUIRY_PAGE_SIZE_MAX
  );
  const search = (typeof searchHeader === 'string' ? searchHeader : '').trim();
  const status = (searchParams.get('status') || 'all').trim().toLowerCase();
  const fromResult = parseDate(searchParams.get('from'));
  const toResult = parseDate(searchParams.get('to'), true);

  if (
    !pageResult.ok ||
    !pageSizeResult.ok ||
    !fromResult.ok ||
    !toResult.ok ||
    search.length > ADMIN_ENQUIRY_SEARCH_MAX_LENGTH ||
    !['all', 'new', 'reviewed'].includes(status)
  ) {
    return { ok: false };
  }

  if (fromResult.value && toResult.value && fromResult.value >= toResult.value) {
    return { ok: false };
  }

  return {
    ok: true,
    value: {
      page: pageResult.value,
      limit: pageSizeResult.value,
      search,
      status,
      from: fromResult.value,
      toExclusive: toResult.value,
    },
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildAdminEnquiryFilter(filters) {
  const clauses = [];

  if (filters.search) {
    const matcher = new RegExp(escapeRegex(filters.search), 'i');
    clauses.push({
      $or: ['name', 'email', 'phone', 'service', 'message'].map((field) => ({ [field]: matcher })),
    });
  }

  if (filters.from || filters.toExclusive) {
    const createdAt = {};
    if (filters.from) createdAt.$gte = filters.from;
    if (filters.toExclusive) createdAt.$lt = filters.toExclusive;
    clauses.push({ created_at: createdAt });
  }

  if (filters.status === 'new') {
    clauses.push({
      $or: [
        { status: 'new' },
        { status: { $exists: false } },
        { status: null },
      ],
    });
  } else if (filters.status === 'reviewed') {
    clauses.push({ status: 'reviewed' });
  }

  if (!clauses.length) return {};
  return clauses.length === 1 ? clauses[0] : { $and: clauses };
}

function safeString(value) {
  return typeof value === 'string' ? value : '';
}

function createdAtIso(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function statusValue(value) {
  return value === 'reviewed' ? 'reviewed' : 'new';
}

export function serializeAdminEnquiry(document, { includeMessage = false } = {}) {
  const id = typeof document?._id?.toHexString === 'function'
    ? document._id.toHexString()
    : safeString(document?._id);
  const message = safeString(document?.message);
  const result = {
    id: ADMIN_ENQUIRY_ID_PATTERN.test(id) ? id : '',
    name: safeString(document?.name),
    email: safeString(document?.email),
    phone: safeString(document?.phone),
    service: safeString(document?.service),
    createdAt: createdAtIso(document?.created_at),
    status: statusValue(document?.status),
    location: {
          area: safeString(document?.location?.area),
          city: safeString(document?.location?.city),
          state: safeString(document?.location?.state),
          address: safeString(document?.location?.address),
          mapLink: safeString(document?.location?.mapLink),
  },
  };

  if (includeMessage) result.message = message;
  else result.messagePreview = message.length > 180 ? `${message.slice(0, 177)}…` : message;

  return result;
}
