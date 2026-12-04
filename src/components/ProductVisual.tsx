import React, { useState } from 'react';
import { CategoryId, Product } from '../types/nexora';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackLabel?: string;
}

export const StudioImage: React.FC<StudioImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#14141A] via-[#0B0B10] to-[#1A132B] text-zinc-300 ${className}`}
      >
        <div className="h-10 w-10 rounded-full border border-violet-500/40 bg-violet-500/10 flex items-center justify-center mb-2">
          <div className="h-3 w-3 rounded-full bg-violet-400" />
        </div>
        <span className="text-xs font-medium tracking-wide text-zinc-400 px-4 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface HardwareIllustrationProps {
  category: CategoryId;
  accentHex?: string;
  finishColor?: string;
  title?: string;
  brand?: string;
  variant?: 'studio' | 'blueprint';
}

export const HardwareIllustration: React.FC<HardwareIllustrationProps> = ({
  category,
  accentHex = '#8B5CF6',
  finishColor = '#27272A',
  title = '',
  brand = '',
  variant = 'studio',
}) => {
  const isBlueprint = variant === 'blueprint';
  const strokeColor = isBlueprint ? '#A78BFA' : '#52525B';
  const fillMain = isBlueprint ? 'rgba(139, 92, 246, 0.08)' : finishColor;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden select-none ${
        isBlueprint
          ? 'bg-gradient-to-br from-[#0B0914] via-[#100D1E] to-[#050508]'
          : 'bg-gradient-to-br from-[#15151A] via-[#0C0C10] to-[#060608]'
      }`}
    >
      {/* Subtle architectural grid on blueprint / alternate hover view */}
      {isBlueprint && (
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(139,92,246,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(139,92,246,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      )}

      {/* Ambient violet studio key glow */}
      <div
        className="absolute w-48 h-48 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: accentHex }}
      />

      <svg
        viewBox="0 0 320 240"
        className="relative z-10 w-4/5 h-4/5 drop-shadow-[0_18px_30px_rgba(0,0,0,0.75)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`rim-${category}-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
            <stop offset="50%" stopColor={accentHex} stopOpacity="0.8" />
            <stop offset="100%" stopColor="#18181B" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={`glass-${category}-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E224A" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#111116" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {category === 'smartphones' && (
          <g transform="translate(88, 22)">
            <rect
              x="16"
              y="8"
              width="112"
              height="184"
              rx="20"
              fill={fillMain}
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="2.5"
            />
            <rect
              x="23"
              y="15"
              width="98"
              height="170"
              rx="15"
              fill={`url(#glass-${category}-${variant})`}
              stroke={strokeColor}
              strokeWidth="0.8"
            />
            {/* Camera / Dynamic island */}
            <rect x="54" y="22" width="36" height="8" rx="4" fill="#050507" />
            {/* Camera Ring silhouette offset */}
            <rect
              x="32"
              y="36"
              width="42"
              height="42"
              rx="11"
              fill="rgba(255,255,255,0.03)"
              stroke={accentHex}
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <circle cx="44" cy="48" r="7" fill="#09090D" stroke="#71717A" strokeWidth="1.2" />
            <circle cx="62" cy="57" r="7" fill="#09090D" stroke="#71717A" strokeWidth="1.2" />
            <circle cx="44" cy="67" r="7" fill="#09090D" stroke="#71717A" strokeWidth="1.2" />
            {/* Screen contour line */}
            <path
              d="M34 126 Q72 95 110 135"
              fill="none"
              stroke={accentHex}
              strokeWidth="1.6"
              strokeOpacity="0.65"
            />
          </g>
        )}

        {category === 'laptops' && (
          <g transform="translate(36, 40)">
            {/* Display Lid */}
            <rect
              x="24"
              y="10"
              width="200"
              height="122"
              rx="10"
              fill={fillMain}
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="2"
            />
            <rect
              x="32"
              y="18"
              width="184"
              height="106"
              rx="5"
              fill={`url(#glass-${category}-${variant})`}
            />
            {/* Screen abstract highlight */}
            <path
              d="M44 96 L96 50 L144 82 L202 32"
              fill="none"
              stroke={accentHex}
              strokeWidth="2"
              strokeOpacity="0.7"
            />
            {/* Base Deck */}
            <path
              d="M10 134 L238 134 L248 152 C248 156 244 158 240 158 L8 158 C4 158 0 156 0 152 Z"
              fill={fillMain}
              stroke={strokeColor}
              strokeWidth="1.4"
            />
            <rect x="94" y="143" width="60" height="8" rx="2" fill="#09090D" />
          </g>
        )}

        {category === 'headphones' && (
          <g transform="translate(65, 24)">
            {/* Headband */}
            <path
              d="M28 106 C28 38, 162 38, 162 106"
              fill="none"
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Left Cup */}
            <rect
              x="16"
              y="98"
              width="38"
              height="68"
              rx="16"
              fill={fillMain}
              stroke={accentHex}
              strokeWidth="1.8"
            />
            <rect x="44" y="106" width="14" height="52" rx="7" fill="#09090D" />
            {/* Right Cup */}
            <rect
              x="136"
              y="98"
              width="38"
              height="68"
              rx="16"
              fill={fillMain}
              stroke={accentHex}
              strokeWidth="1.8"
            />
            <rect x="132" y="106" width="14" height="52" rx="7" fill="#09090D" />
            {/* Acoustic wave rings */}
            <circle cx="95" cy="132" r="24" fill="none" stroke={accentHex} strokeOpacity="0.3" strokeDasharray="3 4" />
            <circle cx="95" cy="132" r="14" fill="none" stroke={accentHex} strokeOpacity="0.55" />
          </g>
        )}

        {category === 'smartwatches' && (
          <g transform="translate(88, 20)">
            {/* Top Strap */}
            <rect x="44" y="8" width="56" height="44" rx="8" fill="#18181B" stroke="#3F3F46" />
            {/* Bottom Strap */}
            <rect x="44" y="148" width="56" height="44" rx="8" fill="#18181B" stroke="#3F3F46" />
            {/* Titanium Case */}
            <rect
              x="26"
              y="46"
              width="92"
              height="108"
              rx="26"
              fill={fillMain}
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="2.5"
            />
            {/* Crown */}
            <rect x="118" y="76" width="8" height="22" rx="3" fill={accentHex} />
            {/* Dial */}
            <rect
              x="35"
              y="55"
              width="74"
              height="90"
              rx="20"
              fill={`url(#glass-${category}-${variant})`}
            />
            <circle cx="72" cy="100" r="24" fill="none" stroke={accentHex} strokeWidth="2.5" strokeDasharray="110 40" />
            <line x1="72" y1="100" x2="72" y2="83" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <line x1="72" y1="100" x2="86" y2="106" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {category === 'tablets' && (
          <g transform="translate(46, 30)">
            <rect
              x="12"
              y="10"
              width="174"
              height="148"
              rx="14"
              fill={fillMain}
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="2.2"
            />
            <rect
              x="20"
              y="18"
              width="158"
              height="132"
              rx="8"
              fill={`url(#glass-${category}-${variant})`}
            />
            {/* Stylus */}
            <rect
              x="202"
              y="26"
              width="10"
              height="120"
              rx="5"
              fill="#27272A"
              stroke={accentHex}
              strokeWidth="1.2"
            />
            <polygon points="202,146 212,146 207,160" fill={accentHex} />
            {/* Canvas vector curve */}
            <path
              d="M42 110 C75 40, 125 130, 158 55"
              fill="none"
              stroke={accentHex}
              strokeWidth="2.2"
              strokeOpacity="0.75"
            />
          </g>
        )}

        {category === 'accessories' && (
          <g transform="translate(44, 42)">
            {/* Precision Mechanical Keyboard outline */}
            <rect
              x="8"
              y="52"
              width="154"
              height="92"
              rx="10"
              fill={fillMain}
              stroke={`url(#rim-${category}-${variant})`}
              strokeWidth="2"
            />
            <rect x="20" y="66" width="18" height="14" rx="2" fill={accentHex} fillOpacity="0.85" />
            <rect x="44" y="66" width="18" height="14" rx="2" fill="#27272A" />
            <rect x="68" y="66" width="18" height="14" rx="2" fill="#27272A" />
            <rect x="92" y="66" width="18" height="14" rx="2" fill="#27272A" />
            <rect x="116" y="66" width="32" height="14" rx="2" fill="#27272A" />
            <rect x="20" y="88" width="128" height="14" rx="2" fill="#18181B" />
            <rect x="38" y="110" width="90" height="14" rx="3" fill="#27272A" />
            {/* Precision Mouse */}
            <rect
              x="178"
              y="58"
              width="48"
              height="82"
              rx="24"
              fill={fillMain}
              stroke={accentHex}
              strokeWidth="1.8"
            />
            <rect x="199" y="74" width="6" height="16" rx="3" fill={accentHex} />
          </g>
        )}
      </svg>

      {/* Subtle corner technical watermark label for blueprint hover view */}
      {isBlueprint && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono tracking-wider text-violet-300/80 uppercase">
          <span>{brand || category}</span>
          <span className="truncate max-w-[160px]">{title || 'Studio Spec'}</span>
        </div>
      )}
    </div>
  );
};

interface ProductVisualProps {
  product: Product;
  hovered?: boolean;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  hovered = false,
  className = '',
}) => {
  // Primary layer vs alternate hover layer so every card visually transforms on hover
  const showPhotoAsPrimary = product.usePhotoPrimary;

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#0E0E13] ${className}`}>
      {/* Primary View */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          hovered ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
        }`}
      >
        {showPhotoAsPrimary ? (
          <StudioImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <HardwareIllustration
            category={product.category}
            finishColor={product.finishColor}
            brand={product.brand}
            title={product.finishName}
            variant="studio"
          />
        )}
      </div>

      {/* Alternate Hover View */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
        }`}
      >
        {showPhotoAsPrimary ? (
          <HardwareIllustration
            category={product.category}
            finishColor={product.finishColor}
            brand={product.brand}
            title={product.shortSpec}
            variant="blueprint"
          />
        ) : (
          <StudioImage
            src={product.image}
            alt={`${product.name} alternate studio view`}
            className="w-full h-full object-cover"
          />
        )}
      </div>
    </div>
  );
};
