import { NextRequest, NextResponse } from 'next/server';

const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:4000';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authHeader = request.headers.get('authorization');

  if (!authHeader) {
    return NextResponse.json({ message: 'Не авторизован' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.text();

    const response = await fetch(`${backendUrl}/cart/items/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body,
    });

    const responseBody = await response.text();
    return new NextResponse(responseBody, {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return NextResponse.json({ message: 'Сервер недоступен' }, { status: 502 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authHeader = _request.headers.get('authorization');

  if (!authHeader) {
    return NextResponse.json({ message: 'Не авторизован' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const response = await fetch(`${backendUrl}/cart/items/${id}`, {
      method: 'DELETE',
      headers: { Authorization: authHeader },
    });

    const body = await response.text();
    return new NextResponse(body, {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return NextResponse.json({ message: 'Сервер недоступен' }, { status: 502 });
  }
}
