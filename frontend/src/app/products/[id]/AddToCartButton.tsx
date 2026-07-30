'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

async function addItemToCart(productId: number) {
  const token = localStorage.getItem('token');
  if (!token) {
    return { ok: false, needAuth: true, message: 'Требуется авторизация' };
  }

  const response = await fetch('/api/cart/items', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ productId, quantity: 1 }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: 'Ошибка добавления в корзину' }));
    return { ok: false, needAuth: false, message: data.message || 'Ошибка добавления в корзину' };
  }

  return { ok: true, needAuth: false, message: 'Товар добавлен в корзину' };
}

export function AddToCartButton({ productId, disabled }: { productId: number; disabled?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const addToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await addItemToCart(productId);
      if (!result.ok) {
        throw new Error(result.message);
      }
      setMessage(result.message);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Ошибка добавления в корзину');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={addToCart}
        disabled={loading || disabled}
        className="inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-50"
      >
        {loading ? 'Добавление...' : disabled ? 'Нет в наличии' : 'Добавить в корзину'}
      </button>
      {message && <p className="text-xs text-muted mt-2">{message}</p>}
    </div>
  );
}

export function BuyNowButton({ productId, disabled }: { productId: number; disabled?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const buyNow = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      const result = await addItemToCart(productId);
      if (!result.ok) {
        throw new Error(result.message);
      }
      router.push('/checkout');
    } catch (e) {
      setIsError(true);
      setMessage(e instanceof Error ? e.message : 'Ошибка перехода к оформлению');
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={buyNow}
        disabled={loading || disabled}
        className="inline-block rounded-full border border-line bg-surface-strong px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
      >
        {loading ? 'Переход...' : disabled ? 'Нет в наличии' : 'Купить сейчас'}
      </button>
      {message && (
        <p className={`text-xs mt-2 ${isError ? 'text-red-600' : 'text-muted'}`}>{message}</p>
      )}
    </div>
  );
}

export function WishlistButton({ productId }: { productId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const addToWishlist = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    setLoading(true);
    setMessage(null);
    setIsError(false);

    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ message: 'Ошибка добавления в избранное' }));
        throw new Error(data.message || 'Ошибка добавления в избранное');
      }

      setMessage('Товар добавлен в избранное');
    } catch (e) {
      setIsError(true);
      setMessage(e instanceof Error ? e.message : 'Ошибка добавления в избранное');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={addToWishlist}
        disabled={loading}
        className="inline-block rounded-full border border-line bg-surface-strong px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
      >
        {loading ? 'Добавление...' : 'В избранное'}
      </button>
      {message && <p className={`mt-2 text-xs ${isError ? 'text-red-600' : 'text-muted'}`}>{message}</p>}
    </div>
  );
}
