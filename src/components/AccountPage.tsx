import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import {
  AccountSection,
  DemoUser,
  Order,
  SavedAddress,
} from '../types/nexora';
import { formatINR } from '../utils/storeLogic';
import { MarkedHeading } from './MarkedHeading';

interface AccountPageProps {
  demoUser: DemoUser;
  savedAddresses: SavedAddress[];
  orders: Order[];
  wishlistCount: number;
  initialSection?: AccountSection;
  onUpdateProfile: (next: Partial<DemoUser>) => void;
  onSaveAddress: (addr: SavedAddress) => void;
  onDeleteAddress: (id: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onOpenWishlist: () => void;
  onToggleSignIn: () => void;
}

const EMPTY_ADDRESS_FORM: Omit<SavedAddress, 'id'> = {
  fullName: '',
  phone: '',
  houseBuilding: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export const AccountPage: React.FC<AccountPageProps> = ({
  demoUser,
  savedAddresses,
  orders,
  wishlistCount,
  initialSection = 'personal',
  onUpdateProfile,
  onSaveAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onOpenWishlist,
  onToggleSignIn,
}) => {
  const [section, setSection] = useState<AccountSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // Personal Information form state
  const [nameInput, setNameInput] = useState(demoUser.name);
  const [emailInput, setEmailInput] = useState(demoUser.email);
  const [phoneInput, setPhoneInput] = useState(demoUser.phone);
  const [profileSaved, setProfileSaved] = useState(false);

  // Saved Address form state
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressDraft, setAddressDraft] = useState<Omit<SavedAddress, 'id'>>(
    EMPTY_ADDRESS_FORM
  );
  const [addressError, setAddressError] = useState('');

  // Security & Password form state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) return;
    onUpdateProfile({
      name: nameInput.trim(),
      email: emailInput.trim(),
      phone: phoneInput.trim(),
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2200);
  };

  const openNewAddressForm = () => {
    setEditingAddressId(null);
    setAddressDraft({
      ...EMPTY_ADDRESS_FORM,
      isDefault: savedAddresses.length === 0,
    });
    setAddressError('');
    setAddressFormOpen(true);
  };

  const openEditAddressForm = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setAddressDraft({
      fullName: addr.fullName,
      phone: addr.phone,
      houseBuilding: addr.houseBuilding,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: addr.isDefault,
    });
    setAddressError('');
    setAddressFormOpen(true);
  };

  const handleSaveAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !addressDraft.fullName.trim() ||
      addressDraft.phone.trim().length < 10 ||
      !addressDraft.houseBuilding.trim() ||
      !addressDraft.street.trim() ||
      !addressDraft.city.trim() ||
      !addressDraft.state.trim() ||
      addressDraft.postalCode.trim().length < 5 ||
      !addressDraft.country.trim()
    ) {
      setAddressError('Please fill in all 8 required address fields.');
      return;
    }

    onSaveAddress({
      id: editingAddressId || `addr-${Date.now()}`,
      ...addressDraft,
      fullName: addressDraft.fullName.trim(),
      phone: addressDraft.phone.trim(),
      houseBuilding: addressDraft.houseBuilding.trim(),
      street: addressDraft.street.trim(),
      city: addressDraft.city.trim(),
      state: addressDraft.state.trim(),
      postalCode: addressDraft.postalCode.trim(),
      country: addressDraft.country.trim(),
    });
    setAddressFormOpen(false);
    setEditingAddressId(null);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw.trim()) {
      setPwFeedback({
        type: 'error',
        text: 'Please enter your current password.',
      });
      return;
    }
    if (newPw.length < 8) {
      setPwFeedback({
        type: 'error',
        text: 'New password must be at least 8 characters long.',
      });
      return;
    }
    if (newPw !== confirmPw) {
      setPwFeedback({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwFeedback({
      type: 'success',
      text: 'Demo password validation succeeded. No backend credentials were modified.',
    });
  };

  return (
    <main className="min-h-screen bg-[#F7F7F9] text-zinc-950 pt-28 pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="pb-8 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-violet-600 mb-2">
              Member Preferences
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950">
              <MarkedHeading
                text="My **Account**"
                italicClassName="font-editorial-italic font-normal text-violet-600"
              />
            </h1>
          </div>
          <div className="text-xs text-zinc-500">
            Session:{' '}
            <span className="font-semibold text-zinc-900">
              {demoUser.isSignedIn ? `${demoUser.name} (Demo)` : 'Guest Session'}
            </span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigation Panel */}
          <aside
            aria-label="Account navigation"
            className="lg:col-span-3 rounded-2xl bg-white border border-zinc-200/90 p-3 space-y-1"
          >
            {[
              {
                id: 'personal' as const,
                label: 'Personal Information',
                icon: <User className="w-4 h-4" />,
              },
              {
                id: 'addresses' as const,
                label: 'Saved Address',
                icon: <MapPin className="w-4 h-4" />,
              },
              {
                id: 'security' as const,
                label: 'Security & Password',
                icon: <ShieldCheck className="w-4 h-4" />,
              },
              {
                id: 'orders' as const,
                label: `My Orders (${orders.length})`,
                icon: <Package className="w-4 h-4" />,
              },
            ].map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-600 text-white shadow-[0_8px_20px_rgba(139,92,246,0.32)]'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenWishlist}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <Heart className="w-4 h-4" />
                <span>My Wishlist</span>
              </span>
              <span className="text-xs font-mono text-violet-600 tabular-nums">
                {wishlistCount}
              </span>
            </button>

            <div className="pt-2 mt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={onToggleSignIn}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{demoUser.isSignedIn ? 'Sign Out' : 'Sign In (Demo)'}</span>
              </button>
            </div>
          </aside>

          {/* Right Active Section Content */}
          <div className="lg:col-span-9 space-y-6">
            {/* 1. Personal Information */}
            {section === 'personal' && (
              <section className="rounded-2xl bg-white border border-zinc-200/90 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 pb-6 border-b border-zinc-200">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-zinc-950">
                      Personal Information
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">
                      Manage your demonstration profile details saved locally in this browser.
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                    {nameInput.charAt(0) || 'N'}
                  </div>
                </div>

                <form onSubmit={handleProfileSave} className="mt-6 space-y-5 max-w-xl">
                  <div>
                    <label
                      htmlFor="account-name"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="account-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="account-email"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="account-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="account-phone"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="account-phone"
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center gap-4">
                    <button
                      type="submit"
                      data-testid="save-profile-btn"
                      className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-[0.16em] uppercase text-white transition-colors cursor-pointer"
                    >
                      SAVE CHANGES
                    </button>
                    {profileSaved && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                        <Check className="w-4 h-4" />
                        Profile updated
                      </span>
                    )}
                  </div>
                </form>
              </section>
            )}

            {/* 2. Saved Address */}
            {section === 'addresses' && (
              <section className="rounded-2xl bg-white border border-zinc-200/90 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-zinc-950">
                      Saved Address
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">
                      Add, edit, remove, or choose a default shipping destination.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="add-address-btn"
                    onClick={openNewAddressForm}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Address</span>
                  </button>
                </div>

                {addressFormOpen && (
                  <form
                    onSubmit={handleSaveAddressSubmit}
                    className="rounded-2xl bg-zinc-50 border border-zinc-200 p-5 sm:p-6 space-y-4"
                  >
                    <h3 className="font-display text-base font-bold text-zinc-950">
                      {editingAddressId ? 'Edit Address' : 'New Shipping Address'}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={addressDraft.fullName}
                          onChange={(e) =>
                            setAddressDraft((d) => ({
                              ...d,
                              fullName: e.target.value,
                            }))
                          }
                          placeholder="Aarav Mehta"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={addressDraft.phone}
                          onChange={(e) =>
                            setAddressDraft((d) => ({ ...d, phone: e.target.value }))
                          }
                          placeholder="9876543210"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          House / Building
                        </label>
                        <input
                          type="text"
                          value={addressDraft.houseBuilding}
                          onChange={(e) =>
                            setAddressDraft((d) => ({
                              ...d,
                              houseBuilding: e.target.value,
                            }))
                          }
                          placeholder="14B Studio Residency"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          Street / Area
                        </label>
                        <input
                          type="text"
                          value={addressDraft.street}
                          onChange={(e) =>
                            setAddressDraft((d) => ({
                              ...d,
                              street: e.target.value,
                            }))
                          }
                          placeholder="100 Feet Road, Indiranagar"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={addressDraft.city}
                          onChange={(e) =>
                            setAddressDraft((d) => ({ ...d, city: e.target.value }))
                          }
                          placeholder="Bengaluru"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          value={addressDraft.state}
                          onChange={(e) =>
                            setAddressDraft((d) => ({ ...d, state: e.target.value }))
                          }
                          placeholder="Karnataka"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={addressDraft.postalCode}
                          onChange={(e) =>
                            setAddressDraft((d) => ({
                              ...d,
                              postalCode: e.target.value,
                            }))
                          }
                          placeholder="560038"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">
                          Country
                        </label>
                        <input
                          type="text"
                          value={addressDraft.country}
                          onChange={(e) =>
                            setAddressDraft((d) => ({
                              ...d,
                              country: e.target.value,
                            }))
                          }
                          placeholder="India"
                          className="w-full h-10 px-3 rounded-xl bg-white border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addressDraft.isDefault}
                        onChange={(e) =>
                          setAddressDraft((d) => ({
                            ...d,
                            isDefault: e.target.checked,
                          }))
                        }
                        className="accent-violet-600"
                      />
                      <span>Set as default shipping address</span>
                    </label>

                    {addressError && (
                      <p className="text-xs text-red-600">{addressError}</p>
                    )}

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Save Address
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddressFormOpen(false)}
                        className="px-4 py-2.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {savedAddresses.length === 0 ? (
                  <p className="text-sm text-zinc-500 py-8 text-center">
                    No saved addresses yet. Add a destination above.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedAddresses.map((addr) => (
                      <article
                        key={addr.id}
                        className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                          addr.isDefault
                            ? 'border-violet-500 bg-violet-50/40'
                            : 'border-zinc-200 bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <h3 className="font-display text-base font-bold text-zinc-950">
                              {addr.fullName}
                            </h3>
                            {addr.isDefault && (
                              <span className="text-[11px] font-semibold text-violet-700">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-600 leading-relaxed">
                            {addr.houseBuilding}, {addr.street}
                            <br />
                            {addr.city}, {addr.state} {addr.postalCode}
                            <br />
                            {addr.country}
                          </p>
                          <p className="text-xs font-mono text-zinc-500 mt-2">
                            +91 {addr.phone}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditAddressForm(addr)}
                              className="inline-flex items-center gap-1 font-semibold text-zinc-700 hover:text-violet-600 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteAddress(addr.id)}
                              className="inline-flex items-center gap-1 font-semibold text-zinc-500 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={() => onSetDefaultAddress(addr.id)}
                              className="font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
                            >
                              Set as Default
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 3. Security & Password */}
            {section === 'security' && (
              <section className="rounded-2xl bg-white border border-zinc-200/90 p-6 sm:p-8">
                <div className="pb-5 border-b border-zinc-200">
                  <h2 className="font-display text-2xl font-bold text-zinc-950">
                    Security &amp; Password
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    Demonstration UI only — no live authentication server or persistent password storage is connected.
                  </p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5 max-w-lg">
                  <div>
                    <label
                      htmlFor="pw-current"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="pw-current"
                        type={showCurrentPw ? 'text' : 'password'}
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-zinc-50 border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                      />
                      <button
                        type="button"
                        aria-label="Toggle current password visibility"
                        onClick={() => setShowCurrentPw((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      >
                        {showCurrentPw ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pw-new"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      New Password (minimum 8 characters)
                    </label>
                    <div className="relative">
                      <input
                        id="pw-new"
                        type={showNewPw ? 'text' : 'password'}
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-zinc-50 border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                      />
                      <button
                        type="button"
                        aria-label="Toggle new password visibility"
                        onClick={() => setShowNewPw((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      >
                        {showNewPw ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pw-confirm"
                      className="block text-xs font-semibold text-zinc-600 mb-1.5"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        id="pw-confirm"
                        type={showConfirmPw ? 'text' : 'password'}
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-zinc-50 border border-zinc-200 text-sm focus:outline-none focus:border-violet-500"
                      />
                      <button
                        type="button"
                        aria-label="Toggle confirm password visibility"
                        onClick={() => setShowConfirmPw((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      >
                        {showConfirmPw ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {pwFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        pwFeedback.type === 'error'
                          ? 'text-red-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {pwFeedback.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold tracking-[0.14em] uppercase text-white transition-colors cursor-pointer"
                  >
                    Update Demo Password
                  </button>
                </form>
              </section>
            )}

            {/* 4. My Orders */}
            {section === 'orders' && (
              <section className="rounded-2xl bg-white border border-zinc-200/90 p-6 sm:p-8 space-y-5">
                <div className="pb-5 border-b border-zinc-200">
                  <h2 className="font-display text-2xl font-bold text-zinc-950">
                    My Orders
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    Demo receipts saved in this browser session.
                  </p>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <Package className="w-9 h-9 text-zinc-400 mx-auto" />
                    <p className="text-sm font-semibold text-zinc-900">
                      No orders placed yet
                    </p>
                    <p className="text-xs text-zinc-500">
                      Complete a demo checkout inside Shopping Bag to review order receipts here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <article
                        key={ord.id}
                        className="rounded-2xl border border-zinc-200 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-violet-600">
                            Order #{ord.id}
                          </span>
                          <span className="text-xs font-semibold text-emerald-600">
                            {ord.status}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-700">
                          {ord.items
                            .map((i) => `${i.quantity}× ${i.name}`)
                            .join(', ')}
                        </p>
                        <div className="flex items-center justify-between pt-3 border-t border-zinc-100 text-xs">
                          <span className="text-zinc-500">
                            {ord.customerName} · {ord.shippingCity}
                          </span>
                          <span className="font-mono font-bold text-zinc-950 tabular-nums">
                            {formatINR(ord.total)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
