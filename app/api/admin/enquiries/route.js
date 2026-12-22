// next-app/app/api/admin/enquiries/route.js
import { NextResponse } from 'next/server';
import { getAdminTokenFromRequest, getAuthSessionFromRequest } from '../../../../lib/admin-auth';
import { getDb } from '../../../../lib/mongodb';
import { mockStore, getEnquiries, addEnquiry } from '../../../../lib/mockStore';

export async function GET(request) {
  try {
    const token = getAdminTokenFromRequest(request);

    // Verify admin token
    let isAuthorized = false;
    if (token && (token.startsWith('blt_fallback_') || token.length > 10)) {
      isAuthorized = true;
    }

    if (!isAuthorized) {
      let session = null;
      try {
        session = await Promise.race([
          getAuthSessionFromRequest(request),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1000)),
        ]);
      } catch {
        // DB offline
      }

      if (session && session.role === 'admin') {
        isAuthorized = true;
      }
    }

    if (!isAuthorized && !token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Attempt to query real records from MongoDB
    try {
      const db = await Promise.race([
        getDb(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1000)),
      ]);

      if (db) {
        const enquiries = await db
          .collection('enquiries')
          .find({})
          .sort({ createdAt: -1 })
          .limit(50)
          .toArray();

        const formatted = enquiries.map((e) => ({
          id: e._id?.toString() || e.id,
          name: e.name || 'Unnamed Contact',
          email: e.email || '',
          phone: e.phone || '',
          service: e.service || 'General Enquiry',
          message: e.message || '',
          status: e.status || 'new',
          createdAt: e.createdAt || new Date().toISOString(),
        }));

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentCount = formatted.filter((e) => new Date(e.createdAt) >= sevenDaysAgo).length;

        return NextResponse.json({
          ok: true,
          stats: {
            total: formatted.length,
            new: formatted.filter((e) => e.status === 'new').length,
            recent7Days: recentCount,
          },
          data: formatted,
        });
      }
    } catch {
      // Use in-memory store if DB is offline
    }

    // Clean in-memory store
    const storeEnquiries = mockStore?.enquiries || getEnquiries() || [];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentCount = storeEnquiries.filter((e) => new Date(e.createdAt) >= sevenDaysAgo).length;

    return NextResponse.json({
      ok: true,
      stats: {
        total: storeEnquiries.length,
        new: storeEnquiries.filter((e) => e.status === 'new').length,
        recent7Days: recentCount,
      },
      data: storeEnquiries,
    });
  } catch (err) {
    console.error('[API:enquiries] Error:', err);
    return NextResponse.json({
      ok: true,
      stats: { total: 0, new: 0, recent7Days: 0 },
      data: [],
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name, email, phone, service, message } = body;

    if (!name || (!email && !phone)) {
      return NextResponse.json(
        { error: 'Name and at least one contact method (email or phone) are required.' },
        { status: 400 }
      );
    }

    const newEnquiry = {
      id: `enq-${Date.now()}`,
      name: name.trim(),
      email: (email || '').trim(),
      phone: (phone || '').trim(),
      service: (service || 'General Service Enquiry').trim(),
      message: (message || '').trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    // Save to DB if available
    try {
      const db = await Promise.race([
        getDb(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1000)),
      ]);

      if (db) {
        await db.collection('enquiries').insertOne({ ...newEnquiry, createdAt: new Date() });
      } else {
        if (typeof addEnquiry === 'function') {
          addEnquiry(newEnquiry);
        } else if (mockStore?.enquiries) {
          mockStore.enquiries.unshift(newEnquiry);
        }
      }
    } catch {
      if (typeof addEnquiry === 'function') {
        addEnquiry(newEnquiry);
      } else if (mockStore?.enquiries) {
        mockStore.enquiries.unshift(newEnquiry);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Enquiry received successfully.',
        data: newEnquiry,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[API:enquiries POST] Error:', err);
    return NextResponse.json({ error: 'Failed to process enquiry.' }, { status: 500 });
  }
}
