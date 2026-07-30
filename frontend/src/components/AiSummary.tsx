'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface AiSummaryProps {
  productName: string;
}

export function AiSummary({ productName }: AiSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadSummary();
  }, [productName]);

  const loadSummary = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/ai/search-reviews', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSummary(data.recommendation || data.text || null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="shell rounded-[28px] px-5 py-6">
        <p className="eyebrow text-xs text-brand mb-3">AI Мнение</p>
        <div className="space-y-2">
          <div className="h-4 w-3/4 rounded bg-line animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-line animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-line animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="shell rounded-[28px] px-5 py-6">
        <p className="eyebrow text-xs text-brand mb-3">AI Мнение</p>
        <p className="text-sm text-muted">Не удалось сформировать резюме</p>
        <button
          onClick={loadSummary}
          className="mt-2 text-xs text-brand hover:underline"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="shell rounded-[28px] px-5 py-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="eyebrow text-xs text-brand">AI Мнение</span>
        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand">
          Ollama
        </span>
      </div>
      <div className="prose-ai text-sm leading-7 text-muted">
        <ReactMarkdown>{summary}</ReactMarkdown>
      </div>
    </div>
  );
}
