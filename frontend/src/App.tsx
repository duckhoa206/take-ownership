import { useCallback, useEffect, useState } from 'react';
import { ApiError, deleteProduct, listOrders, listProducts, loadStoreConfig, placeOrder, saveProduct, updateOrderStatus } from './api';
import type { ProductInput, StoreConfig } from './api';
import AdminDashboard from './components/AdminDashboard';
import CartDrawer from './components/CartDrawer';
import CatalogSection from './components/CatalogSection';
import CatalogAssistant from './components/CatalogAssistant';
import CheckoutModal from './components/CheckoutModal';
import FeaturedSection from './components/FeaturedSection';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import OrderLookup from './components/OrderLookup';
import ProductDetailModal from './components/ProductDetailModal';
import StoreFooter from './components/StoreFooter';
import { loadCart, persistCart, removeUnavailableItems } from './data/cart';
import type { CartItem, CustomerInfo, Order, OrderStatus, Product } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<'store' | 'admin'>(() =>
    window.location.pathname === '/quan-tri' ? 'admin' : 'store',
  );
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);
  const [adminInitialTab, setAdminInitialTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[] | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [ordersError, setOrdersError] = useState('');
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const replaceCatalog = useCallback((items: Product[]) => {
    setProducts(items);
    setCart((current) => removeUnavailableItems(current, items));
  }, []);

  useEffect(() => { persistCart(cart); }, [cart]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([listProducts(controller.signal), loadStoreConfig(controller.signal)]).then(
      ([items, config]) => {
        if (controller.signal.aborted) return;
        replaceCatalog(items);
        setStoreConfig(config);
      },
      () => { if (!controller.signal.aborted) setCatalogError(true); },
    );
    return () => controller.abort();
  }, [replaceCatalog]);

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

  if (!products || !storeConfig) {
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
    if (!product) return;
    setCart((current) => current.map((item) =>
      item.productId === productId && (quantity <= product.stock || quantity < item.quantity)
        ? { ...item, quantity }
        : item,
    ));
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
        if (current) replaceCatalog(current);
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

  const persistProductDeletion = async (productId: string) => {
    await deleteProduct(productId);
    setProducts((current) => current?.filter((product) => product.id !== productId) ?? null);
    removeFromCart(productId);
  };

  const persistOrderStatus = async (orderId: string, status: OrderStatus) => {
    const result = await updateOrderStatus(orderId, status);
    replaceCatalog(result.products);
    setOrders((current) => current?.map((order) => order.id === orderId ? result.order : order) ?? current);
  };

  return (
    <div className="min-h-screen bg-[#F0F4F5] text-[#073B4C]">
      <Header
        activeView={activeView}
        cartCount={totalCartItems}
        showAdmin={storeConfig.adminEnabled}
        showOrderLookup={storeConfig.checkoutEnabled}
        onSwitchView={(view) => {
          if (storeConfig.adminLoginRequired && view !== activeView) {
            window.location.assign(view === 'admin' ? '/quan-tri' : '/');
            return;
          }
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
          {!storeConfig.checkoutEnabled && (
            <p className="mx-auto max-w-6xl px-6 pt-4 text-sm text-[#466570]">
              Bản demo hỗ trợ xem sản phẩm và chat. Tính năng đặt hàng chưa được bật.
            </p>
          )}
          {heroProduct && (
            <HeroSection
              heroProduct={heroProduct}
              onExploreAll={() => navigateSection('all-products')}
              onSelectProduct={selectProduct}
            />
          )}
          <FeaturedSection products={featuredProducts} onSelectProduct={selectProduct} />
          <CatalogSection products={products} onSelectProduct={selectProduct} />
          {storeConfig.checkoutEnabled && <OrderLookup />}
          <CatalogAssistant hidden={isCartOpen || isCheckoutOpen || selectedProduct !== null} />
        </main>
      ) : (
        <AdminDashboard
          key={adminInitialTab}
          initialTab={adminInitialTab}
          products={products}
          orders={orders}
          ordersError={ordersError}
          onSaveProduct={persistProduct}
          onDeleteProduct={persistProductDeletion}
          onUpdateOrderStatus={persistOrderStatus}
        />
      )}

      {activeView === 'store' && <StoreFooter />}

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
        checkoutEnabled={storeConfig.checkoutEnabled}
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
        onOpenAdminOrders={storeConfig.adminLoginRequired ? undefined : () => {
          closeCheckout();
          openAdmin('orders');
        }}
      />
    </div>
  );
}
