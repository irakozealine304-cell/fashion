import React from 'react';
import { getSafeImageUrl } from '../lib/utils';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, UserCheck, Lock, RotateCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Swal from 'sweetalert2';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    cartCount,
    cartSubtotal,
    cartShippingFee,
    cartVatTax,
    cartTax,
    cartTotal,
    formatPrice,
    setActiveView,
    currentUser,
    openAuthModal,
    storeSettings,
    isRefreshing,
    refreshAllData
  } = useStore();

  const handleProceedToCheckout = () => {
    if (!currentUser) {
      openAuthModal('login', () => {
        setActiveView('checkout');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-serif-luxury font-medium text-neutral-900">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto mt-2 mb-8">
          Explore our latest dresses, footwear, and curated wardrobe essentials to begin.
        </p>
        <button
          onClick={() => setActiveView('shop')}
          className="px-8 py-3.5 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-colors"
        >
          EXPLORE CATALOG
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* TITLE & REFRESH */}
      <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
        <h1 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-neutral-950 uppercase">
          SHOPPING BAG ({cartCount})
        </h1>

        <button
          onClick={async () => {
            await refreshAllData();
            Swal.fire({
              icon: 'success',
              title: 'Cart Synced',
              text: 'Updated real-time inventory and pricing for cart items.',
              timer: 1200,
              showConfirmButton: false,
              customClass: { popup: 'rounded-2xl font-sans' }
            });
          }}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
          title="Refresh bag pricing and inventory"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#d8611b]' : 'text-neutral-600'}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* TWO-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-8">
        {/* LEFT: CART ITEMS LIST (8 COLS) */}
        <div className="lg:col-span-8 divide-y divide-neutral-200">
          {cart.map((item) => (
            <div
              key={item.id}
              className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              {/* Product Thumbnail & Details */}
              <div className="flex items-center gap-4 sm:gap-6 flex-1">
                <div className="w-20 sm:w-24 aspect-[3/4] bg-neutral-100 flex-shrink-0 overflow-hidden">
                  <img
                    src={getSafeImageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <h3 className="text-sm font-semibold text-neutral-950">
                    {item.name}
                  </h3>
                  <p className="text-xs font-bold text-neutral-900">
                    {formatPrice(item.price)}
                  </p>
                  <div className="text-neutral-500 pt-1 space-y-0.5">
                    <p>
                      Size: <span className="font-semibold text-neutral-800">{item.size}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Quantity Controls & Line Total */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0">
                {/* Quantity */}
                <div className="flex items-center border border-neutral-300">
                  <button
                    onClick={() => updateCartQuantity(item.id, -1)}
                    className="p-1.5 hover:bg-neutral-100 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3 h-3 text-neutral-700" />
                  </button>
                  <span className="px-3 text-xs font-bold text-neutral-900 min-w-[28px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(item.id, 1)}
                    className="p-1.5 hover:bg-neutral-100 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3 h-3 text-neutral-700" />
                  </button>
                </div>

                {/* Line Total */}
                <div className="text-right min-w-[80px]">
                  <span className="text-sm font-bold text-neutral-950">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-neutral-400 hover:text-black transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT: ORDER SUMMARY (4 COLS) */}
        <div className="lg:col-span-4">
          <div className="bg-neutral-50 p-6 sm:p-8 border border-neutral-200 sticky top-28 space-y-6">
            <h2 className="text-xs font-bold tracking-[0.2em] text-neutral-950 uppercase border-b border-neutral-200 pb-3">
              ORDER SUMMARY
            </h2>

            {/* Calculations */}
            <div className="space-y-3 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Products Base Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-neutral-600">
                <span>Value Added Tax (18% VAT)</span>
                <span className="font-medium text-emerald-700">
                  +{formatPrice(cartVatTax)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-neutral-900">
                  {cartShippingFee === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    formatPrice(cartShippingFee)
                  )}
                </span>
              </div>
            </div>

            {/* Total Row */}
            <div className="border-t border-neutral-200 pt-4 flex justify-between items-baseline">
              <span className="text-sm font-bold tracking-wider uppercase text-neutral-950">
                Total
              </span>
              <span className="text-2xl font-bold text-neutral-950">
                {formatPrice(cartTotal)}
              </span>
            </div>

            {/* Account Status notice if not logged in */}
            {!currentUser && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                <Lock className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold">Client Account Required</p>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Sign in or create an account to proceed to checkout and track your delivery.
                  </p>
                </div>
              </div>
            )}

            {/* CHECKOUT BUTTON */}
            <button
              onClick={handleProceedToCheckout}
              className="w-full py-4 bg-black text-white text-xs sm:text-sm font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all shadow-md flex items-center justify-center gap-2 group"
            >
              <span>{currentUser ? 'PROCEED TO CHECKOUT' : 'SIGN IN & CHECKOUT'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* CONTINUE SHOPPING */}
            <button
              onClick={() => {
                setActiveView('shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-center text-xs font-bold uppercase tracking-wider text-neutral-700 hover:text-black transition-colors underline"
            >
              CONTINUE SHOPPING
            </button>

            {/* Security Guarantee */}
            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-neutral-500">
              <ShieldCheck className="w-4 h-4 text-neutral-700" />
              <span>Official SANI Seller Order Processing</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
