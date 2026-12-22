import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { cookies } from 'next/headers';

/**
 * Helper to safely extract logged-in user from session cookies if available
 */
async function getAuthenticatedUser() {
  try {
    const cookieStore = await cookies();
    const sessionCookie =
      cookieStore.get('session')?.value ||
      cookieStore.get('auth_token')?.value ||
      cookieStore.get('auth_session')?.value ||
      cookieStore.get('admin_session')?.value;

    if (!sessionCookie) return null;

    // 1. Try decoding structured JSON session cookie
    try {
      const parsed = JSON.parse(decodeURIComponent(sessionCookie));
      if (parsed?.email || parsed?.userId || parsed?.id) {
        return {
          userId: parsed.userId || parsed.id || parsed._id || null,
          email: (parsed.email || '').toLowerCase().trim(),
          name: parsed.name || parsed.fullName || '',
          role: parsed.role || 'client'
        };
      }
    } catch {
      // Not JSON formatted
    }

    // 2. Try looking up session token in database
    const db = await getDatabase();
    if (db) {
      const sessionDoc = await db.collection('sessions').findOne({
        token: sessionCookie,
        expiresAt: { $gt: new Date() }
      });
      if (sessionDoc) {
        return {
          userId: sessionDoc.userId || sessionDoc.user_id || null,
          email: (sessionDoc.email || '').toLowerCase().trim(),
          name: sessionDoc.name || '',
          role: sessionDoc.role || 'client'
        };
      }
    }

    return null;
  } catch (err) {
    console.warn('[Enquiries API] Session extraction fallback:', err.message);
    return null;
  }
}

/**
 * POST /api/enquiries
 * Handles public and authenticated service requests and product quote submissions.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));

    // Normalize incoming form fields
    const name = (body.name || body.fullName || body.clientName || '').trim();
    const email = (body.email || body.clientEmail || '').trim().toLowerCase();
    const phone = (body.phone || body.contactNumber || body.phoneNumber || '').trim();
    const service = (
      body.service ||
      body.serviceName ||
      body.serviceType ||
      body.product ||
      body.productName ||
      'IT & Security Solutions'
    ).trim();
    const brand = (body.brand || body.equipment || body.preferredBrand || '').trim();
    const address = (body.address || body.location || body.city || '').trim();
    const message = (body.message || body.description || body.comments || body.notes || '').trim();

    // Check mandatory contact requirement
    if (!name && !email && !phone) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please provide at least a name and a contact phone number or email address.'
        },
        { status: 400 }
      );
    }

    // Check for authenticated client session
    const authUser = await getAuthenticatedUser();

    const clientUserId = authUser?.userId || body.client_user_id || body.userId || null;
    const clientEmail = email || authUser?.email || '';
    const clientName = name || authUser?.name || 'Valued Client';

    const now = new Date();

    const enquiryDocument = {
      name: clientName,
      email: clientEmail,
      phone: phone || '',
      service: service,
      brand: brand || 'Not specified',
      address: address || 'Not specified',
      message: message || `Service quote request for ${service}`,
      status: 'pending',
      enquiry_type: 'client_enquiry',
      client_user_id: clientUserId,
      created_at: now,
      updated_at: now
    };

    const db = await getDatabase();
    let insertedId = null;

    if (db) {
      const result = await db.collection('contacts').insertOne(enquiryDocument);
      insertedId = result.insertedId;
    } else {
      console.warn('[Enquiries API] MongoDB not connected, processed in fallback mode.');
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Your service request has been submitted successfully. Our team will contact you shortly.',
        enquiryId: insertedId,
        enquiry: {
          ...enquiryDocument,
          _id: insertedId
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Enquiries API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'An unexpected error occurred while saving your request.'
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/enquiries
 * Returns enquiry records for the active client or administrator
 */
export async function GET(request) {
  try {
    const authUser = await getAuthenticatedUser();

    if (!authUser) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    if (!db) {
      return NextResponse.json(
        { success: true, enquiries: [] },
        { status: 200 }
      );
    }

    let query = {};
    if (authUser.role !== 'admin') {
      // Clients only see their own requests
      query = {
        $or: [
          { client_user_id: authUser.userId },
          { email: authUser.email }
        ]
      };
    }

    const enquiries = await db
      .collection('contacts')
      .find(query)
      .sort({ created_at: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json(
      { success: true, enquiries },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Enquiries GET Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch enquiries' },
      { status: 500 }
    );
  }
}
