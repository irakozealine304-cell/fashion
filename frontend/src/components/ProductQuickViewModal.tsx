import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import React, { useState } from 'react';
import { X, Star, Heart, Check, ShieldCheck, Truck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ProductQuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    formatPrice,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setActiveView,
    setSelectedProductSlug,
    storeSettings
  } = useStore();

  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('S');
  const [quantity, setQuantity] = useState<number>(1);

  const availableImages = (quickViewProduct?.images || []).filter(img => img && img.trim().length > 0);
  const displayImages = availableImages.length > 0 ? availableImages : [FB_MAN_AVATAR];

  React.useEffect(() => {
    if (quickViewProduct) {
      setSelectedImage(getSafeImageUrl(displayImages[0]));
      setSelectedSize(quickViewProduct.sizes[0]?.size || 'S');
      setQuantity(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isWish = isWishlisted(quickViewProduct.id);

  const handleAddToCart = () => {
    addToCart(quickViewProduct, selectedSize, quantity);
    setQuickViewProduct(null);
  };

  const handleGoToFullDetails = () => {
    setSelectedProductSlug(quickViewProduct.slug);
    setActiveView('product');
    setQuickViewProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div
        className="relative bg-white max-w-4xl w-full rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-neutral-100 text-neutral-800 transition-colors shadow-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT IMAGE GALLERY */}
        <div className="p-6 bg-neutral-50 flex flex-col items-center justify-center">
          <div className="relative aspect-[3/4] w-full max-w-sm rounded-xl overflow-hidden shadow-md bg-white group">
            <img
              key={selectedImage}
              src={getSafeImageUrl(selectedImage)}
              alt={quickViewProduct.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
              }}
              className="w-full h-full object-cover object-top transition-all duration-500 ease-in-out animate-in fade-in zoom-in-95"
            />

            {displayImages.length > 1 && (
              <>
                <button
                  onClick={() => {
                    const idx = displayImages.indexOf(selectedImage);
                    const prev = (idx - 1 + displayImages.length) % displayImages.length;
                    setSelectedImage(displayImages[prev]);
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const idx = displayImages.indexOf(selectedImage);
                    const next = (idx + 1) % displayImages.length;
                    setSelectedImage(displayImages[next]);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {displayImages.length > 1 && (
            <div className="flex items-center gap-2 mt-4 overflow-x-auto py-1">
              {displayImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-14 h-16 rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${
                    selectedImage === img
                      ? 'border-black shadow-sm'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getSafeImageUrl(img)}
                    alt=""
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT DETAILS (NO COLOR SWATCHES) */}
        <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[85vh]">
          <div>
            <span className="text-xs uppercase tracking-widest text-neutral-500 font-semibold">
              {quickViewProduct.category} {quickViewProduct.subcategory ? `• ${quickViewProduct.subcategory}` : ''}
            </span>
            <h2 className="text-2xl font-serif-luxury font-medium text-neutral-950 mt-1">
              {quickViewProduct.name}
            </h2>

            {/* Price & Rating */}
            <div className="flex items-center justify-between mt-3 pb-4 border-b border-neutral-100">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-neutral-900">
                    {formatPrice(quickViewProduct.price + (quickViewProduct.price * 0.18) + (quickViewProduct.price * 0.03))}
                  </span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-base text-neutral-400 line-through">
                      {formatPrice(quickViewProduct.originalPrice + (quickViewProduct.originalPrice * 0.18) + (quickViewProduct.originalPrice * 0.03))}
                    </span>
                  )}
                  {quickViewProduct.discountPercent && (
                    <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      {quickViewProduct.discountPercent}% OFF
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-neutral-500 font-medium">
                  Includes {formatPrice(quickViewProduct.price)} (Base) + 18% VAT ({formatPrice(quickViewProduct.price * 0.18)})
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs text-neutral-700">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="font-semibold ml-1">({quickViewProduct.reviewCount})</span>
              </div>
            </div>

            {/* Dynamic Dress Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-neutral-900 tracking-wider uppercase">
                  Select Dress Size
                </label>
                <span className="text-[11px] font-bold text-[#d8611b]">
                  {selectedSize ? `Size: ${selectedSize}` : 'Choose a size'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.sizes && quickViewProduct.sizes.length > 0 ? (
                  quickViewProduct.sizes.map((s, idx) => {
                    const isSelected = selectedSize === s.size;
                    const inStock = s.stock > 0;
                    return (
                      <button
                        key={idx}
                        disabled={!inStock}
                        onClick={() => setSelectedSize(s.size)}
                        className={`min-w-[48px] px-3 py-2 text-xs font-bold uppercase transition-all rounded-md border flex flex-col items-center justify-center ${
                          isSelected
                            ? 'bg-black text-white border-black shadow-sm ring-2 ring-black/20'
                            : inStock
                            ? 'bg-white text-neutral-800 border-neutral-300 hover:border-black'
                            : 'bg-neutral-100 text-neutral-400 border-neutral-200 line-through cursor-not-allowed'
                        }`}
                      >
                        <span>{s.size}</span>
                        {inStock && s.stock <= 3 && (
                          <span className={`text-[8px] ${isSelected ? 'text-amber-300' : 'text-amber-600'}`}>
                            {s.stock} left
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  ['XS', 'S', 'M', 'L', 'XL'].map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-2 text-xs font-bold uppercase transition-all rounded-md border ${
                        selectedSize === s
                          ? 'bg-black text-white border-black shadow-sm'
                          : 'bg-white text-neutral-800 border-neutral-300 hover:border-black'
                      }`}
                    >
                      {s}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-5 flex items-center gap-4">
              <label className="text-xs font-bold text-neutral-900 tracking-wider uppercase">
                Quantity:
              </label>
              <div className="flex items-center border border-neutral-300 rounded-md">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 text-sm font-semibold hover:bg-neutral-100"
                >
                  -
                </button>
                <span className="px-4 py-1 text-sm font-bold min-w-[32px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1 text-sm font-semibold hover:bg-neutral-100"
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick stock status */}
            <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>In Stock at Kigali Boutique ({quickViewProduct.stock} available)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-neutral-100 space-y-3">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3.5 bg-black text-white text-xs font-bold tracking-[0.15em] uppercase hover:bg-neutral-800 transition-colors rounded-none shadow-md"
              >
                ADD TO BAG
              </button>
              <button
                onClick={() => toggleWishlist(quickViewProduct.id)}
                className={`p-3.5 border border-neutral-300 hover:border-black transition-colors ${
                  isWish ? 'bg-black text-white border-black' : 'text-neutral-800'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWish ? 'fill-white' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleGoToFullDetails}
              className="w-full text-center text-xs font-semibold text-neutral-600 hover:text-black underline transition-colors"
            >
              View Full Product Specifications →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
