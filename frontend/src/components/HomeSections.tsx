import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Heart, ChevronLeft, ChevronRight, Instagram, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const HomeSections: React.FC = () => {
  const { products, setActiveView, setSelectedCategory } = useStore();
  const [activeTab, setActiveTab] = useState('ALL');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const newArrivals = React.useMemo(() => {
    if (activeTab === 'ALL') return products.slice(0, 12);
    const tabLower = activeTab.toLowerCase();
    return products.filter((p) => {
      const pCats = (p.categories || [p.category]).map(c => c.toLowerCase());
      if (tabLower === 'new in') {
        return p.isNewArrival || pCats.includes('new in');
      }
      if (tabLower === 'wedding') {
        return pCats.includes('wedding') || p.isOccasion || p.name.toLowerCase().includes('gown');
      }
      if (tabLower === 'party') {
        return p.isParty || pCats.includes('party');
      }
      if (tabLower === 'casual') {
        return pCats.includes('casual') || p.bodyFit?.toLowerCase().includes('regular') || p.subcategory?.toLowerCase().includes('midi');
      }
      if (tabLower === 'occasion') {
        return p.isOccasion || pCats.includes('occasion');
      }
      if (tabLower === 'summer') {
        return p.isSummer || pCats.includes('summer');
      }
      return pCats.includes(tabLower) || p.category.toLowerCase() === tabLower;
    }).slice(0, 12);
  }, [products, activeTab]);

  const occasions = [
    { name: 'WEDDING', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=85' },
    { name: 'BRIDESMAID', image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=85' },
    { name: 'ENGAGEMENT', image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&q=85' },
    { name: 'GRADUATION', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=85' },
    { name: 'BIRTHDAY', image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=85' },
    { name: 'PARTY', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=85' },
    { name: 'GOING OUT', image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=85' },
    { name: 'MEETING', image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=600&q=85' },
    { name: 'SUMMER', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=85' },
    { name: 'BEACH', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=85' },
  ];

  // Infinite duplicate list for seamless endless looping
  const displayOccasions = [...occasions, ...occasions];

  const collections = [
    { name: 'BRIDAL COLLECTION', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=85' },
    { name: 'PARTY EDIT', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=85' },
    { name: 'SUMMER EDIT', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80' },
    { name: 'OCCASION WEAR', image: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?auto=format&fit=crop&w=600&q=80' },
  ];

  const instagramFeed = React.useMemo(() => {
    const list: { url: string; likes: string; comments: string; caption: string }[] = [];
    products.forEach((p, idx) => {
      if (p.images && p.images[0]) {
        list.push({
          url: p.images[0],
          likes: `${(idx + 1) * 142 + 25}k`,
          comments: `${(idx + 1) * 18 + 4}`,
          caption: `${p.name} - #SaniFashionRw #LuxuryStyle`
        });
      }
    });
    if (list.length < 6) {
      list.push(
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=85', likes: '1.4k', comments: '62', caption: 'Editorial Runways #SaniFashion' },
        { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=85', likes: '2.1k', comments: '115', caption: 'Luxury Evening Celebration' },
        { url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=85', likes: '3.5k', comments: '240', caption: 'Tailored Precision & Elegance' },
        { url: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=85', likes: '1.9k', comments: '89', caption: 'Party Edit Collection' }
      );
    }
    return list.slice(0, 6);
  }, [products]);

  // Smooth continuous autoscroll effect
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let animId: number;

    const autoScroll = () => {
      if (!isPaused && el) {
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft -= el.scrollWidth / 2;
        } else {
          el.scrollLeft += 1.2;
        }
      }
      animId = requestAnimationFrame(autoScroll);
    };

    animId = requestAnimationFrame(autoScroll);

    return () => cancelAnimationFrame(animId);
  }, [isPaused]);

  const handleManualScroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 sm:space-y-20 py-12 bg-white text-black">
      {/* 1. OCCASIONS SCROLLER */}
      <section className="max-w-[1400px] mx-auto px-4 relative group/scroller">
        <h2 className="text-center font-bold text-xl uppercase tracking-widest mb-8">
          FIND THE DRESS FOR YOUR MOMENT
        </h2>

        {/* Scroll Left Button */}
        <button
          onClick={() => handleManualScroll('left')}
          aria-label="Scroll Left"
          className="absolute left-2 top-1/2 translate-y-2 z-20 w-10 h-10 bg-white/90 hover:bg-black hover:text-white text-black shadow-md rounded-full flex items-center justify-center transition-all duration-200 opacity-0 group-hover/scroller:opacity-100 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Scroll Right Button */}
        <button
          onClick={() => handleManualScroll('right')}
          aria-label="Scroll Right"
          className="absolute right-2 top-1/2 translate-y-2 z-20 w-10 h-10 bg-white/90 hover:bg-black hover:text-white text-black shadow-md rounded-full flex items-center justify-center transition-all duration-200 opacity-0 group-hover/scroller:opacity-100 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-4 select-none"
        >
          {displayOccasions.map((occ, idx) => (
            <div 
              key={`${occ.name}-${idx}`}
              onClick={() => handleCategoryClick(occ.name)}
              className="flex-none w-40 sm:w-48 relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group"
            >
              <img 
                src={occ.image} 
                alt={occ.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=500&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center pb-3">
                <span className="text-white text-xs font-bold uppercase tracking-wider">{occ.name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. NEW ARRIVALS */}
      <section className="max-w-[1400px] mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-200 pb-3 mb-6 gap-4">
          <h2 className="text-xl font-bold uppercase tracking-wider">NEW ARRIVALS</h2>
          
          <div className="flex-1 overflow-x-auto no-scrollbar">
            <div className="flex space-x-6 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500">
              {['ALL', 'NEW IN', 'WEDDING', 'PARTY', 'CASUAL', 'OCCASION', 'SUMMER'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap transition-colors border-b-2 pb-1 ${activeTab === tab ? 'border-[#d8611b] text-black' : 'border-transparent hover:text-black'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <button onClick={() => handleCategoryClick('New In')} className="text-xs font-bold uppercase tracking-wider hover:text-[#d8611b] transition-colors whitespace-nowrap">
            VIEW ALL
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. SHOP BY COLLECTION */}
      <section className="max-w-[1400px] mx-auto px-4">
        <h2 className="text-xl font-bold uppercase tracking-wider mb-6">SHOP BY COLLECTION</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {collections.map((coll) => (
            <div 
              key={coll.name} 
              onClick={() => handleCategoryClick(coll.name)}
              className="relative h-48 rounded-lg overflow-hidden cursor-pointer group"
            >
              <img src={coll.image} alt={coll.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-4">
                <h3 className="text-white font-serif text-2xl mb-4 text-center">{coll.name}</h3>
                <button className="px-6 py-2 bg-transparent border border-white text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors">
                  SHOP NOW
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. INSTAGRAM COMMUNITY FEED (@SaniFashionOfficial) */}
      <section className="max-w-[1400px] mx-auto px-4 pb-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-[#d8611b] font-bold uppercase tracking-widest text-xs mb-1">
              <Instagram className="w-4 h-4" />
              <span>@SaniFashionOfficial</span>
            </div>
            <h2 className="text-xl font-bold uppercase tracking-wider">INSTAGRAM COMMUNITY FEED</h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 sm:mt-0 text-xs font-bold uppercase tracking-wider bg-black text-white px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>Follow on Instagram</span>
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {instagramFeed.map((post, index) => (
            <div
              key={index}
              className="group relative aspect-square bg-neutral-100 rounded-xl overflow-hidden shadow-2xs cursor-pointer"
            >
              <img
                src={post.url}
                alt={`Instagram post ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=85';
                }}
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-3 text-center">
                <Instagram className="w-6 h-6 mb-2 text-white" />
                <div className="flex items-center gap-4 text-xs font-bold mb-1">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-white text-white" />
                    {post.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 fill-white text-white" />
                    {post.comments}
                  </span>
                </div>
                <p className="text-[10px] text-neutral-200 line-clamp-2">{post.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
