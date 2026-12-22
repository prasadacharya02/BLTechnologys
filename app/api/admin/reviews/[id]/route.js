
import { ObjectId } from 'mongodb';
import { getDb } from '../../../../../lib/mongodb';
import {
  adminJson,
  isSameOriginMutation,
  logAdminFailure,
  readBoundedJson,
  requireAdmin,
} from '../../../../../lib/admin-api';
import { REVIEW_COLLECTION } from '../../../../../lib/reviews';

export const runtime = 'nodejs';

const MAX_ACTION_BODY_BYTES = 1024;

async function authorizeMutation(request) {
  const authorization = await requireAdmin(request);
  if (authorization.response) return authorization.response;

  if (!isSameOriginMutation(request)) {
    return adminJson({ error: 'This request could not be verified.' }, 403);
  }

  return null;
}

export async function PATCH(request, { params }) {
  const authorizationError = await authorizeMutation(request);
  if (authorizationError) return authorizationError;

  const parsed = await readBoundedJson(request, MAX_ACTION_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const body = parsed.body;

  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    !['approved', 'rejected'].includes(body.status)
  ) {
    return adminJson({ error: 'Choose a valid review status.' }, 400);
  }

  try {
    const { id } = await params;

    if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id) || !ObjectId.isValid(id)) {
      return adminJson({ error: 'Invalid review ID.' }, 400);
    }

    const db = await getDb();
    const result = await db.collection(REVIEW_COLLECTION).updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: body.status,
          updated_at: new Date(),
        },
      }
    );

    if (!result.matchedCount) {
      return adminJson({ error: 'Review not found.' }, 404);
    }

    return adminJson({
      message: body.status === 'approved'
        ? 'Review approved successfully.'
        : 'Review rejected successfully.',
      status: body.status,
    });
  } catch (error) {
    logAdminFailure('admin-review-update', error);
    return adminJson({ error: 'The review status could not be updated.' }, 503);
  }
}

export async function DELETE(request, { params }) {
  const authorizationError = await authorizeMutation(request);
  if (authorizationError) return authorizationError;

  try {
    const { id } = await params;

    if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id) || !ObjectId.isValid(id)) {
      return adminJson({ error: 'Invalid review ID.' }, 400);
    }

    const db = await getDb();
    const result = await db.collection(REVIEW_COLLECTION).deleteOne({
      _id: new ObjectId(id),
    });

    if (!result.deletedCount) {
      return adminJson({ error: 'Review not found.' }, 404);
    }

    return adminJson({ message: 'Review deleted successfully.' });
  } catch (error) {
    logAdminFailure('admin-review-delete', error);
    return adminJson({ error: 'The review could not be deleted.' }, 503);
  }
}
