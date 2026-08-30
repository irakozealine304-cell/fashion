import React from 'react';
import { Heart, ArrowRight, RotateCw } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { useStore } from '../context/StoreContext';
import Swal from 'sweetalert2';

export const WishlistPage: React.FC = () => {
  const { wishlistIds, products, setActiveView, isRefreshing, refreshAllData } = useStore();

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (wishlistedProducts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-400">
          <Heart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-serif-luxury font-medium text-neutral-900">
          Your Wishlist is Empty
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto mt-2 mb-8 font-light">
          Tap the heart icon on any dress or fashion piece to save your favorites for later.
        </p>
        <button
          onClick={() => setActiveView('shop')}
          className="px-8 py-3.5 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-colors"
        >
          EXPLORE CATALOG
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
        <div>
          <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">
            Saved Favorites
          </span>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-medium text-neutral-950 uppercase mt-0.5">
            MY WISHLIST
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={async () => {
              await refreshAllData();
              Swal.fire({
                icon: 'success',
                title: 'Wishlist Synced',
                text: 'Updated stock and prices for all saved dresses.',
                timer: 1200,
                showConfirmButton: false,
                customClass: { popup: 'rounded-2xl font-sans' }
              });
            }}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
            title="Refresh wishlist items"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#d8611b]' : 'text-neutral-600'}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setActiveView('shop')}
            className="text-xs font-bold tracking-widest uppercase text-neutral-900 hover:text-neutral-600 underline flex items-center gap-1"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 mt-8">
        {wishlistedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
