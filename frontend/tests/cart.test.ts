import { afterEach, expect, it, vi } from 'vitest';
import { loadCart, persistCart, removeUnavailableItems } from '../src/data/cart';
import type { Product } from '../src/types';

afterEach(() => vi.unstubAllGlobals());

it('restores the cart after reload and clears storage after checkout', () => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  const cart = [{ productId: 'd09', quantity: 2 }];

  persistCart(cart);
  expect(loadCart()).toEqual(cart);
  persistCart([]);
  expect(loadCart()).toEqual([]);
  expect(storage.size).toBe(0);
});

it('rejects malformed saved quantities and removes products no longer in the catalog', () => {
  const last = { productId: 'd09', quantity: 3 };
  const data = [
    null, { productId: 'd09', quantity: 1 }, last, { productId: 'd01', quantity: 1 },
    { productId: 'd02', quantity: 2.5 }, { productId: 'd05', quantity: 0 },
  ];
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(data) });
  expect(removeUnavailableItems(loadCart(), [{ id: 'd09' } as Product])).toEqual([last]);
});
