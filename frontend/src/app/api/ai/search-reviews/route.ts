import { NextRequest, NextResponse } from 'next/server';

const backendUrl = process.env.INTERNAL_API_URL || 'http://backend:4000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    const response = await fetch(`${backendUrl}/ai/search-reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(60000),
    });

    const responseBody = await response.text();
    return new NextResponse(responseBody, {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return NextResponse.json(
      { recommendation: 'Не удалось получить AI-резюме', error: 'timeout' },
      { status: 504 },
    );
  }
}
