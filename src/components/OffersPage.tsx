import React, { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { DEMO_OFFER_COUPONS } from '../data/catalog';

interface OffersPageProps {
  onShopNow: () => void;
}

export const OffersPage: React.FC<OffersPageProps> = ({ onShopNow }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2200);
  };

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="pb-8 border-b border-zinc-200 text-center">
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600 mb-2">
            Special Offers
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950">
            Deals &amp; Promotions
          </h1>
        </div>

        {/* Strictly ONLY TWO White Rounded Promotional Cards (Only Copy Code Button & Special Offer Text Purple) */}
        <div
          data-testid="offers-cards-grid"
          className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Card 1 */}
          <article className="relative rounded-[32px] overflow-hidden bg-white border border-zinc-200 p-8 sm:p-10 min-h-[420px] flex flex-col justify-between shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-xs font-mono font-semibold tracking-[0.22em] uppercase text-violet-600">
                  SPECIAL OFFER
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1] text-zinc-950 mt-3 text-balance">
                  GET 10% OFF ON YOUR FIRST ORDER.
                </h2>
                <p className="mt-4 text-sm text-zinc-600 max-w-sm leading-relaxed">
                  Applicable across smartphones, audio, workstations, and custom builds with a minimum order of ₹5,000.
                </p>
              </div>

              {/* Crisp Minimal Price-Tag SVG Illustration */}
              <div className="hidden sm:flex shrink-0 w-24 h-24 items-center justify-center">
                <svg viewBox="0 0 110 110" aria-hidden="true" className="w-24 h-24">
                  <path
                    d="M18 22 L54 14 L94 54 C97 57 97 62 94 65 L65 94 C62 97 57 97 54 94 L14 54 L22 26 Z"
                    fill="#F4F4F5"
                    stroke="#18181B"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="5.5"
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="2"
                  />
                  <path
                    d="M47 67 L67 47"
                    stroke="#18181B"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="49" cy="49" r="3.5" fill="#18181B" />
                  <circle cx="65" cy="65" r="3.5" fill="#18181B" />
                </svg>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                <span className="font-mono text-sm sm:text-base font-bold tracking-[0.18em] text-zinc-950">
                  {DEMO_OFFER_COUPONS.launchPercentCode}
                </span>
                <button
                  type="button"
                  data-testid="copy-offer-nexora10"
                  onClick={() => handleCopy(DEMO_OFFER_COUPONS.launchPercentCode)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-wider uppercase text-white transition-colors cursor-pointer"
                >
                  {copiedCode === DEMO_OFFER_COUPONS.launchPercentCode ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CODE</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-zinc-700 hover:text-zinc-950 cursor-pointer"
              >
                <span>Shop Eligible Devices</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Card 2 */}
          <article className="relative rounded-[32px] overflow-hidden bg-white border border-zinc-200 p-8 sm:p-10 min-h-[420px] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-mono font-semibold tracking-[0.22em] uppercase text-violet-600">
                  SPECIAL OFFER
                </p>
                <span className="text-[11px] font-mono text-zinc-500">
                  Demo Code
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-zinc-950 mt-4">
                FLAT ₹2,000 OFF
              </h2>
              <p className="mt-4 text-sm sm:text-base text-zinc-600 max-w-sm leading-relaxed">
                Unlock an instant flat ₹2,000 reduction on any flagship hardware or workstation order above ₹50,000.
              </p>
              <p className="mt-2 text-xs font-mono text-zinc-500">
                Demonstration promotional voucher — apply directly at checkout.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                <span className="font-mono text-sm sm:text-base font-bold tracking-[0.16em] text-zinc-950">
                  {DEMO_OFFER_COUPONS.flatDemoCode}
                </span>
                <button
                  type="button"
                  data-testid="copy-offer-demo2k"
                  onClick={() => handleCopy(DEMO_OFFER_COUPONS.flatDemoCode)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-wider uppercase text-white transition-colors cursor-pointer"
                >
                  {copiedCode === DEMO_OFFER_COUPONS.flatDemoCode ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CODE</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-zinc-700 hover:text-zinc-950 cursor-pointer"
              >
                <span>Browse Shop</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
};
