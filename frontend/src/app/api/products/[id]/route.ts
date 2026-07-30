import { NextRequest, NextResponse } from 'next/server';

function getBackendUrl() {
  return process.env.INTERNAL_API_URL || 'http://backend:4000';
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const backendUrl = getBackendUrl();

  try {
    const response = await fetch(`${backendUrl}/products/${id}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    const body = await response.text();

    return new NextResponse(body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
      },
    });
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach backend product API.' },
      { status: 502 },
    );
  }
}
