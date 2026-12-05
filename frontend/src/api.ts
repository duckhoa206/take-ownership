import type { CartItem, CustomerInfo, Order, OrderStatus, Product } from './types';

export type ProductInput = Omit<Product, 'id'>;

type ApiOrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';
type ApiOrder = Omit<Order, 'status'> & { status: ApiOrderStatus };

const orderStatuses: Record<ApiOrderStatus, OrderStatus> = {
  New: 'Mới đặt',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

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
        ? 'Vui lòng kiểm tra lại thông tin đã nhập.'
        : 'Máy chủ không xử lý được yêu cầu. Vui lòng thử lại.';
    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

function jsonRequest(method: 'POST' | 'PUT', data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

function translateOrder(order: ApiOrder): Order {
  return { ...order, status: orderStatuses[order.status] };
}

export function listProducts(signal?: AbortSignal): Promise<Product[]> {
  return request('/products', { signal });
}

export function saveProduct(product: ProductInput, id: string | null): Promise<Product> {
  return id === null
    ? request('/products', jsonRequest('POST', product))
    : request(`/products/${encodeURIComponent(id)}`, jsonRequest('PUT', product));
}

export async function listOrders(signal?: AbortSignal): Promise<Order[]> {
  const orders = await request<ApiOrder[]>('/orders', { signal });
  return orders.map(translateOrder);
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
