import seed from '../../../seed/seed-products.json';
import type { ProductCategory, ProductGrade } from '../types';

export const PRODUCT_CATEGORIES = seed.categories.map(({ name }) => name as ProductCategory);
export const PRODUCT_GRADES = seed.grades.map(({ code }) => code as ProductGrade);

export const GRADE_DETAILS: Record<
  ProductGrade,
  { label: string; shortLabel: string; summary: string; badgeClass: string }
> = {
  A: {
    label: 'Hạng A',
    shortLabel: 'Hạng A',
    summary: 'Như mới',
    badgeClass: 'bg-[#E2FBF4] text-[#05684E] border-[#B2F1DF]',
  },
  B: {
    label: 'Hạng B',
    shortLabel: 'Hạng B',
    summary: 'Trầy nhẹ',
    badgeClass: 'bg-[#E6F1F5] text-[#073B4C] border-[#C5DCE4]',
  },
  C: {
    label: 'Hạng C',
    shortLabel: 'Hạng C',
    summary: 'Trầy rõ',
    badgeClass: 'bg-[#FEF3DF] text-[#8A5404] border-[#F7DBA6]',
  },
  Parts: {
    label: 'Parts',
    shortLabel: 'Parts',
    summary: 'Lấy linh kiện',
    badgeClass: 'bg-[#FDECEB] text-[#9A2B26] border-[#F7C6C3]',
  },
};

export const IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'Không có ảnh', url: '' },
  ...seed.products.map(({ name, image }) => ({
    label: name,
    url: `/seed/${image}`,
  })),
];
