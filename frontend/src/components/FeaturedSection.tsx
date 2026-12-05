import { type FocusEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMotionEnvironment } from '../hooks/useMotionEnvironment';
import type { Product } from '../types';
import ProductCard from './ProductCard';

interface FeaturedSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const HEADER_HEIGHT = 77;

export default function FeaturedSection({
  products,
  onSelectProduct,
}: FeaturedSectionProps) {
  const { canAnimateScroll } = useMotionEnvironment();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const maxTranslateRef = useRef(0);
  const scrollDistanceRef = useRef(0);
  const [sectionHeight, setSectionHeight] = useState<number>(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const isPinned = canAnimateScroll && products.length > 1;

  const syncMetrics = useCallback(() => {
    if (!isPinned || !trackRef.current || !viewportRef.current || !pinRef.current) return;

    const trackWidth = trackRef.current.scrollWidth;
    const viewportWidth = viewportRef.current.clientWidth;
    const maxTranslate = Math.max(0, trackWidth - viewportWidth);
    maxTranslateRef.current = maxTranslate;

    // Vertical scroll budget proportional to horizontal travel distance
    const scrollDistance = Math.round(maxTranslate * 1.15);
    scrollDistanceRef.current = scrollDistance;
    setSectionHeight(pinRef.current.clientHeight + scrollDistance);
  }, [isPinned]);

  useEffect(() => {
    if (!isPinned) {
      if (trackRef.current) trackRef.current.style.transform = '';
      return;
    }

    syncMetrics();

    const resizeObserver = new ResizeObserver(() => {
      syncMetrics();
    });

    if (trackRef.current) resizeObserver.observe(trackRef.current);
    if (viewportRef.current) resizeObserver.observe(viewportRef.current);
    window.addEventListener('resize', syncMetrics, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncMetrics);
    };
  }, [isPinned, syncMetrics, products.length]);

  useEffect(() => {
    if (!isPinned) return;

    let rafId = 0;

    const updateHorizontalTrack = () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const rect = section.getBoundingClientRect();
      const scrollable = scrollDistanceRef.current;
      const rawProgress = scrollable > 0 ? (HEADER_HEIGHT - rect.top) / scrollable : 0;
      const progress = Math.max(0, Math.min(1, rawProgress));
      const translateX = -progress * maxTranslateRef.current;

      track.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      }

      const nextIndex = Math.min(
        products.length - 1,
        Math.round(progress * (products.length - 1)),
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateHorizontalTrack);
    };

    updateHorizontalTrack();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isPinned, sectionHeight, products.length]);

  const scrollToProgress = (progress: number, behavior: ScrollBehavior) => {
    const section = sectionRef.current;
    if (!section || scrollDistanceRef.current <= 0) return;

    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: sectionTop - HEADER_HEIGHT + Math.max(0, Math.min(1, progress)) * scrollDistanceRef.current,
      behavior,
    });
  };

  const scrollToStep = (direction: -1 | 1) => {
    const stepCount = Math.max(1, products.length - 1);
    const targetIndex = Math.max(0, Math.min(stepCount, activeIndex + direction));
    scrollToProgress(targetIndex / stepCount, 'smooth');
  };

  const revealFocusedCard = (event: FocusEvent<HTMLDivElement>) => {
    const section = sectionRef.current;
    const scrollDistance = scrollDistanceRef.current;
    if (!section || scrollDistance <= 0 || !event.target.matches(':focus-visible')) return;

    const viewport = event.currentTarget.getBoundingClientRect();
    const card = event.target.getBoundingClientRect();
    const leftOverlap = card.left - viewport.left - 8;
    const rightOverlap = card.right - viewport.right + 8;
    const offset = leftOverlap < 0 ? leftOverlap : Math.max(0, rightOverlap);
    if (offset === 0 || maxTranslateRef.current <= 0) return;

    const progress = Math.max(0, Math.min(1, (HEADER_HEIGHT - section.getBoundingClientRect().top) / scrollDistance));
    scrollToProgress(progress + offset / maxTranslateRef.current, 'instant');
  };

  if (products.length === 0) return null;

  // Static fallback on narrow viewports or when prefers-reduced-motion is enabled
  if (!isPinned) {
    return (
      <section
        id="featured"
        className="border-y border-[#073B4C]/8 bg-[#E8EFF1]/65 py-16"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[30px] font-semibold tracking-[-0.025em] text-[#073B4C]">
              Thiết bị nổi bật
            </h2>
            <span className="font-mono text-[13px] text-[#466570]">
              {products.length} thiết bị
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="featured"
      ref={sectionRef}
      style={sectionHeight > 0 ? { height: `${sectionHeight}px` } : undefined}
      className="relative"
    >
      <div
        ref={pinRef}
        style={{ top: HEADER_HEIGHT, height: `calc(100svh - ${HEADER_HEIGHT}px)` }}
        className="sticky flex flex-col justify-center overflow-clip bg-[#E8EFF1]/70"
      >
        {/* Header Row */}
        <div className="mx-auto mb-8 flex w-full max-w-[1440px] items-end justify-between px-12">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.06em] text-[#466570] uppercase">
              Cuộn để trượt ngang
            </p>
            <h2 className="mt-1.5 text-[36px] font-semibold tracking-[-0.025em] text-[#073B4C]">
              Thiết bị nổi bật
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3" aria-hidden="true">
              <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#073B4C]/12">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left rounded-full bg-[#06D6A0] will-change-transform"
                  style={{ transform: 'scaleX(0.06)' }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToStep(-1)}
                disabled={activeIndex === 0}
                aria-label="Thiết bị trước"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#073B4C]/12 bg-white text-[#073B4C] transition-colors hover:border-[#073B4C]/30 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToStep(1)}
                disabled={activeIndex === products.length - 1}
                aria-label="Thiết bị tiếp theo"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#073B4C]/12 bg-white text-[#073B4C] transition-colors hover:border-[#073B4C]/30 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Track Viewport — right edge intentionally reveals next card peek */}
        <div ref={viewportRef} onFocusCapture={revealFocusedCard} className="w-full overflow-visible">
          <div
            ref={trackRef}
            className="flex w-max gap-6 will-change-transform"
            style={{
              paddingLeft: 'max(3rem, calc((100vw - 1440px) / 2 + 3rem))',
              paddingRight: 'max(3rem, calc((100vw - 1440px) / 2 + 3rem))',
            }}
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                className="w-[min(32vw,410px)] shrink-0 [&>div:first-child]:max-h-[36svh]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
