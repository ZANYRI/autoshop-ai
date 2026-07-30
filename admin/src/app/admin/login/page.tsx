'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ message: 'Ошибка входа' }));
        setError(data.message || 'Ошибка входа');
        return;
      }

      const data = await res.json();

      if (!data.access_token) {
        setError('Токен не получен');
        return;
      }

      const payload = JSON.parse(atob(data.access_token.split('.')[1]));
      if (payload?.role !== 'admin' && payload?.role !== 'support') {
        setError('Доступ только для администраторов и поддержки');
        return;
      }

      localStorage.setItem('token', data.access_token);
      router.push('/admin');
    } catch {
      setError('Ошибка сети');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f6' }}>
      <div style={{ width: 340, background: '#fff', border: '0.5px solid #e5e5e3', borderRadius: 10, padding: 32 }}>
        <div style={{ fontSize: 15, fontWeight: 500, color: '#18181b', marginBottom: 4 }}>AutoParts</div>
        <div style={{ fontSize: 11, color: '#a1a19e', marginBottom: 24 }}>Вход в панель управления</div>

        {error && (
          <div style={{ background: '#fef2f2', color: '#dc2626', borderRadius: 6, padding: '8px 12px', fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', border: '0.5px solid #e5e5e3', borderRadius: 6, padding: '8px 12px', fontSize: 13, outline: 'none', color: '#18181b' }}
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', border: '0.5px solid #e5e5e3', borderRadius: 6, padding: '8px 12px', fontSize: 13, outline: 'none', color: '#18181b' }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', background: '#18181b', color: '#fff', border: 'none', borderRadius: 6, padding: '9px 0', fontSize: 13, fontWeight: 500, cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  );
}
