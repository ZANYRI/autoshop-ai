'use client';

import { useState, useEffect } from 'react';
import { analyticsApi } from '@/lib/api';

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await analyticsApi.products();
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Аналитика</h1>

      {stats?.topProducts?.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Топ товаров по продажам</h2>
          <table className="w-full">
            <thead>
              <tr className="text-left border-b">
                <th className="pb-2">Товар</th>
                <th className="pb-2">Продано</th>
              </tr>
            </thead>
            <tbody>
              {stats.topProducts.map((item: any, index: number) => (
                <tr key={index} className="border-b">
                  <td className="py-2">{item.product?.name || `ID: ${item.product?.id}`}</td>
                  <td className="py-2">{item.orderCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}