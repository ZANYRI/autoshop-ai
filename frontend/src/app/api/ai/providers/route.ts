import { NextRequest, NextResponse } from 'next/server';

function getPerplexicaUrl() {
  return process.env.PERPLEXICA_URL || 'http://perplexica:3000';
}

export async function GET(request: NextRequest) {
  const perplexicaUrl = getPerplexicaUrl();
  const target = new URL(`${perplexicaUrl}/api/providers`);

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
  } catch (error) {
    console.error('Error fetching providers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch providers' },
      { status: 500 }
    );
  }
}