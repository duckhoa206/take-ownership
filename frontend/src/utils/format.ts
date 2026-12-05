export const FREE_SHIPPING_THRESHOLD = 500_000;
export const STANDARD_SHIPPING_FEE = 30_000;

const currencyAmount = new Intl.NumberFormat('vi-VN');
const orderDate = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatVND(amount: number | bigint): string {
  return `${currencyAmount.format(amount)} ₫`;
}

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return STANDARD_SHIPPING_FEE;
}

export function formatOrderDate(isoDate: string): string {
  return orderDate.format(new Date(isoDate));
}
