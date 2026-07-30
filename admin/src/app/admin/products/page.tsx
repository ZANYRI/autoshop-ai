'use client';

import { useState, useEffect } from 'react';
import { productsApi } from '@/lib/api';

interface Product {
  id: number;
  name: string;
  articleNumber: string;
  price: number;
  stockQuantity: number;
  category: { name: string };
  manufacturer: { name: string };
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productsApi.list();
      setProducts(Array.isArray(data) ? data : data?.products || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот товар?')) return;
    try {
      await productsApi.delete(id);
      setProducts(products.filter((p) => p.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Товары</h1>
        <a
          href="/admin/products/new"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Добавить товар
        </a>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Название</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Артикул</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Категория</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Производитель</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Цена</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Остаток</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Действия</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{product.id}</td>
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3 text-gray-500">{product.articleNumber}</td>
                <td className="px-4 py-3">{product.category?.name}</td>
                <td className="px-4 py-3">{product.manufacturer?.name}</td>
                <td className="px-4 py-3">{Number(product.price).toLocaleString('ru-RU')} ₽</td>
                <td className={`px-4 py-3 ${product.stockQuantity <= 5 ? 'text-red-600' : ''}`}>
                  {product.stockQuantity}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`/admin/products/${product.id}`}
                    className="text-blue-600 hover:underline mr-3"
                  >
                    Редакт.
                  </a>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="text-red-600 hover:underline"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
