'use client';

import { ProductCard } from '@/components';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Product {
  id: number;
  name: string;
  price: string | number;
  description?: string;
  stockQuantity: number;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const highlights = [
    { title: 'Точный подбор', description: 'Подбирайте детали по модели, двигателю, VIN и году выпуска.' },
    { title: 'Быстрая отгрузка', description: 'Показываем наличие на складе и оперативно резервируем позиции.' },
    { title: 'Поддержка по делу', description: 'Помогаем разобраться с артикулами, аналогами и регламентом ТО.' },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products?limit=6');

        if (!response.ok) {
          throw new Error('Не удалось загрузить товары');
        }

        const data = await response.json();
        setProducts(data.products || []);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Не удалось загрузить товары');
        setProducts([
          {
            id: 1,
            name: 'Масляный фильтр',
            price: 1290,
            description: 'Надёжный фильтр для регулярного обслуживания двигателя',
            stockQuantity: 50,
          },
          {
            id: 2,
            name: 'Воздушный фильтр',
            price: 890,
            description: 'Фильтр с увеличенным ресурсом для городской и трассовой эксплуатации',
            stockQuantity: 30,
          },
          {
            id: 3,
            name: 'Комплект свечей зажигания',
            price: 2490,
            description: 'Комплект из 4 свечей для планового обслуживания',
            stockQuantity: 20,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="w-full space-y-8">
      <section className="shell overflow-hidden rounded-[40px] px-6 py-10 sm:px-10 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="eyebrow text-xs text-brand">Автозапчасти для сервиса и частных мастеров</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Подбор и поставка запчастей без лишней путаницы и долгих созвонов.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">
              AutoParts Shop помогает быстро проверить совместимость, увидеть остатки и заказать
              нужные позиции, когда машина уже стоит на ремонте.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/catalog"
                className="rounded-full bg-brand px-7 py-4 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
              >
                Открыть каталог
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-line bg-surface-strong px-7 py-4 text-center text-sm font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
              >
                Связаться с нами
              </Link>
            </div>
          </div>

          <div className="rounded-[32px] border border-line bg-surface-dark p-6 text-white shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="eyebrow text-[10px] text-white/60">Оперативная сводка</p>
                <h2 className="mt-2 text-2xl font-semibold">Что чаще всего берут сейчас</h2>
              </div>
              <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent">
                Онлайн
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl bg-white/6 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Частые запросы</p>
                <p className="mt-2 text-lg font-semibold">Фильтры, свечи, элементы подвески и расходники</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white/6 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/50">Отгрузка</p>
                  <p className="mt-2 text-3xl font-bold">24 ч</p>
                </div>
                <div className="rounded-3xl bg-white/6 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/50">Ассортимент</p>
                  <p className="mt-2 text-3xl font-bold">1200+</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {highlights.map((item) => (
          <div key={item.title} className="shell rounded-[30px] px-6 py-6">
            <p className="eyebrow text-[10px] text-muted">Преимущество</p>
            <h2 className="mt-3 text-xl font-semibold text-foreground">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
          </div>
        ))}
      </section>

      <section className="shell rounded-[40px] px-6 py-10 sm:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-xs text-brand">Популярные позиции</p>
            <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Сейчас чаще всего заказывают</h2>
          </div>
          <Link
            href="/catalog"
            className="text-sm font-semibold text-brand transition-colors hover:text-brand-strong"
          >
            Весь каталог
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-3xl border border-amber-300/60 bg-amber-100/70 px-5 py-4 text-sm text-amber-900">
            {error}. Показываем резервный список, пока API недоступен.
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-14 text-muted">Загружаем товары...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  {...product}
                  inStock={product.stockQuantity > 0}
                />
              ))}
            </div>

            {products.length === 0 && (
              <div className="py-12 text-center text-muted">
                Сейчас товары недоступны.
              </div>
            )}
          </>
        )}
      </section>

      <section className="rounded-[40px] bg-brand px-6 py-10 text-white shadow-[0_28px_80px_rgba(143,52,29,0.35)] sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="eyebrow text-xs text-white/70">Нужна редкая позиция?</p>
            <h2 className="mt-3 text-3xl font-bold">Пришлите VIN, артикул или список работ.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
              Подберём аналоги, проверим совместимость и предложим варианты поставки для сервиса,
              магазина или частного заказа.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="rounded-full border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Запросить подбор
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Как мы работаем
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
