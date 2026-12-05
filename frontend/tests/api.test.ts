import { afterEach, describe, expect, it, vi } from 'vitest';
import { listOrders, listProducts, placeOrder, saveProduct } from '../src/api';
import type { Product } from '../src/types';
import { calculateShippingFee } from '../src/utils/format';

const customer = {
  fullName: 'Khách kiểm thử',
  phone: '0900000000',
  email: 'test@example.com',
  address: 'Địa chỉ kiểm thử',
};

const charger: Product = {
  id: 'd09',
  name: 'Sạc USB-C 20 W',
  category: 'Phụ kiện',
  grade: 'A',
  price: 190_000,
  battery: null,
  stock: 30,
  image: '/seed/images/usb-c-charger-20w.jpg',
  featured: false,
  description: 'Sạc nhanh USB-C',
};

afterEach(() => vi.unstubAllGlobals());

describe('backend adapter', () => {
  it('loads the catalog from the backend and preserves image URLs', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([charger]));
    vi.stubGlobal('fetch', fetchMock);

    await expect(listProducts()).resolves.toEqual([charger]);
    expect(fetchMock).toHaveBeenCalledWith('/api/products', { signal: undefined });
  });

  it('sends a cart to the API and uses the returned order, prices, and stock', async () => {
    const cart = [{ productId: 'd09', quantity: 2 }];
    const products = [{ ...charger, stock: 28 }];
    const order = { code: 'TO-2026-001', status: 'New', total: 410_000 };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ order, products }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(placeOrder(cart, customer)).resolves.toEqual({
      order: { ...order, status: 'Mới đặt' },
      products,
    });
    expect(fetchMock).toHaveBeenCalledWith('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart, customer }),
    });
  });

  it('localizes order statuses while retaining the order returned by the API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([
      { status: 'Shipping' }, { status: 'Completed' }, { status: 'Cancelled' },
    ])));

    await expect(listOrders()).resolves.toEqual([
      { status: 'Đang giao' }, { status: 'Hoàn tất' }, { status: 'Đã hủy' },
    ]);
  });

  it('uses create and update endpoints without adding a client-generated ID', async () => {
    const { id, ...product } = charger;
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json(charger))
      .mockResolvedValueOnce(Response.json(charger));
    vi.stubGlobal('fetch', fetchMock);

    await saveProduct(product, null);
    await saveProduct(product, id);
    expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/products', expect.objectContaining({
      method: 'POST', body: JSON.stringify(product),
    }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/products/d09', expect.objectContaining({
      method: 'PUT', body: JSON.stringify(product),
    }));
  });

  it('exposes inventory conflicts and gives validation errors readable feedback', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ detail: 'Chỉ còn 1 sản phẩm.' }, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ detail: [{ loc: ['body', 'customer', 'address'] }] }, { status: 422 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(placeOrder([], customer)).rejects.toMatchObject({ status: 409, message: 'Chỉ còn 1 sản phẩm.' });
    await expect(placeOrder([], customer)).rejects.toMatchObject({ status: 422, message: 'Vui lòng kiểm tra lại thông tin đã nhập.' });
  });
});

it('shows the same shipping estimate threshold in cart and checkout', () => {
  expect(calculateShippingFee(499_999)).toBe(30_000);
  expect(calculateShippingFee(500_000)).toBe(0);
  expect(calculateShippingFee(0)).toBe(0);
});
