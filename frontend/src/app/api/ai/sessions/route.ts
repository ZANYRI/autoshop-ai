import { NextRequest, NextResponse } from 'next/server';

const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:4000';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    const headers: Record<string, string> = {};
    if (authHeader) headers['Authorization'] = authHeader;

    const response = await fetch(`${backendUrl}/ai/sessions`, {
      headers,
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('AI sessions proxy error:', error);
    return NextResponse.json({ message: 'Ошибка сервера' }, { status: 500 });
  }
}
