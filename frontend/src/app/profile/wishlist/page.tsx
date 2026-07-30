'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface WishlistItem {
  id: number;
  addedAt: string;
  product: {
    id: number;
    name: string;
    articleNumber: string;
    price: number;
    stockQuantity: number;
    manufacturer: { id: number; name: string; country?: string | null };
    category: { name: string };
    images: Array<{ url: string; isPrimary: boolean }>;
  };
}

export default function ProfileWishlistPage() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setWishlist(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (id: number) => {
    try {
      await fetch(`/api/wishlist/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setWishlist(wishlist.filter((item) => item.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white shadow-sm border border-slate-200">
        <span className="text-slate-500">Загрузка избранного...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] shell p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Избранное</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Список товаров, которые вы сохранили. Удаляйте лишние и переходите к покупке одним кликом.
            </p>
          </div>
          <div className="rounded-3xl bg-white/10 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-slate-900/20">
            Товаров: {wishlist.length}
          </div>
        </div>
      </section>

      {wishlist.length === 0 ? (
        <div className="rounded-[28px] bg-surface border border-line p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-lg font-semibold text-white">Список избранного пуст</p>
          <p className="mt-2 text-sm text-slate-400">Добавляйте товары в избранное и они будут сохраняться здесь.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {wishlist.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-[28px] bg-surface border border-line shadow-[var(--shadow-soft)]">
              <div className="h-56 bg-slate-950/40">
                {item.product.images[0]?.url ? (
                  <img src={item.product.images[0].url} alt={item.product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl">📦</div>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-white">{item.product.name}</p>
                    <p className="mt-2 text-sm text-slate-400">{item.product.manufacturer?.name || 'Производитель не указан'}</p>
                  </div>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                    {item.product.category.name}
                  </span>
                </div>

                <div className="mt-4 grid gap-2 text-sm text-slate-300">
                  <div className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2">
                    <span>Артикул</span>
                    <span>{item.product.articleNumber}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2">
                    <span>Наличие</span>
                    <span>{item.product.stockQuantity > 0 ? 'В наличии' : 'Нет в наличии'}</span>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <p className="text-2xl font-semibold text-white">{Number(item.product.price).toLocaleString('ru-RU')} ₽</p>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/products/${item.product.id}`} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">
                      Смотреть
                    </Link>
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="rounded-full border border-line bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
