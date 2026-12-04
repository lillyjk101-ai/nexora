import React, { useState } from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { Product } from '../types/nexora';
import { formatINR, getDiscountPercent } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  darkSurface?: boolean;
  tallVisual?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  darkSurface = false,
  tallVisual = false,
}) => {
  const [hovered, setHovered] = useState(false);
  const [addExpanded, setAddExpanded] = useState(false);
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <article
      data-cursor-card="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setAddExpanded(false);
      }}
      className={`group relative rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between ${
        hovered ? '-translate-y-1' : 'translate-y-0'
      } ${
        darkSurface
          ? 'bg-[#101014] border border-white/10 hover:border-violet-500/45 hover:shadow-[0_22px_50px_rgba(139,92,246,0.16)]'
          : 'bg-white border border-zinc-200/90 hover:border-violet-400/70 hover:shadow-[0_22px_50px_rgba(139,92,246,0.14)]'
      }`}
    >
      {/* Visual Frame */}
      <div
        data-cursor="view"
        className={`relative w-full overflow-hidden bg-[#0D0D12] ${
          tallVisual ? 'aspect-[9/16]' : 'aspect-[4/5]'
        }`}
      >
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.name}`}
          className="block w-full h-full text-left cursor-pointer"
        >
          <ProductVisual product={product} hovered={hovered} />
        </button>

        {/* Subtle purple corner highlight on hover */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-violet-600/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />

        {/* Top right Wishlist icon button */}
        <div className="absolute top-3 right-3 z-20">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-violet-600 text-white shadow-[0_0_16px_rgba(139,92,246,0.5)]'
                : 'bg-black/55 text-zinc-200 hover:bg-black/80 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Quiet status tag if restocking or discounted */}
        {(!product.inStock || discount > 0) && (
          <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none">
            <span
              className={`text-[11px] font-mono font-semibold tracking-wider px-2.5 py-1 rounded-md backdrop-blur-md ${
                !product.inStock
                  ? 'bg-zinc-900/85 text-zinc-300'
                  : 'bg-violet-600/90 text-white'
              }`}
            >
              {!product.inStock ? 'Restocking' : `${discount}% OFF`}
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div
            className={`flex items-center justify-between gap-2 text-xs mb-1.5 ${
              darkSurface ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            <span className="font-semibold uppercase tracking-wider">
              {product.brand} · {product.category}
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Star className="w-3 h-3 text-violet-500 fill-violet-500" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3
            className={`font-display text-base sm:text-lg font-semibold leading-snug ${
              darkSurface ? 'text-white' : 'text-zinc-950'
            }`}
          >
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left hover:text-violet-600 transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>

          <p
            className={`mt-1.5 text-xs truncate ${
              darkSurface ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            {product.shortSpec}
          </p>
        </div>

        {/* Price + Horizontal Expanding "+" -> "+ ADD" Button */}
        <div
          className={`pt-3.5 border-t flex items-center justify-between gap-3 ${
            darkSurface ? 'border-white/10' : 'border-zinc-100'
          }`}
        >
          <div className="min-w-0">
            <div
              className={`font-mono text-base font-semibold tabular-nums ${
                darkSurface ? 'text-white' : 'text-zinc-950'
              }`}
            >
              {formatINR(product.price)}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="font-mono text-xs text-zinc-400 line-through tabular-nums">
                {formatINR(product.originalPrice)}
              </div>
            )}
          </div>

          {product.inStock ? (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              onMouseEnter={() => setAddExpanded(true)}
              onMouseLeave={() => setAddExpanded(false)}
              onFocus={() => setAddExpanded(true)}
              onBlur={() => setAddExpanded(false)}
              aria-label={`Add ${product.name} to bag`}
              className={`h-9 rounded-full inline-flex items-center justify-center overflow-hidden transition-all duration-300 ease-out cursor-pointer shrink-0 ${
                addExpanded || hovered
                  ? 'px-4 gap-1.5 bg-violet-600 text-white shadow-[0_8px_22px_rgba(139,92,246,0.4)]'
                  : darkSurface
                  ? 'w-9 bg-white text-zinc-950 hover:bg-violet-600 hover:text-white'
                  : 'w-9 bg-zinc-950 text-white hover:bg-violet-600'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span
                className={`text-[11px] font-bold tracking-[0.14em] uppercase whitespace-nowrap transition-all duration-300 ${
                  addExpanded || hovered
                    ? 'max-w-[56px] opacity-100'
                    : 'max-w-0 opacity-0'
                }`}
              >
                ADD
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="px-3.5 h-9 rounded-full bg-zinc-200 text-zinc-600 text-xs font-semibold cursor-pointer"
            >
              Restocking
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
