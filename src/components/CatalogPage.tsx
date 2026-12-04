import React, { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import {
  CategoryId,
  FilterState,
  Product,
  SortOption,
} from '../types/nexora';
import { filterAndSortProducts } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface CatalogPageProps {
  mode: 'shop' | 'new-in';
  filters: FilterState;
  onUpdateFilters: (next: Partial<FilterState>) => void;
  onResetFilters: () => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const ALL_BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();

export const CatalogPage: React.FC<CatalogPageProps> = ({
  mode,
  filters,
  onUpdateFilters,
  onResetFilters,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}) => {
  const isNewIn = mode === 'new-in';
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Single-select circular radio options for Category & Brand + price/rating bounds
  const [draftCategory, setDraftCategory] = useState<CategoryId | 'all'>(
    filters.categories[0] || 'all'
  );
  const [draftBrand, setDraftBrand] = useState<string>(
    filters.brands[0] || 'all'
  );
  const [draftMinPrice, setDraftMinPrice] = useState<string>(
    filters.minPrice !== null ? String(filters.minPrice) : ''
  );
  const [draftMaxPrice, setDraftMaxPrice] = useState<string>(
    filters.maxPrice !== null ? String(filters.maxPrice) : ''
  );
  const [draftMinRating, setDraftMinRating] = useState<number>(filters.minRating);
  const [draftInStockOnly, setDraftInStockOnly] = useState<boolean>(
    filters.inStockOnly
  );

  // Sync draft state when external navigation updates applied filters
  useEffect(() => {
    setDraftCategory(filters.categories[0] || 'all');
    setDraftBrand(filters.brands[0] || 'all');
    setDraftMinPrice(filters.minPrice !== null ? String(filters.minPrice) : '');
    setDraftMaxPrice(filters.maxPrice !== null ? String(filters.maxPrice) : '');
    setDraftMinRating(filters.minRating);
    setDraftInStockOnly(filters.inStockOnly);
  }, [
    filters.categories,
    filters.brands,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
    filters.inStockOnly,
  ]);

  const displayedProducts = useMemo(
    () => filterAndSortProducts(PRODUCTS, filters, isNewIn),
    [filters, isNewIn]
  );

  const activeFilterCount =
    filters.categories.length +
    filters.brands.length +
    (filters.minPrice !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.searchQuery.trim() ? 1 : 0);

  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsedMin =
      draftMinPrice.trim() !== '' && !Number.isNaN(Number(draftMinPrice))
        ? Math.max(0, Number(draftMinPrice))
        : null;
    const parsedMax =
      draftMaxPrice.trim() !== '' && !Number.isNaN(Number(draftMaxPrice))
        ? Math.max(0, Number(draftMaxPrice))
        : null;

    onUpdateFilters({
      categories: draftCategory === 'all' ? [] : [draftCategory],
      brands: draftBrand === 'all' ? [] : [draftBrand],
      minPrice: parsedMin,
      maxPrice: parsedMax,
      minRating: draftMinRating,
      inStockOnly: draftInStockOnly,
    });
    setMobileFiltersOpen(false);
  };

  const handleClearAll = () => {
    setDraftCategory('all');
    setDraftBrand('all');
    setDraftMinPrice('');
    setDraftMaxPrice('');
    setDraftMinRating(0);
    setDraftInStockOnly(false);
    onResetFilters();
  };

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600 mb-2">
              All Collections
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950">
              {isNewIn ? 'Explore Catalog' : 'Shop'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-zinc-300 text-xs font-semibold text-zinc-900"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort-select"
                className="text-xs font-semibold text-zinc-500 uppercase tracking-wider"
              >
                Sort by
              </label>
              <select
                id="catalog-sort-select"
                value={filters.sortBy}
                onChange={(e) =>
                  onUpdateFilters({ sortBy: e.target.value as SortOption })
                }
                className="h-10 px-3 rounded-xl bg-white border border-zinc-300 text-xs font-semibold text-zinc-900 focus:outline-none focus:border-violet-500"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Sidebar + 3-Column 9:16 Portrait Product Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar with Circular Radio Controls */}
          <aside
            aria-label="Catalog filters"
            className={`lg:col-span-3 bg-white rounded-2xl border border-zinc-200/90 p-6 ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <form onSubmit={handleApplyFilters} className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                <span className="text-xs font-bold tracking-[0.16em] uppercase text-zinc-900">
                  Filters
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear Filters</span>
                </button>
              </div>

              {/* Single-Select Circular Category Options */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  Category
                </h2>
                <div className="space-y-2">
                  <label className="flex items-center justify-between gap-2 text-sm text-zinc-800 cursor-pointer py-0.5 select-none">
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="filterCategory"
                        checked={draftCategory === 'all'}
                        onChange={() => setDraftCategory('all')}
                        className="w-4 h-4 accent-violet-600 cursor-pointer"
                      />
                      <span
                        className={
                          draftCategory === 'all' ? 'font-semibold text-zinc-950' : ''
                        }
                      >
                        All Collections
                      </span>
                    </span>
                    <span className="text-xs font-mono text-zinc-400 tabular-nums">
                      {isNewIn
                        ? PRODUCTS.filter((p) => p.isNewIn).length
                        : PRODUCTS.length}
                    </span>
                  </label>

                  {CATEGORIES.map((cat) => {
                    const checked = draftCategory === cat.id;
                    const count = PRODUCTS.filter(
                      (p) => p.category === cat.id && (!isNewIn || p.isNewIn)
                    ).length;
                    return (
                      <label
                        key={cat.id}
                        className="flex items-center justify-between gap-2 text-sm text-zinc-800 cursor-pointer py-0.5 select-none"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="filterCategory"
                            checked={checked}
                            onChange={() => setDraftCategory(cat.id)}
                            className="w-4 h-4 accent-violet-600 cursor-pointer"
                          />
                          <span className={checked ? 'font-semibold text-zinc-950' : ''}>
                            {cat.name}
                          </span>
                        </span>
                        <span className="text-xs font-mono text-zinc-400 tabular-nums">
                          {count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Single-Select Circular Brand Options */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  Brand
                </h2>
                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  <label className="flex items-center gap-2 text-xs sm:text-sm text-zinc-800 cursor-pointer select-none col-span-2">
                    <input
                      type="radio"
                      name="filterBrand"
                      checked={draftBrand === 'all'}
                      onChange={() => setDraftBrand('all')}
                      className="w-3.5 h-3.5 accent-violet-600 cursor-pointer"
                    />
                    <span
                      className={
                        draftBrand === 'all' ? 'font-semibold text-zinc-950' : ''
                      }
                    >
                      All Brands
                    </span>
                  </label>

                  {ALL_BRANDS.map((brand) => {
                    const checked = draftBrand === brand;
                    return (
                      <label
                        key={brand}
                        className="flex items-center gap-2 text-xs sm:text-sm text-zinc-800 cursor-pointer select-none"
                      >
                        <input
                          type="radio"
                          name="filterBrand"
                          checked={checked}
                          onChange={() => setDraftBrand(brand)}
                          className="w-3.5 h-3.5 accent-violet-600 cursor-pointer"
                        />
                        <span className={checked ? 'font-semibold text-zinc-950' : ''}>
                          {brand}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Numeric Min / Max Price Inputs */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  Price Range (₹)
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="filter-min-price"
                      className="block text-[11px] font-medium text-zinc-500 mb-1"
                    >
                      Min Price
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min={0}
                      step={500}
                      value={draftMinPrice}
                      onChange={(e) => setDraftMinPrice(e.target.value)}
                      placeholder="0"
                      className="w-full h-9 px-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-mono text-zinc-900 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="filter-max-price"
                      className="block text-[11px] font-medium text-zinc-500 mb-1"
                    >
                      Max Price
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min={0}
                      step={500}
                      value={draftMaxPrice}
                      onChange={(e) => setDraftMaxPrice(e.target.value)}
                      placeholder="400000"
                      className="w-full h-9 px-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-mono text-zinc-900 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>

              {/* Rating Tiers (Circular Radios) */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  Rating
                </h2>
                <div className="space-y-1.5">
                  {[
                    { val: 0, label: 'All Ratings' },
                    { val: 4, label: '4★ & above' },
                    { val: 3, label: '3★ & above' },
                    { val: 2, label: '2★ & above' },
                  ].map((opt) => (
                    <label
                      key={opt.val}
                      className="flex items-center gap-2.5 text-sm text-zinc-800 cursor-pointer py-0.5"
                    >
                      <input
                        type="radio"
                        name="minRating"
                        checked={draftMinRating === opt.val}
                        onChange={() => setDraftMinRating(opt.val)}
                        className="accent-violet-600 cursor-pointer"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                  Availability
                </h2>
                <label className="flex items-center gap-2.5 text-sm text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftInStockOnly}
                    onChange={(e) => setDraftInStockOnly(e.target.checked)}
                    className="w-4 h-4 accent-violet-600 rounded cursor-pointer"
                  />
                  <span>In stock &amp; ready to dispatch</span>
                </label>
              </div>

              {/* Purple Apply Filters CTA */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  data-testid="apply-filters-btn"
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-[0.16em] uppercase text-white shadow-[0_10px_24px_rgba(139,92,246,0.35)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>APPLY FILTERS</span>
                </button>
              </div>
            </form>
          </aside>

          {/* Right Product Grid (3 Tall 9:16 Cards per Row on Desktop) */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-6 text-xs text-zinc-500">
              <p data-testid="catalog-results-count">
                Showing{' '}
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {displayedProducts.length}
                </span>{' '}
                {displayedProducts.length === 1 ? 'device' : 'devices'}
                {filters.searchQuery.trim()
                  ? ` matching "${filters.searchQuery.trim()}"`
                  : ''}
              </p>
            </div>

            {displayedProducts.length === 0 ? (
              <div className="rounded-2xl bg-white border border-zinc-200 p-12 text-center">
                <h3 className="font-display text-xl font-bold text-zinc-950">
                  No devices match your filters
                </h3>
                <p className="mt-2 text-sm text-zinc-500">
                  Try clearing your search query or adjusting category, brand, and price bounds.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-violet-600 transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    tallVisual
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onQuickView={onQuickView}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
