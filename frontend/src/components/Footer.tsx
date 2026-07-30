'use client';

import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="pt-6">
      <div className="shell mx-auto w-full max-w-7xl rounded-[32px] px-6 py-10 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <p className="eyebrow text-[10px] text-muted">AutoParts Shop</p>
            <h3 className="mt-3 text-2xl font-semibold text-foreground">Запчасти для тех, кто ценит точный подбор и быстрый результат.</h3>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted">
              Помогаем сервисам, магазинам и владельцам автомобилей находить надёжные детали без
              долгих согласований и ошибок по совместимости.
            </p>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Разделы</h4>
            <ul className="space-y-3 text-sm text-muted">
              <li>
                <Link href="/catalog" className="transition-colors hover:text-brand">
                  Каталог
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-brand">
                  О нас
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-brand">
                  Контакты
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Помощь</h4>
            <ul className="space-y-3 text-sm text-muted">
              <li>Проверка совместимости</li>
              <li>Оптовые поставки</li>
              <li>Консультации по подбору</li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Контакты</h4>
            <ul className="space-y-3 text-sm text-muted">
              <li>info@autocore.shop</li>
              <li>+7 (495) 123-45-67</li>
              <li>Пн-Пт, 9:00-18:00 мск</li>
              <li>Москва, ул. Автосервисная, 12</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} AutoParts Shop. Подбор и поставка автозапчастей по России.</p>
          <div className="flex gap-4">
            <Link href="/about" className="transition-colors hover:text-brand">
              Компания
            </Link>
            <Link href="/contact" className="transition-colors hover:text-brand">
              Поддержка
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
