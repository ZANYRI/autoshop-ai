import Link from 'next/link';

type Product = {
  id: number;
  name: string;
  price: string | number;
  description?: string;
  stockQuantity: number;
};

const formatPrice = (price: string | number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

async function getProducts(): Promise<Product[]> {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${base}/api/products?limit=12`, {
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

export default async function CatalogPage() {
  const products = await getProducts();

  return (
    <div className="space-y-8">
      <section className="shell rounded-[36px] px-6 py-10 sm:px-8">
        <p className="eyebrow text-xs text-brand">Каталог</p>
        <h1 className="mt-3 text-4xl font-bold text-foreground">Запчасти в наличии и под заказ</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
          Просматривайте доступные позиции, открывайте карточки товаров и уточняйте совместимость
          перед заказом.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.id}`}
            className="rounded-[28px] border border-line bg-surface-strong p-5 transition-transform hover:-translate-y-1"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Артикул #{String(product.id).padStart(4, '0')}
            </p>
            <h2 className="mt-3 text-xl font-semibold text-foreground">{product.name}</h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{product.description}</p>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-2xl font-bold text-brand">{formatPrice(product.price)}</span>
              <span className="text-xs uppercase tracking-[0.18em] text-muted">
                {product.stockQuantity > 0 ? 'В наличии' : 'Под заказ'}
              </span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
