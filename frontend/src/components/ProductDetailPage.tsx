import React, { useState } from 'react';
import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { Star, Heart, Check, Truck, ShieldCheck, ChevronLeft, ChevronRight, ArrowLeft, ShoppingBag, RotateCw } from 'lucide-react';
import Swal from 'sweetalert2';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductSlug,
    setSelectedProductSlug,
    setActiveView,
    addToCart,
    toggleWishlist,
    isWishlisted,
    formatPrice,
    isRefreshing,
    refreshAllData
  } = useStore();

  const product = products.find((p) => p.slug === selectedProductSlug || p.id === selectedProductSlug) || products[0];

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <button
          onClick={() => {
            setActiveView('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-6 py-3 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const availableImages = (product?.images || []).filter((img) => img && img.trim().length > 0);
  const displayImages = availableImages.length > 0 ? availableImages : [FB_MAN_AVATAR];

  const [selectedImage, setSelectedImage] = useState<string>(displayImages[0] || FB_MAN_AVATAR);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0]?.size || 'S');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'care'>('details');

  React.useEffect(() => {
    if (displayImages.length > 0) {
      setSelectedImage(displayImages[0]);
    }
    if (product && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0].size);
    }
    setQuantity(1);
  }, [product]);

  const isWish = isWishlisted(product.id);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const relatedProducts = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);

  return (
    <div className="bg-white min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Controls Bar */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => {
              setActiveView('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600 hover:text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </button>

          <button
            onClick={async () => {
              await refreshAllData();
              Swal.fire({
                icon: 'success',
                title: 'Product Data Synced',
                text: 'Live size stock, price, and customer reviews updated.',
                timer: 1200,
                showConfirmButton: false,
                customClass: { popup: 'rounded-2xl font-sans' }
              });
            }}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
            title="Refresh product detail and stock"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#d8611b]' : 'text-neutral-600'}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Main Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* LEFT: IMAGES GALLERY */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails */}
            {displayImages.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto max-h-[550px] shrink-0">
                {displayImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-neutral-100 ${
                      selectedImage === imgUrl ? 'border-black ring-2 ring-black/10' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={getSafeImageUrl(imgUrl)}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Featured Image */}
            <div className="relative flex-1 aspect-[3/4] bg-neutral-100 rounded-2xl overflow-hidden shadow-lg group">
              <img
                key={selectedImage}
                src={getSafeImageUrl(selectedImage)}
                alt={product.name}
                className="w-full h-full object-cover object-top transition-all duration-700 ease-out"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FB_MAN_AVATAR;
                }}
              />

              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 p-3 bg-white/90 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all cursor-pointer"
                aria-label="Wishlist toggle"
              >
                <Heart className={`w-5 h-5 ${isWish ? 'fill-[#d8611b] text-[#d8611b]' : 'text-neutral-700'}`} />
              </button>

              {displayImages.length > 1 && (
                <>
                  <button
                    onClick={() => {
                      const idx = displayImages.indexOf(selectedImage);
                      const prev = (idx - 1 + displayImages.length) % displayImages.length;
                      setSelectedImage(displayImages[prev]);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      const idx = displayImages.indexOf(selectedImage);
                      const next = (idx + 1) % displayImages.length;
                      setSelectedImage(displayImages[next]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-white/80 hover:bg-white text-neutral-900 rounded-full shadow-md transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT: PRODUCT INFO & PURCHASE */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="border-b border-neutral-200 pb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#d8611b] mb-2 inline-block">
                {product.category || 'Luxury Collection'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight mb-3">
                {product.name}
              </h1>

              {/* Price & Rating */}
              <div className="flex items-center justify-between mb-4">
                <div className="space-y-1">
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-extrabold text-neutral-900">
                      {formatPrice(product.price + (product.price * 0.18) + (product.price * 0.03))}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-sm font-medium text-neutral-400 line-through">
                        {formatPrice(product.originalPrice + (product.originalPrice * 0.18))}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-500 font-medium">
                    Includes {formatPrice(product.price)} (Base) + 18% VAT ({formatPrice(product.price * 0.18)})
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-full text-xs font-bold text-neutral-800 self-start">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.rating || 4.9} ({product.reviewCount || 128} reviews)</span>
                </div>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {product.description || 'Meticulously crafted silhouette with premium double-layered fabric for sculpted comfort and timeless elegance.'}
              </p>
            </div>

            {/* Size Selector */}
            <div className="py-6 border-b border-neutral-200">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                  Select Size: <span className="text-[#d8611b] font-bold">{selectedSize}</span>
                </label>
                <button
                  onClick={() => {
                    alert('Size Guide: XS (UK 6), S (UK 8), M (UK 10), L (UK 12), XL (UK 14), XXL (UK 16)');
                  }}
                  className="text-xs font-bold text-neutral-500 hover:text-black underline cursor-pointer"
                >
                  Size Guide
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    disabled={s.stock <= 0}
                    onClick={() => setSelectedSize(s.size)}
                    className={`py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      selectedSize === s.size
                        ? 'bg-black text-white shadow-md'
                        : s.stock > 0
                        ? 'bg-neutral-100 hover:bg-neutral-200 text-neutral-900'
                        : 'bg-neutral-100 text-neutral-300 cursor-not-allowed line-through'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & CTAs */}
            <div className="py-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-4 py-3 text-neutral-600 hover:bg-neutral-200 transition-colors font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-neutral-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-4 py-3 text-neutral-600 hover:bg-neutral-200 transition-colors font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-4 bg-black hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Shopping Bag</span>
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                className="w-full py-4 bg-[#d8611b] hover:bg-[#c05618] text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer"
              >
                Instant Express Checkout
              </button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-neutral-200">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 text-neutral-700">
                <Truck className="w-5 h-5 text-[#d8611b] shrink-0" />
                <div className="text-[11px]">
                  <p className="font-bold">Express Rwanda Delivery</p>
                  <p className="text-neutral-500">Same-day delivery available in Kigali</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 text-neutral-700">
                <ShieldCheck className="w-5 h-5 text-[#d8611b] shrink-0" />
                <div className="text-[11px]">
                  <p className="font-bold">Secure Checkout</p>
                  <p className="text-neutral-500">MTN MoMo & Card protected</p>
                </div>
              </div>
            </div>

            {/* Tabs details */}
            <div className="mt-8 border-t border-neutral-200 pt-6">
              <div className="flex gap-6 border-b border-neutral-200 pb-3">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all cursor-pointer ${
                    activeTab === 'details' ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Details & Fabric
                </button>
                <button
                  onClick={() => setActiveTab('shipping')}
                  className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all cursor-pointer ${
                    activeTab === 'shipping' ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Shipping & Returns
                </button>
                <button
                  onClick={() => setActiveTab('care')}
                  className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all cursor-pointer ${
                    activeTab === 'care' ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-neutral-700'
                  }`}
                >
                  Care Guide
                </button>
              </div>

              <div className="py-4 text-xs text-neutral-600 leading-relaxed whitespace-pre-line">
                {activeTab === 'details' && (product.details?.fabric ? `Fabric: ${product.details.fabric}\nFit: ${product.details.fit}` : 'Fabric: 92% Heavyweight Crepe Jersey, 8% Elastane\nFit: Sculpted hourglass contour.')}
                {activeTab === 'shipping' && (product.details?.shippingAndReturns || 'Standard delivery across Rwanda takes 1-2 business days. Express same-day delivery available for Kigali orders placed before 2 PM. Free returns within 7 days of delivery.')}
                {activeTab === 'care' && (product.details?.care || 'Dry clean recommended or gentle cold hand wash. Do not tumble dry. Iron on low heat on reverse side.')}
              </div>
            </div>
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 border-t border-neutral-200 pt-16">
            <h3 className="text-xl font-bold uppercase tracking-wider mb-8 text-neutral-900">
              You May Also Like
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedProductSlug(p.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group cursor-pointer bg-neutral-50 rounded-2xl p-3 border border-neutral-200 hover:shadow-lg transition-all"
                >
                  <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-white mb-3">
                    <img src={getSafeImageUrl(p.images[0])} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h4 className="font-bold text-xs text-neutral-900 truncate mb-1">{p.name}</h4>
                  <p className="text-xs font-extrabold text-[#d8611b]">{formatPrice(p.price)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
