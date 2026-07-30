import { NextRequest, NextResponse } from 'next/server';

const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:4000';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');

  if (!authHeader) {
    return NextResponse.json({ message: 'Не авторизован' }, { status: 401 });
  }

  try {
    const meResponse = await fetch(`${backendUrl}/users/me`, {
      headers: { Authorization: authHeader },
      cache: 'no-store',
    });

    if (!meResponse.ok) {
      const body = await meResponse.text();
      return new NextResponse(body, {
        status: meResponse.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const me = await meResponse.json();
    const userId = me?.id;

    const response = await fetch(`${backendUrl}/reviews/user/${userId}`, {
      headers: { Authorization: authHeader },
      cache: 'no-store',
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
