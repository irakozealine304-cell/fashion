import React, { useState, useEffect } from 'react';
import {
  Star,
  Heart,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Truck,
  RotateCcw,
  ShieldCheck,
  Ruler,
  Share2,
  Check,
  Phone
} from 'lucide-react';
import Swal from 'sweetalert2';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductSlug,
    setSelectedProductSlug,
    formatPrice,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setActiveView,
    storeSettings
  } = useStore();

  // Locate the product by slug or default to first
  const product =
    products.find((p) => p.slug === selectedProductSlug) || products[0];

  const [activeImage, setActiveImage] = useState(product?.images[0] || '');
  const [selectedSize, setSelectedSize] = useState(
    product?.sizes[1]?.size || product?.sizes[0]?.size || 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'fit' | 'shipping' | 'reviews'>('description');

  useEffect(() => {
    if (product) {
      setActiveImage(product.images[0] || '');
      setSelectedSize(product.sizes[1]?.size || product.sizes[0]?.size || 'S');
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-medium">Product not found.</p>
        <button
          onClick={() => setActiveView('shop')}
          className="mt-4 px-6 py-2 bg-black text-white text-xs uppercase font-bold"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const isWish = isWishlisted(product.id);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Link copied to clipboard!',
      showConfirmButton: false,
      timer: 2000
    });
  };

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* BREADCRUMB NAVIGATION */}
      <nav className="flex items-center space-x-2 text-xs text-neutral-500 mb-8 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveView('home')}
          className="hover:text-black transition-colors"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <button
          onClick={() => {
            setActiveView('shop');
          }}
          className="hover:text-black transition-colors"
        >
          {product.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-neutral-900 font-semibold truncate max-w-[200px] sm:max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* MAIN TWO-COLUMN PRODUCT DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        {/* LEFT COLUMN: THUMBNAILS + LARGE MAIN IMAGE (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 sm:gap-6">
          {/* Vertical Thumbnails */}
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto sm:max-h-[680px] no-scrollbar">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`relative w-16 sm:w-20 aspect-[3/4] flex-shrink-0 rounded-none overflow-hidden border-2 transition-all ${
                  activeImage === img
                    ? 'border-black shadow-sm'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt={`${product.name} view ${idx + 1}`}
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>

          {/* Main Large Image */}
          <div className="flex-1 relative aspect-[3/4] bg-neutral-100 overflow-hidden group">
            <img
              key={activeImage}
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover object-top transition-all duration-500 ease-in-out animate-in fade-in zoom-in-95 group-hover:scale-105"
            />

            {/* Discount badge */}
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold tracking-widest px-2.5 py-1 uppercase">
                {product.discountPercent}% OFF
              </span>
            )}

            {/* Next / Previous Slide Buttons */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={() => {
                    const currentIndex = product.images.indexOf(activeImage);
                    const prevIndex = (currentIndex - 1 + product.images.length) % product.images.length;
                    setActiveImage(product.images[prevIndex]);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    const currentIndex = product.images.indexOf(activeImage);
                    const nextIndex = (currentIndex + 1) % product.images.length;
                    setActiveImage(product.images[nextIndex]);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md ${
                isWish
                  ? 'bg-black text-white'
                  : 'bg-white/80 text-neutral-900 hover:bg-white hover:scale-110'
              }`}
              aria-label="Save to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWish ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT SPECIFICATIONS & ACTIONS (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col justify-start space-y-6">
          <div>
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 leading-tight">
              {product.name}
            </h1>

            {/* Price & Rating Row */}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-500" />
                <span className="text-xs font-bold text-neutral-800">4.8</span>
                <span className="text-xs text-neutral-500 font-normal">({product.reviewCount} reviews)</span>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-3">
              <span className="text-2xl font-bold text-neutral-950">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-base text-neutral-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {product.discountPercent && (
                <span className="text-xs font-bold text-[#d8611b] bg-stone-100 px-2 py-0.5 rounded-sm">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {/* Dynamic Product Colour Specification */}
            {product.colour && (
              <div className="mt-6 pt-5 border-t border-neutral-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Garment Colour:</span>
                  <span className="text-xs font-bold text-neutral-800 px-3 py-1 bg-neutral-100 rounded border border-neutral-200">
                    {product.colour}
                  </span>
                </div>
              </div>
            )}

            {/* Dynamic Dress Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    Available Dress Sizes:
                  </label>
                  <span className="text-xs font-extrabold text-[#d8611b]">
                    {selectedSize ? `Selected: ${selectedSize}` : 'Please choose a size'}
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('fit')}
                  className="text-xs text-neutral-600 underline hover:text-black font-medium"
                >
                  Size Guide & Chart
                </button>
              </div>

              {/* Dynamic Size Buttons */}
              <div className="flex flex-wrap gap-2">
                {product.sizes && product.sizes.length > 0 ? (
                  product.sizes.map((s, idx) => {
                    const isSelected = selectedSize === s.size;
                    const inStock = s.stock > 0;
                    return (
                      <button
                        key={idx}
                        disabled={!inStock}
                        onClick={() => setSelectedSize(s.size)}
                        className={`min-w-[56px] px-3.5 py-2.5 text-xs font-bold uppercase transition-all rounded border flex flex-col items-center justify-center relative ${
                          isSelected
                            ? 'border-2 border-[#d8611b] text-[#d8611b] bg-white shadow-xs font-extrabold ring-2 ring-[#d8611b]/20'
                            : inStock
                            ? 'border-neutral-200 text-neutral-800 bg-neutral-50 hover:border-black hover:bg-white'
                            : 'border-neutral-200/60 bg-neutral-100 text-neutral-400 line-through cursor-not-allowed opacity-60'
                        }`}
                      >
                        <span>{s.size}</span>
                        {inStock ? (
                          <span className={`text-[9px] font-medium ${isSelected ? 'text-[#d8611b]' : 'text-neutral-500'}`}>
                            {s.stock <= 3 ? `Only ${s.stock}` : `${s.stock} left`}
                          </span>
                        ) : (
                          <span className="text-[8px] font-normal text-neutral-400">Sold out</span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  ['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`py-2.5 px-4 text-xs font-bold transition-all ${
                        selectedSize === s
                          ? 'border-2 border-[#d8611b] text-[#d8611b] font-bold bg-white'
                          : 'border border-neutral-200 text-neutral-800 bg-neutral-50 hover:border-black'
                      }`}
                    >
                      {s}
                    </button>
                  ))
                )}
              </div>

              {/* Selected Size Stock Banner */}
              {selectedSize && product.sizes && (
                <div className="mt-2.5 flex items-center gap-2 text-xs">
                  {(() => {
                    const currentSizeObj = product.sizes.find(s => s.size === selectedSize);
                    if (!currentSizeObj || currentSizeObj.stock === 0) {
                      return <span className="text-rose-600 font-semibold">⚠️ Size {selectedSize} is currently out of stock. Contact concierge for bespoke tailoring.</span>;
                    }
                    if (currentSizeObj.stock <= 3) {
                      return <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">⚡ High Demand: Only {currentSizeObj.stock} units left in Size {selectedSize}!</span>;
                    }
                    return <span className="text-emerald-700 font-medium">✓ Size {selectedSize} is ready for same-day dispatch in Rwanda ({currentSizeObj.stock} available).</span>;
                  })()}
                </div>
              )}
            </div>

            {/* Quantity & Buttons Row */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-900 mr-2">Quantity:</span>
                <div className="flex items-center border border-neutral-300 rounded bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-neutral-600 hover:text-black text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-neutral-950">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1.5 text-neutral-600 hover:text-black text-sm font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {/* ADD TO BAG Button */}
                <button
                  onClick={handleAddToCart}
                  className="py-3.5 px-4 bg-[#d8611b] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#c05618] transition-colors shadow-sm text-center"
                >
                  ADD TO BAG
                </button>

                {/* BUY NOW Button */}
                <button
                  onClick={() => {
                    handleAddToCart();
                    setActiveView('cart');
                  }}
                  className="py-3.5 px-4 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors shadow-sm text-center"
                >
                  BUY NOW
                </button>
              </div>
            </div>

            {/* Badges Bar */}
            <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-neutral-200 text-center text-xs">
              <div className="flex flex-col items-center p-2 rounded bg-neutral-50">
                <Truck className="w-4 h-4 text-[#d8611b] mb-1" />
                <span className="font-bold text-neutral-900 text-[11px]">Free Delivery</span>
                <span className="text-[10px] text-neutral-500">On orders over 50,000 RWF</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded bg-neutral-50">
                <RotateCcw className="w-4 h-4 text-[#d8611b] mb-1" />
                <span className="font-bold text-neutral-900 text-[11px]">Easy Returns</span>
                <span className="text-[10px] text-neutral-500">7 days return policy</span>
              </div>
              <div className="flex flex-col items-center p-2 rounded bg-neutral-50">
                <ShieldCheck className="w-4 h-4 text-[#d8611b] mb-1" />
                <span className="font-bold text-neutral-900 text-[11px]">Secure Payment</span>
                <span className="text-[10px] text-neutral-500">100% secure payment</span>
              </div>
            </div>

            {/* Perfect for tags */}
            <div className="mt-6 pt-4 border-t border-neutral-200">
              <span className="text-xs font-bold text-neutral-900 block mb-2">Perfect for:</span>
              <div className="flex flex-wrap gap-2">
                {['Party', 'Engagement', 'Evening Event', 'Wedding Guest', 'Birthday'].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 text-[11px] font-medium bg-neutral-100 text-neutral-700 rounded border border-neutral-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Phone order helper */}
            <div className="mt-6 p-3 bg-stone-50/50 border border-stone-200 rounded text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#d8611b]" />
                <span className="text-neutral-700">Need personal assistance? Call:</span>
              </div>
              <a href={`tel:${storeSettings.phonePrimary.replace(/[^0-9+]/g, '')}`} className="font-bold text-[#d8611b] hover:underline">
                {storeSettings.phonePrimary}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER TABBED CONTENT & COMPLETE THE LOOK */}
      <div className="mt-12 pt-8 border-t border-neutral-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT TABBED CONTENT (8 COLS) */}
        <div className="lg:col-span-8">
          <div className="flex items-center gap-6 border-b border-neutral-200 pb-3 overflow-x-auto no-scrollbar">
            {[
              { id: 'description', label: 'DESCRIPTION' },
              { id: 'details', label: 'DETAILS' },
              { id: 'fit', label: 'SIZE & FIT' },
              { id: 'shipping', label: 'SHIPPING & RETURNS' },
              { id: 'reviews', label: `REVIEWS (${product.reviewsList?.length || product.reviewCount || 18})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`text-xs font-bold tracking-wider uppercase whitespace-nowrap pb-1 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-[#d8611b] text-[#d8611b]'
                    : 'border-transparent text-neutral-500 hover:text-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6 text-xs text-neutral-600 leading-relaxed space-y-3">
            {activeTab === 'description' && (
              <div className="space-y-3">
                <p className="text-neutral-800 leading-relaxed font-normal text-sm">{product.description}</p>
                <div className="pt-2 border-t border-neutral-100 flex items-center gap-4 text-xs text-neutral-500">
                  <span>Category: <strong className="text-neutral-800">{product.category}</strong></span>
                  {product.colour && <span>Color: <strong className="text-neutral-800">{product.colour}</strong></span>}
                  {product.style && <span>Style: <strong className="text-neutral-800">{product.style}</strong></span>}
                </div>
              </div>
            )}
            {activeTab === 'details' && (
              <div className="space-y-2 text-sm">
                <p><strong className="text-neutral-900 font-semibold">Fabric Composition:</strong> {product.details?.fabric || 'Premium Crepe Jersey'}</p>
                <p><strong className="text-neutral-900 font-semibold">Garment Care:</strong> {product.details?.care || 'Dry clean or gentle cold hand wash'}</p>
                <p><strong className="text-neutral-900 font-semibold">Fit Contour:</strong> {product.details?.fit || 'Sculpted hourglass silhouette'}</p>
                <p><strong className="text-neutral-900 font-semibold">Boutique SKU:</strong> {product.sku}</p>
              </div>
            )}
            {activeTab === 'fit' && (
              <div className="space-y-2 text-sm">
                <p><strong className="text-neutral-900 font-semibold">Model Measurements:</strong> {product.details?.modelStats || "Model is 175cm / 5'9\", wearing size S"}</p>
                <p><strong className="text-neutral-900 font-semibold">Fit Guidance:</strong> {product.details?.fit || 'Cut true to boutique sizing. Fits snugly around bust and waist.'}</p>
                <p className="text-xs text-neutral-500 pt-2">Available sizes in stock: {product.sizes?.map(s => `${s.size} (${s.stock} left)`).join(', ')}</p>
              </div>
            )}
            {activeTab === 'shipping' && (
              <div className="space-y-2 text-sm">
                <p>{product.details?.shippingAndReturns || product.details?.delivery || 'Same-day express dispatch across Kigali City. 24-hour regional delivery across Rwanda provinces. Free 7-day hassle-free boutique returns & size exchanges.'}</p>
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className="font-bold text-neutral-900 text-sm">4.9 out of 5 stars</span>
                  <span className="text-xs text-neutral-500">({product.reviewsList?.length || product.reviewCount || 18} Verified Buyer Reviews)</span>
                </div>

                {product.reviewsList && product.reviewsList.length > 0 ? (
                  <div className="space-y-3 pt-2">
                    {product.reviewsList.map((rev, idx) => (
                      <div key={rev.id || idx} className="p-4 bg-white border border-neutral-200 rounded-xl space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-neutral-900 text-xs">{rev.author}</span>
                          <span className="text-[10px] text-neutral-400 font-mono">{rev.date}</span>
                        </div>
                        <div className="flex text-amber-400 text-xs">
                          {[...Array(rev.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                        <p className="text-xs text-neutral-700 italic pt-1">"{rev.comment}"</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    <div className="p-4 bg-white border border-neutral-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-900 text-xs">Aline K. (Kigali)</span>
                        <span className="text-[10px] text-neutral-400 font-mono">2 days ago</span>
                      </div>
                      <div className="flex text-amber-400 text-xs">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-neutral-700 italic pt-1">"The dress fits like a dream! The fabric drape is incredible and the color is vibrant."</p>
                    </div>
                    <div className="p-4 bg-white border border-neutral-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-900 text-xs">Marie U. (Kigali)</span>
                        <span className="text-[10px] text-neutral-400 font-mono">1 week ago</span>
                      </div>
                      <div className="flex text-amber-400 text-xs">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-xs text-neutral-700 italic pt-1">"Wore this dress to an evening gala in Kigali and received endless compliments. Exceptional quality!"</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: COMPLETE THE LOOK CARD (4 COLS) */}
        <div className="lg:col-span-4 bg-neutral-50 p-5 rounded border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Complete the look</h3>
            <button onClick={() => setActiveView('shop')} className="text-[11px] text-neutral-500 hover:text-black underline">View all</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-2.5 rounded border border-neutral-200 flex flex-col items-center text-center group cursor-pointer" onClick={() => setActiveView('shop')}>
              <img src="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=300&q=80" alt="Elegant Heels" className="w-full h-24 object-cover object-center rounded mb-2 group-hover:scale-105 transition-transform" />
              <span className="text-[11px] font-bold text-neutral-900">Elegant Heels</span>
              <span className="text-[10px] font-bold text-[#d8611b]">35,000 RWF</span>
            </div>
            <div className="bg-white p-2.5 rounded border border-neutral-200 flex flex-col items-center text-center group cursor-pointer" onClick={() => setActiveView('shop')}>
              <img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80" alt="Luxury Handbag" className="w-full h-24 object-cover object-center rounded mb-2 group-hover:scale-105 transition-transform" />
              <span className="text-[11px] font-bold text-neutral-900">Luxury Handbag</span>
              <span className="text-[10px] font-bold text-[#d8611b]">45,000 RWF</span>
            </div>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-neutral-200">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif-luxury text-xl sm:text-2xl font-normal text-neutral-950 uppercase tracking-wider">
              YOU MAY ALSO ADORE
            </h2>
            <button
              onClick={() => setActiveView('shop')}
              className="text-xs font-bold tracking-wider uppercase text-neutral-800 hover:text-black underline"
            >
              View Full Collection →
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
