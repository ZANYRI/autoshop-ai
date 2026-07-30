'use client';

import { useEffect, useMemo, useState } from 'react';
import { supportApi } from '@/lib/api';

interface SupportTicket {
  id: number;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  user?: { id: number; name: string; email: string };
}

const statusLabels: Record<string, string> = {
  open: 'Открыт',
  in_progress: 'В работе',
  closed: 'Закрыт',
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTicketId, setActiveTicketId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('in_progress');
  const [sending, setSending] = useState(false);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = statusFilter === 'all' ? undefined : { status: statusFilter };
      const res = await supportApi.listAll(params);
      setTickets(Array.isArray(res?.tickets) ? res.tickets : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить обращения');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === activeTicketId) || null,
    [tickets, activeTicketId],
  );

  const pickTicket = (ticket: SupportTicket) => {
    setActiveTicketId(ticket.id);
    setReplyText('');
    setReplyStatus(ticket.status === 'closed' ? 'in_progress' : ticket.status);
  };

  const closeTicket = async (id: number) => {
    try {
      await supportApi.close(id);
      await loadTickets();
      if (activeTicketId === id) {
        const updated = tickets.find((t) => t.id === id);
        if (updated) setReplyStatus('closed');
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Не удалось закрыть обращение');
    }
  };

  const sendReply = async () => {
    if (!activeTicket || !replyText.trim()) return;
    try {
      setSending(true);
      await supportApi.reply(activeTicket.id, replyText.trim(), replyStatus);
      setReplyText('');
      await loadTickets();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Не удалось отправить ответ');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Поддержка</h1>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="all">Все</option>
            <option value="open">Открытые</option>
            <option value="in_progress">В работе</option>
            <option value="closed">Закрытые</option>
          </select>
          <button
            onClick={loadTickets}
            className="rounded bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
          >
            Обновить
          </button>
        </div>
      </div>

      {error && <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.25fr]">
        <section className="rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-4 py-3 text-sm font-semibold">Список обращений</div>
          <div className="max-h-[620px] overflow-y-auto">
            {loading && <div className="p-4 text-sm text-gray-500">Загрузка...</div>}
            {!loading && tickets.length === 0 && (
              <div className="p-4 text-sm text-gray-500">Обращений не найдено</div>
            )}
            {!loading && tickets.map((ticket) => {
              const isActive = activeTicketId === ticket.id;
              return (
                <button
                  key={ticket.id}
                  onClick={() => pickTicket(ticket)}
                  className={`w-full border-b border-gray-100 px-4 py-3 text-left hover:bg-gray-50 ${
                    isActive ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900">#{ticket.id} {ticket.subject}</p>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                      {statusLabels[ticket.status] || ticket.status}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-gray-600">{ticket.message}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {ticket.user?.name || ticket.user?.email || 'Пользователь'} • {new Date(ticket.createdAt).toLocaleString('ru-RU')}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white">
          {!activeTicket ? (
            <div className="p-6 text-sm text-gray-500">Выберите обращение слева, чтобы ответить пользователю.</div>
          ) : (
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">#{activeTicket.id} {activeTicket.subject}</h2>
                  <p className="text-sm text-gray-500">
                    {activeTicket.user?.name || 'Пользователь'} ({activeTicket.user?.email || 'email не указан'})
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(activeTicket.createdAt).toLocaleString('ru-RU')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">
                    {statusLabels[activeTicket.status] || activeTicket.status}
                  </span>
                  {activeTicket.status !== 'closed' && (
                    <button
                      onClick={() => closeTicket(activeTicket.id)}
                      className="rounded border border-red-300 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Закрыть
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded border border-gray-200 bg-gray-50 p-3">
                <p className="whitespace-pre-wrap text-sm text-gray-800">{activeTicket.message}</p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Статус после ответа</label>
                <select
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="open">Открыт</option>
                  <option value="in_progress">В работе</option>
                  <option value="closed">Закрыт</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Ответ поддержки</label>
                <textarea
                  rows={7}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                  placeholder="Напишите ответ пользователю"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={sendReply}
                  disabled={sending || !replyText.trim()}
                  className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {sending ? 'Отправка...' : 'Отправить ответ'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
