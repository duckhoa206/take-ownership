import { useState, type FormEvent } from 'react';
import { lookupOrders } from '../api';
import type { OrderSummary } from '../types';
import { formatOrderDate } from '../utils/format';

export default function OrderLookup() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const number = phone.trim();
    if (!number) {
      setError('Nhập số điện thoại đã dùng khi đặt hàng.');
      return;
    }

    setPending(true);
    setOrders(null);
    setError('');
    try {
      setOrders(await lookupOrders(number));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Không thể tra cứu đơn hàng.');
    } finally {
      setPending(false);
    }
  };

  return (
    <section
      id="order-lookup"
      aria-labelledby="order-lookup-title"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-6 pb-20 lg:px-12"
    >
      <div className="rounded-2xl bg-white px-6 py-8 sm:px-8">
        <h2 id="order-lookup-title" className="text-2xl font-semibold text-[#073B4C]">Tra cứu đơn hàng</h2>
        <form onSubmit={handleSubmit} aria-busy={pending} className="mt-5 max-w-xl">
          <label htmlFor="lookup-phone" className="block text-sm font-medium text-[#466570]">
            Số điện thoại đã dùng khi đặt hàng
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              id="lookup-phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="0901234567"
              value={phone}
              disabled={pending}
              onChange={(event) => {
                setPhone(event.target.value);
                setOrders(null);
                setError('');
              }}
              className="min-w-0 flex-1 rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-4 py-2.5 text-sm text-[#073B4C]"
            />
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-[#06D6A0] px-5 py-2.5 text-sm font-semibold text-[#073B4C] hover:bg-[#05BE8E] disabled:opacity-60"
            >
              Tra cứu
            </button>
          </div>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-[#9A2B26]">{error}</p>}
        {pending && <p role="status" className="mt-4 text-sm text-[#466570]">Đang tra cứu…</p>}
        {orders?.length === 0 && <p role="status" className="mt-4 text-sm text-[#466570]">Không tìm thấy đơn hàng.</p>}
        {orders && orders.length > 0 && (
          <ul aria-label="Kết quả tra cứu" className="mt-5 max-w-xl divide-y divide-[#073B4C]/10">
            {orders.map((order) => (
              <li key={order.code} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-[#073B4C]">{order.code}</p>
                  <time dateTime={order.createdAt} className="text-sm text-[#466570]">{formatOrderDate(order.createdAt)}</time>
                </div>
                <span className="rounded-lg bg-[#E8EFF1] px-3 py-1 text-sm font-medium text-[#073B4C]">{order.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
