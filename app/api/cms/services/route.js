import { NextResponse } from 'next/server';
import { mockStore } from '../../../../lib/mockStore';

// GET: Public & Admin fetch all dynamic services
export async function GET() {
  try {
    return NextResponse.json({ success: true, services: mockStore.services });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// POST: Admin creates a new service type
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, category, description } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: 'Title and description are required.' },
        { status: 400 }
      );
    }

    const newService = {
      id: `srv-${Date.now()}`,
      title: title.trim(),
      category: category || 'General Tech',
      description: description.trim(),
      active: true,
    };

    mockStore.services.unshift(newService);

    return NextResponse.json({
      success: true,
      message: 'Service added successfully.',
      service: newService,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// DELETE: Admin removes a service type
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    mockStore.services = mockStore.services.filter((s) => s.id !== id);

    return NextResponse.json({ success: true, message: 'Service removed successfully.' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
