import React, { useState } from 'react';
import { Heart, ShoppingBag, Star, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types/nexora';
import { formatINR, getDiscountPercent } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [showAltAngle, setShowAltAngle] = useState(false);

  if (!product) return null;

  const activeVariant =
    selectedVariant && product.variants.includes(selectedVariant)
      ? selectedVariant
      : product.variants[0];

  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} quick view`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-3xl bg-[#101014] border border-white/14 text-white shadow-[0_32px_90px_rgba(0,0,0,0.8)] overflow-hidden grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-white/15 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Stage */}
        <div className="md:col-span-6 bg-[#09090D] relative min-h-[300px] md:min-h-[460px] flex flex-col justify-between">
          <div className="relative flex-1">
            <ProductVisual product={product} hovered={showAltAngle} />
          </div>
          <div className="p-4 border-t border-white/10 flex items-center justify-between bg-[#0B0B10]">
            <span className="text-xs text-zinc-400">
              {showAltAngle ? 'Technical Angle View' : 'Primary Studio View'}
            </span>
            <button
              type="button"
              onClick={() => setShowAltAngle((prev) => !prev)}
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 cursor-pointer"
            >
              {showAltAngle ? 'Show Primary View' : 'Switch Angle'}
            </button>
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 max-h-[85vh] overflow-y-auto">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-semibold uppercase tracking-wider text-violet-400">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono text-zinc-200">
                <Star className="w-3 h-3 text-violet-400 fill-violet-400" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2">
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-bold text-white tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="font-mono text-sm text-zinc-500 line-through tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-mono font-semibold text-violet-400">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-xs font-mono">
              {product.inStock ? (
                <span className="text-emerald-400">
                  In Stock · {product.stockCount} units available
                </span>
              ) : (
                <span className="text-zinc-400">Currently Restocking</span>
              )}
            </p>

            <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Configuration
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = activeVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-600/20 border-violet-500 text-white'
                          : 'bg-white/4 border-white/12 text-zinc-300 hover:border-white/30'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Specifications */}
            <div className="mt-6 pt-5 border-t border-white/10 space-y-2">
              {Object.entries(product.specs).map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-start justify-between gap-4 text-xs"
                >
                  <span className="text-zinc-500 shrink-0">{k}</span>
                  <span className="text-zinc-200 text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={
                isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
              }
              className={`h-11 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                isWishlisted
                  ? 'border-violet-500 bg-violet-600/20 text-white'
                  : 'border-white/14 text-zinc-300 hover:border-white/30'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-violet-400 text-violet-400' : ''
                }`}
              />
              <span>{isWishlisted ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => {
                onAddToCart(product, activeVariant);
                onClose();
              }}
              className={`flex-1 h-11 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                product.inStock
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {product.inStock ? 'Add to Bag' : 'Currently Restocking'}
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
