import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Mail, Facebook, Instagram, Twitter } from 'lucide-react';
import Swal from 'sweetalert2';

export const Footer: React.FC = () => {
  const { setActiveView, setSelectedCategory } = useStore();
  const [email, setEmail] = useState('');

  const handleCategoryNav = (cat: string) => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      Swal.fire({
        icon: 'warning',
        title: 'Valid Email Required',
        text: 'Please enter a valid email address to subscribe to our newsletter.',
        confirmButtonColor: '#000',
        customClass: { popup: 'rounded-2xl' }
      });
      return;
    }

    Swal.fire({
      icon: 'success',
      title: 'Successfully Subscribed!',
      text: `Thank you for subscribing (${email}). You will receive updates on new arrivals, special offers, and styling tips.`,
      confirmButtonColor: '#000',
      customClass: { popup: 'rounded-2xl' }
    });
    setEmail('');
  };

  return (
    <footer className="bg-black text-white w-full">
      {/* NEWSLETTER STRIP */}
      <div className="bg-[#fbf9f4] text-black border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Mail className="w-8 h-8 text-[#d8611b] stroke-[1.5]" />
            <div>
              <h3 className="font-bold text-sm tracking-wider uppercase">BE THE FIRST TO KNOW</h3>
              <p className="text-xs text-neutral-600">Subscribe to receive updates on new arrivals, special offers and more.</p>
            </div>
          </div>
          
          <form onSubmit={handleSubscribe} className="flex w-full md:w-auto max-w-md items-center border-b border-black">
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email" 
              className="bg-transparent border-none outline-none py-2 px-2 text-sm w-full md:w-64"
            />
            <button 
              type="submit"
              className="bg-[#d8611b] text-white text-xs font-bold px-6 py-2 ml-2 hover:bg-[#c05618] transition-colors whitespace-nowrap cursor-pointer"
            >
              SUBSCRIBE
            </button>
          </form>

          <div className="flex items-center gap-4 text-black">
            <a href="#" className="hover:text-[#d8611b]"><Facebook className="w-5 h-5" /></a>
            <a href="#" className="hover:text-[#d8611b]"><Instagram className="w-5 h-5" /></a>
            <a href="#" className="hover:text-[#d8611b]">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19.589 6.686a4.793 4.793 0 01-3.77-4.245V2h-3.445v13.674c0 1.914-1.554 3.468-3.468 3.468-1.915 0-3.469-1.554-3.469-3.468 0-1.915 1.554-3.469 3.469-3.469.363 0 .708.058 1.034.159V8.816a6.85 6.85 0 00-1.034-.079c-3.791 0-6.87 3.08-6.87 6.871 0 3.79 3.079 6.87 6.87 6.87 3.79 0 6.87-3.08 6.87-6.87V9.734a8.212 8.212 0 004.813 1.564V7.876a4.847 4.847 0 01-1.001-.19z"/></svg>
            </a>
            <a href="#" className="hover:text-[#d8611b]">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51h-.57c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </a>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* BRAND */}
          <div className="lg:col-span-2 flex flex-col gap-4 pr-8">
            <img 
              src="/sani.jpg" 
              alt="Sani Fashion Boutique" 
              className="h-20 sm:h-24 w-auto object-contain bg-white rounded-lg p-2 self-start"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/sani.JPG';
              }}
            />
            <p className="text-sm text-neutral-400 font-serif leading-relaxed mt-4">
              Dresses for every moment.<br />
              Designed to make you feel<br />
              beautiful, confident and unforgettable.
            </p>
          </div>

          {/* SHOP */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider mb-6">SHOP</h4>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li><button onClick={() => handleCategoryNav('New In')} className="hover:text-white transition-colors">New In</button></li>
              <li><button onClick={() => handleCategoryNav('Wedding')} className="hover:text-white transition-colors">Wedding</button></li>
              <li><button onClick={() => handleCategoryNav('Party')} className="hover:text-white transition-colors">Party</button></li>
              <li><button onClick={() => handleCategoryNav('Occasion')} className="hover:text-white transition-colors">Occasion</button></li>
              <li><button onClick={() => handleCategoryNav('Summer')} className="hover:text-white transition-colors">Summer</button></li>
              <li><button onClick={() => handleCategoryNav('Beach')} className="hover:text-white transition-colors">Beach</button></li>
              <li><button onClick={() => handleCategoryNav('Sale')} className="hover:text-white transition-colors">Sale</button></li>
            </ul>
          </div>

          {/* CUSTOMER CARE */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider mb-6">CUSTOMER CARE</h4>
            <ul className="space-y-3 text-xs text-neutral-400">
              <li><a href="#" className="hover:text-white transition-colors">Delivery Information</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Returns & Refunds</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>

          {/* MY ACCOUNT & ABOUT */}
          <div className="flex flex-col gap-8">
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider mb-6">MY ACCOUNT</h4>
              <ul className="space-y-3 text-xs text-neutral-400">
                <li><button onClick={() => setActiveView('account')} className="hover:text-white transition-colors">My Account</button></li>
                <li><button onClick={() => setActiveView('account')} className="hover:text-white transition-colors">My Orders</button></li>
                <li><button onClick={() => setActiveView('wishlist')} className="hover:text-white transition-colors">Wishlist</button></li>
                <li><button onClick={() => setActiveView('account')} className="hover:text-white transition-colors">Track Order</button></li>
                <li><button onClick={() => setActiveView('account')} className="hover:text-white transition-colors">Saved Addresses</button></li>
              </ul>
            </div>
          </div>

          <div>
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider mb-6">ABOUT SANI</h4>
              <ul className="space-y-3 text-xs text-neutral-400">
                <li><a href="#" className="hover:text-white transition-colors">Our Story</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Sustainability</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              </ul>
            </div>
            
            <div className="mt-8">
              <h4 className="font-bold text-xs uppercase tracking-wider mb-6">PAYMENT METHODS</h4>
              <div className="flex flex-wrap gap-3">
                <div className="w-10 h-6 bg-[#ffcc00] rounded-sm flex items-center justify-center font-bold text-[8px] text-[#004e92] leading-none">MTN<br/>MoMo</div>
                <div className="w-10 h-6 bg-[#ff0000] rounded-sm flex items-center justify-center font-bold text-[8px] text-white leading-none">airtel<br/>money</div>
                <div className="w-10 h-6 bg-white rounded-sm flex items-center justify-center font-bold text-[10px] text-blue-800 leading-none italic">VISA</div>
                <div className="w-10 h-6 bg-[#1a1f36] rounded-sm flex items-center justify-center">
                  <div className="flex">
                    <div className="w-3 h-3 bg-[#eb001b] rounded-full mix-blend-screen opacity-90"></div>
                    <div className="w-3 h-3 bg-[#f79e1b] rounded-full mix-blend-screen -ml-1 opacity-90"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-16 pt-8 border-t border-neutral-800 text-center text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Sani Fashion Boutique. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};
