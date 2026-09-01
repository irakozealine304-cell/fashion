import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import React, { useState } from 'react';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    formatPrice,
    toggleWishlist,
    isWishlisted,
    setActiveView,
    setSelectedProductSlug,
    setQuickViewProduct
  } = useStore();

  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hoverImageLoaded, setHoverImageLoaded] = useState(false);
  const wishlisted = isWishlisted(product.id);

  const handleProductClick = () => {
    setSelectedProductSlug(product.slug);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const availableImages = (product.images || []).filter(img => img && img.trim().length > 0);
  const primaryImage = availableImages.length > 0 ? getSafeImageUrl(availableImages[0]) : FB_MAN_AVATAR;
  const hoverImage = availableImages.length > 1 ? getSafeImageUrl(availableImages[1]) : primaryImage;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative flex flex-col bg-white rounded-xl transition-all duration-300 hover:shadow-sm"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* IMAGE CONTAINER WITH HOVER IMAGE SWAP & INSTAGRAM-STYLE LOADING SKELETON */}
      <div
        onClick={handleProductClick}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-neutral-100 cursor-pointer flex items-center justify-center p-2.5"
      >
        {/* Shimmer / Skeleton Loader while image is loading */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 animate-pulse rounded-xl" />
        )}

        {/* Primary Image */}
        <img
          src={primaryImage}
          alt={product.name}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
          }}
          className={`absolute inset-0 h-full w-full object-contain object-center p-2 transition-all duration-700 ease-out ${
            !imageLoaded ? 'opacity-0 scale-95' : imageLoaded && isHovered && availableImages.length > 1
              ? 'opacity-0 scale-105'
              : 'opacity-100 scale-100 group-hover:scale-105'
          }`}
        />

        {/* Hover Secondary Image (Swaps seamlessly on hover) */}
        {availableImages.length > 1 && (
          <img
            src={hoverImage}
            alt={`${product.name} alternate view`}
            onLoad={() => setHoverImageLoaded(true)}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
            }}
            className={`absolute inset-0 h-full w-full object-contain object-center p-2 transition-all duration-700 ease-out ${
              isHovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* DISCOUNT BADGE */}
        {product.discountPercent && product.discountPercent > 0 && (
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            <span className="bg-[#ea580c] text-white text-[10px] font-bold tracking-wider px-2 py-0.5 uppercase shadow-xs rounded-md text-center">
              SALE
            </span>
            <span className="bg-white/95 backdrop-blur-xs text-neutral-900 text-[10px] font-extrabold tracking-wider px-2 py-0.5 uppercase shadow-xs rounded-md">
              -{product.discountPercent}%
            </span>
          </div>
        )}

        {/* NEW ARRIVAL BADGE */}
        {product.isNewArrival && (!product.discountPercent || product.discountPercent === 0) && (
          <span className="absolute top-3 left-3 bg-neutral-900 text-white text-[10px] font-bold tracking-wider px-2.5 py-0.5 uppercase z-10 shadow-xs rounded-md">
            NEW
          </span>
        )}

        {/* WISHLIST HEART BUTTON */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-xs transition-all duration-200 z-10 hover:scale-110 hover:bg-white"
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : 'text-neutral-600 stroke-[2]'}`} />
        </button>

        {/* HOVER QUICK ACTIONS BAR */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
          <button
            id={`quickview-btn-${product.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="flex-1 py-2.5 bg-white/95 backdrop-blur-sm hover:bg-white text-neutral-900 text-[11px] font-bold tracking-wider uppercase rounded-lg flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
          <button
            id={`details-btn-${product.id}`}
            onClick={(e) => {
              e.stopPropagation();
              handleProductClick();
            }}
            className="p-2.5 bg-neutral-900 text-white hover:bg-black rounded-lg shadow-md transition-all"
            title="View Details"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="pt-3 pb-1 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            {product.category}
          </span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-[10px] font-bold text-amber-600">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          onClick={handleProductClick}
          className="text-sm font-semibold text-neutral-900 line-clamp-1 hover:text-neutral-600 transition-colors cursor-pointer leading-snug"
        >
          {product.name}
        </h3>

        {/* Price Row */}
        <div className="flex items-center gap-2 mt-1.5">
          {product.originalPrice && product.originalPrice > product.price ? (
            <>
              <span className="text-xs text-neutral-400 line-through font-medium">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="text-sm font-bold text-[#ea580c]">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-neutral-900">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* AVAILABLE DRESS SIZES ROW */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-neutral-100 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
              {product.sizes.map((s, sIdx) => {
                const inStock = s.stock > 0;
                return (
                  <button
                    key={sIdx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProductSlug(product.slug);
                      setActiveView('product');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    title={inStock ? `Size ${s.size} (${s.stock} in stock)` : `Size ${s.size} (Sold Out)`}
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded border transition-all ${
                      inStock
                        ? 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-black hover:bg-black hover:text-white'
                        : 'border-neutral-100 bg-neutral-100/60 text-neutral-400 line-through cursor-not-allowed'
                    }`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] text-neutral-400 font-medium whitespace-nowrap">
              {product.sizes.filter(s => s.stock > 0).length} Sizes
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
