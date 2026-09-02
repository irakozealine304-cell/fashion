import React, { useState } from 'react';
import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import {
  Package,
  User as UserIcon,
  LogIn,
  Camera,
  Copy,
  Truck,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Star,
  Clock,
  Sparkles,
  ExternalLink,
  Navigation,
  Check,
  RotateCw,
  MessageSquare,
  Send,
  CreditCard,
  ShoppingBag,
  Printer,
  X,
  Menu
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';
import {
  RWANDA_DISTRICTS,
  RwandaLocation,
  formatRwandanPhoneNumber
} from '../utils/rwandaLocations';
import { ShippingAddress } from '../types';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    orders,
    formatPrice,
    usdToRwf,
    setActiveView,
    setActiveOrder,
    openAuthModal,
    updateUserProfile,
    changeUserPassword,
    logout,
    detectedLocation,
    setDetectedLocation,
    detectedPhone,
    setDetectedPhone,
    detectLocation,
    isDetectingLocation,
    isRefreshing,
    refreshAllData,
    updateOrderStatus
  } = useStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'location' | 'orders' | 'addresses'>('profile');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [viewReceiptOrder, setViewReceiptOrder] = useState<any | null>(null);

  // Form states for profile edit
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || detectedPhone || '');
  const [profileBio, setProfileBio] = useState('');
  const [selectedAvatarType, setSelectedAvatarType] = useState<'sani' | 'custom'>(
    currentUser?.avatar?.includes('sani.JPG') || !currentUser?.avatar ? 'sani' : 'custom'
  );
  const [customAvatarUrl, setCustomAvatarUrl] = useState(currentUser?.avatar || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Form states for Password Change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Address Manager State
  const [newAddressProvince, setNewAddressProvince] = useState('Kigali City');
  const [newAddressDistrict, setNewAddressDistrict] = useState('Gasabo');
  const [newAddressSector, setNewAddressSector] = useState('Kimironko');
  const [newAddressStreet, setNewAddressStreet] = useState('');
  const [newAddressInstructions, setNewAddressInstructions] = useState('');
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-in fade-in duration-300">
        <div className="w-24 h-24 mx-auto mb-6 relative">
          <img
            src="/sani.JPG"
            alt="SANI Fashion"
            className="w-24 h-24 rounded-full object-cover border-2 border-neutral-900 shadow-xl"
          />
          <div className="absolute -bottom-1 -right-1 bg-black text-white p-1.5 rounded-full shadow-md">
            <Lock className="w-4 h-4 text-[#d8611b]" />
          </div>
        </div>

        <span className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#d8611b] block mb-1">
          Maison SANI VIP Portal
        </span>
        <h2 className="text-2xl font-serif-luxury font-bold text-neutral-950 uppercase">
          Client Account Sign In
        </h2>
        <p className="text-xs text-neutral-600 mt-2.5 mb-8 leading-relaxed">
          Access your personal profile, track active Rwanda deliveries in real-time, view order invoices in RWF, and manage your security credentials.
        </p>

        <button
          onClick={() => openAuthModal('login')}
          className="w-full py-4 bg-neutral-950 hover:bg-black text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2.5 group"
        >
          <LogIn className="w-4 h-4 text-[#d8611b] group-hover:scale-110 transition-transform" />
          <span>Sign In / Create Client Account</span>
        </button>

        <div className="mt-8 pt-6 border-t border-neutral-200 grid grid-cols-3 gap-2 text-center text-[10px] text-neutral-500">
          <div>
            <strong className="block text-neutral-800 font-bold text-xs">RWF</strong>
            Local Currency
          </div>
          <div>
            <strong className="block text-neutral-800 font-bold text-xs">Express</strong>
            Kigali Delivery
          </div>
          <div>
            <strong className="block text-neutral-800 font-bold text-xs">MoMo</strong>
            Verified Payment
          </div>
        </div>
      </div>
    );
  }

  // User's orders
  const userOrders = orders.filter(
    (o) => o.customerEmail === currentUser.email || o.customerId === currentUser.id
  );

  // Avatar image source: use default avatar or custom
  const avatarImageSrc = getSafeImageUrl(selectedAvatarType === 'sani' ? FB_MAN_AVATAR : (customAvatarUrl || FB_MAN_AVATAR));

  // Handle Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);

    const phoneCheck = formatRwandanPhoneNumber(profilePhone);
    const finalAvatar = selectedAvatarType === 'sani' ? '' : customAvatarUrl;

    const success = await updateUserProfile({
      name: profileName.trim(),
      phone: phoneCheck.formatted || profilePhone.trim(),
      avatar: finalAvatar
    });

    setIsSavingProfile(false);
    if (success) {
      setDetectedPhone(phoneCheck.formatted || profilePhone.trim());
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      Swal.fire({
        icon: 'warning',
        title: 'Password Too Short',
        text: 'New password must be at least 4 characters long.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Passwords Do Not Match',
        text: 'The new password and confirm password fields must match exactly.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsChangingPass(true);
    const res = await changeUserPassword(currentPassword, newPassword);
    setIsChangingPass(false);

    if (res.success) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  // Handle Logout Confirmation
  const handleLogoutClick = () => {
    Swal.fire({
      title: 'Sign Out Confirmation',
      text: 'Are you sure you want to sign out of your SANI Fashion account?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#000000',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Sign Out',
      cancelButtonText: 'Stay Signed In',
      customClass: { popup: 'rounded-2xl' }
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        setActiveView('home');
      }
    });
  };

  // Handle Add New Rwanda Address
  const handleAddNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressStreet.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Street Address Required',
        text: 'Please specify your street, building, or landmark details.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    const newAddr: ShippingAddress = {
      id: `addr-${Date.now()}`,
      fullName: currentUser.name,
      phone: currentUser.phone,
      email: currentUser.email,
      province: newAddressProvince,
      district: newAddressDistrict,
      sector: newAddressSector,
      address: newAddressStreet.trim(),
      instructions: newAddressInstructions.trim(),
      isDefault: (currentUser.addresses?.length || 0) === 0
    };

    const updatedAddresses = [...(currentUser.addresses || []), newAddr];
    await updateUserProfile({ addresses: updatedAddresses });
    setShowAddAddressModal(false);
    setNewAddressStreet('');
    setNewAddressInstructions('');

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Address in ${newAddr.district} added!`,
      showConfirmButton: false,
      timer: 2000
    });
  };

  // Handle Set Default Address
  const handleSetDefaultAddress = async (addressId: string) => {
    const updated = (currentUser.addresses || []).map((addr) => ({
      ...addr,
      isDefault: addr.id === addressId
    }));
    await updateUserProfile({ addresses: updated });
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Default delivery address updated',
      showConfirmButton: false,
      timer: 1800
    });
  };

  // Handle Delete Address
  const handleDeleteAddress = async (addressId: string) => {
    const updated = (currentUser.addresses || []).filter((a) => a.id !== addressId);
    await updateUserProfile({ addresses: updated });
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title: 'Address removed',
      showConfirmButton: false,
      timer: 1500
    });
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

  // Password strength calculator
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: 'None', color: 'bg-neutral-200' };
    if (pass.length < 5) return { score: 1, text: 'Weak', color: 'bg-rose-500' };
    if (pass.length < 8) return { score: 2, text: 'Medium', color: 'bg-amber-500' };
    return { score: 3, text: 'Strong & Secure', color: 'bg-emerald-500' };
  };

  const passStrength = getPasswordStrength(newPassword);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* 1. TOP HERO PROFILE CARD (FEATURING SANI.JPG) */}
      <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-neutral-800 relative overflow-hidden mb-8">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#d8611b]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          {/* SANI Brand Avatar & User Info */}
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* Signature Avatar Container with sani.JPG */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-[#d8611b] shadow-2xl bg-neutral-800 relative flex-shrink-0">
                <img
                  src={avatarImageSrc}
                  alt="SANI Fashion Client Portrait"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    if (target.src !== FB_MAN_AVATAR) {
                      target.src = FB_MAN_AVATAR;
                    }
                  }}
                />
              </div>
              <span className="absolute -bottom-2 -right-2 bg-[#d8611b] text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md shadow-md">
                VIP
              </span>
            </div>

            {/* Profile Info */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-[10px] font-extrabold tracking-[0.25em] text-[#d8611b] uppercase">
                  MAISON SANI RWANDA
                </span>
                <span className="bg-white/10 text-neutral-300 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">
                  {currentUser.role === 'admin' ? 'Executive Admin' : 'Verified Client'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif-luxury font-bold text-white uppercase tracking-tight">
                {currentUser.name}
              </h1>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-neutral-400 pt-1">
                <span className="flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-[#d8611b]" />
                  {currentUser.phone || detectedPhone || '+250 788 000 000'}
                </span>
                <span className="text-neutral-600">•</span>
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {detectedLocation?.district || 'Kigali'}, Rwanda
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics & Logout Button */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center min-w-[110px]">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                  Total Orders
                </span>
                <span className="text-xl font-bold font-mono text-white">
                  {userOrders.length}
                </span>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center min-w-[110px]">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                  Currency
                </span>
                <span className="text-lg font-bold font-mono text-[#d8611b]">
                  RWF (Frw)
                </span>
              </div>
            </div>

            {/* DIRECT LOGOUT BUTTON */}
            <button
              id="account-logout-btn"
              onClick={handleLogoutClick}
              className="w-full sm:w-auto px-5 py-3.5 bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
              title="Sign out of your account"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. RESPONSIVE MOBILE TOP BAR WITH HAMBURGER MENU */}
      <div className="block sm:hidden mb-6 bg-white rounded-2xl border border-neutral-200 shadow-sm p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-neutral-950 text-white rounded-xl">
              {activeTab === 'profile' && <UserIcon className="w-4 h-4" />}
              {activeTab === 'security' && <Lock className="w-4 h-4" />}
              {activeTab === 'location' && <MapPin className="w-4 h-4 text-[#d8611b]" />}
              {activeTab === 'orders' && <Package className="w-4 h-4" />}
              {activeTab === 'addresses' && <Navigation className="w-4 h-4" />}
            </span>
            <div>
              <span className="text-[10px] font-black uppercase text-[#d8611b] tracking-widest block">Dashboard Navigation</span>
              <span className="text-xs font-bold text-neutral-900 uppercase">
                {activeTab === 'profile' && 'Edit Profile'}
                {activeTab === 'security' && 'Password & Security'}
                {activeTab === 'location' && 'Live Location & MoMo'}
                {activeTab === 'orders' && `My Orders (${userOrders.length})`}
                {activeTab === 'addresses' && `Saved Addresses (${currentUser.addresses?.length || 0})`}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="p-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl transition-colors flex items-center justify-center gap-1.5 font-bold text-xs cursor-pointer"
            aria-label="Toggle customer menu"
          >
            {isMobileNavOpen ? <X className="w-5 h-5 text-neutral-950" /> : <Menu className="w-5 h-5 text-neutral-950" />}
          </button>
        </div>

        {/* MOBILE MENU DROPDOWN */}
        {isMobileNavOpen && (
          <div className="mt-4 pt-3 border-t border-neutral-100 space-y-2 animate-in fade-in duration-200">
            <button
              onClick={() => { setActiveTab('profile'); setIsMobileNavOpen(false); }}
              className={`w-full p-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'profile' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>

            <button
              onClick={() => { setActiveTab('security'); setIsMobileNavOpen(false); }}
              className={`w-full p-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'security' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Password & Security</span>
            </button>

            <button
              onClick={() => { setActiveTab('location'); setIsMobileNavOpen(false); }}
              className={`w-full p-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-3 transition-colors cursor-pointer ${
                activeTab === 'location' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#d8611b]" />
              <span>Live Location & MoMo</span>
            </button>

            <button
              onClick={() => { setActiveTab('orders'); setIsMobileNavOpen(false); }}
              className={`w-full p-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'orders' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4" />
                <span>My Orders</span>
              </div>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${activeTab === 'orders' ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-800'}`}>
                {userOrders.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('addresses'); setIsMobileNavOpen(false); }}
              className={`w-full p-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'addresses' ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <Navigation className="w-4 h-4" />
                <span>Saved Addresses</span>
              </div>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${activeTab === 'addresses' ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-800'}`}>
                {currentUser.addresses?.length || 0}
              </span>
            </button>

            <div className="pt-2 border-t border-neutral-100 flex gap-2">
              <button
                onClick={async () => {
                  setIsMobileNavOpen(false);
                  await refreshAllData();
                  Swal.fire({
                    icon: 'success',
                    title: 'Data Synced',
                    timer: 1200,
                    showConfirmButton: false,
                    customClass: { popup: 'rounded-2xl font-sans' }
                  });
                }}
                className="flex-1 p-3 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-2 text-neutral-800 cursor-pointer"
              >
                <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#d8611b]' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                onClick={() => { setIsMobileNavOpen(false); handleLogoutClick(); }}
                className="p-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. DESKTOP/LAPTOP EXECUTIVE TOP NAVIGATION BAR */}
      <div className="hidden sm:flex items-center justify-between gap-3 bg-neutral-950 text-white p-2.5 rounded-2xl shadow-xl border border-neutral-800 mb-8 sticky top-20 z-30 backdrop-blur-md bg-neutral-950/95">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 px-1">
          <button
            id="tab-profile"
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-3 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#d8611b] text-white shadow-lg ring-1 ring-white/20'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>

          <button
            id="tab-security"
            onClick={() => setActiveTab('security')}
            className={`px-5 py-3 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'security'
                ? 'bg-[#d8611b] text-white shadow-lg ring-1 ring-white/20'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Password & Security</span>
          </button>

          <button
            id="tab-location"
            onClick={() => setActiveTab('location')}
            className={`px-5 py-3 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'location'
                ? 'bg-[#d8611b] text-white shadow-lg ring-1 ring-white/20'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Live Location & MoMo</span>
          </button>

          <button
            id="tab-orders"
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#d8611b] text-white shadow-lg ring-1 ring-white/20'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black font-mono ${activeTab === 'orders' ? 'bg-white text-neutral-900' : 'bg-white/10 text-neutral-300'}`}>
              {userOrders.length}
            </span>
          </button>

          <button
            id="tab-addresses"
            onClick={() => setActiveTab('addresses')}
            className={`px-5 py-3 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'addresses'
                ? 'bg-[#d8611b] text-white shadow-lg ring-1 ring-white/20'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>Saved Addresses</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black font-mono ${activeTab === 'addresses' ? 'bg-white text-neutral-900' : 'bg-white/10 text-neutral-300'}`}>
              {currentUser.addresses?.length || 0}
            </span>
          </button>
        </div>

        <button
          id="btn-account-refresh"
          onClick={async () => {
            await refreshAllData();
            Swal.fire({
              icon: 'success',
              title: 'Account & Orders Synced',
              text: 'Updated order tracking, MoMo location, and profile records.',
              timer: 1200,
              showConfirmButton: false,
              customClass: { popup: 'rounded-2xl font-sans' }
            });
          }}
          disabled={isRefreshing}
          className="px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer flex-shrink-0"
          title="Refresh account and order data"
        >
          <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#d8611b]' : 'text-neutral-300'}`} />
          <span className="hidden lg:inline">Refresh Data</span>
        </button>
      </div>

      {/* 3. TAB 1: EDIT PROFILE & AVATAR (FEATURING SANI.JPG) */}
      {activeTab === 'profile' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Avatar Switcher / Signature Brand Portrait */}
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col items-center text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#d8611b] mb-2">
              PORTRAIT & AVATAR
            </span>
            <h3 className="text-base font-bold text-neutral-900 mb-4">
              Profile Brand Image
            </h3>

            <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 border-neutral-900 shadow-xl mb-4 relative bg-neutral-100">
              <img
                src={avatarImageSrc}
                alt="Selected Portrait"
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  if (target.src !== FB_MAN_AVATAR) {
                    target.src = FB_MAN_AVATAR;
                  }
                }}
              />
            </div>

            <p className="text-xs text-neutral-500 mb-6 max-w-xs">
              Featuring our signature <strong className="text-neutral-800">Classic Grand Avatar</strong> as your client identity emblem.
            </p>

            {/* Avatar Select Options */}
            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => setSelectedAvatarType('sani')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-all ${
                  selectedAvatarType === 'sani'
                    ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#d8611b]" />
                <span>Use Default Avatar</span>
              </button>

              <label
                className={`py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                  selectedAvatarType === 'custom'
                    ? 'bg-neutral-950 text-white border-neutral-950 shadow-sm'
                    : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Custom</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const url = URL.createObjectURL(e.target.files[0]);
                      setCustomAvatarUrl(url);
                      setSelectedAvatarType('custom');
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-6">
              <div>
                <h2 className="text-lg font-bold font-serif-luxury uppercase text-neutral-950">
                  Client Profile Information
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Update your contact details for orders, receipts, and Rwanda courier dispatches.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    placeholder="Your Full Name"
                    className="w-full px-4 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-800 uppercase mb-1.5 flex items-center justify-between">
                    <span>Rwanda Mobile Phone (MoMo) *</span>
                    <span className="text-[#d8611b] text-[10px]">MTN / Airtel</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      required
                      placeholder="+250 788 123 456"
                      className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs font-mono font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                  Fashion & Style Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="e.g., Preferred dress fit (Midi, Maxi, Corset), color palettes, height, or special delivery notes..."
                  className="w-full px-4 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs"
                />
              </div>

              <div className="pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-8 py-3.5 bg-neutral-950 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{isSavingProfile ? 'Saving Changes...' : 'Save Profile Details'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. TAB 2: PASSWORD CHANGE & SECURITY */}
      {activeTab === 'security' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
          {/* Security Overview & Protocol Card */}
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-[#d8611b]/20 rounded-2xl flex items-center justify-center text-[#d8611b] mb-4 border border-[#d8611b]/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#d8611b] block mb-1">
                SECURITY STANDARDS
              </span>
              <h3 className="text-xl font-bold font-serif-luxury uppercase mb-3 text-white">
                Account Encryption & Privacy
              </h3>
              <p className="text-xs text-neutral-300 leading-relaxed mb-6">
                Your Maison SANI client profile is protected by encrypted session management. We store your delivery preferences and transaction records under strict privacy protocols.
              </p>

              <div className="space-y-3 text-xs border-t border-neutral-800 pt-4">
                <div className="flex items-center gap-2.5 text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>256-Bit SSL Secured Connection</span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>MoMo Transaction Signature Verified</span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Single-Device Session Token Active</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-800/80 mt-6">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest block font-mono">
                CUSTOMER SUPPORT HOTLINE: +250 789 270 167
              </span>
            </div>
          </div>

          {/* Change Password Form Card */}
          <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-10 shadow-xs">
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-100 mb-6">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-700">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-serif-luxury uppercase text-neutral-950">
                  Change Password & Credentials
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Keep your Maison SANI customer account secure with a strong password.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-5 text-xs">
              {/* Current Password */}
              <div>
                <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password (or default if new)"
                    className="w-full pl-4 pr-11 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800"
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="Enter new strong password"
                    className="w-full pl-4 pr-11 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Live Password Strength Meter */}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-neutral-500">Password Strength:</span>
                      <span className="font-bold text-neutral-800">{passStrength.text}</span>
                    </div>
                    <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${passStrength.color} transition-all duration-300`}
                        style={{ width: `${(passStrength.score / 3) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Re-enter new password"
                    className="w-full pl-4 pr-11 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isChangingPass}
                  className="px-8 py-3.5 bg-neutral-950 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-[#d8611b]" />
                  <span>{isChangingPass ? 'Updating Password...' : 'Update Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. TAB 3: LIVE LOCATION & PHONE DETECTION */}
      {activeTab === 'location' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Detected Coordinates & District Card */}
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-[#d8611b] text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                  RWANDA GPS
                </span>
                <span className="text-neutral-400 text-xs">Active Session Detection</span>
              </div>
              <h3 className="text-xl font-bold font-serif-luxury uppercase mb-4">
                {detectedLocation?.district || 'Gasabo'}, {detectedLocation?.province || 'Kigali City'}
              </h3>
              <div className="space-y-3 text-xs text-neutral-300">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#d8611b] flex-shrink-0 mt-0.5" />
                  <span><strong>Full Address:</strong> {detectedLocation?.formattedAddress}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span><strong>Express ETA:</strong> {detectedLocation?.deliveryEta}</span>
                </p>
                <p className="flex items-center gap-2 font-mono">
                  <Phone className="w-4 h-4 text-[#d8611b] flex-shrink-0" />
                  <span><strong>MoMo Phone:</strong> {detectedPhone || currentUser.phone || 'Not provided'}</span>
                </p>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={async () => {
                  const loc = await detectLocation();
                  Swal.fire({
                    icon: 'success',
                    title: 'GPS Coordinates Localized',
                    text: `Position: ${loc.district}, ${loc.province} (ETA: ${loc.deliveryEta})`,
                    confirmButtonColor: '#000000'
                  });
                }}
                disabled={isDetectingLocation}
                className="w-full py-3.5 bg-[#d8611b] hover:bg-[#c05517] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <Navigation className={`w-4 h-4 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                <span>{isDetectingLocation ? 'Re-detecting GPS...' : 'Re-Detect GPS Location'}</span>
              </button>
            </div>
          </div>

          {/* Rwanda District & Phone Localization Setup */}
          <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold font-serif-luxury uppercase text-neutral-950 mb-1">
              Select Rwanda District & Customer Phone
            </h2>
            <p className="text-xs text-neutral-500 mb-6">
              When you visit SANI Fashion, we immediately identify your district and MoMo phone for rapid one-click checkout and express delivery courier dispatch.
            </p>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                    District
                  </label>
                  <select
                    value={detectedLocation?.district || 'Gasabo'}
                    onChange={(e) => {
                      const d = RWANDA_DISTRICTS.find((item) => item.district === e.target.value);
                      if (d) {
                        setDetectedLocation({
                          province: d.province,
                          district: d.district,
                          sector: d.sectors[0],
                          neighborhood: `${d.sectors[0]} Sector`,
                          formattedAddress: `${d.sectors[0]}, ${d.district}, ${d.province}, Rwanda`,
                          deliveryEta: d.deliveryEta,
                          deliveryFeeRwf: d.deliveryFeeRwf,
                          latitude: d.approxLat,
                          longitude: d.approxLng
                        });
                      }
                    }}
                    className="w-full px-3.5 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white font-medium"
                  >
                    {RWANDA_DISTRICTS.map((d) => (
                      <option key={d.district} value={d.district}>
                        {d.district} ({d.province}) - {d.deliveryFeeRwf.toLocaleString()} RWF
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-800 uppercase mb-1.5">
                    Customer MoMo Contact Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="tel"
                      value={detectedPhone}
                      onChange={(e) => setDetectedPhone(e.target.value)}
                      placeholder="+250 788 123 456"
                      className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-black focus:bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                <p className="text-emerald-950 text-xs leading-relaxed">
                  <strong>Rwanda Instant Courier:</strong> Your location is synchronized with Kigali central depot for 1-2 hour express motor delivery across Gasabo, Nyarugenge, and Kicukiro.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB 4: MY ORDERS & INVOICES IN RWF */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          {userOrders.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-12 text-center">
              <Package className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-neutral-900">No Orders Placed Yet</h3>
              <p className="text-xs text-neutral-500 mt-1 mb-6 max-w-sm mx-auto">
                Explore our ready-to-wear dress catalog and place your first ticket in Rwandan Francs (RWF).
              </p>
              <button
                onClick={() => setActiveView('shop')}
                className="px-6 py-3 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-black transition-all shadow-md"
              >
                Browse Collections
              </button>
            </div>
          ) : (
            userOrders.map((order) => {
              const totalRwf = usdToRwf(order.total);
              const paidRwf = usdToRwf(order.amountPaid || 0);
              const remaining = order.remainingBalance ?? (order.total - (order.amountPaid || 0));
              const remainingRwf = usdToRwf(remaining);

              return (
                <div
                  key={order.id}
                  className="bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  {/* Order Header */}
                  <div className="p-5 sm:p-6 bg-neutral-50/80 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-extrabold text-neutral-400 block tracking-wider">
                          Ticket #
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
                        <span className="text-[10px] uppercase font-extrabold text-neutral-400 block tracking-wider">
                          Total Due (RWF)
                        </span>
                        <span className="text-sm font-bold text-neutral-950 font-mono">
                          {totalRwf.toLocaleString()} RWF
                        </span>
                      </div>

                      <div className="border-l border-neutral-200 pl-4">
                        <span className="text-[10px] uppercase font-extrabold text-neutral-400 block tracking-wider">
                          Amount Paid
                        </span>
                        <span className="text-sm font-bold text-emerald-700 font-mono">
                          +{paidRwf.toLocaleString()} RWF
                        </span>
                      </div>

                      {remaining > 0 && (
                        <div className="border-l border-neutral-200 pl-4">
                          <span className="text-[10px] uppercase font-extrabold text-neutral-400 block tracking-wider">
                            Remaining Balance
                          </span>
                          <span className="text-sm font-bold text-amber-700 font-mono">
                            {remainingRwf.toLocaleString()} RWF
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Status & View Ticket Action */}
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                          order.paymentStatus === 'Fully Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.paymentStatus === 'Partially Paid'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>

                      <button
                        onClick={() => {
                          setViewReceiptOrder(order);
                          setActiveOrder(order);
                        }}
                        className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase rounded-xl hover:bg-black transition-colors shadow-xs"
                      >
                        View Receipt
                      </button>
                    </div>
                  </div>

                    {/* Order Items */}
                  <div className="p-5 sm:p-6 space-y-6">
                    <div className="divide-y divide-neutral-100">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <img src={getSafeImageUrl(it.image)} alt={it.name} className="w-12 h-14 object-cover rounded-lg" />
                            <div>
                              <p className="font-bold text-neutral-900">{it.name}</p>
                              <p className="text-neutral-500">Size: {it.size} • Qty: {it.quantity}</p>
                            </div>
                          </div>
                          <span className="font-bold text-neutral-900 font-mono">
                            {usdToRwf(it.price * it.quantity).toLocaleString()} RWF
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Trackable Pipeline Progress Stepper */}
                    {(() => {
                      const isPackaged = ['Ready for Delivery', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus);
                      const isDriverAccepted = ['Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus);
                      const isDriverAssigned = Boolean(order.driverId || order.driverName);
                      
                      const steps = [
                        { label: 'Placed', done: true, current: order.orderStatus === 'Pending Payment' },
                        { label: 'Payment Verified', done: ['Payment Verified', 'Processing', 'Ready for Delivery', 'Assigned to Driver', 'Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus) || order.paymentStatus === 'Fully Paid', current: order.orderStatus === 'Payment Verified' },
                        { label: 'Packaged & Sealed', done: isPackaged, current: order.orderStatus === 'Processing' || order.orderStatus === 'Ready for Delivery' },
                        { label: 'Courier Accepted', done: isDriverAccepted, current: isDriverAssigned && !isDriverAccepted },
                        { label: 'Out for Delivery', done: ['Delivered', 'Completed'].includes(order.orderStatus), current: order.orderStatus === 'Out for Delivery' },
                        { label: 'Delivered', done: ['Delivered', 'Completed'].includes(order.orderStatus), current: order.orderStatus === 'Delivered' }
                      ];

                      return (
                        <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d8611b]">
                              Trackable Pipeline • {order.orderStatus}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-500">Kigali Express Network</span>
                          </div>

                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {steps.map((st, i) => (
                              <div
                                key={i}
                                className={`p-2 rounded-xl border text-center transition-all ${
                                  st.done
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                    : st.current
                                    ? 'bg-amber-50 border-amber-300 text-amber-950 ring-1 ring-amber-200'
                                    : 'bg-white border-neutral-200 text-neutral-400 opacity-60'
                                }`}
                              >
                                <div className="flex items-center justify-center mb-1">
                                  {st.done ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : st.current ? (
                                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                                  ) : (
                                    <span className="w-2 h-2 rounded-full bg-neutral-300"></span>
                                  )}
                                </div>
                                <p className="text-[10px] font-bold leading-tight">{st.label}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Payment Callout to NIKUZE SANDRINE */}
                    {order.paymentStatus !== 'Fully Paid' && (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                            <Phone className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-amber-900 text-[11px] uppercase tracking-wider">
                              Awaiting Mobile Money Payment
                            </h4>
                            <p className="text-[11px] text-amber-800">
                              Please send your payment of <span className="font-mono font-bold text-black">{totalRwf.toLocaleString()} RWF</span> to initiate custom tailoring & courier dispatch.
                            </p>
                          </div>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-amber-100/50 space-y-1 text-xs text-neutral-700 font-medium">
                          <p><strong>Mobile Money Number:</strong> <span className="font-mono font-bold text-black select-all">+250 789 270 167</span></p>
                          <p><strong>Account Holder Name:</strong> <span className="font-bold text-neutral-900">NIKUZE SANDRINE</span></p>
                          <p className="text-[10px] text-neutral-500 italic mt-1">Provide your Order Ticket Number when sending the payment. Tap below to call or send receipt directly via WhatsApp.</p>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            href="tel:+250789270167"
                            className="px-3 py-1.5 bg-neutral-950 hover:bg-black text-white text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition-all shadow-xs"
                          >
                            <Phone className="w-3 h-3 text-emerald-400" />
                            <span>Call Sandrine</span>
                          </a>
                          <a
                            href={`https://wa.me/250789270167?text=${encodeURIComponent(`Hello NIKUZE SANDRINE, I am following up on SANI order ticket #${order.orderNumber}. I would like to pay/submit the receipt.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition-all shadow-xs"
                          >
                            <MessageSquare className="w-3 h-3 text-white" />
                            <span>WhatsApp Receipt</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Driver & Courier Card + Mark as Packaged Action Hub */}
                    {order.driverId ? (
                      <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-xs space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-neutral-950 text-white rounded-xl flex items-center justify-center">
                              <Truck className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-emerald-950 text-sm">Assigned Courier: {order.driverName}</p>
                                <span className="px-2 py-0.5 bg-emerald-200/80 text-emerald-900 rounded text-[9px] font-bold uppercase">
                                  {order.orderStatus}
                                </span>
                              </div>
                              <p className="text-[11px] text-emerald-800 font-mono">Contact: {order.driverPhone}</p>
                            </div>
                          </div>

                          {/* Action Hub */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Mark as Received Button */}
                            {order.orderStatus === 'Out for Delivery' && (
                              <button
                                onClick={async () => {
                                  if (updatingOrderId) return;
                                  setUpdatingOrderId(order.id);
                                  try {
                                    await updateOrderStatus(order.id, 'Completed', 'Customer confirmed receipt of the package.');
                                  } finally {
                                    setUpdatingOrderId(null);
                                  }
                                }}
                                disabled={updatingOrderId === order.id}
                                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{updatingOrderId === order.id ? 'Confirming...' : 'Mark as Received'}</span>
                              </button>
                            )}

                            {/* Direct Call */}
                            {order.driverPhone && (
                              <a
                                href={`tel:${order.driverPhone.replace(/[^0-9+]/g, '')}`}
                                className="px-3.5 py-2 bg-neutral-950 hover:bg-black text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Call</span>
                              </a>
                            )}

                            {/* Direct WhatsApp */}
                            {order.driverPhone && (
                              <a
                                href={`https://wa.me/${order.driverPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${order.driverName}, following up on SANI order #${order.orderNumber}.`)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3.5 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-white" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-2xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-neutral-600">
                          <Clock className="w-4 h-4 text-amber-600" />
                          <span>Awaiting administrative payment reconciliation for courier dispatch</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 7. TAB 5: SAVED RWANDA ADDRESSES */}
      {activeTab === 'addresses' && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold font-serif-luxury uppercase text-neutral-950">
                Delivery Locations in Rwanda
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Saved destinations for home, office, and boutique pickup.
              </p>
            </div>
            <button
              onClick={() => setShowAddAddressModal(true)}
              className="px-5 py-2.5 bg-neutral-950 hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(!currentUser.addresses || currentUser.addresses.length === 0) ? (
              <div className="col-span-2 bg-neutral-50 border border-neutral-200 rounded-3xl p-8 text-center">
                <MapPin className="w-10 h-10 text-neutral-400 mx-auto mb-2" />
                <p className="font-bold text-neutral-800 text-xs">No saved addresses yet</p>
                <p className="text-[11px] text-neutral-500 mt-1 mb-4">
                  Add your Kigali street, cell, or sector for swift 1-click checkout.
                </p>
                <button
                  onClick={() => setShowAddAddressModal(true)}
                  className="px-4 py-2 bg-black text-white text-xs font-bold uppercase rounded-lg"
                >
                  Add Address Now
                </button>
              </div>
            ) : (
              currentUser.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`p-6 rounded-3xl border transition-all ${
                    addr.isDefault
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-md'
                      : 'bg-white text-neutral-900 border-neutral-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      {addr.isDefault && (
                        <span className="bg-[#d8611b] text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider inline-block mb-1">
                          DEFAULT ADDRESS
                        </span>
                      )}
                      <h4 className="font-bold text-sm uppercase">
                        {addr.district}, {addr.province}
                      </h4>
                      <p className={`text-xs ${addr.isDefault ? 'text-neutral-300' : 'text-neutral-600'}`}>
                        {addr.sector} Sector • {addr.address}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!addr.isDefault && (
                        <button
                          onClick={() => handleSetDefaultAddress(addr.id || '')}
                          className="text-xs text-neutral-500 hover:text-black font-bold uppercase"
                          title="Set as default"
                        >
                          Make Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAddress(addr.id || '')}
                        className={`p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-500 transition-colors`}
                        title="Delete address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 text-[11px] space-y-1 font-mono">
                    <p>Recipient: {addr.fullName || currentUser.name}</p>
                    <p>Phone: {addr.phone || currentUser.phone}</p>
                    {addr.instructions && <p className="italic font-sans text-neutral-400">Note: {addr.instructions}</p>}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Address Modal */}
          {showAddAddressModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
              <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-neutral-100 animate-in zoom-in-95">
                <h3 className="text-lg font-bold font-serif-luxury uppercase text-neutral-950 mb-1">
                  Add Rwanda Delivery Address
                </h3>
                <p className="text-xs text-neutral-500 mb-6">
                  Provide your Rwanda province, district, sector, and street info.
                </p>

                <form onSubmit={handleAddNewAddress} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-neutral-800 uppercase mb-1">District *</label>
                      <input
                        type="text"
                        value={newAddressDistrict}
                        onChange={(e) => setNewAddressDistrict(e.target.value)}
                        placeholder="e.g. Gasabo, Nyarugenge, Musanze"
                        required
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-800 uppercase mb-1">Sector *</label>
                      <input
                        type="text"
                        value={newAddressSector}
                        onChange={(e) => setNewAddressSector(e.target.value)}
                        placeholder="e.g. Kimironko, Remera, Kacyiru"
                        required
                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-800 uppercase mb-1">Street / House / Landmark *</label>
                    <input
                      type="text"
                      value={newAddressStreet}
                      onChange={(e) => setNewAddressStreet(e.target.value)}
                      placeholder="e.g. KG 11 Ave, House # 24 or near Simba Supermarket"
                      required
                      className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-800 uppercase mb-1">Delivery Instructions</label>
                    <input
                      type="text"
                      value={newAddressInstructions}
                      onChange={(e) => setNewAddressInstructions(e.target.value)}
                      placeholder="e.g. Call when arriving at gate"
                      className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl"
                    />
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddAddressModal(false)}
                      className="px-4 py-2 border border-neutral-300 rounded-xl font-bold uppercase"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-black text-white rounded-xl font-bold uppercase shadow-md"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* OFFICIAL SANI FASHION BOUTIQUE COMPANY SALES RECEIPT MODAL OVERLAY */}
      {viewReceiptOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[92vh] overflow-y-auto my-auto border-2 border-stone-800">
            {/* Header controls */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/sani.JPG"
                  alt="Sani Boutique Logo"
                  className="w-12 h-12 rounded-full border-2 border-amber-400 object-cover shadow-sm flex-shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-black tracking-wider uppercase text-stone-900 font-serif">
                      SANI FASHION BOUTIQUE
                    </h2>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                      ✓ OFFICIAL SALES RECEIPT
                    </span>
                  </div>
                  <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">
                    BOUTIQUE TAX INVOICE & RECEIPT
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-black text-white text-xs font-bold uppercase rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setViewReceiptOrder(null)}
                  className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-full transition-colors cursor-pointer"
                  title="Close Receipt Modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Authentic Company Document Box */}
            <div className="bg-[#fafafa] border border-stone-300 rounded-xl p-5 font-mono text-[11px] sm:text-xs text-stone-900 leading-relaxed space-y-4">
              <div className="text-center border-b border-dashed border-stone-400 pb-3 space-y-1">
                <img
                  src="/sani.JPG"
                  alt="Sani Boutique"
                  className="w-16 h-16 rounded-full border-2 border-amber-400 object-cover shadow-md mx-auto mb-2"
                />
                <h2 className="font-black text-base tracking-wide uppercase text-stone-950 font-serif">SANI FASHION BOUTIQUE LTD</h2>
                <p className="text-[11px] text-stone-600 font-sans font-medium">Haute Couture & Luxury Fashion</p>
                <p className="text-[10px] text-stone-500">Kimironko Commercial Center, Gasabo, Kigali - Rwanda</p>
                <p className="text-[10px] text-stone-500">TEL: +250 789 270 167 (SANDRINE NIKUZE) | EMAIL: sales@sanifashion.rw</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] sm:text-[11px] border-b border-dashed border-stone-400 pb-3">
                <div>
                  <span className="text-stone-500">RECEIPT NO:</span> <b className="text-stone-900">INV-SANI-{viewReceiptOrder.orderNumber}</b>
                </div>
                <div>
                  <span className="text-stone-500">DATE & TIME:</span> <b>{viewReceiptOrder.createdAt}</b>
                </div>
                <div>
                  <span className="text-stone-500">LOCATION:</span> <b>Kigali Main Store</b>
                </div>
                <div>
                  <span className="text-stone-500">DOCUMENT TYPE:</span> <b className="text-emerald-700">OFFICIAL COMPANY SALES RECEIPT</b>
                </div>
              </div>

              <div className="border-b border-dashed border-stone-400 pb-3 space-y-1 text-[10px] sm:text-[11px]">
                <p className="font-bold uppercase text-stone-700">CLIENT / BUYER DETAILS:</p>
                <p>NAME: <b>{viewReceiptOrder.shippingAddress?.fullName || viewReceiptOrder.customerName || viewReceiptOrder.shippingAddress?.phone || viewReceiptOrder.customerPhone || 'Customer'}</b></p>
                <p>PHONE: <b>{viewReceiptOrder.shippingAddress?.phone || viewReceiptOrder.customerPhone || 'N/A'}</b></p>
                <p>DELIVERY LOCATION: <b>{viewReceiptOrder.shippingAddress?.district || 'Kigali City'}, {viewReceiptOrder.shippingAddress?.sector || 'Gasabo'}</b></p>
              </div>

              {/* ITEM TABLE */}
              <div className="overflow-x-auto border-b border-dashed border-stone-400 pb-3">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-stone-300 text-stone-500 text-[9px] uppercase">
                      <th className="py-1">ITEM</th>
                      <th className="py-1 text-center">QTY</th>
                      <th className="py-1 text-right">UNIT PRICE</th>
                      <th className="py-1 text-right">TAX RATE</th>
                      <th className="py-1 text-right">LINE TOTAL (RWF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {viewReceiptOrder.items?.map((it: any, idx: number) => {
                      const unitPriceRwf = Math.round((it.price || 0) * 1320);
                      const lineTotalRwf = unitPriceRwf * (it.quantity || 1);
                      return (
                        <tr key={idx}>
                          <td className="py-1.5 font-bold">{it.name} {it.selectedSize ? `(${it.selectedSize})` : ''}</td>
                          <td className="py-1.5 text-center">{it.quantity || 1}</td>
                          <td className="py-1.5 text-right">{unitPriceRwf.toLocaleString()} RWF</td>
                          <td className="py-1.5 text-right font-bold text-emerald-700">18% VAT</td>
                          <td className="py-1.5 text-right font-bold">{lineTotalRwf.toLocaleString()} RWF</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* TAX STATUTORY BREAKDOWN */}
              <div className="space-y-2 border-b border-dashed border-stone-400 pb-3">
                <p className="font-bold text-[10px] uppercase text-stone-700">
                  COMPANY TAX BREAKDOWN (18.00% VAT):
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-[10px]">
                    <thead>
                      <tr className="border-b border-stone-300 text-stone-500 text-[9px] uppercase">
                        <th className="text-left py-0.5">TAX TYPE</th>
                        <th className="py-0.5">RATE</th>
                        <th className="py-0.5">BASE AMOUNT (USD)</th>
                        <th className="py-0.5">TAX DUE (USD)</th>
                        <th className="py-0.5">TAX DUE (RWF)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      <tr>
                        <td className="text-left py-1 font-bold">Value Added Tax (VAT)</td>
                        <td className="py-1 font-mono">18.00%</td>
                        <td className="py-1 font-mono">${(viewReceiptOrder.subtotal || 0).toFixed(2)}</td>
                        <td className="py-1 font-mono">${((viewReceiptOrder.subtotal || 0) * 0.18).toFixed(2)}</td>
                        <td className="py-1 font-mono font-bold text-stone-900">{Math.round((viewReceiptOrder.subtotal || 0) * 0.18 * 1320).toLocaleString()} RWF</td>
                      </tr>
                      <tr className="font-bold bg-stone-100/80">
                        <td className="text-left py-1 text-emerald-800">TOTAL APPLICABLE TAX (VAT)</td>
                        <td className="py-1">18.00%</td>
                        <td className="py-1">${(viewReceiptOrder.subtotal || 0).toFixed(2)}</td>
                        <td className="py-1">${((viewReceiptOrder.subtotal || 0) * 0.18).toFixed(2)}</td>
                        <td className="py-1 text-emerald-800">{Math.round((viewReceiptOrder.subtotal || 0) * 0.18 * 1320).toLocaleString()} RWF</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* NET TOTALS SUMMARY */}
              <div className="space-y-1.5 text-xs border-b border-dashed border-stone-400 pb-3">
                <div className="flex justify-between text-stone-600">
                  <span>Bought Products Base Subtotal:</span>
                  <span className="font-mono font-bold text-stone-900">{Math.round((viewReceiptOrder.subtotal || 0) * 1320).toLocaleString()} RWF (${(viewReceiptOrder.subtotal || 0).toFixed(2)} USD)</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Total Statutory Taxes (18% VAT):</span>
                  <span className="font-mono font-bold text-emerald-700">+{Math.round((viewReceiptOrder.subtotal || 0) * 0.18 * 1320).toLocaleString()} RWF (+${((viewReceiptOrder.subtotal || 0) * 0.18).toFixed(2)} USD)</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Kigali Express Delivery Fee:</span>
                  <span className="font-mono font-bold text-stone-900">{Math.round((viewReceiptOrder.shippingFee || 0) * 1320).toLocaleString()} RWF (${(viewReceiptOrder.shippingFee || 0).toFixed(2)} USD)</span>
                </div>
              </div>

              {/* TOTALS & PAYMENT STATUS */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-100 p-4 rounded-xl font-bold">
                <div>
                  <p className="text-[10px] text-stone-500 uppercase">PAYMENT METHOD & STATUS</p>
                  <p className="text-xs text-stone-900">{viewReceiptOrder.paymentLogs?.[0]?.method || 'MTN Mobile Money / Card'}</p>
                  <p className="text-[10px] text-emerald-700 uppercase font-mono">✓ PAID IN FULL & RECONCILED</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-[10px] text-stone-500 uppercase">NET TOTAL AMOUNT PAID (INC. TAX & DELIVERY)</p>
                  <p className="text-xl text-stone-950 font-black font-mono">{Math.round((viewReceiptOrder.total || 0) * 1320).toLocaleString()} RWF</p>
                  <p className="text-[11px] text-stone-600 font-mono">(${(viewReceiptOrder.total || 0).toFixed(2)} USD)</p>
                </div>
              </div>

              {/* BARCODE & SCANIFIABLE QR CODE FOOTER */}
              <div className="pt-3 text-center space-y-3 border-t border-dashed border-stone-300 mt-4">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-1">
                  {/* BARCODE */}
                  <div className="flex flex-col items-center">
                    <div className="h-9 px-4 bg-stone-200 border-x-2 border-stone-800 flex items-center justify-center tracking-[4px] font-mono font-bold text-xs text-stone-900 shadow-2xs">
                      ||||| ||| |||| ||||| |||
                    </div>
                    <span className="text-[9px] font-mono text-stone-600 mt-1 font-bold">INV-SANI-{viewReceiptOrder.orderNumber}</span>
                  </div>

                  {/* SCANNABLE QR CODE TO WEBSITE */}
                  <div className="flex flex-col items-center">
                    <a
                      href={typeof window !== 'undefined' ? window.location.origin : 'https://sanifashion.rw'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col items-center gap-1.5 p-2 bg-white border-2 border-amber-400/80 rounded-2xl shadow-sm hover:border-amber-600 transition-all hover:shadow-md"
                      title="Scan or Click to visit Sani Fashion Boutique Website"
                    >
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : 'https://sanifashion.rw')}`}
                        alt="Scan QR Code to visit Sani Fashion Boutique website"
                        className="w-20 h-20 object-contain rounded-xl border border-stone-200"
                      />
                      <span className="text-[9px] font-mono font-extrabold text-stone-900 uppercase tracking-tight group-hover:text-amber-600 flex items-center gap-1">
                        <span>SCAN TO VISIT WEBSITE</span>
                        <ExternalLink className="w-3 h-3 text-amber-500" />
                      </span>
                    </a>
                  </div>
                </div>

                <p className="text-[10px] font-bold text-stone-800 uppercase pt-2 font-serif">
                  MURAKOZE CYANE! / THANK YOU FOR PURCHASING WITH SANI FASHION BOUTIQUE
                </p>
                <p className="text-[9px] text-stone-500">
                  OFFICIAL SALES RECEIPT GENERATED BY SANI FASHION BOUTIQUE
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                onClick={() => {
                  setActiveOrder(viewReceiptOrder);
                  setActiveView('order-confirmation');
                  setViewReceiptOrder(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-neutral-900 text-white text-xs font-bold uppercase rounded-xl hover:bg-black transition-colors cursor-pointer"
              >
                Open Live Order Confirmation Page
              </button>
              <button
                onClick={() => setViewReceiptOrder(null)}
                className="w-full sm:w-auto px-5 py-2.5 bg-stone-200 text-stone-800 text-xs font-bold uppercase rounded-xl hover:bg-stone-300 transition-colors cursor-pointer"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
