import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const HeroSection: React.FC = () => {
  const { setActiveView, setSelectedCategory, storeSettings } = useStore();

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
    <section className="relative w-full overflow-hidden min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] flex items-center bg-neutral-900">
      {/* 1. CINEMATIC BACKGROUND IMAGE (CLOTHES RAIL WITH WOODEN HANGERS) */}
      <div className="absolute inset-0 z-0">
        <img
          src={
            storeSettings.heroImage ||
            'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=2000&q=85'
          }
          alt="Luxury Garments on Hangers"
          className="w-full h-full object-cover object-center filter brightness-[0.75]"
        />
        {/* Soft Vignette & Contrast Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/45" />
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[0.5px]" />
      </div>

      {/* 2. EDITORIAL HERO CONTENT MATCHING REFERENCE SCREENSHOT */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-28">
        <div className="max-w-3xl space-y-6">
          {/* Main Serif Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-normal text-white tracking-normal leading-[1.12]">
            {storeSettings.heroHeadline || 'Modern Sensuality, Tailored Precision.'}
          </h1>

          {/* Descriptive Subtitle with Understandable English */}
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-neutral-200 font-light leading-relaxed max-w-2xl">
            {storeSettings.heroSubheadline ||
              'Each piece is meticulously crafted using high-grade stretch fabrics, sculpted cuts, and timeless silhouettes built for the modern woman.'}
          </p>

          {/* Sharp, Unrounded Rectangular Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Primary Sharp Button (Crisp White Rectangular) */}
            <button
              onClick={handleShopDresses}
              className="px-8 sm:px-10 py-4 bg-white hover:bg-neutral-200 text-black text-xs sm:text-sm font-bold uppercase tracking-[0.18em] rounded-none border border-white transition-colors duration-200 shadow-md cursor-pointer flex items-center justify-center gap-2 group"
            >
              <span>{storeSettings.heroCtaText || 'EXPLORE COLLECTION'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Secondary Sharp Outline Button */}
            <button
              onClick={handleShopNewIn}
              className="px-8 sm:px-10 py-4 bg-transparent hover:bg-white/15 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.18em] rounded-none border border-white/80 transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{storeSettings.heroSecondaryCtaText || 'SHOP DRESSES'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
