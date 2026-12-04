import React, { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

const TOP_ANNOUNCEMENTS = [
  'FREE EXPRESS DELIVERY OVER ₹5,000',
  '7-DAY REPLACEMENT POLICY',
  'GENUINE HARDWARE WITH VERIFIED SERIAL NUMBERS',
  'NO-COST EMI ON SELECTED CARDS',
  'SEALED MANUFACTURER PACKAGING',
  'DISPATCHED WITHIN 24 HOURS',
];

const BOTTOM_ANNOUNCEMENTS = [
  'SIX CURATED HARDWARE AISLES',
  'CUSTOM WORKSTATION COMPATIBILITY CHECKED',
  'PRIORITY ARMORED COURIER DISPATCH',
  'SERIALIZED WARRANTY REGISTRATION',
  'DIRECT FLAGSHIP ALLOCATIONS',
  'ENGINEERED FOR CREATORS & ARCHITECTS',
];

const FourCornerStar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`w-3.5 h-3.5 shrink-0 ${className}`}
    fill="currentColor"
  >
    <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
  </svg>
);

export const VelocityStrip: React.FC = () => {
  const topX = useMotionValue(0);
  const bottomX = useMotionValue(-50);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 65,
    stiffness: 220,
  });
  const velocityBoost = useTransform(
    smoothVelocity,
    [-2500, 0, 2500],
    [0.35, 0, 0.35],
    { clamp: true }
  );

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lastTick = useRef(0);

  useAnimationFrame((time, delta) => {
    if (prefersReducedMotion) return;
    lastTick.current = time;

    const baseTop = (0.011 + Math.abs(velocityBoost.get()) * 0.02) * (delta / 16.666);
    const baseBottom =
      (0.0085 + Math.abs(velocityBoost.get()) * 0.015) * (delta / 16.666);

    // Top layer: continuous right-to-left (0 -> -50%)
    let nextTop = topX.get() - baseTop;
    if (nextTop <= -50) nextTop += 50;
    topX.set(nextTop);

    // Bottom layer: opposite left-to-right (-50% -> 0%)
    let nextBottom = bottomX.get() + baseBottom;
    if (nextBottom >= 0) nextBottom -= 50;
    bottomX.set(nextBottom);
  });

  const topTransform = useTransform(topX, (v) => `${v}%`);
  const bottomTransform = useTransform(bottomX, (v) => `${v}%`);

  return (
    <section
      aria-label="Service announcements"
      className="w-full bg-white text-zinc-950 overflow-hidden select-none pt-10"
    >
      {/* Subtle Large Outlined Transparent NEXORA Heading Above Marquee */}
      <div className="max-w-7xl mx-auto px-6 pb-4 flex items-baseline justify-between">
        <span
          aria-hidden="true"
          className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold tracking-[0.16em] leading-none text-stroke-subtle"
        >
          NEXORA
        </span>
        <span className="text-[11px] font-mono tracking-[0.22em] uppercase text-zinc-400">
          Direct Hardware Network
        </span>
      </div>

      {/* Top Marquee Layer on White Background: Dark Crisp Text (RTL) separated by purple 4-corner stars */}
      <div className="bg-white border-y border-zinc-200 py-3.5 overflow-hidden">
        <motion.div
          data-testid="velocity-line-top"
          style={{ x: topTransform }}
          className="flex w-max items-center whitespace-nowrap will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {TOP_ANNOUNCEMENTS.map((text, idx) => (
                <div key={`top-${dup}-${idx}`} className="flex items-center">
                  <span className="font-display text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 px-7">
                    {text}
                  </span>
                  <FourCornerStar className="text-violet-600" />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom Marquee Layer on Soft White/Light Surface: Gray Text (LTR) */}
      <div className="bg-white border-b border-zinc-200 py-3.5 overflow-hidden">
        <motion.div
          data-testid="velocity-line-bottom"
          style={{ x: bottomTransform }}
          className="flex w-max items-center whitespace-nowrap will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {BOTTOM_ANNOUNCEMENTS.map((text, idx) => (
                <div key={`bot-${dup}-${idx}`} className="flex items-center">
                  <span className="font-display text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-zinc-400 px-7">
                    {text}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-zinc-300 shrink-0"
                  />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
