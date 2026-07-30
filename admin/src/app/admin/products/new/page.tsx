'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { productsApi } from '@/lib/api';

type ProductForm = {
  name: string;
  description: string;
  articleNumber: string;
  price: string;
  stockQuantity: string;
  manufacturerId: string;
  categoryId: string;
};

const initialForm: ProductForm = {
  name: '',
  description: '',
  articleNumber: '',
  price: '',
  stockQuantity: '0',
  manufacturerId: '',
  categoryId: '',
};

export default function NewProductPage() {
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChange = (field: keyof ProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await productsApi.create({
        name: form.name,
        description: form.description || undefined,
        articleNumber: form.articleNumber,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity || '0'),
        manufacturerId: Number(form.manufacturerId),
        categoryId: Number(form.categoryId),
      });
      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания товара');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Новый товар</h1>
      <form onSubmit={onSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4 max-w-2xl">
        {error && <div className="text-sm text-red-600">{error}</div>}

        <input className="w-full border rounded px-3 py-2" placeholder="Название" value={form.name} onChange={(e) => onChange('name', e.target.value)} required />
        <textarea className="w-full border rounded px-3 py-2" placeholder="Описание" value={form.description} onChange={(e) => onChange('description', e.target.value)} rows={4} />
        <input className="w-full border rounded px-3 py-2" placeholder="Артикул" value={form.articleNumber} onChange={(e) => onChange('articleNumber', e.target.value)} required />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input type="number" step="0.01" className="w-full border rounded px-3 py-2" placeholder="Цена" value={form.price} onChange={(e) => onChange('price', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="Остаток" value={form.stockQuantity} onChange={(e) => onChange('stockQuantity', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="ID производителя" value={form.manufacturerId} onChange={(e) => onChange('manufacturerId', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="ID категории" value={form.categoryId} onChange={(e) => onChange('categoryId', e.target.value)} required />
        </div>

        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Сохранение...' : 'Создать'}
          </button>
          <button type="button" onClick={() => router.push('/admin/products')} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}
