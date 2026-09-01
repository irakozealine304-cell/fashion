import React, { useState } from 'react';
import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ShieldCheck,
  Phone,
  Globe,
  Store,
  LogIn,
  LogOut,
  MapPin,
  Lock,
  RotateCw,
  Truck
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Swal from 'sweetalert2';

export const Header: React.FC = () => {
  const {
    cartCount,
    wishlist,
    currentUser,
    isAdminMode,
    setIsAdminMode,
    logout,
    openAuthModal,
    currency,
    setCurrency,
    activeView,
    setActiveView,
    setSelectedCategory,
    setSearchQuery,
    storeSettings,
    isWsConnected,
    isRefreshing,
    refreshAllData
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [tempSearch, setTempSearch] = useState('');

  // Exact Navigation Categories matching the mockup
  const navItems = [
    { label: 'NEW IN', category: 'New In' },
    { label: 'WEDDING', category: 'Wedding' },
    { label: 'PARTY', category: 'Party' },
    { label: 'CASUAL', category: 'Casual' },
    { label: 'OCCASION', category: 'Occasion' },
    { label: 'SUMMER', category: 'Summer' },
    
  ];

  const handleNavClick = (category: string) => {
    setSelectedCategory(category);
    setActiveView('shop');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempSearch.trim()) {
      setSearchQuery(tempSearch.trim());
      setActiveView('shop');
      setSearchBarOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#111111] text-xs py-2.5 px-4 border-b border-neutral-900">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 font-bold text-[11px] tracking-widest uppercase mx-auto sm:mx-0 sm:absolute sm:left-1/2 sm:-translate-x-1/2">
            <span className="text-[#d8611b]">NEW COLLECTION NOW AVAILABLE</span>
            <span className="text-white">• FREE DELIVERY IN KIGALI OVER 50,000 RWF</span>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-white text-[11px] font-medium ml-auto">
            <button onClick={() => setActiveView('account')} className="hover:text-[#d8611b] transition-colors">My Account</button>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION ROW */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile hamburger */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-800 hover:text-black focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* BRAND LOGO */}
          <div className="flex-shrink-0">
            <button
              onClick={() => {
                setSelectedCategory(null);
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left group flex items-center -ml-2"
            >
              <img 
                src="/sani.JPG" 
                alt="Sani Fashion Boutique" 
                className="h-12 sm:h-16 lg:h-20 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/sani.JPG';
                }}
              />
            </button>
          </div>

          {/* DESKTOP NAV LINKS */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.category)}
                className="text-[10px] font-bold tracking-[0.1em] transition-all py-1.5 border-b-2 border-transparent hover:border-black uppercase relative group text-neutral-800 hover:text-black"
              >
                <span>{item.label}</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
              </button>
            ))}
          </nav>

          {/* RIGHT ACTIONS: SEARCH BAR, WISHLIST, ACCOUNT, BAG */}
          <div className="flex items-center space-x-4 lg:space-x-6 text-neutral-800">
            
            {/* INLINE SEARCH BAR */}
            <div className="hidden md:flex relative items-center">
              <Search className="absolute left-3 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search dresses..."
                className="w-48 lg:w-64 pl-9 pr-4 py-1.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 rounded-md text-xs focus:outline-none focus:border-neutral-400 focus:bg-white transition-all"
                value={tempSearch}
                onChange={(e) => setTempSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearchSubmit(e);
                }}
              />
            </div>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setSearchBarOpen(!searchBarOpen)}
              className="md:hidden p-1.5 hover:text-black transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            {/* WISHLIST */}
            <button
              onClick={() => setActiveView('wishlist')}
              className="flex items-center gap-1.5 hover:text-[#d8611b] transition-colors group relative"
            >
              <div className="relative">
                <Heart className="w-5 h-5 stroke-[1.5]" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#d8611b] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="hidden lg:block text-xs font-bold uppercase tracking-wider group-hover:text-black">WISHLIST</span>
            </button>

            {/* ACCOUNT */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 hover:text-[#d8611b] transition-colors group"
                aria-label="User Account Menu"
              >
                {currentUser ? (
                  <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#d8611b] shadow-xs relative bg-neutral-100 flex items-center justify-center">
                    <img
                      src={getSafeImageUrl(currentUser.avatar || FB_MAN_AVATAR)}
                      alt={currentUser.name || 'User Profile'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (target.src !== FB_MAN_AVATAR) {
                          target.src = FB_MAN_AVATAR;
                        }
                      }}
                    />
                  </div>
                ) : (
                  <User className="w-5 h-5 stroke-[1.5]" />
                )}
                <span className="hidden lg:block text-xs font-bold uppercase tracking-wider group-hover:text-black">
                  {currentUser ? currentUser.name.split(' ')[0] : 'ACCOUNT'}
                </span>
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-neutral-100 py-3 z-50 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  {currentUser ? (
                    <>
                      <div className="px-4 py-3 border-b border-neutral-100 flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#d8611b] shadow-xs flex-shrink-0 bg-neutral-100 flex items-center justify-center">
                          <img
                            src={getSafeImageUrl(currentUser.avatar || FB_MAN_AVATAR)}
                            alt={currentUser.name || 'User Profile'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget as HTMLImageElement;
                              if (target.src !== FB_MAN_AVATAR) {
                                target.src = FB_MAN_AVATAR;
                              }
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-neutral-900 truncate">
                            {currentUser.name}
                          </p>
                          <p className="text-[11px] text-neutral-500 truncate font-mono">{currentUser.phone || currentUser.email}</p>
                          <span className="inline-block mt-0.5 px-2 py-0.2 text-[9px] uppercase font-extrabold tracking-wider rounded-md bg-neutral-900 text-white">
                            {currentUser.role === 'admin' ? 'Executive Admin' : 'VIP Client'}
                          </span>
                        </div>
                      </div>

                      <div className="py-1 text-xs">
                        <button
                          onClick={() => {
                            setActiveView('account');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-neutral-700 hover:bg-neutral-50 font-bold flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <User className="w-4 h-4 text-[#d8611b]" />
                            <span>My Profile & Avatar</span>
                          </span>
                          <span className="text-[10px] text-neutral-400 font-normal">sani.JPG</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveView('account');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-neutral-700 hover:bg-neutral-50 font-medium flex items-center gap-2"
                        >
                          <Lock className="w-4 h-4 text-neutral-500" />
                          <span>Change Password</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveView('account');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-neutral-700 hover:bg-neutral-50 font-medium flex items-center gap-2"
                        >
                          <MapPin className="w-4 h-4 text-emerald-600" />
                          <span>Rwanda Location & MoMo</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveView('wishlist');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-neutral-700 hover:bg-neutral-50 font-medium flex justify-between items-center"
                        >
                          <span className="flex items-center gap-2">
                            <Heart className="w-4 h-4 text-rose-500" />
                            <span>Wishlist</span>
                          </span>
                          {wishlist.length > 0 && (
                            <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                              {wishlist.length}
                            </span>
                          )}
                        </button>

                        {currentUser.role === 'admin' && (
                          <button
                            onClick={() => {
                              setIsAdminMode(true);
                              setActiveView('admin');
                              setUserDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-amber-900 bg-amber-50/80 hover:bg-amber-100 font-bold flex items-center justify-between"
                          >
                            <span className="flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-amber-700" />
                              <span>Admin Portal</span>
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="pt-1 border-t border-neutral-100">
                        <button
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-3 space-y-3">
                      <p className="text-xs text-neutral-600">
                        Sign in or register to place orders, save Rwanda addresses, and track express courier delivery.
                      </p>
                      <button
                        onClick={() => {
                          openAuthModal('login');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full py-2.5 bg-black text-white text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 shadow-md"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Login / Register</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Bag with Counter */}
            <button
              onClick={() => setActiveView('cart')}
              className="flex items-center gap-1.5 hover:text-[#d8611b] transition-colors group relative"
              aria-label="View Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#d8611b] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden lg:block text-xs font-bold uppercase tracking-wider group-hover:text-black">BAG {cartCount > 0 && `(${cartCount})`}</span>
            </button>
          </div>
        </div>

        {/* INTERACTIVE EXPANDABLE SEARCH BAR */}
        {searchBarOpen && (
          <div className="py-3 border-t border-neutral-100 animate-in fade-in">
            <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={tempSearch}
                onChange={(e) => setTempSearch(e.target.value)}
                placeholder="Search burgundy dresses, cross halter, corset minis..."
                autoFocus
                className="w-full pl-11 pr-24 py-2.5 bg-neutral-50 border border-neutral-300 rounded-full text-xs focus:outline-none focus:border-black focus:bg-white transition-all"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-black text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-neutral-100">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.category)}
                className="text-left px-3 py-2.5 text-xs font-bold tracking-wider rounded-lg hover:bg-neutral-50 uppercase text-neutral-800"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-neutral-600">
            <span>Currency:</span>
            <button
              onClick={() => setCurrency(currency === 'USD' ? 'RWF' : 'USD')}
              className="font-bold text-black border border-neutral-300 px-3 py-1 rounded-md"
            >
              {currency} ({currency === 'USD' ? '$ USD' : 'RWF'})
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
