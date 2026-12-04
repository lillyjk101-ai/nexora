import React, { useEffect, useState } from 'react';

interface ProgressBarProps {
  /** Progress value between 0 and 100 */
  progress: number;
  /** Default uses the global Purple -> White -> Orange gradient; optional hex shifts active color */
  accentHex?: string;
  heightClass?: string;
  trackClassName?: string;
  className?: string;
  ariaLabel?: string;
  testId?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  accentHex,
  heightClass = 'h-1',
  trackClassName = 'bg-white/12',
  className = '',
  ariaLabel = 'Progress indicator',
  testId,
}) => {
  const clamped = Math.min(100, Math.max(0, progress));

  const fillBackground = accentHex
    ? `linear-gradient(90deg, ${accentHex} 0%, #FFFFFF 75%, ${accentHex} 100%)`
    : 'linear-gradient(90deg, #8B5CF6 0%, #FFFFFF 54%, #F97316 100%)';

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      data-testid={testId}
      className={`w-full overflow-hidden rounded-full ${heightClass} ${trackClassName} ${className}`}
    >
      <div
        style={{
          width: `${clamped}%`,
          background: fillBackground,
          boxShadow: accentHex
            ? `0 0 14px ${accentHex}88`
            : '0 0 14px rgba(139, 92, 246, 0.45)',
        }}
        className="h-full rounded-full transition-[width] duration-150 ease-linear"
      />
    </div>
  );
};

export const GlobalScrollProgressBar: React.FC = () => {
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollPercent(pct);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[70] pointer-events-none">
      <ProgressBar
        progress={scrollPercent}
        heightClass="h-[3px]"
        trackClassName="bg-transparent"
        className="rounded-none"
        ariaLabel="Page reading progress"
        testId="global-progress-bar"
      />
    </div>
  );
};
