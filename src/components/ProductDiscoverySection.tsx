import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { DiscoveryTab, Product } from '../types/nexora';
import { MarkedHeading } from './MarkedHeading';
import { ProductCard } from './ProductCard';

interface ProductDiscoverySectionProps {
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onViewAllShop: () => void;
}

const TABS: { id: DiscoveryTab; label: string }[] = [
  { id: 'editors-picks', label: "EDITOR'S PICKS" },
  { id: 'trending', label: 'TRENDING' },
  { id: 'just-landed', label: 'JUST LANDED' },
];

export const ProductDiscoverySection: React.FC<ProductDiscoverySectionProps> = ({
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  onViewAllShop,
}) => {
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('editors-picks');

  // Show 4 flagship cards in a single balanced desktop row (iPhone, MacBook, Sony ANC, Smartwatch for Editor's Picks)
  const items = PRODUCTS.filter((p) =>
    p.discoveryBuckets.includes(activeTab)
  ).slice(0, 4);

  const activeTabLabel =
    TABS.find((t) => t.id === activeTab)?.label || "EDITOR'S PICKS";

  return (
    <section
      aria-label="What people are actually buying"
      className="w-full bg-white text-zinc-950 py-20 sm:py-28 px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-violet-600 mb-2">
              Curated Selection
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 text-balance">
              <MarkedHeading
                text="What People Are **Actually Buying.**"
                italicClassName="font-editorial-italic font-normal text-violet-600"
              />
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Product discovery collections"
            className="inline-flex items-center p-1 rounded-xl bg-zinc-100 border border-zinc-200/80 self-start lg:self-auto"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wider whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    selected
                      ? 'bg-zinc-950 text-white shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Row of 4 Featured Cards on Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        {/* Centered CTA Button Beneath Row */}
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={onViewAllShop}
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-zinc-950 hover:bg-violet-600 text-white text-xs font-bold tracking-[0.18em] uppercase transition-all shadow-[0_14px_34px_rgba(9,9,11,0.18)] cursor-pointer"
          >
            <span>EXPLORE ALL {activeTabLabel}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
};
