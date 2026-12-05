import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ClipboardList,
  LayoutDashboard,
  Package,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  GRADE_DETAILS,
  IMAGE_PRESETS,
  PRODUCT_CATEGORIES,
  PRODUCT_GRADES,
} from '../data/catalog';
import type { ProductInput } from '../api';
import type {
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductGrade,
} from '../types';
import { ORDER_STATUSES } from '../types';
import { formatOrderDate, formatVND } from '../utils/format';
import AdminOverview from './AdminOverview';

interface AdminDashboardProps {
  initialTab?: 'products' | 'orders';
  products: Product[];
  orders: Order[] | null;
  ordersError: string;
  onSaveProduct: (product: ProductInput, id: string | null) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  'Mới đặt': 'bg-[#E2FBF4] text-[#05684E] border-[#B2F1DF]',
  'Đang giao': 'bg-[#FEF3DF] text-[#8A5404] border-[#F7DBA6]',
  'Hoàn tất': 'bg-[#EDF2F4] text-[#466570] border-[#D3E0E5]',
  'Đã hủy': 'bg-[#FDECEB] text-[#9A2B26] border-[#F7C6C3]',
};

interface ProductFormState {
  name: string;
  category: ProductCategory;
  grade: ProductGrade;
  price: string;
  battery: string;
  stock: string;
  image: string;
  featured: boolean;
  description: string;
}

function createEmptyForm(): ProductFormState {
  return {
    name: '',
    category: 'Laptop',
    grade: 'A',
    price: '',
    battery: '',
    stock: '1',
    image: '',
    featured: false,
    description: '',
  };
}

function productToForm(p: Product): ProductFormState {
  return {
    name: p.name,
    category: p.category,
    grade: p.grade,
    price: String(p.price),
    battery: p.battery === null ? '' : String(p.battery),
    stock: String(p.stock),
    image: p.image,
    featured: p.featured,
    description: p.description,
  };
}

export default function AdminDashboard({
  initialTab = 'products',
  products,
  orders,
  ordersError,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'overview'>(initialTab);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(createEmptyForm);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const saving = useRef(false);
  const closeForm = useCallback(() => {
    if (!saving.current) setIsFormOpen(false);
  }, []);

  useEffect(() => {
    if (!isFormOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeForm();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isFormOpen, closeForm]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError('');
    setIsFormOpen(true);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (pendingAction || !window.confirm(`Xóa ${product.name} khỏi danh mục? Đơn hàng đã tạo sẽ được giữ lại.`)) return;
    setPendingAction(product.id);
    setActionError('');
    try {
      await onDeleteProduct(product.id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Không thể xóa sản phẩm.');
    } finally {
      setPendingAction(null);
    }
  };

  const handleStatusChange = async (order: Order, status: OrderStatus) => {
    if (pendingAction || order.status === status) return;
    setPendingAction(order.id);
    setActionError('');
    try {
      await onUpdateOrderStatus(order.id, status);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Không thể cập nhật trạng thái đơn.');
    } finally {
      setPendingAction(null);
    }
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setForm(productToForm(product));
    setFormError('');
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving.current) return;

    const priceNum = Number(form.price);
    const stockNum = Number(form.stock);
    const batteryNum = form.category === 'Phụ kiện' ? null : Number(form.battery);

    if (!form.name.trim()) {
      setFormError('Vui lòng nhập tên sản phẩm.');
      return;
    }
    if (!Number.isSafeInteger(priceNum) || priceNum <= 0) {
      setFormError('Giá sản phẩm phải là số nguyên dương.');
      return;
    }
    if (!form.stock.trim() || !Number.isSafeInteger(stockNum) || stockNum < 0) {
      setFormError('Tồn kho phải là số nguyên từ 0 trở lên.');
      return;
    }
    if (
      batteryNum !== null &&
      (!form.battery.trim() || !Number.isInteger(batteryNum) || batteryNum < 0 || batteryNum > 100)
    ) {
      setFormError('Phần trăm pin phải là số nguyên từ 0 đến 100.');
      return;
    }

    const nextProduct: ProductInput = {
      name: form.name.trim(),
      category: form.category,
      grade: form.grade,
      price: priceNum,
      battery: batteryNum,
      stock: stockNum,
      image: form.image,
      featured: form.featured,
      description: form.description.trim(),
    };

    saving.current = true;
    setIsSaving(true);
    setFormError('');
    try {
      await onSaveProduct(nextProduct, editingId);
      setIsFormOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Không thể lưu sản phẩm. Vui lòng thử lại.');
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  const inStockCount = products.filter((p) => p.stock > 0).length;
  const outOfStockCount = products.length - inStockCount;

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10 lg:px-12 lg:py-12">
      {/* Header & Tabs */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#073B4C]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="mt-1 text-[30px] font-semibold tracking-[-0.025em] text-[#073B4C]">
            Quản trị cửa hàng
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#073B4C]/10 bg-white p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-[#073B4C] text-white'
                : 'text-[#466570] hover:text-[#073B4C]'
            }`}
          >
            <Package className="h-4 w-4" />
            Sản phẩm
            <span className="font-mono text-[12px] opacity-80">
              ({products.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#073B4C] text-white'
                : 'text-[#466570] hover:text-[#073B4C]'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Đơn hàng
            {orders && (
              <span className="font-mono text-[12px] opacity-80">
                ({orders.length})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#073B4C] text-white'
                : 'text-[#466570] hover:text-[#073B4C]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Tổng quan
          </button>
        </div>
      </div>

      {actionError && <p role="alert" className="mb-5 rounded-xl bg-[#FDECEB] px-4 py-3 text-sm text-[#9A2B26]">{actionError}</p>}

      {activeTab === 'overview' ? (
        <AdminOverview products={products} orders={orders} ordersError={ordersError} />
      ) : activeTab === 'products' ? (
        <section>
          {/* Products Top Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-[#073B4C]/8 bg-white px-4 py-2.5">
                <span className="text-[12px] text-[#466570]">Tổng sản phẩm</span>
                <p className="font-mono text-[18px] font-bold text-[#073B4C]">
                  {products.length}
                </p>
              </div>
              <div className="rounded-xl border border-[#073B4C]/8 bg-white px-4 py-2.5">
                <span className="text-[12px] text-[#466570]">Còn hàng</span>
                <p className="font-mono text-[18px] font-bold text-[#05684E]">
                  {inStockCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#073B4C]/8 bg-white px-4 py-2.5">
                <span className="text-[12px] text-[#466570]">Hết hàng</span>
                <p className="font-mono text-[18px] font-bold text-[#9A2B26]">
                  {outOfStockCount}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              disabled={pendingAction !== null}
              className="inline-flex items-center gap-2 rounded-xl bg-[#06D6A0] px-5 py-3 text-[14px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Thêm sản phẩm
            </button>
          </div>

          {/* Products Table */}
          <div className="overflow-hidden rounded-2xl border border-[#073B4C]/8 bg-white shadow-[0_12px_30px_-24px_rgba(7,59,76,0.18)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#073B4C]/8 bg-[#F6F9FA] text-[12px] font-semibold tracking-[0.04em] text-[#466570] uppercase">
                    <th className="px-5 py-3.5">Sản phẩm</th>
                    <th className="px-4 py-3.5">Loại</th>
                    <th className="px-4 py-3.5">Hạng</th>
                    <th className="px-4 py-3.5">Pin</th>
                    <th className="px-4 py-3.5">Giá bán</th>
                    <th className="px-4 py-3.5">Tồn kho</th>
                    <th className="px-4 py-3.5">Nổi bật</th>
                    <th className="px-5 py-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#073B4C]/7 text-[14px]">
                  {products.map((product) => {
                    const gradeInfo = GRADE_DETAILS[product.grade];
                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-[#F9FCFD]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-12 w-16 shrink-0 rounded-lg bg-[#F0F4F5] object-contain"
                              />
                            ) : (
                              <div className="grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-[#F0F4F5] text-[#466570]">
                                <Package className="h-5 w-5" aria-hidden="true" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-[#073B4C]">
                                {product.name}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#466570]">
                          {product.category}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-lg border px-2.5 py-0.5 text-[12px] font-semibold ${gradeInfo.badgeClass}`}
                          >
                            {gradeInfo.shortLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[13px] text-[#073B4C]">
                          {product.battery !== null ? `${product.battery}%` : '—'}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#073B4C]">
                          {formatVND(product.price)}
                        </td>
                        <td className="px-4 py-3.5">
                          {product.stock === 0 ? (
                            <span className="inline-flex rounded-md bg-[#073B4C] px-2 py-0.5 text-[12px] font-semibold text-white">
                              Hết hàng
                            </span>
                          ) : (
                            <span className="font-mono font-medium text-[#073B4C]">
                              {product.stock}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {product.featured ? (
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#05684E]">
                              <Star className="h-3.5 w-3.5 fill-[#06D6A0] text-[#05A87D]" />
                              Có
                            </span>
                          ) : (
                            <span className="text-[12px] text-[#7D969F]">Không</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            disabled={pendingAction !== null}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#073B4C]/12 bg-white px-3 py-1.5 text-[13px] font-medium text-[#073B4C] transition-colors hover:border-[#073B4C]/30 hover:bg-[#F0F4F5] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(product)}
                            disabled={pendingAction !== null}
                            aria-label={`Xóa sản phẩm ${product.name}`}
                            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-[#9A2B26]/20 bg-white px-3 py-1.5 text-[13px] font-medium text-[#9A2B26] hover:bg-[#FDECEB] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {pendingAction === product.id ? 'Đang xóa…' : 'Xóa'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        /* Orders Tab — newest first */
        <section>
          <div className="overflow-hidden rounded-2xl border border-[#073B4C]/8 bg-white shadow-[0_12px_30px_-24px_rgba(7,59,76,0.18)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#073B4C]/8 bg-[#F6F9FA] text-[12px] font-semibold tracking-[0.04em] text-[#466570] uppercase">
                    <th className="px-5 py-3.5">Mã đơn</th>
                    <th className="px-4 py-3.5">Khách hàng</th>
                    <th className="px-4 py-3.5">Sản phẩm</th>
                    <th className="px-4 py-3.5">Thời gian</th>
                    <th className="px-4 py-3.5">Tổng tiền</th>
                    <th className="px-5 py-3.5">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#073B4C]/7 text-[14px]">
                  {!orders?.length && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-[#466570]">
                        {ordersError ? (
                          <p role="alert">{ordersError}</p>
                        ) : orders ? (
                          'Chưa có đơn hàng nào.'
                        ) : (
                          <p role="status">Đang tải đơn hàng…</p>
                        )}
                      </td>
                    </tr>
                  )}
                  {orders?.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[#F9FCFD]"
                    >
                      <td className="px-5 py-4 font-mono font-semibold text-[#073B4C]">
                        {order.code}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#073B4C]">
                          {order.customer.fullName}
                        </p>
                        <p className="font-mono text-[12px] text-[#466570]">
                          {order.customer.phone}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <ul className="space-y-0.5 text-[13px] text-[#073B4C]">
                          {order.items.map((item, idx) => (
                            <li key={`${order.id}-${item.productId}-${idx}`}>
                              {item.productName}{' '}
                              <span className="text-[#466570]">
                                (Hạng {item.grade} × {item.quantity})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-4 font-mono text-[12px] text-[#466570]">
                        {formatOrderDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-4 font-mono font-semibold text-[#073B4C]">
                        {formatVND(order.total)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Trạng thái ${order.code}`}
                          value={order.status}
                          disabled={pendingAction !== null}
                          onChange={(event) => void handleStatusChange(order, event.target.value as OrderStatus)}
                          className={`rounded-lg border px-2.5 py-1 text-[13px] font-semibold ${STATUS_STYLES[order.status]}`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#073B4C]/45 p-4 backdrop-blur-xs"
          onClick={closeForm}
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-3xl border border-[#073B4C]/10 bg-white p-6 shadow-[0_32px_90px_-24px_rgba(7,59,76,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#073B4C]">
                {editingId ? 'Sửa thông tin sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Đóng biểu mẫu"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#466570] hover:bg-[#F0F4F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4" aria-busy={isSaving}>
              <fieldset disabled={isSaving} className="space-y-4">
                <div>
                  <label htmlFor="product-name" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                    Tên sản phẩm *
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="VD: MacBook Pro 14 M1 Pro"
                    className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="product-category" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                      Loại thiết bị
                    </label>
                    <select
                      id="product-category"
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as ProductCategory,
                        }))
                      }
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="product-grade" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                      Phân hạng
                    </label>
                    <select
                      id="product-grade"
                      value={form.grade}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          grade: e.target.value as ProductGrade,
                        }))
                      }
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    >
                      {PRODUCT_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {GRADE_DETAILS[g].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="product-price" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                      Giá bán (VND) *
                    </label>
                    <input
                      id="product-price"
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={form.price}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, price: e.target.value }))
                      }
                      placeholder="14900000"
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 font-mono text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="product-stock" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                      Tồn kho *
                    </label>
                    <input
                      id="product-stock"
                      type="number"
                      min={0}
                      step={1}
                      required
                      value={form.stock}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, stock: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 font-mono text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {form.category !== 'Phụ kiện' && (
                    <div>
                      <label htmlFor="product-battery" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                        Pin (%) *
                      </label>
                      <input
                        id="product-battery"
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        required
                        value={form.battery}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, battery: e.target.value }))
                        }
                        className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 font-mono text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="product-image" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                    Ảnh sản phẩm
                  </label>
                  <select
                    id="product-image"
                    value={form.image}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                  >
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.url} value={preset.url}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="product-description" className="mb-1.5 block text-[13px] font-medium text-[#073B4C]">
                    Mô tả tình trạng
                  </label>
                  <textarea
                    id="product-description"
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Ghi chú ngoại hình, màn hình, phụ kiện đi kèm..."
                    className="w-full resize-none rounded-xl border border-[#073B4C]/15 bg-[#F8FAFB] px-3.5 py-2.5 text-[14px] text-[#073B4C] focus:border-[#06D6A0] focus:bg-white focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 rounded-xl bg-[#F4F8F9] px-4 py-3 text-[14px] font-medium text-[#073B4C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#073B4C]"
                  />
                  Hiển thị trong mục “Thiết bị nổi bật” trên trang chủ
                </label>
              </fieldset>

              {formError && (
                <p role="alert" className="text-[13px] font-medium text-[#9A2B26]">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className="rounded-xl border border-[#073B4C]/14 bg-white px-5 py-2.5 text-[14px] font-medium text-[#073B4C] hover:bg-[#F8FAFB] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-[#06D6A0] px-6 py-2.5 text-[14px] font-semibold text-[#073B4C] transition-colors hover:bg-[#05BE8E] cursor-pointer disabled:cursor-wait disabled:opacity-60"
                >
                  {isSaving ? 'Đang lưu…' : editingId ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
