import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { CartItem, Order, SavedAddress } from '../types/nexora';
import { calculateCartTotals, formatINR } from '../utils/storeLogic';
import { StudioImage } from './ProductVisual';

interface CartPageProps {
  items: CartItem[];
  defaultAddress?: SavedAddress;
  onUpdateQty: (id: string, variant: string, delta: number) => void;
  onRemoveItem: (id: string, variant: string) => void;
  onPlaceDemoOrder: (params: {
    customerName: string;
    shippingCity: string;
    couponApplied?: string;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
  }) => Order;
  onContinueShopping: () => void;
  onViewOrders: () => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  items,
  defaultAddress,
  onUpdateQty,
  onRemoveItem,
  onPlaceDemoOrder,
  onContinueShopping,
  onViewOrders,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  const [fullName, setFullName] = useState(defaultAddress?.fullName || '');
  const [phone, setPhone] = useState(defaultAddress?.phone || '');
  const [address, setAddress] = useState(
    defaultAddress
      ? `${defaultAddress.houseBuilding}, ${defaultAddress.street}`
      : ''
  );
  const [city, setCity] = useState(defaultAddress?.city || '');
  const [pincode, setPincode] = useState(defaultAddress?.postalCode || '');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = calculateCartTotals(items, activeCoupon);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCoupon(couponInput.trim().toUpperCase());
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      phone.trim().length < 10 ||
      !address.trim() ||
      !city.trim() ||
      pincode.trim().length < 6
    ) {
      setFormError(
        'Please complete all shipping fields (10-digit mobile and 6-digit postal code).'
      );
      return;
    }

    setFormError('');
    const order = onPlaceDemoOrder({
      customerName: fullName.trim(),
      shippingCity: city.trim(),
      couponApplied: totals.appliedCoupon || undefined,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
    });
    setConfirmedOrder(order);
    setShowCheckout(false);
  };

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-7xl mx-auto">

        {confirmedOrder ? (
          <div
            data-testid="order-confirmed-card"
            className="mt-12 max-w-2xl mx-auto rounded-3xl bg-white border border-zinc-200 p-10 text-center space-y-6 shadow-sm"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-violet-600">
                Demo Order Receipt
              </p>
              <h2 className="font-display text-3xl font-bold text-zinc-950 mt-2">
                Order #{confirmedOrder.id} Confirmed
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                {confirmedOrder.status} · {confirmedOrder.shippingCity}
              </p>
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-5 text-left space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Recipient</span>
                <span className="font-semibold text-zinc-950">
                  {confirmedOrder.customerName}
                </span>
              </div>
              {confirmedOrder.couponApplied && (
                <div className="flex justify-between text-emerald-700">
                  <span>Applied Promo</span>
                  <span className="font-mono font-semibold">
                    {confirmedOrder.couponApplied} (-{formatINR(confirmedOrder.discount)})
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm">
                <span className="font-bold text-zinc-950">Demo Total</span>
                <span className="font-mono font-bold text-violet-700 tabular-nums">
                  {formatINR(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onViewOrders();
                }}
                className="px-6 py-3 rounded-xl border border-zinc-300 hover:border-zinc-950 text-xs font-semibold text-zinc-900 cursor-pointer"
              >
                View in My Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onContinueShopping();
                }}
                className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div
            data-testid="cart-empty-state"
            className="mt-12 rounded-3xl bg-white border border-zinc-200 p-14 text-center max-w-2xl mx-auto"
          >
            <div className="w-14 h-14 rounded-full bg-violet-50 border border-violet-200 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-6 h-6 text-violet-600" />
            </div>
            <h2 className="font-display text-2xl font-bold text-zinc-950">
              Your Shopping Bag is empty
            </h2>
            <p className="mt-2 text-sm text-zinc-500 max-w-md mx-auto">
              Browse our curated flagship hardware or configure a custom 8-component workstation rig.
            </p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-950 hover:bg-violet-600 text-white text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              <span>Browse Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Bag Items or Checkout Form */}
            <div className="lg:col-span-8 space-y-4">
              {!showCheckout ? (
                items.map((item) => (
                  <article
                    key={`${item.id}-${item.variant}`}
                    className="rounded-2xl bg-white border border-zinc-200/90 p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <div className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-[#0E0E13] shrink-0">
                      {item.image ? (
                        <StudioImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-violet-400">
                          <Cpu className="w-7 h-7 mb-1" />
                          <span className="text-[10px] font-mono uppercase tracking-wider">
                            Custom PC
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-600">
                            {item.brand}
                          </p>
                          <h2 className="font-display text-lg font-bold text-zinc-950 truncate">
                            {item.name}
                          </h2>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {item.variant}
                          </p>
                          {item.buildSummary && item.buildSummary.length > 0 && (
                            <p className="text-[11px] text-zinc-500 mt-2 line-clamp-2">
                              {item.buildSummary.join(' · ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id, item.variant)}
                          aria-label={`Remove ${item.name}`}
                          className="text-zinc-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-100">
                        <div className="flex items-center gap-4">
                          <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() =>
                                onUpdateQty(item.id, item.variant, -1)
                              }
                              className="w-8 h-8 flex items-center justify-center text-zinc-600 hover:text-zinc-950 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-mono font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() =>
                                onUpdateQty(item.id, item.variant, 1)
                              }
                              className="w-8 h-8 flex items-center justify-center text-zinc-600 hover:text-zinc-950 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-xs font-mono text-zinc-400 tabular-nums">
                            {formatINR(item.price)} each
                          </span>
                        </div>

                        <span className="font-mono text-base font-bold text-zinc-950 tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <form
                  id="bag-demo-checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="rounded-2xl bg-white border border-zinc-200 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                    <div>
                      <h2 className="font-display text-xl font-bold text-zinc-950">
                        Demo Shipping &amp; Dispatch Details
                      </h2>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Demonstration flow — no live payment charge occurs.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCheckout(false)}
                      className="text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                    >
                      Edit Items
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bag-name"
                        className="block text-xs font-semibold text-zinc-600 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="bag-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bag-phone"
                        className="block text-xs font-semibold text-zinc-600 mb-1.5"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="bag-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="bag-address"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      House / Street Address
                    </label>
                    <input
                      id="bag-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="14B Studio Residency, 100 Feet Road"
                      className="w-full h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bag-city"
                        className="block text-xs font-semibold text-zinc-600 mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="bag-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="w-full h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bag-pin"
                        className="block text-xs font-semibold text-zinc-600 mb-1.5"
                      >
                        Postal Code
                      </label>
                      <input
                        id="bag-pin"
                        type="text"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560038"
                        className="w-full h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs font-medium text-red-600">{formError}</p>
                  )}
                </form>
              )}
            </div>

            {/* Right Summary & Coupon Panel */}
            <aside className="lg:col-span-4 rounded-2xl bg-white border border-zinc-200/90 p-6 space-y-6 lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-bold text-zinc-950">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label
                  htmlFor="bag-coupon-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-zinc-500"
                >
                  Promo Code (NEXORA10 / NEXORA2K-DEMO)
                </label>
                <div className="flex gap-2">
                  <input
                    id="bag-coupon-input"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter code"
                    className="flex-1 h-10 px-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-mono uppercase text-zinc-950 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="submit"
                    className="px-4 h-10 rounded-xl bg-zinc-950 hover:bg-violet-600 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {totals.couponMessage && (
                  <p
                    className={`text-xs ${
                      totals.appliedCoupon ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {totals.couponMessage}
                  </p>
                )}
              </form>

              <div className="space-y-2.5 pt-4 border-t border-zinc-200 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount ({totals.appliedCoupon})</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Shipping</span>
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {totals.shipping === 0 ? 'FREE' : formatINR(totals.shipping)}
                  </span>
                </div>
                <div className="pt-3 border-t border-zinc-200 flex justify-between items-baseline text-base font-bold text-zinc-950">
                  <span>Total</span>
                  <span
                    data-testid="cart-total-amount"
                    className="font-mono text-xl font-extrabold text-violet-700 tabular-nums"
                  >
                    {formatINR(totals.total)}
                  </span>
                </div>
              </div>

              {!showCheckout ? (
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-wider uppercase text-white shadow-[0_12px_28px_rgba(139,92,246,0.35)] transition-colors cursor-pointer"
                >
                  Proceed to Demo Checkout
                </button>
              ) : (
                <button
                  type="submit"
                  form="bag-demo-checkout-form"
                  className="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-wider uppercase text-white shadow-[0_12px_28px_rgba(139,92,246,0.35)] transition-colors cursor-pointer"
                >
                  Place Demo Order
                </button>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
