'use client';

import { useState, useEffect } from 'react';
import { usersApi } from '@/lib/api';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  role: { roleName: string };
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await usersApi.list();
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (id: number, role: string) => {
    try {
      await usersApi.updateRole(id, role);
      setUsers(users.map((u) => (u.id === id ? { ...u, role: { roleName: role } } : u)));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update role');
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div className="text-red-600">Ошибка: {error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Пользователи</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Имя</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Телефон</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Роль</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Дата регистрации</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{user.id}</td>
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">{user.phone || '-'}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role?.roleName}
                    onChange={(e) => updateRole(user.id, e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="buyer">Покупатель</option>
                    <option value="admin">Админ</option>
                    <option value="support">Поддержка</option>
                  </select>
                </td>
                <td className="px-4 py-3">{new Date(user.createdAt).toLocaleDateString('ru-RU')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}