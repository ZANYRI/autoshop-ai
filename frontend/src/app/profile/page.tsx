'use client';

import { useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetchUser();
  }, []);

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
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/users/me', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Профиль обновлён' });
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.message || 'Ошибка сохранения' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Ошибка сохранения' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white shadow-sm border border-slate-200">
        <span className="text-slate-500">Загрузка профиля...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] shell p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-blue-300">Мой профиль</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Управление аккаунтом</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Единое пространство для редактирования данных, контактов и настроек доставки.
            </p>
          </div>
          <div className="rounded-3xl bg-white/10 px-4 py-3 text-sm font-medium text-white">
            Авторизован как {user?.name}
          </div>
        </div>
      </section>

      {message && (
        <div className={`rounded-[28px] border border-line bg-surface p-5 text-sm font-medium ${message.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
          {message.text}
        </div>
      )}

      <section className="grid gap-6">
        <div className="rounded-[28px] bg-surface border border-line p-6 shadow-[var(--shadow-soft)]">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/5 p-4 border border-white/10">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Имя</p>
              <p className="mt-3 text-lg font-semibold text-white">{user?.name}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4 border border-white/10">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Email</p>
              <p className="mt-3 text-lg font-semibold text-white">{user?.email}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4 border border-white/10">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Телефон</p>
              <p className="mt-3 text-lg font-semibold text-white">{user?.phone || 'Не указан'}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-surface border border-line p-6 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Редактирование данных</h2>
              <p className="text-sm text-slate-300">Измените информацию, используемую при заказах и доставке.</p>
            </div>
            <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
              Защищено
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Имя</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Телефон</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+7 999 123 45 67"
                className="w-full rounded-3xl border border-line bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">Нажмите «Сохранить», чтобы обновить профиль.</p>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}