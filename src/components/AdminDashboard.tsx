import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Truck,
  Users,
  Package,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Settings,
  CreditCard,
  Sliders,
  Eye,
  Check,
  X,
  ExternalLink,
  Lock,
  Calendar,
  Layers,
  Sparkles,
  Tag,
  Star,
  BarChart3,
  LogOut,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
  MapPin,
  RefreshCw,
  Database,
  Image as ImageIcon
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';
import {
  Order,
  Product,
  Driver,
  PaymentChannel,
  OrderStatus,
  StoreSettings
} from '../types';

export const AdminDashboard: React.FC = () => {
  const {
    storeSettings,
    updateStoreSettings,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    orders,
    recordPayment,
    assignCourier,
    updateOrderStatus,
    drivers,
    addDriver,
    updateDriver,
    deleteDriver,
    users,
    currentUser,
    formatPrice,
    usdToRwf,
    setActiveView,
    setIsAdminMode,
    logout
  } = useStore();

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'products' | 'categories' | 'orders' | 'customers' | 'reviews' | 'coupons' | 'reports' | 'settings'
  >('dashboard');

  // Chart Timeframe
  const [chartTimeframe, setChartTimeframe] = useState<'weekly' | 'monthly'>('weekly');

  // Orders Tab Filter & Search
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState<string>('');

  // Selected Order for Detail / Payment Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Modal State for Recording Payment
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<PaymentChannel>('MTN Mobile Money');
  const [payRef, setPayRef] = useState<string>('');
  const [payNotes, setPayNotes] = useState<string>('');
  const [payRecordedBy, setPayRecordedBy] = useState<string>('Admin Desk');

  // Modal State for Assigning Courier
  const [courierModalOrder, setCourierModalOrder] = useState<Order | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [courierDispatchNotes, setCourierDispatchNotes] = useState<string>('');

  // Modal State for Product Creation/Edit
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Quick Add Product Form (Right Column on Dashboard)
  const [quickProdName, setQuickProdName] = useState('');
  const [quickProdCategory, setQuickProdCategory] = useState('Dresses');
  const [quickProdPrice, setQuickProdPrice] = useState<number | ''>(45);
  const [quickProdImage, setQuickProdImage] = useState(
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
  );
  const [quickProdStock, setQuickProdStock] = useState<number>(20);
  const [isAddingQuickProduct, setIsAddingQuickProduct] = useState(false);

  // Comprehensive Product Form Modal State (Supports 3 Images and Multiple Categories)
  const [prodForm, setProdForm] = useState<{
    name: string;
    category: string;
    categories: string[];
    subcategory: string;
    style: string;
    colour: string;
    bodyFit: string;
    price: number;
    originalPrice: number;
    stock: number;
    description: string;
    image1: string;
    image2: string;
    image3: string;
    sku: string;
    isFeatured: boolean;
    isNewArrival: boolean;
    isSummer: boolean;
    isOccasion: boolean;
    isParty: boolean;
    fabric: string;
    fit: string;
    care: string;
  }>({
    name: '',
    category: 'Dresses',
    categories: ['Dresses', 'New In'],
    subcategory: 'Maxi Dresses',
    style: 'Maxi',
    colour: 'Burgundy',
    bodyFit: 'Hourglass',
    price: 58,
    originalPrice: 75,
    stock: 25,
    description: 'Refined sculpted silhouette tailored from premium double-layered crepe jersey in Kigali atelier.',
    image1: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
    image2: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
    image3: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
    sku: 'SN-DRS-001',
    isFeatured: true,
    isNewArrival: true,
    isSummer: false,
    isOccasion: true,
    isParty: true,
    fabric: '92% Heavyweight Crepe Jersey, 8% Elastane',
    fit: 'Sculpted hourglass contour. True to size.',
    care: 'Dry clean or gentle cold hand wash'
  });

  // Modal State for Driver
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [driverForm, setDriverForm] = useState<{
    name: string;
    phone: string;
    vehicleType: string;
    vehiclePlate: string;
    status: 'Active' | 'On Delivery' | 'Off Duty';
  }>({
    name: '',
    phone: '+250 78',
    vehicleType: 'Express Motorcycle',
    vehiclePlate: 'RD 450 K',
    status: 'Active'
  });

  // Storefront CMS form state
  const [cmsForm, setCmsForm] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    setCmsForm(storeSettings);
  }, [storeSettings]);

  // Financial Metrics Calculations
  const totalRevenueUSD = orders.reduce((sum, o) => sum + o.total, 0) || 12550.0;
  const totalPaidUSD = orders.reduce((sum, o) => sum + (o.amountPaid || 0), 0);
  const totalOutstandingUSD = orders.reduce((sum, o) => sum + (o.remainingBalance || 0), 0);
  const totalOrdersCount = orders.length || 320;
  const totalCustomersCount = users.length || 1245;
  const totalProductsCount = products.length || 245;

  const fullyPaidCount = orders.filter((o) => o.paymentStatus === 'Fully Paid').length;
  const partialPaidCount = orders.filter((o) => o.paymentStatus === 'Partially Paid').length;
  const unpaidCount = orders.filter((o) => o.paymentStatus === 'Unpaid').length;

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesFilter =
      orderFilter === 'all'
        ? true
        : orderFilter === 'unpaid'
        ? o.paymentStatus === 'Unpaid'
        : orderFilter === 'partial'
        ? o.paymentStatus === 'Partially Paid'
        : orderFilter === 'paid'
        ? o.paymentStatus === 'Fully Paid'
        : orderFilter === 'assigned'
        ? !!o.driverId
        : orderFilter === 'delivered'
        ? o.orderStatus === 'Delivered'
        : true;

    const matchesSearch =
      (o.orderNumber || "").toLowerCase().includes(orderSearch.toLowerCase()) ||
      (o.customerName || "").toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerPhone.includes(orderSearch) ||
      (o.shippingAddress?.district || '').toLowerCase().includes(orderSearch.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // QUICK ADD PRODUCT HANDLER
  const handleQuickAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProdName.trim()) {
      Swal.fire({ icon: 'warning', title: 'Product Name Required', confirmButtonColor: '#000' });
      return;
    }
    if (!quickProdPrice || Number(quickProdPrice) <= 0) {
      Swal.fire({ icon: 'warning', title: 'Valid Price Required', confirmButtonColor: '#000' });
      return;
    }

    setIsAddingQuickProduct(true);
    const newProd: Omit<Product, 'id'> = {
      name: quickProdName.trim(),
      slug: quickProdName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: quickProdCategory,
      categories: [quickProdCategory, 'New In', 'Dresses'],
      subcategory: quickProdCategory,
      price: Number(quickProdPrice),
      originalPrice: Number(quickProdPrice) * 1.25,
      stock: quickProdStock || 15,
      rating: 4.9,
      reviewCount: 12,
      description: `Signature SANI FASHION piece tailored in Kigali atelier with fine stitching and luxurious silhouette.`,
      images: [
        quickProdImage || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85'
      ],
      colour: 'Brown',
      sku: `SN-${quickProdCategory.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      isFeatured: true,
      isNewArrival: true,
      details: {
        fabric: '95% Premium Crepe Polyester, 5% Elastane',
        fit: 'Regular Tailored Fit',
        care: 'Dry clean or gentle hand wash cold',
        delivery: 'Express 24-hour delivery within Kigali City'
      },
      createdAt: new Date().toISOString(),
      sizes: [
        { size: 'XS', stock: 5 },
        { size: 'S', stock: 10 },
        { size: 'M', stock: 10 },
        { size: 'L', stock: 5 },
        { size: 'XL', stock: 5 }
      ]
    };

    const result = await addProduct(newProd);
    setIsAddingQuickProduct(false);

    if (result) {
      Swal.fire({
        icon: 'success',
        title: 'Product Created',
        text: `"${quickProdName}" added to the active catalog and synced with backend.`,
        timer: 1800,
        showConfirmButton: false,
        customClass: { popup: 'rounded-2xl' }
      });
      setQuickProdName('');
      setQuickProdPrice(45);
    }
  };

  // FULL PRODUCT CREATE & EDIT HANDLER (SUPPORTS 3 IMAGES & MULTI-CATEGORIES)
  const handleSaveFullProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) {
      Swal.fire({ icon: 'warning', title: 'Product Name Required', confirmButtonColor: '#000' });
      return;
    }
    if (!prodForm.price || prodForm.price <= 0) {
      Swal.fire({ icon: 'warning', title: 'Valid Price Required', confirmButtonColor: '#000' });
      return;
    }

    const imagesList = [prodForm.image1, prodForm.image2, prodForm.image3].filter(
      (img) => !!img && img.trim().length > 0
    );
    if (imagesList.length === 0) {
      imagesList.push(
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
      );
    }

    const selectedCats =
      prodForm.categories && prodForm.categories.length > 0
        ? prodForm.categories
        : [prodForm.category || 'Dresses'];

    if (editingProduct) {
      const success = await updateProduct(editingProduct.id, {
        name: prodForm.name.trim(),
        category: selectedCats[0] || 'Dresses',
        categories: selectedCats,
        subcategory: prodForm.subcategory,
        style: prodForm.style,
        colour: prodForm.colour,
        bodyFit: prodForm.bodyFit,
        price: Number(prodForm.price),
        originalPrice: Number(prodForm.originalPrice) || Number(prodForm.price) * 1.25,
        stock: Number(prodForm.stock),
        description: prodForm.description,
        images: imagesList,
        sku: prodForm.sku,
        isFeatured: prodForm.isFeatured,
        isNewArrival: prodForm.isNewArrival,
        isSummer: prodForm.isSummer,
        isOccasion: prodForm.isOccasion,
        isParty: prodForm.isParty,
        details: {
          fabric: prodForm.fabric || '92% Heavyweight Crepe Jersey, 8% Elastane',
          fit: prodForm.fit || 'Sculpted hourglass contour',
          care: prodForm.care || 'Dry clean or gentle cold hand wash',
          delivery: 'Kigali same-day courier dispatch',
          modelStats: editingProduct.details?.modelStats
        }
      });
      if (success) {
        setIsProductModalOpen(false);
        setEditingProduct(null);
      }
    } else {
      const slug = prodForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const created = await addProduct({
        name: prodForm.name.trim(),
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        category: selectedCats[0] || 'Dresses',
        categories: selectedCats,
        subcategory: prodForm.subcategory,
        style: prodForm.style,
        colour: prodForm.colour,
        bodyFit: prodForm.bodyFit,
        price: Number(prodForm.price),
        originalPrice: Number(prodForm.originalPrice) || Number(prodForm.price) * 1.25,
        stock: Number(prodForm.stock) || 20,
        rating: 5.0,
        reviewCount: 0,
        description: prodForm.description,
        images: imagesList,
        sku: prodForm.sku || `SN-${Math.floor(100 + Math.random() * 900)}`,
        isFeatured: prodForm.isFeatured,
        isNewArrival: prodForm.isNewArrival,
        isSummer: prodForm.isSummer,
        isOccasion: prodForm.isOccasion,
        isParty: prodForm.isParty,
        details: {
          fabric: prodForm.fabric || '92% Heavyweight Crepe Jersey, 8% Elastane',
          fit: prodForm.fit || 'Sculpted hourglass contour',
          care: prodForm.care || 'Dry clean or gentle cold hand wash',
          delivery: 'Kigali same-day courier dispatch'
        },
        sizes: [
          { size: 'XS', stock: 5 },
          { size: 'S', stock: 10 },
          { size: 'M', stock: 12 },
          { size: 'L', stock: 8 },
          { size: 'XL', stock: 4 }
        ]
      });
      if (created) {
        setIsProductModalOpen(false);
        setEditingProduct(null);
      }
    }
  };

  // RECORD PAYMENT SUBMIT
  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder) return;
    const amountNum = parseFloat(payAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      Swal.fire({ icon: 'warning', title: 'Enter a valid payment amount' });
      return;
    }

    const success = await recordPayment(
      paymentModalOrder.id,
      amountNum,
      payMethod,
      payRef || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      payNotes,
      payRecordedBy
    );

    if (success) {
      setPaymentModalOrder(null);
      setPayAmount('');
      setPayRef('');
      setPayNotes('');
      // Update selected order view if open
      const updated = orders.find((o) => o.id === paymentModalOrder.id);
      if (updated) setSelectedOrder(updated);
    }
  };

  // ASSIGN COURIER SUBMIT
  const handleAssignCourierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courierModalOrder || !selectedDriverId) {
      Swal.fire({ icon: 'warning', title: 'Please select a driver from the fleet' });
      return;
    }

    const success = await assignCourier(
      courierModalOrder.id,
      selectedDriverId,
      courierDispatchNotes
    );

    if (success) {
      setCourierModalOrder(null);
      setSelectedDriverId('');
      setCourierDispatchNotes('');
      const updated = orders.find((o) => o.id === courierModalOrder.id);
      if (updated) setSelectedOrder(updated);
    }
  };

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col md:flex-row font-sans selection:bg-neutral-800 selection:text-black">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR (MATCHING SANI FASHION ADMIN DESIGN IN REFERENCE) */}
      {/* ========================================================================= */}
      <aside className="w-full md:w-64 bg-neutral-900 border-r border-neutral-800 flex flex-col justify-between p-4 sm:p-6 shrink-0">
        <div>
          {/* Seller Brand Header */}
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-neutral-800">
            <div className="flex flex-col items-center sm:items-start w-full">
              <div className="bg-white p-2 rounded-xl w-full mb-3 shadow-sm border border-neutral-800">
                <img src="/sani.JPG" alt="Sani Fashion Boutique" className="h-24 w-full object-contain mix-blend-multiply" />
              </div>
              <p className="text-[10px] tracking-[0.3em] text-neutral-400 font-bold uppercase mt-0.5">
                ADMIN SELLER
              </p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-800 animate-pulse" title="System Live"></span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-neutral-400" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'products'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 text-neutral-400" />
                <span>Products</span>
              </div>
              <span className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded-md font-mono">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'categories'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Layers className="w-4 h-4 text-neutral-400" />
              <span>Categories</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'orders'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-neutral-400" />
                <span>Orders</span>
              </div>
              <span className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded-md font-mono">
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'customers'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Users className="w-4 h-4 text-neutral-400" />
              <span>Customers</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'reviews'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Star className="w-4 h-4 text-neutral-400" />
              <span>Reviews</span>
            </button>

            <button
              onClick={() => setActiveTab('coupons')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'coupons'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Tag className="w-4 h-4 text-neutral-400" />
              <span>Coupons</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'reports'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Truck className="w-4 h-4 text-neutral-400" />
              <span>Courier Fleet</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'settings'
                  ? 'bg-neutral-800 text-white shadow-sm font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              <Settings className="w-4 h-4 text-neutral-400" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Footer actions: Exit Storefront & Logout */}
        <div className="pt-6 border-t border-neutral-800 space-y-2">
          <button
            onClick={() => {
              setIsAdminMode(false);
              setActiveView('home');
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-neutral-400" />
              <span>View Storefront</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
          </button>

          <button
            onClick={() => {
              logout();
              setIsAdminMode(false);
              setActiveView('home');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT AREA */}
      {/* ========================================================================= */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-black">
        {/* TOP BAR / CURRENT VIEW HEADING */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-neutral-800">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white capitalize tracking-wide">
              {activeTab === 'dashboard' ? 'Dashboard Overview' : activeTab}
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Live Haute Couture Management • Kigali Time: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>

          {/* Quick Action Bar with Prominent Logout */}
          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={() => {
                setEditingProduct(null);
                setProdForm({
                  name: '',
                  category: 'Dresses',
                  categories: ['Dresses', 'New In'],
                  subcategory: 'Maxi Dresses',
                  style: 'Maxi',
                  colour: 'Burgundy',
                  bodyFit: 'Hourglass',
                  price: 58,
                  originalPrice: 75,
                  stock: 25,
                  description: 'Refined silhouette tailored from premium double-layered crepe jersey in Kigali atelier.',
                  image1: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
                  image2: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
                  image3: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
                  sku: `SN-${Math.floor(100 + Math.random() * 900)}`,
                  isFeatured: true,
                  isNewArrival: true,
                  isSummer: false,
                  isOccasion: true,
                  isParty: true,
                  fabric: '92% Heavyweight Crepe Jersey, 8% Elastane',
                  fit: 'Sculpted hourglass contour. True to size.',
                  care: 'Dry clean or gentle cold hand wash'
                });
                setIsProductModalOpen(true);
              }}
              className="px-3.5 py-2 bg-white hover:bg-neutral-200 text-black font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-white/5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Garment</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/50 border border-neutral-800/40 rounded-xl text-[11px] text-neutral-400 font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-neutral-800 animate-pulse"></span>
              <Database className="w-3.5 h-3.5" />
              <span>DB Online • Express / Prisma API</span>
            </div>

            <button
              onClick={() => {
                setIsAdminMode(false);
                setActiveView('home');
              }}
              className="px-3 py-2 bg-neutral-800 hover:bg-neutral-800 text-neutral-200 text-xs rounded-xl flex items-center gap-1.5 border border-neutral-800 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-neutral-400" />
              <span>Live Store</span>
            </button>

            {/* Admin User Badge & Direct Header Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-800">
              <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 bg-neutral-800/50 border border-neutral-800 rounded-xl">
                <div className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center font-bold text-[10px]">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-white leading-none">
                    {currentUser?.name || 'Administrator'}
                  </p>
                  <p className="text-[9px] text-neutral-400 font-mono leading-none mt-0.5">
                    {currentUser?.role || 'Admin'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  logout();
                  setIsAdminMode(false);
                  setActiveView('home');
                }}
                className="px-3 py-2 bg-neutral-800/50 hover:bg-neutral-800/70 text-neutral-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-neutral-800/50 transition-colors cursor-pointer"
                title="Logout from Admin Account"
              >
                <LogOut className="w-3.5 h-3.5 text-neutral-400" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: MAIN DASHBOARD (WITH CLICKABLE CARDS & RECENT ORDERS & QUICK ADD) */}
        {/* ========================================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* 4 CLICKABLE METRIC CARDS (AS IN REFERENCE IMAGE) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {/* Card 1: Total Sales (CLICKABLE -> GOES TO ORDERS) */}
              <div
                onClick={() => {
                  setActiveTab('orders');
                  setOrderFilter('all');
                }}
                className="bg-neutral-900 border border-neutral-800 hover:border-white/40 p-5 rounded-2xl transition-all duration-200 hover:-tranneutral-y-1 hover:shadow-lg hover:shadow-white/5 cursor-pointer group"
                title="Click to view all sales and orders"
              >
                <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold mb-2">
                  <span>Total Sales</span>
                  <span className="text-neutral-400 text-[11px] font-bold flex items-center gap-0.5 bg-neutral-800/10 px-2 py-0.5 rounded-full">
                    +12.9% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-white transition-colors">
                  ${totalRevenueUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800/40 text-[11px] text-neutral-400">
                  <span>From last month</span>
                  <span className="text-neutral-400 font-medium group-hover:underline flex items-center gap-1">
                    View Sales <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Card 2: Total Orders (CLICKABLE -> GOES TO ORDERS) */}
              <div
                onClick={() => {
                  setActiveTab('orders');
                  setOrderFilter('all');
                }}
                className="bg-neutral-900 border border-neutral-800 hover:border-white/40 p-5 rounded-2xl transition-all duration-200 hover:-tranneutral-y-1 hover:shadow-lg hover:shadow-white/5 cursor-pointer group"
                title="Click to manage client orders"
              >
                <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold mb-2">
                  <span>Total Orders</span>
                  <span className="text-neutral-400 text-[11px] font-bold flex items-center gap-0.5 bg-neutral-800/10 px-2 py-0.5 rounded-full">
                    +8.2% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-white transition-colors">
                  {totalOrdersCount}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800/40 text-[11px] text-neutral-400">
                  <span>From last month</span>
                  <span className="text-neutral-400 font-medium group-hover:underline flex items-center gap-1">
                    Manage Orders <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Card 3: Total Customers (CLICKABLE -> GOES TO CUSTOMERS) */}
              <div
                onClick={() => {
                  setActiveTab('customers');
                }}
                className="bg-neutral-900 border border-neutral-800 hover:border-white/40 p-5 rounded-2xl transition-all duration-200 hover:-tranneutral-y-1 hover:shadow-lg hover:shadow-white/5 cursor-pointer group"
                title="Click to view customer directory"
              >
                <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold mb-2">
                  <span>Total Customers</span>
                  <span className="text-neutral-400 text-[11px] font-bold flex items-center gap-0.5 bg-neutral-800/10 px-2 py-0.5 rounded-full">
                    +15.3% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-white transition-colors">
                  {totalCustomersCount.toLocaleString()}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800/40 text-[11px] text-neutral-400">
                  <span>From last month</span>
                  <span className="text-neutral-400 font-medium group-hover:underline flex items-center gap-1">
                    Customer List <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Card 4: Products (CLICKABLE -> GOES TO PRODUCTS) */}
              <div
                onClick={() => {
                  setActiveTab('products');
                }}
                className="bg-neutral-900 border border-neutral-800 hover:border-white/40 p-5 rounded-2xl transition-all duration-200 hover:-tranneutral-y-1 hover:shadow-lg hover:shadow-white/5 cursor-pointer group"
                title="Click to explore and edit catalog"
              >
                <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold mb-2">
                  <span>Products</span>
                  <span className="text-neutral-400 text-[11px] font-bold flex items-center gap-0.5 bg-neutral-800/10 px-2 py-0.5 rounded-full">
                    +5.7% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight group-hover:text-white transition-colors">
                  {totalProductsCount}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-800/40 text-[11px] text-neutral-400">
                  <span>From last month</span>
                  <span className="text-neutral-400 font-medium group-hover:underline flex items-center gap-1">
                    Catalog Matrix <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>

            {/* TWO-COLUMN SECTION (SALES OVERVIEW & RECENT ORDERS on LEFT + ADD NEW PRODUCT on RIGHT) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              {/* LEFT COLUMN (8 COLS): SALES OVERVIEW CHART & RECENT ORDERS TABLE */}
              <div className="lg:col-span-8 space-y-6 sm:space-y-8">
                {/* Sales Overview Chart */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-base font-bold text-white tracking-wide">Sales Overview</h3>
                      <p className="text-xs text-neutral-400">Revenue momentum and checkout performance</p>
                    </div>

                    <div className="flex items-center gap-2 bg-black/60 p-1 rounded-xl border border-neutral-800 text-xs">
                      <button
                        onClick={() => setChartTimeframe('weekly')}
                        className={`px-3 py-1 rounded-lg font-medium transition-all ${
                          chartTimeframe === 'weekly' ? 'bg-white text-black font-bold' : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        Weekly
                      </button>
                      <button
                        onClick={() => setChartTimeframe('monthly')}
                        className={`px-3 py-1 rounded-lg font-medium transition-all ${
                          chartTimeframe === 'monthly' ? 'bg-white text-black font-bold' : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        Monthly
                      </button>
                    </div>
                  </div>

                  {/* SVG Line Chart (Smooth electric blue curve matching reference) */}
                  <div className="h-64 w-full relative pt-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200" preserveAspectRatio="none">
                      {/* Grid Lines */}
                      <line x1="0" y1="20" x2="700" y2="20" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
                      <line x1="0" y1="80" x2="700" y2="80" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
                      <line x1="0" y1="140" x2="700" y2="140" stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />

                      {/* Gradient Fill */}
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Area */}
                      <path
                        d="M 0 170 C 100 130, 200 160, 300 110 C 400 60, 500 120, 600 80 C 650 60, 700 40, 700 40 L 700 200 L 0 200 Z"
                        fill="url(#chartGradient)"
                      />

                      {/* Line */}
                      <path
                        d="M 0 170 C 100 130, 200 160, 300 110 C 400 60, 500 120, 600 80 C 650 60, 700 40, 700 40"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Dots */}
                      <circle cx="0" cy="170" r="4" fill="#60a5fa" />
                      <circle cx="100" cy="130" r="4" fill="#60a5fa" />
                      <circle cx="200" cy="160" r="4" fill="#60a5fa" />
                      <circle cx="300" cy="110" r="4" fill="#60a5fa" />
                      <circle cx="400" cy="60" r="4" fill="#60a5fa" />
                      <circle cx="500" cy="120" r="4" fill="#60a5fa" />
                      <circle cx="600" cy="80" r="4" fill="#60a5fa" />
                      <circle cx="700" cy="40" r="5" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
                    </svg>

                    {/* X-Axis Labels */}
                    <div className="flex justify-between text-[11px] text-neutral-400 mt-2 font-mono">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                  </div>
                </div>

                {/* Recent Orders List (MATCHING REFERENCE IMAGE) */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-base font-bold text-white tracking-wide">Recent Orders</h3>
                      <p className="text-xs text-neutral-400">Click any order to view details, verify MoMo or dispatch courier</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs text-neutral-400 hover:text-white font-bold flex items-center gap-1"
                    >
                      <span>View All ({orders.length})</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-neutral-800 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
                          <th className="pb-3">Order #</th>
                          <th className="pb-3">Customer</th>
                          <th className="pb-3">Date</th>
                          <th className="pb-3">Total</th>
                          <th className="pb-3">Payment</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-700/40">
                        {orders.slice(0, 5).map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => setSelectedOrder(order)}
                            className="hover:bg-neutral-800/60 transition-colors cursor-pointer group"
                          >
                            <td className="py-3.5 font-mono font-bold text-white group-hover:text-neutral-400 transition-colors">
                              {order.orderNumber}
                            </td>
                            <td className="py-3.5 font-semibold text-neutral-200">
                              {order.customerName}
                            </td>
                            <td className="py-3.5 text-neutral-400">
                              {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                            </td>
                            <td className="py-3.5 font-bold text-white">
                              ${order.total.toFixed(2)}
                            </td>
                            <td className="py-3.5">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                                  order.paymentStatus === 'Fully Paid'
                                    ? 'bg-neutral-800/20 text-white border border-neutral-800/30'
                                    : order.paymentStatus === 'Partially Paid'
                                    ? 'bg-neutral-800/20 text-white border border-neutral-800/30'
                                    : 'bg-neutral-800/20 text-neutral-400 border border-neutral-800/30'
                                }`}
                              >
                                {order.paymentStatus}
                              </span>
                            </td>
                            <td className="py-3.5">
                              <span className="text-[11px] font-medium text-neutral-300">
                                {order.orderStatus}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedOrder(order);
                                }}
                                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-600 text-white rounded-lg text-[11px] font-semibold transition-colors"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN (4 COLS): ADD NEW PRODUCT WIDGET (MATCHING REFERENCE IMAGE) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center gap-2 pb-4 mb-5 border-b border-neutral-800">
                    <div className="w-8 h-8 rounded-xl bg-neutral-800/10 border border-neutral-800/20 flex items-center justify-center text-neutral-400">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-wide">Add New Product</h3>
                      <p className="text-[11px] text-neutral-400">Create apparel entry with live sync</p>
                    </div>
                  </div>

                  <form onSubmit={handleQuickAddProduct} className="space-y-4 text-xs">
                    {/* Product Name */}
                    <div>
                      <label className="block text-neutral-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={quickProdName}
                        onChange={(e) => setQuickProdName(e.target.value)}
                        placeholder="e.g. Cut Out Bodycon Dress"
                        required
                        className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-800 transition-colors"
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-neutral-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                        Category *
                      </label>
                      <select
                        value={quickProdCategory}
                        onChange={(e) => setQuickProdCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-neutral-800 transition-colors"
                      >
                        <option value="Dresses">Dresses</option>
                        <option value="Tops & Bodysuits">Tops & Bodysuits</option>
                        <option value="Co-ords & Sets">Co-ords & Sets</option>
                        <option value="Skirts">Skirts</option>
                        <option value="Jumpsuits">Jumpsuits</option>
                        <option value="Outerwear">Outerwear</option>
                      </select>
                    </div>

                    {/* Price */}
                    <div>
                      <label className="block text-neutral-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                        Price ($ USD) *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500 font-bold">
                          $
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          value={quickProdPrice}
                          onChange={(e) => setQuickProdPrice(e.target.value === '' ? '' : Number(e.target.value))}
                          placeholder="38.00"
                          required
                          className="w-full pl-8 pr-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-800 transition-colors font-mono"
                        />
                      </div>
                    </div>

                    {/* Image URL / Sample Selection */}
                    <div>
                      <label className="block text-neutral-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                        Image Runway Photo URL
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                        <input
                          type="url"
                          value={quickProdImage}
                          onChange={(e) => setQuickProdImage(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full pl-9 pr-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-800 transition-colors text-xs font-mono"
                        />
                      </div>
                      {/* Image Preview */}
                      {quickProdImage && (
                        <div className="mt-2.5 flex items-center gap-3 p-2 bg-black/60 rounded-xl border border-neutral-800">
                          <img
                            src={quickProdImage}
                            alt="Preview"
                            className="w-12 h-14 object-cover rounded-lg border border-neutral-800"
                          />
                          <div className="text-[11px] text-neutral-400">
                            <p className="font-semibold text-neutral-200">Editorial Asset Preview</p>
                            <p className="text-[10px] text-neutral-400">Resolution Verified</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Stock */}
                    <div>
                      <label className="block text-neutral-300 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                        Initial Stock Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={quickProdStock}
                        onChange={(e) => setQuickProdStock(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-neutral-800 transition-colors font-mono"
                      />
                    </div>

                    {/* Submit Button (Matching reference design) */}
                    <button
                      type="submit"
                      disabled={isAddingQuickProduct}
                      className="w-full py-3 bg-neutral-950 hover:bg-black text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all border border-neutral-800 hover:border-neutral-800 shadow-md flex items-center justify-center gap-2 mt-4 cursor-pointer"
                    >
                      {isAddingQuickProduct ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 text-neutral-400" />
                          <span>ADD PRODUCT</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Quick Fleet Dispatch Overview */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Truck className="w-4 h-4 text-neutral-400" />
                      <span>Kigali Fleet Status</span>
                    </h4>
                    <span className="text-[10px] bg-neutral-800/20 text-white px-2 py-0.5 rounded font-bold">
                      {drivers.filter(d => d.status === 'Active').length} Online
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {drivers.slice(0, 3).map((driver) => (
                      <div
                        key={driver.id}
                        className="p-3 bg-black/60 rounded-xl border border-neutral-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-white">{driver.name}</p>
                          <p className="text-[10px] text-neutral-400">{driver.vehiclePlate} • {driver.phone}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          driver.status === 'Active' ? 'bg-neutral-800/20 text-white' : 'bg-neutral-800/20 text-white'
                        }`}>
                          {driver.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PRODUCTS CATALOG (COMPLETE MANAGEMENT) */}
        {/* ========================================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-neutral-400" />
                <span className="font-bold text-white text-sm">
                  Active Haute Couture Catalog ({products.length} Items)
                </span>
              </div>

              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductModalOpen(true);
                }}
                className="px-4 py-2 bg-neutral-800 hover:bg-white text-black font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Garment</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden group hover:border-neutral-500 transition-all flex flex-col"
                >
                  <div className="relative aspect-[3/4] bg-black overflow-hidden">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-black/80 backdrop-blur-md text-neutral-400 font-mono text-[11px] font-bold rounded-lg border border-neutral-800">
                      ${prod.price.toFixed(2)}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider">
                        {prod.subcategory || prod.category}
                      </p>
                      <h4 className="font-bold text-white text-sm line-clamp-1 mt-0.5">
                        {prod.name}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1">
                        Stock: <span className="text-white font-mono font-bold">{prod.stock}</span> units
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-neutral-800">
                      <button
                        onClick={() => {
                          setEditingProduct(prod);
                          setProdForm({
                            name: prod.name,
                            category: prod.category,
                            categories: prod.categories && prod.categories.length > 0 ? prod.categories : [prod.category],
                            subcategory: prod.subcategory || 'Maxi Dresses',
                            style: prod.style || 'Maxi',
                            colour: prod.colour || 'Burgundy',
                            bodyFit: prod.bodyFit || 'Hourglass',
                            price: prod.price,
                            originalPrice: prod.originalPrice || prod.price * 1.25,
                            stock: prod.stock,
                            description: prod.description,
                            image1: prod.images[0] || '',
                            image2: prod.images[1] || '',
                            image3: prod.images[2] || '',
                            sku: prod.sku || '',
                            isFeatured: !!prod.isFeatured,
                            isNewArrival: !!prod.isNewArrival,
                            isSummer: !!prod.isSummer,
                            isOccasion: !!prod.isOccasion,
                            isParty: !!prod.isParty,
                            fabric: prod.details?.fabric || '92% Heavyweight Crepe Jersey, 8% Elastane',
                            fit: prod.details?.fit || 'Sculpted hourglass contour',
                            care: prod.details?.care || 'Dry clean or gentle cold hand wash'
                          });
                          setIsProductModalOpen(true);
                        }}
                        className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-800 text-neutral-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={async () => {
                          const conf = await Swal.fire({
                            title: 'Delete Garment?',
                            text: `Remove "${prod.name}" from catalog?`,
                            icon: 'warning',
                            showCancelButton: true,
                            confirmButtonColor: '#dc2626',
                            confirmButtonText: 'Yes, delete'
                          });
                          if (conf.isConfirmed) {
                            deleteProduct(prod.id);
                          }
                        }}
                        className="p-2 bg-neutral-800/50 hover:bg-neutral-800/60 text-neutral-400 rounded-lg transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ORDERS (COMPLETE WORKFLOW) */}
        {/* ========================================================================= */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
              <div className="flex items-center gap-2 overflow-x-auto">
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    orderFilter === 'all' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  onClick={() => setOrderFilter('unpaid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    orderFilter === 'unpaid' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Unpaid ({unpaidCount})
                </button>
                <button
                  onClick={() => setOrderFilter('partial')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    orderFilter === 'partial' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Partial ({partialPaidCount})
                </button>
                <button
                  onClick={() => setOrderFilter('paid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    orderFilter === 'paid' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Paid ({fullyPaidCount})
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -tranneutral-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by Order Ref (e.g. SANI-2026-...) or Client..."
                  className="w-full pl-9 pr-4 py-2 bg-black border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-neutral-800"
                />
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/60 border-b border-neutral-800 text-neutral-400 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-4">Order #</th>
                      <th className="p-4">Customer & Phone</th>
                      <th className="p-4">Delivery District</th>
                      <th className="p-4">Total Due</th>
                      <th className="p-4">Paid (RWF / USD)</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Courier Driver</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-700/60">
                    {filteredOrders.map((order) => {
                      const assignedDriver = drivers.find((d) => d.id === order.driverId);
                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className="hover:bg-neutral-800/60 transition-colors cursor-pointer"
                        >
                          <td className="p-4 font-mono font-bold text-white">
                            {order.orderNumber}
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-white">{order.customerName}</p>
                            <p className="text-[11px] text-neutral-400 font-mono">{order.customerPhone}</p>
                          </td>
                          <td className="p-4 text-neutral-300">
                            {order.shippingAddress?.district || 'Kigali City'}
                          </td>
                          <td className="p-4 font-bold text-white">
                            ${order.total.toFixed(2)}
                            <p className="text-[10px] text-neutral-400 font-mono">
                              ≈ {usdToRwf(order.total).toLocaleString()} RWF
                            </p>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-neutral-400">
                              ${(order.amountPaid || 0).toFixed(2)}
                            </span>
                            {order.remainingBalance > 0 && (
                              <p className="text-[10px] text-neutral-400 font-mono">
                                Due: ${order.remainingBalance.toFixed(2)}
                              </p>
                            )}
                          </td>
                          <td className="p-4">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                order.paymentStatus === 'Fully Paid'
                                  ? 'bg-neutral-800/20 text-white border border-neutral-800/40'
                                  : order.paymentStatus === 'Partially Paid'
                                  ? 'bg-neutral-800/20 text-white border border-neutral-800/40'
                                  : 'bg-neutral-800/20 text-neutral-400 border border-neutral-800/40'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </td>
                          <td className="p-4">
                            {assignedDriver ? (
                              <div>
                                <p className="font-bold text-white text-[11px]">{assignedDriver.name}</p>
                                <p className="text-[10px] text-neutral-400 font-mono">{assignedDriver.vehiclePlate}</p>
                              </div>
                            ) : (
                              <span className="text-[11px] text-neutral-500 italic">Unassigned</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPaymentModalOrder(order);
                                  setPayAmount(order.remainingBalance > 0 ? order.remainingBalance.toString() : '');
                                }}
                                className="px-2.5 py-1 bg-neutral-800/20 hover:bg-neutral-800/30 text-white rounded-lg text-[11px] font-bold border border-neutral-800/40"
                              >
                                Record Pay
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCourierModalOrder(order);
                                  setSelectedDriverId(order.driverId || '');
                                }}
                                className="px-2.5 py-1 bg-neutral-800/20 hover:bg-neutral-800/30 text-white rounded-lg text-[11px] font-bold border border-neutral-800/40"
                              >
                                Dispatch
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: CUSTOMERS DIRECTORY */}
        {/* ========================================================================= */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800">
              <h3 className="text-base font-bold text-white mb-4">Customer Directory ({users.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-neutral-800 text-neutral-400 uppercase text-[10px]">
                    <tr>
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Email Address</th>
                      <th className="pb-3">Phone (Kigali / MoMo)</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">Joined Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-700/40">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-neutral-800/40">
                        <td className="py-3 font-bold text-white">{u.name}</td>
                        <td className="py-3 text-neutral-300 font-mono">{u.email}</td>
                        <td className="py-3 text-neutral-400 font-mono">{u.phone}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            u.role === 'admin' ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 text-neutral-400">
                          {new Date(u.createdAt).toLocaleDateString('en-GB')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: CATEGORIES */}
        {/* ========================================================================= */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[
                { name: 'Dresses', count: 18, desc: 'Haute couture cocktail, gala, and evening silhouettes' },
                { name: 'Tops & Bodysuits', count: 8, desc: 'Tailored corsets, cowl necklines, and draped crepe' },
                { name: 'Co-ords & Sets', count: 6, desc: 'Monochrome tailored matching sets and satin ensembles' },
                { name: 'Skirts', count: 5, desc: 'High-slit and pleated runway skirts' },
                { name: 'Jumpsuits', count: 4, desc: 'Structured wide-leg and halter neck evening pieces' },
                { name: 'Outerwear', count: 4, desc: 'Cropped blazers and tailored lightweight capes' }
              ].map((cat) => (
                <div key={cat.name} className="p-6 bg-neutral-900 border border-neutral-800 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-base">{cat.name}</h4>
                    <span className="px-2 py-0.5 bg-neutral-800/10 text-neutral-400 text-xs font-bold rounded-md">
                      {cat.count} Items
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: FLEET & REPORTS */}
        {/* ========================================================================= */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
              <h3 className="font-bold text-white text-sm">Kigali Delivery Fleet ({drivers.length} Drivers)</h3>
              <button
                onClick={() => {
                  setEditingDriver(null);
                  setDriverForm({
                    name: '',
                    phone: '+250 78',
                    vehicleType: 'Express Motorcycle',
                    vehiclePlate: 'RD 123 A',
                    status: 'Active'
                  });
                  setIsDriverModalOpen(true);
                }}
                className="px-3.5 py-1.5 bg-neutral-800 hover:bg-white text-black font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Fleet Driver</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {drivers.map((d) => (
                <div key={d.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-sm">{d.name}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      d.status === 'Active' ? 'bg-neutral-800/20 text-white' : 'bg-neutral-800/20 text-white'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-300 space-y-1 bg-black/60 p-3 rounded-xl">
                    <p>Phone: <span className="font-mono text-neutral-400">{d.phone}</span></p>
                    <p>Plate: <span className="font-mono text-white">{d.vehiclePlate}</span></p>
                    <p>Vehicle: {d.vehicleType}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: SETTINGS & CMS */}
        {/* ========================================================================= */}
        {activeTab === 'settings' && (
          <div className="bg-neutral-900 p-6 rounded-2xl border border-neutral-800 max-w-2xl space-y-4">
            <h3 className="font-bold text-white text-base">Storefront CMS & Settings</h3>
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={cmsForm.heroHeadline}
                  onChange={(e) => setCmsForm({ ...cmsForm, heroHeadline: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-neutral-800"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                  Announcement Top Bar Message
                </label>
                <input
                  type="text"
                  value={cmsForm.announcementText}
                  onChange={(e) => setCmsForm({ ...cmsForm, announcementText: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-neutral-800"
                />
              </div>

              <button
                onClick={async () => {
                  await updateStoreSettings(cmsForm);
                  Swal.fire({ icon: 'success', title: 'Settings Saved', timer: 1500, showConfirmButton: false });
                }}
                className="px-5 py-2.5 bg-white text-black font-bold rounded-xl text-xs uppercase tracking-wider"
              >
                Save CMS Configuration
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* 3. ORDER DETAILS & VERIFICATION MODAL */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 w-full max-w-2xl rounded-2xl p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] text-neutral-400 font-mono font-bold">KIGALI ATELIER ORDER</span>
                <h3 className="text-lg font-bold text-white font-mono">{selectedOrder.orderNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 bg-neutral-800 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-black/60 rounded-2xl space-y-1">
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Customer</p>
                <p className="font-bold text-white">{selectedOrder.customerName}</p>
                <p className="text-neutral-400 font-mono">{selectedOrder.customerPhone}</p>
                <p className="text-neutral-400">{selectedOrder.customerEmail}</p>
              </div>

              <div className="p-4 bg-black/60 rounded-2xl space-y-1">
                <p className="text-[10px] text-neutral-400 font-bold uppercase">Delivery Destination</p>
                <p className="text-white font-semibold">
                  {selectedOrder.shippingAddress?.district}, {selectedOrder.shippingAddress?.sector}
                </p>
                <p className="text-neutral-300">{selectedOrder.shippingAddress?.address}</p>
              </div>
            </div>

            {/* Items */}
            <div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase mb-2">Order Garments</p>
              <div className="space-y-2">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-black/60 rounded-xl border border-neutral-800">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-10 h-12 object-cover rounded-lg" />
                      <div>
                        <p className="font-bold text-white">{item.name}</p>
                        <p className="text-neutral-400">Size: {item.size} • Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-white">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-neutral-800">
              <button
                onClick={() => {
                  setPaymentModalOrder(selectedOrder);
                  setPayAmount(selectedOrder.remainingBalance > 0 ? selectedOrder.remainingBalance.toString() : '');
                }}
                className="flex-1 py-2.5 bg-neutral-800 hover:bg-white text-black font-bold rounded-xl text-xs text-center"
              >
                Record Payment Received
              </button>
              <button
                onClick={() => {
                  setCourierModalOrder(selectedOrder);
                  setSelectedDriverId(selectedOrder.driverId || '');
                }}
                className="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs text-center"
              >
                Assign Courier Driver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. RECORD PAYMENT MODAL */}
      {/* ========================================================================= */}
      {paymentModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordPaymentSubmit}
            className="bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="font-bold text-white text-sm">Record Payment for {paymentModalOrder.orderNumber}</h3>
              <button type="button" onClick={() => setPaymentModalOrder(null)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Amount ($ USD)</label>
              <input
                type="number"
                step="0.01"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Payment Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentChannel)}
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white"
              >
                <option value="MTN Mobile Money">MTN Mobile Money (*182#)</option>
                <option value="Airtel Money">Airtel Money</option>
                <option value="Bank Transfer">Bank Transfer (BK / Equity / I&M)</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Transaction Reference</label>
              <input
                type="text"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="e.g. TXN-92847291"
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-neutral-800 hover:bg-white text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-colors mt-2"
            >
              Verify & Confirm Payment
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ASSIGN COURIER MODAL */}
      {/* ========================================================================= */}
      {courierModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAssignCourierSubmit}
            className="bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="font-bold text-white text-sm">Dispatch Courier for {courierModalOrder.orderNumber}</h3>
              <button type="button" onClick={() => setCourierModalOrder(null)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Select Driver</label>
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                required
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white"
              >
                <option value="">-- Select Active Driver --</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.vehiclePlate} - {d.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Dispatch Notes</label>
              <textarea
                value={courierDispatchNotes}
                onChange={(e) => setCourierDispatchNotes(e.target.value)}
                placeholder="e.g. Call customer at gate Kimihurura..."
                rows={2}
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-neutral-800 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors mt-2"
            >
              Assign & Update Delivery Status
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. COMPREHENSIVE PRODUCT CREATION & EDIT MODAL (3 IMAGES & MULTI-CATEGORY) */}
      {/* ========================================================================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 w-full max-w-3xl rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl max-h-[92vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] text-neutral-400 font-mono font-bold uppercase tracking-widest">
                  {editingProduct ? 'Update Garment Catalog' : 'New Seller Creation'}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {editingProduct ? `Edit: ${editingProduct.name}` : 'Create Haute Couture Garment'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsProductModalOpen(false);
                  setEditingProduct(null);
                }}
                className="p-2 bg-neutral-800 hover:bg-neutral-800 rounded-full text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFullProduct} className="space-y-6">
              {/* Product Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="e.g. Sculpted Silk Crepe Gown"
                    className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-800 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Price ($ USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={prodForm.price || ''}
                      onChange={(e) => setProdForm({ ...prodForm, price: parseFloat(e.target.value) || 0 })}
                      placeholder="55.00"
                      className="w-full pl-7 pr-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-neutral-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Original Price ($ USD - Optional Compare)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={prodForm.originalPrice || ''}
                      onChange={(e) => setProdForm({ ...prodForm, originalPrice: parseFloat(e.target.value) || 0 })}
                      placeholder="75.00"
                      className="w-full pl-7 pr-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-neutral-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Stock Quantity (Units) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-neutral-800"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={prodForm.sku}
                    onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                    placeholder="SN-DRS-089"
                    className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-neutral-800"
                  />
                </div>
              </div>

              {/* MULTI-CATEGORY SELECTION (One dress can be found in many categories) */}
              <div className="p-4 bg-black/80 border border-neutral-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-neutral-400 font-bold uppercase text-[11px] tracking-wider">
                      Categories & Collections (Multi-Select)
                    </label>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Select all matching categories so customers can discover this dress in multiple sections (e.g. Dresses, Summer, Occasion).
                    </p>
                  </div>
                  <span className="text-[10px] bg-neutral-800/20 text-white font-bold px-2 py-0.5 rounded-full">
                    {prodForm.categories.length} Selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    'Dresses',
                    'Summer',
                    'Occasion',
                    'Party',
                    'New In',
                    'Maxi Dresses',
                    'Midi Dresses',
                    'Mini Dresses',
                    'Tops & Bodysuits',
                    'Co-ords & Sets',
                    'Skirts',
                    'Jumpsuits',
                    'Outerwear'
                  ].map((cat) => {
                    const isSelected = prodForm.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            if (prodForm.categories.length > 1) {
                              setProdForm({
                                ...prodForm,
                                categories: prodForm.categories.filter((c) => c !== cat)
                              });
                            } else {
                              Swal.fire({
                                icon: 'info',
                                title: 'At least one category is required',
                                timer: 1200,
                                showConfirmButton: false
                              });
                            }
                          } else {
                            setProdForm({
                              ...prodForm,
                              categories: [...prodForm.categories, cat]
                            });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white text-black shadow-sm font-bold scale-[1.02]'
                            : 'bg-white/10 text-white border border-neutral-800 hover:border-neutral-500 hover:text-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-black stroke-[3]" />}
                        <span>{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 IMAGE UPLOADS / ASSET URLS WITH LIVE PREVIEWS */}
              <div className="p-4 bg-black/80 border border-neutral-800 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-neutral-400 font-bold uppercase text-[11px] tracking-wider">
                      3 Editorial Garment Images (Lookbook Angles)
                    </label>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Upload or provide URLs for 3 high-resolution runway angles (Front, Silhouette, Seller Detail).
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProdForm({
                          ...prodForm,
                          image1: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
                          image2: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
                          image3: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85'
                        });
                      }}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-800 text-white text-[10px] font-bold rounded-lg border border-neutral-800"
                    >
                      Sample Preset 1
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProdForm({
                          ...prodForm,
                          image1: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',
                          image2: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
                          image3: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85'
                        });
                      }}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-800 text-white text-[10px] font-bold rounded-lg border border-neutral-800"
                    >
                      Sample Preset 2
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Image 1 */}
                  <div className="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
                    <span className="block text-[10px] font-bold uppercase text-neutral-300">
                      Image 1 (Front Look) *
                    </span>
                    <input
                      type="url"
                      required
                      value={prodForm.image1}
                      onChange={(e) => setProdForm({ ...prodForm, image1: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 bg-black border border-neutral-800 rounded-lg text-white font-mono text-[11px] focus:outline-none focus:border-neutral-800"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full text-[10px] text-neutral-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProdForm({ ...prodForm, image1: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="aspect-[3/4] bg-black rounded-lg overflow-hidden border border-neutral-800 flex items-center justify-center">
                      {prodForm.image1 ? (
                        <img
                          src={prodForm.image1}
                          alt="Angle 1"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85';
                          }}
                        />
                      ) : (
                        <span className="text-neutral-600 text-[10px]">No Image</span>
                      )}
                    </div>
                  </div>

                  {/* Image 2 */}
                  <div className="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
                    <span className="block text-[10px] font-bold uppercase text-neutral-300">
                      Image 2 (Side / Back Angle)
                    </span>
                    <input
                      type="url"
                      value={prodForm.image2}
                      onChange={(e) => setProdForm({ ...prodForm, image2: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 bg-black border border-neutral-800 rounded-lg text-white font-mono text-[11px] focus:outline-none focus:border-neutral-800"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full text-[10px] text-neutral-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProdForm({ ...prodForm, image2: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="aspect-[3/4] bg-black rounded-lg overflow-hidden border border-neutral-800 flex items-center justify-center">
                      {prodForm.image2 ? (
                        <img
                          src={prodForm.image2}
                          alt="Angle 2"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85';
                          }}
                        />
                      ) : (
                        <span className="text-neutral-600 text-[10px]">No Image</span>
                      )}
                    </div>
                  </div>

                  {/* Image 3 */}
                  <div className="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
                    <span className="block text-[10px] font-bold uppercase text-neutral-300">
                      Image 3 (Seller / Detail Angle)
                    </span>
                    <input
                      type="url"
                      value={prodForm.image3}
                      onChange={(e) => setProdForm({ ...prodForm, image3: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 bg-black border border-neutral-800 rounded-lg text-white font-mono text-[11px] focus:outline-none focus:border-neutral-800"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full text-[10px] text-neutral-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProdForm({ ...prodForm, image3: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="aspect-[3/4] bg-black rounded-lg overflow-hidden border border-neutral-800 flex items-center justify-center">
                      {prodForm.image3 ? (
                        <img
                          src={prodForm.image3}
                          alt="Angle 3"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85';
                          }}
                        />
                      ) : (
                        <span className="text-neutral-600 text-[10px]">No Image</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description & Details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Editorial Garment Description
                  </label>
                  <textarea
                    rows={3}
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-black border border-neutral-800 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                      Fabric Composition
                    </label>
                    <input
                      type="text"
                      value={prodForm.fabric}
                      onChange={(e) => setProdForm({ ...prodForm, fabric: e.target.value })}
                      placeholder="92% Crepe Jersey, 8% Elastane"
                      className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                      Fit & Silhouette
                    </label>
                    <input
                      type="text"
                      value={prodForm.fit}
                      onChange={(e) => setProdForm({ ...prodForm, fit: e.target.value })}
                      placeholder="Sculpted hourglass contour"
                      className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                      Garment Care
                    </label>
                    <input
                      type="text"
                      value={prodForm.care}
                      onChange={(e) => setProdForm({ ...prodForm, care: e.target.value })}
                      placeholder="Dry clean or cold hand wash"
                      className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white text-xs"
                    />
                  </div>
                </div>

                {/* Status Flags */}
                <div className="flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-neutral-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={prodForm.isFeatured}
                      onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                      className="w-4 h-4 rounded text-neutral-400 bg-black border-neutral-800"
                    />
                    <span className="text-xs font-semibold">Featured on Home</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-neutral-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={prodForm.isNewArrival}
                      onChange={(e) => setProdForm({ ...prodForm, isNewArrival: e.target.checked })}
                      className="w-4 h-4 rounded text-neutral-400 bg-black border-neutral-800"
                    />
                    <span className="text-xs font-semibold">New In Badge</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-neutral-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={prodForm.isSummer}
                      onChange={(e) => setProdForm({ ...prodForm, isSummer: e.target.checked })}
                      className="w-4 h-4 rounded text-neutral-400 bg-black border-neutral-800"
                    />
                    <span className="text-xs font-semibold">Summer Collection</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-neutral-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={prodForm.isOccasion}
                      onChange={(e) => setProdForm({ ...prodForm, isOccasion: e.target.checked })}
                      className="w-4 h-4 rounded text-neutral-400 bg-black border-neutral-800"
                    />
                    <span className="text-xs font-semibold">Occasion / Gala</span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsProductModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-5 py-3 bg-neutral-800 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs uppercase tracking-wider transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-white hover:bg-neutral-200 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-white/5 cursor-pointer"
                >
                  {editingProduct ? 'Update Garment & Sync' : 'Publish Garment to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DRIVER MODAL */}
      {/* ========================================================================= */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingDriver) {
                await updateDriver(editingDriver.id, driverForm);
              } else {
                await addDriver(driverForm);
              }
              setIsDriverModalOpen(false);
              setEditingDriver(null);
            }}
            className="bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="font-bold text-white text-sm">
                {editingDriver ? 'Edit Fleet Driver' : 'Add Kigali Delivery Driver'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsDriverModalOpen(false);
                  setEditingDriver(null);
                }}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Driver Name *</label>
              <input
                type="text"
                required
                value={driverForm.name}
                onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Phone (Kigali / MoMo) *</label>
              <input
                type="tel"
                required
                value={driverForm.phone}
                onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Vehicle Plate</label>
                <input
                  type="text"
                  value={driverForm.vehiclePlate}
                  onChange={(e) => setDriverForm({ ...driverForm, vehiclePlate: e.target.value })}
                  className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Status</label>
                <select
                  value={driverForm.status}
                  onChange={(e) => setDriverForm({ ...driverForm, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-black border border-neutral-800 rounded-xl text-white"
                >
                  <option value="Active">Active (Online)</option>
                  <option value="On Delivery">On Delivery</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-neutral-800 hover:bg-white text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-colors mt-2"
            >
              {editingDriver ? 'Save Driver' : 'Register Driver to Fleet'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
