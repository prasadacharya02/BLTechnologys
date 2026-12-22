import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '../../../lib/mongodb';
import { getServiceRequests, addServiceRequest, updateServiceRequest, getTechnicians } from '../../../lib/mockStore';

// Fast DB race helper
async function getDbWithTimeout(ms = 1200) {
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DB Timeout')), ms)
    );
    const db = await Promise.race([getDb(), timeoutPromise]);
    return db;
  } catch (err) {
    return null;
  }
}

// GET: Fetch service requests (supports filter by ?email= or ?ticketId=)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const ticketId = searchParams.get('ticketId');

    const db = await getDbWithTimeout(1200);
    if (db) {
      try {
        const query = {};
        if (email) query.email = email;
        if (ticketId) query.ticketId = ticketId;

        const requests = await db
          .collection('service_requests')
          .find(query)
          .sort({ createdAt: -1 })
          .limit(100)
          .toArray();

        // Also return available field technicians for admin assignment
        const technicians = await db.collection('technicians').find({}).toArray();

        return NextResponse.json({
          success: true,
          requests,
          technicians: technicians.length > 0 ? technicians : getTechnicians()
        });
      } catch (err) {
        // Fallback to memory store
      }
    }

    let memoryRequests = getServiceRequests();
    if (email) {
      memoryRequests = memoryRequests.filter((r) => r.email === email);
    }
    if (ticketId) {
      memoryRequests = memoryRequests.filter((r) => r.ticketId === ticketId);
    }

    return NextResponse.json({
      success: true,
      requests: memoryRequests,
      technicians: getTechnicians()
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST: Create a new service request ticket
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      clientId,
      clientName,
      email,
      phone,
      company,
      address,
      category,
      serviceType,
      priority,
      gpsCoordinates,
      googleMapsLink,
      description,
      attachments
    } = body;

    if (!clientName || !email || !phone || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `BLT-SR-${year}-${randomDigits}`;

    const newTicket = {
      ticketId,
      clientId: clientId || 'guest',
      clientName,
      email,
      phone,
      company: company || 'Individual Client',
      address: address || '',
      category: category || 'New Enquiry',
      serviceType: serviceType || 'General Service',
      priority: priority || 'Medium',
      gpsCoordinates: gpsCoordinates || null,
      googleMapsLink: googleMapsLink || null,
      description,
      attachments: Array.isArray(attachments) ? attachments : [],
      status: 'Pending Assignment',
      assignedTechnician: null,
      adminNotes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const db = await getDbWithTimeout(1200);
    if (db) {
      try {
        const result = await db.collection('service_requests').insertOne({ ...newTicket });
        newTicket._id = result.insertedId;
        return NextResponse.json({ success: true, ticketId, data: newTicket }, { status: 201 });
      } catch (dbErr) {
        // Fallback to memory store
      }
    }

    addServiceRequest(newTicket);
    return NextResponse.json({ success: true, ticketId, data: newTicket }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create service ticket' },
      { status: 500 }
    );
  }
}

// PATCH: Update ticket status and assign field technician (Admin Action)
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { ticketId, status, assignedTechnician, adminNotes } = body;

    if (!ticketId) {
      return NextResponse.json(
        { success: false, error: 'ticketId is required' },
        { status: 400 }
      );
    }

    const updateFields = {
      updatedAt: new Date().toISOString()
    };
    if (status !== undefined) updateFields.status = status;
    if (assignedTechnician !== undefined) updateFields.assignedTechnician = assignedTechnician;
    if (adminNotes !== undefined) updateFields.adminNotes = adminNotes;

    const db = await getDbWithTimeout(1200);
    if (db) {
      try {
        const result = await db.collection('service_requests').updateOne(
          { ticketId },
          { $set: updateFields }
        );
        if (result.matchedCount > 0) {
          return NextResponse.json({ success: true, message: 'Ticket updated successfully' });
        }
      } catch (dbErr) {
        // Fallback to memory store
      }
    }

    // Memory store update
    const updated = updateServiceRequest(ticketId, updateFields);
    return NextResponse.json({
      success: true,
      message: 'Ticket updated successfully (in-memory)',
      ticket: updated
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to update ticket' },
      { status: 500 }
    );
  }
}
