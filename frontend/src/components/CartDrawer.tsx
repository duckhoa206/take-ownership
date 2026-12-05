import { useEffect } from 'react';
import {
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, Product } from '../types';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateShippingFee,
  formatVND,
} from '../utils/format';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  checkoutEnabled: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  cart,
  products,
  checkoutEnabled,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const items = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { ...entry, product };
    })
    .filter(
      (entry): entry is CartItem & { product: Product } => entry !== null,
    );

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const cartExceedsStock = items.some(({ product, quantity }) => quantity > product.stock);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#073B4C]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng"
    >
      <aside
        className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-[-24px_0_60px_-20px_rgba(7,59,76,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#073B4C]/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#073B4C]" />
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#073B4C]">
              Giỏ hàng
            </h2>
            <span className="rounded-md bg-[#F0F4F5] px-2 py-0.5 font-mono text-[12px] font-semibold text-[#073B4C]">
              {items.reduce((sum, item) => sum + item.quantity, 0)} món
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#466570] transition-colors hover:bg-[#F0F4F5] hover:text-[#073B4C] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping banner */}
        {items.length > 0 && (
          <div className="border-b border-[#073B4C]/8 bg-[#F4F9FA] px-6 py-3">
            <div className="flex items-center gap-2 text-[13px] text-[#073B4C]">
              <Truck className="h-4 w-4 shrink-0 text-[#05A87D]" />
              {amountToFreeShipping === 0 ? (
                <span className="font-medium">
                  Đơn hàng của bạn được <strong className="text-[#05684E]">miễn phí giao hàng</strong>.
                </span>
              ) : (
                <span>
                  Thêm{' '}
                  <strong className="font-mono font-semibold">
                    {formatVND(amountToFreeShipping)}
                  </strong>{' '}
                  để được miễn phí giao hàng (từ 500.000 ₫).
                </span>
              )}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F4F5] text-[#466570]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-[16px] font-semibold text-[#073B4C]">
                Giỏ hàng đang trống
              </p>
              <p className="mt-1.5 max-w-[260px] text-[13px] text-[#466570]">
                Chọn thiết bị tân trang phù hợp để xem tình trạng máy và thêm vào giỏ.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-[#073B4C]/8 bg-[#F8FAFB] p-3.5"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-20 w-24 shrink-0 rounded-xl bg-white object-contain"
                    />
                  ) : (
                    <div className="grid h-20 w-24 shrink-0 place-items-center rounded-xl bg-white text-[#466570]">
                      <Package className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-[14px] font-semibold text-[#073B4C]">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Xóa ${product.name}`}
                        className="text-[#6B8690] transition-colors hover:text-[#9A2B26] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-[12px] text-[#466570]">
                      Hạng {product.grade}
                      {product.battery !== null ? ` · Pin ${product.battery}%` : ''}
                    </p>
                    {quantity > product.stock && (
                      <p className="mt-1 text-[13px] font-medium text-[#9A2B26]">
                        {product.stock === 0 ? 'Hết hàng' : `Chỉ còn ${product.stock} trong kho`}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-2.5">
                      <div className="flex items-center rounded-lg border border-[#073B4C]/12 bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          aria-label="Giảm số lượng"
                          className="flex h-7 w-7 items-center justify-center text-[#073B4C] hover:bg-[#F0F4F5] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-[13px] font-semibold text-[#073B4C]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              product.id,
                              Math.min(product.stock, quantity + 1),
                            )
                          }
                          disabled={quantity >= product.stock}
                          aria-label="Tăng số lượng"
                          className="flex h-7 w-7 items-center justify-center text-[#073B4C] hover:bg-[#F0F4F5] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-[14px] font-semibold text-[#073B4C]">
                        {formatVND(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="border-t border-[#073B4C]/10 bg-[#F8FAFB] px-6 py-5">
            <div className="space-y-2 text-[14px]">
              <div className="flex items-center justify-between text-[#466570]">
                <span>Tiền hàng</span>
                <span className="font-mono font-medium text-[#073B4C]">
                  {formatVND(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#466570]">
                <span>Phí giao hàng</span>
                <span className="font-mono font-medium text-[#073B4C]">
                  {shippingFee === 0 ? (
                    <span className="text-[#05684E]">Miễn phí</span>
                  ) : (
                    formatVND(shippingFee)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#073B4C]/10 pt-3 text-[16px] font-semibold text-[#073B4C]">
                <span>Tổng tiền</span>
                <span className="font-mono text-[19px] font-bold text-[#073B4C]">
                  {formatVND(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              disabled={cartExceedsStock || !checkoutEnabled}
              className="mt-5 w-full rounded-xl bg-[#06D6A0] py-3.5 text-[15px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {checkoutEnabled ? 'Tiến hành đặt hàng' : 'Bản demo chưa mở đặt hàng'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
