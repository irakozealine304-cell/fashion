import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const heroImages = [
  {
    url: 'https://images.unsplash.com/photo-1572804013309-82a89b47afc2?auto=format&fit=crop&w=1200&q=80',
    title: 'Signature Orange Draped Gown'
  },
  {
    url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    title: 'High-Fashion Runway Editorial'
  },
  {
    url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    title: 'Luxury Evening Celebration'
  },
  {
    url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    title: 'Modern Couture Collection'
  }
];

export const HeroSection: React.FC = () => {
  const { setActiveView, setSelectedCategory, storeSettings } = useStore();
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % heroImages.length);
  };

  const handleShopDresses = () => {
    setSelectedCategory('Dresses');
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShopNewIn = () => {
    setSelectedCategory('New In');
    setActiveView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="relative w-full min-h-[500px] lg:min-h-[600px] flex bg-[#fbf9f4] overflow-hidden">
      {/* LEFT CONTENT (TEXT) */}
      <div className="relative z-10 w-full lg:w-1/2 flex items-center px-6 sm:px-12 lg:px-20 py-16 lg:py-0">
        <div className="max-w-xl space-y-6">
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-semibold text-black tracking-tight leading-[1.1]">
            THE MOMENT<br />
            DESERVES<br />
            THE <span className="text-[#d8611b]">DRESS.</span>
          </h1>

          <p className="text-base md:text-lg text-neutral-600 font-normal leading-relaxed max-w-md">
            Discover dresses designed for weddings, celebrations and unforgettable moments.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button
              onClick={handleShopDresses}
              className="px-8 py-4 bg-[#d8611b] hover:bg-[#c05618] text-white text-xs font-bold uppercase tracking-widest rounded-none transition-colors duration-200 cursor-pointer shadow-sm"
            >
              SHOP THE COLLECTION
            </button>
            <button
              onClick={handleShopNewIn}
              className="px-8 py-4 bg-transparent hover:bg-neutral-100 text-black border border-black text-xs font-bold uppercase tracking-widest rounded-none transition-colors duration-200 cursor-pointer"
            >
              EXPLORE OCCASIONS
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT CONTENT (SLIDER) */}
      <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-1/2 z-0 overflow-hidden">
        {heroImages.map((img, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <img
              src={img.url}
              alt={img.title}
              className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-10000 ease-out"
            />
          </div>
        ))}

        {/* Soft gradient fade from left to right to blend with the beige background */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#fbf9f4] to-transparent z-20 pointer-events-none"></div>

        {/* Slider Controls */}
        <div className="absolute bottom-8 right-8 z-30 flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full">
          <button
            onClick={handlePrev}
            className="text-white hover:text-[#d8611b] transition-colors p-1"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-1.5">
            {heroImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/50'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
          <button
            onClick={handleNext}
            className="text-white hover:text-[#d8611b] transition-colors p-1"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
