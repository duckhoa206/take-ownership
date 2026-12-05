import type { Order, Product } from '../types';
import { formatVND } from '../utils/format';

interface AdminOverviewProps {
  products: Product[];
  orders: Order[] | null;
  ordersError: string;
}

export default function AdminOverview({ products, orders, ordersError }: AdminOverviewProps) {
  const lowStock = products.filter((product) => product.stock <= 3).sort((first, second) => first.stock - second.stock);
  const revenue = orders?.reduce(
    (total, order) => order.status === 'Đã hủy' ? total : total + BigInt(order.total),
    0n,
  );

  return (
    <section aria-labelledby="admin-overview-title">
      <h2 id="admin-overview-title" className="mb-5 text-xl font-semibold text-[#073B4C]">Tổng quan</h2>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white px-5 py-4">
          <dt className="text-sm font-medium text-[#466570]">Doanh thu</dt>
          <dd>
            <span className="mt-1 block font-mono text-xl font-semibold text-[#073B4C]">
              {revenue === undefined ? '—' : formatVND(revenue)}
            </span>
            <span className="mt-1 block text-[13px] text-[#466570]">Gồm phí ship của các đơn còn hiệu lực</span>
          </dd>
        </div>
        <div className="rounded-xl bg-white px-5 py-4">
          <dt className="text-sm font-medium text-[#466570]">Số đơn</dt>
          <dd className="mt-1 font-mono text-xl font-semibold text-[#073B4C]">{orders?.length ?? '—'}</dd>
        </div>
        <div className="rounded-xl bg-white px-5 py-4">
          <dt className="text-sm font-medium text-[#466570]">Sản phẩm tồn thấp</dt>
          <dd>
            <span className="mt-1 block font-mono text-xl font-semibold text-[#073B4C]">{lowStock.length}</span>
            <span className="mt-1 block text-[13px] text-[#466570]">Tồn từ 3 trở xuống, gồm hàng đã hết</span>
          </dd>
        </div>
      </dl>
      {ordersError && <p role="alert" className="mt-4 text-sm text-[#9A2B26]">{ordersError}</p>}
      {!orders && !ordersError && <p role="status" className="mt-4 text-sm text-[#466570]">Đang tải đơn hàng…</p>}

      <div className="mt-6 rounded-xl bg-white p-5">
        <h3 className="font-semibold text-[#073B4C]">Hàng sắp hết và đã hết</h3>
        {lowStock.length === 0 ? (
          <p className="mt-3 text-sm text-[#466570]">Chưa có sản phẩm tồn thấp.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[#073B4C]/10">
            {lowStock.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="font-medium text-[#073B4C]">{product.name}</span>
                <span className="shrink-0 text-[#9A2B26]">
                  {product.stock === 0 ? 'Hết hàng' : `Còn ${product.stock} sản phẩm`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
