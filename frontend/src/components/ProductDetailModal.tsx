import { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Check,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { GRADE_DETAILS } from '../data/catalog';
import type { Product } from '../types';
import { formatVND } from '../utils/format';

interface ProductDetailModalProps {
  product: Product | null;
  cartQuantity: number;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductDetailModal({
  product,
  cartQuantity,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const productId = product?.id;

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [productId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!productId || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [productId]);

  useEffect(() => {
    if (!productId || !addedFeedback) return;
    const timeout = window.setTimeout(onClose, 450);
    return () => window.clearTimeout(timeout);
  }, [productId, addedFeedback, onClose]);

  if (!product) return null;

  const gradeInfo = GRADE_DETAILS[product.grade];
  const remainingStock = Math.max(0, product.stock - cartQuantity);
  const isOutOfStock = product.stock === 0;
  const maxReached = !isOutOfStock && remainingStock === 0;

  const handleAdd = () => {
    if (remainingStock <= 0 || addedFeedback) return;
    const qtyToAdd = Math.min(quantity, remainingStock);
    onAddToCart(product, qtyToAdd);
    setAddedFeedback(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 backdrop:bg-[#073B4C]/45 backdrop:backdrop-blur-xs open:flex sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="product-detail-title"
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-[920px] grid-cols-1 overflow-y-auto rounded-3xl border border-[#073B4C]/10 bg-white shadow-[0_32px_90px_-24px_rgba(7,59,76,0.35)] md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết sản phẩm"
          className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-[#073B4C]/10 bg-white/90 text-[#073B4C] transition-colors hover:bg-[#F0F4F5] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Image */}
        <div className="flex flex-col justify-between bg-[#F5F8F9] p-6 md:col-span-6 md:p-8">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-lg border px-3 py-1 text-[12px] font-semibold ${gradeInfo.badgeClass}`}
            >
              {gradeInfo.label}
            </span>
            {isOutOfStock && (
              <span className="inline-flex items-center rounded-lg bg-[#073B4C] px-3 py-1 text-[12px] font-semibold text-white">
                Hết hàng
              </span>
            )}
          </div>

          <div className="my-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-18px_rgba(7,59,76,0.16)]">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className={`aspect-[4/3] w-full object-contain p-3 ${
                  isOutOfStock ? 'grayscale-[35%]' : ''
                }`}
              />
            ) : (
              <div className="grid aspect-[4/3] place-items-center text-sm text-[#466570]">Chưa có ảnh</div>
            )}
          </div>

          <div className="rounded-xl border border-[#073B4C]/8 bg-white p-4">
            <p className="text-[12px] font-semibold tracking-[0.04em] text-[#466570] uppercase">
              Đánh giá {gradeInfo.label}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#073B4C]">
              {gradeInfo.summary}
            </p>
          </div>
        </div>

        {/* Right Details */}
        <div className="flex flex-col p-6 md:col-span-6 md:p-8">
          <span className="text-[13px] font-medium text-[#466570]">
            {product.category}
          </span>

          <h3
            id="product-detail-title"
            className="mt-1.5 pr-8 text-[26px] font-semibold leading-tight tracking-[-0.025em] text-[#073B4C]"
          >
            {product.name}
          </h3>

          <p className="mt-3 font-mono text-[26px] font-bold tracking-[-0.02em] text-[#073B4C]">
            {formatVND(product.price)}
          </p>

          <p className="mt-4 text-base leading-relaxed text-[#466570]">
            {product.description}
          </p>

          {/* Battery & Stock Indicators */}
          <div className="mt-6 space-y-3 rounded-2xl bg-[#F0F4F5] p-4">
            {product.battery !== null && (
              <div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#073B4C]">
                    <BatteryCharging className="h-4 w-4 text-[#05A87D]" />
                    Sức khỏe pin thực tế
                  </span>
                  <span className="font-mono font-semibold text-[#073B4C]">
                    {product.battery}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#073B4C]/10">
                  <div
                    className="h-full rounded-full bg-[#06D6A0]"
                    style={{ width: `${Math.min(100, Math.max(0, product.battery))}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[13px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#073B4C]">
                <Package className="h-4 w-4 text-[#466570]" />
                Tình trạng kho
              </span>
              <span className="font-mono font-semibold text-[#073B4C]">
                {isOutOfStock ? 'Hết hàng' : `Còn ${product.stock} sản phẩm`}
              </span>
            </div>

          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-auto pt-6">
            {cartQuantity > 0 && !isOutOfStock && (
              <p className="mb-2.5 text-[12px] font-medium text-[#466570]">
                Đã có <span className="font-mono font-semibold text-[#073B4C]">{cartQuantity}</span> sản phẩm trong giỏ hàng
                {remainingStock > 0
                  ? ` (có thể thêm tối đa ${remainingStock})`
                  : ' (đã đạt tối đa tồn kho)'}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-[#073B4C]/14 bg-[#F7FAFB]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || maxReached || quantity <= 1}
                  aria-label="Giảm số lượng"
                  className="flex h-12 w-11 items-center justify-center text-[#073B4C] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-[15px] font-semibold text-[#073B4C]">
                  {isOutOfStock ? 0 : Math.min(quantity, Math.max(1, remainingStock))}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, remainingStock), q + 1))
                  }
                  disabled={isOutOfStock || maxReached || quantity >= remainingStock}
                  aria-label="Tăng số lượng"
                  className="flex h-12 w-11 items-center justify-center text-[#073B4C] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock || maxReached || addedFeedback}
                className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                  isOutOfStock || maxReached
                    ? 'bg-[#DCE6EA] text-[#5F7B85]'
                    : 'bg-[#06D6A0] text-[#073B4C] hover:bg-[#05BE8E]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Đã thêm vào giỏ
                  </>
                ) : isOutOfStock ? (
                  'Tạm hết hàng'
                ) : maxReached ? (
                  'Đã đạt tồn kho tối đa'
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Thêm vào giỏ hàng
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
