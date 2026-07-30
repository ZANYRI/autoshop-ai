import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductReviews } from '@/components/ProductReviews';
import { AddToCartButton, BuyNowButton, WishlistButton } from './AddToCartButton';

type Product = {
  id: number;
  name: string;
  description?: string;
  price: string | number;
  stockQuantity: number;
  articleNumber?: string;
  manufacturer?: { name: string; country?: string };
  category?: { name: string };
  aiSummary?: { aiConclusion?: string | null } | null;
};

const formatPrice = (price: string | number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

async function getProduct(id: string): Promise<Product | null> {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${base}/api/products/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="shell rounded-[36px] px-6 py-10 sm:px-8">
          <p className="eyebrow text-xs text-brand">Карточка товара</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">{product.name}</h1>
          <p className="mt-4 text-sm leading-7 text-muted">
            {product.description || 'Подробное описание появится здесь, когда оно будет добавлено в каталог.'}
          </p>
        </section>

        <section className="shell rounded-[36px] px-6 py-10 sm:px-8">
          <div className="space-y-4">
            <p className="text-4xl font-bold text-brand">{formatPrice(product.price)}</p>
            <p className="text-sm text-muted">
              {product.stockQuantity > 0 ? 'Товар в наличии и готов к отгрузке.' : 'Сейчас доступен под заказ.'}
            </p>
            <div className="space-y-3 text-sm text-muted">
              <p><span className="font-semibold text-foreground">Артикул:</span> {product.articleNumber || 'Не указан'}</p>
              <p><span className="font-semibold text-foreground">Категория:</span> {product.category?.name || 'Не указана'}</p>
              <p><span className="font-semibold text-foreground">Производитель:</span> {product.manufacturer?.name || 'Не указан'}</p>
            </div>
            <Link
              href="/catalog"
              className="mt-4 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Вернуться в каталог
            </Link>
            <div className="mt-3 flex flex-wrap gap-3">
              <AddToCartButton productId={product.id} disabled={product.stockQuantity <= 0} />
              <BuyNowButton productId={product.id} disabled={product.stockQuantity <= 0} />
              <WishlistButton productId={product.id} />
              <Link
                href="/cart"
                className="inline-block rounded-full border border-line bg-surface-strong px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
              >
                Корзина
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className="shell rounded-[28px] px-5 py-6">
        <p className="eyebrow text-xs text-brand mb-3">AI Мнение</p>
        <p className="text-sm text-muted leading-7">
          {product.aiSummary?.aiConclusion || 'AI мнение пока не заполнено. Администратор может обновить его в панели управления.'}
        </p>
      </section>

      <ProductReviews productId={product.id} />
    </div>
  );
}
