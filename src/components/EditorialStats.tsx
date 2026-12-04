import React, { useEffect, useRef, useState } from 'react';
import { motion, MotionValue, useInView, useScroll, useTransform } from 'motion/react';

const MANIFESTO_WORDS = [
  'We',
  'carry',
  'fewer',
  'devices',
  'than',
  'a',
  'marketplace',
  '—',
  'on',
  'purpose.',
  'Every',
  'one',
  'is',
  'sourced',
  'from',
  'the',
  'brand,',
  'checked',
  'against',
  'its',
  'serial,',
  'and',
  'shipped',
  'sealed',
  'with',
  'full',
  'warranty.',
  'Less',
  'scrolling.',
  'More',
  'certainty.',
];

const HIGHLIGHTED_TOKENS = new Set([
  'purpose.',
  'warranty.',
  'Less',
  'scrolling.',
  'More',
  'certainty.',
]);

interface WordTokenProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

const WordToken: React.FC<WordTokenProps> = ({
  word,
  index,
  total,
  progress,
  reducedMotion,
}) => {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.14);
  const isHighlighted = HIGHLIGHTED_TOKENS.has(word);

  const color = useTransform(
    progress,
    [start, end],
    ['#D4D4D8', isHighlighted ? '#7C3AED' : '#09090B']
  );

  return (
    <motion.span
      style={reducedMotion ? undefined : { color }}
      className={`inline-block mr-[0.26em] ${
        reducedMotion
          ? isHighlighted
            ? 'text-violet-600'
            : 'text-zinc-950'
          : ''
      } ${isHighlighted ? 'font-editorial-italic font-normal' : ''}`}
    >
      {word}
    </motion.span>
  );
};

interface StatItemProps {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
}

const AnimatedStat: React.FC<StatItemProps> = ({
  target,
  suffix,
  label,
  sublabel,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }

    const duration = 1100;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <div ref={ref} className="pt-6 border-t border-zinc-200">
      <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 tabular-nums">
        {value}
        <span className="text-violet-600">{suffix}</span>
      </div>
      <p className="mt-3 text-xs font-bold tracking-[0.14em] uppercase text-zinc-900">
        {label}
      </p>
      <p className="mt-1 text-sm text-zinc-500">{sublabel}</p>
    </div>
  );
};

export const EditorialStats: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.55'],
  });

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <section
      ref={containerRef}
      aria-label="We Carry Editorial Introduction"
      className="w-full bg-white text-zinc-950 py-20 sm:py-28 px-6"
    >
      <div className="max-w-6xl mx-auto">
        <p className="text-xs font-semibold tracking-[0.26em] uppercase text-violet-600 mb-6">
          WE CARRY
        </p>

        <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.15] tracking-tight max-w-5xl text-balance">
          {MANIFESTO_WORDS.map((word, index) => (
            <WordToken
              key={`${word}-${index}`}
              word={word}
              index={index}
              total={MANIFESTO_WORDS.length}
              progress={scrollYProgress}
              reducedMotion={reducedMotion}
            />
          ))}
        </h2>

        {/* Live Statistics Counter */}
        <div className="mt-16 sm:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <AnimatedStat
            target={500}
            suffix="+"
            label="FLAGSHIP DEVICES IN STOCK"
            sublabel="Serialized & seal-verified"
          />
          <AnimatedStat
            target={6}
            suffix=""
            label="CURATED CATEGORIES"
            sublabel="Nothing filler, every tier vetted"
          />
          <AnimatedStat
            target={24}
            suffix="H"
            label="DISPATCH WINDOW"
            sublabel="Priority armored courier dispatch"
          />
          <AnimatedStat
            target={7}
            suffix=" Days"
            label="REPLACEMENT GUARANTEE"
            sublabel="Hassle-free doorstep hardware swap"
          />
        </div>
      </div>
    </section>
  );
};
