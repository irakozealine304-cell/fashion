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
  const wishlisted = isWishlisted(product.id);

  const handleProductClick = () => {
    setSelectedProductSlug(product.slug);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryImage = product.images[0] || '';
  const hoverImage = product.images[1] || product.images[0] || '';

  return (
    <div
      className="group relative flex flex-col bg-white rounded-none transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* IMAGE CONTAINER WITH HOVER IMAGE SWAP & ACTIONS */}
      <div
        onClick={handleProductClick}
        className="relative aspect-[4/3] xl:aspect-[3/2] w-full overflow-hidden bg-[#fbf9f4] cursor-pointer"
      >
        {/* Primary Image */}
        <img
          src={primaryImage}
          alt={product.name}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ease-out ${
            isHovered && product.images.length > 1
              ? 'opacity-0 scale-105'
              : 'opacity-100 scale-100 group-hover:scale-105'
          }`}
        />

        {/* Hover Secondary Image (Swaps seamlessly on hover) */}
        {product.images.length > 1 && (
          <img
            src={hoverImage}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ease-out ${
              isHovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* DISCOUNT BADGE */}
        {product.discountPercent && product.discountPercent > 0 && (
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            <span className="bg-[#d8611b] text-white text-[10px] font-bold tracking-wider px-2 py-0.5 uppercase shadow-sm text-center">
              SALE
            </span>
            <span className="bg-white text-black text-[10px] font-bold tracking-wider px-2 py-0.5 uppercase shadow-sm">
              -{product.discountPercent}%
            </span>
          </div>
        )}

        {/* NEW ARRIVAL BADGE */}
        {product.isNewArrival && (!product.discountPercent || product.discountPercent === 0) && (
          <span className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold tracking-wider px-2 py-0.5 uppercase z-10 shadow-sm">
            NEW
          </span>
        )}

        {/* WISHLIST HEART BUTTON */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 p-1.5 transition-all duration-200 z-10 hover:scale-110"
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-5 h-5 ${wishlisted ? 'fill-black text-black' : 'text-neutral-400 stroke-[1.5]'}`} />
        </button>

        {/* HOVER QUICK ACTIONS BAR */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="flex-1 py-2.5 bg-white/95 backdrop-blur-sm hover:bg-white text-black text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleProductClick();
            }}
            className="p-2.5 bg-black text-white hover:bg-neutral-800 shadow-md transition-all"
            title="View Details"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="pt-3 pb-2 flex flex-col flex-1">
        {/* Title */}
        <h3
          onClick={handleProductClick}
          className="text-sm font-medium text-neutral-900 line-clamp-1 hover:text-neutral-600 transition-colors cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Price Row */}
        <div className="flex items-center gap-2 mt-1">
          {product.originalPrice && product.originalPrice > product.price ? (
            <>
              <span className="text-sm text-neutral-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="text-sm font-bold text-[#d8611b]">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-neutral-950">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Mock Color Swatches */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="w-3.5 h-3.5 rounded-full bg-black border border-neutral-200 cursor-pointer"></div>
          <div className="w-3.5 h-3.5 rounded-full bg-[#d8611b] border border-neutral-200 cursor-pointer"></div>
          <div className="w-3.5 h-3.5 rounded-full bg-neutral-200 border border-neutral-300 cursor-pointer"></div>
        </div>
      </div>
    </div>
  );
};
