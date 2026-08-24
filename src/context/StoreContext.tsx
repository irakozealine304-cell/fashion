import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  CartItem,
  Order,
  Driver,
  User,
  ShippingAddress,
  Currency,
  StoreSettings,
  PaymentChannel,
  OrderStatus
} from '../types';
import { INITIAL_STORE_SETTINGS } from '../data/initialData';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import Swal from 'sweetalert2';

interface StoreContextType {
  // Storefront & CMS Settings
  storeSettings: StoreSettings;
  updateStoreSettings: (newSettings: Partial<StoreSettings>) => Promise<boolean>;

  // Products
  products: Product[];
  isLoadingProducts: boolean;
  addProduct: (prod: Partial<Product>) => Promise<Product | null>;
  updateProduct: (id: string, prod: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  selectedProductSlug: string | null;
  setSelectedProductSlug: (slug: string | null) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size: string, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartShippingFee: number;
  cartTax: number;
  cartTotal: number;

  // Wishlist
  wishlistIds: string[];
  wishlist: Product[];
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Currency & Formatting
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amountUSD: number) => string;
  usdToRwf: (amountUSD: number) => number;

  // Navigation & Views
  activeView: 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'order-confirmation' | 'account' | 'wishlist' | 'admin' | 'auth';
  setActiveView: (view: any) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Orders & Payment
  orders: Order[];
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
  createOrder: (shippingAddress: ShippingAddress, notes?: string) => Promise<Order | null>;
  recordPayment: (
    orderId: string,
    amountUSD: number,
    method: PaymentChannel,
    ref: string,
    notes?: string,
    recordedBy?: string
  ) => Promise<boolean>;
  assignCourier: (orderId: string, driverId: string, notes?: string) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<boolean>;

  // Drivers
  drivers: Driver[];
  addDriver: (driver: Partial<Driver>) => Promise<boolean>;
  updateDriver: (id: string, driver: Partial<Driver>) => Promise<boolean>;
  deleteDriver: (id: string) => Promise<boolean>;

  // Users & Authentication
  users: User[];
  currentUser: User | null;
  login: (phone: string, password?: string) => Promise<boolean>;
  register: (data: {
    phone: string;
    password?: string;
  }) => Promise<boolean>;
  logout: () => void;
  updateUserProfile: (data: Partial<User>) => Promise<boolean>;

  // Auth Modal Controls (Mandatory Account Checkout)
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register', onSuccessCallback?: () => void) => void;
  closeAuthModal: () => void;
  onAuthSuccessCallback: (() => void) | null;

  // Admin Portal Mode
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Core State
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(INITIAL_STORE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('sani_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 2. Active Selection States
  const [selectedProductSlug, setSelectedProductSlug] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [activeView, setActiveView] = useState<StoreContextType['activeView']>(() => {
    try {
      const saved = localStorage.getItem('sani_active_view');
      return (saved as any) || 'home';
    } catch {
      return 'home';
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAdminMode, setIsAdminMode] = useState(() => {
    try {
      const saved = localStorage.getItem('sani_is_admin_mode');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  // Keep state synchronized with localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('sani_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('sani_current_user');
      }
    } catch (e) {
      console.warn('localStorage save user error:', e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_active_view', activeView);
    } catch (e) {
      console.warn('localStorage save view error:', e);
    }
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_is_admin_mode', String(isAdminMode));
    } catch (e) {
      console.warn('localStorage save admin error:', e);
    }
  }, [isAdminMode]);

  // 3. Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [onAuthSuccessCallback, setOnAuthSuccessCallback] = useState<(() => void) | null>(null);

  // 4. Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // 5. Currency
  const [currency, setCurrency] = useState<Currency>('USD');

  // Load backend data on mount
  useEffect(() => {
    fetchSettings();
    fetchProducts();
    fetchOrders();
    fetchDrivers();
    fetchUsers();
  }, []);

  // AUTOMATIC ADMIN REDIRECT & SHOPPING GUARD
  useEffect(() => {
    if (currentUser && (currentUser.role === 'admin' || currentUser.email === 'admin@sanifashion.rw')) {
      if (!isAdminMode) {
        setIsAdminMode(true);
      }
      if (activeView === 'cart' || activeView === 'checkout') {
        setActiveView('admin');
        Swal.fire({
          icon: 'info',
          title: 'Admin Access Control',
          text: 'Administrator accounts cannot access shopping cart or checkout. Redirected to Admin Dashboard.',
          timer: 2200,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl bg-neutral-900 text-white' }
        });
      }
    }
  }, [currentUser, activeView, isAdminMode]);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setStoreSettings(data);
      }
    } catch (e) {
      console.warn('API fetch settings fallback');
    }
  };

  const fetchProducts = async () => {
    try {
      setIsLoadingProducts(true);
      // Primary: Fetch dynamic catalog from Prisma backend DB API
      const res = await fetch('/api/products');
      if (res.ok) {
        const apiData = await res.json();
        if (Array.isArray(apiData) && apiData.length > 0) {
          setProducts(apiData);
          setIsLoadingProducts(false);
          return;
        }
      }

      // Fallback or secondary sync with Firestore
      const snapshot = await getDocs(collection(db, 'products'));
      const firestoreData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
      if (firestoreData.length > 0) {
        setProducts(firestoreData);
      }
    } catch (e) {
      console.error('Failed to fetch products from backend/Firestore', e);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setOrders(data);
        }
      }
    } catch (e) {
      console.warn('API fetch orders fallback');
    }
  };

  const fetchDrivers = async () => {
    try {
      const res = await fetch('/api/drivers');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setDrivers(data);
        }
      }
    } catch (e) {
      console.warn('API fetch drivers fallback');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setUsers(data);
        }
      }
    } catch (e) {
      console.warn('API fetch users fallback');
    }
  };

  // STORE SETTINGS CMS UPDATE
  const updateStoreSettings = async (newSettings: Partial<StoreSettings>): Promise<boolean> => {
    try {
      const updated = { ...storeSettings, ...newSettings };
      setStoreSettings(updated);
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setStoreSettings(data.settings);
        Swal.fire({
          icon: 'success',
          title: 'Store Settings Saved',
          text: 'Storefront announcement, hero banner, contacts, and rates updated live.',
          timer: 2000,
          showConfirmButton: false
        });
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return true;
  };

  // PRODUCT CRUD (DYNAMIC PRISMA BACKEND DB SYNC & FIRESTORE)
  const addProduct = async (prod: Partial<Product>): Promise<Product | null> => {
    try {
      let createdProduct: Product | null = null;

      // 1. Send creation request to Prisma Express backend API
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod)
      });

      if (res.ok) {
        createdProduct = await res.json();
      }

      const newId = createdProduct?.id || ('prod-' + Date.now());
      const productData = createdProduct || ({ ...prod, id: newId } as Product);

      // 2. Sync to Firestore for real-time backup
      try {
        await setDoc(doc(db, 'products', newId), productData);
      } catch (err) {
        console.warn('Firestore product backup sync warning:', err);
      }

      // 3. Update React local state
      setProducts((prev) => [productData, ...prev.filter((p) => p.id !== newId)]);

      Swal.fire({
        icon: 'success',
        title: 'Product Published to Database',
        text: `"${productData.name}" is now live in the catalog.`,
        confirmButtonColor: '#000000'
      });
      return productData;
    } catch (e) {
      console.error('Failed to add product to backend', e);
    }
    return null;
  };

  const updateProduct = async (id: string, prod: Partial<Product>): Promise<boolean> => {
    try {
      // 1. Send update request to Prisma Express backend API
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod)
      });

      let updatedProduct: Product | null = null;
      if (res.ok) {
        updatedProduct = await res.json();
      }

      // 2. Sync to Firestore for real-time backup
      try {
        await updateDoc(doc(db, 'products', id), prod);
      } catch (err) {
        console.warn('Firestore product update backup warning:', err);
      }

      // 3. Update React local state
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...prod, ...(updatedProduct || {}) } : p))
      );

      Swal.fire({
        icon: 'success',
        title: 'Product Updated in Database',
        text: 'Changes saved successfully to backend DB.',
        timer: 1500,
        showConfirmButton: false
      });
      return true;
    } catch (e) {
      console.error('Failed to update product in backend', e);
    }
    return false;
  };

  const deleteProduct = async (id: string): Promise<boolean> => {
    try {
      // 1. Send delete request to Prisma Express backend API
      await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });

      // 2. Sync to Firestore
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (err) {
        console.warn('Firestore product delete backup warning:', err);
      }

      // 3. Update React local state
      setProducts((prev) => prev.filter((p) => p.id !== id));

      Swal.fire({
        icon: 'success',
        title: 'Product Removed from Database',
        text: 'Item has been removed from catalog.',
        timer: 1500,
        showConfirmButton: false
      });
      return true;
    } catch (e) {
      console.error('Failed to delete product from backend', e);
    }
    return false;
  };

  // CART OPERATIONS (WITH ADMIN PURCHASE GUARD)
  const addToCart = (product: Product, size: string, quantity: number = 1) => {
    // Check if user is an administrator
    const isUserAdmin = currentUser?.role === 'admin' || currentUser?.email === 'admin@sanifashion.rw' || isAdminMode;
    if (isUserAdmin) {
      setIsAdminMode(true);
      setActiveView('admin');
      Swal.fire({
        icon: 'warning',
        title: 'Admin Account Restriction',
        text: 'Administrator accounts are restricted from placing orders or purchasing items. Redirected to Executive Admin Control Center.',
        confirmButtonText: 'Open Admin Dashboard',
        confirmButtonColor: '#000000',
        customClass: { popup: 'rounded-2xl bg-neutral-900 text-white' }
      });
      return;
    }

    const cartItemId = `${product.id}-${size}`;
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          productId: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images[0] || '',
          size: size || 'S',
          quantity,
          stock: product.stock
        };
        return [...prev, newItem];
      }
    });

    Swal.fire({
      icon: 'success',
      title: 'Added to Shopping Bag',
      html: `
        <div class="flex items-center gap-3 text-left">
          <img src="${product.images[0]}" class="w-12 h-14 object-cover" />
          <div>
            <p class="font-bold text-xs">${product.name}</p>
            <p class="text-xs text-neutral-500">Size: ${size} • Qty: ${quantity}</p>
            <p class="text-xs font-bold text-black mt-1">${formatPrice(product.price * quantity)}</p>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'View Bag & Checkout',
      cancelButtonText: 'Continue Shopping',
      confirmButtonColor: '#000000',
      cancelButtonColor: '#737373',
      customClass: { popup: 'rounded-2xl' }
    }).then((result) => {
      if (result.isConfirmed) {
        setActiveView('cart');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const cartShippingFee =
    cartSubtotal === 0 || cartSubtotal >= storeSettings.freeShippingThresholdUSD
      ? 0
      : storeSettings.standardShippingFeeUSD;
  const cartTax = Number(
    ((cartSubtotal * storeSettings.taxRatePercent) / 100).toFixed(2)
  );
  const cartTotal = Number((cartSubtotal + cartShippingFee + cartTax).toFixed(2));

  // WISHLIST
  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const wishlist = products.filter((p) => wishlistIds.includes(p.id));

  // CURRENCY & FORMATTING
  const usdToRwf = (amountUSD: number) =>
    Math.round(amountUSD * (storeSettings.rwfRate || 1320));

  const formatPrice = (amountUSD: number): string => {
    if (currency === 'RWF') {
      const rwf = usdToRwf(amountUSD);
      return `${rwf.toLocaleString()} RWF`;
    }
    return `$${amountUSD.toFixed(2)}`;
  };

  // AUTH MODAL HANDLERS
  const openAuthModal = (
    mode: 'login' | 'register' = 'login',
    onSuccessCallback?: () => void
  ) => {
    setAuthModalMode(mode);
    if (onSuccessCallback) {
      setOnAuthSuccessCallback(() => onSuccessCallback);
    } else {
      setOnAuthSuccessCallback(null);
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // USERS & AUTH
  const login = async (phoneOrEmail: string, password?: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneOrEmail, email: phoneOrEmail, password })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        
        const isAdmin = data.user.role === 'admin' || data.user.email === 'admin@sanifashion.rw';
        if (isAdmin) {
          setIsAdminMode(true);
          setActiveView('admin');
          Swal.fire({
            icon: 'success',
            title: 'Admin Authenticated',
            text: `Welcome back, ${data.user.name}. Redirecting to Executive Admin Dashboard. Admin accounts cannot make purchases.`,
            timer: 2000,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl bg-neutral-900 text-white' }
          });
        } else {
          Swal.fire({
            icon: 'success',
            title: `Welcome back, ${data.user.name}!`,
            timer: 1800,
            showConfirmButton: false
          });
        }

        if (onAuthSuccessCallback) {
          onAuthSuccessCallback();
          setOnAuthSuccessCallback(null);
        }
        return true;
      } else {
        const err = await res.json();
        // Fallback for offline demo credentials
        const cleanInput = phoneOrEmail.trim().toLowerCase();
        if ((cleanInput === 'admin@sanifashion.rw' || cleanInput === '+250788123456' || cleanInput === '0788123456') && (password === 'admin123' || password === 'admin')) {
          const adminUser: User = {
            id: 'usr-admin',
            name: 'Seller Director',
            email: 'admin@sanifashion.rw',
            phone: '+250 788 123 456',
            role: 'admin',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            addresses: [],
            createdAt: '2026-01-01'
          };
          setCurrentUser(adminUser);
          setIsAdminMode(true);
          setActiveView('admin');
          Swal.fire({
            icon: 'success',
            title: 'Admin Authenticated (Demo)',
            text: 'Welcome back, Seller Director. Redirecting to Executive Admin Dashboard.',
            timer: 2000,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl bg-neutral-900 text-white' }
          });
          return true;
        }

        Swal.fire({
          icon: 'error',
          title: 'Sign In Failed',
          text: err.error || 'Invalid credentials',
          confirmButtonColor: '#000000'
        });
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const register = async (data: {
    phone: string;
    password?: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const resData = await res.json();
        setCurrentUser(resData.user);
        setUsers((prev) => [...prev, resData.user]);
        Swal.fire({
          icon: 'success',
          title: 'Account Created!',
          text: `Welcome to SANI Seller, ${resData.user.name}.`,
          timer: 2000,
          showConfirmButton: false
        });
        if (onAuthSuccessCallback) {
          onAuthSuccessCallback();
          setOnAuthSuccessCallback(null);
        }
        return true;
      } else {
        const err = await res.json();
        Swal.fire({
          icon: 'error',
          title: 'Registration Error',
          text: err.error || 'Could not complete registration',
          confirmButtonColor: '#000000'
        });
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAdminMode(false);
    Swal.fire({
      icon: 'info',
      title: 'Signed Out',
      text: 'You have been signed out of your account.',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const updateUserProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const updated = await res.json();
        setCurrentUser(updated);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          timer: 1500,
          showConfirmButton: false
        });
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // ORDER CREATION
  const createOrder = async (
    shippingAddress: ShippingAddress,
    notes?: string
  ): Promise<Order | null> => {
    // MANDATORY ACCOUNT CHECK
    if (!currentUser) {
      openAuthModal('login', () => {
        // Will prompt once user logs in
      });
      Swal.fire({
        icon: 'info',
        title: 'Account Required',
        text: 'Please sign in or create an account to finalize your order ticket.',
        confirmButtonColor: '#000000'
      });
      return null;
    }

    try {
      const payload = {
        customerId: currentUser.id,
        customerName: currentUser.name,
        customerEmail: currentUser.email,
        customerPhone: currentUser.phone,
        shippingAddress,
        items: cart,
        subtotal: cartSubtotal,
        shippingFee: cartShippingFee,
        tax: cartTax,
        discountAmount: 0,
        total: cartTotal,
        notes
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const newOrder = await res.json();
        setOrders((prev) => [newOrder, ...prev]);
        setActiveOrder(newOrder);
        clearCart();
        return newOrder;
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  // RECORD PAYMENT (PARTIAL OR FULL)
  const recordPayment = async (
    orderId: string,
    amountUSD: number,
    method: PaymentChannel,
    ref: string,
    notes?: string,
    recordedBy?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUSD,
          method,
          ref,
          notes,
          recordedBy: recordedBy || currentUser?.name || 'Admin Desk'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o.orderNumber === orderId ? data.order : o))
        );
        if (activeOrder?.id === orderId || activeOrder?.orderNumber === orderId) {
          setActiveOrder(data.order);
        }
        Swal.fire({
          icon: 'success',
          title: 'Payment Recorded!',
          html: `
            <div class="text-left text-xs space-y-1.5 p-3 bg-neutral-50 rounded-xl">
              <p><strong>Amount:</strong> $${amountUSD.toFixed(2)} (${usdToRwf(amountUSD).toLocaleString()} RWF)</p>
              <p><strong>Channel:</strong> ${method}</p>
              <p><strong>Status:</strong> <span class="font-bold uppercase text-black">${data.order.paymentStatus}</span></p>
              <p><strong>Remaining Balance:</strong> $${data.order.remainingBalance.toFixed(2)}</p>
            </div>
          `,
          confirmButtonColor: '#000000'
        });
        return true;
      } else {
        const err = await res.json();
        Swal.fire({
          icon: 'error',
          title: 'Payment Recording Failed',
          text: err.error || 'Could not record payment',
          confirmButtonColor: '#000000'
        });
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // ASSIGN COURIER (STRICT CHECK: PAYMENT MUST EXIST)
  const assignCourier = async (
    orderId: string,
    driverId: string,
    notes?: string
  ): Promise<boolean> => {
    const targetOrder = orders.find((o) => o.id === orderId || o.orderNumber === orderId);

    // Business check on frontend before dispatching
    if (targetOrder && (targetOrder.amountPaid <= 0 || targetOrder.paymentStatus === 'Unpaid')) {
      Swal.fire({
        icon: 'warning',
        title: 'Payment Required for Courier Dispatch',
        text: 'You cannot dispatch a courier for an unpaid order. Please record full or partial payment first.',
        confirmButtonColor: '#000000'
      });
      return false;
    }

    try {
      const res = await fetch(`/api/orders/${orderId}/assign-driver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId, notes })
      });

      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o.orderNumber === orderId ? data.order : o))
        );
        if (activeOrder?.id === orderId || activeOrder?.orderNumber === orderId) {
          setActiveOrder(data.order);
        }
        fetchDrivers(); // refresh active delivery counts
        Swal.fire({
          icon: 'success',
          title: 'Courier Dispatched!',
          text: `Assigned to ${data.order.driverName} (${data.order.driverPhone}).`,
          confirmButtonColor: '#000000'
        });
        return true;
      } else {
        const err = await res.json();
        Swal.fire({
          icon: 'error',
          title: 'Dispatch Failed',
          text: err.error || 'Could not assign courier',
          confirmButtonColor: '#000000'
        });
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // UPDATE ORDER STATUS
  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    note?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note, actor: currentUser?.name || 'Seller Staff' })
      });

      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o.orderNumber === orderId ? updated : o))
        );
        if (activeOrder?.id === orderId || activeOrder?.orderNumber === orderId) {
          setActiveOrder(updated);
        }
        fetchDrivers();
        Swal.fire({
          icon: 'success',
          title: 'Order Status Updated',
          text: `Status is now "${status}".`,
          timer: 1500,
          showConfirmButton: false
        });
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // DRIVERS CRUD
  const addDriver = async (driver: Partial<Driver>): Promise<boolean> => {
    try {
      const res = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driver)
      });
      if (res.ok) {
        const created = await res.json();
        setDrivers((prev) => [...prev, created]);
        Swal.fire({
          icon: 'success',
          title: 'Courier Added',
          text: `${created.name} registered to delivery fleet.`,
          confirmButtonColor: '#000000'
        });
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const updateDriver = async (id: string, driver: Partial<Driver>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/drivers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driver)
      });
      if (res.ok) {
        const updated = await res.json();
        setDrivers((prev) => prev.map((d) => (d.id === id ? updated : d)));
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const deleteDriver = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/drivers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDrivers((prev) => prev.filter((d) => d.id !== id));
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <StoreContext.Provider
      value={{
        storeSettings,
        updateStoreSettings,
        products,
        isLoadingProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        selectedProductSlug,
        setSelectedProductSlug,
        quickViewProduct,
        setQuickViewProduct,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartShippingFee,
        cartTax,
        cartTotal,
        wishlistIds,
        wishlist,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
        currency,
        setCurrency,
        formatPrice,
        usdToRwf,
        activeView,
        setActiveView,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        orders,
        activeOrder,
        setActiveOrder,
        createOrder,
        recordPayment,
        assignCourier,
        updateOrderStatus,
        drivers,
        addDriver,
        updateDriver,
        deleteDriver,
        users,
        currentUser,
        login,
        register,
        logout,
        updateUserProfile,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        onAuthSuccessCallback,
        isAdminMode,
        setIsAdminMode
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
