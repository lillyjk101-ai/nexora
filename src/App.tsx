import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_SAVED_ADDRESSES } from './data/catalog';
import {
  AccountSection,
  CartItem,
  CategoryId,
  DemoUser,
  FilterState,
  Order,
  PageView,
  PCBuildSelection,
  Product,
  SavedAddress,
} from './types/nexora';
import { CustomCursor } from './components/CustomCursor';
import { GlobalScrollProgressBar } from './components/ProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VelocityStrip } from './components/VelocityStrip';
import { EditorialStats } from './components/EditorialStats';
import { SixAislesSection } from './components/SixAislesSection';
import { ProductDiscoverySection } from './components/ProductDiscoverySection';
import { BuiltToBeHeldSection } from './components/BuiltToBeHeldSection';
import { PromoAndMarqueeSection } from './components/PromoAndMarqueeSection';
import { CatalogPage } from './components/CatalogPage';
import { PCBuilderPage } from './components/PCBuilderPage';
import { OffersPage } from './components/OffersPage';
import { WishlistPage } from './components/WishlistPage';
import { CartPage } from './components/CartPage';
import { AccountPage } from './components/AccountPage';
import { Footer } from './components/Footer';
import { QuickViewModal } from './components/Overlays';

const STORAGE_KEYS = {
  cart: 'nexora_cart_v2',
  wishlist: 'nexora_wishlist_v2',
  orders: 'nexora_orders_v2',
  user: 'nexora_demo_user_v2',
  addresses: 'nexora_saved_addresses_v2',
};

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  minRating: 0,
  sortBy: 'featured',
  searchQuery: '',
};

const DEFAULT_DEMO_USER: DemoUser = {
  isSignedIn: true,
  name: 'Aarav Mehta',
  email: 'aarav.mehta@nexora.tech',
  phone: '9876543210',
  tier: 'Nexora Black Member',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [accountSection, setAccountSection] =
    useState<AccountSection>('personal');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, [])
  );
  const [demoUser, setDemoUser] = useState<DemoUser>(() =>
    readStorage<DemoUser>(STORAGE_KEYS.user, DEFAULT_DEMO_USER)
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, DEFAULT_SAVED_ADDRESSES)
  );

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.wishlist,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(demoUser));
    } catch {
      // ignore
    }
  }, [demoUser]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.addresses,
        JSON.stringify(savedAddresses)
      );
    } catch {
      // ignore
    }
  }, [savedAddresses]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const handleNavigate = (page: PageView, category?: CategoryId | 'all') => {
    setCurrentPage(page);
    if (category !== undefined) {
      setFilters((prev) => ({
        ...prev,
        categories: category === 'all' ? [] : [category],
        sortBy: page === 'new-in' ? 'newest' : prev.sortBy,
      }));
    } else if (page === 'new-in') {
      setFilters((prev) => ({
        ...prev,
        categories: [],
        sortBy: 'newest',
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, chosenVariant?: string) => {
    const variant = chosenVariant || product.variants[0] || product.finishName;
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.variant === variant
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.variant === variant
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          image: product.image,
          variant,
          quantity: 1,
        },
      ];
    });
    showToast(`Added ${product.name} to Shopping Bag`);
  };

  const handleAddBuildToCart = (
    build: PCBuildSelection,
    totalPrice: number
  ) => {
    const buildId = `custom-pc-${build['Processor'].id}-${build['Graphics Card'].id}`;
    const variant = `${build['Processor'].name} · ${build['Graphics Card'].name}`;
    setCart((prev) => [
      ...prev,
      {
        id: buildId,
        name: 'Custom Nexora Workstation Rig',
        brand: 'NEXORA LABS',
        category: 'pc-builder',
        price: totalPrice,
        image: '',
        variant,
        quantity: 1,
        isCustomBuild: true,
        buildSummary: Object.values(build).map((c) => `${c.category}: ${c.name}`),
      },
    ]);
    showToast('Custom PC configuration added to Shopping Bag');
    handleNavigate('cart');
  };

  const handleSaveBuildToWishlist = () => {
    showToast('Custom PC configuration saved');
  };

  const handleToggleWishlist = (id: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showToast('Removed from My Wishlist');
        return prev.filter((item) => item !== id);
      }
      showToast('Saved to My Wishlist');
      return [...prev, id];
    });
  };

  const handleUpdateCartQty = (id: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.id === id && item.variant === variant))
    );
  };

  const handlePlaceDemoOrder = (params: {
    customerName: string;
    shippingCity: string;
    couponApplied?: string;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
  }): Order => {
    const newOrder: Order = {
      id: `NX-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal: params.subtotal,
      discount: params.discount,
      shipping: params.shipping,
      total: params.total,
      couponApplied: params.couponApplied,
      customerName: params.customerName,
      shippingCity: params.shippingCity,
      status: 'Confirmed — Preparing Dispatch',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const handleSaveAddress = (addr: SavedAddress) => {
    setSavedAddresses((prev) => {
      const exists = prev.some((a) => a.id === addr.id);
      const base = addr.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      if (exists) {
        return base.map((a) => (a.id === addr.id ? addr : a));
      }
      return [...base, addr];
    });
    showToast('Address saved');
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      if (
        remaining.length > 0 &&
        !remaining.some((a) => a.isDefault)
      ) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    showToast('Address removed');
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
    showToast('Default address updated');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const defaultAddress =
    savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <CustomCursor />
      <GlobalScrollProgressBar />

      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onNavigateAccountSection={(sec) => {
          setAccountSection(sec);
          handleNavigate('account');
        }}
        onToggleSignIn={() => {
          setDemoUser((prev) => {
            const nextSignedIn = !prev.isSignedIn;
            showToast(
              nextSignedIn
                ? 'Signed in to demo session'
                : 'Signed out of demo session'
            );
            return { ...prev, isSignedIn: nextSignedIn };
          });
        }}
        searchQuery={filters.searchQuery}
        onSearchChange={(q) => setFilters((prev) => ({ ...prev, searchQuery: q }))}
        onSelectSearchProduct={(product) => setQuickViewProduct(product)}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        demoUser={demoUser}
      />

      <AnimatePresence mode="wait">
        {currentPage === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <main>
              <HeroSection
                onSelectCategory={(cat) => handleNavigate('shop', cat)}
                onExploreCatalog={() => handleNavigate('shop', 'all')}
              />
              <VelocityStrip />
              <EditorialStats />
              <SixAislesSection
                onSelectCategory={(cat) => handleNavigate('shop', cat)}
              />
              <ProductDiscoverySection
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onQuickView={(product) => setQuickViewProduct(product)}
                onAddToCart={(product) => handleAddToCart(product)}
                onViewAllShop={() => handleNavigate('shop', 'all')}
              />
              <BuiltToBeHeldSection
                onQuickView={(product) => setQuickViewProduct(product)}
              />
              <PromoAndMarqueeSection
                onShopOffers={() => handleNavigate('offers')}
              />
            </main>
          </motion.div>
        )}

        {(currentPage === 'shop' || currentPage === 'new-in') && (
          <motion.div
            key={currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <CatalogPage
              mode={currentPage}
              filters={filters}
              onUpdateFilters={(next) =>
                setFilters((prev) => ({ ...prev, ...next }))
              }
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={(product) => setQuickViewProduct(product)}
              onAddToCart={(product) => handleAddToCart(product)}
            />
          </motion.div>
        )}

        {currentPage === 'pc-builder' && (
          <motion.div
            key="pc-builder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <PCBuilderPage
              onAddBuildToCart={handleAddBuildToCart}
              onSaveBuildToWishlist={handleSaveBuildToWishlist}
            />
          </motion.div>
        )}

        {currentPage === 'offers' && (
          <motion.div
            key="offers"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <OffersPage onShopNow={() => handleNavigate('shop', 'all')} />
          </motion.div>
        )}

        {currentPage === 'wishlist' && (
          <motion.div
            key="wishlist"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <WishlistPage
              wishlistIds={wishlistIds}
              onRemoveWishlist={handleToggleWishlist}
              onAddToCart={(product) => handleAddToCart(product)}
              onQuickView={(product) => setQuickViewProduct(product)}
              onBrowseShop={() => handleNavigate('shop', 'all')}
            />
          </motion.div>
        )}

        {currentPage === 'cart' && (
          <motion.div
            key="cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <CartPage
              items={cart}
              defaultAddress={defaultAddress}
              onUpdateQty={handleUpdateCartQty}
              onRemoveItem={handleRemoveCartItem}
              onPlaceDemoOrder={handlePlaceDemoOrder}
              onContinueShopping={() => handleNavigate('shop', 'all')}
              onViewOrders={() => {
                setAccountSection('orders');
                handleNavigate('account');
              }}
            />
          </motion.div>
        )}

        {currentPage === 'account' && (
          <motion.div
            key="account"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <AccountPage
              demoUser={demoUser}
              savedAddresses={savedAddresses}
              orders={orders}
              wishlistCount={wishlistIds.length}
              initialSection={accountSection}
              onUpdateProfile={(next) => {
                setDemoUser((prev) => ({ ...prev, ...next }));
                showToast('Personal information updated');
              }}
              onSaveAddress={handleSaveAddress}
              onDeleteAddress={handleDeleteAddress}
              onSetDefaultAddress={handleSetDefaultAddress}
              onOpenWishlist={() => handleNavigate('wishlist')}
              onToggleSignIn={() =>
                setDemoUser((prev) => ({
                  ...prev,
                  isSignedIn: !prev.isSignedIn,
                }))
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Footer onNavigate={handleNavigate} />

      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={
          quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false
        }
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(product, variant) => handleAddToCart(product, variant)}
      />

      {/* Subtle Action Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#14141B]/95 backdrop-blur-xl border border-violet-500/40 text-xs font-semibold text-white shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
