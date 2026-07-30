'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import styles from './admin.module.css';

const navigation = [
  { name: 'Дашборд', href: '/admin' },
  { name: 'Товары', href: '/admin/products' },
  { name: 'Заказы', href: '/admin/orders' },
  { name: 'Пользователи', href: '/admin/users' },
  { name: 'Отзывы', href: '/admin/reviews' },
  { name: 'Поддержка', href: '/admin/support' },
  { name: 'AI аналитика', href: '/admin/analytics' },
  { name: 'Настройки AI', href: '/admin/ai-config' },
];

function getUserFromToken(token: string) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { name: payload?.name || payload?.email || 'Админ', role: payload?.role };
  } catch {
    return null;
  }
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [userName, setUserName] = useState('');
  const [checked, setChecked] = useState(false);
  const [role, setRole] = useState<string>('');
  const isPublicRoute = pathname === '/admin/login' || pathname === '/admin/auth-bridge';

  const pageTitle = useMemo(() => {
    const current = navigation.find((item) => pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href)));
    return current?.name || 'Админка';
  }, [pathname]);

  useEffect(() => {
    const token = localStorage.getItem('token')
      || localStorage.getItem('access_token')
      || localStorage.getItem('accessToken')
      || localStorage.getItem('authToken');

    if (!token && !isPublicRoute) {
      router.replace('/admin/login');
      return;
    }

    if (token) {
      const user = getUserFromToken(token);
      if (user && (user.role === 'admin' || user.role === 'support')) {
        setAuthed(true);
        setUserName(user.name);
        setRole(user.role);

        if (
          user.role === 'support' &&
          !isPublicRoute &&
          pathname !== '/admin' &&
          !pathname.startsWith('/admin/support')
        ) {
          router.replace('/admin/support');
          return;
        }
      } else if (!isPublicRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('authToken');
        router.replace('/admin/login');
        return;
      }
    }

    setChecked(true);
  }, [isPublicRoute, pathname, router]);

  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (!checked) {
    return null;
  }

  if (!authed) {
    return null;
  }

  const visibleNavigation = role === 'support'
    ? navigation.filter((item) => ['/admin', '/admin/support'].includes(item.href))
    : navigation;

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'АД';

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <div className={styles.logoName}>AutoParts</div>
          <div className={styles.logoSub}>Панель управления</div>
        </div>

        <nav className={styles.nav}>
          {visibleNavigation.slice(0, 4).map((item) => (
            <NavigationItem key={item.href} item={item} pathname={pathname} />
          ))}
          <div className={styles.navSep} />
          {visibleNavigation.slice(4, 7).map((item) => (
            <NavigationItem key={item.href} item={item} pathname={pathname} />
          ))}
          <div className={styles.navSep} />
          <NavigationItem
            item={{ name: 'Настройки', href: '/admin/ai-config' }}
            pathname={pathname}
          />
          <a href={process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'} className={styles.navItem}>
            <span className={styles.navDot} />
            Магазин
          </a>
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>{pageTitle}</div>
          <div className={styles.topbarRight}>
            {role === 'support' && pathname !== '/admin/support' && (
              <Link
                href="/admin/support"
                className={styles.navItem}
                style={{ padding: '8px 12px', borderRadius: 8 }}
              >
                Обращения
              </Link>
            )}
            <div className={styles.topbarDate} suppressHydrationWarning>
              {new Date().toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
            <div className={styles.avatar}>{initials}</div>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('access_token');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('authToken');
                router.replace('/admin/login');
              }}
              className={styles.logoutBtn}
            >
              Выход
            </button>
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}

function NavigationItem({
  item,
  pathname,
}: {
  item: { name: string; href: string };
  pathname: string;
}) {
  const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

  return (
    <Link
      href={item.href}
      className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
    >
      <span className={styles.navDot} />
      {item.name}
    </Link>
  );
}
