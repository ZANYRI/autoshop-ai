'use client';

import { useEffect, useState } from 'react';

interface SupportTicket {
  id: number;
  subject: string;
  message: string;
  status: string;
  priority?: string;
  createdAt: string;
}

const statusLabels: Record<string, string> = {
  open: 'Открыт',
  in_progress: 'В работе',
  closed: 'Закрыт',
};

export default function ProfileSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ subject: '', message: '', priority: 'normal' });
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/support/tickets', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Не удалось загрузить обращения');

      const data = await response.json();
      setTickets(Array.isArray(data) ? data : (data.tickets || []));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки обращений');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);

    try {
      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ message: 'Ошибка создания обращения' }));
        throw new Error(data.message || 'Ошибка создания обращения');
      }

      setForm({ subject: '', message: '', priority: 'normal' });
      await loadTickets();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка создания обращения');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold text-foreground">Поддержка</h1>
        <p className="mt-2 text-sm text-muted">Напишите нам по вопросам заказа, возврата или подбора деталей.</p>
      </div>

      <form onSubmit={createTicket} className="space-y-4 rounded-[24px] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg font-semibold text-foreground">Новое обращение</h2>

        <input
          className="w-full rounded-2xl border border-line bg-surface-strong px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand"
          placeholder="Тема обращения"
          value={form.subject}
          onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
          required
        />

        <textarea
          className="w-full rounded-2xl border border-line bg-surface-strong px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand"
          rows={5}
          placeholder="Опишите проблему или вопрос"
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          required
        />

        <select
          className="w-full rounded-2xl border border-line bg-surface-strong px-4 py-3 text-sm text-foreground outline-none transition focus:border-brand"
          value={form.priority}
          onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
        >
          <option value="low">Низкий</option>
          <option value="normal">Обычный</option>
          <option value="high">Высокий</option>
        </select>

        <button
          type="submit"
          disabled={creating}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-50"
        >
          {creating ? 'Отправка...' : 'Создать обращение'}
        </button>
      </form>

      <div className="rounded-[24px] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Мои обращения</h2>

        {loading && <p className="text-sm text-muted">Загрузка...</p>}
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">Ошибка: {error}</p>}

        {!loading && tickets.length === 0 && (
          <p className="text-sm text-muted">Обращений пока нет</p>
        )}

        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="rounded-2xl border border-line bg-surface-strong p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="font-semibold text-foreground">#{ticket.id} — {ticket.subject}</p>
                <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-muted">
                  {statusLabels[ticket.status] || ticket.status}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-foreground">{ticket.message}</p>
              <p className="mt-2 text-xs text-muted">
                Создано: {new Date(ticket.createdAt).toLocaleString('ru-RU')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
