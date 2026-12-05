import type { CartItem, Product } from '../types';

const STORAGE_KEY = 'take-ownership:cart';

export function loadCart(): CartItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(data)) return [];

    const items = new Map<string, CartItem>();
    for (const item of data) {
      if (typeof item?.productId === 'string' && item.productId.trim()
          && Number.isSafeInteger(item.quantity) && item.quantity > 0) {
        items.set(item.productId, { productId: item.productId, quantity: item.quantity });
      }
    }
    return [...items.values()];
  } catch {
    return [];
  }
}

export function persistCart(cart: CartItem[]) {
  try {
    if (cart.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Keep the cart usable even when the browser blocks local storage.
  }
}

export function removeUnavailableItems(cart: CartItem[], products: Product[]): CartItem[] {
  const available = new Set(products.map((product) => product.id));
  return cart.filter((item) => available.has(item.productId));
}
