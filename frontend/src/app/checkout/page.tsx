'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    articleNumber: string;
    price: number;
  };
}

interface Address {
  id: number;
  city: string;
  street: string;
  house?: string;
  apartment?: string;
  postalCode?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cart, setCart] = useState<{ items: CartItem[]; total: number } | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    const load = async () => {
      try {
        setLoading(true);

        const [cartRes, addrRes] = await Promise.all([
          fetch('/api/cart', {
            credentials: 'include',
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/users/me/addresses', {
            credentials: 'include',
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!cartRes.ok) throw new Error('Не удалось загрузить корзину');
        if (!addrRes.ok) throw new Error('Не удалось загрузить адреса');

        const cartData = await cartRes.json();
        const addrData = await addrRes.json();

        setCart(cartData);
        setAddresses(addrData || []);
        if (Array.isArray(addrData) && addrData.length > 0) {
          setSelectedAddressId(addrData[0].id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const checkoutItems = useMemo(
    () => (cart?.items || []).map((i) => ({ productId: i.product.id, quantity: i.quantity })),
    [cart],
  );

  const placeOrder = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    if (!selectedAddressId) {
      setError('Выберите адрес доставки');
      return;
    }

    if (!cart || cart.items.length === 0) {
      setError('Корзина пуста');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          addressId: selectedAddressId,
          items: checkoutItems,
        }),
      });

      if (!orderRes.ok) {
        const data = await orderRes.json().catch(() => ({ message: 'Ошибка оформления заказа' }));
        throw new Error(data.message || 'Ошибка оформления заказа');
      }

      router.push('/profile/orders');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка оформления заказа');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-[24px] border border-line bg-surface p-6 text-sm text-muted shadow-[var(--shadow-soft)]">
          Загрузка данных для оформления заказа...
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-[24px] border border-red-300/60 bg-red-50/80 p-6 text-sm text-red-700">
          Ошибка: {error}
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-[28px] border border-line bg-surface p-7 shadow-[var(--shadow-soft)]">
          <h1 className="mb-3 text-2xl font-semibold text-foreground">Оформление заказа</h1>
          <p className="mb-4 text-sm text-muted">Корзина пуста</p>
          <Link
            href="/catalog"
            className="inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            Вернуться в каталог
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-semibold text-foreground">Оформление заказа</h1>

      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 text-lg font-semibold text-foreground">1. Адрес доставки</h2>
        {addresses.length === 0 ? (
          <div>
            <p className="mb-3 text-sm text-muted">Нет сохранённых адресов доставки.</p>
            <Link
              href="/profile/addresses?from=checkout&openForm=1"
              className="inline-flex rounded-full border border-line bg-surface-strong px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
            >
              Добавить адрес
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map((address) => (
              <label
                key={address.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                  selectedAddressId === address.id
                    ? 'border-brand bg-surface-strong shadow-sm'
                    : 'border-line bg-surface-strong hover:border-brand/50'
                }`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddressId === address.id}
                  onChange={() => setSelectedAddressId(address.id)}
                  className="mt-0.5 accent-[var(--brand)]"
                />
                <span className="text-sm text-foreground">
                  {[address.city, address.street, address.house, address.apartment, address.postalCode]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 text-lg font-semibold text-foreground">2. Состав заказа</h2>
        <div className="space-y-3">
          {cart.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-line bg-surface-strong px-4 py-3">
              <div>
                <p className="font-medium text-foreground">{item.product.name}</p>
                <p className="text-xs text-muted">{item.product.articleNumber}</p>
                <p className="text-xs text-muted">Количество: {item.quantity}</p>
              </div>
              <p className="text-lg font-semibold text-foreground">{(item.product.price * item.quantity).toLocaleString('ru-RU')} ₽</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-3 text-lg font-semibold text-foreground">3. Подтверждение</h2>
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-muted">Итого к оплате</span>
          <span className="text-3xl font-bold text-foreground">{cart.total.toLocaleString('ru-RU')} ₽</span>
        </div>
        {error && <p className="mb-3 rounded-xl border border-red-300/60 bg-red-50/80 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          type="button"
          onClick={placeOrder}
          disabled={submitting || addresses.length === 0}
          className="inline-flex items-center justify-center rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Оформление...' : 'Подтвердить заказ'}
        </button>
      </section>
    </div>
  );
}
