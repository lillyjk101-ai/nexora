export type CategoryId =
  | 'smartphones'
  | 'laptops'
  | 'headphones'
  | 'smartwatches'
  | 'tablets'
  | 'accessories';

export type PageView =
  | 'home'
  | 'shop'
  | 'new-in'
  | 'pc-builder'
  | 'offers'
  | 'wishlist'
  | 'cart'
  | 'account';

export type AccountSection =
  | 'personal'
  | 'addresses'
  | 'security'
  | 'orders';

export type DiscoveryTab = 'editors-picks' | 'trending' | 'just-landed';

export type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  tagline: string;
  heroHeadline: string; // Supports **word** markers for Bodoni Moda Italic
  heroSupporting: string;
  image: string;
  accentHex: string;
  deviceCount: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  isNewIn: boolean;
  releaseOrder: number; // higher = newer
  discoveryBuckets: DiscoveryTab[];
  image: string;
  usePhotoPrimary: boolean;
  finishColor: string;
  finishName: string;
  variants: string[];
  shortSpec: string;
  specs: Record<string, string>;
  description: string;
}

export interface FilterState {
  categories: CategoryId[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  minRating: number;
  sortBy: SortOption;
  searchQuery: string;
}

export type PCComponentCategory =
  | 'Processor'
  | 'Motherboard'
  | 'Memory'
  | 'Graphics Card'
  | 'Cooler'
  | 'Power Supply'
  | 'Case'
  | 'Storage';

export interface PCComponent {
  id: string;
  category: PCComponentCategory;
  name: string;
  brand: string;
  price: number;
  specs: string;
  stock: number;
  wattage: number; // power draw (positive) or capacity for PSU
  socket?: 'AM5' | 'LGA1851';
  ramType?: 'DDR5';
  formFactor?: 'ATX' | 'mATX';
  maxCoolerMm?: number;
  radiatorMm?: number;
  accentHex: string;
}

export type PCBuildSelection = Record<PCComponentCategory, PCComponent>;
export type PartialPCBuildSelection = Partial<PCBuildSelection>;

export interface CompatibilityReport {
  isComplete: boolean;
  missingCategories: PCComponentCategory[];
  isCompatible: boolean;
  warnings: string[];
  notes: string[];
  estimatedWattage: number;
  psuWattage: number;
  totalPrice: number;
  selectedCount: number;
}

export interface CartItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  isCustomBuild?: boolean;
  buildSummary?: string[];
}

export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponApplied?: string;
  customerName: string;
  shippingCity: string;
  status: 'Confirmed — Preparing Dispatch';
}

export interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  houseBuilding: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface DemoUser {
  isSignedIn: boolean;
  name: string;
  email: string;
  phone: string;
  tier: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  initials: string;
  role: string;
  rating: number;
  productPurchased: string;
  verifiedPurchase: boolean;
  comment: string;
  dateLabel: string;
}
