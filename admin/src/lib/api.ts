const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? (localStorage.getItem('token')
      || localStorage.getItem('access_token')
      || localStorage.getItem('accessToken')
      || localStorage.getItem('authToken'))
    : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

export const api = {
  get: <T>(endpoint: string) => 
    fetchApi<T>(endpoint, { method: 'GET' }),
  
  post: <T>(endpoint: string, data: unknown) =>
    fetchApi<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  patch: <T>(endpoint: string, data: unknown) =>
    fetchApi<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  
  delete: <T>(endpoint: string) =>
    fetchApi<T>(endpoint, { method: 'DELETE' }),
};

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; user: any }>('/auth/login', { email, password }),
  
  register: (email: string, password: string, name: string) =>
    api.post<{ accessToken: string; user: any }>('/auth/register', { email, password, name }),
  
  me: () => api.get<any>('/auth/me'),
};

export const productsApi = {
  list: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return api.get<any[]>(`/products${query}`);
  },
  
  get: (id: number) => api.get<any>(`/products/${id}`),
  
  create: (data: any) => api.post<any>('/products', data),
  
  update: (id: number, data: any) => api.patch<any>(`/products/${id}`, data),

  updateAiSummary: (id: number, aiConclusion: string) =>
    api.patch<any>(`/products/${id}/ai-summary`, { aiConclusion }),
  
  delete: (id: number) => api.delete<any>(`/products/${id}`),
};

export const ordersApi = {
  list: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return api.get<any[]>(`/orders/admin/all${query}`);
  },
  
  get: (id: number) => api.get<any>(`/orders/${id}`),
  
  updateStatus: (id: number, status: string) =>
    api.patch<any>(`/orders/${id}/status`, { status }),
};

export const usersApi = {
  list: () => api.get<any[]>('/users/admin/all'),
  
  updateRole: (id: number, role: string) =>
    api.patch<any>(`/users/admin/${id}/role`, { role }),
};

export const analyticsApi = {
  dashboard: () => api.get<any>('/analytics/dashboard'),
  orders: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return api.get<any>(`/analytics/orders?${params}`);
  },
  products: () => api.get<any>('/analytics/products'),
};

export const aiConfigApi = {
  get: () => api.get<any>('/ai/config'),
  update: (data: any) => api.patch<any>('/ai/config', data),
  test: () => api.post<any>('/ai/test', {}),
  getOllamaModels: () => api.get<string[]>('/ai/ollama-models'),
  generateProductOpinion: (productName: string) =>
    api.post<any>('/ai/search-reviews', { productName }),
};

export const supportApi = {
  listAll: (params?: Record<string, string>) => {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return api.get<{ tickets: any[]; total: number }>(`/support/admin/all${query}`);
  },
  close: (id: number) => api.patch<any>(`/support/admin/tickets/${id}/close`, {}),
  reply: (id: number, reply: string, status?: string) =>
    api.patch<any>(`/support/admin/tickets/${id}/reply`, { reply, status }),
};
