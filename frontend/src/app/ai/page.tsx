'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';

function normalizeMarkdown(text: string) {
  let normalized = text.replace(/\r\n/g, '\n');

  normalized = normalized.replace(/\uFFFD/g, '');

  if (normalized.includes('| :---') && !normalized.includes('\n|')) {
    normalized = normalized.replace(/\s\|\s\|\s/g, ' |\n| ');
  }

  normalized = normalized
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n');

  normalized = normalized.replace(/\n{4,}/g, '\n\n\n');

  normalized = normalized.replace(/(^|\n)(#{1,6}[^\n]*)(?=\n#{1,6}\s)/g, '$1$2\n');

  normalized = normalized.replace(/\n(\d+\.|[-*])\s+\n/g, '\n');

  normalized = normalized.replace(/\n\s*\|\s*\n/g, '\n');

  const lines = normalized.split('\n');
  const out: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const next = lines[i + 1];

    const isHeader = /^\s*\|.*\|\s*$/.test(line);
    const isSeparator = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(next || '');

    if (isHeader && isSeparator) {
      const headers = line.split('|').map((s) => s.trim()).filter(Boolean);
      i += 2;

      out.push('**Таблица:**');

      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        const cols = lines[i].split('|').map((s) => s.trim()).filter(Boolean);
        const pairs = headers.map((h, idx) => `**${h}:** ${cols[idx] || '—'}`);
        out.push(`- ${pairs.join('; ')}`);
        i++;
      }

      i -= 1;
      out.push('');
      continue;
    }

    out.push(line);
  }

  normalized = out.join('\n');

  return normalized.trim();
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
}

interface ChatSession {
  id: number;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  _count: { messages: number };
}

interface ShopProduct {
  source: string;
  url: string;
  title: string;
  price?: number;
  availability?: string;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(price);
}

function SourceBadge({ source }: { source: string }) {
  const colors: Record<string, string> = {
    shop: 'bg-brand',
    ozon: 'bg-blue-600',
    wildberries: 'bg-yellow-500',
    yula: 'bg-green-500',
    exist: 'bg-orange-500',
    drom: 'bg-red-500',
    avito: 'bg-blue-400',
  };
  const labels: Record<string, string> = {
    shop: 'Наш магазин',
    ozon: 'Ozon',
    wildberries: 'Wildberries',
    yula: 'Юла',
    exist: 'Exist',
    drom: 'Drom',
    avito: 'Avito',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full text-white ${colors[source] || 'bg-gray-500'}`}>
      {labels[source] || source}
    </span>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-[24px] bg-brand text-white px-5 py-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-[24px] bg-surface-strong text-foreground px-5 py-4 text-sm">
        <div className="prose-ai">
          <ReactMarkdown>{normalizeMarkdown(message.content)}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: ShopProduct }) {
  const isExternal = !product.url.startsWith('/');
  const CardWrapper = ({ children }: { children: React.ReactNode }) => (
    isExternal ? (
      <a href={product.url} target="_blank" rel="noopener noreferrer" className="block">
        {children}
      </a>
    ) : (
      <Link href={product.url} className="block">
        {children}
      </Link>
    )
  );
  return (
    <CardWrapper>
      <div className="rounded-[20px] border border-line bg-surface-strong p-4 transition-transform hover:-translate-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-foreground line-clamp-2">{product.title}</h3>
          <SourceBadge source={product.source} />
        </div>
        {product.price && <p className="mt-3 text-xl font-bold text-brand">{formatPrice(product.price)}</p>}
        {product.availability && (
          <p className={`mt-2 text-xs ${product.availability === 'В наличии' ? 'text-green-600' : 'text-orange-600'}`}>
            {product.availability}
          </p>
        )}
      </div>
    </CardWrapper>
  );
}

export default function AIPage() {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [shopProducts, setShopProducts] = useState<ShopProduct[]>([]);
  const [marketplaceProducts, setMarketplaceProducts] = useState<ShopProduct[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [authed, setAuthed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  const authHeaders = (): Record<string, string> => {
    const token = getToken();
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = `Bearer ${token}`;
    return h;
  };

  useEffect(() => {
    const token = getToken();
    if (token) {
      setAuthed(true);
      loadSessions();
    } else {
      router.replace('/login');
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadSessions = async () => {
    try {
      const res = await fetch('/api/ai/sessions', {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch {}
  };

  const loadSession = async (id: number) => {
    try {
      const res = await fetch(`/api/ai/sessions/${id}`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        const loaded: Message[] = data.messages.map((m: any) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
          sources: m.sources,
        }));
        setMessages(loaded);
        setCurrentSessionId(id);
        setShopProducts([]);
        setMarketplaceProducts([]);
      }
    } catch {}
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    setShopProducts([]);
    setMarketplaceProducts([]);
  };

  const deleteSession = async (id: number) => {
    try {
      await fetch(`/api/ai/sessions/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: authHeaders(),
      });
      if (currentSessionId === id) startNewChat();
      loadSessions();
    } catch {}
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading || !authed) return;

    const token = getToken();
    if (!token) { router.replace('/login'); return; }

    const userMessage = input;
    setInput('');
    setIsLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setShopProducts([]);
    setMarketplaceProducts([]);

    try {
      const body: Record<string, any> = { query: userMessage };
      if (currentSessionId) body.sessionId = currentSessionId;

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: JSON.stringify(body),
      });

      if (response.status === 401) {
        setAuthed(false);
        router.replace('/login');
        setIsLoading(false);
        return;
      }

      const data = await response.json();

      let reply = data.message || '';

      if (data.sources && data.sources.length > 0) {
        reply += '\n\n---\n\n**Источники:**\n';
        data.sources.forEach((s: any) => {
          reply += `\n[${s.id}] [${s.title}](${s.url})`;
        });
      }

      if (data.sessionId && !currentSessionId) {
        setCurrentSessionId(data.sessionId);
        loadSessions();
      }

      try {
        const productsResponse = await fetch('/api/products/search?q=' + encodeURIComponent(userMessage));
        const searchData = await productsResponse.json();
        const shopResults = searchData.results?.filter((r: ShopProduct) => r.source === 'shop') || [];
        const marketplaceResults = searchData.results?.filter((r: ShopProduct) => r.source !== 'shop') || [];
        if (shopResults.length > 0) setShopProducts(shopResults);
        if (marketplaceResults.length > 0) setMarketplaceProducts(marketplaceResults);
      } catch {}

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Извините, произошла ошибка. Попробуйте еще раз.',
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const hasProducts = shopProducts.length > 0 || marketplaceProducts.length > 0;

  if (!authed) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <p className="text-muted animate-pulse">Перенаправление...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="shell rounded-[36px] px-6 py-8 sm:px-8">
        <p className="eyebrow text-xs text-brand">AI Помощник</p>
        <h1 className="mt-3 text-4xl font-bold text-foreground">Консультант по запчастям</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
          Подберите запчасти для автомобиля с помощью искусственного интеллекта.
          Система найдёт товары в нашем магазине и на маркетплейсах.
        </p>
      </section>

      <div className="shell rounded-[32px] overflow-hidden">
        <div className="flex h-[560px]">
          {/* Sidebar */}
          <div className="w-60 shrink-0 border-r border-line bg-surface-strong flex flex-col">
            <div className="p-3 border-b border-line">
              <button
                onClick={startNewChat}
                className="w-full rounded-[16px] border border-line bg-background px-3 py-2.5 text-sm font-medium text-foreground hover:bg-surface transition-colors text-left"
              >
                + Новый чат
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {sessions.length === 0 ? (
                <p className="p-4 text-xs text-muted text-center">Нет сохранённых чатов</p>
              ) : (
                <div className="p-2 space-y-0.5">
                  {sessions.map(s => (
                    <div
                      key={s.id}
                      className={`group flex items-center gap-1 rounded-[14px] px-3 py-2 cursor-pointer transition-colors ${
                        currentSessionId === s.id
                          ? 'bg-background text-foreground'
                          : 'text-muted hover:bg-background hover:text-foreground'
                      }`}
                      onClick={() => loadSession(s.id)}
                    >
                      <p className="flex-1 text-sm truncate">{s.title || 'Без названия'}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }}
                        className="text-xs text-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main chat area */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-muted">
                  <div className="text-center">
                    <p className="text-lg">Задайте вопрос о запчастях</p>
                    <p className="mt-2 text-sm">Например: &quot;Какие свечи для Kia Rio?&quot;</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg, idx) => (
                    <MessageBubble key={idx} message={msg} />
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="rounded-[24px] bg-surface-strong px-5 py-4">
                        <p className="text-sm text-muted animate-pulse">Печатаю...</p>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className="border-t border-line p-4 shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ваш вопрос..."
                  className="flex-1 rounded-[20px] border border-line bg-surface-strong px-4 py-3 text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand"
                  disabled={isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  className="rounded-[20px] bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? '...' : 'Отправить'}
                </button>
              </div>
            </div>
          </div>

          {/* Products panel */}
          {hasProducts && (
            <div className="w-80 shrink-0 border-l border-line bg-surface-dark p-4 overflow-y-auto">
              <div className="space-y-4">
                {shopProducts.length > 0 && (
                  <div>
                    <p className="eyebrow text-xs text-brand mb-3">Наш магазин</p>
                    <div className="space-y-2">
                      {shopProducts.map((product, idx) => (
                        <ProductCard key={`shop-${idx}`} product={product} />
                      ))}
                    </div>
                  </div>
                )}
                {marketplaceProducts.length > 0 && (
                  <div>
                    <p className="eyebrow text-xs text-brand mb-3">Другие магазины</p>
                    <div className="space-y-2">
                      {marketplaceProducts.map((product, idx) => (
                        <ProductCard key={`mp-${idx}`} product={product} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
