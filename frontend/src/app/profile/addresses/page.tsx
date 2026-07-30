'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

interface Address {
  id: number;
  city: string;
  street: string;
  house: string;
  apartment: string | null;
  postalCode: string;
  isDefault: boolean;
}

export default function ProfileAddressesPage() {
  const searchParams = useSearchParams();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    city: '',
    street: '',
    house: '',
    apartment: '',
    postalCode: '',
    isDefault: false,
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    if (searchParams.get('openForm') === '1') {
      setShowForm(true);
    }
  }, [searchParams]);

  const fetchAddresses = async () => {
    try {
      setError(null);
      const response = await fetch('/api/users/me/addresses', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setAddresses(data);
      } else if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      } else {
        const data = await response.json().catch(() => ({ message: 'Не удалось загрузить адреса' }));
        setError(data.message || 'Не удалось загрузить адреса');
      }
    } catch (e) {
      console.error(e);
      setError('Сервер временно недоступен');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const response = await fetch('/api/users/me/addresses', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowForm(false);
        setFormData({
          city: '',
          street: '',
          house: '',
          apartment: '',
          postalCode: '',
          isDefault: false,
        });
        fetchAddresses();
      } else if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      } else {
        const data = await response.json().catch(() => ({ message: 'Не удалось добавить адрес' }));
        setError(data.message || 'Не удалось добавить адрес');
      }
    } catch (e) {
      console.error(e);
      setError('Сервер временно недоступен');
    }
  };

  const deleteAddress = async (id: number) => {
    if (!confirm('Удалить этот адрес?')) return;
    try {
      setError(null);
      await fetch(`/api/users/me/addresses/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      fetchAddresses();
    } catch (e) {
      console.error(e);
      setError('Не удалось удалить адрес');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white shadow-sm border border-slate-200">
        <span className="text-slate-500">Загрузка адресов...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] shell p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Адреса доставки</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Управляйте адресами доставки и выбирайте основной для новых заказов.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700"
          >
            {showForm ? 'Отмена' : '+ Добавить адрес'}
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-[28px] border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {showForm && (
        <div className="rounded-[28px] bg-surface border border-line p-6 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Новый адрес</h2>
              <p className="text-sm text-slate-300">Заполните данные для доставки.</p>
            </div>
            <span className="inline-flex rounded-full bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
              Доставка
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Город</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Улица</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  required
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Дом</label>
                <input
                  type="text"
                  value={formData.house}
                  onChange={(e) => setFormData({ ...formData, house: e.target.value })}
                  required
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Квартира</label>
                <input
                  type="text"
                  value={formData.apartment}
                  onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Индекс</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  required
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="flex items-center">
                <label className="flex items-center gap-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                    className="h-4 w-4 rounded border-line text-blue-600 focus:ring-blue-500"
                  />
                  По умолчанию
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">Нажмите «Сохранить», чтобы добавить адрес.</p>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Сохранить адрес
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {addresses.map((address) => (
          <div key={address.id} className="rounded-[28px] bg-surface border border-line p-6 shadow-[var(--shadow-soft)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-lg font-semibold text-white">
                  {address.city}, {address.street}, {address.house}
                  {address.apartment && `, кв. ${address.apartment}`}
                </p>
                <p className="mt-2 text-sm text-slate-400">{address.postalCode}</p>
                {address.isDefault && (
                  <span className="mt-3 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-blue-700">
                    По умолчанию
                  </span>
                )}
              </div>
              <button
                onClick={() => deleteAddress(address.id)}
                className="rounded-full border border-rose-100 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>

      {addresses.length === 0 && !showForm && (
        <div className="rounded-[28px] bg-surface border border-line p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-lg font-semibold text-white">Адресов пока нет</p>
          <p className="mt-2 text-sm text-slate-400">Добавьте адрес доставки для удобных заказов.</p>
        </div>
      )}
    </div>
  );
}
