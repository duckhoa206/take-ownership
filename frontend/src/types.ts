export type ProductCategory =
  | 'Laptop'
  | 'Điện thoại'
  | 'Máy tính bảng'
  | 'Phụ kiện';

export type ProductGrade = 'A' | 'B' | 'C' | 'Parts';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  grade: ProductGrade;
  price: number;
  battery: number | null;
  stock: number;
  image: string;
  featured: boolean;
  description: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  address: string;
}

export const ORDER_STATUSES = ['Mới đặt', 'Đang giao', 'Hoàn tất', 'Đã hủy'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  productName: string;
  grade: ProductGrade;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  code: string;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type OrderSummary = Pick<Order, 'code' | 'status' | 'createdAt'>;
