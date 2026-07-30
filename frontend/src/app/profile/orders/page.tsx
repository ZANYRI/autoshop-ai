'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Order {
  id: number;
  orderDate: string;
  status: string;
  totalAmount: number;
  paymentStatus: string;
  items: Array<{
    product: { name: string };
    quantity: number;
    priceAtTime: number;
  }>;
  address: { city: string; street: string };
}

const statusLabels: Record<string, string> = {
  pending: 'Ожидает',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

const paymentStatusLabels: Record<string, string> = {
  unpaid: 'Не оплачено',
  paid: 'Оплачено',
  refunded: 'Возвращено',
};

export default function ProfileOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(Array.isArray(data) ? data : data.orders || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white shadow-sm border border-slate-200">
        <span className="text-slate-500">Загрузка заказов...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] shell p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Мои заказы</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Просмотрите историю заказов, статусы доставки и детали каждого заказа.
            </p>
          </div>
          <div className="rounded-3xl bg-white/10 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-slate-900/20">
            Всего заказов: {orders.length}
          </div>
        </div>
      </section>

      {orders.length === 0 ? (
        <div className="rounded-[28px] bg-surface border border-line p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-lg font-semibold text-white">Заказов пока нет</p>
          <p className="mt-2 text-sm text-slate-400">Вы можете начать покупки и ваш первый заказ появится здесь.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article key={order.id} className="overflow-hidden rounded-[28px] bg-surface border border-line shadow-[var(--shadow-soft)]">
              <div className="bg-white/5 px-6 py-5 sm:px-8 sm:py-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Заказ #{order.id}</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {new Date(order.orderDate).toLocaleString('ru-RU')}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-3xl bg-white/5 px-4 py-2 text-sm font-medium text-white">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        order.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-700'
                          : order.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {statusLabels[order.status] || order.status}
                    </span>
                    <span className="text-slate-400">{Number(order.totalAmount).toLocaleString('ru-RU')} ₽</span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-6 sm:px-8">
                <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Товары</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-300">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between rounded-2xl bg-white/5 p-3">
                          <span>{item.product.name} × {item.quantity}</span>
                          <span>{Number(item.priceAtTime).toLocaleString('ru-RU')} ₽</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Адрес доставки</p>
                      <p className="mt-2 text-sm text-slate-300">{order.address.city}, {order.address.street}</p>
                    </div>
                    <div className="rounded-3xl bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Статус оплаты</p>
                      <p className="mt-2 text-sm text-slate-300">{paymentStatusLabels[order.paymentStatus] || order.paymentStatus}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 text-right">
                  <Link href={`/profile/orders/${order.id}`} className="inline-flex rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
                    Подробнее
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
