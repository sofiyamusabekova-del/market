import { NextRequest, NextResponse } from 'next/server';
import { createServerOrder } from '@/lib/order-api';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    // Shape is checked field by field inside createServerOrder (validateInput)
    const result = await createServerOrder(body as Parameters<typeof createServerOrder>[0]);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, order: result.order });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ success: false, error: 'Server error creating order' }, { status: 500 });
  }
}
