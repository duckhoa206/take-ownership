import { useEffect, useState } from 'react';
import { ApiError, listOrders, listProducts, placeOrder, saveProduct } from './api';
import type { ProductInput } from './api';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import CatalogSection from './components/CatalogSection';
import CheckoutModal from './components/CheckoutModal';
import FeaturedSection from './components/FeaturedSection';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ProductDetailModal from './components/ProductDetailModal';
import type { CartItem, CustomerInfo, Order, Product } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<'store' | 'admin'>('store');
  const [adminInitialTab, setAdminInitialTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[] | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [ordersError, setOrdersError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listProducts(controller.signal).then(
      (items) => { if (!controller.signal.aborted) setProducts(items); },
      () => { if (!controller.signal.aborted) setCatalogError(true); },
    );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (activeView !== 'admin') return;

    const controller = new AbortController();
    setOrders(null);
    setOrdersError('');
    listOrders(controller.signal).then(
      (items) => { if (!controller.signal.aborted) setOrders(items); },
      () => {
        if (!controller.signal.aborted) setOrdersError('Không thể tải đơn hàng. Mở lại quản trị để thử lại.');
      },
    );
    return () => controller.abort();
  }, [activeView, completedOrder?.id]);

  if (!products) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-16">
        {catalogError ? (
          <p role="alert">Không thể tải danh sách sản phẩm. Vui lòng tải lại trang.</p>
        ) : (
          <p role="status">Đang tải danh sách sản phẩm…</p>
        )}
      </main>
    );
  }

  const featuredProducts = products.filter((product) => product.featured);
  const heroProduct = products.find((product) => product.id === 'd01') ?? featuredProducts[0] ?? products[0];
  const selectedProduct = products.find((product) => product.id === selectedProductId) ?? null;
  const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);

  const selectProduct = (product: Product) => setSelectedProductId(product.id);

  const navigateSection = (id: string) => {
    setActiveView('store');
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  };

  const openAdmin = (tab: 'products' | 'orders') => {
    setAdminInitialTab(tab);
    setActiveView('admin');
    window.scrollTo({ top: 0 });
  };

  const addToCart = (product: Product, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity <= 0 || product.stock <= 0) return;

    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (!existing) {
        return [...current, { productId: product.id, quantity: Math.min(quantity, product.stock) }];
      }
      return current.map((item) => item.productId === product.id
        ? { ...item, quantity: Math.min(existing.quantity + quantity, product.stock) }
        : item);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (!Number.isInteger(quantity)) return;
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const product = products.find((item) => item.id === productId);
    if (!product || quantity > product.stock) return;
    setCart((current) => current.map((item) => item.productId === productId ? { ...item, quantity } : item));
  };

  const closeCheckout = () => {
    setIsCheckoutOpen(false);
    setCompletedOrder(null);
  };

  const submitOrder = async (customer: CustomerInfo) => {
    try {
      const result = await placeOrder(cart, customer);
      setProducts(result.products);
      setCart([]);
      setCompletedOrder(result.order);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const current = await listProducts().catch(() => null);
        if (current) setProducts(current);
      }
      throw error;
    }
  };

  const persistProduct = async (input: ProductInput, id: string | null) => {
    const product = await saveProduct(input, id);
    setProducts((current) => {
      if (!current) return current;
      return id === null ? [...current, product] : current.map((item) => item.id === id ? product : item);
    });
  };

  return (
    <div className="min-h-screen bg-[#F0F4F5] text-[#073B4C]">
      <Header
        activeView={activeView}
        cartCount={totalCartItems}
        onSwitchView={(view) => {
          if (view === 'admin') {
            openAdmin('products');
          } else {
            setActiveView('store');
            window.scrollTo({ top: 0 });
          }
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateSection={navigateSection}
      />

      {activeView === 'store' ? (
        <main>
          {heroProduct && (
            <HeroSection
              heroProduct={heroProduct}
              onExploreAll={() => navigateSection('all-products')}
              onSelectProduct={selectProduct}
            />
          )}
          <FeaturedSection products={featuredProducts} onSelectProduct={selectProduct} />
          <CatalogSection products={products} onSelectProduct={selectProduct} />
        </main>
      ) : (
        <AdminDashboard
          key={adminInitialTab}
          initialTab={adminInitialTab}
          products={products}
          orders={orders}
          ordersError={ordersError}
          onSaveProduct={persistProduct}
        />
      )}

      <ProductDetailModal
        key={selectedProductId ?? 'closed'}
        product={selectedProduct}
        cartQuantity={cart.find((item) => item.productId === selectedProductId)?.quantity ?? 0}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={addToCart}
      />
      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        products={products}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          setCompletedOrder(null);
          setIsCheckoutOpen(true);
        }}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        cart={cart}
        products={products}
        completedOrder={completedOrder}
        onClose={closeCheckout}
        onSubmitOrder={submitOrder}
        onOpenAdminOrders={() => {
          closeCheckout();
          openAdmin('orders');
        }}
      />
    </div>
  );
}
