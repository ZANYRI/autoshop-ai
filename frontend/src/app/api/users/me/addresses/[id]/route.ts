import { NextRequest, NextResponse } from 'next/server';

const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:4000';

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
    const response = await fetch(`${backendUrl}/users/me/addresses/${id}`, {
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
