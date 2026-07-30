'use client';

import { useState, useEffect } from 'react';

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  product: { id: number; name: string };
}

export default function ProfileReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews', {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setReviews(Array.isArray(data) ? data : (data.reviews || []));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (id: number) => {
    if (!confirm('Удалить этот отзыв?')) return;
    try {
      await fetch(`/api/reviews/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setReviews(reviews.filter((r) => r.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-3xl bg-white shadow-sm border border-slate-200">
        <span className="text-slate-500">Загрузка отзывов...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] shell p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Мои отзывы</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Управляйте отзывами на товары и смотрите, как они отображаются в профиле.
            </p>
          </div>
          <div className="rounded-3xl bg-white/10 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-slate-900/20">
            Отзывов: {reviews.length}
          </div>
        </div>
      </section>

      {reviews.length === 0 ? (
        <div className="rounded-[28px] bg-surface border border-line p-8 text-center shadow-[var(--shadow-soft)]">
          <p className="text-lg font-semibold text-white">Пока нет отзывов</p>
          <p className="mt-2 text-sm text-slate-400">Оставляйте отзывы после покупок, чтобы они появились здесь.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-[28px] bg-surface border border-line p-6 shadow-[var(--shadow-soft)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-lg font-semibold text-white">{review.product.name}</p>
                  <div className="mt-2 flex items-center gap-1 text-amber-400">
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </div>
                </div>
                <button
                  onClick={() => deleteReview(review.id)}
                  className="rounded-full border border-rose-100 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
                >
                  Удалить
                </button>
              </div>

              {review.comment ? (
                <p className="mt-4 text-slate-300">{review.comment}</p>
              ) : (
                <p className="mt-4 text-sm text-slate-400">Комментарий отсутствует.</p>
              )}

              <p className="mt-4 text-sm text-slate-500">{new Date(review.createdAt).toLocaleString('ru-RU')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
