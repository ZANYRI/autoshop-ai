'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

function isAdminToken(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload?.role === 'admin';
  } catch {
    return false;
  }
}

export default function AdminAuthBridgePage() {
  const router = useRouter();

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');

    if (!token) {
      router.replace('/admin/login');
      return;
    }

    if (!isAdminToken(token)) {
      router.replace('/admin/login?error=forbidden');
      return;
    }

    localStorage.setItem('token', token);
    router.replace('/admin');
  }, [router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f6', color: '#18181b' }}>
      Выполняется вход...
    </div>
  );
}
