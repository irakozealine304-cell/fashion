import React, { useState } from 'react';
import { ArrowRight, Sparkles, Send } from 'lucide-react';
import Swal from 'sweetalert2';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';

export const HomeSections: React.FC = () => {
  const { products, setActiveView, setSelectedCategory } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // 5 Signature Categories matching the user request
  const curatedCategories = [
    {
      id: 'cat-new-in',
      name: 'New In',
      subtitle: 'Latest Haute Couture',
      image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
      count: 'Fresh Drops'
    },
    {
      id: 'cat-summer',
      name: 'Summer',
      subtitle: 'Sunlit Fluid Silhouettes',
      image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      count: 'Resort & Day'
    },
    {
      id: 'cat-occasion',
      name: 'Occasion',
      subtitle: 'Evening Galas & Soirées',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
      count: 'Red Carpet'
    },
    {
      id: 'cat-party',
      name: 'Party',
      subtitle: 'Statement Glamour',
      image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
      count: 'Night Out'
    }
  ];

  // New Arrivals & Trending products matching reference image
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const trendingDresses = products.filter((p) => p.category === 'Dresses' || p.isTrending).slice(0, 4);

  const handleViewAllDresses = () => {
    setSelectedCategory('Dresses');
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    Swal.fire({
      icon: 'success',
      title: 'Welcome to SANI VIP Club!',
      text: `Thank you for subscribing with ${newsletterEmail}. Your VIP status is now active.`,
      confirmButtonColor: '#000000',
      customClass: { popup: 'rounded-2xl' }
    });
    setNewsletterEmail('');
  };

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* 1. NEW ARRIVALS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-neutral-950 uppercase">
              NEW ARRIVALS
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Shop the latest trends
            </p>
          </div>
          <button
            onClick={handleViewAllDresses}
            className="text-xs font-bold tracking-widest text-neutral-900 uppercase hover:text-neutral-600 underline underline-offset-4 flex items-center gap-1 group"
          >
            <span>VIEW ALL</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 4-COLUMN PRODUCT GRID MATCHING IMAGE */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 2. CURATED CATEGORIES ROW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">
            Curated Collections
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-medium text-neutral-950 mt-1">
            Shop By Silhouette
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {curatedCategories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.name)}
              className="group relative aspect-[4/5] rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 bg-neutral-100"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5">
                <span className="text-[11px] font-semibold text-neutral-300 uppercase tracking-widest">
                  {cat.count}
                </span>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider mt-0.5">
                  {cat.name}
                </h3>
                <div className="mt-2 flex items-center text-xs font-bold text-white gap-1 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TRENDING DRESSES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-neutral-950 uppercase">
              TRENDING DRESSES
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Most coveted looks of the season
            </p>
          </div>
          <button
            onClick={handleViewAllDresses}
            className="text-xs font-bold tracking-widest text-neutral-900 uppercase hover:text-neutral-600 underline underline-offset-4 flex items-center gap-1 group"
          >
            <span>VIEW ALL</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 4-COLUMN PRODUCT GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {trendingDresses.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. LUXURY EDITORIAL PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-neutral-950 text-white min-h-[360px] sm:min-h-[400px] flex items-center">
          <div className="absolute inset-0 opacity-40">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80"
              alt="SANI Fashion Lookbook"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="relative z-10 p-8 sm:p-14 max-w-xl">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight tracking-tight text-white mb-4">
              Timeless Elegance for Every Occasion
            </h2>
            <p className="text-sm text-neutral-300 mb-8 leading-relaxed font-light">
              Designed with premium fabrics and impeccable craftsmanship, created to bring effortless confidence to your wardrobe.
            </p>
            <button
              onClick={handleViewAllDresses}
              className="px-8 py-4 bg-white text-black text-xs font-bold tracking-[0.2em] uppercase rounded-none hover:bg-neutral-200 transition-colors shadow-2xl cursor-pointer"
            >
              SHOP ALL DESIGNS
            </button>
          </div>
        </div>
      </section>

      {/* 5. NEWSLETTER & VIP ACCESS */}
      <section className="bg-neutral-100 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold tracking-[0.3em] text-neutral-500 uppercase">
            JOIN SANI VIP
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-4xl font-medium text-neutral-950 mt-2 mb-3">
            Receive Private Invitations & First Drops
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto mb-8 font-light">
            Subscribe to receive exclusive early access to private trunk shows, limited dress drops, and editorial styling guides.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address..."
              required
              className="flex-1 px-5 py-3.5 bg-white border border-neutral-300 rounded-none text-xs focus:outline-none focus:border-black text-neutral-900"
            />
            <button
              type="submit"
              className="px-8 py-3.5 bg-black text-white text-xs font-bold tracking-[0.15em] uppercase hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
            >
              <span>SUBSCRIBE</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <p className="text-[11px] text-neutral-400 mt-3">
            By subscribing, you agree to SANI FASHION terms & privacy policy. Unsubscribe anytime.
          </p>
        </div>
      </section>
    </div>
  );
};
