import { getDb } from '../../../../../lib/mongodb';
import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
  requireAdmin,
} from '../../../../../lib/admin-api';
import { decideRegistration } from '../../../../../lib/users';

export const runtime = 'nodejs';

export async function PATCH(request, context) {
  const authorization = await requireAdmin(request);
  if (authorization.response) return authorization.response;
  if (!isSameOriginMutation(request)) {
    return adminJson({ error: 'This request could not be verified.' }, 403);
  }

  const parsed = await readBoundedJson(request, 1024);
  if (!parsed.ok) return parsed.response;
  if (
    !parsed.body ||
    typeof parsed.body !== 'object' ||
    Array.isArray(parsed.body) ||
    Object.keys(parsed.body).some((key) => key !== 'decision')
  ) {
    return adminJson({ error: 'Choose approve or reject.' }, 400);
  }

  const { id } = await context.params;
  try {
    const db = await getDb();
    const result = await decideRegistration(db, id, parsed.body.decision, authorization.session.email);
    if (!result.ok) return adminJson({ error: result.error }, result.status);
    return adminJson({ data: result.account });
  } catch (error) {
    logAdminFailure('registration-decision', error);
    return adminJson({ error: 'The registration could not be updated right now.' }, 503);
  }
}
