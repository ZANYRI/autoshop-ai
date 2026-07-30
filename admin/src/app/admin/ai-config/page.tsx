'use client';

import { useState, useEffect } from 'react';
import { aiConfigApi } from '@/lib/api';

interface AiConfig {
  id: number;
  provider: string;
  model: string;
  hasApiKey: boolean;
  apiUrl: string | null;
  updatedAt: string;
}

const providers = [
  { value: 'ollama', label: 'Ollama (локальный)', hasApiKey: false, hasUrl: false },
  { value: 'gigachat', label: 'GigaChat', hasApiKey: true, hasUrl: false },
  { value: 'gemini', label: 'Gemini', hasApiKey: true, hasUrl: false },
  { value: 'openai', label: 'OpenAI-совместимый', hasApiKey: true, hasUrl: true },
];

export default function AiConfigPage() {
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    provider: 'ollama',
    model: '',
    apiKey: '',
    apiUrl: '',
  });

  useEffect(() => {
    loadConfig();
    loadOllamaModels();
  }, []);

  const loadConfig = async () => {
    try {
      const data = await aiConfigApi.get();
      setConfig(data);
      if (data) {
        setFormData({
          provider: data.provider,
          model: data.model,
          apiKey: '',
          apiUrl: data.apiUrl || '',
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadOllamaModels = async () => {
    try {
      const models = await aiConfigApi.getOllamaModels();
      setOllamaModels(models);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await aiConfigApi.update(formData);
      setMessage({ type: 'success', text: 'Конфигурация сохранена' });
      loadConfig();
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Ошибка сохранения' });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setMessage(null);

    try {
      const result = await aiConfigApi.test();
      if (result.success) {
        setMessage({ type: 'success', text: `Подключение успешно: ${result.provider}/${result.model}` });
      } else {
        setMessage({ type: 'error', text: result.error || 'Ошибка подключения' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Ошибка подключения' });
    } finally {
      setTesting(false);
    }
  };

  const currentProvider = providers.find((p) => p.value === formData.provider);

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">AI Конфигурация</h1>

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Провайдер</label>
            <select
              value={formData.provider}
              onChange={(e) => setFormData({ ...formData, provider: e.target.value, model: '' })}
              className="w-full border rounded px-3 py-2"
            >
              {providers.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Модель</label>
            {formData.provider === 'ollama' && ollamaModels.length > 0 ? (
              <select
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Выберите модель</option>
                {ollamaModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                placeholder={currentProvider?.value === 'ollama' ? 'qwen3.5:9b' : 'Название модели'}
                className="w-full border rounded px-3 py-2"
              />
            )}
          </div>

          {currentProvider?.hasApiKey && (
            <div>
              <label className="block text-sm font-medium mb-2">API Key</label>
              <input
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder={config?.hasApiKey ? '•••••••• (оставьте пустым)' : 'Введите API ключ'}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          )}

          {currentProvider?.hasUrl && (
            <div>
              <label className="block text-sm font-medium mb-2">API URL</label>
              <input
                type="text"
                value={formData.apiUrl}
                onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
                placeholder="https://api.openai.com/v1"
                className="w-full border rounded px-3 py-2"
              />
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !formData.model}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
            >
              {testing ? 'Проверка...' : 'Проверить подключение'}
            </button>
          </div>
        </div>
      </form>

      {config?.updatedAt && (
        <p className="mt-4 text-sm text-gray-500">
          Последнее обновление: {new Date(config.updatedAt).toLocaleString('ru-RU')}
        </p>
      )}
    </div>
  );
}