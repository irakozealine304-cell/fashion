import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ChevronDown,
  SlidersHorizontal,
  RotateCcw,
  X,
  Check,
  Sparkles
} from 'lucide-react';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';

export const ShopPage: React.FC = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery
  } = useStore();

  // Primary Dropdown Filters matching screenshot
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [selectedStyle, setSelectedStyle] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColour, setSelectedColour] = useState<string>('All');
  const [selectedBodyFit, setSelectedBodyFit] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('relevance');

  // Secondary Filters
  const [priceRange, setPriceRange] = useState<string>('all');
  const [selectedFabric, setSelectedFabric] = useState<string>('All');
  const [showMoreFilters, setShowMoreFilters] = useState<boolean>(false);

  // Active Open Dropdown Tracker
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterBarRef.current && !filterBarRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync with global selectedCategory from Header nav (NEW IN, SUMMER, OCCASION, PARTY, DRESSES)
  useEffect(() => {
    if (selectedCategory) {
      if (selectedCategory === 'New In' || selectedCategory === 'Summer' || selectedCategory === 'Occasion' || selectedCategory === 'Party') {
        // keep as is or set
      } else if (selectedCategory === 'Dresses') {
        setSelectedCategoryFilter('Dresses');
      }
    }
  }, [selectedCategory]);

  // Options Definitions
  const categoryOptions = ['All', 'Dresses', 'Tops & Bodysuits', 'Co-ords & Sets', 'Skirts', 'Jumpsuits', 'Outerwear'];
  const styleOptions = ['All', 'Maxi', 'Midi', 'Mini', 'Bodycon', 'Slip', 'Corset', 'Cut-out', 'Ruched', 'Square Neck'];
  const sizeOptions = [
    { label: 'All Sizes', value: 'All' },
    { label: 'XS (UK 6)', value: 'XS' },
    { label: 'S (UK 8)', value: 'S' },
    { label: 'M (UK 10)', value: 'M' },
    { label: 'L (UK 12)', value: 'L' },
    { label: 'XL (UK 14)', value: 'XL' }
  ];
  const colourOptions = [
    { label: 'All Colours', value: 'All', hex: '#ffffff' },
    { label: 'Burgundy / Wine', value: 'Burgundy', hex: '#631422' },
    { label: 'Soft Pink / Rose', value: 'Soft Pink', hex: '#f7cad0' },
    { label: 'Brown Floral', value: 'Brown Floral', hex: '#7f5539' },
    { label: 'Midnight Black', value: 'Black', hex: '#111111' },
    { label: 'Champagne / Gold', value: 'Champagne', hex: '#f5ebe0' },
    { label: 'Sage Green', value: 'Sage Green', hex: '#94d2bd' },
    { label: 'Emerald Green', value: 'Emerald', hex: '#005f73' },
    { label: 'Ivory White', value: 'White', hex: '#f8f9fa' }
  ];
  const bodyFitOptions = ['All', 'Regular', 'Hourglass', 'Tall', 'Petite', 'Plus / Curvy'];
  const sortOptions = [
    { label: 'Relevance', value: 'relevance' },
    { label: 'Newest In', value: 'newest' },
    { label: 'Price: Low to High', value: 'price-low' },
    { label: 'Price: High to Low', value: 'price-high' },
    { label: 'Customer Rating', value: 'rating' }
  ];

  const priceRanges = [
    { label: 'All Prices', value: 'all' },
    { label: 'Under $50', value: '0-50' },
    { label: '$50 - $75', value: '50-75' },
    { label: '$75 - $100', value: '75-100' },
    { label: '$100+', value: '100+' }
  ];

  const fabricOptions = ['All', 'Silk Satin', 'Bandage Crepe', 'Ribbed Modal', 'Mesh Overlay', 'Tailored Wool'];

  // Toggle Dropdown
  const toggleDropdown = (name: string) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedCategoryFilter('All');
    setSelectedStyle('All');
    setSelectedSize('All');
    setSelectedColour('All');
    setSelectedBodyFit('All');
    setPriceRange('all');
    setSelectedFabric('All');
    setSearchQuery('');
    setSelectedCategory(null);
    setOpenDropdown(null);
  };

  // Active Filter Count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategoryFilter !== 'All') count++;
    if (selectedStyle !== 'All') count++;
    if (selectedSize !== 'All') count++;
    if (selectedColour !== 'All') count++;
    if (selectedBodyFit !== 'All') count++;
    if (priceRange !== 'all') count++;
    if (selectedFabric !== 'All') count++;
    if (selectedCategory && (selectedCategory === 'Summer' || selectedCategory === 'Occasion' || selectedCategory === 'Party' || selectedCategory === 'New In')) count++;
    return count;
  }, [selectedCategoryFilter, selectedStyle, selectedSize, selectedColour, selectedBodyFit, priceRange, selectedFabric, selectedCategory]);

  // Main Filtering Engine
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      // 1. Navigation Category / Collection filter
      if (selectedCategory) {
        const itemCats = Array.isArray(item.categories) ? item.categories.map(c => c.toLowerCase()) : [item.category.toLowerCase()];
        if (selectedCategory === 'New In') {
          if (!item.isNewArrival && !itemCats.includes('new in')) return false;
        } else if (selectedCategory === 'Summer') {
          if (!item.isSummer && !itemCats.includes('summer') && !item.collection?.toLowerCase().includes('summer')) return false;
        } else if (selectedCategory === 'Occasion') {
          if (!item.isOccasion && !itemCats.includes('occasion') && !item.collection?.toLowerCase().includes('occasion')) return false;
        } else if (selectedCategory === 'Party') {
          if (!item.isParty && !itemCats.includes('party') && !item.collection?.toLowerCase().includes('party')) return false;
        } else if (selectedCategory === 'Dresses') {
          if (!itemCats.some(c => c.includes('dress'))) return false;
        }
      }

      // 2. Category Dropdown
      if (selectedCategoryFilter !== 'All') {
        const cat = selectedCategoryFilter.toLowerCase();
        const itemCats = Array.isArray(item.categories) ? item.categories.map(c => c.toLowerCase()) : [item.category.toLowerCase()];
        const itemSub = item.subcategory?.toLowerCase() || '';
        
        const matchesCategory = itemCats.some(c => c === cat || c.includes(cat) || (cat === 'dresses' && c.includes('dress'))) ||
          itemSub.includes(cat);
        
        if (!matchesCategory) {
          if (cat === 'dresses' && !item.name.toLowerCase().includes('dress') && !item.name.toLowerCase().includes('gown')) return false;
          if (cat.includes('tops') && !itemCats.some(c => c.includes('top')) && !itemSub.includes('top')) return false;
          if (cat.includes('skirts') && !itemCats.some(c => c.includes('skirt')) && !itemSub.includes('skirt')) return false;
          if (!matchesCategory) return false;
        }
      }

      // 3. Style Dropdown
      if (selectedStyle !== 'All') {
        const s = selectedStyle.toLowerCase();
        const matchStyle = item.style?.toLowerCase() === s ||
          item.subcategory?.toLowerCase().includes(s) ||
          item.name.toLowerCase().includes(s);
        if (!matchStyle) return false;
      }

      // 4. Size Dropdown
      if (selectedSize !== 'All') {
        const hasSize = item.sizes.some((sz) => sz.size === selectedSize && sz.stock > 0);
        if (!hasSize) return false;
      }

      // 5. Colour Dropdown
      if (selectedColour !== 'All') {
        const c = selectedColour.toLowerCase();
        const matchCol = item.colour?.toLowerCase() === c ||
          item.name.toLowerCase().includes(c);
        if (!matchCol) return false;
      }

      // 6. Body Fit Dropdown
      if (selectedBodyFit !== 'All') {
        const bf = selectedBodyFit.toLowerCase();
        const matchBf = item.bodyFit?.toLowerCase() === bf ||
          item.details.fit.toLowerCase().includes(bf);
        if (!matchBf) return false;
      }

      // 7. Price Range
      if (priceRange !== 'all') {
        if (priceRange === '0-50' && item.price > 50) return false;
        if (priceRange === '50-75' && (item.price < 50 || item.price > 75)) return false;
        if (priceRange === '75-100' && (item.price < 75 || item.price > 100)) return false;
        if (priceRange === '100+' && item.price < 100) return false;
      }

      // 8. Fabric
      if (selectedFabric !== 'All') {
        if (!item.details.fabric.toLowerCase().includes(selectedFabric.toLowerCase())) return false;
      }

      // 9. Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.style && item.style.toLowerCase().includes(q)) ||
          (item.colour && item.colour.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      return b.reviewCount - a.reviewCount; // relevance
    });
  }, [
    products,
    selectedCategory,
    selectedCategoryFilter,
    selectedStyle,
    selectedSize,
    selectedColour,
    selectedBodyFit,
    priceRange,
    selectedFabric,
    searchQuery,
    sortBy
  ]);

  const pageTitle = selectedCategory ? selectedCategory.toUpperCase() : 'ALL STYLES & DRESSES';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
              SANI ATELIER KIGALI
            </span>
            {selectedCategory && (
              <>
                <span className="text-neutral-300">•</span>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-black">
                  {selectedCategory}
                </span>
              </>
            )}
          </div>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-normal tracking-tight text-neutral-950">
            {pageTitle}
          </h1>
        </div>

        <p className="text-xs text-neutral-500 font-medium">
          Showing <span className="font-bold text-neutral-900">{filteredProducts.length}</span> piece{filteredProducts.length === 1 ? '' : 's'}
          {searchQuery && ` for "${searchQuery}"`}
        </p>
      </div>

      {/* LUXURY FILTER BAR (MATCHING USER SCREENSHOT EXACTLY) */}
      <div ref={filterBarRef} className="relative z-30 mb-6 bg-white border-y border-neutral-200 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* LEFT: HORIZONTAL FILTER DROPDOWNS */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* 1. CATEGORY DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown('category')}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                  selectedCategoryFilter !== 'All'
                    ? 'border-black bg-neutral-50 text-black'
                    : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
                }`}
              >
                <span>Category{selectedCategoryFilter !== 'All' ? `: ${selectedCategoryFilter}` : ''}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'category' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'category' && (
                <div className="absolute left-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {categoryOptions.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategoryFilter(cat);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        selectedCategoryFilter === cat ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <span>{cat}</span>
                      {selectedCategoryFilter === cat && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. STYLE DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown('style')}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                  selectedStyle !== 'All'
                    ? 'border-black bg-neutral-50 text-black'
                    : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
                }`}
              >
                <span>Style{selectedStyle !== 'All' ? `: ${selectedStyle}` : ''}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'style' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'style' && (
                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {styleOptions.map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        setSelectedStyle(st);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        selectedStyle === st ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <span>{st}</span>
                      {selectedStyle === st && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. SIZE DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown('size')}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                  selectedSize !== 'All'
                    ? 'border-black bg-neutral-50 text-black'
                    : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
                }`}
              >
                <span>Size{selectedSize !== 'All' ? `: ${selectedSize}` : ''}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'size' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'size' && (
                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {sizeOptions.map((sz) => (
                    <button
                      key={sz.value}
                      onClick={() => {
                        setSelectedSize(sz.value);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        selectedSize === sz.value ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <span>{sz.label}</span>
                      {selectedSize === sz.value && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 4. COLOUR DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown('colour')}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                  selectedColour !== 'All'
                    ? 'border-black bg-neutral-50 text-black'
                    : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
                }`}
              >
                <span>Colour{selectedColour !== 'All' ? `: ${selectedColour}` : ''}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'colour' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'colour' && (
                <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {colourOptions.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => {
                        setSelectedColour(c.value);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        selectedColour === c.value ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {c.value !== 'All' && (
                          <span
                            className="w-3 h-3 rounded-full border border-neutral-300"
                            style={{ backgroundColor: c.hex }}
                          ></span>
                        )}
                        <span>{c.label}</span>
                      </div>
                      {selectedColour === c.value && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 5. BODY FIT DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown('bodyFit')}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                  selectedBodyFit !== 'All'
                    ? 'border-black bg-neutral-50 text-black'
                    : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
                }`}
              >
                <span>Body Fit{selectedBodyFit !== 'All' ? `: ${selectedBodyFit}` : ''}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'bodyFit' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'bodyFit' && (
                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {bodyFitOptions.map((bf) => (
                    <button
                      key={bf}
                      onClick={() => {
                        setSelectedBodyFit(bf);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        selectedBodyFit === bf ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <span>{bf}</span>
                      {selectedBodyFit === bf && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 6. SHOW MORE FILTERS TOGGLE */}
            <button
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-all ${
                showMoreFilters || priceRange !== 'all' || selectedFabric !== 'All'
                  ? 'bg-black text-white border-black'
                  : 'border-neutral-300 hover:border-neutral-500 text-neutral-800 bg-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showMoreFilters ? 'Hide more filters' : 'Show more filters'}</span>
            </button>

          </div>

          {/* RIGHT: SORT BY RELEVANCE DROPDOWN */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => toggleDropdown('sort')}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-neutral-300 hover:border-neutral-500 bg-white text-neutral-900 transition-all"
              >
                <span className="text-neutral-500 font-normal">Sort:</span>
                <span>{sortOptions.find((s) => s.value === sortBy)?.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === 'sort' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'sort' && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-neutral-200 py-2 z-50 animate-in fade-in">
                  {sortOptions.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => {
                        setSortBy(s.value);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs hover:bg-neutral-50 flex items-center justify-between ${
                        sortBy === s.value ? 'font-bold text-black bg-neutral-50' : 'text-neutral-700'
                      }`}
                    >
                      <span>{s.label}</span>
                      {sortBy === s.value && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* EXPANDABLE "SHOW MORE FILTERS" PANEL */}
        {showMoreFilters && (
          <div className="mt-4 pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-in fade-in">
            {/* Price range radio pills */}
            <div>
              <label className="text-xs font-bold text-neutral-900 block mb-2">Price Range</label>
              <div className="flex flex-wrap gap-2">
                {priceRanges.map((pr) => (
                  <button
                    key={pr.value}
                    onClick={() => setPriceRange(pr.value)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                      priceRange === pr.value
                        ? 'bg-black text-white border-black font-semibold'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500'
                    }`}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric */}
            <div>
              <label className="text-xs font-bold text-neutral-900 block mb-2">Fabric / Material</label>
              <div className="flex flex-wrap gap-2">
                {fabricOptions.map((fb) => (
                  <button
                    key={fb}
                    onClick={() => setSelectedFabric(fb)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                      selectedFabric === fb
                        ? 'bg-black text-white border-black font-semibold'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-500'
                    }`}
                  >
                    {fb}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset helper */}
            <div className="flex items-end justify-start sm:justify-end">
              <button
                onClick={clearAllFilters}
                className="flex items-center gap-1.5 text-xs text-neutral-600 hover:text-black font-semibold py-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          </div>
        )}

        {/* ACTIVE FILTER PILLS */}
        {activeFilterCount > 0 && (
          <div className="mt-3 pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Active:</span>

            {selectedCategory && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Collection: {selectedCategory}
                <button onClick={() => setSelectedCategory(null)} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCategoryFilter !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Category: {selectedCategoryFilter}
                <button onClick={() => setSelectedCategoryFilter('All')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedStyle !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Style: {selectedStyle}
                <button onClick={() => setSelectedStyle('All')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedSize !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Size: {selectedSize}
                <button onClick={() => setSelectedSize('All')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedColour !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Colour: {selectedColour}
                <button onClick={() => setSelectedColour('All')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedBodyFit !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Fit: {selectedBodyFit}
                <button onClick={() => setSelectedBodyFit('All')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {priceRange !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium">
                Price: {priceRanges.find((p) => p.value === priceRange)?.label}
                <button onClick={() => setPriceRange('all')} className="hover:text-black">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              onClick={clearAllFilters}
              className="text-xs text-red-600 hover:text-red-800 font-semibold underline ml-2"
            >
              Clear all
            </button>
          </div>
        )}

      </div>

      {/* 4-COLUMN PRODUCT GRID (MATCHING USER SCREENSHOT EXACTLY) */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-stone-50/60 rounded-3xl border border-stone-200">
          <Sparkles className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-serif-luxury text-neutral-900">No couture pieces found</h3>
          <p className="text-xs text-neutral-500 mt-1 mb-6 max-w-sm mx-auto">
            We could not find any garments matching your active filter criteria. Try clearing or expanding your selection.
          </p>
          <button
            onClick={clearAllFilters}
            className="px-8 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-neutral-800 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
