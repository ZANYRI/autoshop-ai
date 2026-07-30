import { NextRequest, NextResponse } from 'next/server';

function getBackendUrl() {
  return process.env.INTERNAL_API_URL || 'http://autoparts_backend:4000';
}

interface ShopProduct {
  source: string;
  url: string;
  title: string;
  price?: number;
  availability?: string;
  imageUrl?: string;
}

async function searchShopProducts(query: string): Promise<ShopProduct[]> {
  const backendUrl = getBackendUrl();
  
  try {
    const response = await fetch(`${backendUrl}/products/search?q=${encodeURIComponent(query)}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    
    if (!response.ok) return [];
    
    const data = await response.json();
    return data.results?.filter((r: ShopProduct) => r.source === 'shop') || [];
  } catch {
    return [];
  }
}

async function searchMarketplaces(query: string): Promise<ShopProduct[]> {
  const backendUrl = getBackendUrl();
  
  try {
    const response = await fetch(`${backendUrl}/products/search?q=${encodeURIComponent(query)}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15000),
    });
    
    if (!response.ok) {
      return [];
    }
    
    const data = await response.json();
    const marketplaceSources = ['ozon', 'wildberries', 'yula', 'exist', 'drom', 'avito'];
    return data.results?.filter((r: ShopProduct) => marketplaceSources.includes(r.source)) || [];
  } catch (error) {
    console.warn('Marketplace search error:', error);
    return [];
  }
}

export async function POST(request: NextRequest) {
  const rawText = await request.text();
  
  if (!rawText || rawText.length < 5) {
    return NextResponse.json({ error: 'Empty body' }, { status: 400 });
  }
  
  let body: any = {};
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const query = body.query || '';

  let shopProducts: ShopProduct[] = [];
  let marketplaceProducts: ShopProduct[] = [];
  
  try {
    [shopProducts, marketplaceProducts] = await Promise.all([
      searchShopProducts(query),
      searchMarketplaces(query),
    ]);
  } catch (e) {
    console.warn('Search error:', e);
  }

  const response = {
    message: `Нашёл ${shopProducts.length} товаров в магазине и ${marketplaceProducts.length} на маркетплейсах по запросу "${query}". Смотрите результаты справа.`,
    shopProducts,
    marketplaceProducts,
  };

  return NextResponse.json(response);
}