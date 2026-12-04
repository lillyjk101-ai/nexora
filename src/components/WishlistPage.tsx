import React from 'react';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { Product } from '../types/nexora';
import { formatINR } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface WishlistPageProps {
  wishlistIds: string[];
  onRemoveWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onBrowseShop: () => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  wishlistIds,
  onRemoveWishlist,
  onAddToCart,
  onQuickView,
  onBrowseShop,
}) => {
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-zinc-500 mb-2">
              Saved Hardware
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950">
              My Wishlist ({savedProducts.length})
            </h1>
          </div>
        </div>

        {savedProducts.length === 0 ? (
          <div
            data-testid="wishlist-empty-state"
            className="mt-12 rounded-3xl bg-white border border-zinc-200 p-14 text-center max-w-2xl mx-auto"
          >
            <div className="w-14 h-14 rounded-full bg-violet-50 border border-violet-200 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-6 h-6 text-violet-600" />
            </div>
            <h2 className="font-display text-2xl font-bold text-zinc-950">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-sm text-zinc-500 max-w-md mx-auto">
              Tap the heart icon on any device card to bookmark hardware specifications and compare models here later.
            </p>
            <button
              type="button"
              onClick={onBrowseShop}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-950 hover:bg-violet-600 text-white text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              <span>Explore Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            data-testid="wishlist-grid"
            className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {savedProducts.map((product) => (
              <article
                key={product.id}
                className="rounded-2xl bg-white border border-zinc-200/90 overflow-hidden flex flex-col justify-between shadow-sm hover:border-violet-400/70 transition-all"
              >
                <button
                  type="button"
                  data-cursor="view"
                  onClick={() => onQuickView(product)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D0D12] block text-left cursor-pointer"
                >
                  <ProductVisual product={product} />
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                      <span className="font-semibold uppercase tracking-wider">
                        {product.brand} · {product.category}
                      </span>
                      <span
                        className={`font-mono ${
                          product.inStock ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      >
                        {product.inStock
                          ? `${product.stockCount} in stock`
                          : 'Restocking'}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-zinc-950">
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        className="hover:text-violet-600 transition-colors cursor-pointer text-left"
                      >
                        {product.name}
                      </button>
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">{product.shortSpec}</p>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <span className="font-mono text-base font-bold text-zinc-950 tabular-nums">
                      {formatINR(product.price)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-9 h-9 rounded-xl border border-zinc-200 hover:border-red-300 hover:text-red-600 text-zinc-500 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => onAddToCart(product)}
                        className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-semibold transition-colors ${
                          product.inStock
                            ? 'bg-violet-600 hover:bg-violet-500 text-white cursor-pointer'
                            : 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{product.inStock ? 'Add to Bag' : 'Restocking'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
