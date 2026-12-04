import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES } from '../data/catalog';
import { CategoryId } from '../types/nexora';
import { parseMarkedText } from '../utils/storeLogic';
import { StudioImage } from './ProductVisual';
import { ProgressBar } from './ProgressBar';

interface HeroSectionProps {
  onSelectCategory: (category: CategoryId) => void;
  onExploreCatalog: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  depth: number;
}

const ELEMENT_DURATION_MS = 6000;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectCategory,
  onExploreCatalog,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollCounterRef = useRef<HTMLSpanElement>(null);

  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [radius, setRadius] = useState(280);
  const [progress, setProgress] = useState(0);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const total = CATEGORIES.length;
  const activeIndex = ((step % total) + total) % total;
  const activeCategory = CATEGORIES[activeIndex];

  // Responsive 3D cylinder radius centered inside the right half
  useEffect(() => {
    const updateRadius = () => {
      if (window.innerWidth < 640) {
        setRadius(185);
      } else if (window.innerWidth < 1200) {
        setRadius(240);
      } else {
        setRadius(285);
      }
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  // Reset cycle progress whenever active step changes
  useEffect(() => {
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    setProgress(0);
  }, [step]);

  // Smooth 6-second cycle timer synced with progress bar & pause-on-hover
  useEffect(() => {
    if (isPaused) {
      lastFrameRef.current = null;
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      const now = performance.now();
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
        return;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;
      elapsedRef.current += delta;

      const pct = Math.min(100, (elapsedRef.current / ELEMENT_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsedRef.current >= ELEMENT_DURATION_MS) {
        elapsedRef.current = 0;
        setProgress(0);
        setStep((prev) => prev + 1);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Scroll-linked element counter starting at 01 under NEXORA near hero bottom
  useEffect(() => {
    const updateScrollCount = () => {
      if (!scrollCounterRef.current) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const val = Math.round(1 + ratio * 98);
      scrollCounterRef.current.textContent = String(val).padStart(2, '0');
    };

    updateScrollCount();
    window.addEventListener('scroll', updateScrollCount, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollCount);
  }, []);

  // Performant star/particle canvas backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = width < 768 ? 130 : 220;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: (((i * 97) % 1000) / 1000) * width,
      y: (((i * 53) % 1000) / 1000) * height,
      vx: ((i % 7) - 3) * 0.045 || 0.04,
      vy: ((i % 5) - 2) * 0.035 - 0.03,
      r: 0.65 + (i % 5) * 0.32,
      alpha: 0.14 + (i % 6) * 0.085,
      depth: 0.4 + (i % 4) * 0.35,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const px = pointerRef.current.x * 16;
      const py = pointerRef.current.y * 12;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const drawX = p.x + px * p.depth;
        const drawY = p.y + py * p.depth;
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  const anglePerCard = 360 / total;
  const cylinderRotateY = -step * anglePerCard;

  const jumpToCategoryIndex = (targetIdx: number) => {
    let diff = targetIdx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    setStep((prev) => prev + diff);
  };

  // Word tokens with marked **italic** emphasis for left-to-right + bottom-to-top editorial reveal
  const headlineWords = parseMarkedText(activeCategory.heroHeadline).flatMap(
    (seg) =>
      seg.text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ word: w, italic: seg.italic }))
  );

  return (
    <section
      aria-label="Nexora 3D showcase"
      className="relative min-h-[96vh] w-full bg-[#050505] text-white overflow-hidden flex flex-col justify-between pt-24 pb-8 px-6"
    >
      {/* Ambient particle canvas */}
      <canvas
        ref={canvasRef}
        data-testid="hero-particles"
        className="absolute inset-0 pointer-events-none"
      />

      {/* Dynamic atmospheric radial glow positioned behind the right 3D cylinder */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse at center, ${activeCategory.accentHex}34 0%, rgba(139,92,246,0.14) 38%, transparent 70%)`,
        }}
        className="absolute right-[-5%] lg:right-[4%] top-[48%] -translate-y-1/2 w-[780px] h-[520px] blur-[110px] pointer-events-none transition-all duration-1000"
      />

      {/* Main Split-Column Hero Container */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center my-auto py-4">
        {/* LEFT HALF: Editorial Word-by-Word Reveal + Numbered Progress Nav */}
        <div className="lg:col-span-5 flex flex-col items-start text-left">
          <div className="flex items-center gap-3 mb-4">
            <span
              style={{ color: activeCategory.accentHex }}
              className="font-mono text-xs font-semibold tracking-[0.26em] uppercase transition-colors duration-500"
            >
              0{activeIndex + 1} · {activeCategory.name}
            </span>
          </div>

          {/* Animated Left-to-Right + Bottom-to-Top Progressive Word Reveal */}
          <div className="min-h-[120px] sm:min-h-[150px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.h1
                key={activeCategory.id}
                data-testid="hero-main-headline"
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="font-display text-4xl sm:text-5xl xl:text-[4.15rem] font-bold tracking-tight leading-[1.06] text-balance text-white"
              >
                {headlineWords.map((token, idx) => (
                  <span
                    key={`${activeCategory.id}-${idx}`}
                    className="inline-block overflow-hidden align-bottom mr-[0.26em]"
                  >
                    <motion.span
                      initial={{ y: '105%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`inline-block ${
                        token.italic
                          ? 'font-editorial-italic font-normal text-violet-300'
                          : 'text-white'
                      }`}
                    >
                      {token.word}
                    </motion.span>
                  </span>
                ))}
              </motion.h1>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={`${activeCategory.id}-sub`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="mt-4 text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed"
            >
              {activeCategory.heroSupporting}
            </motion.p>
          </AnimatePresence>

          {/* Primary CTA */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectCategory(activeCategory.id)}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs sm:text-sm font-semibold text-white shadow-[0_0_32px_rgba(139,92,246,0.42)] transition-all cursor-pointer"
            >
              <span>Explore {activeCategory.name}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onExploreCatalog}
              className="px-5 py-3 rounded-xl border border-white/15 hover:border-violet-400/60 text-xs sm:text-sm font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer"
            >
              View All
            </button>
          </div>

          {/* Numbered Navigation 01..06 & Accent Progress Bar */}
          <div className="mt-10 w-full max-w-sm">
            <div
              role="tablist"
              aria-label="Hero showcase departments"
              className="flex items-center justify-between gap-2 mb-3"
            >
              {CATEGORIES.map((cat, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Select 0${idx + 1} ${cat.name}`}
                    onClick={() => jumpToCategoryIndex(idx)}
                    style={
                      isSelected ? { color: cat.accentHex } : undefined
                    }
                    className={`font-mono text-xs sm:text-sm font-semibold tabular-nums px-1.5 py-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'scale-110'
                        : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                );
              })}
            </div>

            <ProgressBar
              progress={progress}
              accentHex={activeCategory.accentHex}
              heightClass="h-1"
              trackClassName="bg-white/12"
              ariaLabel="Current department slide timer"
              testId="hero-category-progress"
            />
          </div>
        </div>

        {/* RIGHT HALF: Centered Floating 3D Cylindrical Carousel + Reflection + Rotating Glowing Base Ring */}
        <div
          className="lg:col-span-7 flex flex-col items-center justify-center relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* 3D Perspective Cylinder Stage (horizontally centered inside right half) */}
          <div
            data-testid="hero-3d-cylinder"
            style={{ perspective: '1500px' }}
            className="relative w-full h-[350px] sm:h-[400px] flex items-center justify-center"
          >
            {/* Rotating 3D Cylinder Ring */}
            <div
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(-5deg) rotateY(${cylinderRotateY}deg)`,
                transition: 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative w-[192px] sm:w-[228px] h-[296px] sm:h-[348px]"
            >
              {CATEGORIES.map((category, idx) => {
                const cardAngle = idx * anglePerCard;
                const isFront = idx === activeIndex;

                let delta = Math.abs(idx - activeIndex);
                if (delta > total / 2) delta = total - delta;
                const depthOpacity =
                  delta === 0 ? 1 : delta === 1 ? 0.88 : delta === 2 ? 0.58 : 0.42;

                return (
                  <button
                    key={category.id}
                    type="button"
                    data-cursor={isFront ? 'explore' : undefined}
                    onClick={() => {
                      if (isFront) {
                        onSelectCategory(category.id);
                      } else {
                        jumpToCategoryIndex(idx);
                      }
                    }}
                    style={{
                      transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute inset-0 text-left cursor-pointer group"
                  >
                    {/* Active Gentle Float Container */}
                    <motion.div
                      animate={
                        isFront
                          ? { y: [0, -8, 0] }
                          : { y: 0 }
                      }
                      transition={
                        isFront
                          ? {
                              duration: 4.5,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.4 }
                      }
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative w-full h-full"
                    >
                      {/* Tall Front Face */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          opacity: depthOpacity,
                          borderColor: isFront
                            ? category.accentHex
                            : 'rgba(255,255,255,0.18)',
                          boxShadow: isFront
                            ? `0 26px 65px ${category.accentHex}55, inset 0 0 28px ${category.accentHex}26`
                            : '0 18px 42px rgba(0,0,0,0.75)',
                          transition:
                            'opacity 0.75s ease, border-color 0.75s ease, box-shadow 0.75s ease',
                        }}
                        className={`card-shine ${
                          isFront ? 'animate-ambient-shine' : ''
                        } absolute inset-0 rounded-[26px] border-2 overflow-hidden bg-[#0C0C12]`}
                      >
                        <StudioImage
                          src={category.image}
                          alt={category.name}
                          eager
                          className="w-full h-full object-cover saturate-[1.25] contrast-[1.06] brightness-[1.03] group-hover:scale-105 transition-transform duration-500"
                        />

                        {/* Sculpted Rim Lighting Overlay */}
                        <div
                          aria-hidden="true"
                          style={{
                            background: `linear-gradient(155deg, ${category.accentHex}44 0%, transparent 45%, ${category.accentHex}55 100%)`,
                          }}
                          className="absolute inset-0 mix-blend-screen pointer-events-none"
                        />

                        {/* Bottom contrast scrim */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                          <div>
                            <span
                              style={{ color: category.accentHex }}
                              className="block text-[11px] font-mono font-semibold tabular-nums mb-0.5"
                            >
                              0{idx + 1} · {category.deviceCount} Devices
                            </span>
                            <span className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                              {category.name}
                            </span>
                          </div>
                          <span
                            style={{
                              borderColor: isFront
                                ? category.accentHex
                                : 'rgba(255,255,255,0.25)',
                              backgroundColor: isFront
                                ? `${category.accentHex}33`
                                : 'rgba(255,255,255,0.08)',
                            }}
                            className="w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center text-white transition-colors"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Clean Tinted Glass Back Face (prevents mirrored text) */}
                      <div
                        aria-hidden="true"
                        style={{
                          transform: 'rotateY(180deg)',
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          borderColor: `${category.accentHex}55`,
                          background: `radial-gradient(circle at 50% 35%, ${category.accentHex}2a, #09090E 78%)`,
                        }}
                        className="absolute inset-0 rounded-[26px] border overflow-hidden opacity-90"
                      />
                    </motion.div>
                  </button>
                );
              })}
            </div>

            {/* Subtle Left / Right Controls inside Right Stage */}
            <button
              type="button"
              aria-label="Previous department in 3D carousel"
              onClick={() => setStep((prev) => prev - 1)}
              className="hidden sm:flex absolute left-2 xl:left-6 z-30 w-10 h-10 rounded-full bg-white/6 hover:bg-white/16 border border-white/15 items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label="Next department in 3D carousel"
              onClick={() => setStep((prev) => prev + 1)}
              className="hidden sm:flex absolute right-2 xl:right-6 z-30 w-10 h-10 rounded-full bg-white/6 hover:bg-white/16 border border-white/15 items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Downward Product Reflection + Rotating Glowing 3D Base Ring */}
          <div
            aria-hidden="true"
            className="relative -mt-3 w-[320px] sm:w-[500px] h-[126px] flex items-center justify-center pointer-events-none"
          >
            {/* Subtle Downward Specular Reflection Plane */}
            <div
              style={{
                transform: 'scaleY(-1)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.34), transparent 72%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0.34), transparent 72%)',
              }}
              className="absolute -top-6 w-[180px] sm:w-[210px] h-[68px] rounded-2xl overflow-hidden opacity-35 blur-[2px]"
            >
              <StudioImage
                src={activeCategory.image}
                alt=""
                eager
                className="w-full h-full object-cover"
              />
            </div>

            {/* Slowly Rotating Perspective-Tilted Glowing Base Ring */}
            <div
              data-testid="hero-base-glow-circle"
              data-active-color={activeCategory.accentHex}
              style={{
                borderColor: activeCategory.accentHex,
                background: `radial-gradient(circle, ${activeCategory.accentHex}38 0%, rgba(139,92,246,0.16) 52%, transparent 76%)`,
                boxShadow: `0 0 46px 10px ${activeCategory.accentHex}66, 0 0 80px 14px rgba(139,92,246,0.28), inset 0 0 32px ${activeCategory.accentHex}4d`,
                transition:
                  'border-color 0.85s ease, background 0.85s ease, box-shadow 0.85s ease',
              }}
              className="animate-ring-spin-slow w-[280px] sm:w-[460px] h-[280px] sm:h-[460px] rounded-full border-2 border-dashed"
            />
          </div>
        </div>
      </div>

      {/* Bottom Unobtrusive Scroll-Linked Counter under NEXORA */}
      <div className="relative z-20 max-w-7xl w-full mx-auto pt-2 flex items-center justify-between text-[11px] font-mono tracking-[0.22em] uppercase text-zinc-500 tabular-nums">
        <span>NEXORA · CURATED EDITION</span>
        <div className="flex items-center gap-2">
          <span>Scroll Index</span>
          <span
            ref={scrollCounterRef}
            data-testid="hero-scroll-element-count"
            className="text-zinc-200 font-semibold transition-opacity duration-300"
          >
            01
          </span>
        </div>
      </div>
    </section>
  );
};
