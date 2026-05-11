const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export function formatCents(cents: number): string {
  const abs = Math.abs(cents);
  const formatted = (abs / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return cents < 0 ? `-$${formatted}` : `$${formatted}`;
}

// Auth
export const auth = {
  signup: (data: { name: string; email: string; password: string }) =>
    request<{ token: string; user: any }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  profile: () => request<any>('/auth/user/profile'),
};

// Properties
export const properties = {
  list: () => request<any[]>('/properties'),
  create: (data: any) =>
    request<any>('/properties', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  get: (id: string) => request<any>(`/properties/${id}`),
  update: (id: string, data: any) =>
    request<any>(`/properties/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  archive: (id: string) =>
    request<any>(`/properties/${id}/archive`, { method: 'POST' }),
};

// Transactions
export const transactions = {
  list: (propertyId: string, params?: { year?: number; category?: string; type?: string }) => {
    const qs = new URLSearchParams();
    if (params?.year) qs.set('year', String(params.year));
    if (params?.category) qs.set('category', params.category);
    if (params?.type) qs.set('type', params.type);
    return request<any[]>(`/properties/${propertyId}/transactions?${qs}`);
  },
  create: (propertyId: string, data: any) =>
    request<any>(`/properties/${propertyId}/transactions`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    request<any>(`/transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<any>(`/transactions/${id}`, { method: 'DELETE' }),
};

// Dashboard
export const dashboard = {
  summary: (year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return request<any>(`/dashboard/summary${qs}`);
  },
};

// Reports
export const reports = {
  taxSummary: (year?: number, propertyId?: string) => {
    const qs = new URLSearchParams();
    if (year) qs.set('year', String(year));
    if (propertyId) qs.set('property_id', propertyId);
    return request<any>(`/reports/tax-summary?${qs}`);
  },
};

// 14-Day Rule
export const fourteenDayRule = {
  get: (propertyId: string, year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return request<any>(`/properties/${propertyId}/fourteen-day-rule${qs}`);
  },
};

// Depreciation
export const depreciation = {
  get: (propertyId: string, year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return request<any>(`/properties/${propertyId}/depreciation${qs}`);
  },
};

// Personal Use
export const personalUse = {
  get: (propertyId: string, year?: number) => {
    const qs = year ? `?year=${year}` : '';
    return request<any>(`/properties/${propertyId}/personal-use${qs}`);
  },
  update: (propertyId: string, month: number, days: number, year?: number) => {
    const qs = new URLSearchParams({ month: String(month) });
    if (year) qs.set('year', String(year));
    return request<any>(`/properties/${propertyId}/personal-use?${qs}`, {
      method: 'PUT',
      body: JSON.stringify({ days }),
    });
  },
};
