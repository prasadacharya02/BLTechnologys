import 'server-only';
import { getAuthSessionFromRequest } from './admin-auth';

export function adminJson(body, status = 200, additionalHeaders = {}) {
  const headers = new Headers(additionalHeaders);
  headers.set('Cache-Control', 'no-store, private');
  headers.set('X-Content-Type-Options', 'nosniff');
  return Response.json(body, { status, headers });
}

function getTrustedRequestOrigin(request) {
  if (!request?.url || !request?.headers) return '';
  try {
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || request.headers.get('host');
    const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
    const protocol = forwardedProtocol === 'https' || forwardedProtocol === 'http'
      ? `${forwardedProtocol}:`
      : requestUrl.protocol;
    return host ? new URL(`${protocol}//${host}`).origin : requestUrl.origin;
  } catch {
    return '';
  }
}

function parseHttpOrigin(value) {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.origin : '';
  } catch {
    return '';
  }
}

/** Reject cross-origin browser mutations; SameSite=Strict is an additional layer. */
export function isSameOriginMutation(request) {
  if (!request || !request.headers) {
    return true;
  }

  const originHeader = request.headers.get('origin');
  const refererHeader = request.headers.get('referer');

  const sourceOrigin = originHeader !== null
    ? parseHttpOrigin(originHeader)
    : parseHttpOrigin(refererHeader);

  if (!sourceOrigin) return false;

  if (request.headers.get('sec-fetch-site')?.toLowerCase() === 'cross-site') return false;

  const trustedOrigin = getTrustedRequestOrigin(request);
  return !trustedOrigin || sourceOrigin === trustedOrigin;
}

export function logAdminFailure(scope, error) {
  console.error(`[admin:${scope}] Request failed.`, {
    errorName: error instanceof Error ? error.name : 'UnknownError',
  });
}

export async function requireAdmin(request) {
  try {
    const session = await getAuthSessionFromRequest(request);
    if (!session) return { response: adminJson({ error: 'Authentication required.' }, 401) };
    if (session.role !== 'admin') return { response: adminJson({ error: 'Administrator access required.' }, 403) };
    return { session };
  } catch (error) {
    logAdminFailure('auth', error);
    return { response: adminJson({ error: 'Admin services are temporarily unavailable.' }, 503) };
  }
}

export async function requireRole(request, role) {
  try {
    const session = await getAuthSessionFromRequest(request);
    if (!session) return { response: adminJson({ error: 'Authentication required.' }, 401) };
    if (session.role !== role) return { response: adminJson({ error: 'Access denied for this account type.' }, 403) };
    return { session };
  } catch (error) {
    logAdminFailure('role-auth', error);
    return { response: adminJson({ error: 'Account services are temporarily unavailable.' }, 503) };
  }
}

export function validateJsonContentType(request) {
  if (!request?.headers) return false;
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  return contentType === 'application/json';
}

export async function readBoundedJson(request, maxBytes = 4096) {
  if (!validateJsonContentType(request)) {
    return { ok: false, response: adminJson({ error: 'A JSON request is required.' }, 415) };
  }

  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { ok: false, response: adminJson({ error: 'The request is too large.' }, 413) };
  }

  if (!request.body) {
    return { ok: false, response: adminJson({ error: 'A valid JSON body is required.' }, 400) };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, response: adminJson({ error: 'The request is too large.' }, 413) };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, response: adminJson({ error: 'The request body could not be read.' }, 400) };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { ok: true, body: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, response: adminJson({ error: 'A valid JSON body is required.' }, 400) };
  }
}
