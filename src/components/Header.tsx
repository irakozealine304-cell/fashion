import React, { useState } from 'react';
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
  LogOut
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const {
    cartCount,
    wishlistIds,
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
    storeSettings
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [tempSearch, setTempSearch] = useState('');

  // Exact 5 Navigation Categories requested by User
  const navItems = [
    { label: 'NEW IN', category: 'New In' },
    { label: 'SUMMER', category: 'Summer' },
    { label: 'OCCASION', category: 'Occasion' },
    { label: 'PARTY', category: 'Party' },
    { label: 'DRESSES', category: 'Dresses' }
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
      <div className="bg-black text-white text-xs tracking-wider py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium uppercase text-[11px] tracking-widest">
              {storeSettings.announcementText}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium text-neutral-300">
            {/* Phone support */}
            <a
              href={`tel:${storeSettings.phonePrimary.replace(/[^0-9+]/g, '')}`}
              className="hidden md:flex items-center gap-1 hover:text-white transition-colors"
            >
              <Phone className="w-3 h-3" />
              <span>{storeSettings.phonePrimary}</span>
            </a>

            {/* Currency selector (USD / RWF) */}
            <div className="flex items-center gap-1 border-l border-neutral-700 pl-3">
              <Globe className="w-3 h-3 text-neutral-400" />
              <button
                onClick={() => setCurrency(currency === 'USD' ? 'RWF' : 'USD')}
                className="hover:text-white underline uppercase transition-colors font-bold"
                title="Toggle Currency (USD / RWF)"
              >
                {currency} ({currency === 'USD' ? '$' : 'RWF'})
              </button>
            </div>

            {/* Admin toggle button */}
            <button
              onClick={() => {
                const nextMode = !isAdminMode;
                setIsAdminMode(nextMode);
                setActiveView(nextMode ? 'admin' : 'home');
              }}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-all text-xs font-semibold ${
                isAdminMode
                  ? 'bg-amber-400 text-black hover:bg-amber-300'
                  : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700 hover:text-white'
              }`}
            >
              {isAdminMode ? (
                <>
                  <Store className="w-3 h-3" />
                  <span>Exit Admin</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3 text-amber-400" />
                  <span>Admin Suite</span>
                </>
              )}
            </button>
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
              className="text-left group"
            >
              <h1 className="font-brand text-2xl sm:text-3xl font-bold tracking-[0.25em] text-neutral-950 uppercase group-hover:opacity-80 transition-opacity">
                {storeSettings.storeName}
              </h1>
              <span className="hidden sm:block text-[9px] tracking-[0.35em] text-neutral-500 uppercase -mt-1 font-sans font-semibold">
                Luxury & Ready-to-Wear
              </span>
            </button>
          </div>

          {/* DESKTOP NAV LINKS: NEW IN, SUMMER, OCCASION, PARTY, DRESSES */}
          <nav className="hidden lg:flex items-center space-x-9 xl:space-x-12">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.category)}
                className="text-xs font-bold tracking-[0.18em] transition-all py-1.5 border-b-2 border-transparent text-neutral-800 hover:text-black hover:border-black uppercase relative group"
              >
                <span>{item.label}</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
              </button>
            ))}
          </nav>

          {/* RIGHT ACTION ICONS */}
          <div className="flex items-center space-x-4 sm:space-x-6 text-neutral-800">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchBarOpen(!searchBarOpen)}
              className="p-1.5 hover:text-black transition-colors rounded-full hover:bg-neutral-100"
              aria-label="Search Catalog"
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>

            {/* Account / Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="p-1.5 hover:text-black transition-colors rounded-full hover:bg-neutral-100 flex items-center gap-1"
                aria-label="User Account"
              >
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-6 h-6 rounded-full object-cover border border-neutral-300"
                  />
                ) : (
                  <User className="w-5 h-5 stroke-[1.75]" />
                )}
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-neutral-100 py-3 z-50 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  {currentUser ? (
                    <>
                      <div className="px-4 py-2 border-b border-neutral-100">
                        <p className="text-xs text-neutral-500">Signed in as</p>
                        <p className="text-sm font-semibold text-neutral-900 truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[11px] text-neutral-400 truncate">{currentUser.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-neutral-100 text-neutral-700">
                          {currentUser.role}
                        </span>
                      </div>

                      <div className="py-1 text-sm">
                        <button
                          onClick={() => {
                            setActiveView('account');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-neutral-700 hover:bg-neutral-50 font-medium"
                        >
                          My Orders & Addresses
                        </button>
                        <button
                          onClick={() => {
                            setActiveView('wishlist');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-neutral-700 hover:bg-neutral-50 font-medium flex justify-between items-center"
                        >
                          <span>Wishlist</span>
                          <span className="text-xs bg-neutral-100 px-2 py-0.5 rounded-full font-bold">
                            {wishlistIds.length}
                          </span>
                        </button>
                        <button
                          onClick={() => {
                            setIsAdminMode(true);
                            setActiveView('admin');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-amber-800 bg-amber-50/60 hover:bg-amber-100/70 font-semibold flex items-center justify-between"
                        >
                          <span>Admin Control Center</span>
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                        </button>
                      </div>

                      <div className="pt-1 border-t border-neutral-100">
                        <button
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium flex items-center gap-1.5"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-3 space-y-3">
                      <p className="text-xs text-neutral-600">
                        Sign in or register to place orders, save addresses, and track your delivery.
                      </p>
                      <button
                        onClick={() => {
                          openAuthModal('login');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full py-2.5 bg-black text-white text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In / Register</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist Icon with Counter */}
            <button
              onClick={() => setActiveView('wishlist')}
              className="p-1.5 hover:text-black transition-colors rounded-full hover:bg-neutral-100 relative"
              aria-label="View Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Shopping Bag with Counter */}
            <button
              onClick={() => setActiveView('cart')}
              className="p-1.5 hover:text-black transition-colors rounded-full hover:bg-neutral-100 relative flex items-center gap-1.5"
              aria-label="View Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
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
