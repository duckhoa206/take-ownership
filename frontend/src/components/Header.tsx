import { LayoutDashboard, ShoppingBag, Store } from 'lucide-react';

interface HeaderProps {
  activeView: 'store' | 'admin';
  cartCount: number;
  showAdmin: boolean;
  showOrderLookup: boolean;
  onSwitchView: (view: 'store' | 'admin') => void;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export default function Header({
  activeView,
  cartCount,
  showAdmin,
  showOrderLookup,
  onSwitchView,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#073B4C]/8 bg-[#F0F4F5]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-12">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSwitchView('store')}
          className="group flex items-center gap-2 text-left cursor-pointer sm:gap-3"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#073B4C] transition-transform duration-200 group-hover:scale-[1.03] sm:h-9 sm:w-9">
            <span className="h-3.5 w-3.5 rounded-[4px] bg-[#06D6A0]" />
          </span>
          <div>
            <span className="block text-[14px] font-bold tracking-[-0.02em] text-[#073B4C] sm:text-[17px]">
              Take Ownership
            </span>
            <span className="block text-[11px] font-medium tracking-[0.04em] text-[#466570] uppercase">
              Thiết bị tân trang
            </span>
          </div>
        </button>

        {/* Center nav */}
        {activeView === 'store' && (
          <nav className="hidden items-center gap-8 md:flex" aria-label="Điều hướng chính">
            <button
              type="button"
              onClick={() => onNavigateSection('featured')}
              className="text-[14px] font-medium text-[#466570] transition-colors hover:text-[#073B4C] cursor-pointer"
            >
              Thiết bị nổi bật
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('all-products')}
              className="text-[14px] font-medium text-[#466570] transition-colors hover:text-[#073B4C] cursor-pointer"
            >
              Tất cả sản phẩm
            </button>
            {showOrderLookup && (
              <button
                type="button"
                onClick={() => onNavigateSection('order-lookup')}
                className="text-[14px] font-medium text-[#466570] transition-colors hover:text-[#073B4C] cursor-pointer"
              >
                Tra cứu đơn hàng
              </button>
            )}
          </nav>
        )}

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {showAdmin && activeView === 'store' && (
            <button
              type="button"
              onClick={() => onSwitchView('admin')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#073B4C]/12 bg-white px-2.5 py-2.5 text-[13px] font-medium text-[#073B4C] transition-colors hover:border-[#073B4C]/25 hover:bg-[#F8FAFB] cursor-pointer sm:gap-2 sm:px-4 sm:text-[14px]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#466570]" />
              <span>Quản trị</span>
            </button>
          )}
          {activeView === 'admin' && (
            <button
              type="button"
              onClick={() => onSwitchView('store')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#073B4C]/12 bg-white px-2.5 py-2.5 text-[13px] font-medium text-[#073B4C] transition-colors hover:border-[#073B4C]/25 hover:bg-[#F8FAFB] cursor-pointer sm:gap-2 sm:px-4 sm:text-[14px]"
            >
              <Store className="h-4 w-4 text-[#466570]" />
              <span>Về cửa hàng</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Mở giỏ hàng, ${cartCount} món`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B4C] px-2.5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#0A4E64] cursor-pointer sm:gap-2.5 sm:px-4"
          >
            <ShoppingBag className="h-4 w-4 text-[#06D6A0]" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span
              className={`inline-flex min-w-[24px] items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-[12px] font-semibold ${
                cartCount > 0
                  ? 'bg-[#06D6A0] text-[#073B4C]'
                  : 'bg-white/14 text-white/80'
              }`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
