'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

interface ProductCardProps {
  id: number;
  name: string;
  price: string | number;
  description?: string;
  image?: string;
  rating?: number;
  inStock: boolean;
}

export function ProductCard({
  id,
  name,
  price,
  description,
  image,
  rating,
  inStock,
}: ProductCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const formattedPrice = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

  const handleAddToCart = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 500);
  };

  return (
    <article className="group overflow-hidden rounded-[28px] border border-line bg-surface-strong/90 shadow-[0_18px_40px_rgba(50,34,20,0.08)] transition-transform transition-shadow hover:-translate-y-1 hover:shadow-[0_24px_56px_rgba(50,34,20,0.16)]">
      {image && (
        <div className="relative h-48 w-full bg-stone-100">
          <Image src={image} alt={name} fill className="object-cover" />
        </div>
      )}

      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            {inStock ? 'В наличии' : 'Под заказ'}
          </span>
          {rating && (
            <div className="rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-foreground">
              {rating.toFixed(1)} / 5
            </div>
          )}
        </div>

        <Link href={`/products/${id}`}>
          <h3 className="mb-2 text-xl font-semibold text-foreground transition-colors group-hover:text-brand">
            {name}
          </h3>
        </Link>

        {description && (
          <p className="mb-5 line-clamp-3 text-sm leading-6 text-muted">{description}</p>
        )}

        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Цена</p>
            <span className="text-3xl font-bold text-brand">{formattedPrice}</span>
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            Артикул #{String(id).padStart(4, '0')}
          </p>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!inStock || isLoading}
          className="w-full rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
        >
          {!inStock ? 'Нет в наличии' : isLoading ? 'Добавляем...' : 'В корзину'}
        </button>
      </div>
    </article>
  );
}
