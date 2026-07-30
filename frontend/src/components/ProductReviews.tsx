'use client';

import { useState, useEffect } from 'react';

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { id: number; name: string };
  aiAnalysis?: {
    sentimentLabel: string;
    sentimentScore: number;
    keywords: string[];
    summary: string;
    recommendation: string;
  } | null;
}

interface ReviewsData {
  reviews: Review[];
  total: number;
  averageRating: number;
}

interface ProductReviewsProps {
  productId: number;
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const sz = size === 'lg' ? 'text-lg' : 'text-xs';
  return (
    <span className={`${sz} inline-flex gap-0.5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={i <= rating ? 'text-accent' : 'text-line'}>
          ★
        </span>
      ))}
    </span>
  );
}

function ReviewForm({ productId, onSubmitted }: { productId: number; onSubmitted: () => void }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { setError('Поставьте оценку'); return; }
    if (!token) { setError('Войдите, чтобы оставить отзыв'); return; }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reviews/create', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, rating, comment: comment || undefined }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || 'Ошибка');
      } else {
        setRating(0);
        setComment('');
        onSubmitted();
      }
    } catch {
      setError('Ошибка сети');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="shell rounded-[28px] px-5 py-6">
      <p className="eyebrow text-xs text-brand mb-4">Оставить отзыв</p>

      {!token && (
        <p className="text-sm text-muted">
          <a href="/login" className="text-brand hover:underline">Войдите</a>, чтобы оставить отзыв
        </p>
      )}

      {token && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Оценка</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i)}
                  onMouseEnter={() => setHoverRating(i)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-2xl transition-colors ${
                    i <= (hoverRating || rating) ? 'text-accent' : 'text-line'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Комментарий</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Поделитесь впечатлениями..."
              rows={3}
              className="w-full rounded-[18px] border border-line bg-surface-strong px-4 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand resize-none"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-50"
          >
            {submitting ? 'Отправка...' : 'Отправить'}
          </button>
        </div>
      )}
    </form>
  );
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const [data, setData] = useState<ReviewsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews/product/${productId}`, {
        credentials: 'include',
      });
      if (res.ok) {
        setData(await res.json());
      }
    } catch {}
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  if (loading) {
    return (
      <div className="shell rounded-[28px] px-5 py-6">
        <p className="eyebrow text-xs text-brand mb-4">Отзывы</p>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse space-y-2">
              <div className="h-4 w-1/4 rounded bg-line" />
              <div className="h-4 w-3/4 rounded bg-line" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      {data && data.total > 0 && (
        <div className="shell rounded-[28px] px-5 py-6">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-brand">{data.averageRating.toFixed(1)}</p>
              <StarRating rating={Math.round(data.averageRating)} size="lg" />
            </div>
            <div className="text-sm text-muted">
              {data.total} {data.total === 1 ? 'отзыв' : data.total < 5 ? 'отзыва' : 'отзывов'}
            </div>
          </div>
        </div>
      )}

      {/* Review form */}
      <ReviewForm productId={productId} onSubmitted={fetchReviews} />

      {/* Review list */}
      {data && data.reviews.length > 0 && (
        <div className="space-y-3">
          {data.reviews.map(review => (
            <div key={review.id} className="shell rounded-[28px] px-5 py-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                    {review.user.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{review.user.name}</p>
                    <p className="text-[11px] text-muted">
                      {new Date(review.createdAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                </div>
                <StarRating rating={review.rating} />
              </div>

              {review.comment && (
                <p className="mt-2 text-sm leading-6 text-muted">{review.comment}</p>
              )}

              {review.aiAnalysis && (
                <div className="mt-3 rounded-[18px] border border-line bg-background/50 px-4 py-3">
                  <p className="eyebrow text-[10px] text-brand mb-1">AI Анализ</p>
                  {review.aiAnalysis.summary && (
                    <p className="text-xs leading-5 text-muted">{review.aiAnalysis.summary}</p>
                  )}
                  {review.aiAnalysis.keywords && review.aiAnalysis.keywords.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {review.aiAnalysis.keywords.map((kw, i) => (
                        <span key={i} className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] text-brand">
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {data && data.total === 0 && (
        <div className="shell rounded-[28px] px-5 py-6">
          <p className="text-sm text-muted">Отзывов пока нет. Будьте первым!</p>
        </div>
      )}
    </div>
  );
}
