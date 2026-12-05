import { useEffect, useRef } from 'react';
import { BatteryCharging, CheckCircle2, Truck } from 'lucide-react';
import { GRADE_DETAILS } from '../data/catalog';
import { useMotionEnvironment } from '../hooks/useMotionEnvironment';
import type { Product } from '../types';
import { formatVND } from '../utils/format';

interface HeroSectionProps {
  heroProduct: Product;
  onExploreAll: () => void;
  onSelectProduct: (product: Product) => void;
}

export default function HeroSection({
  heroProduct,
  onExploreAll,
  onSelectProduct,
}: HeroSectionProps) {
  const { canAnimateScroll } = useMotionEnvironment();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const imageLayerRef = useRef<HTMLDivElement>(null);
  const tagLayerRef = useRef<HTMLDivElement>(null);
  const grade = GRADE_DETAILS[heroProduct.grade];

  useEffect(() => {
    if (!canAnimateScroll) {
      if (bgLayerRef.current) bgLayerRef.current.style.transform = '';
      if (imageLayerRef.current) imageLayerRef.current.style.transform = '';
      if (tagLayerRef.current) tagLayerRef.current.style.transform = '';
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrolled = Math.max(-80, Math.min(rect.height, -rect.top));

      // Background plate lags subtly downward while laptop image rises gently upward
      if (bgLayerRef.current) {
        bgLayerRef.current.style.transform = `translate3d(0, ${(scrolled * 0.16).toFixed(2)}px, 0)`;
      }
      if (imageLayerRef.current) {
        imageLayerRef.current.style.transform = `translate3d(0, ${(-scrolled * 0.11).toFixed(2)}px, 0)`;
      }
      if (tagLayerRef.current) {
        tagLayerRef.current.style.transform = `translate3d(0, ${(-scrolled * 0.18).toFixed(2)}px, 0)`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [canAnimateScroll]);

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto max-w-[1440px] px-6 pt-12 pb-20 lg:px-12 lg:pt-18 lg:pb-28"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left column: natural document flow — no parallax transform for effortless reading & clicking */}
        <div className="lg:col-span-5">
          <h1 className="text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#073B4C] sm:text-[50px] lg:text-[56px]">
            Chọn thiết bị tân trang phù hợp với bạn
          </h1>

          <p className="mt-6 max-w-[460px] text-[17px] leading-[1.6] text-[#466570]">
            Xem tình trạng, phần trăm pin và tồn kho của laptop, điện thoại, máy tính bảng và phụ kiện tân trang trước khi đặt hàng.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreAll}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#06D6A0] px-7 py-4 text-[15px] font-semibold text-[#073B4C] shadow-[0_14px_30px_-12px_rgba(6,214,160,0.75)] transition-all duration-200 hover:bg-[#05BE8E] hover:shadow-[0_18px_36px_-12px_rgba(6,214,160,0.85)] active:scale-[0.99] cursor-pointer"
            >
              Xem tất cả sản phẩm
            </button>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#073B4C]/10 pt-6">
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#073B4C]">
                <CheckCircle2 className="h-4 w-4 text-[#05A87D]" />
                4 phân hạng
              </div>
              <p className="mt-1 text-[12px] text-[#466570]">A, B, C & Parts</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#073B4C]">
                <BatteryCharging className="h-4 w-4 text-[#05A87D]" />
                Tình trạng pin
              </div>
              <p className="mt-1 text-[12px] text-[#466570]">Công khai theo %</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#073B4C]">
                <Truck className="h-4 w-4 text-[#05A87D]" />
                Phí giao hàng
              </div>
              <p className="mt-1 text-[12px] text-[#466570]">Miễn phí từ 500.000 ₫</p>
            </div>
          </div>
        </div>

        {/* Right column: layered laptop visual with subtle vertical scroll parallax */}
        <div className="relative lg:col-span-7">
          <div className="relative mx-auto flex min-h-[380px] max-w-[740px] items-center justify-center py-6 lg:min-h-[540px]">
            {/* Parallax Layer 1: Architectural Background Block */}
            <div
              ref={bgLayerRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 right-0 left-8 rounded-[32px] border border-[#073B4C]/8 bg-[#DCE8EC] will-change-transform lg:left-14"
            >
              <div className="absolute top-6 right-6 h-2.5 w-16 rounded-full bg-[#06D6A0]/70" />
              <div
                className="absolute inset-0 rounded-[32px] opacity-35"
                style={{
                  backgroundImage:
                    'radial-gradient(#073B4C 0.85px, transparent 0.85px)',
                  backgroundSize: '22px 22px',
                }}
              />
            </div>

            {/* Parallax Layer 2: Large Laptop Photo */}
            <div
              ref={imageLayerRef}
              className="relative z-10 w-[92%] overflow-hidden rounded-[24px] border border-white/90 bg-white shadow-[0_32px_70px_-28px_rgba(7,59,76,0.28)] will-change-transform"
            >
              {heroProduct.image ? (
                <img
                  src={heroProduct.image}
                  alt={heroProduct.name}
                  className="aspect-[16/11] w-full object-contain p-8"
                  fetchPriority="high"
                />
              ) : (
                <div className="grid aspect-[16/11] place-items-center text-sm text-[#466570]">
                  Chưa có ảnh
                </div>
              )}
            </div>

            <div
              ref={tagLayerRef}
              className="absolute bottom-2 left-2 z-20 will-change-transform sm:bottom-4 sm:left-4"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(heroProduct)}
                className="flex flex-col gap-1 rounded-2xl border border-[#073B4C]/10 bg-white/95 px-5 py-3.5 text-left shadow-[0_18px_40px_-18px_rgba(7,59,76,0.28)] backdrop-blur-md motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 cursor-pointer"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold text-[#073B4C]">
                    {heroProduct.name}
                  </span>
                  <span className={`rounded-md border px-2 py-0.5 text-[12px] font-semibold ${grade.badgeClass}`}>
                    {grade.shortLabel}
                  </span>
                </span>
                <span className="flex items-center gap-3 font-mono text-[13px]">
                  <span className="font-semibold text-[#073B4C]">
                    {formatVND(heroProduct.price)}
                  </span>
                  {heroProduct.battery !== null && (
                    <span className="text-[#466570]">Pin {heroProduct.battery}%</span>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
