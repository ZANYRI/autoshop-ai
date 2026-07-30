import Link from 'next/link';

interface Product {
  id: number;
  name: string;
  price: string | number;
  manufacturer?: { name: string };
  category?: { name: string };
}

const formatPrice = (price: string | number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

async function searchProducts(query: string): Promise<Product[]> {
  if (!query) {
    return [];
  }

  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${base}/api/products?search=${encodeURIComponent(query)}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.products || [];
  } catch {
    return [];
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || '').trim();
  const products = await searchProducts(query);

  return (
    <div className="shell rounded-[32px] px-6 py-10 sm:px-8">
      <p className="eyebrow text-xs text-brand">Поиск</p>
      <h1 className="mt-3 text-3xl font-bold text-foreground">
        Результаты по запросу &quot;{query}&quot;
      </h1>
      {!query ? (
        <p className="mt-6 text-muted">Введите артикул, название детали или модель автомобиля.</p>
      ) : products.length === 0 ? (
        <p className="mt-6 text-muted">По вашему запросу ничего не найдено.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <div key={product.id} className="rounded-[28px] border border-line bg-surface-strong p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-muted">
                {product.category?.name ?? 'Категория'}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-foreground">{product.name}</h3>
              <p className="mt-2 text-sm text-muted">
                {product.manufacturer?.name ?? 'Производитель'}
              </p>
              <p className="mt-4 text-2xl font-bold text-brand">{formatPrice(product.price)}</p>
              <Link
                href={`/products/${product.id}`}
                className="mt-5 inline-block text-sm font-semibold text-brand hover:text-brand-strong"
              >
                Открыть карточку
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
