'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { aiConfigApi, productsApi } from '@/lib/api';

type ProductForm = {
  name: string;
  description: string;
  articleNumber: string;
  price: string;
  stockQuantity: string;
  manufacturerId: string;
  categoryId: string;
  aiConclusion: string;
};

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);

  const [form, setForm] = useState<ProductForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [generatingAndSavingAi, setGeneratingAndSavingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const p = await productsApi.get(productId);
        setForm({
          name: p.name || '',
          description: p.description || '',
          articleNumber: p.articleNumber || '',
          price: String(p.price ?? ''),
          stockQuantity: String(p.stockQuantity ?? 0),
          manufacturerId: String(p.manufacturerId ?? ''),
          categoryId: String(p.categoryId ?? ''),
          aiConclusion: p.aiSummary?.aiConclusion || '',
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка загрузки товара');
      } finally {
        setLoading(false);
      }
    };

    if (Number.isFinite(productId) && productId > 0) {
      load();
    } else {
      setError('Некорректный ID товара');
      setLoading(false);
    }
  }, [productId]);

  const onChange = (field: keyof ProductForm, value: string) => {
    if (!form) return;
    setForm({ ...form, [field]: value });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    setSaving(true);
    setError(null);

    try {
      await productsApi.update(productId, {
        name: form.name,
        description: form.description || undefined,
        articleNumber: form.articleNumber,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity || '0'),
        manufacturerId: Number(form.manufacturerId),
        categoryId: Number(form.categoryId),
      });

      await productsApi.updateAiSummary(productId, form.aiConclusion || '');
      router.push('/admin/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения товара');
    } finally {
      setSaving(false);
    }
  };

  const onGenerateAiOpinion = async () => {
    if (!form?.name) {
      setError('Укажите название товара перед запросом AI-мнения');
      return;
    }

    setGeneratingAi(true);
    setError(null);

    try {
      const ai = await aiConfigApi.generateProductOpinion(form.name);
      const recommendation = ai?.recommendation || ai?.text || '';

      if (!recommendation) {
        throw new Error('AI не вернул результат');
      }

      setForm((prev) => (prev ? { ...prev, aiConclusion: recommendation } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка запроса AI-мнения');
    } finally {
      setGeneratingAi(false);
    }
  };

  const onGenerateAndSaveAiOpinion = async () => {
    if (!form?.name) {
      setError('Укажите название товара перед запросом AI-мнения');
      return;
    }

    setGeneratingAndSavingAi(true);
    setError(null);

    try {
      const ai = await aiConfigApi.generateProductOpinion(form.name);
      const recommendation = ai?.recommendation || ai?.text || '';

      if (!recommendation) {
        throw new Error('AI не вернул результат');
      }

      await productsApi.updateAiSummary(productId, recommendation);
      setForm((prev) => (prev ? { ...prev, aiConclusion: recommendation } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка запроса AI-мнения');
    } finally {
      setGeneratingAndSavingAi(false);
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;
  if (!form) return <div>Товар не найден</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Редактировать товар #{productId}</h1>
      <form onSubmit={onSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4 max-w-2xl">
        <input className="w-full border rounded px-3 py-2" placeholder="Название" value={form.name} onChange={(e) => onChange('name', e.target.value)} required />
        <textarea className="w-full border rounded px-3 py-2" placeholder="Описание" value={form.description} onChange={(e) => onChange('description', e.target.value)} rows={4} />
        <input className="w-full border rounded px-3 py-2" placeholder="Артикул" value={form.articleNumber} onChange={(e) => onChange('articleNumber', e.target.value)} required />
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-medium text-gray-700">AI мнение о товаре</label>
            <button
              type="button"
              onClick={onGenerateAiOpinion}
              disabled={generatingAi || generatingAndSavingAi}
              className="px-3 py-1.5 bg-gray-900 text-white rounded hover:bg-black disabled:opacity-50 text-sm"
            >
              {generatingAi ? 'Запрос к AI...' : 'Запросить AI-мнение'}
            </button>
            <button
              type="button"
              onClick={onGenerateAndSaveAiOpinion}
              disabled={generatingAi || generatingAndSavingAi}
              className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              {generatingAndSavingAi ? 'Генерация и сохранение...' : 'Сгенерировать и сразу сохранить'}
            </button>
          </div>
          <textarea className="w-full border rounded px-3 py-2" placeholder="AI мнение о товаре" value={form.aiConclusion} onChange={(e) => onChange('aiConclusion', e.target.value)} rows={4} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input type="number" step="0.01" className="w-full border rounded px-3 py-2" placeholder="Цена" value={form.price} onChange={(e) => onChange('price', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="Остаток" value={form.stockQuantity} onChange={(e) => onChange('stockQuantity', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="ID производителя" value={form.manufacturerId} onChange={(e) => onChange('manufacturerId', e.target.value)} required />
          <input type="number" className="w-full border rounded px-3 py-2" placeholder="ID категории" value={form.categoryId} onChange={(e) => onChange('categoryId', e.target.value)} required />
        </div>

        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
          <button type="button" onClick={() => router.push('/admin/products')} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
}
