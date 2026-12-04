import {
  CartItem,
  CompatibilityReport,
  FilterState,
  PartialPCBuildSelection,
  PCComponentCategory,
  Product,
} from '../types/nexora';

export const ALL_PC_CATEGORIES: PCComponentCategory[] = [
  'Processor',
  'Motherboard',
  'Memory',
  'Graphics Card',
  'Cooler',
  'Power Supply',
  'Case',
  'Storage',
];

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export interface MarkedTextSegment {
  text: string;
  italic: boolean;
}

/**
 * Parses **word** markers into plain vs Bodoni Moda Italic segments.
 */
export function parseMarkedText(input: string): MarkedTextSegment[] {
  const parts = input.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((segment) => {
    if (segment.startsWith('**') && segment.endsWith('**')) {
      return { text: segment.slice(2, -2), italic: true };
    }
    return { text: segment, italic: false };
  });
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState,
  newInOnly = false
): Product[] {
  const query = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (newInOnly && !product.isNewIn) return false;
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }
    if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
      return false;
    }
    if (filters.inStockOnly && !product.inStock) return false;
    if (product.rating < filters.minRating) return false;

    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (query) {
      const searchable = `${product.name} ${product.brand} ${product.category} ${product.shortSpec}`.toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'newest':
      sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default:
      sorted.sort(
        (a, b) =>
          (b.discoveryBuckets.includes('editors-picks') ? 1 : 0) -
            (a.discoveryBuckets.includes('editors-picks') ? 1 : 0) ||
          b.releaseOrder - a.releaseOrder
      );
      break;
  }

  return sorted;
}

export function calculateCartTotals(
  items: CartItem[],
  couponCode: string
): {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  appliedCoupon: string | null;
  couponMessage: string | null;
} {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const normalized = couponCode.trim().toUpperCase();

  let discount = 0;
  let appliedCoupon: string | null = null;
  let couponMessage: string | null = null;

  if (normalized === 'NEXORA10' && subtotal > 0) {
    if (subtotal >= 5000) {
      discount = Math.round(subtotal * 0.1);
      appliedCoupon = 'NEXORA10';
      couponMessage = '10% Launch Special savings applied';
    } else {
      couponMessage = 'NEXORA10 requires a minimum order of ₹5,000';
    }
  } else if (normalized === 'NEXORA2K-DEMO' || normalized === 'NEXORA2000') {
    if (subtotal >= 50000) {
      discount = 2000;
      appliedCoupon = 'NEXORA2K-DEMO';
      couponMessage = 'Flat ₹2,000 off orders above ₹50,000 applied';
    } else if (subtotal > 0) {
      couponMessage = 'NEXORA2K-DEMO requires a minimum order of ₹50,000';
    }
  } else if (normalized === 'NEXORA15') {
    if (subtotal >= 80000) {
      discount = 15000;
      appliedCoupon = 'NEXORA15';
      couponMessage = '₹15,000 Flagship Upgrade Bundle savings applied';
    } else if (subtotal > 0) {
      couponMessage = 'NEXORA15 requires a minimum subtotal of ₹80,000';
    }
  } else if (normalized.length > 0 && subtotal > 0) {
    couponMessage = 'Coupon not recognized. Try NEXORA10 or NEXORA2K-DEMO.';
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= 5000 ? 0 : 299;
  const total = afterDiscount + shipping;

  return {
    subtotal,
    discount,
    shipping,
    total,
    appliedCoupon,
    couponMessage,
  };
}

export function evaluatePCBuild(build: PartialPCBuildSelection): CompatibilityReport {
  const missingCategories = ALL_PC_CATEGORIES.filter((cat) => !build[cat]);
  const selectedParts = ALL_PC_CATEGORIES.map((cat) => build[cat]).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );
  const selectedCount = selectedParts.length;
  const isComplete = missingCategories.length === 0;

  const cpu = build['Processor'];
  const gpu = build['Graphics Card'];
  const motherboard = build['Motherboard'];
  const psu = build['Power Supply'];
  const pcCase = build['Case'];
  const cooler = build['Cooler'];

  const warnings: string[] = [];
  const notes: string[] = [];

  if (cpu && motherboard) {
    if (cpu.socket && motherboard.socket && cpu.socket !== motherboard.socket) {
      warnings.push(
        `Socket mismatch: ${cpu.name} (${cpu.socket}) requires ${cpu.socket}, but ${motherboard.name} uses ${motherboard.socket}.`
      );
    } else {
      notes.push(`Processor & Motherboard socket verified (${cpu.socket}).`);
    }
  }

  if (motherboard && pcCase) {
    if (motherboard.formFactor === 'ATX' && pcCase.formFactor === 'mATX') {
      warnings.push(
        `Chassis clearance conflict: ${motherboard.name} (ATX) exceeds ${pcCase.name} (${pcCase.formFactor}) limits.`
      );
    } else {
      notes.push(`Case supports ${motherboard.formFactor} motherboard layout.`);
    }
  }

  if (cooler && pcCase) {
    if (
      cooler.radiatorMm &&
      pcCase.maxCoolerMm &&
      cooler.radiatorMm > pcCase.maxCoolerMm
    ) {
      warnings.push(
        `Cooler clearance conflict: ${cooler.name} (${cooler.radiatorMm}mm) exceeds ${pcCase.name}'s ${pcCase.maxCoolerMm}mm limit.`
      );
    } else {
      notes.push(`Cooler radiator (${cooler.radiatorMm}mm) clears case mount.`);
    }
  }

  const componentDraw = selectedParts
    .filter((p) => p.category !== 'Power Supply')
    .reduce((sum, part) => sum + part.wattage, 0);

  const estimatedWattage = selectedCount > 0 ? componentDraw + 45 : 0;
  const recommendedPsu = Math.ceil((estimatedWattage * 1.2) / 50) * 50;
  const psuWattage = psu?.wattage ?? 0;

  if (psu && estimatedWattage > 0) {
    if (psuWattage < estimatedWattage) {
      warnings.push(
        `Insufficient PSU capacity: Estimated load is ${estimatedWattage}W, exceeding ${psu.name} (${psuWattage}W).`
      );
    } else if (psuWattage < recommendedPsu) {
      warnings.push(
        `Tight power headroom: System draws ~${estimatedWattage}W; ${recommendedPsu}W+ recommended.`
      );
    } else {
      notes.push(`Power headroom verified (${psuWattage}W PSU for ~${estimatedWattage}W load).`);
    }
  }

  const totalPrice = selectedParts.reduce((sum, part) => sum + part.price, 0);

  return {
    isComplete,
    missingCategories,
    isCompatible: warnings.length === 0,
    warnings,
    notes,
    estimatedWattage,
    psuWattage,
    totalPrice,
    selectedCount,
  };
}

export function getRemainingSecondsUntil(
  endDateIso: string,
  nowMs: number = Date.now()
): number {
  const targetMs = Date.parse(endDateIso);
  if (Number.isNaN(targetMs)) return 0;
  return Math.max(0, Math.floor((targetMs - nowMs) / 1000));
}

export function formatCountdown(totalSecondsRemaining: number): {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(totalSecondsRemaining));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}
