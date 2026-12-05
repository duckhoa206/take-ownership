import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  GRADE_DETAILS,
  PRODUCT_CATEGORIES,
  PRODUCT_GRADES,
} from '../data/catalog';
import type { Product, ProductCategory, ProductGrade } from '../types';
import ProductCard from './ProductCard';

interface CatalogSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const sortOptions = {
  default: 'Mặc định',
  'price-asc': 'Giá thấp đến cao',
  'price-desc': 'Giá cao đến thấp',
  'battery-asc': 'Pin thấp đến cao',
  'battery-desc': 'Pin cao đến thấp',
} as const;
type SortOrder = keyof typeof sortOptions;

export default function CatalogSection({
  products,
  onSelectProduct,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | 'Tất cả'
  >('Tất cả');
  const [selectedGrade, setSelectedGrade] = useState<ProductGrade | 'Tất cả'>(
    'Tất cả',
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matches = products.filter((item) => {
      const matchesName = item.name.toLowerCase().includes(normalizedQuery);
      const matchesCategory =
        selectedCategory === 'Tất cả' || item.category === selectedCategory;
      const matchesGrade =
        selectedGrade === 'Tất cả' || item.grade === selectedGrade;
      return matchesName && matchesCategory && matchesGrade;
    });
    if (sortOrder === 'default') return matches;

    const field = sortOrder.startsWith('price') ? 'price' : 'battery';
    const direction = sortOrder.endsWith('asc') ? 1 : -1;
    return matches.sort((first, second) => {
      const left = first[field];
      const right = second[field];
      if (left === null) return right === null ? 0 : 1;
      if (right === null) return -1;
      return direction * (left - right);
    });
  }, [products, searchQuery, selectedCategory, selectedGrade, sortOrder]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'Tất cả' ||
    selectedGrade !== 'Tất cả';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Tất cả');
    setSelectedGrade('Tất cả');
    setSortOrder('default');
  };

  return (
    <section
      id="all-products"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-6 py-20 lg:px-12 lg:py-24"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 className="text-[32px] font-semibold tracking-[-0.025em] text-[#073B4C] lg:text-[38px]">
          Tất cả sản phẩm
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <span aria-live="polite" className="font-mono text-[13px] font-medium text-[#466570]">
            Hiển thị {filteredProducts.length} / {products.length} sản phẩm
          </span>
          <label className="flex items-center gap-2 text-[13px] font-medium text-[#466570]">
            Sắp xếp
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="rounded-lg border border-[#073B4C]/12 bg-white px-3 py-1.5 text-[#073B4C]"
            >
              {Object.entries(sortOptions).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          {(hasActiveFilter || sortOrder !== 'default') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#073B4C]/12 bg-white px-3 py-1.5 text-[13px] font-medium text-[#073B4C] transition-colors hover:bg-[#F8FAFB] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-10 rounded-2xl border border-[#073B4C]/8 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(7,59,76,0.18)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-[340px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#466570]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên thiết bị (vd: MacBook, XPS...)"
              aria-label="Tìm tên thiết bị"
              className="w-full rounded-xl border border-[#073B4C]/14 bg-[#F7FAFB] py-2.5 pr-4 pl-10 text-[14px] text-[#073B4C] placeholder:text-[#6B8690] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[12px] font-semibold tracking-[0.04em] text-[#466570] uppercase">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Loại:
              </span>
              {(['Tất cả', ...PRODUCT_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#073B4C] text-white'
                        : 'bg-[#F0F4F5] text-[#466570] hover:bg-[#E2EBEE] hover:text-[#073B4C]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Grade Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[12px] font-semibold tracking-[0.04em] text-[#466570] uppercase">
                Hạng:
              </span>
              {(['Tất cả', ...PRODUCT_GRADES] as const).map((grade) => {
                const active = selectedGrade === grade;
                const label =
                  grade === 'Tất cả' ? 'Tất cả' : GRADE_DETAILS[grade].shortLabel;
                return (
                  <button
                    key={grade}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedGrade(grade)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#06D6A0] font-semibold text-[#073B4C]'
                        : 'bg-[#F0F4F5] text-[#466570] hover:bg-[#E2EBEE] hover:text-[#073B4C]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#073B4C]/18 bg-white px-6 py-16 text-center">
          <p className="text-[18px] font-semibold text-[#073B4C]">
            Không tìm thấy thiết bị phù hợp
          </p>
          <p className="mt-2 max-w-md text-[14px] text-[#466570]">
            Thử đổi từ khóa tìm kiếm hoặc chọn lại bộ lọc loại thiết bị và phân hạng.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#06D6A0] px-5 py-2.5 text-[14px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Xem tất cả thiết bị
          </button>
        </div>
      )}
    </section>
  );
}
