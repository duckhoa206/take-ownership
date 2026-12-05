import type { CartItem, CustomerInfo, Order, OrderStatus, OrderSummary, Product } from './types';

export type ProductInput = Omit<Product, 'id'>;
export type StoreConfig = {
  checkoutEnabled: boolean;
  adminEnabled: boolean;
  adminLoginRequired: boolean;
};

type ApiOrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';
type ApiOrder = Omit<Order, 'status'> & { status: ApiOrderStatus };
type ApiOrderSummary = Omit<OrderSummary, 'status'> & { status: ApiOrderStatus };

const orderStatuses: Record<ApiOrderStatus, OrderStatus> = {
  New: 'Mới đặt',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

const apiStatuses: Record<OrderStatus, ApiOrderStatus> = {
  'Mới đặt': 'New',
  'Đang giao': 'Shipping',
  'Hoàn tất': 'Completed',
  'Đã hủy': 'Cancelled',
};

function validationMessage(detail: unknown): string {
  if (Array.isArray(detail)) {
    for (const error of detail) {
      if (!Array.isArray(error?.loc) || error.loc[1] !== 'customer') continue;
      if (error.loc[2] === 'phone') return 'Nhập số điện thoại gồm 10 chữ số, bắt đầu bằng 0.';
      if (error.loc[2] === 'email') return 'Nhập email hợp lệ, ví dụ ten@domain.com.';
    }
  }
  return 'Vui lòng kiểm tra lại thông tin đã nhập.';
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch (error) {
    if (options?.signal?.aborted) throw error;
    throw new Error('Không thể kết nối với máy chủ. Vui lòng thử lại.');
  }

  if (!response.ok) {
    const body: { detail?: unknown } | null = await response.json().catch(() => null);
    const message = typeof body?.detail === 'string'
      ? body.detail
      : response.status === 422
        ? validationMessage(body?.detail)
        : 'Máy chủ không xử lý được yêu cầu. Vui lòng thử lại.';
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function jsonRequest(method: 'POST' | 'PUT' | 'PATCH', data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

function translateOrder<T extends { status: ApiOrderStatus }>({ status, ...fields }: T) {
  return { ...fields, status: orderStatuses[status] };
}

export function listProducts(signal?: AbortSignal): Promise<Product[]> {
  return request('/products', { signal });
}

export function loadStoreConfig(signal?: AbortSignal): Promise<StoreConfig> {
  return request('/store-config', { signal });
}

export function askCatalog(message: string, history: { question: string; reply: string }[]): Promise<{ reply: string; source: 'gemini' | 'catalog' }> {
  return request('/chat', jsonRequest('POST', { message, history }));
}

export function saveProduct(product: ProductInput, id: string | null): Promise<Product> {
  return id === null
    ? request('/products', jsonRequest('POST', product))
    : request(`/products/${encodeURIComponent(id)}`, jsonRequest('PUT', product));
}

export function deleteProduct(id: string): Promise<void> {
  return request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function listOrders(signal?: AbortSignal): Promise<Order[]> {
  const orders = await request<ApiOrder[]>('/orders', { signal });
  return orders.map(translateOrder);
}

export async function lookupOrders(phone: string): Promise<OrderSummary[]> {
  const orders = await request<ApiOrderSummary[]>('/orders/lookup', jsonRequest('POST', { phone }));
  return orders.map(translateOrder);
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<{
  order: Order;
  products: Product[];
}> {
  const result = await request<{ order: ApiOrder; products: Product[] }>(
    `/orders/${encodeURIComponent(id)}/status`,
    jsonRequest('PATCH', { status: apiStatuses[status] }),
  );
  return { order: translateOrder(result.order), products: result.products };
}

export async function placeOrder(cart: CartItem[], customer: CustomerInfo): Promise<{
  order: Order;
  products: Product[];
}> {
  const result = await request<{ order: ApiOrder; products: Product[] }>(
    '/orders',
    jsonRequest('POST', { cart, customer }),
  );
  return { order: translateOrder(result.order), products: result.products };
}
