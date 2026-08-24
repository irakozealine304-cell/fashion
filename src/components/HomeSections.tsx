import React, { useState } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const HomeSections: React.FC = () => {
  const { products, setActiveView, setSelectedCategory } = useStore();
  const [activeTab, setActiveTab] = useState('ALL');

  const newArrivals = products.slice(0, 12);

  const occasions = [
    { name: 'WEDDING', image: 'https://img.boohoo.com/i/boohoo/gzz31234_var_3?w=500&q=85' },
    { name: 'BRIDESMAID', image: 'https://img.boohoo.com/i/boohoo/fzz31567_var_3?w=500&q=85' },
    { name: 'ENGAGEMENT', image: 'https://img.boohoo.com/i/boohoo/gzz42189_var_3?w=500&q=85' },
    { name: 'GRADUATION', image: 'https://img.boohoo.com/i/boohoo/fzz28901_var_3?w=500&q=85' },
    { name: 'BIRTHDAY', image: 'https://img.boohoo.com/i/boohoo/gzz51234_var_3?w=500&q=85' },
    { name: 'PARTY', image: 'https://img.boohoo.com/i/boohoo/fzz45678_var_3?w=500&q=85' },
  ];

  const collections = [
    { name: 'BRIDAL COLLECTION', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80' },
    { name: 'PARTY EDIT', image: 'https://images.unsplash.com/photo-1517436073-3b1b1b4b1a43?auto=format&fit=crop&w=600&q=80' },
    { name: 'SUMMER EDIT', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80' },
    { name: 'OCCASION WEAR', image: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?auto=format&fit=crop&w=600&q=80' },
  ];

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat);
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 sm:space-y-20 py-12 bg-white text-black">
      {/* 1. OCCASIONS SCROLLER */}
      <section className="max-w-[1400px] mx-auto px-4">
        <h2 className="text-center font-bold text-xl uppercase tracking-widest mb-8">
          FIND THE DRESS FOR YOUR MOMENT
        </h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
          {occasions.map((occ) => (
            <div 
              key={occ.name}
              onClick={() => handleCategoryClick(occ.name)}
              className="flex-none w-40 sm:w-48 relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group"
            >
              <img 
                src={occ.image} 
                alt={occ.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80';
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
              {['ALL', 'DRESSES', 'WEDDING', 'PARTY', 'OCCASION', 'SUMMER'].map((tab) => (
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
      <section className="max-w-[1400px] mx-auto px-4 pb-8">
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
    </div>
  );
};
