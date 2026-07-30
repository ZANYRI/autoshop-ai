import { NextRequest, NextResponse } from 'next/server';

function getBackendUrl() {
  return process.env.INTERNAL_API_URL || 'http://backend:4000';
}

export async function GET(request: NextRequest) {
  const backendUrl = getBackendUrl();
  const target = new URL(`${backendUrl}/products`);

  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });

  try {
    const response = await fetch(target.toString(), {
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
      { message: 'Unable to reach backend products API.' },
      { status: 502 },
    );
  }
}
