import { getDb } from '../../../../lib/mongodb';
import { adminJson, logAdminFailure, requireAdmin } from '../../../../lib/admin-api';
import { listRegistrations } from '../../../../lib/users';

export const runtime = 'nodejs';

export async function GET(request) {
  const authorization = await requireAdmin(request);
  if (authorization.response) return authorization.response;

  try {
    const db = await getDb();
    const result = await listRegistrations(db, new URL(request.url).searchParams);
    if (!result.ok) return adminJson({ error: 'Invalid registration pagination.' }, 400);
    return adminJson({ data: result.data, pagination: result.pagination });
  } catch (error) {
    logAdminFailure('registrations-list', error);
    return adminJson({ error: 'Registrations are temporarily unavailable.' }, 503);
  }
}
