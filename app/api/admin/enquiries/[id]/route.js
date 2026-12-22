import { ObjectId } from 'mongodb';
import { getDb } from '../../../../../lib/mongodb';
import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  requireAdmin,
} from '../../../../../lib/admin-api';
import { CONTACT_COLLECTION } from '../../../../../lib/contact-schema';
import {
  ADMIN_ENQUIRY_ID_PATTERN,
  ADMIN_ENQUIRY_PROJECTION,
  serializeAdminEnquiry,
} from '../../../../../lib/admin-enquiries';

export const runtime = 'nodejs';

async function authorizedId(request, params, { mutation = false } = {}) {
  const authorization = await requireAdmin(request);
  if (authorization.response) return { response: authorization.response };
  if (mutation && !isSameOriginMutation(request)) {
    return { response: adminJson({ error: 'This request could not be verified.' }, 403) };
  }

  const { id } = await params;
  if (!ADMIN_ENQUIRY_ID_PATTERN.test(id || '')) {
    return { response: adminJson({ error: 'Invalid enquiry ID.' }, 400) };
  }
  return { id };
}

export async function GET(request, context) {
  const checked = await authorizedId(request, context.params);
  if (checked.response) return checked.response;

  try {
    const db = await getDb();
    const document = await db.collection(CONTACT_COLLECTION).findOne(
      { _id: new ObjectId(checked.id) },
      { projection: ADMIN_ENQUIRY_PROJECTION }
    );
    if (!document) return adminJson({ error: 'Enquiry not found.' }, 404);
    return adminJson({ data: serializeAdminEnquiry(document, { includeMessage: true }) });
  } catch (error) {
    logAdminFailure('enquiry-detail', error);
    return adminJson({ error: 'Enquiry details are temporarily unavailable.' }, 503);
  }
}

export async function DELETE(request, context) {
  const checked = await authorizedId(request, context.params, { mutation: true });
  if (checked.response) return checked.response;

  try {
    const db = await getDb();
    const result = await db.collection(CONTACT_COLLECTION).deleteOne({ _id: new ObjectId(checked.id) });
    if (!result.deletedCount) return adminJson({ error: 'Enquiry not found.' }, 404);
    return adminJson({ ok: true });
  } catch (error) {
    logAdminFailure('enquiry-delete', error);
    return adminJson({ error: 'The enquiry could not be deleted right now.' }, 503);
  }
}
