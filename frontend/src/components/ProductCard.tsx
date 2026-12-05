import { BatteryCharging } from 'lucide-react';
import { GRADE_DETAILS } from '../data/catalog';
import type { Product } from '../types';
import { formatVND } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  className?: string;
}

export default function ProductCard({
  product,
  onSelect,
  className = '',
}: ProductCardProps) {
  const isOutOfStock = product.stock === 0;
  const gradeInfo = GRADE_DETAILS[product.grade];

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-[#073B4C]/8 bg-white motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-[#073B4C]/18 hover:shadow-[0_20px_44px_-22px_rgba(7,59,76,0.22)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#06D6A0] ${
        isOutOfStock ? 'opacity-85' : ''
      } ${className}`}
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F8F9]">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-contain p-4 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.04] ${
              isOutOfStock ? 'grayscale-[35%]' : ''
            }`}
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-[#466570]">Chưa có ảnh</div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3.5 top-3.5 flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[12px] font-semibold tracking-[-0.01em] ${gradeInfo.badgeClass}`}
          >
            {gradeInfo.shortLabel}
          </span>

          {isOutOfStock && (
            <span className="inline-flex items-center rounded-lg bg-[#073B4C] px-2.5 py-1 text-[12px] font-semibold text-white">
              Hết hàng
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#466570]">
            {product.category}
          </span>
          {product.battery !== null && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F4F5] px-2 py-0.5 font-mono text-[12px] font-medium text-[#073B4C]">
              <BatteryCharging className="h-3.5 w-3.5 text-[#05A87D]" />
              Pin {product.battery}%
            </span>
          )}
        </div>

        <h3 className="mb-3 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#073B4C] group-hover:text-[#042A36]">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-[#073B4C]/7 pt-3.5">
          <div>
            <p className="font-mono text-[18px] font-semibold tracking-[-0.02em] text-[#073B4C]">
              {formatVND(product.price)}
            </p>
            <p className="mt-0.5 text-[12px] text-[#466570]">
              {isOutOfStock ? 'Tạm hết hàng' : `Còn ${product.stock} sản phẩm`}
            </p>
          </div>

          <span className="text-[13px] font-medium text-[#073B4C] group-hover:underline" aria-hidden="true">Chi tiết</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`Xem chi tiết ${product.name}`}
        className="absolute inset-0 w-full cursor-pointer rounded-2xl focus:outline-none"
      />
    </article>
  );
}
