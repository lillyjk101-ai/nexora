import test from 'node:test';
import assert from 'node:assert/strict';
import { PC_COMPONENTS, PRODUCTS } from '../data/catalog';
import {
  calculateCartTotals,
  evaluatePCBuild,
  filterAndSortProducts,
  formatCountdown,
  formatINR,
  getRemainingSecondsUntil,
  parseMarkedText,
} from './storeLogic';
import { FilterState, PartialPCBuildSelection } from '../types/nexora';

const baseFilters: FilterState = {
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  minRating: 0,
  sortBy: 'featured',
  searchQuery: '',
};

test('formatINR and parseMarkedText handle currency and **italic** emphasis', () => {
  assert.equal(formatINR(144900), '₹1,44,900');
  assert.equal(formatINR(5000), '₹5,000');

  assert.deepEqual(parseMarkedText('Pocket-sized **flagship**'), [
    { text: 'Pocket-sized ', italic: false },
    { text: 'flagship', italic: true },
  ]);
  assert.deepEqual(parseMarkedText('Silicon that **thinks** faster'), [
    { text: 'Silicon that ', italic: false },
    { text: 'thinks', italic: true },
    { text: ' faster', italic: false },
  ]);
});

test('filterAndSortProducts supports multi-category, multi-brand, numeric price bounds, and rating', () => {
  const multiCat = filterAndSortProducts(PRODUCTS, {
    ...baseFilters,
    categories: ['laptops', 'tablets'],
  });
  assert.ok(multiCat.length >= 6);
  assert.ok(multiCat.every((p) => p.category === 'laptops' || p.category === 'tablets'));

  const multiBrandAndPrice = filterAndSortProducts(PRODUCTS, {
    ...baseFilters,
    brands: ['Sony', 'Bose'],
    minPrice: 25000,
    maxPrice: 35000,
    minRating: 4.0,
  });
  assert.ok(multiBrandAndPrice.length >= 2);
  assert.ok(
    multiBrandAndPrice.every(
      (p) =>
        (p.brand === 'Sony' || p.brand === 'Bose') &&
        p.price >= 25000 &&
        p.price <= 35000 &&
        p.rating >= 4.0
    )
  );
});

test('calculateCartTotals enforces minimums on NEXORA10 (5000) and NEXORA2K-DEMO (50000)', () => {
  const res10 = calculateCartTotals(
    [
      {
        id: 'p1',
        name: 'Item',
        brand: 'Sony',
        category: 'headphones',
        price: 30000,
        image: '',
        variant: 'Default',
        quantity: 1,
      },
    ],
    'nexora10'
  );
  assert.equal(res10.discount, 3000);
  assert.equal(res10.appliedCoupon, 'NEXORA10');
  assert.equal(res10.shipping, 0);

  const res2kValid = calculateCartTotals(
    [
      {
        id: 'p2',
        name: 'Workstation',
        brand: 'Apple',
        category: 'laptops',
        price: 120000,
        image: '',
        variant: 'Default',
        quantity: 1,
      },
    ],
    'NEXORA2K-DEMO'
  );
  assert.equal(res2kValid.discount, 2000);
  assert.equal(res2kValid.total, 118000);
  assert.equal(res2kValid.appliedCoupon, 'NEXORA2K-DEMO');

  const resBelowMin = calculateCartTotals(
    [
      {
        id: 'p3',
        name: 'Cable',
        brand: 'Anker',
        category: 'accessories',
        price: 2000,
        image: '',
        variant: 'Default',
        quantity: 1,
      },
    ],
    'NEXORA10'
  );
  assert.equal(resBelowMin.discount, 0);
  assert.equal(resBelowMin.appliedCoupon, null);
  assert.equal(resBelowMin.shipping, 299);
});

function getComponent(id: string) {
  const comp = PC_COMPONENTS.find((c) => c.id === id);
  if (!comp) throw new Error(`Missing component ${id}`);
  return comp;
}

test('evaluatePCBuild tracks missing categories and validates compatibility across 8 categories', () => {
  const partial: PartialPCBuildSelection = {
    Processor: getComponent('cpu-ryzen-9-9950x'),
    Motherboard: getComponent('mb-x870e-hero'),
  };
  const partialReport = evaluatePCBuild(partial);
  assert.equal(partialReport.isComplete, false);
  assert.equal(partialReport.selectedCount, 2);
  assert.equal(partialReport.missingCategories.length, 6);

  const completeBuild: PartialPCBuildSelection = {
    Processor: getComponent('cpu-ryzen-9-9950x'),
    Motherboard: getComponent('mb-x870e-hero'),
    Memory: getComponent('ram-dominator-64'),
    'Graphics Card': getComponent('gpu-rtx-5080-fe'),
    Cooler: getComponent('cool-kraken-elite-360'),
    'Power Supply': getComponent('psu-hx1000i'),
    Case: getComponent('case-lianli-o11-vision'),
    Storage: getComponent('ssd-samsung-990-pro-4tb'),
  };

  const validReport = evaluatePCBuild(completeBuild);
  assert.equal(validReport.isComplete, true);
  assert.equal(validReport.isCompatible, true);
  assert.equal(validReport.warnings.length, 0);
  assert.ok(validReport.totalPrice > 300000);

  const brokenBuild: PartialPCBuildSelection = {
    ...completeBuild,
    Motherboard: getComponent('mb-z890-carbon'),
    Case: getComponent('case-asus-ap201'),
    'Power Supply': getComponent('psu-sf750-650'),
  };
  const brokenReport = evaluatePCBuild(brokenBuild);
  assert.equal(brokenReport.isCompatible, false);
  assert.ok(brokenReport.warnings.length >= 3);
});

test('getRemainingSecondsUntil and formatCountdown compute campaign end delta cleanly', () => {
  const now = Date.parse('2026-12-04T00:00:00.000Z');
  const endIso = '2027-01-10T14:22:09.000Z';
  const secs = getRemainingSecondsUntil(endIso, now);
  const formatted = formatCountdown(secs);
  assert.deepEqual(formatted, {
    days: '37',
    hours: '14',
    minutes: '22',
    seconds: '09',
  });
});
