'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    articleNumber: string;
    price: number;
    stockQuantity: number;
    manufacturer: string;
    image: string;
  };
}

export default function ProfileCartPage() {
  const [cart, setCart] = useState<{ items: CartItem[]; total: number; itemCount: number } | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setCart(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    try {
      await fetch(`/api/cart/items/${itemId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ quantity }),
      });
      fetchCart();
    } catch (e) {
      console.error(e);
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      await fetch(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      fetchCart();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[24px] border border-line bg-surface p-6 text-sm text-muted shadow-[var(--shadow-soft)]">
        Загрузка корзины...
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="rounded-[28px] border border-line bg-surface p-7 shadow-[var(--shadow-soft)]">
        <h1 className="text-2xl font-semibold text-foreground">Корзина</h1>
        <p className="mt-2 text-sm text-muted">Ваша корзина пуста. Добавьте детали, и они появятся здесь.</p>
        <Link
          href="/catalog"
          className="mt-5 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          Вернуться к покупкам
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-foreground">Корзина</h1>

      <div className="overflow-hidden rounded-[28px] border border-line bg-surface shadow-[var(--shadow-soft)]">
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-4 border-b border-line/80 p-5 last:border-b-0"
          >
            <div className="h-20 w-20 overflow-hidden rounded-2xl border border-line bg-[#211d19] flex items-center justify-center">
              {item.product.image ? (
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl">📦</span>
              )}
            </div>

            <div className="min-w-[220px] flex-1">
              <Link href={`/products/${item.product.id}`} className="font-semibold text-foreground transition hover:text-brand">
                {item.product.name}
              </Link>
              <p className="mt-1 text-xs text-muted">Артикул: {item.product.articleNumber}</p>
              <p className="text-xs text-muted">Бренд: {item.product.manufacturer}</p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-line bg-[#211d19] px-2 py-1">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-[#f5efe6] transition hover:border-brand hover:text-brand"
              >
                -
              </button>
              <span className="w-8 text-center text-sm font-semibold text-[#f5efe6]">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= item.product.stockQuantity}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-[#f5efe6] transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
              >
                +
              </button>
            </div>

            <div className="ml-auto text-right">
              <p className="text-lg font-semibold text-foreground">
                {(item.product.price * item.quantity).toLocaleString('ru-RU')} ₽
              </p>
              <p className="text-xs text-muted">{item.product.price.toLocaleString('ru-RU')} ₽ за шт.</p>
            </div>

            <button
              onClick={() => removeItem(item.id)}
              className="rounded-full border border-red-300/60 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Удалить
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-5 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-muted">
          Товаров: <span className="font-semibold text-foreground">{cart.itemCount}</span>
          <div className="mt-1 text-2xl font-bold text-foreground">
            Итого: {cart.total.toLocaleString('ru-RU')} ₽
          </div>
        </div>
        <Link
          href="/checkout"
          className="inline-flex items-center justify-center rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
        >
          Оформить заказ
        </Link>
      </div>
    </div>
  );
}