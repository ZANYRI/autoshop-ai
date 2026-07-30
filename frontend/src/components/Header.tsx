'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name?: string;
  role?: string;
}

export function Header() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);

  // Функция для декодирования JWT токена
  const decodeToken = (token: string): User | null => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.sub || payload.id,
        email: payload.email,
        name: payload.name || payload.email?.split('@')[0],
        role: payload.role,
      };
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  };

  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem('token');
      if (token) {
        const decodedUser = decodeToken(token);
        if (decodedUser) {
          setUser(decodedUser);
        } else {
          localStorage.removeItem('token');
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    checkToken();

    window.addEventListener('auth-change', checkToken);
    window.addEventListener('storage', checkToken);

    return () => {
      window.removeEventListener('auth-change', checkToken);
      window.removeEventListener('storage', checkToken);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    window.dispatchEvent(new Event('auth-change'));
    router.push('/');
  };
  const navItems = [
    { href: '/catalog', label: 'Каталог' },
    { href: '/about', label: 'О нас' },
    { href: '/contact', label: 'Контакты' },
    { href: '/cart', label: 'Корзина' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 py-4">
      <div className="shell mx-auto flex w-full max-w-7xl items-center justify-between rounded-[28px] px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-sm font-black text-white shadow-lg shadow-brand/30">
                AC
              </div>
              <div className="min-w-0">
                <p className="eyebrow text-[10px] text-muted">Поставки запчастей по России</p>
                <p className="truncate text-lg font-semibold text-foreground">Автозапчасти AutoParts Shop</p>
              </div>
            </div>
          </Link>
        </div>

        <div className="hidden flex-1 items-center justify-center px-6 lg:flex">
          <form onSubmit={handleSearch} className="w-full max-w-xl">
            <div className="flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-2 shadow-sm dark:bg-surface-dark/80">
              <input
                type="text"
                placeholder="Поиск по детали, артикулу или автомобилю"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
              >
                Найти
              </button>
            </div>
          </form>
        </div>

        <div className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/ai"
            className="rounded-full border border-line bg-surface-strong px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-blue-500 hover:text-blue-500"
          >
            AI Помощник
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              {(user.role === 'admin' || user.role === 'support') && (
                <a
                      href={(process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3002') + '/admin/auth-bridge?token=' + encodeURIComponent(localStorage.getItem('token') || '')}
                  className="rounded-full border border-line bg-surface-strong px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
                >
                  {user.role === 'support' ? 'Поддержка' : 'Админ'}
                </a>
              )}
              <Link
                href="/profile"
                className="text-sm font-medium text-foreground transition-colors hover:text-brand"
              >
                {user.name || user.email}
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-red-500 hover:text-red-500"
              >
                Выйти
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Войти
            </Link>
          )}
        </div>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-2xl border border-line p-2 text-foreground lg:hidden"
          aria-label="Открыть меню"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <div className="mx-auto mt-3 w-full max-w-7xl lg:hidden">
          <div className="shell rounded-[28px] px-5 py-5">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Поиск по детали, артикулу или автомобилю"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-2xl border border-line bg-white/80 px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted dark:bg-surface-dark/80"
                />
                <button
                  type="submit"
                  className="rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
                >
                  Найти
                </button>
              </div>
            </form>
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl border border-line px-4 py-3 text-sm font-medium text-foreground/80"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/ai"
                className="rounded-2xl border border-line bg-surface-strong px-4 py-3 text-sm font-semibold text-foreground"
                onClick={() => setIsMenuOpen(false)}
              >
                AI Помощник
              </Link>
              {user ? (
                <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface-strong px-4 py-3">
                  <Link
                    href="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-sm font-medium text-foreground transition-colors hover:text-brand"
                  >
                    {user.name || user.email}
                  </Link>
                  {(user.role === 'admin' || user.role === 'support') && (
                    <a
                  href={(process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3002') + '/admin/auth-bridge?token=' + encodeURIComponent(localStorage.getItem('token') || '')}
                      className="rounded-2xl border border-line px-4 py-2 text-sm font-semibold text-foreground text-center transition-colors hover:border-brand hover:text-brand"
                    >
                      {user.role === 'support' ? 'Панель поддержки' : 'Админ-панель'}
                    </a>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-sm font-semibold text-red-500"
                  >
                    Выйти
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-white"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Войти
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
