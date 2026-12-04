import React, { useEffect, useRef, useState } from 'react';

interface CursorVisualState {
  visible: boolean;
  label: string | null;
  interactive: boolean;
  cardHovered: boolean;
}

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<CursorVisualState>({
    visible: false,
    label: null,
    interactive: false,
    cardHovered: false,
  });

  const [enabled, setEnabled] = useState(false);
  const [visual, setVisual] = useState<CursorVisualState>({
    visible: false,
    label: null,
    interactive: false,
    cardHovered: false,
  });

  useEffect(() => {
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      const active = finePointerQuery.matches;
      setEnabled(active);
      if (active) {
        document.body.classList.add('nexora-custom-cursor-active');
      } else {
        document.body.classList.remove('nexora-custom-cursor-active');
      }
    };

    updateEnabled();
    finePointerQuery.addEventListener('change', updateEnabled);

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const dotPos = { x: target.x, y: target.y };
    const ringPos = { x: target.x, y: target.y };
    let rafId = 0;

    const commitVisualState = (next: CursorVisualState) => {
      const prev = stateRef.current;
      if (
        prev.visible === next.visible &&
        prev.label === next.label &&
        prev.interactive === next.interactive &&
        prev.cardHovered === next.cardHovered
      ) {
        return;
      }
      stateRef.current = next;
      setVisual(next);
    };

    const inspectTarget = (el: HTMLElement | null) => {
      if (!el) {
        commitVisualState({
          visible: true,
          label: null,
          interactive: false,
          cardHovered: false,
        });
        return;
      }

      const labelEl = el.closest('[data-cursor]') as HTMLElement | null;
      const label = labelEl?.dataset.cursor?.toUpperCase() || null;
      const cardEl = el.closest('[data-cursor-card]') as HTMLElement | null;
      const clickableEl = el.closest(
        'a, button, input, select, textarea, label, [role="button"], [role="tab"]'
      );

      commitVisualState({
        visible: true,
        label,
        interactive: Boolean(clickableEl),
        cardHovered: Boolean(cardEl),
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      inspectTarget(e.target as HTMLElement | null);
    };

    const handleMouseLeave = () => {
      commitVisualState({
        visible: false,
        label: null,
        interactive: false,
        cardHovered: false,
      });
    };

    const animate = () => {
      if (reducedMotionQuery.matches) {
        dotPos.x = target.x;
        dotPos.y = target.y;
        ringPos.x = target.x;
        ringPos.y = target.y;
      } else {
        // Dot follows tightly; outer ring glides smoothly behind
        dotPos.x += (target.x - dotPos.x) * 0.48;
        dotPos.y += (target.y - dotPos.y) * 0.48;
        ringPos.x += (target.x - ringPos.x) * 0.14;
        ringPos.y += (target.y - ringPos.y) * 0.14;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      finePointerQuery.removeEventListener('change', updateEnabled);
      document.body.classList.remove('nexora-custom-cursor-active');
    };
  }, []);

  if (!enabled) return null;

  const hasLabel = Boolean(visual.label);
  const ringSizeClass = hasLabel
    ? 'w-[74px] h-[74px] bg-violet-600/92 border-violet-300/70 shadow-[0_0_26px_rgba(139,92,246,0.55)]'
    : visual.cardHovered
    ? 'w-12 h-12 bg-violet-500/12 border-violet-400 shadow-[0_0_22px_rgba(139,92,246,0.45)]'
    : visual.interactive
    ? 'w-11 h-11 bg-violet-500/8 border-violet-400/90 shadow-[0_0_18px_rgba(139,92,246,0.4)]'
    : 'w-8 h-8 border-violet-500/75 shadow-[0_0_14px_rgba(139,92,246,0.28)]';

  return (
    <div
      aria-hidden="true"
      data-testid="nexora-custom-cursor"
      data-cursor-label={visual.label || ''}
      className={`fixed inset-0 pointer-events-none z-[9999] transition-opacity duration-200 ${
        visual.visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Delayed Purple Outlined Ring (or Contextual Badge) */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border flex items-center justify-center transition-[width,height,background-color,border-color,box-shadow] duration-200 ease-out will-change-transform ${ringSizeClass}`}
      >
        {hasLabel && (
          <span className="text-[10px] font-bold tracking-[0.18em] text-white uppercase select-none">
            {visual.label}
          </span>
        )}
      </div>

      {/* Tight-Tracking Inner Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full will-change-transform transition-[width,height,opacity] duration-150 ${
          hasLabel
            ? 'w-0 h-0 opacity-0'
            : 'w-1.5 h-1.5 bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)] opacity-100'
        }`}
      />
    </div>
  );
};
