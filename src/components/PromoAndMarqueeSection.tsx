import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BRAND_MARQUEE_LIST,
  CAMPAIGN_END_DATE_ISO,
  DEMO_OFFER_COUPONS,
  DEMO_REVIEWS,
} from '../data/catalog';
import { formatCountdown, getRemainingSecondsUntil } from '../utils/storeLogic';
import { MarkedHeading } from './MarkedHeading';

interface PromoAndMarqueeSectionProps {
  onShopOffers: () => void;
}

const GUARANTEES = [
  {
    title: 'Sealed & genuine',
    detail:
      'Brand-sourced stock with serials you can verify with the manufacturer.',
  },
  {
    title: 'Express by default',
    detail: 'Free next-day delivery in metros on orders above ₹5,000.',
  },
  {
    title: '7-day replacement',
    detail:
      'Dead on arrival or damaged in transit? We swap it, no questions.',
  },
  {
    title: 'Human on call',
    detail:
      'Real specialists, 24/7, who can tell you which model to skip.',
  },
] as const;

const VerticalDigit: React.FC<{ value: string; label: string; testId: string }> = ({
  value,
  label,
  testId,
}) => (
  <div className="flex flex-col items-start lg:items-center">
    <div className="relative h-[58px] sm:h-[76px] xl:h-[90px] overflow-hidden flex items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          data-testid={testId}
          initial={{ y: '-65%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '65%', opacity: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-5xl sm:text-6xl xl:text-[5rem] font-extrabold tracking-tight text-white tabular-nums leading-none block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
    <span className="mt-1.5 text-[11px] font-mono font-semibold tracking-[0.22em] text-zinc-400 uppercase">
      {label}
    </span>
  </div>
);

export const PromoAndMarqueeSection: React.FC<PromoAndMarqueeSectionProps> = ({
  onShopOffers,
}) => {
  const featuredReviews = DEMO_REVIEWS.slice(0, 3);

  const [secondsLeft, setSecondsLeft] = useState(() =>
    getRemainingSecondsUntil(CAMPAIGN_END_DATE_ISO)
  );
  const [copied, setCopied] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);

  // Live countdown synced with CAMPAIGN_END_DATE_ISO
  useEffect(() => {
    const updateRemaining = () => {
      setSecondsLeft(getRemainingSecondsUntil(CAMPAIGN_END_DATE_ISO));
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-rotate centered Customer Review every 5 seconds across the 3 featured customers
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setTimeout(() => {
      setReviewIndex((prev) => (prev + 1) % featuredReviews.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [featuredReviews.length, reviewIndex]);

  const countdown = formatCountdown(secondsLeft);

  const handleCopyCoupon = () => {
    navigator.clipboard
      ?.writeText(DEMO_OFFER_COUPONS.launchPercentCode)
      .catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handlePrevReview = () => {
    setReviewIndex((prev) =>
      prev === 0 ? featuredReviews.length - 1 : prev - 1
    );
  };

  const handleNextReview = () => {
    setReviewIndex((prev) => (prev + 1) % featuredReviews.length);
  };

  const activeReview = featuredReviews[reviewIndex % featuredReviews.length];

  return (
    <>
      {/* 9. FIRST PURCHASE PROMOTION (BLACK ROUNDED BOX) + 4 OUTLINE GUARANTEES */}
      <section
        aria-label="First purchase promotion and hardware guarantees"
        className="w-full bg-white text-zinc-950 py-20 sm:py-28 px-6"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Black Rounded-Corner Box */}
          <div
            data-testid="promo-black-box"
            className="relative rounded-[32px] bg-[#07070A] text-white p-8 sm:p-14 border border-zinc-900 overflow-hidden shadow-[0_30px_80px_rgba(5,5,10,0.16)]"
          >
            <div
              aria-hidden="true"
              className="absolute right-0 top-1/2 -translate-y-1/2 w-[540px] h-[360px] rounded-full bg-violet-700/20 blur-[140px] pointer-events-none"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Editorial Headline & Coupon Copy */}
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-400 mb-3">
                  Welcome Privilege
                </p>
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-balance text-white">
                  <MarkedHeading
                    text="10% Off **Your First Choice.**"
                    italicClassName="font-editorial-italic font-normal text-violet-400"
                  />
                </h2>
                <p className="mt-5 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                  Apply our launch privilege code on orders above ₹5,000 for an instant 10% deduction across smartphones, audio, laptops, or custom workstations.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/6 border border-white/14 backdrop-blur-md">
                    <span className="font-mono text-sm sm:text-base font-semibold tracking-[0.16em] text-violet-300">
                      {DEMO_OFFER_COUPONS.launchPercentCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCoupon}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onShopOffers}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 hover:border-violet-400 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span>Offers</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Standalone Typography Countdown */}
              <div className="lg:col-span-6 flex lg:justify-end">
                <div className="grid grid-cols-4 gap-6 sm:gap-10">
                  <VerticalDigit
                    value={countdown.days}
                    label="DAYS"
                    testId="countdown-days"
                  />
                  <VerticalDigit
                    value={countdown.hours}
                    label="HRS"
                    testId="countdown-hours"
                  />
                  <VerticalDigit
                    value={countdown.minutes}
                    label="MIN"
                    testId="countdown-minutes"
                  />
                  <VerticalDigit
                    value={countdown.seconds}
                    label="SEC"
                    testId="countdown-seconds"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4 Outline-Only Boxes Directly Below 10% Off Black Box */}
          <div
            data-testid="promo-outline-guarantees"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {GUARANTEES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-300 bg-transparent p-6 transition-colors hover:border-violet-500"
              >
                <p className="font-display text-base font-bold text-zinc-950 tracking-tight">
                  {item.title}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. BRAND MARQUEE — ALL BRANDS OUTLINED, SOLID WHITE ONLY ON HOVER */}
      <section
        aria-label="Partner brands"
        data-testid="brands-marquee-section"
        className="w-full bg-[#0A0A0D] text-white py-12 sm:py-16 border-y border-white/10 overflow-hidden marquee-container"
      >
        <div className="animate-nexora-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {BRAND_MARQUEE_LIST.map((brand) => (
                <div key={`${dup}-${brand}`} className="flex items-center group">
                  <span className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight px-8 sm:px-12 select-none text-stroke-dark cursor-pointer">
                    {brand}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-violet-500 shrink-0"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 11. CENTERED AUTO-ROTATING EDITORIAL CUSTOMER REVIEWS */}
      <section
        aria-label="Customer reviews"
        className="w-full bg-white text-zinc-950 py-24 sm:py-32 px-6"
      >
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-10">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600">
              Demo Customer Reviews
            </p>
            <div className="flex items-center gap-2">
              {featuredReviews.map((rev, idx) => (
                <button
                  key={rev.id}
                  type="button"
                  aria-label={`View review ${idx + 1}`}
                  onClick={() => setReviewIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === reviewIndex
                      ? 'w-7 bg-violet-600'
                      : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Centered Large Quote Stage */}
          <div className="relative min-h-[260px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeReview.id}
                data-testid="active-customer-review"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-10"
              >
                <div className="text-center px-2 sm:px-8">
                  <span
                    aria-hidden="true"
                    className="block font-display text-6xl sm:text-7xl leading-none text-stroke-purple-quote select-none mb-2"
                  >
                    &ldquo;
                  </span>
                  <blockquote className="font-display text-2xl sm:text-4xl font-semibold leading-[1.24] tracking-tight text-zinc-950 text-balance">
                    {activeReview.comment}
                  </blockquote>
                  <span
                    aria-hidden="true"
                    className="block font-display text-5xl sm:text-6xl leading-none text-stroke-purple-quote select-none mt-2"
                  >
                    &rdquo;
                  </span>
                </div>

                {/* Reviewer Name on Left Accompanied by 3 Customer Circles */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-zinc-200">
                  <div
                    data-testid="review-customer-left"
                    className="flex flex-wrap items-center gap-4"
                  >
                    {/* 3 Clickable Customer Circles */}
                    <div
                      role="group"
                      aria-label="Featured reviewers"
                      className="flex items-center gap-2 shrink-0"
                    >
                      {featuredReviews.map((cust, idx) => {
                        const isActive = idx === reviewIndex;
                        return (
                          <button
                            key={cust.id}
                            type="button"
                            onClick={() => setReviewIndex(idx)}
                            aria-label={`Select review by ${cust.author}`}
                            data-testid={`customer-circle-${idx}`}
                            className={`w-11 h-11 rounded-full font-display font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${
                              isActive
                                ? 'bg-zinc-950 text-white ring-2 ring-violet-500 ring-offset-2 scale-105'
                                : 'bg-zinc-100 text-zinc-700 border border-zinc-300 hover:border-violet-500'
                            }`}
                          >
                            {cust.initials}
                          </button>
                        );
                      })}
                    </div>

                    {/* Customer Name & Verified Metadata on Left */}
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-zinc-950">
                          {activeReview.author}
                        </p>
                        <span className="text-[11px] font-medium text-violet-600">
                          Demo Verified Purchase
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {activeReview.productPurchased} · {activeReview.role}
                      </p>
                    </div>
                  </div>

                  {/* Manual Controls */}
                  <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={handlePrevReview}
                      aria-label="Previous review"
                      className="w-10 h-10 rounded-full border border-zinc-300 hover:border-zinc-950 flex items-center justify-center text-zinc-800 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextReview}
                      aria-label="Next review"
                      className="w-10 h-10 rounded-full border border-zinc-300 hover:border-zinc-950 flex items-center justify-center text-zinc-800 transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
};
