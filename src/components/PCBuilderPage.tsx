import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Cpu,
  Heart,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { PC_COMPONENTS, PC_COMPONENT_CATEGORIES } from '../data/catalog';
import {
  PartialPCBuildSelection,
  PCBuildSelection,
  PCComponent,
  PCComponentCategory,
} from '../types/nexora';
import { evaluatePCBuild, formatINR } from '../utils/storeLogic';
import { MarkedHeading } from './MarkedHeading';
import { PC3DPreview } from './PC3DPreview';

interface PCBuilderPageProps {
  onAddBuildToCart: (build: PCBuildSelection, totalPrice: number) => void;
  onSaveBuildToWishlist: (build: PCBuildSelection, totalPrice: number) => void;
}

function getFullReferenceBuild(): PCBuildSelection {
  const byCategory = (cat: PCComponentCategory) =>
    PC_COMPONENTS.find((c) => c.category === cat)!;

  return {
    Processor: byCategory('Processor'),
    Motherboard: byCategory('Motherboard'),
    Memory: byCategory('Memory'),
    'Graphics Card': byCategory('Graphics Card'),
    Cooler: byCategory('Cooler'),
    'Power Supply': byCategory('Power Supply'),
    Case: byCategory('Case'),
    Storage: byCategory('Storage'),
  };
}

function getStudioFlagshipBuild(): PCBuildSelection {
  const pickById = (id: string, fallbackCat: PCComponentCategory) =>
    PC_COMPONENTS.find((c) => c.id === id) ||
    PC_COMPONENTS.find((c) => c.category === fallbackCat)!;

  return {
    Processor: pickById('cpu-ryzen-9-9950x', 'Processor'),
    Motherboard: pickById('mb-x870e-hero', 'Motherboard'),
    Memory: pickById('ram-dominator-64', 'Memory'),
    'Graphics Card': pickById('gpu-rtx-4090-rog', 'Graphics Card'),
    Cooler: pickById('cool-kraken-elite-360', 'Cooler'),
    'Power Supply': pickById('psu-hx1000i', 'Power Supply'),
    Case: pickById('case-fractal-north-xl', 'Case'),
    Storage: pickById('ssd-samsung-990-pro-4tb', 'Storage'),
  };
}

type AccordionPanel = 'options' | 'power' | 'parts' | 'price';

export const PCBuilderPage: React.FC<PCBuilderPageProps> = ({
  onAddBuildToCart,
  onSaveBuildToWishlist,
}) => {
  const [build, setBuild] = useState<PartialPCBuildSelection>(
    getFullReferenceBuild
  );
  const [openPanels, setOpenPanels] = useState<Record<AccordionPanel, boolean>>({
    options: false,
    power: true,
    parts: false,
    price: true,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const report = useMemo(() => evaluatePCBuild(build), [build]);

  const handleSelectComponent = (component: PCComponent) => {
    setBuild((prev) => ({
      ...prev,
      [component.category]: component,
    }));
  };

  const togglePanel = (panel: AccordionPanel) => {
    setOpenPanels((prev) => ({ ...prev, [panel]: !prev[panel] }));
  };

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with ONLY One Action Button in the Top-Right Corner */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600 mb-2">
              Custom Workstation Configurator
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950">
              <MarkedHeading
                text="Build Your **PC**"
                italicClassName="font-editorial-italic font-normal text-violet-600"
              />
            </h1>
          </div>

          <button
            type="button"
            data-testid="pc-reset-build-btn"
            onClick={() => setBuild(getFullReferenceBuild())}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-950 border border-zinc-300 hover:border-zinc-950 text-xs font-semibold text-zinc-900 hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Build</span>
          </button>
        </div>

        {/* Builder Split Layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: All 8 Categories Stacked One After Another */}
          <div
            data-testid="pc-stacked-categories"
            className="lg:col-span-7 space-y-6"
          >
            {PC_COMPONENT_CATEGORIES.map((category, idx) => {
              const options = PC_COMPONENTS.filter(
                (c) => c.category === category
              );
              const chosen = build[category];

              return (
                <section
                  key={category}
                  aria-label={`${category} options`}
                  className="rounded-2xl bg-white border border-zinc-200/90 p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-zinc-100">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-violet-600">
                        0{idx + 1}
                      </span>
                      <h2 className="font-display text-lg font-bold text-zinc-950">
                        {category}
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-zinc-500 truncate max-w-[220px]">
                      {chosen ? chosen.name : `${options.length} options`}
                    </span>
                  </div>

                  {/* Clean Component Cards: ONLY name, specs, price, stock + green top-right checkmark */}
                  <div className="grid grid-cols-1 gap-3">
                    {options.map((item) => {
                      const isPicked = chosen?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectComponent(item)}
                          className={`relative w-full text-left rounded-xl p-4 sm:p-5 border transition-all cursor-pointer ${
                            isPicked
                              ? 'bg-violet-50/75 border-violet-500 shadow-[0_8px_24px_rgba(139,92,246,0.12)]'
                              : 'bg-zinc-50/70 border-zinc-200 hover:border-zinc-400 hover:bg-white'
                          }`}
                        >
                          {/* Top-Right Green Checkmark Icon when Selected */}
                          {isPicked && (
                            <span
                              aria-label="Selected component"
                              data-testid={`selected-check-${item.id}`}
                              className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(16,185,129,0.45)]"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}

                          <div className="flex items-start gap-4 pr-8">
                            <div className="w-11 h-11 rounded-xl bg-white border border-zinc-200 flex items-center justify-center shrink-0">
                              <Cpu
                                className="w-5 h-5"
                                style={{ color: item.accentHex }}
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="font-display text-base font-bold text-zinc-950 truncate">
                                {item.name}
                              </h3>
                              <p className="text-xs text-zinc-600 mt-1">
                                {item.specs}
                              </p>
                              <div className="mt-3 flex items-center justify-between gap-4">
                                <span className="font-mono text-sm sm:text-base font-bold text-zinc-950 tabular-nums">
                                  {formatINR(item.price)}
                                </span>
                                <span className="text-xs font-mono font-medium text-emerald-600 tabular-nums">
                                  {item.stock} remaining
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* RIGHT: Sticky Interactive 3D PC Preview + 4 Light Expandable Panels */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <PC3DPreview build={build} />

            {/* Expandable Sections: Options, Power usage, Parts, Price */}
            <div className="rounded-2xl bg-white border border-zinc-200/90 divide-y divide-zinc-200 overflow-hidden shadow-xs">
              {/* 1. Options */}
              <div>
                <button
                  type="button"
                  aria-expanded={openPanels.options}
                  onClick={() => togglePanel('options')}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-zinc-950">
                    Options
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform ${
                      openPanels.options ? 'rotate-180 text-violet-600' : ''
                    }`}
                  />
                </button>
                {openPanels.options && (
                  <div className="px-5 pb-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBuild(getFullReferenceBuild())}
                      className="px-3 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-200 text-xs font-semibold text-violet-700 cursor-pointer"
                    >
                      Reference Creator Build
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuild(getStudioFlagshipBuild())}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-xs font-semibold text-zinc-800 cursor-pointer"
                    >
                      Flagship RTX 4090 Rig
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Power usage */}
              <div>
                <button
                  type="button"
                  aria-expanded={openPanels.power}
                  onClick={() => togglePanel('power')}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-zinc-950">
                      Power usage
                    </span>
                    <span className="font-mono text-xs font-semibold text-violet-600 tabular-nums">
                      {report.estimatedWattage}W / {report.psuWattage || '—'}W
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform ${
                      openPanels.power ? 'rotate-180 text-violet-600' : ''
                    }`}
                  />
                </button>
                {openPanels.power && (
                  <div className="px-5 pb-4 space-y-2 text-xs">
                    {report.warnings.map((w) => (
                      <div
                        key={w}
                        className="flex items-start gap-2 text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                        <span>{w}</span>
                      </div>
                    ))}
                    {report.notes.map((n) => (
                      <div
                        key={n}
                        className="flex items-center gap-2 text-emerald-700 font-medium"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                        <span>{n}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Parts */}
              <div>
                <button
                  type="button"
                  aria-expanded={openPanels.parts}
                  onClick={() => togglePanel('parts')}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-zinc-950">
                      Parts
                    </span>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {report.selectedCount} / 8 configured
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform ${
                      openPanels.parts ? 'rotate-180 text-violet-600' : ''
                    }`}
                  />
                </button>
                {openPanels.parts && (
                  <div className="px-5 pb-4 space-y-2 text-xs">
                    {PC_COMPONENT_CATEGORIES.map((cat) => {
                      const part = build[cat];
                      return (
                        <div
                          key={cat}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="text-zinc-500 shrink-0">{cat}</span>
                          <span className="text-zinc-900 font-medium truncate flex-1 text-right">
                            {part ? part.name : '—'}
                          </span>
                          <span className="font-mono text-zinc-600 tabular-nums shrink-0 w-20 text-right">
                            {part ? formatINR(part.price) : '—'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4. Price (Bold Purple Display) */}
              <div>
                <button
                  type="button"
                  aria-expanded={openPanels.price}
                  onClick={() => togglePanel('price')}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-zinc-950">
                    Price
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform ${
                      openPanels.price ? 'rotate-180 text-violet-600' : ''
                    }`}
                  />
                </button>
                {openPanels.price && (
                  <div className="px-5 pb-5 flex items-baseline justify-between">
                    <span className="text-xs text-zinc-500">
                      Estimated System Total
                    </span>
                    <span
                      data-testid="pc-total-price"
                      className="font-mono text-2xl sm:text-3xl font-extrabold text-violet-600 tabular-nums"
                    >
                      {formatINR(report.totalPrice)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!report.isComplete) return;
                  onSaveBuildToWishlist(
                    build as PCBuildSelection,
                    report.totalPrice
                  );
                  setSavedNotice(true);
                  window.setTimeout(() => setSavedNotice(false), 2000);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-white border border-zinc-300 hover:border-violet-500 text-xs font-semibold text-zinc-900 transition-colors cursor-pointer"
              >
                <Heart className="w-4 h-4 text-violet-600" />
                <span>{savedNotice ? 'Build Saved' : 'Save Build'}</span>
              </button>

              <button
                type="button"
                data-testid="add-pc-to-cart-btn"
                onClick={() => {
                  if (!report.isComplete) return;
                  onAddBuildToCart(
                    build as PCBuildSelection,
                    report.totalPrice
                  );
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-[0.14em] uppercase text-white shadow-[0_10px_24px_rgba(139,92,246,0.32)] transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ADD PC TO CART</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
