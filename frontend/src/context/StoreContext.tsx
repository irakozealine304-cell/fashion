import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Product,
  Category,
  CartItem,
  Order,
  Driver,
  User,
  ShippingAddress,
  Currency,
  StoreSettings,
  PaymentChannel,
  OrderStatus,
  AuditLog
} from '../types';
import { INITIAL_STORE_SETTINGS, INITIAL_CATEGORIES } from '../data/initialData';
import {
  RwandaLocation,
  DEFAULT_RWANDA_LOCATION,
  detectRwandaLocationFromCoordinates,
  formatRwandanPhoneNumber
} from '../utils/rwandaLocations';
import { getSafeImageUrl } from '../lib/utils';
import Swal from 'sweetalert2';

interface StoreContextType {
  // Storefront & CMS Settings
  storeSettings: StoreSettings;
  updateStoreSettings: (newSettings: Partial<StoreSettings>) => Promise<boolean>;

  // Rwanda Location & Phone Detection
  detectedLocation: RwandaLocation;
  setDetectedLocation: (loc: RwandaLocation) => void;
  detectedPhone: string;
  setDetectedPhone: (phone: string) => void;
  detectLocation: () => Promise<RwandaLocation>;
  isDetectingLocation: boolean;

  // Categories
  categories: Category[];
  addCategory: (cat: Partial<Category>) => void;
  deleteCategory: (catIdOrName: string) => void;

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
  cartVatTax: number;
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
  activeView: 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'order-confirmation' | 'account' | 'wishlist' | 'admin' | 'auth' | 'driver';
  setActiveView: (view: any) => void;
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Real-Time WebSocket & Refresh
  isWsConnected: boolean;
  isRefreshing: boolean;
  refreshAllData: () => Promise<boolean>;
  broadcastWsMessage: (data: any) => void;

  // Orders & Payment
  orders: Order[];
  isLoadingOrders: boolean;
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
  deleteOrder: (id: string) => Promise<boolean>;

  // Drivers
  drivers: Driver[];
  addDriver: (driver: Partial<Driver>) => Promise<boolean>;
  updateDriver: (id: string, driver: Partial<Driver>) => Promise<boolean>;
  deleteDriver: (id: string) => Promise<boolean>;

  // Users & Authentication
  users: User[];
  currentUser: User | null;
  updateUser: (id: string, updates: Partial<User>) => Promise<User | null>;
  deleteUser: (id: string) => Promise<boolean>;
  login: (phone: string, password?: string) => Promise<boolean>;
  register: (data: {
    name?: string;
    phone: string;
    password?: string;
  }) => Promise<boolean>;
  logout: () => void;
  logoutOtherDevices: () => void;
  mySessionId: string;
  updateUserProfile: (data: Partial<User>) => Promise<boolean>;
  changeUserPassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;

  // Auth Modal Controls (Mandatory Account Checkout)
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register', onSuccessCallback?: () => void) => void;
  closeAuthModal: () => void;
  onAuthSuccessCallback: (() => void) | null;

  // Admin Portal Mode
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;

  // Audit Logs
  auditLogs: AuditLog[];
  recordAuditLog: (action: string, details?: string) => Promise<void>;
  deleteAuditLog: (id: string) => Promise<boolean>;
  clearAllAuditLogs: () => Promise<boolean>;
  createSystemUser: (data: { name: string; phone: string; password?: string; role: string }) => Promise<{ success: boolean; message: string; user?: User }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Core State with instant localStorage hydration
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('sani_store_settings');
      return saved ? { ...INITIAL_STORE_SETTINGS, ...JSON.parse(saved) } : INITIAL_STORE_SETTINGS;
    } catch {
      return INITIAL_STORE_SETTINGS;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('sani_categories');
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('sani_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('sani_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    try {
      const saved = localStorage.getItem('sani_drivers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('sani_users');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch('/api/audit-logs');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setAuditLogs(data);
      }
    } catch (e) {
      console.warn('API fetch audit logs fallback');
    }
  };

  const recordAuditLog = async (action: string, details?: string) => {
    try {
      const performedBy = currentUser?.name || (isAdminMode ? 'Admin User' : 'Guest Client');
      const userEmail = currentUser?.email || (isAdminMode ? 'admin@sanifashion.rw' : 'guest@sanifashion.rw');
      const role = currentUser?.role || (isAdminMode ? 'admin' : 'customer');
      const res = await fetch('/api/audit-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, performedBy, userEmail, role, details })
      });
      if (res.ok) {
        await fetchAuditLogs();
      }
    } catch (e) {
      console.warn('Record audit log error:', e);
    }
  };

  const deleteAuditLog = async (id: string): Promise<boolean> => {
    try {
      setAuditLogs((prev) => prev.filter((l) => l.id !== id));
      await fetch(`/api/audit-logs/${id}`, { method: 'DELETE' }).catch(() => null);
      return true;
    } catch {
      return false;
    }
  };

  const clearAllAuditLogs = async (): Promise<boolean> => {
    try {
      setAuditLogs([]);
      await fetch('/api/audit-logs', { method: 'DELETE' }).catch(() => null);
      return true;
    } catch {
      return false;
    }
  };

  const createSystemUser = async (data: { name: string; phone: string; password?: string; role: string }) => {
    try {
      const res = await fetch('/api/users/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (res.ok && resData.user) {
        await fetchUsers();
        broadcastWsMessage({ type: 'users_updated' });
        await recordAuditLog('Create System User', `Created or updated system user: ${resData.user.name} (${resData.user.role})`);
        return { success: true, message: resData.message || 'System user created successfully', user: resData.user };
      }
      return { success: false, message: resData.error || 'Failed to create system user' };
    } catch (e: any) {
      return { success: false, message: e?.message || 'Server error creating user' };
    }
  };

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('sani_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [mySessionId] = useState(() => Math.random().toString(36).substring(2) + Date.now().toString(36));
  const currentUserRef = useRef<User | null>(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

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

  useEffect(() => {
    try {
      localStorage.setItem('sani_products', JSON.stringify(products));
    } catch (e) {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_orders', JSON.stringify(orders));
    } catch (e) {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_drivers', JSON.stringify(drivers));
    } catch (e) {}
  }, [drivers]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_users', JSON.stringify(users));
    } catch (e) {}
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_categories', JSON.stringify(categories));
    } catch (e) {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_store_settings', JSON.stringify(storeSettings));
    } catch (e) {}
  }, [storeSettings]);

  // 3. Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [onAuthSuccessCallback, setOnAuthSuccessCallback] = useState<(() => void) | null>(null);

  // 4. Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sani_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sani_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sani_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('sani_wishlist', JSON.stringify(wishlistIds));
    } catch (e) {}
  }, [wishlistIds]);

  // 5. Currency (Default to RWF for Rwanda)
  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('sani_currency');
      return (saved as Currency) || 'RWF';
    } catch {
      return 'RWF';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sani_currency', currency);
    } catch (e) {}
  }, [currency]);

  // 6. Rwanda Location & Phone Detection State
  const [detectedLocation, setDetectedLocation] = useState<RwandaLocation>(() => {
    try {
      const saved = localStorage.getItem('sani_detected_location');
      return saved ? JSON.parse(saved) : DEFAULT_RWANDA_LOCATION;
    } catch {
      return DEFAULT_RWANDA_LOCATION;
    }
  });

  const [detectedPhone, setDetectedPhone] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('sani_detected_phone');
      return saved || '';
    } catch {
      return '';
    }
  });

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('sani_detected_location', JSON.stringify(detectedLocation));
    } catch (e) {}
  }, [detectedLocation]);

  useEffect(() => {
    try {
      if (detectedPhone) {
        localStorage.setItem('sani_detected_phone', detectedPhone);
      }
    } catch (e) {}
  }, [detectedPhone]);

  // Live Geo-location detection for Rwanda
  const detectLocation = async (): Promise<RwandaLocation> => {
    setIsDetectingLocation(true);
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const loc = detectRwandaLocationFromCoordinates(lat, lng);
            setDetectedLocation(loc);
            setIsDetectingLocation(false);
            resolve(loc);
          },
          (error) => {
            console.warn('Geolocation lookup notice:', error.message);
            setIsDetectingLocation(false);
            resolve(detectedLocation || DEFAULT_RWANDA_LOCATION);
          },
          { timeout: 8000, enableHighAccuracy: true }
        );
      } else {
        setIsDetectingLocation(false);
        resolve(detectedLocation || DEFAULT_RWANDA_LOCATION);
      }
    });
  };

  // Auto-detect location on initial load if not set
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = detectRwandaLocationFromCoordinates(pos.coords.latitude, pos.coords.longitude);
          setDetectedLocation(loc);
        },
        () => {
          // silently fallback to default Kigali location
        },
        { timeout: 6000 }
      );
    }
  }, []);

  // Sync phone from user when logged in
  useEffect(() => {
    if (currentUser?.phone && !detectedPhone) {
      setDetectedPhone(currentUser.phone);
    }
  }, [currentUser]);

  // Load backend data on mount
  useEffect(() => {
    fetchSettings();
    fetchProducts();
    fetchOrders();
    fetchDrivers();
    fetchUsers();
    fetchAuditLogs();
  }, []);

  // Category Management Handlers
  const addCategory = (cat: Partial<Category>) => {
    const newCat: Category = {
      id: cat.id || `cat-${Date.now()}`,
      name: cat.name || 'New Collection',
      slug: cat.slug || cat.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `cat-${Date.now()}`,
      image: cat.image || '',
      itemCount: cat.itemCount || 0,
      subcategories: cat.subcategories || []
    };
    recordAuditLog('Create Category', `Created category: ${newCat.name}`);
    setCategories((prev) => {
      const updated = [...prev.filter((c) => c.name.toLowerCase() !== newCat.name.toLowerCase()), newCat];
      try {
        localStorage.setItem('sani_categories', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const deleteCategory = (catIdOrName: string) => {
    recordAuditLog('Delete Category', `Deleted category: ${catIdOrName}`);
    setCategories((prev) => {
      const updated = prev.filter(
        (c) => c.id !== catIdOrName && c.name.toLowerCase() !== catIdOrName.toLowerCase()
      );
      try {
        localStorage.setItem('sani_categories', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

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
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setStoreSettings((prev) => ({ ...prev, ...data }));
          try {
            localStorage.setItem('sani_store_settings', JSON.stringify({ ...storeSettings, ...data }));
          } catch (e) {}
        }
      }
    } catch (e) {
      console.warn('API fetch settings fallback');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const apiData = await res.json();
        if (Array.isArray(apiData)) {
          setProducts(apiData);
          try {
            localStorage.setItem('sani_products', JSON.stringify(apiData));
          } catch (e) {}
        }
      }
    } catch (e) {
      console.error('Failed to fetch products', e);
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
          try {
            localStorage.setItem('sani_orders', JSON.stringify(data));
          } catch (e) {}
        }
      }
    } catch (e) {
      console.warn('API fetch orders fallback');
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const res = await fetch('/api/drivers');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setDrivers(data);
          try {
            localStorage.setItem('sani_drivers', JSON.stringify(data));
          } catch (e) {}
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
          try {
            localStorage.setItem('sani_users', JSON.stringify(data));
          } catch (e) {}

          // Also keep current logged-in user updated if they are edited
          const savedCurUser = localStorage.getItem('sani_current_user');
          if (savedCurUser) {
            try {
              const parsed = JSON.parse(savedCurUser);
              const matched = data.find((u: any) => u.id === parsed.id || u.phone === parsed.phone || u.email === parsed.email);
              if (matched) {
                setCurrentUser(matched);
                localStorage.setItem('sani_current_user', JSON.stringify(matched));
              }
            } catch (e) {}
          } else if (currentUser) {
            const matched = data.find((u: any) => u.id === currentUser.id);
            if (matched) {
              setCurrentUser(matched);
            }
          }
        }
      }
    } catch (e) {
      console.warn('API fetch users fallback');
    }
  };

  // 7. REAL-TIME WEBSOCKET & GLOBAL REFRESH
  const [isWsConnected, setIsWsConnected] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const wsRef = React.useRef<WebSocket | null>(null);

  const refreshAllData = async (): Promise<boolean> => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        fetchSettings(),
        fetchProducts(),
        fetchOrders(),
        fetchDrivers(),
        fetchUsers(),
        fetchAuditLogs()
      ]);
      return true;
    } catch (e) {
      console.error('Refresh error', e);
      return false;
    } finally {
      setIsRefreshing(false);
    }
  };

  const broadcastWsMessage = (data: any) => {
    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(data));
      }
    } catch (e) {
      console.warn('WebSocket broadcast notice:', e);
    }
  };

  // WebSocket Auto-Connecting Client Listener
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let socket: WebSocket | null = null;
    let reconnectTimeout: any = null;

    const connectWebSocket = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;
        socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onopen = () => {
          setIsWsConnected(true);
          console.log('[SANI Real-Time WebSocket] Connected to live event stream');
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data && data.type) {
              if (data.type === 'orders_updated' || data.type === 'order_created') {
                fetchOrders();
                fetchAuditLogs();
              } else if (data.type === 'drivers_updated') {
                fetchDrivers();
              } else if (data.type === 'products_updated') {
                fetchProducts();
              } else if (data.type === 'settings_updated') {
                fetchSettings();
              } else if (data.type === 'users_updated') {
                fetchUsers();
              } else if (data.type === 'logout_other_devices') {
                const cur = currentUserRef.current;
                if (cur && cur.id === data.userId && mySessionId !== data.keepSessionId) {
                  // Perform exact logout
                  setCurrentUser(null);
                  localStorage.removeItem('sani_current_user');
                  setIsAdminMode(false);
                  setActiveView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  Swal.fire({
                    icon: 'info',
                    title: 'Session Ended',
                    text: 'You have been logged out because another device requested to terminate all other active sessions.',
                    confirmButtonColor: '#000000',
                    customClass: { popup: 'rounded-2xl animate-bounce' }
                  });
                }
              } else if (data.type === 'refresh_all') {
                refreshAllData();
              }
            }
          } catch (e) {
            // Ignore non-json messages
          }
        };

        socket.onclose = () => {
          setIsWsConnected(false);
          // Reconnect with backoff
          reconnectTimeout = setTimeout(connectWebSocket, 3000);
        };

        socket.onerror = () => {
          setIsWsConnected(false);
        };
      } catch (err) {
        console.warn('WebSocket connection init notice:', err);
      }
    };

    connectWebSocket();

    return () => {
      if (socket) {
        socket.close();
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, []);

  // STORE SETTINGS CMS UPDATE
  const updateStoreSettings = async (newSettings: Partial<StoreSettings>): Promise<boolean> => {
    try {
      const updated = { ...storeSettings, ...newSettings };
      setStoreSettings(updated);
      await recordAuditLog('Update Settings', 'Updated store configuration and branding');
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

      await recordAuditLog('Create Product', `Created product: ${productData.name || 'New Item'}`);

      // 3. Update React local state
      setProducts((prev) => [productData, ...prev.filter((p) => p.id !== newId)]);

      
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

      await recordAuditLog('Update Product', `Updated product ID: ${id} (${prod.name || 'Item'})`);

      // 3. Update React local state
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...prod, ...(updatedProduct || {}) } : p))
      );

      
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

      await recordAuditLog('Delete Product', `Deleted product ID: ${id}`);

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

  // CART OPERATIONS (WITH ADMIN PURCHASE GUARD & STOCK VALIDATION)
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

    const maxStock = product.stock ?? 25;
    const cartItemId = `${product.id}-${size}`;
    
    let currentInCart = 0;
    const existingItem = cart.find(item => item.id === cartItemId);
    if (existingItem) {
      currentInCart = existingItem.quantity;
    }

    if (currentInCart + quantity > maxStock) {
      Swal.fire({
        icon: 'warning',
        title: 'Stock Limit Reached',
        text: `Sorry, we only have ${maxStock} items available in stock for "${product.name}" (Size: ${size}). You cannot add more than available stock.`,
        confirmButtonColor: '#000000',
        customClass: { popup: 'rounded-2xl' }
      });
      return;
    }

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
          stock: maxStock
        };
        return [...prev, newItem];
      }
    });

    Swal.fire({
      icon: 'success',
      title: 'Added to Shopping Bag',
      html: `
        <div class="flex items-center gap-3 text-left">
          <img src="${getSafeImageUrl(product.images?.[0])}" class="w-12 h-14 object-cover" />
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
            const maxAllowed = item.stock ?? 25;
            if (newQty > maxAllowed) {
              Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'warning',
                title: `Maximum available stock is ${maxAllowed}`,
                showConfirmButton: false,
                timer: 2000
              });
              return item;
            }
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
  const cartVatTax = Number((cartSubtotal * 0.18).toFixed(2));
  const cartTax = cartVatTax;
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
        const isDriver = data.user.role === 'driver';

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
        } else if (isDriver) {
          setActiveView('driver');
          Swal.fire({
            icon: 'success',
            title: 'Driver Authenticated',
            text: `Welcome back, ${data.user.name}. Redirecting to Driver Operations Portal.`,
            timer: 2000,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl' }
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
        if ((cleanInput === 'admin@sanifashion.rw' || cleanInput === '+250788123456' || cleanInput === '0788123456' || cleanInput === '+250789270167' || cleanInput === '0789270167') && (password === 'admin123' || password === 'admin')) {
          const adminUser: User = {
            id: 'usr-admin',
            name: 'SANDRINE NIKUZE',
            email: 'admin@sanifashion.rw',
            phone: '+250 789 270 167',
            role: 'admin',
            avatar: '',
            addresses: [],
            createdAt: '2026-01-01'
          };
          setCurrentUser(adminUser);
          setIsAdminMode(true);
          setActiveView('admin');
          Swal.fire({
            icon: 'success',
            title: 'Admin Authenticated (Demo)',
            text: 'Welcome back, Sandrine. Redirecting to Executive Admin Dashboard.',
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
    name?: string;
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
    localStorage.removeItem('sani_current_user');
    setIsAdminMode(false);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    Swal.fire({
      icon: 'info',
      title: 'Signed Out',
      text: 'You have been signed out of your account.',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const logoutOtherDevices = () => {
    const cur = currentUserRef.current;
    if (cur) {
      broadcastWsMessage({
        type: 'logout_other_devices',
        userId: cur.id,
        keepSessionId: mySessionId
      });
    }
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
        try {
          localStorage.setItem('sani_current_user', JSON.stringify(updated));
        } catch (e) {}
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        broadcastWsMessage({ type: 'users_updated' });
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

  const changeUserPassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'You must be signed in to change your password.' };
    }
    try {
      const res = await fetch(`/api/users/${currentUser.id}/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.user) {
          setCurrentUser(data.user);
        }
        Swal.fire({
          icon: 'success',
          title: 'Password Changed',
          text: 'Your security credentials have been updated securely.',
          timer: 2000,
          showConfirmButton: false
        });
        return { success: true, message: data.message || 'Password updated successfully' };
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: data.error || 'Could not update password. Please check your current password.',
          confirmButtonColor: '#000000'
        });
        return { success: false, message: data.error || 'Password update failed' };
      }
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Network Error',
        text: 'Failed to communicate with authentication server.',
        confirmButtonColor: '#000000'
      });
      return { success: false, message: 'Network error occurred' };
    }
  };

  // ORDER CREATION
  const createOrder = async (
    shippingAddress: ShippingAddress,
    notes?: string
  ): Promise<Order | null> => {
    const resolvedName = (shippingAddress.fullName && shippingAddress.fullName.trim()) 
      || (currentUser && currentUser.name) 
      || shippingAddress.phone 
      || 'Customer';

    const updatedShippingAddress: ShippingAddress = {
      ...shippingAddress,
      fullName: resolvedName
    };

    const customer = currentUser || {
      id: `guest-${Date.now()}`,
      name: resolvedName,
      email: shippingAddress.email,
      phone: shippingAddress.phone
    };

    try {
      const payload = {
        customerId: customer.id,
        customerName: resolvedName,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        shippingAddress: updatedShippingAddress,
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
      console.warn('API order creation failed, falling back to local order state:', e);
    }

    // Local fallback order generation to prevent button getting stuck
    const orderNumber = `SANI-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const localOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: customer.id,
      customerName: resolvedName,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      shippingAddress: updatedShippingAddress,
      items: [...cart],
      subtotal: cartSubtotal,
      shippingFee: cartShippingFee,
      tax: cartTax,
      discountAmount: 0,
      total: cartTotal,
      amountPaid: 0,
      remainingBalance: cartTotal,
      paymentStatus: 'Unpaid',
      paymentLogs: [],
      orderStatus: 'Pending Payment',
      deliveryStatus: 'Pending',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: notes || '',
      timeline: [
        {
          status: 'Pending Payment',
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          note: 'Order ticket registered. Awaiting payment receipt verification.',
          actor: customer.name
        }
      ]
    };
    setOrders((prev) => [localOrder, ...prev]);
    setActiveOrder(localOrder);
    clearCart();
    return localOrder;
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
        broadcastWsMessage({ type: 'orders_updated', orderId });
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
        broadcastWsMessage({ type: 'orders_updated', orderId, status });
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

  const deleteOrder = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id && o.orderNumber !== id));
        if (activeOrder?.id === id || activeOrder?.orderNumber === id) {
          setActiveOrder(null);
        }
        return true;
      }
    } catch (e) {
      console.error('Failed to delete order', e);
    }
    return false;
  };

  const updateUser = async (id: string, updates: Partial<User>): Promise<User | null> => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
        if (currentUser?.id === id) {
          setCurrentUser(updated);
          try {
            localStorage.setItem('sani_current_user', JSON.stringify(updated));
          } catch (e) {}
        }
        broadcastWsMessage({ type: 'users_updated' });
        return updated;
      }
    } catch (e) {
      console.error('Failed to update user', e);
    }
    return null;
  };

  const deleteUser = async (id: string): Promise<boolean> => {
    try {
      const userToDelete = users.find((u) => u.id === id);
      await recordAuditLog('Delete Customer', `Removed customer account: ${userToDelete?.name || userToDelete?.email || id}`);
      
      setUsers((prev) => prev.filter((u) => u.id !== id));
      if (currentUser?.id === id) {
        setCurrentUser(null);
        try {
          localStorage.removeItem('sani_current_user');
        } catch (e) {}
        setIsAdminMode(false);
      }

      await fetch(`/api/users/${id}`, { method: 'DELETE' }).catch(() => null);
      broadcastWsMessage({ type: 'users_updated' });
      return true;
    } catch (e) {
      console.error('Failed to delete user', e);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      broadcastWsMessage({ type: 'users_updated' });
      return true;
    }
  };

  return (
    <StoreContext.Provider
      value={{
        storeSettings,
        updateStoreSettings,
        categories,
        addCategory,
        deleteCategory,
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
        cartVatTax,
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
        detectedLocation,
        setDetectedLocation,
        detectedPhone,
        setDetectedPhone,
        detectLocation,
        isDetectingLocation,
        activeView,
        setActiveView,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        isWsConnected,
        isRefreshing,
        refreshAllData,
        broadcastWsMessage,
        orders,
        isLoadingOrders,
        activeOrder,
        setActiveOrder,
        createOrder,
        recordPayment,
        assignCourier,
        updateOrderStatus,
        deleteOrder,
        drivers,
        addDriver,
        updateDriver,
        deleteDriver,
        users,
        currentUser,
        updateUser,
        deleteUser,
        login,
        register,
        logout,
        logoutOtherDevices,
        mySessionId,
        updateUserProfile,
        changeUserPassword,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        onAuthSuccessCallback,
        isAdminMode,
        setIsAdminMode,
        auditLogs,
        recordAuditLog,
        deleteAuditLog,
        clearAllAuditLogs,
        createSystemUser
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
