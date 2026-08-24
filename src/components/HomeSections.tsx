import React, { useState } from 'react';
import { ArrowRight, Sparkles, Send } from 'lucide-react';
import Swal from 'sweetalert2';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';

export const HomeSections: React.FC = () => {
  const { products, setActiveView, setSelectedCategory } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [visibleProducts, setVisibleProducts] = useState(8);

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

  const displayedProducts = products.slice(0, visibleProducts);
  const hasMore = visibleProducts < products.length;

  const handleLoadMore = () => {
    setVisibleProducts(prev => prev + 8);
  };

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

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address.',
        confirmButtonColor: '#000000',
        customClass: { popup: 'rounded-none' }
      });
      return;
    }

    setIsSubscribing(true);
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Welcome to the Inner Circle.',
          text: data.message || 'You are now a VIP member. Check your inbox for your exclusive welcome gift.',
          confirmButtonColor: '#000000',
          customClass: { popup: 'rounded-none' }
        });
        setNewsletterEmail('');
      } else {
        throw new Error(data.error || 'Failed to subscribe.');
      }
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Subscription Error',
        text: error.message || 'Something went wrong. Please try again later.',
        confirmButtonColor: '#000000',
        customClass: { popup: 'rounded-none' }
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* 1. COLLECTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-[0.15em] text-neutral-950 uppercase">
              THE COLLECTION
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Explore our meticulously crafted pieces.
            </p>
          </div>
          <button
            onClick={() => { setActiveView('shop'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="text-xs font-bold tracking-widest text-neutral-900 uppercase hover:text-neutral-600 underline underline-offset-4 flex items-center gap-1 group cursor-pointer"
          >
            <span>SHOP ALL</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* 4-COLUMN PRODUCT GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* LOAD MORE BUTTON */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              onClick={handleLoadMore}
              className="px-10 py-4 border border-black text-black text-xs font-bold tracking-[0.2em] uppercase hover:bg-black hover:text-white transition-colors cursor-pointer rounded-none"
            >
              LOAD MORE
            </button>
          </div>
        )}
      </section>

      {/* 2. CURATED CATEGORIES ROW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">
            Curated Collections
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-neutral-950 mt-1">
            Shop By Silhouette
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {curatedCategories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.name)}
              className="group relative aspect-[4/5] overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 bg-neutral-100 rounded-none"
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

      {/* 3. LUXURY EDITORIAL PROMO BANNER */}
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

      {/* 4. NEWSLETTER & VIP ACCESS */}
      <section className="bg-neutral-950 text-white py-20 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold tracking-[0.3em] text-neutral-400 uppercase">
            SANI VIP INNER CIRCLE
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal mt-4 mb-6">
            Own the Room. Before Anyone Else.
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto mb-10 font-light leading-relaxed">
            Step into the inner circle. Subscribe to unlock immediate priority access to limited collections, private drops, and expert styling advice tailored precisely for you.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-0 max-w-lg mx-auto shadow-2xl">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Your email address"
              required
              disabled={isSubscribing}
              className="flex-1 px-6 py-4 bg-white/10 border border-white/20 rounded-none text-sm text-white placeholder-neutral-400 focus:outline-none focus:bg-white/15 focus:border-white transition-colors"
            />
            <button
              type="submit"
              disabled={isSubscribing}
              className="px-8 py-4 bg-white text-black text-xs font-bold tracking-[0.15em] uppercase hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed border border-white"
            >
              <span>{isSubscribing ? 'JOINING...' : 'BECOME A VIP'}</span>
              {!isSubscribing && <Send className="w-3.5 h-3.5" />}
            </button>
          </form>
          <p className="text-[11px] text-neutral-500 mt-5 uppercase tracking-widest">
            Join today to receive 15% off your next order.
          </p>
        </div>
      </section>
    </div>
  );
};
