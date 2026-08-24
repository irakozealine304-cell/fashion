import React, { useState } from 'react';
import {
  Package,
  User,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  Phone,
  Copy,
  ChevronRight,
  ShieldCheck,
  CreditCard,
  LogIn,
  AlertCircle,
  Heart,
  ShoppingBag,
  Trash2,
  Camera
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus } from '../types';
import { storage } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    orders,
    wishlist,
    removeFromWishlist,
    addToCart,
    formatPrice,
    usdToRwf,
    setActiveView,
    setActiveOrder,
    openAuthModal,
    updateUserProfile,
    storeSettings
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'addresses' | 'wishlist'>('orders');
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);

  // Form states for profile edit
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileAddress, setProfileAddress] = useState(currentUser?.addresses?.[0]?.address || '');
  const [profileDistrict, setProfileDistrict] = useState(currentUser?.addresses?.[0]?.district || '');
  const [profileSector, setProfileSector] = useState(currentUser?.addresses?.[0]?.sector || '');

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-400">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif-luxury font-medium text-neutral-900">
          Customer Portal Sign In
        </h2>
        <p className="text-xs text-neutral-500 mt-2 mb-6">
          Sign in or create an account to view your past orders, delivery tracking, saved addresses, and wishlist.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="w-full py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition-colors shadow-md flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In / Create Account</span>
        </button>
      </div>
    );
  }

  // User's orders
  const userOrders = orders.filter(
    (o) => o.customerEmail === currentUser.email || o.customerId === currentUser.id
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    let avatarUrl = currentUser.avatar;

    if (selectedPhoto) {
      const storageRef = ref(storage, `users/${currentUser.id}/avatar`);
      await uploadBytes(storageRef, selectedPhoto);
      avatarUrl = await getDownloadURL(storageRef);
    }

    await updateUserProfile({
      name: profileName,
      phone: profilePhone,
      avatar: avatarUrl,
      addresses: [
        {
          id: currentUser.addresses?.[0]?.id || 'addr-1',
          fullName: profileName,
          phone: profilePhone,
          email: currentUser.email,
          province: 'Kigali City',
          district: profileDistrict,
          sector: profileSector,
          address: profileAddress,
          isDefault: true
        }
      ]
    });
    setSelectedPhoto(null);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `${label} copied!`,
      showConfirmButton: false,
      timer: 1800
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">
            Client Portal
          </span>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-medium text-neutral-950 uppercase mt-0.5">
            WELCOME, {currentUser.name}
          </h1>
        </div>

        {/* TABS */}
        <div className="flex items-center space-x-1 sm:space-x-2 bg-neutral-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-white text-black shadow-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders ({userOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'wishlist'
                ? 'bg-white text-black shadow-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist ({wishlist.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'bg-white text-black shadow-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`px-4 py-2 text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'addresses'
                ? 'bg-white text-black shadow-sm'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Address</span>
          </button>
        </div>
      </div>

      {/* TAB 1: USER ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          {userOrders.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center">
              <Package className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-neutral-900">No Orders Yet</h3>
              <p className="text-xs text-neutral-500 mt-1 mb-6">
                Explore our luxury dress and ready-to-wear collections to place your first ticket.
              </p>
              <button
                onClick={() => setActiveView('shop')}
                className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider"
              >
                Browse Collections
              </button>
            </div>
          ) : (
            userOrders.map((order) => {
              const totalRwf = usdToRwf(order.total);
              const paidRwf = usdToRwf(order.amountPaid || 0);
              const remaining = order.remainingBalance ?? (order.total - (order.amountPaid || 0));

              return (
                <div
                  key={order.id}
                  className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Order Header */}
                  <div className="p-4 sm:p-6 bg-neutral-50 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                          Order Number
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-bold text-neutral-950">
                            {order.orderNumber}
                          </span>
                          <button
                            onClick={() => handleCopy(order.orderNumber, 'Order Number')}
                            className="text-neutral-400 hover:text-black"
                            title="Copy"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="border-l border-neutral-200 pl-4">
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                          Total Due
                        </span>
                        <span className="text-sm font-bold text-neutral-950">
                          {formatPrice(order.total)}
                        </span>
                      </div>

                      <div className="border-l border-neutral-200 pl-4">
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                          Amount Paid
                        </span>
                        <span className="text-sm font-bold text-emerald-700">
                          +${(order.amountPaid || 0).toFixed(2)}
                        </span>
                      </div>

                      {remaining > 0 && (
                        <div className="border-l border-neutral-200 pl-4">
                          <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                            Remaining Balance
                          </span>
                          <span className="text-sm font-bold text-amber-700">
                            ${remaining.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Payment Status & View Button */}
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                          order.paymentStatus === 'Fully Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.paymentStatus === 'Partially Paid'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>

                      <button
                        onClick={() => {
                          setActiveOrder(order);
                          setActiveView('order-confirmation');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-1.5 bg-black text-white text-xs font-bold uppercase rounded-lg hover:bg-neutral-800 transition-colors"
                      >
                        View Ticket
                      </button>
                    </div>
                  </div>

                  {/* Order Body */}
                  <div className="p-4 sm:p-6 space-y-4">
                    {/* Items */}
                    <div className="divide-y divide-neutral-100">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <img src={it.image} alt={it.name} className="w-10 h-12 object-cover rounded" />
                            <div>
                              <p className="font-semibold text-neutral-900">{it.name}</p>
                              <p className="text-neutral-500">Size: {it.size} • Qty: {it.quantity}</p>
                            </div>
                          </div>
                          <span className="font-bold text-neutral-900">{formatPrice(it.price * it.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Assigned Courier Card if active */}
                    {order.driverId && (
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-emerald-700" />
                          <div>
                            <p className="font-bold text-emerald-950">Assigned Driver: {order.driverName}</p>
                            <p className="text-[11px] text-emerald-800">Phone: {order.driverPhone}</p>
                          </div>
                        </div>
                        <a
                          href={`tel:${order.driverPhone}`}
                          className="px-3 py-1 bg-black text-white rounded text-[11px] font-bold"
                        >
                          Call Driver
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: PROFILE SETTINGS */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="mt-8 max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center border border-neutral-200 overflow-hidden">
              {selectedPhoto ? (
                <img src={URL.createObjectURL(selectedPhoto)} alt="Preview" className="w-full h-full object-cover" />
              ) : currentUser.avatar ? (
                <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-neutral-400" />
              )}
            </div>
            <div>
              <label className="cursor-pointer bg-neutral-100 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-neutral-700 hover:bg-neutral-200 flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Change Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedPhoto(e.target.files[0]);
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
            PERSONAL PROFILE INFORMATION
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-neutral-700 font-bold uppercase mb-1">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-bold uppercase mb-1">Email Address</label>
              <input
                type="email"
                value={currentUser.email}
                disabled
                className="w-full px-4 py-2.5 bg-neutral-100 border border-neutral-300 rounded-lg text-neutral-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-neutral-700 font-bold uppercase mb-1">Mobile Phone (MoMo)</label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+250 788 123 456"
                required
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: SAVED ADDRESS */}
      {activeTab === 'addresses' && (
        <form onSubmit={handleSaveProfile} className="mt-8 max-w-xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
            DEFAULT KIGALI DELIVERY ADDRESS
          </h2>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-700 font-bold uppercase mb-1">District</label>
                <input
                  type="text"
                  value={profileDistrict}
                  onChange={(e) => setProfileDistrict(e.target.value)}
                  placeholder="e.g. Gasabo"
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-bold uppercase mb-1">Sector</label>
                <input
                  type="text"
                  value={profileSector}
                  onChange={(e) => setProfileSector(e.target.value)}
                  placeholder="e.g. Kimihurura"
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-bold uppercase mb-1">Street / House Number</label>
              <input
                type="text"
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                placeholder="e.g. KG 674 St, Villa 14"
                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:outline-none focus:border-black focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800"
            >
              Update Address
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: SAVED WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
                Your Saved Seller Wishlist
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Garments saved to your profile are stored permanently across devices.
              </p>
            </div>
            <span className="text-xs font-bold bg-neutral-100 text-neutral-800 px-3 py-1 rounded-full">
              {wishlist.length} Items
            </span>
          </div>

          {wishlist.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-12 text-center">
              <Heart className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-neutral-900">Your Wishlist is Empty</h3>
              <p className="text-xs text-neutral-500 mt-1 mb-6">
                Save your favorite runway gowns, co-ords, and dresses while shopping.
              </p>
              <button
                onClick={() => setActiveView('shop')}
                className="px-6 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800 transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlist.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm flex flex-col group"
                >
                  <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => removeFromWishlist(prod.id)}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full text-neutral-700 hover:text-red-600 hover:bg-white shadow-sm transition-colors"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">
                        {prod.category}
                      </p>
                      <h4 className="text-xs font-bold text-neutral-900 line-clamp-1 mt-0.5">
                        {prod.name}
                      </h4>
                      <p className="text-xs font-bold text-neutral-900 mt-1">
                        {formatPrice(prod.price)}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        addToCart(prod, 'M', 1);
                        removeFromWishlist(prod.id);
                        Swal.fire({
                          toast: true,
                          position: 'top-end',
                          icon: 'success',
                          title: 'Moved to Shopping Bag',
                          timer: 1500,
                          showConfirmButton: false
                        });
                      }}
                      className="w-full py-2.5 bg-black text-white text-[11px] font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Bag</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
