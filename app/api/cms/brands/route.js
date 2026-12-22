import { NextResponse } from 'next/server';
import { mockStore } from '../../../../lib/mockStore';

// GET: Public & Admin fetch all partner brands
export async function GET() {
  try {
    return NextResponse.json({ success: true, brands: mockStore.brands });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// POST: Admin adds a new partner brand
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, category, logoUrl } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Brand name is required.' },
        { status: 400 }
      );
    }

    const newBrand = {
      id: `br-${Date.now()}`,
      name: name.trim(),
      category: category || 'Security & Hardware',
      logoUrl:
        logoUrl ||
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=60',
      active: true,
    };

    mockStore.brands.unshift(newBrand);

    return NextResponse.json({
      success: true,
      message: 'Brand added successfully.',
      brand: newBrand,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// DELETE: Admin deletes a brand
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    mockStore.brands = mockStore.brands.filter((b) => b.id !== id);

    return NextResponse.json({ success: true, message: 'Brand deleted successfully.' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
