'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

interface OrderItem {
  product: { id: number; name: string; articleNumber?: string };
  quantity: number;
  priceAtTime: number;
}

interface OrderDetails {
  id: number;
  orderDate: string;
  status: string;
  totalAmount: number;
  paymentStatus?: string;
  items: OrderItem[];
  address?: {
    city?: string;
    street?: string;
    house?: string;
    apartment?: string;
    postalCode?: string;
  };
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

export default function ProfileOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/orders/${params.id}`, {
          credentials: 'include',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (!response.ok) {
          throw new Error('Не удалось загрузить заказ');
        }

        const data = await response.json();
        setOrder(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ошибка загрузки заказа');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) load();
  }, [params.id]);

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;
  if (!order) return <div>Заказ не найден</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Заказ #{order.id}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(order.orderDate).toLocaleString('ru-RU')}
          </p>
        </div>
        <Link href="/profile/orders" className="text-sm text-blue-600 hover:text-blue-700">
          ← К списку заказов
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="text-sm text-gray-500">Статус:</span>
          <span className="px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700">
            {statusLabels[order.status] || order.status}
          </span>
          <span className="ml-4 text-sm text-gray-500">Оплата:</span>
          <span className="text-sm font-medium">
            {order.paymentStatus ? paymentStatusLabels[order.paymentStatus] || order.paymentStatus : '—'}
          </span>
        </div>

        <div>
          <h2 className="text-base font-semibold mb-3">Состав заказа</h2>
          <div className="space-y-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                <div>
                  <p className="font-medium">{item.product.name}</p>
                  {item.product.articleNumber && (
                    <p className="text-gray-500">Артикул: {item.product.articleNumber}</p>
                  )}
                  <p className="text-gray-500">Количество: {item.quantity}</p>
                </div>
                <div className="text-right font-medium">
                  {(Number(item.priceAtTime) * item.quantity).toLocaleString('ru-RU')} ₽
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
          <span className="font-semibold">Итого</span>
          <span className="text-xl font-bold">{Number(order.totalAmount).toLocaleString('ru-RU')} ₽</span>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <h2 className="text-base font-semibold mb-3">Адрес доставки</h2>
        {order.address ? (
          <p className="text-sm text-gray-700">
            {[order.address.city, order.address.street, order.address.house, order.address.apartment, order.address.postalCode]
              .filter(Boolean)
              .join(', ')}
          </p>
        ) : (
          <p className="text-sm text-gray-500">Адрес не указан</p>
        )}
      </div>
    </div>
  );
}
