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
    product?.sizes[1]?.size || product?.sizes[0]?.size || 'S'
  );
  const [quantity, setQuantity] = useState(1);

  // Accordion states
  const [openAccordion, setOpenAccordion] = useState<{ [key: string]: boolean }>({
    description: true,
    shipping: false,
    fit: false
  });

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

  const toggleAccordion = (section: string) => {
    setOpenAccordion((prev) => ({ ...prev, [section]: !prev[section] }));
  };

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
        <div className="lg:col-span-5 flex flex-col justify-start">
          <div>
            {/* Category tag */}
            <span className="text-xs uppercase tracking-widest text-neutral-500 font-bold">
              {product.category} {product.subcategory ? `• ${product.subcategory}` : ''}
            </span>

            {/* Title */}
            <h1 className="font-serif-luxury text-2xl sm:text-3xl lg:text-4xl font-normal text-neutral-950 leading-tight mt-1">
              {product.name}
            </h1>

            {/* Price & Rating Row */}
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
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                  ({product.discountPercent}% OFF)
                </span>
              )}
            </div>

            {/* Reviews */}
            <div className="flex items-center gap-2 mt-2.5 pb-5 border-b border-neutral-200">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <span className="text-xs font-semibold text-neutral-600">
                ({product.reviewCount} verified reviews)
              </span>
              <span className="text-neutral-300">|</span>
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units)
              </span>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold tracking-wider uppercase text-neutral-900">
                  Size: <span className="font-semibold">{selectedSize}</span>
                </label>
                <button
                  onClick={() => toggleAccordion('fit')}
                  className="text-xs text-neutral-600 underline flex items-center gap-1 hover:text-black"
                >
                  <Ruler className="w-3.5 h-3.5" /> Size Guide
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSize(s.size)}
                    className={`py-3 text-xs font-bold uppercase transition-all border ${
                      selectedSize === s.size
                        ? 'bg-black text-white border-black shadow-sm'
                        : 'bg-white text-neutral-900 border-neutral-300 hover:border-black'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector & Add to Cart Row */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              {/* Quantity */}
              <div className="flex items-center border border-neutral-300 w-32 justify-between px-3 py-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-neutral-500 hover:text-black text-base font-bold"
                >
                  -
                </button>
                <span className="text-xs font-bold text-neutral-950">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-neutral-500 hover:text-black text-base font-bold"
                >
                  +
                </button>
              </div>

              {/* Add to Bag Button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 py-4 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all shadow-md active:scale-[0.99]"
              >
                ADD TO SHOPPING BAG
              </button>
            </div>

            {/* Direct Phone Order Banner */}
            <div className="mt-6 p-3.5 bg-neutral-50 border border-neutral-200 rounded-lg flex items-center justify-between text-xs text-neutral-700">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-neutral-800" />
                <span>Prefer phone order? Call Seller:</span>
              </div>
              <a
                href={`tel:${storeSettings.phonePrimary.replace(/[^0-9+]/g, '')}`}
                className="font-bold text-neutral-950 hover:underline"
              >
                {storeSettings.phonePrimary}
              </a>
            </div>

            {/* Guarantee Pills */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-neutral-200 text-center">
              <div className="flex flex-col items-center">
                <Truck className="w-4 h-4 text-neutral-700 mb-1" />
                <span className="text-[11px] font-bold text-neutral-900">Kigali Express</span>
                <span className="text-[10px] text-neutral-500">Same-Day Courier</span>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-neutral-700 mb-1" />
                <span className="text-[11px] font-bold text-neutral-900">100% Authentic</span>
                <span className="text-[10px] text-neutral-500">SANI Seller Certified</span>
              </div>
              <div className="flex flex-col items-center">
                <RotateCcw className="w-4 h-4 text-neutral-700 mb-1" />
                <span className="text-[11px] font-bold text-neutral-900">Easy Exchange</span>
                <span className="text-[10px] text-neutral-500">Within 3 Days</span>
              </div>
            </div>

            {/* COLLAPSIBLE ACCORDIONS */}
            <div className="mt-8 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {/* Description Accordion */}
              <div className="py-4">
                <button
                  onClick={() => toggleAccordion('description')}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-neutral-950"
                >
                  <span>Description & Details</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion.description ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion.description && (
                  <div className="pt-3 text-xs text-neutral-600 space-y-2.5 leading-relaxed">
                    <p>{product.description}</p>
                    <ul className="list-disc pl-4 space-y-1 text-neutral-700 pt-1">
                      <li><strong>Fabric:</strong> {product.details.fabric}</li>
                      <li><strong>Fit:</strong> {product.details.fit}</li>
                      <li><strong>Care Instructions:</strong> {product.details.care}</li>
                      <li><strong>SKU:</strong> {product.sku}</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Shipping & Delivery Accordion */}
              <div className="py-4">
                <button
                  onClick={() => toggleAccordion('shipping')}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-neutral-950"
                >
                  <span>Dispatch & Kigali Delivery</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion.shipping ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion.shipping && (
                  <div className="pt-3 text-xs text-neutral-600 space-y-2 leading-relaxed">
                    <p>
                      <strong>Kigali City:</strong> Same-day delivery via dedicated motorcycle express or atelier van. Free for orders over {formatPrice(storeSettings.freeShippingThresholdUSD)}.
                    </p>
                    <p>
                      <strong>Provinces:</strong> 24-48 hour regional dispatch across Rwanda.
                    </p>
                    <p>
                      <strong>Payment Confirmation:</strong> Pay via MTN MoMo ({storeSettings.momoMerchantCode}), Airtel Money, or Bank Transfer. Our team confirms within 15 minutes.
                    </p>
                  </div>
                )}
              </div>

              {/* Fit & Sizing Accordion */}
              <div className="py-4">
                <button
                  onClick={() => toggleAccordion('fit')}
                  className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-neutral-950"
                >
                  <span>Model Statistics & Fit Guide</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      openAccordion.fit ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion.fit && (
                  <div className="pt-3 text-xs text-neutral-600 space-y-2 leading-relaxed">
                    <p>
                      <strong>Model Measurements:</strong> {product.details.modelStats || 'Height: 175cm / 5\'9", Bust: 84cm, Waist: 62cm, Hips: 90cm'}
                    </p>
                    <p>
                      <strong>Fit Advice:</strong> Garment is cut to European luxury sizing. If you prefer a relaxed silhouette, we recommend sizing up.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Share link */}
            <div className="mt-6 flex items-center justify-between text-xs text-neutral-500">
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 hover:text-black transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share this design</span>
              </button>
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
