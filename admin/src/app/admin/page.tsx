'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { analyticsApi, ordersApi, productsApi, usersApi } from '@/lib/api';
import styles from './admin.module.css';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
}

type OrderItem = {
  id: number;
  totalAmount?: number;
  status?: string;
  user?: { name?: string };
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({ totalProducts: 0, totalOrders: 0, totalUsers: 0, totalRevenue: 0 });
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [analytics, ordersRes, products, users] = await Promise.allSettled([
          analyticsApi.dashboard(),
          ordersApi.list({ take: '5' }),
          productsApi.list(),
          usersApi.list(),
        ]);

        const ordersList: OrderItem[] =
          ordersRes.status === 'fulfilled'
            ? (Array.isArray(ordersRes.value)
                ? ordersRes.value
                : Array.isArray((ordersRes.value as { orders?: OrderItem[] })?.orders)
                  ? (ordersRes.value as { orders: OrderItem[] }).orders
                  : [])
            : [];

        setOrders(ordersList);
        setStats({
          totalProducts:
            products.status === 'fulfilled'
              ? (Array.isArray(products.value)
                  ? products.value.length
                  : Array.isArray((products.value as { products?: unknown[] })?.products)
                    ? (products.value as { products: unknown[] }).products.length
                    : 0)
              : 0,
          totalOrders: ordersList.length,
          totalUsers: users.status === 'fulfilled' && Array.isArray(users.value) ? users.value.length : 0,
          totalRevenue: analytics.status === 'fulfilled' ? Number(analytics.value?.totalRevenue || 0) : 0,
        });
      } catch {
        // Error handling
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const activity = useMemo(
    () => [
      { text: 'Система запущена, все сервисы работают', time: 'сейчас', color: '#22c55e' },
      { text: 'Админ-панель обновлена', time: 'только что', color: '#a1a19e' },
      { text: `Добавлено товаров в каталог: ${stats.totalProducts}`, time: 'актуально', color: '#f59e0b' },
      { text: `Зарегистрировано пользователей: ${stats.totalUsers}`, time: 'актуально', color: '#a1a19e' },
    ],
    [stats.totalProducts, stats.totalUsers],
  );

  const statusClass = (status?: string): string => {
    const s = (status || '').toLowerCase();
    if (s.includes('new') || s.includes('pending')) return styles.badgeNew;
    if (s.includes('process') || s.includes('preparing')) return styles.badgeProc;
    if (s.includes('ship') || s.includes('shipped')) return styles.badgeShip;
    if (s.includes('done') || s.includes('complete') || s.includes('delivered')) return styles.badgeDone;
    if (s.includes('cancel')) return styles.badgeCancel;
    return styles.badgeProc;
  };

  return (
    <>
      <div className={styles.stats}>
        <StatCard label="Товары" value={stats.totalProducts} subtext="в каталоге" />
        <StatCard label="Заказы" value={stats.totalOrders} subtext="за всё время" />
        <StatCard label="Пользователи" value={stats.totalUsers} subtext="зарегистрировано" />
        <StatCard label="Выручка" value={formatCurrency(stats.totalRevenue)} subtext="за всё время" />
      </div>

      <div className={styles.row}>
        <div className={styles.card}>
          <div className={styles.ch}>
            <h2 className={styles.chTitle}>Последние заказы</h2>
            <Link href="/admin/orders" className={styles.chLink}>
              Все заказы →
            </Link>
          </div>

          <div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>№</th>
                  <th className={styles.th}>Клиент</th>
                  <th className={styles.th}>Сумма</th>
                  <th className={styles.th}>Статус</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className={styles.emptyCell}>Загрузка...</td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className={styles.emptyCell}>
                      Заказов еще нет
                    </td>
                  </tr>
                ) : (
                  orders.map((o, idx) => (
                    <tr key={o.id} className={idx === orders.length - 1 ? styles.rowLast : ''}>
                      <td className={`${styles.td} ${styles.tdId}`}>#{String(o.id).padStart(5, '0')}</td>
                      <td className={styles.td}>{o.user?.name || 'Гость'}</td>
                      <td className={styles.td}>{formatCurrency(Number(o.totalAmount || 0))}</td>
                      <td className={styles.td}>
                        <span className={`${styles.badge} ${statusClass(o.status)}`}>
                          {o.status || 'Неизвестно'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.ch}>
            <h2 className={styles.chTitle}>Активность</h2>
          </div>
          <div className={styles.ai}>
            {activity.map((a, idx) => (
              <div key={idx} className={styles.aiItem}>
                <span className={styles.aiDot} style={{ background: a.color }} />
                <div>
                  <p className={styles.aiText}>{a.text}</p>
                  <p className={styles.aiTime}>{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function StatCard({ label, value, subtext }: { label: string; value: string | number; subtext: string }) {
  return (
    <div className={styles.sc}>
      <div className={styles.scLabel}>{label}</div>
      <div className={styles.scVal}>{value}</div>
      <div className={styles.scSub}>{subtext}</div>
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
}
