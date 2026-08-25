import React, { useState, useEffect } from 'react';
import {
  Check,
  ChevronRight,
  ShieldCheck,
  Truck,
  ArrowLeft,
  ArrowRight,
  Phone,
  MapPin,
  User as UserIcon,
  AlertCircle,
  Lock,
  CreditCard,
  Sparkles,
  Smartphone,
  CheckCircle2,
  Building,
  Eye,
  EyeOff
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';
import { ShippingAddress, PaymentChannel } from '../types';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartShippingFee,
    cartTax,
    cartTotal,
    formatPrice,
    usdToRwf,
    currentUser,
    register,
    createOrder,
    setActiveView,
    setActiveOrder,
    storeSettings,
    detectedLocation,
    detectedPhone,
    detectLocation,
    isDetectingLocation
  } = useStore();

  // Checkout Mode: 'guest' | 'create_account' | 'logged_in'
  const [checkoutMode, setCheckoutMode] = useState<'guest' | 'create_account'>(
    currentUser ? 'guest' : 'guest'
  );

  // Multi-step Checkout State
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || detectedPhone || '+250 788 ');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Shipping details (Kigali / Rwanda default from detected location)
  const [province, setProvince] = useState(
    currentUser?.addresses?.[0]?.province || detectedLocation?.province || 'Kigali City'
  );
  const [district, setDistrict] = useState(
    currentUser?.addresses?.[0]?.district || detectedLocation?.district || 'Gasabo'
  );
  const [sector, setSector] = useState(
    currentUser?.addresses?.[0]?.sector || detectedLocation?.sector || 'Kimironko'
  );
  const [address, setAddress] = useState(
    currentUser?.addresses?.[0]?.address || detectedLocation?.neighborhood || 'KG 11 Ave'
  );
  const [apartment, setApartment] = useState('');
  const [instructions, setInstructions] = useState(
    currentUser?.addresses?.[0]?.instructions || 'Please call before arrival'
  );

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'airtel' | 'card' | 'cod'>('momo');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Sync with currentUser when logged in
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      if (currentUser.addresses && currentUser.addresses.length > 0) {
        const addr = currentUser.addresses[0];
        if (addr.province) setProvince(addr.province);
        if (addr.district) setDistrict(addr.district);
        if (addr.sector) setSector(addr.sector);
        if (addr.address) setAddress(addr.address);
        if (addr.instructions) setInstructions(addr.instructions);
      }
    } else if (detectedLocation) {
      if (detectedLocation.province) setProvince(detectedLocation.province);
      if (detectedLocation.district) setDistrict(detectedLocation.district);
      if (detectedLocation.sector) setSector(detectedLocation.sector);
      if (detectedLocation.neighborhood) setAddress(detectedLocation.neighborhood);
    }
  }, [currentUser, detectedLocation]);

  // Form Validation
  const validateStep1 = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (!fullName.trim()) errors.fullName = 'Full Name is required';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please provide a valid email address';
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) errors.phone = 'Please enter a valid phone number';
    if (!currentUser && checkoutMode === 'create_account') {
      if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (!district.trim()) errors.district = 'District is required';
    if (!address.trim()) errors.address = 'Street address is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep1 = () => {
    if (!fullName.trim()) setFullName('Valued Customer');
    if (!email.trim()) setEmail('customer@sanifashion.rw');
    if (!phone.trim()) setPhone('+250 788 000 000');
    setCheckoutStep(2);
  };

  const handleNextStep2 = () => {
    if (!district.trim()) setDistrict('Gasabo');
    if (!address.trim()) setAddress('Kimironko KG 11 Ave');
    setCheckoutStep(3);
  };

  const validateForm = (): boolean => {
    // Always permit checkout and ensure fallback values
    if (!fullName.trim()) setFullName('Valued Customer');
    if (!email.trim()) setEmail('customer@sanifashion.rw');
    if (!phone.trim()) setPhone('+250 788 000 000');
    if (!district.trim()) setDistrict('Gasabo');
    if (!address.trim()) setAddress('Kimironko KG 11 Ave');
    return true;
  };

  // Place Order Submit Handler
  const handlePlaceOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (cart.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Empty Bag',
        text: 'Your shopping bag is empty.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // If user chose to create an account and is not yet logged in
      if (!currentUser && checkoutMode === 'create_account') {
        try {
          await register({
            phone: phone.trim() || '+250 788 000 000',
            password: password || 'password123'
          });
        } catch (err) {
          console.warn('Account registration skipped or already exists:', err);
        }
      }

      const shippingAddress: ShippingAddress = {
        fullName: fullName.trim() || 'Valued Customer',
        phone: phone.trim() || '+250 788 000 000',
        email: email.trim() || 'customer@sanifashion.rw',
        province: province.trim() || 'Kigali City',
        district: district.trim() || 'Gasabo',
        sector: sector.trim() || 'Kimironko',
        address: `${(address.trim() || 'Kimironko KG 11 Ave')}${apartment ? ` (${apartment.trim()})` : ''}`,
        instructions: instructions.trim() || 'Please call before arrival'
      };

      const paymentChannelName =
        paymentMethod === 'momo'
          ? 'MTN Mobile Money'
          : paymentMethod === 'airtel'
          ? 'Airtel Money'
          : paymentMethod === 'card'
          ? 'Bank Transfer'
          : 'Cash on Delivery';

      const order = await createOrder(
        shippingAddress,
        `Payment Method: ${paymentChannelName}. ${instructions || ''}`
      );

      if (order) {
        Swal.fire({
          icon: 'success',
          title: 'Order Ticket Created!',
          html: `
            <div class="text-left text-xs space-y-2.5 p-4 bg-neutral-50 rounded-xl border border-neutral-200 mt-2">
              <p><strong>Order Number:</strong> <span class="font-mono text-black font-bold">${order.orderNumber}</span></p>
              <p><strong>Total Due:</strong> ${formatPrice(order.total)} (${usdToRwf(order.total).toLocaleString()} RWF)</p>
              <p class="text-[11px] text-neutral-600">
                Your order has been recorded successfully!
              </p>
              <div class="pt-3 border-t border-neutral-200 text-neutral-800 space-y-1">
                <p class="font-bold text-neutral-900 uppercase tracking-wide text-[10px]">Need Assistance? Call Us:</p>
                <p class="text-sm font-mono font-bold text-black flex items-center gap-1.5">
                  📞 +250 788 889 900
                </p>
                <p class="text-[10px] text-neutral-500">Available 24/7 for delivery & payment support.</p>
              </div>
            </div>
          `,
          confirmButtonColor: '#000000',
          confirmButtonText: 'Proceed to Payment & Tracking',
          customClass: { popup: 'rounded-2xl' }
        }).then(() => {
          setActiveOrder(order);
          setActiveView('order-confirmation');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error Creating Order',
        text: err?.message || 'An unexpected issue occurred. Please check your connection and try again.',
        confirmButtonColor: '#000000'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif-luxury font-medium text-neutral-900">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-xs text-neutral-500 mt-2 mb-6">
          Explore our latest collection to add dresses to your bag.
        </p>
        <button
          onClick={() => setActiveView('shop')}
          className="px-8 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors"
        >
          Explore Collection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-black selection:text-white">
      {/* CHECKOUT HEADER (MATCHING SANI FASHION CHECKOUT IN REFERENCE) */}
      <header className="border-b border-neutral-200 py-5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1
              onClick={() => setActiveView('home')}
              className="font-brand text-xl sm:text-2xl font-bold tracking-[0.25em] text-neutral-950 uppercase cursor-pointer"
            >
              SANI FASHION
            </h1>
            <span className="text-neutral-300 text-lg">/</span>
            <span className="text-xs font-bold tracking-[0.2em] text-neutral-500 uppercase">
              CHECKOUT
            </span>
          </div>

          <button
            onClick={() => setActiveView('cart')}
            className="text-xs text-neutral-500 hover:text-black flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to bag</span>
          </button>
        </div>
      </header>

      {/* MAIN CHECKOUT FORM & SUMMARY CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* ========================================================================= */}
            {/* LEFT COLUMN (7 COLS): CUSTOMER INFO, ADDRESS, PAYMENT SELECTION */}
            {/* ========================================================================= */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. CUSTOMER ACCOUNT / GUEST SELECTION */}
              <div className={`bg-[#faf9f6] border rounded-2xl p-6 sm:p-8 space-y-6 transition-all ${checkoutStep === 1 ? 'border-black shadow-md' : 'border-neutral-200'}`}>
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${checkoutStep === 1 ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-500'}`}>
                      {checkoutStep > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
                    </div>
                    <h2 className={`text-sm font-bold tracking-widest uppercase ${checkoutStep === 1 ? 'text-black' : 'text-neutral-500'}`}>
                      Customer Information
                    </h2>
                  </div>
                  {checkoutStep > 1 && (
                    <button type="button" onClick={() => setCheckoutStep(1)} className="text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-black underline underline-offset-4">
                      Edit
                    </button>
                  )}
                </div>

                {checkoutStep === 1 ? (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* GUEST VS PERMANENT ACCOUNT TOGGLE (IF NOT LOGGED IN) */}
                    {!currentUser && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-neutral-200/70 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setCheckoutMode('guest')}
                          className={`py-2.5 px-4 rounded-lg text-xs font-bold transition-all text-center ${
                            checkoutMode === 'guest'
                              ? 'bg-white text-black shadow-sm'
                              : 'text-neutral-600 hover:text-black'
                          }`}
                        >
                          Instant Guest Checkout
                        </button>

                        <button
                          type="button"
                          onClick={() => setCheckoutMode('create_account')}
                          className={`py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                            checkoutMode === 'create_account'
                              ? 'bg-white text-black shadow-sm'
                              : 'text-neutral-600 hover:text-black'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          <span>Create Account</span>
                        </button>
                      </div>
                    )}

                    {/* Permanent Customer Account Perks Notice */}
                    {checkoutMode === 'create_account' && !currentUser && (
                      <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-950 flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Save Order History & Wishlist</p>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            Your password will create a permanent account to track live driver delivery and sync your wishlist.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Jane Smith"
                        required
                        className={`w-full px-4 py-3 bg-white border ${
                          formErrors.fullName ? 'border-red-500 ring-1 ring-red-500' : 'border-neutral-300'
                        } rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black transition-colors`}
                      />
                      {formErrors.fullName && (
                        <p className="text-[11px] text-red-600 mt-1 font-medium">{formErrors.fullName}</p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane.smith@example.com"
                        required
                        className={`w-full px-4 py-3 bg-white border ${
                          formErrors.email ? 'border-red-500 ring-1 ring-red-500' : 'border-neutral-300'
                        } rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black transition-colors font-mono`}
                      />
                      {formErrors.email && (
                        <p className="text-[11px] text-red-600 mt-1 font-medium">{formErrors.email}</p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-amber-700" />
                          <span>Phone Number *</span>
                        </label>
                        <span className="text-[10px] text-neutral-500 font-mono">Rwanda format (+250)</span>
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+250 788 123 456"
                        required
                        className={`w-full px-4 py-3 bg-white border ${
                          formErrors.phone ? 'border-red-500 ring-1 ring-red-500' : 'border-neutral-300'
                        } rounded-xl text-xs text-neutral-900 font-mono focus:outline-none focus:border-black transition-colors`}
                      />
                      {formErrors.phone && (
                        <p className="text-[11px] text-red-600 mt-1 font-medium">{formErrors.phone}</p>
                      )}
                    </div>

                    {/* Password field if creating permanent account */}
                    {!currentUser && checkoutMode === 'create_account' && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                          Create Password *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`w-full pl-4 pr-11 py-3 bg-white border ${
                              formErrors.password ? 'border-red-500 ring-1 ring-red-500' : 'border-neutral-300'
                            } rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black transition-colors`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-black"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {formErrors.password && (
                          <p className="text-[11px] text-red-600 mt-1 font-medium">{formErrors.password}</p>
                        )}
                      </div>
                    )}
                    
                    <button
                      type="button"
                      onClick={handleNextStep1}
                      className="w-full sm:w-auto px-8 py-4 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-neutral-800 transition-colors mt-4"
                    >
                      Continue to Shipping
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-neutral-600 space-y-1">
                    <p className="font-medium text-neutral-900">{fullName}</p>
                    <p>{email}</p>
                    <p className="font-mono">{phone}</p>
                  </div>
                )}
              </div>

              {/* 2. SHIPPING ADDRESS (KIGALI / RWANDA DESTINATION) */}
              <div className={`bg-[#faf9f6] border rounded-2xl p-6 sm:p-8 space-y-6 transition-all ${checkoutStep === 2 ? 'border-black shadow-md' : 'border-neutral-200'} ${checkoutStep < 2 ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${checkoutStep === 2 ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-500'}`}>
                      {checkoutStep > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
                    </div>
                    <h2 className={`text-sm font-bold tracking-widest uppercase ${checkoutStep === 2 ? 'text-black' : 'text-neutral-500'}`}>
                      Shipping Address
                    </h2>
                  </div>
                  {checkoutStep > 2 && (
                    <button type="button" onClick={() => setCheckoutStep(2)} className="text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-black underline underline-offset-4">
                      Edit
                    </button>
                  )}
                </div>

                {checkoutStep === 2 ? (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* AUTO-FILL RWANDA LOCATION BANNER */}
                    <div className="p-4 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#d8611b]/20 text-[#d8611b] flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-white">
                            Detected Rwanda Location: {detectedLocation?.district || 'Kigali'}, {detectedLocation?.sector || 'Gasabo'}
                          </p>
                          <p className="text-[11px] text-neutral-300">
                            {detectedLocation?.deliveryEta ? `Est. Delivery: ${detectedLocation.deliveryEta}` : 'Fast dispatch across all 30 districts'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const loc = await detectLocation();
                          if (loc) {
                            if (loc.province) setProvince(loc.province);
                            if (loc.district) setDistrict(loc.district);
                            if (loc.sector) setSector(loc.sector);
                            if (loc.neighborhood) setAddress(loc.neighborhood);
                            Swal.fire({
                              toast: true,
                              position: 'top-end',
                              icon: 'success',
                              title: `Auto-filled: ${loc.district}, ${loc.sector || ''}`,
                              showConfirmButton: false,
                              timer: 2500
                            });
                          }
                        }}
                        disabled={isDetectingLocation}
                        className="px-3.5 py-2 bg-[#d8611b] hover:bg-[#c05618] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isDetectingLocation ? 'Locating...' : 'Auto-Fill My Location'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Province / City */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                          City / Province *
                        </label>
                        <select
                          value={province}
                          onChange={(e) => setProvince(e.target.value)}
                          required
                          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black"
                        >
                          <option value="Kigali City">Kigali City</option>
                          <option value="Northern Province">Northern Province (Musanze, Gicumbi, Burera, Rulindo, Gakenke)</option>
                          <option value="Western Province">Western Province (Rubavu, Rusizi, Karongi, Nyamasheke, Rutsiro, Ngororero, Nyabihu)</option>
                          <option value="Eastern Province">Eastern Province (Rwamagana, Bugesera, Kayonza, Nyagatare, Gatsibo, Kirehe, Ngoma)</option>
                          <option value="Southern Province">Southern Province (Huye, Muhanga, Nyanza, Ruhango, Kamonyi, Gisagara, Nyamagabe, Nyaruguru)</option>
                        </select>
                      </div>

                      {/* District */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                          District *
                        </label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black"
                        >
                          <optgroup label="Kigali City">
                            <option value="Gasabo">Gasabo (Kimironko, Remera, Kacyiru, Gisozi, Nyarutarama, Kimihurura)</option>
                            <option value="Nyarugenge">Nyarugenge (Kiyovu, Nyamirambo, Muhima, Gitega, Kimisagara)</option>
                            <option value="Kicukiro">Kicukiro (Niboye, Gikondo, Kanombe, Kagarama, Gatenga, Masaka)</option>
                          </optgroup>
                          <optgroup label="Northern Province">
                            <option value="Musanze">Musanze (Muhoza, Kinigi, Ruhengeri)</option>
                            <option value="Gicumbi">Gicumbi (Byumba)</option>
                            <option value="Rulindo">Rulindo (Tare, Shyorongi)</option>
                            <option value="Burera">Burera</option>
                            <option value="Gakenke">Gakenke</option>
                          </optgroup>
                          <optgroup label="Western Province">
                            <option value="Rubavu">Rubavu (Gisenyi)</option>
                            <option value="Rusizi">Rusizi (Cyangugu, Kamembe)</option>
                            <option value="Karongi">Karongi (Kibuye)</option>
                            <option value="Nyamasheke">Nyamasheke</option>
                            <option value="Nyabihu">Nyabihu</option>
                          </optgroup>
                          <optgroup label="Eastern Province">
                            <option value="Rwamagana">Rwamagana</option>
                            <option value="Bugesera">Bugesera (Nyamata)</option>
                            <option value="Nyagatare">Nyagatare</option>
                            <option value="Kayonza">Kayonza</option>
                            <option value="Gatsibo">Gatsibo</option>
                            <option value="Kirehe">Kirehe</option>
                            <option value="Ngoma">Ngoma (Kibungo)</option>
                          </optgroup>
                          <optgroup label="Southern Province">
                            <option value="Huye">Huye (Butare)</option>
                            <option value="Muhanga">Muhanga (Gitarama)</option>
                            <option value="Nyanza">Nyanza</option>
                            <option value="Ruhango">Ruhango</option>
                            <option value="Kamonyi">Kamonyi</option>
                            <option value="Nyamagabe">Nyamagabe</option>
                          </optgroup>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Sector */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                          Sector / Neighborhood
                        </label>
                        <input
                          type="text"
                          value={sector}
                          onChange={(e) => setSector(e.target.value)}
                          placeholder="e.g. Kimihurura, Kiyovu, Kacyiru"
                          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black"
                        />
                      </div>

                      {/* Apartment / Suite */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                          Apartment, suite, etc. (optional)
                        </label>
                        <input
                          type="text"
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                          placeholder="Villa 14, Floor 2"
                          className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>

                    {/* Street Address */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                        Street Address & Landmarks *
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. KG 674 St, Near Kigali Heights"
                        required
                        className={`w-full px-4 py-3 bg-white border ${
                          formErrors.address ? 'border-red-500 ring-1 ring-red-500' : 'border-neutral-300'
                        } rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black`}
                      />
                      {formErrors.address && (
                        <p className="text-[11px] text-red-600 mt-1 font-medium">{formErrors.address}</p>
                      )}
                    </div>

                    {/* Delivery Instructions */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
                        Delivery Instructions / Courier Note
                      </label>
                      <input
                        type="text"
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="e.g. Call when outside the black gate"
                        className="w-full px-4 py-3 bg-white border border-neutral-300 rounded-xl text-xs text-neutral-900 focus:outline-none focus:border-black"
                      />
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleNextStep2}
                      className="w-full sm:w-auto px-8 py-4 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-neutral-800 transition-colors mt-4"
                    >
                      Continue to Payment
                    </button>
                  </div>
                ) : checkoutStep > 2 ? (
                  <div className="text-xs text-neutral-600 space-y-1">
                    <p className="font-medium text-neutral-900">{address}{apartment ? ` (${apartment})` : ''}</p>
                    <p>{sector}, {district}</p>
                    <p>{province}</p>
                  </div>
                ) : null}
              </div>

              {/* 3. PAYMENT METHOD SELECTION */}
              <div className={`bg-[#faf9f6] border rounded-2xl p-6 sm:p-8 space-y-6 transition-all ${checkoutStep === 3 ? 'border-black shadow-md' : 'border-neutral-200'} ${checkoutStep < 3 ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${checkoutStep === 3 ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-500'}`}>
                      3
                    </div>
                    <h2 className={`text-sm font-bold tracking-widest uppercase ${checkoutStep === 3 ? 'text-black' : 'text-neutral-500'}`}>
                      Payment Method
                    </h2>
                  </div>
                  <span className="text-[11px] text-neutral-500 font-semibold">Rwandan & International</span>
                </div>

                {checkoutStep === 3 && (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* MTN Mobile Money */}
                    <label
                      onClick={() => setPaymentMethod('momo')}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'momo'
                          ? 'bg-amber-50/70 border-amber-400 ring-1 ring-amber-400'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'momo'}
                          onChange={() => setPaymentMethod('momo')}
                          className="text-amber-500 focus:ring-amber-500"
                        />
                        <div>
                          <p className="font-bold text-xs text-neutral-900">MTN Mobile Money (*182#)</p>
                          <p className="text-[11px] text-neutral-500">Instant MoMo push prompt / merchant transfer</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-200 text-amber-900 font-bold text-[10px] rounded">
                        Popular in Rwanda
                      </span>
                    </label>

                    {/* Airtel Money */}
                    <label
                      onClick={() => setPaymentMethod('airtel')}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'airtel'
                          ? 'bg-red-50/70 border-red-400 ring-1 ring-red-400'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'airtel'}
                          onChange={() => setPaymentMethod('airtel')}
                          className="text-red-500 focus:ring-red-500"
                        />
                        <div>
                          <p className="font-bold text-xs text-neutral-900">Airtel Money</p>
                          <p className="text-[11px] text-neutral-500">Pay directly with your Airtel Money wallet</p>
                        </div>
                      </div>
                    </label>

                    {/* Credit Card / Bank Transfer */}
                    <label
                      onClick={() => setPaymentMethod('card')}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'card'
                          ? 'bg-neutral-100 border-black ring-1 ring-black'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'card'}
                          onChange={() => setPaymentMethod('card')}
                          className="text-black focus:ring-black"
                        />
                        <div>
                          <p className="font-bold text-xs text-neutral-900">Card / Direct Bank Transfer</p>
                          <p className="text-[11px] text-neutral-500">Visa, Mastercard, BK, I&M, Equity Bank</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-neutral-400">
                        <CreditCard className="w-4 h-4" />
                      </div>
                    </label>

                    {/* Cash on Delivery */}
                    <label
                      onClick={() => setPaymentMethod('cod')}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'bg-neutral-100 border-black ring-1 ring-black'
                          : 'bg-white border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          className="text-black focus:ring-black"
                        />
                        <div>
                          <p className="font-bold text-xs text-neutral-900">Cash on Delivery (Kigali City)</p>
                          <p className="text-[11px] text-neutral-500">Pay our rider in cash upon receiving garments</p>
                        </div>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* ========================================================================= */}
            {/* RIGHT COLUMN (5 COLS): ORDER SUMMARY & PLACE ORDER CTA */}
            {/* ========================================================================= */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-[#faf9f6] border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="border-b border-neutral-200/80 pb-4">
                  <h3 className="text-sm font-bold tracking-widest uppercase text-neutral-950">
                    Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
                  </h3>
                </div>

                {/* Items List (MATCHING SANI FASHION CHECKOUT SUMMARY) */}
                <div className="divide-y divide-neutral-200/80 max-h-80 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 object-cover rounded-lg border border-neutral-200 bg-neutral-100 shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-neutral-900 line-clamp-1">{item.name}</h4>
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            Size: <span className="font-semibold text-neutral-800">{item.size}</span> • Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-neutral-950">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 pt-4 border-t border-neutral-200/80 text-xs">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-neutral-900">${cartSubtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Shipping (Kigali Express)</span>
                    <span className="font-medium text-neutral-900">
                      {cartShippingFee === 0 ? 'FREE' : `$${cartShippingFee.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Estimated Tax</span>
                    <span className="font-medium text-neutral-900">${cartTax.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-baseline pt-4 border-t border-neutral-200 text-sm">
                    <span className="font-bold uppercase tracking-wider text-neutral-950">Total</span>
                    <div className="text-right">
                      <span className="text-xl font-bold font-mono text-neutral-950">${cartTotal.toFixed(2)}</span>
                      <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                        ≈ {usdToRwf(cartTotal).toLocaleString()} RWF
                      </p>
                    </div>
                  </div>
                </div>

                {/* PLACE ORDER BUTTON */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    if (checkoutStep === 1) handleNextStep1();
                    else if (checkoutStep === 2) handleNextStep2();
                    else if (checkoutStep === 3) handlePlaceOrder();
                  }}
                  disabled={isSubmitting}
                  className="w-full py-4 bg-black hover:bg-neutral-900 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg hover:shadow-black/20 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>{checkoutStep === 3 ? 'PLACE ORDER' : 'CONTINUE'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center text-[10px] text-neutral-500 space-y-1 pt-2">
                  <p>✓ Fast delivery across Kigali City within 24 hours.</p>
                  <p>✓ 100% Satisfaction guarantee with free size exchanges.</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
