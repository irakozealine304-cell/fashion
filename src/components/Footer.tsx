import React from 'react';
import { Phone, Mail, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setActiveView, setSelectedCategory, storeSettings } = useStore();

  const handleCategoryNav = (cat: string) => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-neutral-200 text-neutral-800">
      {/* MAIN FOOTER COLUMNS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* BRAND COLUMN */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-brand text-2xl font-bold tracking-[0.2em] text-neutral-950 uppercase">
              {storeSettings.storeName}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 font-light leading-relaxed max-w-sm">
              Contemporary high-fashion and luxury ready-to-wear engineered for elegance, confidence, and flawless silhouettes. Based in Kigali, Rwanda.
            </p>

            <div className="pt-2 space-y-2 text-xs text-neutral-600">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <span>{storeSettings.physicalLocation || 'Kigali Heights, Level 2, Atelier Suite 204, KG 7 Ave, Kigali, Rwanda'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <a
                  href={`tel:${storeSettings.phonePrimary.replace(/[^0-9+]/g, '')}`}
                  className="hover:text-black font-semibold"
                >
                  {storeSettings.phonePrimary}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <a href={`mailto:${storeSettings.emailPrimary}`} className="hover:text-black">
                  {storeSettings.emailPrimary}
                </a>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white hover:border-black transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white hover:border-black transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white hover:border-black transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* SHOP LINKS (Exact 5 Navbar items) */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-neutral-950 mb-4">
              COLLECTIONS
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 font-medium">
              <li>
                <button
                  onClick={() => handleCategoryNav('New In')}
                  className="hover:text-black transition-colors"
                >
                  New In
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('Summer')}
                  className="hover:text-black transition-colors"
                >
                  Summer Collection
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('Occasion')}
                  className="hover:text-black transition-colors"
                >
                  Occasion & Evening
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('Party')}
                  className="hover:text-black transition-colors"
                >
                  Party & Night Out
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('Dresses')}
                  className="hover:text-black transition-colors font-bold text-neutral-950"
                >
                  Dresses & Gowns
                </button>
              </li>
            </ul>
          </div>

          {/* CUSTOMER CARE */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-neutral-950 mb-4">
              CUSTOMER CARE
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 font-medium">
              <li>
                <button
                  onClick={() => {
                    setActiveView('account');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-black transition-colors"
                >
                  My Orders & Account
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('cart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-black transition-colors"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveView('wishlist');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-black transition-colors"
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <span className="text-neutral-500">Kigali Hand Delivery</span>
              </li>
              <li>
                <span className="text-neutral-500">Size & Fitting Guide</span>
              </li>
            </ul>
          </div>

          {/* PAYMENT & KIGALI VERIFICATION */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-neutral-950 mb-4">
              PAYMENT METHODS
            </h3>
            <div className="space-y-3 text-xs text-neutral-600">
              <div className="p-2.5 bg-neutral-50 rounded-lg border border-neutral-200">
                <p className="font-bold text-neutral-900 text-[11px]">MTN MoMo Merchant</p>
                <p className="font-mono text-neutral-600 text-[11px] mt-0.5">
                  *182*8*1*{storeSettings.momoMerchantCode}#
                </p>
              </div>
              <div className="p-2.5 bg-neutral-50 rounded-lg border border-neutral-200">
                <p className="font-bold text-neutral-900 text-[11px]">Airtel Money</p>
                <p className="font-mono text-neutral-600 text-[11px] mt-0.5">
                  Code: {storeSettings.airtelMerchantCode}
                </p>
              </div>
              <div className="p-2.5 bg-neutral-50 rounded-lg border border-neutral-200">
                <p className="font-bold text-neutral-900 text-[11px]">{storeSettings.bankName}</p>
                <p className="font-mono text-neutral-600 text-[10px] break-all mt-0.5">
                  {storeSettings.bankAccountNumber}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM COPYRIGHT BAR */}
        <div className="mt-12 pt-8 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} {storeSettings.storeName}. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Kigali Atelier Registry</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
