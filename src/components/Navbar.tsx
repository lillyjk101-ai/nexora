import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  Headphones,
  Heart,
  Laptop,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Smartphone,
  Tablet,
  User,
  Watch,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import {
  AccountSection,
  CategoryId,
  DemoUser,
  PageView,
  Product,
} from '../types/nexora';
import { formatINR } from '../utils/storeLogic';
import { StudioImage } from './ProductVisual';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView, category?: CategoryId | 'all') => void;
  onNavigateAccountSection: (section: AccountSection) => void;
  onToggleSignIn: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectSearchProduct: (product: Product) => void;
  cartCount: number;
  wishlistCount: number;
  demoUser: DemoUser;
}

const CATEGORY_ICON_MAP: Record<
  CategoryId,
  { icon: React.ReactNode; colorBg: string }
> = {
  smartphones: {
    icon: <Smartphone className="w-4 h-4 text-violet-600" />,
    colorBg: 'bg-violet-100',
  },
  laptops: {
    icon: <Laptop className="w-4 h-4 text-indigo-600" />,
    colorBg: 'bg-indigo-100',
  },
  headphones: {
    icon: <Headphones className="w-4 h-4 text-purple-600" />,
    colorBg: 'bg-purple-100',
  },
  smartwatches: {
    icon: <Watch className="w-4 h-4 text-fuchsia-600" />,
    colorBg: 'bg-fuchsia-100',
  },
  tablets: {
    icon: <Tablet className="w-4 h-4 text-blue-600" />,
    colorBg: 'bg-blue-100',
  },
  accessories: {
    icon: <Cpu className="w-4 h-4 text-emerald-600" />,
    colorBg: 'bg-emerald-100',
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onNavigateAccountSection,
  onToggleSignIn,
  searchQuery,
  onSearchChange,
  onSelectSearchProduct,
  cartCount,
  wishlistCount,
  demoUser,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<CategoryId>('smartphones');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const megaTimeoutRef = useRef<number | null>(null);
  const profileTimeoutRef = useRef<number | null>(null);
  const profileHoverAtRef = useRef<number>(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
    setMegaOpen(false);
  }, [currentPage]);

  const openMega = () => {
    if (megaTimeoutRef.current) window.clearTimeout(megaTimeoutRef.current);
    setMegaOpen(true);
  };

  const closeMegaDelayed = () => {
    if (megaTimeoutRef.current) window.clearTimeout(megaTimeoutRef.current);
    megaTimeoutRef.current = window.setTimeout(() => setMegaOpen(false), 160);
  };

  const openProfile = () => {
    if (profileTimeoutRef.current) window.clearTimeout(profileTimeoutRef.current);
    setProfileOpen((wasOpen) => {
      if (!wasOpen) {
        profileHoverAtRef.current = Date.now();
      }
      return true;
    });
  };

  const closeProfileDelayed = () => {
    if (profileTimeoutRef.current) window.clearTimeout(profileTimeoutRef.current);
    profileTimeoutRef.current = window.setTimeout(() => setProfileOpen(false), 160);
  };

  const activeMegaCategory =
    CATEGORIES.find((c) => c.id === hoveredCat) || CATEGORIES[0];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchMatches = normalizedQuery
    ? PRODUCTS.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.shortSpec}`
          .toLowerCase()
          .includes(normalizedQuery)
      ).slice(0, 5)
    : [];

  // Hidden/transparent when at top of Home page; reveals smoothly on scroll or subpages
  const isRevealed =
    scrolled ||
    currentPage !== 'home' ||
    megaOpen ||
    profileOpen ||
    searchFocused ||
    mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-3 sm:px-6 ${
        isRevealed
          ? 'pt-3.5 opacity-100 translate-y-0 pointer-events-auto'
          : 'pt-2 opacity-0 -translate-y-4 pointer-events-none'
      }`}
    >
      <div className="mx-auto max-w-[1400px] rounded-2xl bg-[#0C0C10]/88 backdrop-blur-xl border border-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.45)] px-4 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* LEFT: Brand & Primary Links */}
          <div className="flex items-center gap-6 lg:gap-8 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-lg sm:text-xl font-bold tracking-[0.18em] text-white whitespace-nowrap shrink-0 hover:text-violet-400 transition-colors cursor-pointer"
            >
              NEXORA
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-6 text-[13px] font-semibold tracking-tight"
            >
              <div
                className="relative"
                onMouseEnter={openMega}
                onMouseLeave={closeMegaDelayed}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpen(false);
                    onNavigate('shop', 'all');
                  }}
                  aria-expanded={megaOpen}
                  className={`flex items-center gap-1 py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentPage === 'shop'
                      ? 'text-violet-400'
                      : 'text-zinc-200 hover:text-white'
                  }`}
                >
                  <span>Shop</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      megaOpen ? 'rotate-180 text-violet-400' : ''
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('new-in')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'new-in'
                    ? 'text-violet-400'
                    : 'text-zinc-200 hover:text-white'
                }`}
              >
                New In
              </button>

              <button
                type="button"
                onClick={() => onNavigate('pc-builder')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'pc-builder'
                    ? 'text-violet-400'
                    : 'text-zinc-200 hover:text-white'
                }`}
              >
                Build Your PC
              </button>

              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'offers'
                    ? 'text-violet-400'
                    : 'text-zinc-200 hover:text-white'
                }`}
              >
                Offers
              </button>
            </nav>
          </div>

          {/* CENTRE: Wide Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
            <label htmlFor="nexora-global-search" className="sr-only">
              Search products, brands and categories
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
              <input
                id="nexora-global-search"
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    setSearchFocused(false);
                    onNavigate('shop');
                  }
                }}
                placeholder="Search products, brands and categories"
                className="w-full h-10 pl-10 pr-8 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-violet-500 focus:bg-white/12 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 text-zinc-400 hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Live Search Dropdown */}
            <AnimatePresence>
              {searchFocused && normalizedQuery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#111116]/95 backdrop-blur-xl border border-white/12 shadow-2xl overflow-hidden z-50"
                >
                  {searchMatches.length > 0 ? (
                    <div className="divide-y divide-white/8">
                      {searchMatches.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onSelectSearchProduct(item);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/8 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-zinc-400 truncate">
                              {item.brand} · {item.category}
                            </p>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-violet-400 shrink-0">
                            {formatINR(item.price)}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          onNavigate('shop');
                        }}
                        className="w-full px-4 py-2.5 text-xs font-semibold text-violet-400 hover:bg-white/6 text-center cursor-pointer"
                      >
                        View all results in Shop
                      </button>
                    </div>
                  ) : (
                    <div className="px-4 py-5 text-center text-xs text-zinc-400">
                      No matching devices found for &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: Wishlist, Shopping Bag, Profile Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('wishlist')}
              aria-label={`Open My Wishlist (${wishlistCount} saved)`}
              className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                currentPage === 'wishlist'
                  ? 'bg-violet-600/25 text-violet-300 border border-violet-500/40'
                  : 'text-zinc-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlistCount > 0 && (
                <span
                  data-testid="wishlist-badge-count"
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-[10px] font-mono tabular-nums font-semibold text-white flex items-center justify-center"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('cart')}
              aria-label={`Open Shopping Bag (${cartCount} items)`}
              className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                currentPage === 'cart'
                  ? 'bg-violet-600/25 text-violet-300 border border-violet-500/40'
                  : 'text-zinc-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span
                data-testid="cart-badge-count"
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-[10px] font-mono tabular-nums font-semibold text-white flex items-center justify-center"
              >
                {cartCount}
              </span>
            </button>

            {/* Profile Button + Hover/Click Floating Dropdown */}
            <div
              ref={profileRef}
              className="relative"
              onMouseEnter={openProfile}
              onMouseLeave={closeProfileDelayed}
            >
              <button
                type="button"
                onClick={() => {
                  const recentlyHovered =
                    Date.now() - profileHoverAtRef.current < 500;
                  profileHoverAtRef.current = 0;
                  setProfileOpen((prev) => (recentlyHovered ? true : !prev));
                }}
                aria-expanded={profileOpen}
                aria-label="Open My Account menu"
                className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  currentPage === 'account' || profileOpen
                    ? 'ring-2 ring-violet-500 bg-violet-600/20 text-white'
                    : 'text-zinc-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {demoUser.isSignedIn ? (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-semibold text-white flex items-center justify-center">
                    {demoUser.name.charAt(0)}
                  </div>
                ) : (
                  <User className="w-4.5 h-4.5" />
                )}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.16 }}
                    data-testid="profile-dropdown-menu"
                    className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-[#121218]/96 backdrop-blur-2xl border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-2 text-sm z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-white/10 mb-1.5">
                      <p className="font-semibold text-white text-xs truncate">
                        {demoUser.isSignedIn ? demoUser.name : 'Guest Session'}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {demoUser.isSignedIn ? demoUser.email : 'Not signed in'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigateAccountSection('personal');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 transition-colors cursor-pointer text-left"
                    >
                      <User className="w-3.5 h-3.5 text-violet-400" />
                      <span>My Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigateAccountSection('orders');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 transition-colors cursor-pointer text-left"
                    >
                      <Package className="w-3.5 h-3.5 text-violet-400" />
                      <span>My Orders</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate('wishlist');
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 transition-colors cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-3.5 h-3.5 text-violet-400" />
                        <span>My Wishlist</span>
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400">
                        ({wishlistCount})
                      </span>
                    </button>

                    <div className="my-1.5 border-t border-white/10" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onToggleSignIn();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/12 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{demoUser.isSignedIn ? 'Sign Out' : 'Sign In (Demo)'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="lg:hidden h-10 w-10 rounded-xl flex items-center justify-center text-zinc-200 hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Frosted-White Glass Mega-Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              onMouseEnter={openMega}
              onMouseLeave={closeMegaDelayed}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="hidden lg:grid grid-cols-12 gap-6 mt-3 p-6 rounded-2xl bg-white/92 backdrop-blur-2xl text-zinc-950 shadow-[0_30px_80px_rgba(0,0,0,0.4)] border border-white/60"
            >
              {/* Left Category Links */}
              <div className="col-span-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase mb-3 px-3">
                    Departments
                  </p>
                  <div className="space-y-1">
                    {CATEGORIES.map((cat) => {
                      const active = hoveredCat === cat.id;
                      const meta = CATEGORY_ICON_MAP[cat.id];
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setHoveredCat(cat.id)}
                          onFocus={() => setHoveredCat(cat.id)}
                          onClick={() => {
                            setMegaOpen(false);
                            onNavigate('shop', cat.id);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors cursor-pointer ${
                            active
                              ? 'bg-zinc-950/6 text-zinc-950'
                              : 'text-zinc-700 hover:bg-zinc-950/4'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center ${meta.colorBg}`}
                            >
                              {meta.icon}
                            </span>
                            <div className="text-left">
                              <span className="block text-sm font-semibold">
                                {cat.name}
                              </span>
                              <span className="block text-xs text-zinc-500">
                                {cat.tagline}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-mono tabular-nums text-zinc-400">
                            {cat.deviceCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Category Preview */}
              <div className="col-span-7">
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpen(false);
                    onNavigate('shop', activeMegaCategory.id);
                  }}
                  className="relative w-full h-[320px] rounded-2xl overflow-hidden group block text-left cursor-pointer"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeMegaCategory.id}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="absolute inset-0"
                    >
                      <StudioImage
                        src={activeMegaCategory.image}
                        alt={activeMegaCategory.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        eager
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-violet-300 font-medium mb-1">
                        {activeMegaCategory.tagline}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-white">
                        {activeMegaCategory.name}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-white border border-white/30 rounded-lg px-3 py-1.5 backdrop-blur-md">
                      Browse Aisle
                    </span>
                  </div>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden border-t border-white/10 mt-3 pt-3 space-y-3"
            >
              <div className="relative flex items-center md:hidden">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      setMobileMenuOpen(false);
                      onNavigate('shop');
                    }
                  }}
                  placeholder="Search products, brands and categories"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/8 border border-white/12 text-sm text-white placeholder:text-zinc-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('shop', 'all');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  Shop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('new-in');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  New In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('pc-builder');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  Build Your PC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('offers');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  Offers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('wishlist');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  My Wishlist ({wishlistCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('account');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/8 text-sm font-semibold text-white text-left"
                >
                  My Account
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
