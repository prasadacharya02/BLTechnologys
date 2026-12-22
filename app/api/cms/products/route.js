import { NextResponse } from 'next/server';
import { mockStore } from '../../../../lib/mockStore';

// GET: Fetch categories and hardware products
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      categories: mockStore.categories,
      products: mockStore.products,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// POST: Add new category or product
export async function POST(request) {
  try {
    const body = await request.json();

    if (body.type === 'category') {
      if (!body.name) {
        return NextResponse.json({ success: false, message: 'Category name is required' }, { status: 400 });
      }
      if (!mockStore.categories.includes(body.name.trim())) {
        mockStore.categories.push(body.name.trim());
      }
      return NextResponse.json({ success: true, categories: mockStore.categories });
    }

    const { name, category, brand, price, specs, imageUrl } = body;
    if (!name || !category) {
      return NextResponse.json({ success: false, message: 'Product name and category are required' }, { status: 400 });
    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      brand: brand || 'OEM Certified',
      price: price || 'Contact for Quote',
      specs: specs || '',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=500&auto=format&fit=crop&q=60',
    };

    mockStore.products.unshift(newProduct);

    return NextResponse.json({
      success: true,
      message: 'Product added successfully.',
      product: newProduct,
    });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

// DELETE: Delete product
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    mockStore.products = mockStore.products.filter((p) => p.id !== id);

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
