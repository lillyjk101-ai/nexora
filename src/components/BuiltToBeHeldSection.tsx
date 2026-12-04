import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { BUILT_TO_BE_HELD_IDS, PRODUCTS } from '../data/catalog';
import { Product } from '../types/nexora';
import { formatINR } from '../utils/storeLogic';
import { MarkedHeading } from './MarkedHeading';
import { ProductVisual } from './ProductVisual';
import { ProgressBar } from './ProgressBar';

interface BuiltToBeHeldSectionProps {
  onQuickView: (product: Product) => void;
}

export const BuiltToBeHeldSection: React.FC<BuiltToBeHeldSectionProps> = ({
  onQuickView,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [maxShiftPx, setMaxShiftPx] = useState(900);
  const [progressPct, setProgressPct] = useState(14);

  const showcaseProducts = BUILT_TO_BE_HELD_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const measureTrack = () => {
    const wrapper = trackWrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;
    const shift = Math.max(0, track.scrollWidth - wrapper.clientWidth + 48);
    setMaxShiftPx(shift);
  };

  useLayoutEffect(() => {
    measureTrack();
  }, [showcaseProducts.length]);

  useEffect(() => {
    window.addEventListener('resize', measureTrack);
    return () => window.removeEventListener('resize', measureTrack);
  }, []);

  // Sticky section progress: 0 as section locks at top of viewport -> 1 right before releasing downward
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const translateX = useTransform(scrollYProgress, [0, 1], [0, -maxShiftPx]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgressPct(Math.round(14 + Math.min(1, Math.max(0, latest)) * 86));
  });

  // Scroll vertical window smoothly inside sticky range when clicking nav arrows
  const nudgeHorizontalByScroll = (direction: -1 | 1) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sectionTopDoc = window.scrollY + rect.top;
    const scrollableDist = Math.max(1, el.offsetHeight - window.innerHeight);

    // If user is outside sticky lock, bring them into it first
    const targetY = Math.min(
      sectionTopDoc + scrollableDist,
      Math.max(sectionTopDoc, window.scrollY + direction * (scrollableDist * 0.28))
    );
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Built to Be Held featured devices"
      data-testid="built-to-be-held-section"
      className="relative w-full bg-[#050505] text-white border-t border-white/10"
      style={{ height: '240vh' }}
    >
      {/* Locked Sticky Viewport until last product passes horizontally */}
      <div className="sticky top-0 min-h-screen w-full flex flex-col justify-center overflow-hidden py-16">
        <div className="max-w-7xl w-full mx-auto px-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-400 mb-3">
              Tactile Hardware Editions
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
              <MarkedHeading
                text="Built to Be **Held.**"
                italicClassName="font-editorial-italic font-normal text-violet-400"
              />
            </h2>
            <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
              Anodized aluminum, sapphire glass, and balanced acoustic enclosures crafted for daily contact.
              <br />
              Scroll through the bench to inspect every device specification sheet.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              type="button"
              onClick={() => nudgeHorizontalByScroll(-1)}
              aria-label="Scroll showcase left"
              className="w-11 h-11 rounded-full border border-white/16 hover:border-violet-400 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => nudgeHorizontalByScroll(1)}
              aria-label="Scroll showcase right"
              className="w-11 h-11 rounded-full border border-white/16 hover:border-violet-400 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sticky Horizontal Track */}
        <div
          ref={trackWrapperRef}
          className="w-full max-w-7xl mx-auto px-6 overflow-hidden"
        >
          <motion.div
            ref={trackRef}
            data-testid="built-to-be-held-scroller"
            style={{ x: translateX }}
            className="flex gap-6 w-max will-change-transform pb-4"
          >
            {showcaseProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                data-cursor="open"
                data-cursor-card="true"
                onClick={() => onQuickView(product)}
                className="group relative shrink-0 w-[290px] sm:w-[360px] rounded-[28px] overflow-hidden bg-[#101015] border border-white/12 hover:border-violet-500/60 text-left transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-[370px] sm:h-[420px] w-full overflow-hidden">
                  <ProductVisual product={product} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-zinc-300">
                    <span className="uppercase tracking-wider text-violet-300">
                      {product.brand}
                    </span>
                    <span className="tabular-nums">
                      {product.inStock ? `${product.stockCount} in stock` : 'Restocking'}
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-5 right-5">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight group-hover:text-violet-300 transition-colors">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400 truncate">
                      {product.shortSpec}
                    </p>
                    <div className="mt-3 flex items-center justify-between pt-3 border-t border-white/12">
                      <span className="font-mono text-sm font-semibold text-white tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      <span className="text-[11px] font-mono tracking-wider uppercase text-violet-400">
                        Inspect Specs
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </motion.div>
        </div>

        {/* Synced Reusable Global Gradient Progress Bar */}
        <div className="max-w-7xl w-full mx-auto px-6 mt-5">
          <ProgressBar
            progress={progressPct}
            heightClass="h-1"
            trackClassName="bg-white/12"
            ariaLabel="Featured devices horizontal scroll progress"
            testId="built-to-be-held-progress"
          />
        </div>
      </div>
    </section>
  );
};
