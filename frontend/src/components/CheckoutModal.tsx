import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ClipboardCheck, X } from 'lucide-react';
import type { CartItem, CustomerInfo, Order, Product } from '../types';
import { calculateShippingFee, formatVND } from '../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  completedOrder: Order | null;
  onClose: () => void;
  onSubmitOrder: (customer: CustomerInfo) => Promise<void>;
  onOpenAdminOrders?: () => void;
}

export default function CheckoutModal({
  isOpen,
  cart,
  products,
  completedOrder,
  onClose,
  onSubmitOrder,
  onOpenAdminOrders,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CustomerInfo>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const closeIfIdle = useCallback(() => {
    if (!submitting.current) onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeIfIdle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeIfIdle]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;

    const customer = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    };
    if (Object.values(customer).some((value) => !value)) {
      setError('Vui lòng điền đầy đủ họ tên, số điện thoại, email và địa chỉ.');
      return;
    }
    if (!/^0[0-9]{9}$/.test(customer.phone)) {
      setError('Nhập số điện thoại gồm 10 chữ số, bắt đầu bằng 0.');
      return;
    }
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(customer.email)) {
      setError('Nhập email hợp lệ, ví dụ ten@domain.com.');
      return;
    }
    submitting.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      await onSubmitOrder(customer);
      setForm({ fullName: '', phone: '', email: '', address: '' });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Không thể đặt hàng. Vui lòng thử lại.');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#073B4C]/45 p-4 backdrop-blur-xs sm:p-6"
      onClick={closeIfIdle}
      role="dialog"
      aria-modal="true"
      aria-label="Đặt hàng"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[820px] overflow-y-auto rounded-3xl border border-[#073B4C]/10 bg-white shadow-[0_32px_90px_-24px_rgba(7,59,76,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeIfIdle}
          disabled={isSubmitting}
          aria-label="Đóng cửa sổ đặt hàng"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-xl text-[#466570] transition-colors hover:bg-[#F0F4F5] hover:text-[#073B4C] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {completedOrder ? (
          /* Order Confirmation Screen */
          <div className="p-8 text-center sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E2FBF4] text-[#05684E]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <p className="mt-5 text-[13px] font-semibold tracking-[0.06em] text-[#05684E] uppercase">
              Đã đặt hàng
            </p>
            <h2 className="mt-1.5 text-[28px] font-semibold tracking-[-0.025em] text-[#073B4C]">
              Cảm ơn {completedOrder.customer.fullName}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[14px] text-[#466570]">
              Giữ lại mã đơn để đối chiếu khi nhận hàng.
            </p>

            <div className="mx-auto mt-7 grid max-w-md grid-cols-2 gap-4 rounded-2xl border border-[#073B4C]/10 bg-[#F4F8F9] p-5 text-left">
              <div>
                <span className="text-[12px] font-medium text-[#466570]">
                  Mã đơn hàng
                </span>
                <p className="mt-1 font-mono text-[18px] font-bold text-[#073B4C]">
                  {completedOrder.code}
                </p>
              </div>
              <div>
                <span className="text-[12px] font-medium text-[#466570]">
                  Tổng tiền
                </span>
                <p className="mt-1 font-mono text-[18px] font-bold text-[#073B4C]">
                  {formatVND(completedOrder.total)}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#06D6A0] px-6 py-3 text-[14px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] cursor-pointer"
              >
                Tiếp tục xem sản phẩm
              </button>
              {onOpenAdminOrders && (
                <button
                  type="button"
                  onClick={onOpenAdminOrders}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#073B4C]/14 bg-white px-5 py-3 text-[14px] font-medium text-[#073B4C] transition-colors hover:bg-[#F8FAFB] cursor-pointer"
                >
                  <ClipboardCheck className="h-4 w-4 text-[#466570]" />
                  Xem đơn trong Quản trị
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <div className="grid grid-cols-1 md:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
              className="p-6 sm:p-8 md:col-span-7"
            >
              <h2 className="mt-1 text-[24px] font-semibold tracking-[-0.025em] text-[#073B4C]">
                Đặt hàng
              </h2>
              <fieldset disabled={isSubmitting} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="mb-1.5 block text-[13px] font-medium text-[#073B4C]"
                  >
                    Họ và tên *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder="Nguyễn Văn An"
                    className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] placeholder:text-[#7D969F] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="mb-1.5 block text-[13px] font-medium text-[#073B4C]"
                    >
                      Số điện thoại *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="0901234567"
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] placeholder:text-[#7D969F] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="mb-1.5 block text-[13px] font-medium text-[#073B4C]"
                    >
                      Email *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="an.nguyen@email.com"
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] placeholder:text-[#7D969F] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="mb-1.5 block text-[13px] font-medium text-[#073B4C]"
                  >
                    Địa chỉ giao hàng *
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    rows={3}
                    value={form.address}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, address: e.target.value }))
                    }
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    className="w-full resize-none rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] placeholder:text-[#7D969F] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                  />
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="mt-3 text-[13px] font-medium text-[#9A2B26]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 w-full rounded-xl bg-[#06D6A0] py-3.5 text-[15px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] cursor-pointer disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? 'Đang đặt hàng…' : 'Xác nhận đặt hàng'}
              </button>
            </form>

            {/* Order Summary Column */}
            <div className="border-t border-[#073B4C]/8 bg-[#F5F8F9] p-6 sm:p-8 md:col-span-5 md:border-t-0 md:border-l">
              <h3 className="text-[15px] font-semibold text-[#073B4C]">
                Tóm tắt đơn hàng
              </h3>

              <ul className="mt-4 space-y-3">
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#073B4C]">
                        {product.name}
                      </p>
                      <p className="text-[12px] text-[#466570]">
                        Hạng {product.grade} × {quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono font-medium text-[#073B4C]">
                      {formatVND(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2.5 border-t border-[#073B4C]/10 pt-4 text-[14px]">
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
                  <span className="font-mono text-[18px] font-bold">
                    {formatVND(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
