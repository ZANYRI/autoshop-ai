'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface Review {
  id: number;
  rating: number;
  comment: string | null;
  createdAt: string;
  product: { id: number; name: string };
  user: { name: string };
  aiAnalysis: {
    sentimentLabel: string;
    sentimentScore: number;
    summary: string | null;
  } | null;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await api.get<any[]>('/reviews');
      setReviews(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(reviews.filter((r) => r.id !== id));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Отзывы</h1>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="font-medium">{review.user?.name}</span>
                <span className="text-gray-500 text-sm ml-2">
                  о товаре: {review.product?.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-yellow-500">
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </span>
                <button
                  onClick={() => deleteReview(review.id)}
                  className="text-red-600 text-sm hover:underline"
                >
                  Удалить
                </button>
              </div>
            </div>
            {review.comment && <p className="text-gray-700 mb-2">{review.comment}</p>}
            {review.aiAnalysis && (
              <div className="bg-gray-50 p-2 rounded text-sm">
                <span
                  className={`px-2 py-0.5 rounded text-xs ${
                    review.aiAnalysis.sentimentLabel === 'positive'
                      ? 'bg-green-100 text-green-800'
                      : review.aiAnalysis.sentimentLabel === 'negative'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {review.aiAnalysis.sentimentLabel}
                </span>
                <span className="ml-2 text-gray-500">
                  Score: {(Number(review.aiAnalysis.sentimentScore) * 100).toFixed(0)}%
                </span>
                {review.aiAnalysis.summary && (
                  <p className="mt-1 text-gray-600">{review.aiAnalysis.summary}</p>
                )}
              </div>
            )}
            <p className="text-gray-400 text-xs mt-2">
              {new Date(review.createdAt).toLocaleString('ru-RU')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}