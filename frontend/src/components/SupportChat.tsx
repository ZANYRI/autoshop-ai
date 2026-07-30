'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useState } from 'react';

interface SupportTicket {
  id: number;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

const statusLabels: Record<string, string> = {
  open: 'Открыт',
  in_progress: 'В работе',
  closed: 'Закрыт',
};

export function SupportChat() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [message, setMessage] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState(false);

  const sortedTickets = useMemo(
    () => [...tickets].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [tickets],
  );

  const activeTicket = useMemo(
    () => sortedTickets.find((t) => t.id === activeTicketId) || null,
    [sortedTickets, activeTicketId],
  );

  const loadTickets = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setAuthorized(false);
      setLoading(false);
      return;
    }

    setAuthorized(true);

    try {
      setLoading(true);
      const response = await fetch('/api/support/tickets', {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Не удалось загрузить чат поддержки');
      }

      const data = await response.json();
      const loaded = Array.isArray(data) ? data : (data.tickets || []);
      setTickets(loaded);
      if (!activeTicketId) {
        const openTicket = loaded.find((t: SupportTicket) => t.status !== 'closed');
        setActiveTicketId(openTicket?.id || loaded[loaded.length - 1]?.id || null);
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки чата');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    setSending(true);
    setError(null);

    try {
      const isReply = Boolean(activeTicket && activeTicket.status !== 'closed');
      const response = await fetch(isReply ? `/api/support/tickets/${activeTicket.id}` : '/api/support/tickets', {
        method: isReply ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(
          isReply
            ? { message: `${activeTicket?.message || ''}\n\nПользователь: ${trimmed}`, status: 'open' }
            : { subject: 'Чат поддержки', message: `Пользователь: ${trimmed}` },
        ),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ message: 'Ошибка отправки сообщения' }));
        throw new Error(data.message || 'Ошибка отправки сообщения');
      }

      setMessage('');
      await loadTickets();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка отправки сообщения');
    } finally {
      setSending(false);
    }
  };

  if (!authorized && !loading) {
    return (
      <div className="rounded-[24px] border border-line bg-surface p-5 text-sm text-muted">
        Чтобы написать в поддержку, войдите в аккаунт.
        <div className="mt-3">
          <Link href="/login" className="rounded-full bg-brand px-4 py-2 font-semibold text-white">
            Войти
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="support-chat" className="rounded-[24px] border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Чат с поддержкой</h2>
        <button
          type="button"
          onClick={loadTickets}
          className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
        >
          Обновить
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {sortedTickets.map((ticket) => (
          <button
            key={ticket.id}
            type="button"
            onClick={() => setActiveTicketId(ticket.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              activeTicketId === ticket.id
                ? 'border-brand text-brand bg-white'
                : 'border-line text-muted bg-surface-strong'
            }`}
          >
            #{ticket.id} {statusLabels[ticket.status] || ticket.status}
          </button>
        ))}
      </div>

      <div className="mb-4 max-h-80 space-y-3 overflow-y-auto rounded-2xl border border-line bg-[#211d19] p-3">
        {loading && <p className="text-sm text-muted">Загрузка сообщений...</p>}
        {!loading && sortedTickets.length === 0 && (
          <p className="text-sm text-muted">Сообщений пока нет. Напишите первым.</p>
        )}
        {activeTicket && (
          <div key={activeTicket.id} className="rounded-xl border border-line bg-surface px-3 py-2 shadow-sm">
            <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
              <span>#{activeTicket.id} • {activeTicket.subject}</span>
              <span>{statusLabels[activeTicket.status] || activeTicket.status}</span>
            </div>
            <p className="text-sm text-foreground whitespace-pre-wrap">{activeTicket.message}</p>
            <p className="mt-1 text-xs text-muted">{new Date(activeTicket.createdAt).toLocaleString('ru-RU')}</p>
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="space-y-3">
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Опишите вопрос по заказу, возврату или подбору детали"
          className="w-full rounded-2xl border border-line bg-surface-strong px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand"
          required
        />
        <div className="flex items-center justify-between gap-3">
          {error ? <p className="text-xs text-red-600">{error}</p> : <span className="text-xs text-muted">Сообщение добавится в текущий чат</span>}
          <button
            type="submit"
            disabled={sending}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60"
          >
            {sending ? 'Отправка...' : 'Отправить'}
          </button>
        </div>
      </form>
    </div>
  );
}
