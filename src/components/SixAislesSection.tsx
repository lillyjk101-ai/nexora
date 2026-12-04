import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CATEGORIES } from '../data/catalog';
import { CategoryId } from '../types/nexora';
import { MarkedHeading } from './MarkedHeading';
import { StudioImage } from './ProductVisual';

interface SixAislesSectionProps {
  onSelectCategory: (category: CategoryId) => void;
}

interface AisleTileProps {
  categoryId: CategoryId;
  className?: string;
  isPrimary?: boolean;
  onSelect: (id: CategoryId) => void;
}

const AisleTile: React.FC<AisleTileProps> = ({
  categoryId,
  className = '',
  isPrimary = false,
  onSelect,
}) => {
  const category = CATEGORIES.find((c) => c.id === categoryId)!;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 6.5, ry: nx * 6.5 });
  };

  return (
    <motion.button
      type="button"
      data-cursor="explore"
      data-cursor-card="true"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect(category.id)}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      onMouseMove={handleMouseMove}
      style={{
        transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.24s ease-out',
      }}
      className={`relative rounded-[28px] overflow-hidden bg-[#101014] group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-500 shadow-[0_20px_50px_rgba(10,10,16,0.12)] ${className}`}
    >
      <StudioImage
        src={category.image}
        alt={category.name}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
      />

      {/* Subtle tilt-shift vertical depth falloff & dark legibility scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent pointer-events-none" />

      {/* Bottom-left purple gradient highlight */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isPrimary
            ? 'bg-[radial-gradient(circle_at_0%_100%,rgba(139,92,246,0.62)_0%,rgba(139,92,246,0.18)_40%,transparent_72%)]'
            : 'bg-[radial-gradient(circle_at_0%_100%,rgba(139,92,246,0.38)_0%,transparent_58%)] opacity-70 group-hover:opacity-100'
        }`}
      />

      <div
        className={`absolute flex items-end justify-between ${
          isPrimary ? 'bottom-8 left-8 right-8' : 'bottom-6 left-6 right-6'
        }`}
      >
        <div>
          <span className="block text-xs text-violet-300 font-medium mb-1">
            {category.tagline}
          </span>
          <h3
            className={`font-display font-bold text-white tracking-tight ${
              isPrimary ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {category.name}
          </h3>
        </div>
        <span className="text-xs font-mono tabular-nums text-zinc-300">
          {category.deviceCount} models
        </span>
      </div>
    </motion.button>
  );
};

export const SixAislesSection: React.FC<SixAislesSectionProps> = ({
  onSelectCategory,
}) => {
  return (
    <section
      aria-label="Six Aisles Departments"
      className="relative w-full bg-[#F7F7F9] text-zinc-950 py-20 sm:py-28 px-6 border-t border-zinc-200/80"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600 mb-2">
            Curated Departments
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 text-balance">
            <MarkedHeading
              text="Six Aisles. **Nothing Filler.**"
              italicClassName="font-editorial-italic font-normal text-violet-600"
            />
          </h2>
        </div>

        {/* Asymmetrical Tall Editorial Grid: 1 large image + 5 surrounding tall images */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Primary Large Tall Image (Smartphones) */}
          <AisleTile
            categoryId="smartphones"
            isPrimary
            className="md:col-span-6 md:row-span-2 min-h-[420px] md:min-h-[700px]"
            onSelect={onSelectCategory}
          />

          {/* Right Column 2 Tall Cards */}
          <AisleTile
            categoryId="laptops"
            className="md:col-span-6 min-h-[320px] md:min-h-[340px]"
            onSelect={onSelectCategory}
          />
          <AisleTile
            categoryId="headphones"
            className="md:col-span-6 min-h-[320px] md:min-h-[340px]"
            onSelect={onSelectCategory}
          />

          {/* Bottom Row 3 Tall Surrounding Cards */}
          <AisleTile
            categoryId="smartwatches"
            className="md:col-span-4 min-h-[340px] md:min-h-[360px]"
            onSelect={onSelectCategory}
          />
          <AisleTile
            categoryId="tablets"
            className="md:col-span-4 min-h-[340px] md:min-h-[360px]"
            onSelect={onSelectCategory}
          />
          <AisleTile
            categoryId="accessories"
            className="md:col-span-4 min-h-[340px] md:min-h-[360px]"
            onSelect={onSelectCategory}
          />
        </div>
      </div>
    </section>
  );
};
