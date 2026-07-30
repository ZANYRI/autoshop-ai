'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
}

const menuItems = [
  { href: '/profile', label: 'Профиль', icon: '👤' },
  { href: '/profile/orders', label: 'Мои заказы', icon: '📦' },
  { href: '/profile/addresses', label: 'Адреса доставки', icon: '📍' },
  { href: '/profile/reviews', label: 'Мои отзывы', icon: '⭐' },
  { href: '/profile/wishlist', label: 'Избранное', icon: '❤️' },
  { href: '/profile/support', label: 'Поддержка', icon: '💬' },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    fetchUser();
  }, [router]);

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/users/me', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        setAuthError(null);
      } else {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          router.replace('/login');
          return;
        }
        setAuthError('Не удалось проверить авторизацию. Попробуйте обновить страницу.');
      }
    } catch {
      setAuthError('Сервер временно недоступен. Проверьте соединение и попробуйте снова.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    router.replace('/');
  };

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-96px)] items-center justify-center p-8">
        {authError ? (
          <div className="max-w-md rounded-3xl bg-surface-strong p-6 text-center shadow-lg border border-rose-100 text-rose-700">
            {authError}
          </div>
        ) : (
          <div className="rounded-3xl bg-surface-strong p-6 shadow-lg border border-line text-muted">Загрузка профиля...</div>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="overflow-hidden rounded-[32px] shell">
        <div className="grid gap-8 xl:grid-cols-[320px_1fr]">
          <aside className="space-y-6 border-b border-white/10 px-6 py-6 xl:border-b-0 xl:border-r xl:border-white/10 xl:px-8 xl:py-8">
            <div className="rounded-[28px] bg-surface p-6 border border-line shadow-[var(--shadow-soft)]">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-600 text-2xl font-semibold text-white shadow-lg shadow-blue-500/20">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Покупатель</p>
                  <p className="mt-1 text-2xl font-semibold text-white">{user.name}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 rounded-3xl bg-white/5 p-4 border border-white/10">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">Email</p>
                  <p className="mt-2 text-sm text-white">{user.email}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">Телефон</p>
                  <p className="mt-2 text-sm text-white">{user.phone || 'Не указан'}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] bg-surface p-6 border border-line shadow-[var(--shadow-soft)]">
              <div className="mb-4 text-xs uppercase tracking-[0.24em] text-slate-400">Навигация</div>
              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <button
              onClick={logout}
              className="w-full rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700"
            >
              Выйти из аккаунта
            </button>
          </aside>

          <main className="p-6 xl:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
