import React from 'react';
import { CATEGORIES } from '../data/catalog';
import { CategoryId, PageView } from '../types/nexora';

interface FooterProps {
  onNavigate: (page: PageView, category?: CategoryId | 'all') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-[#050505] text-zinc-400 border-t border-white/10 pt-16 pb-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
        <div>
          <span className="font-display text-xl font-bold tracking-[0.18em] text-white">
            NEXORA
          </span>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Curated flagship technology across six precision departments. Verified serials, sealed factory packaging, and 24-hour dispatch.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white mb-4">
            Departments
          </h3>
          <ul className="space-y-2.5 text-sm">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', cat.id)}
                  className="hover:text-violet-400 transition-colors cursor-pointer"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white mb-4">
            Storefront
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('shop', 'all')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                Shop
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('new-in')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                New In
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('pc-builder')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                Build Your PC
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                Offers
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white mb-4">
            Account &amp; Bag
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('wishlist')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                My Wishlist
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                Shopping Bag
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="hover:text-violet-400 transition-colors cursor-pointer"
              >
                My Account
              </button>
            </li>
            <li className="text-zinc-500">Free delivery over ₹5,000</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <p>© 2026 NEXORA Technology Retail. Demonstration hardware catalog.</p>
        <p>INR (₹) · Express Dispatch India</p>
      </div>
    </footer>
  );
};
