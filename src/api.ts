import { demoApi } from './localDemoApi';
import type {
  AuthUser,
  CariData,
  Customer,
  CustomerDetail,
  DashboardData,
  InjectorTest,
  PaymentMethod,
  PaymentRecord,
  ReplacedPart,
  ServiceOperation,
  ServiceOrder,
  Vehicle,
} from './types';

const IS_STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true';
const TOKEN_KEY = 'ergin_dizel_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    if (res.status === 401) {
      setAuthToken(null);
    }
    const err = await res.json().catch(() => ({ error: 'Sunucu hatası' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = IS_STATIC_DEMO
  ? demoApi
  : {
      login: (username: string, password: string) =>
        request<{ token: string; user: AuthUser }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        }),
      me: () => request<{ user: AuthUser }>('/api/auth/me'),
      logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
      changePassword: (currentPassword: string, newPassword: string) =>
        request<{ ok: boolean }>('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        }),

      getDashboard: () => request<DashboardData>('/api/dashboard'),

      getCustomers: (q = '') =>
        request<Customer[]>(`/api/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`),
      getCustomerDetail: (id: number) => request<CustomerDetail>(`/api/customers/${id}`),
      createCustomer: (data: {
        name: string;
        phone: string;
        email?: string;
        tax_id?: string;
        address?: string;
        notes?: string;
        vehicle?: {
          plate: string;
          brand: string;
          model: string;
          year?: string;
          engine_code?: string;
          fuel_system?: string;
          vin?: string;
        };
      }) =>
        request<Customer>('/api/customers', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      updateCustomer: (id: number, data: Partial<Customer>) =>
        request<Customer>(`/api/customers/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        }),
      deleteCustomer: (id: number) =>
        request<{ ok: boolean }>(`/api/customers/${id}`, { method: 'DELETE' }),

      addVehicle: (customerId: number, data: Partial<Vehicle>) =>
        request<Vehicle>(`/api/customers/${customerId}/vehicles`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      updateVehicle: (id: number, data: Partial<Vehicle>) =>
        request<Vehicle>(`/api/vehicles/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        }),
      deleteVehicle: (id: number) =>
        request<{ ok: boolean }>(`/api/vehicles/${id}`, { method: 'DELETE' }),

      getOrders: (params?: { status?: string; q?: string }) => {
        const sp = new URLSearchParams();
        if (params?.status) sp.set('status', params.status);
        if (params?.q) sp.set('q', params.q);
        const qs = sp.toString();
        return request<ServiceOrder[]>(`/api/orders${qs ? `?${qs}` : ''}`);
      },
      getOrder: (id: number) => request<ServiceOrder>(`/api/orders/${id}`),
      createOrder: (data: {
        customer_id: number;
        vehicle_id: number;
        mileage?: number;
        complaints?: string;
        diagnosis?: string;
        status?: string;
      }) =>
        request<ServiceOrder>('/api/orders', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      updateOrder: (id: number, data: Partial<ServiceOrder>) =>
        request<ServiceOrder>(`/api/orders/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        }),
      deleteOrder: (id: number) =>
        request<{ ok: boolean }>(`/api/orders/${id}`, { method: 'DELETE' }),

      addOperation: (orderId: number, data: Partial<ServiceOperation>) =>
        request<ServiceOperation>(`/api/orders/${orderId}/operations`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      deleteOperation: (id: number) =>
        request<{ ok: boolean }>(`/api/operations/${id}`, { method: 'DELETE' }),

      addPart: (orderId: number, data: Partial<ReplacedPart>) =>
        request<ReplacedPart>(`/api/orders/${orderId}/parts`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      deletePart: (id: number) =>
        request<{ ok: boolean }>(`/api/parts/${id}`, { method: 'DELETE' }),

      addInjectorTest: (orderId: number, data: Partial<InjectorTest>) =>
        request<InjectorTest>(`/api/orders/${orderId}/injector-tests`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      deleteInjectorTest: (id: number) =>
        request<{ ok: boolean }>(`/api/injector-tests/${id}`, { method: 'DELETE' }),

      getCari: () => request<CariData>('/api/cari'),
      createPayment: (data: {
        customer_id: number;
        service_order_id?: number | null;
        amount: number;
        method: PaymentMethod;
        note?: string;
      }) =>
        request<PaymentRecord>('/api/payments', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      deletePayment: (id: number) =>
        request<{ ok: boolean }>(`/api/payments/${id}`, { method: 'DELETE' }),
    };

export function formatTRY(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
