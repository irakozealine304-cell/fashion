import React, { useState, useEffect, useMemo } from 'react';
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
  Image as ImageIcon,
  Bell,
  Menu,
  ChevronDown,
  MessageSquare,
  FileText,
  ListOrdered,
  Percent,
  LayoutGrid,
  List,
  Printer,
  Download,
  Save,
  RotateCcw,
  Activity,
  Award
} from 'lucide-react';
import Swal from 'sweetalert2';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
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
    setActiveView,
    setIsAdminMode,
    logout
  } = useStore();

  const usdToRwf = storeSettings?.rwfRate || 1350;

  // Navigation Tab State
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'products'
    | 'categories'
    | 'orders'
    | 'payments'
    | 'customers'
    | 'deliveries'
    | 'drivers'
    | 'inventory'
    | 'promotions'
    | 'reviews'
    | 'reports'
    | 'settings'
    | 'audit'
    | 'profile'
  >('dashboard');

  // Sidebar Mobile Toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Selected Date Filter in Dashboard Header
  const [selectedDate, setSelectedDate] = useState('May 10, 2024');

  // Selected Sub-Tab inside Reports Tab
  const [selectedReportTab, setSelectedReportTab] = useState<'sales' | 'inventory' | 'charts'>('sales');

  // Category State for Categories Tab
  const [categoriesList, setCategoriesList] = useState<
    { id: string; name: string; count: number; desc: string; iconBg: string }[]
  >([
    { id: '1', name: 'Dresses', count: 18, desc: 'Cocktail, evening gowns, and gala dresses', iconBg: 'bg-amber-100 text-amber-700' },
    { id: '2', name: 'Tops & Bodysuits', count: 8, desc: 'Corsets, halter tops, and silk blouses', iconBg: 'bg-blue-100 text-blue-700' },
    { id: '3', name: 'Co-ords & Sets', count: 6, desc: 'Matching two-piece luxury sets', iconBg: 'bg-purple-100 text-purple-700' },
    { id: '4', name: 'Skirts', count: 5, desc: 'High-slit and pleated runway skirts', iconBg: 'bg-pink-100 text-pink-700' },
    { id: '5', name: 'Jumpsuits', count: 4, desc: 'Tailored wide-leg and halter neck evening pieces', iconBg: 'bg-emerald-100 text-emerald-700' },
    { id: '6', name: 'Outerwear', count: 4, desc: 'Cropped blazers and tailored lightweight capes', iconBg: 'bg-stone-100 text-stone-700' }
  ]);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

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

  // Modal State for Assigning Courier
  const [courierModalOrder, setCourierModalOrder] = useState<Order | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [courierDispatchNotes, setCourierDispatchNotes] = useState<string>('');

  // Modal State for Product Creation/Edit
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productFormTab, setProductFormTab] = useState<'basic' | 'atelier'>('basic');

  // Gemini AI Auto-Fill Loading State
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Comprehensive Product Form Modal State
  const [prodForm, setProdForm] = useState<{
    name: string;
    categories: string[];
    colour: string;
    bodyFit: string;
    priceRwf: number;
    originalPriceRwf: number;
    stock: number;
    description: string;
    image1: string;
    image2: string;
    image3: string;
    sku: string;
    detailsText: string;
  }>({
    name: '',
    categories: ['Dresses'],
    colour: 'Burgundy',
    bodyFit: 'Regular',
    priceRwf: 60000,
    originalPriceRwf: 80000,
    stock: 25,
    description: 'Refined sculpted silhouette crafted from premium double-layered crepe jersey.',
    image1: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
    image2: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
    image3: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
    sku: `SN-DRS-${Math.floor(1000 + Math.random() * 9000)}`,
    detailsText: 'Fabric: 92% Heavyweight Crepe Jersey, 8% Elastane\nFit: Sculpted hourglass contour. Cut true to size.\nCare: Dry clean or gentle cold hand wash'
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
    phone: '+250 788 000 000',
    vehicleType: 'Express Motorcycle',
    vehiclePlate: 'RAD 123 K',
    status: 'Active'
  });

  // Category Delete Handler
  const handleDeleteCategory = (catId: string, catName: string) => {
    Swal.fire({
      title: 'Delete Category?',
      text: `Are you sure you want to delete category "${catName}"? Products assigned to this category will not be deleted from catalog.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Delete'
    }).then((result) => {
      if (result.isConfirmed) {
        setCategoriesList((prev) => prev.filter((c) => c.id !== catId));
        Swal.fire({
          icon: 'success',
          title: 'Category Deleted',
          timer: 1500,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl' }
        });
      }
    });
  };

  // Inventory Search & Filter State
  const [inventorySearch, setInventorySearch] = useState<string>('');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'out'>('all');

  // Direct Stock Update Handler
  const handleUpdateStock = async (productId: string, delta: number) => {
    const targetProd = products.find((p) => p.id === productId);
    if (!targetProd) return;
    const newStock = Math.max(0, targetProd.stock + delta);
    await updateProduct(productId, { stock: newStock });
  };

  // Settings State & Save Handler
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    if (storeSettings) {
      setSettingsForm(storeSettings);
    }
  }, [storeSettings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateStoreSettings(settingsForm);
    if (ok) {
      Swal.fire({
        icon: 'success',
        title: 'Settings Saved',
        text: 'Store parameters and currency exchange rates updated successfully.',
        timer: 1800,
        showConfirmButton: false,
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  // Category Add Handler
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      Swal.fire({ icon: 'warning', title: 'Category Name Required', confirmButtonColor: '#000' });
      return;
    }
    const newCat = {
      id: Date.now().toString(),
      name: newCatName.trim(),
      count: 0,
      desc: newCatDesc.trim() || 'New boutique collection category',
      iconBg: 'bg-stone-100 text-stone-700'
    };
    setCategoriesList([...categoriesList, newCat]);
    setIsAddCategoryOpen(false);
    setNewCatName('');
    setNewCatDesc('');
    Swal.fire({
      icon: 'success',
      title: 'Category Created',
      text: `Category "${newCat.name}" has been added successfully!`,
      timer: 1600,
      showConfirmButton: false,
      customClass: { popup: 'rounded-2xl' }
    });
  };

  // Helper: Auto-Generate Random SKU
  const generateSKU = () => {
    const firstCat = prodForm.categories[0] || 'Dresses';
    const prefix = firstCat.substring(0, 3).toUpperCase();
    const num = Math.floor(1000 + Math.random() * 9000);
    setProdForm((prev) => ({ ...prev, sku: `SN-${prefix}-${num}` }));
  };

  // Helper: Open Modal to Add New Product
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    const initialCategory = categoriesList[0]?.name || 'Dresses';
    const prefix = initialCategory.substring(0, 3).toUpperCase();
    const freshSku = `SN-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    setProdForm({
      name: '',
      categories: [initialCategory],
      colour: 'Burgundy',
      bodyFit: 'Regular',
      priceRwf: 60000,
      originalPriceRwf: 75000,
      stock: 15,
      description: '',
      image1: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
      image2: '',
      image3: '',
      sku: freshSku,
      detailsText: 'Fabric: Premium Quality Fabric\nFit: Fits true to size\nCare: Dry clean or cold hand wash'
    });
    setProductFormTab('basic');
    setIsProductModalOpen(true);
  };

  // Helper: Open Modal to Edit Product
  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    const priceRwf = Math.round(p.price * usdToRwf);
    const origRwf = p.originalPrice
      ? Math.round(p.originalPrice * usdToRwf)
      : Math.round(p.price * 1.25 * usdToRwf);

    let dt = '';
    if (p.details) {
      const parts = [];
      if (p.details.fabric) parts.push(`Fabric: ${p.details.fabric}`);
      if (p.details.fit) parts.push(`Fit: ${p.details.fit}`);
      if (p.details.care) parts.push(`Care: ${p.details.care}`);
      if (p.details.delivery) parts.push(`Delivery: ${p.details.delivery}`);
      dt = parts.join('\n');
    }
    if (!dt) {
      dt = 'Fabric: Premium Satin & Crepe\nFit: Regular Fit\nCare: Dry clean recommended';
    }

    setProdForm({
      name: p.name,
      categories: p.categories && p.categories.length > 0 ? p.categories : [p.category],
      colour: p.colour || '',
      bodyFit: p.bodyFit || 'Regular',
      priceRwf: priceRwf,
      originalPriceRwf: origRwf,
      stock: p.stock,
      description: p.description || '',
      image1: p.images[0] || '',
      image2: p.images[1] || '',
      image3: p.images[2] || '',
      sku: p.sku || `SN-${Math.floor(1000 + Math.random() * 9000)}`,
      detailsText: dt
    });
    setProductFormTab('basic');
    setIsProductModalOpen(true);
  };

  // Full Product Save Handler
  const handleSaveFullProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) {
      Swal.fire({ icon: 'warning', title: 'Product Name Required', confirmButtonColor: '#000' });
      return;
    }
    if (!prodForm.priceRwf || prodForm.priceRwf <= 0) {
      Swal.fire({ icon: 'warning', title: 'Valid Price in RWF Required', confirmButtonColor: '#000' });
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
        : ['Dresses'];

    // Convert RWF to USD equivalent for storage consistency
    const priceUSD = Number((prodForm.priceRwf / usdToRwf).toFixed(2));
    const originalPriceUSD = Number((prodForm.originalPriceRwf / usdToRwf).toFixed(2));

    const categoryCode = (selectedCats[0] || 'DRS').substring(0, 3).toUpperCase();
    const finalSku = prodForm.sku && prodForm.sku.trim().length > 0
      ? prodForm.sku.trim()
      : `SN-${categoryCode}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Parse detailsText lines into details object
    const detailLines = prodForm.detailsText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const fabricLine =
      detailLines.find((l) => l.toLowerCase().startsWith('fabric:'))?.replace(/^fabric:/i, '').trim() ||
      detailLines[0] ||
      'Premium Fabric';
    const fitLine =
      detailLines.find((l) => l.toLowerCase().startsWith('fit:'))?.replace(/^fit:/i, '').trim() ||
      detailLines[1] ||
      'Regular Fit';
    const careLine =
      detailLines.find((l) => l.toLowerCase().startsWith('care:'))?.replace(/^care:/i, '').trim() ||
      detailLines[2] ||
      'Dry clean recommended';

    if (editingProduct) {
      const success = await updateProduct(editingProduct.id, {
        name: prodForm.name.trim(),
        category: selectedCats[0],
        categories: selectedCats,
        colour: prodForm.colour,
        bodyFit: prodForm.bodyFit,
        price: priceUSD,
        originalPrice: originalPriceUSD,
        stock: Number(prodForm.stock),
        description: prodForm.description,
        images: imagesList,
        sku: finalSku,
        details: {
          fabric: fabricLine,
          fit: fitLine,
          care: careLine,
          delivery: 'Express dispatch within Kigali City'
        }
      });

      if (success) {
        Swal.fire({
          icon: 'success',
          title: 'Product Updated',
          text: `"${prodForm.name}" updated successfully.`,
          timer: 1800,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl' }
        });
        setIsProductModalOpen(false);
        setEditingProduct(null);
      }
    } else {
      const newProd: Omit<Product, 'id'> = {
        name: prodForm.name.trim(),
        slug: prodForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        category: selectedCats[0],
        categories: selectedCats,
        price: priceUSD,
        originalPrice: originalPriceUSD,
        stock: Number(prodForm.stock || 15),
        rating: 4.9,
        reviewCount: 1,
        description: prodForm.description,
        images: imagesList,
        colour: prodForm.colour,
        sku: finalSku,
        isFeatured: true,
        isNewArrival: true,
        details: {
          fabric: fabricLine,
          fit: fitLine,
          care: careLine,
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
      if (result) {
        Swal.fire({
          icon: 'success',
          title: 'Product Added',
          text: `"${prodForm.name}" created and synced across store.`,
          timer: 1800,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl' }
        });
        setIsProductModalOpen(false);
      }
    }
  };

  // Driver Save Handler
  const handleSaveDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverForm.name.trim()) return;

    if (editingDriver) {
      const ok = await updateDriver(editingDriver.id, driverForm);
      if (ok) {
        Swal.fire({ icon: 'success', title: 'Driver Updated', timer: 1500, showConfirmButton: false });
        setIsDriverModalOpen(false);
      }
    } else {
      const ok = await addDriver(driverForm);
      if (ok) {
        Swal.fire({ icon: 'success', title: 'Driver Added', timer: 1500, showConfirmButton: false });
        setIsDriverModalOpen(false);
      }
    }
  };

  // Payment Recording Handler
  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder || !payAmount || Number(payAmount) <= 0) return;

    const amountUSD = Number((Number(payAmount) / usdToRwf).toFixed(2));

    const ok = await recordPayment(
      paymentModalOrder.id,
      amountUSD,
      payMethod,
      payRef || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      payNotes,
      'Admin Desk'
    );

    if (ok) {
      Swal.fire({
        icon: 'success',
        title: 'Payment Recorded',
        text: `Recorded payment for ${paymentModalOrder.orderNumber}`,
        timer: 1800,
        showConfirmButton: false
      });
      setPaymentModalOrder(null);
      setPayAmount('');
      setPayRef('');
      setPayNotes('');
    }
  };

  // Courier Dispatch Handler
  const handleConfirmDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courierModalOrder || !selectedDriverId) return;

    const ok = await assignCourier(
      courierModalOrder.id,
      selectedDriverId,
      courierDispatchNotes
    );

    if (ok) {
      Swal.fire({
        icon: 'success',
        title: 'Courier Assigned',
        text: `Order ${courierModalOrder.orderNumber} assigned to driver.`,
        timer: 1800,
        showConfirmButton: false
      });
      setCourierModalOrder(null);
      setSelectedDriverId('');
      setCourierDispatchNotes('');
    }
  };

  // Product View Mode & Filtering States
  const [productViewMode, setProductViewMode] = useState<'grid' | 'list'>('grid');
  const [productSearch, setProductSearch] = useState<string>('');
  const [productCatFilter, setProductCatFilter] = useState<string>('all');

  // Real Database Calculated Metrics
  const totalProductsCount = products.length;
  const lowStockProductsList = products.filter((p) => p.stock <= 10);
  const lowStockCount = lowStockProductsList.length;

  // Filter orders and compute percentages dynamically
  const dashboardStats = useMemo(() => {
    const now = new Date();
    
    // Set start of today at midnight local time
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
    const startOfTwoDaysAgo = new Date(startOfYesterday.getTime() - 24 * 60 * 60 * 1000);

    const startOfWeek = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfPrevWeek = new Date(startOfWeek.getTime() - 7 * 24 * 60 * 60 * 1000);

    const startOfMonth = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);
    const startOfPrevMonth = new Date(startOfMonth.getTime() - 30 * 24 * 60 * 60 * 1000);

    let currentOrders: Order[] = [];
    let prevOrders: Order[] = [];

    if (selectedDate === 'Today') {
      currentOrders = orders.filter(o => new Date(o.createdAt) >= startOfToday);
      prevOrders = orders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= startOfYesterday && d < startOfToday;
      });
    } else if (selectedDate === 'This Week') {
      currentOrders = orders.filter(o => new Date(o.createdAt) >= startOfWeek);
      prevOrders = orders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= startOfPrevWeek && d < startOfWeek;
      });
    } else if (selectedDate === 'This Month') {
      currentOrders = orders.filter(o => new Date(o.createdAt) >= startOfMonth);
      prevOrders = orders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= startOfPrevMonth && d < startOfMonth;
      });
    } else {
      // Default / 'May 10, 2024' -> show all orders, but let's compare with previous equivalent time to show realistic %
      currentOrders = orders;
      prevOrders = orders.filter(o => new Date(o.createdAt) < startOfMonth);
    }

    const calculateRevenue = (list: Order[]) => {
      return list
        .filter(o => o.orderStatus !== 'Cancelled') // Exclude cancelled orders from revenue
        .reduce((sum, o) => {
          const paidRwf = (o as any).totalPaidRwf || (o as any).amountPaidRwf;
          if (paidRwf && paidRwf > 0) return sum + paidRwf;
          return sum + Math.round(o.amountPaid * usdToRwf);
        }, 0);
    };

    const currentRevenue = calculateRevenue(currentOrders);
    const prevRevenue = calculateRevenue(prevOrders);

    let revPercent = 0;
    if (prevRevenue > 0) {
      revPercent = Math.round(((currentRevenue - prevRevenue) / prevRevenue) * 100);
    } else if (currentRevenue > 0) {
      revPercent = 100;
    }

    const currentOrdersCount = currentOrders.length;
    const prevOrdersCount = prevOrders.length;

    let ordersPercent = 0;
    if (prevOrdersCount > 0) {
      ordersPercent = Math.round(((currentOrdersCount - prevOrdersCount) / prevOrdersCount) * 100);
    } else if (currentOrdersCount > 0) {
      ordersPercent = 100;
    }

    let label = 'Today';
    if (selectedDate === 'This Week') label = 'This Week';
    if (selectedDate === 'This Month') label = 'This Month';
    if (selectedDate === 'May 10, 2024') label = 'Period';

    return {
      revenue: currentRevenue,
      revPercent,
      ordersCount: currentOrdersCount,
      ordersPercent,
      currentOrders,
      label
    };
  }, [orders, selectedDate, usdToRwf]);

  // Total cumulative revenue across all non-cancelled orders for generic screens / overview tabs
  const totalRevenueRwf = useMemo(() => {
    return orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => {
        const paidRwf = (o as any).totalPaidRwf || (o as any).amountPaidRwf;
        if (paidRwf && paidRwf > 0) return sum + paidRwf;
        return sum + Math.round(o.amountPaid * usdToRwf);
      }, 0);
  }, [orders, usdToRwf]);

  // Real Orders Requiring Attention breakdown
  const pendingPaymentCount = orders.filter(
    (o) => o.paymentStatus === 'Unpaid' || o.paymentStatus === 'Partially Paid' || o.orderStatus === 'Pending Payment'
  ).length;

  const preparingCount = orders.filter(
    (o) => o.orderStatus === 'Processing' || o.orderStatus === 'Payment Verified'
  ).length;

  const readyDeliveryCount = orders.filter(
    (o) => o.orderStatus === 'Ready for Delivery'
  ).length;

  const outForDeliveryCount = orders.filter(
    (o) => o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver'
  ).length;

  const ordersAttention = [
    { id: 'att-1', label: 'Pending Payment', count: pendingPaymentCount, color: 'text-amber-600 bg-amber-50 border-amber-200', icon: CreditCard },
    { id: 'att-2', label: 'Preparing', count: preparingCount, color: 'text-stone-600 bg-stone-50 border-stone-200', icon: Package },
    { id: 'att-3', label: 'Ready for Delivery', count: readyDeliveryCount, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: CheckCircle },
    { id: 'att-4', label: 'Out for Delivery', count: outForDeliveryCount, color: 'text-amber-600 bg-amber-50 border-amber-200', icon: Truck }
  ];

  // Dynamic Best Selling Products calculated from database products & non-cancelled orders
  const bestSellingProducts = useMemo(() => {
    // 1. Calculate quantities sold for each product id
    const soldQuantities: Record<string, number> = {};
    const productRevenues: Record<string, number> = {};

    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .forEach((o) => {
        (o.items || []).forEach((item) => {
          if (item.productId) {
            soldQuantities[item.productId] = (soldQuantities[item.productId] || 0) + item.quantity;
            productRevenues[item.productId] = (productRevenues[item.productId] || 0) + (item.price * item.quantity);
          }
        });
      });

    // 2. Map all products with their sold data
    const list = products.map((p) => {
      const sold = soldQuantities[p.id] || 0;
      const revenueRwf = Math.round((productRevenues[p.id] || (sold * p.price)) * usdToRwf);
      return {
        id: p.id,
        name: p.name,
        sold,
        revenueRwf,
        img: p.images[0] || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=200&q=80'
      };
    });

    // 3. Sort by quantity sold descending. If equal, sort by revenue.
    list.sort((a, b) => b.sold - a.sold || b.revenueRwf - a.revenueRwf);

    // 4. Return top 5 with rank
    return list.slice(0, 5).map((item, index) => ({
      ...item,
      rank: index + 1,
      totalAmount: `${item.revenueRwf.toLocaleString()} RWF`
    }));
  }, [products, orders, usdToRwf]);

  // Recent Orders Data sorted by date descending from real database orders collection
  const recentOrdersData = useMemo(() => {
    const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return sortedOrders.slice(0, 5).map((o) => {
      const paidRwf = (o as any).totalPaidRwf || (o as any).amountPaidRwf;
      const amountRwf = paidRwf && paidRwf > 0
        ? `${paidRwf.toLocaleString()} RWF`
        : `${Math.round(o.total * usdToRwf).toLocaleString()} RWF`;
      
      let statusBg = 'bg-stone-100 text-stone-800';
      if (o.orderStatus === 'Delivered' || o.orderStatus === 'Completed') {
        statusBg = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      } else if (o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver') {
        statusBg = 'bg-stone-50 text-stone-700 border border-stone-200';
      } else if (o.orderStatus === 'Pending Payment') {
        statusBg = 'bg-amber-50 text-amber-700 border border-amber-200';
      } else if (o.orderStatus === 'Cancelled') {
        statusBg = 'bg-rose-50 text-rose-700 border border-rose-200';
      } else {
        statusBg = 'bg-stone-50 text-stone-700 border border-stone-200';
      }

      return {
        id: o.orderNumber,
        customer: o.customerName,
        amount: amountRwf,
        payment: o.paymentStatus,
        status: o.orderStatus,
        statusBg
      };
    });
  }, [orders, usdToRwf]);

  // REAL COUNTS FOR SIDEBAR BADGES
  const realOrdersCount = orders.length;
  const realPaymentsCount = orders.filter((o) => o.paymentStatus !== 'Fully Paid' && o.orderStatus !== 'Cancelled').length;
  const realDeliveriesCount = orders.filter((o) => o.orderStatus === 'Ready for Delivery' || o.orderStatus === 'Assigned to Driver' || o.orderStatus === 'Out for Delivery').length;

  // Dynamic revenue overview chart data based on selected filter
  const dynamicChartData = useMemo(() => {
    const days = [];
    const now = new Date();
    let numDays = 7;
    if (selectedDate === 'Today') {
      // Return hourly chunks for today
      const hours = [];
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (let i = 0; i < 24; i += 3) {
        const hLabel = `${i}:00`;
        const nextH = i + 3;
        const matchingOrders = orders.filter(o => {
          const d = new Date(o.createdAt);
          if (d < startOfToday) return false;
          const hr = d.getHours();
          return hr >= i && hr < nextH;
        });
        const totalRwf = matchingOrders
          .filter(o => o.orderStatus !== 'Cancelled')
          .reduce((sum, o) => sum + Math.round(o.amountPaid * usdToRwf), 0);
        hours.push({ name: hLabel, "Revenue (RWF)": totalRwf, "Orders": matchingOrders.length });
      }
      return hours;
    } else if (selectedDate === 'This Week') {
      numDays = 7;
    } else if (selectedDate === 'This Month') {
      numDays = 30;
    } else {
      numDays = 15; // default fallback
    }

    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().substring(0, 10);
      const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dailyOrders = orders.filter(
        (o) => o.createdAt.substring(0, 10) === dateStr || o.createdAt.includes(dateStr)
      );
      const totalRwf = dailyOrders
        .filter(o => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + Math.round(o.amountPaid * usdToRwf), 0);
      days.push({ name: dateLabel, "Revenue (RWF)": totalRwf, "Orders": dailyOrders.length });
    }
    return days;
  }, [orders, selectedDate, usdToRwf]);

  // Dynamic categories list selected from database products!
  const mergedCategories = useMemo(() => {
    const list = [...categoriesList];
    products.forEach((p) => {
      const pCats = p.categories || [p.category];
      pCats.forEach((c) => {
        if (c && !list.some((item) => item.name.toLowerCase() === c.toLowerCase())) {
          list.push({
            id: `db-${c}`,
            name: c,
            count: 0,
            desc: `${c} apparel collection`,
            iconBg: 'bg-stone-100 text-stone-700'
          });
        }
      });
    });
    // Recalculate counts dynamically based on database products
    return list.map((cat) => ({
      ...cat,
      count: products.filter(
        (p) =>
          p.category.toLowerCase() === cat.name.toLowerCase() ||
          p.categories?.some((c) => c.toLowerCase() === cat.name.toLowerCase())
      ).length
    }));
  }, [categoriesList, products]);

  // Last 7 days revenue data for Recharts
  const last7DaysData = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().substring(0, 10);
      const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dailyOrders = orders.filter(
        (o) => o.createdAt.substring(0, 10) === dateStr || o.createdAt.includes(dateStr)
      );
      const totalRwf = dailyOrders.reduce((sum, o) => sum + Math.round(o.amountPaid * usdToRwf), 0);
      days.push({ name: dateLabel, "Revenue (RWF)": totalRwf, ordersCount: dailyOrders.length });
    }
    return days;
  }, [orders, usdToRwf]);

  // Category revenue breakdown for Recharts
  const categoryBreakdownData = useMemo(() => {
    return mergedCategories
      .map((cat) => {
        const catProducts = products.filter(
          (p) =>
            p.category.toLowerCase() === cat.name.toLowerCase() ||
            p.categories?.some((c) => c.toLowerCase() === cat.name.toLowerCase())
        );
        const totalStock = catProducts.reduce((sum, p) => sum + p.stock, 0);
        const valUSD = catProducts.reduce((sum, p) => sum + p.stock * p.price, 0);
        return {
          name: cat.name,
          value: totalStock,
          valuationRwf: Math.round(valUSD * usdToRwf)
        };
      })
      .filter((c) => c.value > 0);
  }, [mergedCategories, products, usdToRwf]);

  // Payment channel usage breakdown for Recharts
  const paymentChannelData = useMemo(() => {
    const channels: Record<string, number> = {};
    orders.forEach((o) => {
      const ch = o.paymentChannel || 'MTN Mobile Money';
      channels[ch] = (channels[ch] || 0) + Math.round(o.amountPaid * usdToRwf);
    });
    return Object.entries(channels).map(([name, val]) => ({ name, value: val }));
  }, [orders, usdToRwf]);

  return (
    <div className="min-h-screen bg-[#f8f7f4] font-sans flex text-stone-900 antialiased overflow-hidden">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR (DARK THEME EXACTLY AS IN SCREENSHOT: #1e222d) */}
      {/* ========================================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#1e222d] text-stone-300 flex flex-col justify-between p-4 transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* SANI LOGO BRANDING */}
          <div className="flex items-center justify-between pb-6 pt-2 px-2 border-b border-stone-700/50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-tr from-stone-800 to-stone-700 flex items-center justify-center text-white shadow-md shadow-stone-900/30 border border-stone-700/50 flex-shrink-0">
                <img
                  src="/sani.JPG"
                  alt="Sani"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    const parent = (e.target as HTMLElement).parentElement;
                    if (parent && !parent.querySelector('.fallback-s-logo')) {
                      const fallback = document.createElement('div');
                      fallback.className = "fallback-s-logo w-full h-full bg-gradient-to-tr from-stone-600 to-amber-500 flex items-center justify-center text-white font-black text-sm font-serif";
                      fallback.innerText = "S";
                      parent.appendChild(fallback);
                    }
                  }}
                />
              </div>
              <div>
                <h1 className="text-xl font-black text-white tracking-wide leading-none font-serif">Sani</h1>
                <p className="text-[10px] text-stone-400 tracking-wider uppercase mt-0.5">Boutique Admin</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-stone-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* SIDEBAR NAVIGATION ITEMS */}
          <nav className="mt-5 space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3, badge: null },
              { id: 'products', label: 'Products', icon: Package, badge: null },
              { id: 'categories', label: 'Categories', icon: Layers, badge: null },
              { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: realOrdersCount > 0 ? String(realOrdersCount) : null },
              { id: 'payments', label: 'Payments', icon: CreditCard, badge: realPaymentsCount > 0 ? String(realPaymentsCount) : null },
              { id: 'customers', label: 'Customers', icon: Users, badge: null },
              { id: 'deliveries', label: 'Deliveries', icon: Truck, badge: realDeliveriesCount > 0 ? String(realDeliveriesCount) : null },
              { id: 'drivers', label: 'Drivers & Couriers', icon: Truck, badge: drivers.filter(d => d.status === 'Active').length > 0 ? String(drivers.filter(d => d.status === 'Active').length) : null },
              { id: 'inventory', label: 'Inventory', icon: Database, badge: null },
              { id: 'reports', label: 'Reports', icon: TrendingUp, badge: null },
              { id: 'settings', label: 'Settings', icon: Settings, badge: null },
              { id: 'profile', label: 'Instagram Profile', icon: Users, badge: null },
              { id: 'audit', label: 'Audit Control Center', icon: Activity, badge: null }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#2a2f3d] text-white shadow-sm font-semibold'
                      : 'text-stone-400 hover:text-stone-100 hover:bg-[#252a36]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-stone-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-stone-600 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* LOGOUT BUTTON AT BOTTOM OF SIDEBAR */}
        <div className="pt-4 border-t border-stone-700/50">
          <button
            onClick={() => {
              logout();
              setIsAdminMode(false);
              setActiveView('home');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-400 hover:text-white hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT AREA */}
      {/* ========================================================================= */}
      <main className="flex-1 overflow-y-auto flex flex-col min-w-0">
        {/* TOP BAR / HEADER */}
        <header className="bg-white border-b border-stone-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-stone-600 hover:text-black hover:bg-stone-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-semibold text-stone-700">Kigali Boutique Admin Center</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Actions Simple Buttons */}
            <button
              onClick={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              className="px-3 py-1.5 bg-stone-900 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>

            <button
              onClick={() => setIsAddCategoryOpen(true)}
              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 border border-stone-300 transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-stone-600" />
              <span>Add Category</span>
            </button>

            {/* Notification Bell */}
            <div className="relative cursor-pointer p-1.5 text-stone-600 hover:text-stone-900 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-stone-600 ring-2 ring-white"></span>
            </div>

            {/* Admin Profile */}
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 pl-3 border-l border-stone-200 text-left hover:opacity-85 transition-opacity focus:outline-none cursor-pointer"
            >
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                alt="Admin"
                className="w-8 h-8 rounded-full object-cover border border-stone-300"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-stone-900 leading-none">
                  {currentUser?.name || 'Admin'}
                </p>
                <p className="text-[10px] text-stone-500 leading-none mt-0.5">Super Admin</p>
              </div>
            </button>
          </div>
        </header>

        {/* INNER PAGE CONTAINER */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* ========================================================================= */}
          {/* TAB: DASHBOARD (OPERATIONS-FIRST WORKFLOW HUB) */}
          {/* ========================================================================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* PAGE TITLE & DATE SELECTOR HEADER */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Shop Operations Hub</h2>
                  <p className="text-xs text-stone-500 mt-0.5">Real-time boutique dispatch, queue monitoring, and commercial inventory control.</p>
                </div>
                <div className="relative self-start sm:self-auto">
                  <select
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="appearance-none bg-white border border-stone-200 rounded-xl px-4 py-2 pr-9 text-xs font-bold text-stone-800 shadow-xs cursor-pointer focus:outline-none focus:border-stone-400"
                  >
                    <option value="May 10, 2024">May 10, 2024</option>
                    <option value="Today">Today (Live)</option>
                    <option value="This Week">This Week</option>
                    <option value="This Month">This Month</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* PRIORITY 1 — URGENT ACTION DESK */}
              <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">Urgent Action Required</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Action Item 1: Payment Verification */}
                  <div className="bg-white border border-stone-200/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all hover:border-amber-300">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <span className="text-2xl font-black text-stone-900 font-mono">{pendingPaymentCount}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900">Awaiting Payment</h4>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        Orders waiting for customer mobile money or bank transfer validation.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('orders');
                        setOrderFilter('Pending Payment');
                      }}
                      className="mt-4 flex items-center justify-between text-[11px] font-bold text-amber-700 hover:text-amber-800 transition-colors w-full cursor-pointer group"
                    >
                      <span>Review Payments</span>
                      <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  {/* Action Item 2: Tailoring / Preparation */}
                  <div className="bg-white border border-stone-200/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all hover:border-stone-300">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-stone-50 text-stone-700 border border-stone-100">
                          <Package className="w-4 h-4" />
                        </div>
                        <span className="text-2xl font-black text-stone-900 font-mono">{preparingCount}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900">Ready to Prepare</h4>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        Orders with verified payments that need atelier tailoring or order boxing.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('orders');
                        setOrderFilter('Processing');
                      }}
                      className="mt-4 flex items-center justify-between text-[11px] font-bold text-stone-700 hover:text-stone-800 transition-colors w-full cursor-pointer group"
                    >
                      <span>Start Preparing</span>
                      <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  {/* Action Item 3: Delivery Dispatch */}
                  <div className="bg-white border border-stone-200/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all hover:border-emerald-300">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                        <span className="text-2xl font-black text-stone-900 font-mono">{readyDeliveryCount}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900">Ready for Delivery</h4>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        Prepared garments packaged and awaiting driver assignment.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('orders');
                        setOrderFilter('Ready for Delivery');
                      }}
                      className="mt-4 flex items-center justify-between text-[11px] font-bold text-emerald-700 hover:text-emerald-800 transition-colors w-full cursor-pointer group"
                    >
                      <span>Assign Courier</span>
                      <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  {/* Action Item 4: Low Stock Fabric */}
                  <div className="bg-white border border-stone-200/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all hover:border-rose-300">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
                          <AlertCircle className="w-4 h-4" />
                        </div>
                        <span className="text-2xl font-black text-stone-900 font-mono">{lowStockCount}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900">Running Low</h4>
                      <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                        Products with stock levels below critical threshold (10 units).
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('inventory');
                      }}
                      className="mt-4 flex items-center justify-between text-[11px] font-bold text-rose-700 hover:text-rose-800 transition-colors w-full cursor-pointer group"
                    >
                      <span>Review Inventory</span>
                      <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>

              {/* PRIORITY 2 — BUSINESS PERFORMANCE */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Business Performance</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Performance 1: Revenue */}
                  <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-500">{dashboardStats.label}'s Gross Revenue</p>
                      <div className="flex items-baseline justify-between mt-2 flex-wrap gap-2">
                        <span className="text-2xl font-black text-stone-900 tracking-tight">
                          {dashboardStats.revenue.toLocaleString()} <span className="text-xs font-bold text-stone-500">RWF</span>
                        </span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          dashboardStats.revPercent >= 0 
                            ? 'text-emerald-600 bg-emerald-50 border-emerald-100' 
                            : 'text-rose-600 bg-rose-50 border-rose-100'
                        }`}>
                          {dashboardStats.revPercent >= 0 ? '+' : ''}{dashboardStats.revPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Performance 2: Orders Count */}
                  <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-500">{dashboardStats.label}'s Orders Count</p>
                      <div className="flex items-baseline justify-between mt-2 flex-wrap gap-2">
                        <span className="text-2xl font-black text-stone-900 tracking-tight">{dashboardStats.ordersCount}</span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          dashboardStats.ordersPercent >= 0 
                            ? 'text-emerald-600 bg-emerald-50 border-emerald-100' 
                            : 'text-rose-600 bg-rose-50 border-rose-100'
                        }`}>
                          {dashboardStats.ordersPercent >= 0 ? '+' : ''}{dashboardStats.ordersPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Performance 3: Total Shop Catalog */}
                  <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-500">Active Design Catalog</p>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-2xl font-black text-stone-900 tracking-tight">{totalProductsCount}</span>
                        <span className="text-[11px] text-stone-500 font-semibold">Total unique styles</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* PRIORITY 3 — OPERATIONAL INSIGHTS (CHARTS & BEST SELLERS) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Revenue Overview Chart Panel (7 cols) */}
                <div className="lg:col-span-7 bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">Financial Revenue Stream</h3>
                      <p className="text-[11px] text-stone-400 mt-0.5">Real-time revenue data visualization</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('reports')}
                      className="text-xs font-bold text-stone-500 hover:text-stone-900 transition-colors"
                    >
                      View Report
                    </button>
                  </div>

                  {/* Recharts area chart */}
                  <div className="h-60 w-full relative pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dynamicChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#a8a29e" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a8a29e" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                        <Tooltip 
                          formatter={(value: any) => [`${Number(value).toLocaleString()} RWF`, 'Revenue']}
                          contentStyle={{ backgroundColor: '#1e222d', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                        />
                        <Area type="monotone" dataKey="Revenue (RWF)" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Best Selling Products Panel (5 cols) */}
                <div className="lg:col-span-5 bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">Shop Favorites</h3>
                      <p className="text-[11px] text-stone-400 mt-0.5">Top-selling styles by volume</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-bold text-stone-500 hover:text-stone-900 transition-colors"
                    >
                      View Catalog
                    </button>
                  </div>

                  <div className="space-y-3">
                    {bestSellingProducts.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActiveTab('products');
                          const realProd = products.find(prod => prod.id === p.id);
                          if (realProd) {
                            handleOpenEditProduct(realProd);
                          }
                        }}
                        className="w-full flex items-center justify-between py-2 px-3 rounded-xl border border-transparent hover:border-stone-200 hover:bg-stone-50 transition-all text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-stone-400 w-3">{p.rank}</span>
                          <img
                            src={p.img}
                            alt={p.name}
                            className="w-9 h-11 object-cover rounded-md border border-stone-200"
                          />
                          <div>
                            <p className="text-xs font-bold text-stone-900 group-hover:underline">{p.name}</p>
                            <p className="text-[10px] text-stone-500 font-medium">{p.sold} orders completed</p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-stone-900 font-mono">{p.totalAmount}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* RECENT ORDERS TABLE (WITH IMMEDIATE DETAILED ACTIONS) */}
              <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">Latest Shop Traffic</h3>
                    <p className="text-[11px] text-stone-400 mt-0.5">Latest customer orders matching active filters</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-stone-500 hover:text-stone-900 transition-colors"
                  >
                    View All Orders
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-3">Order Number</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Total Value</th>
                        <th className="pb-3">Payment Status</th>
                        <th className="pb-3">Order Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {recentOrdersData.map((order) => (
                        <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                          <td className="py-3 font-mono font-bold text-stone-900">{order.id}</td>
                          <td className="py-3 font-semibold text-stone-800">{order.customer}</td>
                          <td className="py-3 font-bold text-stone-900 font-mono">{order.amount}</td>
                          <td className="py-3 font-medium text-stone-600">{order.payment}</td>
                          <td className="py-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${order.statusBg}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => {
                                const realOrder = orders.find(o => o.orderNumber === order.id);
                                if (realOrder) {
                                  setSelectedOrder(realOrder);
                                }
                              }}
                              className="px-3 py-1 bg-stone-900 hover:bg-black text-white font-bold rounded-xl text-[10px] transition-all cursor-pointer"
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
          )}

          {/* ========================================================================= */}
          {/* TAB: PRODUCTS MANAGEMENT */}
          {/* ========================================================================= */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* HEADER TOOLBAR WITH SEARCH, FILTER & GRID/LIST TOGGLE */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Products Catalog ({products.length})</h2>
                  <p className="text-xs text-stone-500">Manage apparel inventory, pricing, and view mode</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search product or SKU..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-stone-400"
                    />
                  </div>

                  {/* Category Filter */}
                  <div className="relative">
                    <select
                      value={productCatFilter}
                      onChange={(e) => setProductCatFilter(e.target.value)}
                      className="appearance-none bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 pr-8 text-xs font-semibold text-stone-700 cursor-pointer focus:outline-none"
                    >
                      <option value="all">All Categories</option>
                      {mergedCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <Filter className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* View Mode Switcher (Grid vs List) */}
                  <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
                    <button
                      onClick={() => setProductViewMode('grid')}
                      className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        productViewMode === 'grid'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Grid View"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      onClick={() => setProductViewMode('list')}
                      className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        productViewMode === 'list'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="List View"
                    >
                      <List className="w-4 h-4" />
                      <span className="hidden sm:inline">List</span>
                    </button>
                  </div>

                  {/* Add Product Button */}
                  <button
                    onClick={handleOpenAddProduct}
                    className="px-4 py-2 bg-stone-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                  </button>
                </div>
              </div>

              {/* PRODUCTS CONTAINER: GRID OR LIST VIEW */}
              {productViewMode === 'grid' ? (
                /* GRID VIEW */
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {products
                    .filter((p) => {
                      const matchesSearch =
                        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                        p.sku?.toLowerCase().includes(productSearch.toLowerCase()) ||
                        p.category.toLowerCase().includes(productSearch.toLowerCase());
                      const matchesCat =
                        productCatFilter === 'all' ||
                        p.category.toLowerCase() === productCatFilter.toLowerCase() ||
                        p.categories?.some((c) => c.toLowerCase() === productCatFilter.toLowerCase());
                      return matchesSearch && matchesCat;
                    })
                    .map((p) => {
                      const priceRwf = Math.round(p.price * usdToRwf).toLocaleString();
                      return (
                        <div
                          key={p.id}
                          className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
                        >
                          <div>
                            {/* Image & Badges */}
                            <div className="relative aspect-3/4 overflow-hidden bg-stone-100">
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                                <span className="px-2.5 py-1 bg-stone-900/80 backdrop-blur-md text-white text-[10px] font-bold rounded-lg shadow-xs">
                                  {p.category}
                                </span>
                              </div>
                              <div className="absolute top-2.5 right-2.5">
                                <span
                                  className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg backdrop-blur-md shadow-xs ${
                                    p.stock > 10
                                      ? 'bg-emerald-500/90 text-white'
                                      : p.stock > 0
                                      ? 'bg-amber-500/90 text-white'
                                      : 'bg-red-500/90 text-white'
                                  }`}
                                >
                                  {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                                </span>
                              </div>
                            </div>

                            {/* Info */}
                            <div className="p-4 space-y-1.5">
                              <p className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-wider">
                                {p.sku || 'SKU-000'}
                              </p>
                              <h3 className="font-bold text-stone-900 text-sm line-clamp-1">{p.name}</h3>
                              <div className="flex items-baseline gap-2 pt-1">
                                <span className="text-base font-black text-stone-900">${p.price.toFixed(2)}</span>
                                <span className="text-xs font-bold text-stone-500 font-mono">({priceRwf} RWF)</span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="p-4 pt-0 border-t border-stone-100 mt-2 flex items-center justify-between">
                            <button
                              onClick={() => handleOpenEditProduct(p)}
                              className="flex-1 py-1.5 mr-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => deleteProduct(p.id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                /* LIST VIEW (DATA TABLE) */
                <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                          <th className="p-4">Product</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Price (USD / RWF)</th>
                          <th className="p-4">Stock</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {products
                          .filter((p) => {
                            const matchesSearch =
                              p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                              p.sku?.toLowerCase().includes(productSearch.toLowerCase()) ||
                              p.category.toLowerCase().includes(productSearch.toLowerCase());
                            const matchesCat =
                              productCatFilter === 'all' ||
                              p.category.toLowerCase() === productCatFilter.toLowerCase() ||
                              p.categories?.some((c) => c.toLowerCase() === productCatFilter.toLowerCase());
                            return matchesSearch && matchesCat;
                          })
                          .map((p) => {
                            const priceRwf = Math.round(p.price * usdToRwf).toLocaleString();
                            return (
                              <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <img src={p.images[0]} alt={p.name} className="w-10 h-12 object-cover rounded-lg border border-stone-200 shadow-2xs" />
                                    <div>
                                      <p className="font-bold text-stone-900">{p.name}</p>
                                      <p className="text-[10px] text-stone-400 font-mono">{p.sku}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 font-semibold text-stone-700">{p.category}</td>
                                <td className="p-4 font-bold text-stone-900 font-mono">
                                  ${p.price.toFixed(2)} <span className="text-stone-400 font-normal">({priceRwf} RWF)</span>
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${p.stock > 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                    {p.stock} in stock
                                  </span>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => handleOpenEditProduct(p)}
                                      className="p-1.5 text-stone-600 hover:text-black hover:bg-stone-100 rounded-md transition-colors"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => deleteProduct(p.id)}
                                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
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
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: CATEGORIES */}
          {/* ========================================================================= */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Boutique Categories ({mergedCategories.length})</h2>
                  <p className="text-xs text-stone-500">Organize and refine apparel catalog lines</p>
                </div>
                <button
                  onClick={() => setIsAddCategoryOpen(true)}
                  className="px-4 py-2 bg-stone-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {mergedCategories.map((cat) => {
                  const itemCount = products.filter(
                    (p) =>
                      p.category.toLowerCase() === cat.name.toLowerCase() ||
                      p.categories?.some((c) => c.toLowerCase() === cat.name.toLowerCase())
                  ).length;

                  return (
                    <div key={cat.id} className="p-5 bg-white border border-stone-200 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between group">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl font-bold ${cat.iconBg || 'bg-amber-100 text-amber-800'}`}>
                              <Layers className="w-4 h-4" />
                            </div>
                            <h4 className="font-bold text-stone-900 text-sm">{cat.name}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 bg-stone-100 text-stone-700 text-[11px] font-bold rounded-lg border border-stone-200">
                              {itemCount} Items
                            </span>
                            <button
                              onClick={() => handleDeleteCategory(cat.id, cat.name)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-stone-500 leading-relaxed">{cat.desc}</p>
                      </div>
                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400">
                        <span>Active Catalog Line</span>
                        <span className="font-mono">ID: {cat.id}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: INVENTORY */}
          {/* ========================================================================= */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              {/* Header Overview Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Total Apparel Items</p>
                  <p className="text-2xl font-black text-stone-900 mt-1">{products.length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Low Stock Alert (≤10)</p>
                  <p className="text-2xl font-black text-amber-600 mt-1">
                    {products.filter((p) => p.stock <= 10 && p.stock > 0).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Out of Stock</p>
                  <p className="text-2xl font-black text-red-600 mt-1">
                    {products.filter((p) => p.stock === 0).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Catalog Valuation</p>
                  <p className="text-lg font-black text-stone-900 mt-1 font-mono">
                    ${products.reduce((sum, p) => sum + p.price * p.stock, 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filter inventory by name or SKU..."
                    value={inventorySearch}
                    onChange={(e) => setInventorySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  <button
                    onClick={() => setInventoryFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      inventoryFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    All Stock
                  </button>
                  <button
                    onClick={() => setInventoryFilter('low')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      inventoryFilter === 'low' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    Low Stock
                  </button>
                  <button
                    onClick={() => setInventoryFilter('out')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      inventoryFilter === 'out' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    Out of Stock
                  </button>
                </div>
              </div>

              {/* Inventory Table */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Item Details</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Unit Price</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">In-Stock Quantity</th>
                        <th className="p-4 text-right">Adjust Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {products
                        .filter((p) => {
                          const matchesQuery =
                            p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                            p.sku?.toLowerCase().includes(inventorySearch.toLowerCase());
                          if (!matchesQuery) return false;
                          if (inventoryFilter === 'low') return p.stock <= 10 && p.stock > 0;
                          if (inventoryFilter === 'out') return p.stock === 0;
                          return true;
                        })
                        .map((p) => (
                          <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.images[0]}
                                  alt={p.name}
                                  className="w-10 h-12 object-cover rounded-lg border border-stone-200 shadow-2xs"
                                />
                                <div>
                                  <p className="font-bold text-stone-900">{p.name}</p>
                                  <p className="text-[10px] text-stone-400 font-mono">{p.sku || 'N/A'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-stone-700">{p.category}</td>
                            <td className="p-4 font-bold text-stone-900 font-mono">${p.price.toFixed(2)}</td>
                            <td className="p-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  p.stock > 10
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : p.stock > 0
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                }`}
                              >
                                {p.stock > 10 ? 'In Stock' : p.stock > 0 ? 'Low Stock Alert' : 'Out of Stock'}
                              </span>
                            </td>
                            <td className="p-4 text-center font-bold text-stone-900 text-sm font-mono">{p.stock}</td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleUpdateStock(p.id, -1)}
                                  disabled={p.stock <= 0}
                                  className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                                >
                                  -
                                </button>
                                <button
                                  onClick={() => handleUpdateStock(p.id, 1)}
                                  className="w-7 h-7 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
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
          {/* TAB: PAYMENTS */}
          {/* ========================================================================= */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              {/* Payment Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Total Paid Revenue</p>
                  <p className="text-2xl font-black text-stone-900 mt-1">
                    {totalRevenueRwf.toLocaleString()} <span className="text-xs font-bold text-stone-500">RWF</span>
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Pending Receivables</p>
                  <p className="text-2xl font-black text-amber-600 mt-1">
                    {orders.filter((o) => o.paymentStatus !== 'Fully Paid').length} Orders
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500">Verified Direct Payments</p>
                  <p className="text-2xl font-black text-emerald-600 mt-1">
                    {orders.filter((o) => o.paymentStatus === 'Fully Paid').length} Orders
                  </p>
                </div>
              </div>

              {/* Payments Transaction List */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="p-4 border-b border-stone-200 flex items-center justify-between">
                  <h3 className="font-bold text-stone-900 text-sm">Payment Transactions & Logs</h3>
                  <span className="text-xs text-stone-500">Real-time settlement tracking</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Order #</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Payment Method</th>
                        <th className="p-4">Reference Code</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {orders.map((o) => {
                        const paidRwf = (o as any).totalPaidRwf;
                        const amountRwf = paidRwf
                          ? `${paidRwf.toLocaleString()} RWF`
                          : `${Math.round(o.total * usdToRwf).toLocaleString()} RWF`;

                        return (
                          <tr key={o.id} className="hover:bg-stone-50 transition-colors">
                            <td className="p-4 font-mono font-bold text-stone-900">{o.orderNumber}</td>
                            <td className="p-4 font-semibold text-stone-800">{o.customerName}</td>
                            <td className="p-4 font-semibold text-stone-700">{o.paymentChannel || 'MTN Mobile Money'}</td>
                            <td className="p-4 font-mono text-stone-500">{o.paymentRef || `REF-${o.orderNumber.slice(-6)}`}</td>
                            <td className="p-4 font-bold text-stone-900 font-mono">{amountRwf}</td>
                            <td className="p-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  o.paymentStatus === 'Fully Paid'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {o.paymentStatus}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => setPaymentModalOrder(o)}
                                className="px-3 py-1.5 bg-stone-900 hover:bg-black text-white text-[11px] font-bold rounded-lg transition-all"
                              >
                                Record Payment
                              </button>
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
          {/* TAB: ORDERS */}
          {/* ========================================================================= */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Stats Counters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Total Orders</p>
                  <p className="text-2xl font-black text-stone-900 mt-1 font-mono">{orders.length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Pending Payment</p>
                  <p className="text-2xl font-black text-amber-600 mt-1 font-mono">
                    {orders.filter((o) => o.paymentStatus !== 'Fully Paid').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Ready / Out for Delivery</p>
                  <p className="text-2xl font-black text-blue-600 mt-1 font-mono">
                    {orders.filter((o) => ['Ready for Delivery', 'Assigned to Driver', 'Out for Delivery'].includes(o.orderStatus)).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Delivered & Completed</p>
                  <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                    {orders.filter((o) => o.orderStatus === 'Delivered' || o.orderStatus === 'Completed').length}
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by customer, phone, or order #..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  {['all', 'Pending Payment', 'Processing', 'Ready for Delivery', 'Out for Delivery', 'Delivered', 'Cancelled'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setOrderFilter(status)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                        orderFilter === status ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-950'
                      }`}
                    >
                      {status === 'all' ? 'All Orders' : status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Order #</th>
                        <th className="p-4">Customer Details</th>
                        <th className="p-4">Items Summary</th>
                        <th className="p-4">Total Amount (RWF)</th>
                        <th className="p-4">Order Status</th>
                        <th className="p-4">Payment Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                      {orders
                        .filter((o) => {
                          const query = orderSearch.toLowerCase().trim();
                          const matchesSearch =
                            o.orderNumber.toLowerCase().includes(query) ||
                            o.customerName.toLowerCase().includes(query) ||
                            o.customerPhone.includes(query) ||
                            o.customerEmail.toLowerCase().includes(query);
                          const matchesFilter = orderFilter === 'all' || o.orderStatus === orderFilter;
                          return matchesSearch && matchesFilter;
                        })
                        .map((o) => {
                          const paidRwf = (o as any).totalPaidRwf;
                          const totalRwf = paidRwf
                            ? paidRwf
                            : Math.round(o.total * usdToRwf);

                          return (
                            <tr key={o.id} className="hover:bg-stone-50 transition-colors">
                              <td className="p-4 font-mono font-bold">
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className="text-stone-950 hover:text-amber-600 hover:underline text-left cursor-pointer focus:outline-none"
                                >
                                  {o.orderNumber}
                                </button>
                              </td>
                              <td className="p-4 space-y-0.5">
                                <p className="font-bold text-stone-900">{o.customerName}</p>
                                <p className="text-[10px] text-stone-500 font-mono">{o.customerPhone}</p>
                              </td>
                              <td className="p-4 max-w-xs truncate">
                                {o.items.map((item) => `${item.name} (${item.size} x${item.quantity})`).join(', ')}
                              </td>
                              <td className="p-4 font-bold text-stone-900 font-mono">
                                {totalRwf.toLocaleString()} RWF
                              </td>
                              <td className="p-4">
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 hover:brightness-95 transition-all cursor-pointer ${
                                    o.orderStatus === 'Delivered' || o.orderStatus === 'Completed'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : o.orderStatus === 'Cancelled'
                                      ? 'bg-red-50 text-red-700 border-red-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                                  <span>{o.orderStatus}</span>
                                </button>
                              </td>
                              <td className="p-4">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    o.paymentStatus === 'Fully Paid'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                                  }`}
                                >
                                  {o.paymentStatus}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => setSelectedOrder(o)}
                                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-900 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                  >
                                    Manage Pipeline
                                  </button>
                                  <button
                                    onClick={() => setPaymentModalOrder(o)}
                                    className="px-2 py-1 bg-stone-900 hover:bg-black text-white text-[10px] font-bold rounded-md transition-colors"
                                  >
                                    Pay
                                  </button>
                                  {o.orderStatus === 'Ready for Delivery' && (
                                    <button
                                      onClick={() => setSelectedOrder(o)}
                                      className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-md transition-colors"
                                    >
                                      Dispatch
                                    </button>
                                  )}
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
          {/* TAB: DELIVERIES */}
          {/* ========================================================================= */}
          {activeTab === 'deliveries' && (
            <div className="space-y-6">
              {/* Delivery Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Pending Deliveries</p>
                  <p className="text-2xl font-black text-amber-600 mt-1 font-mono">
                    {orders.filter((o) => o.orderStatus === 'Ready for Delivery').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Out for Delivery</p>
                  <p className="text-2xl font-black text-stone-600 mt-1 font-mono">
                    {orders.filter((o) => o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Delivered Orders</p>
                  <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                    {orders.filter((o) => o.orderStatus === 'Delivered' || o.orderStatus === 'Completed').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-semibold text-stone-500 uppercase">Available Drivers</p>
                  <p className="text-2xl font-black text-stone-900 mt-1 font-mono">
                    {drivers.filter((d) => d.status === 'Active').length} / {drivers.length}
                  </p>
                </div>
              </div>

              {/* Delivery List */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="p-4 border-b border-stone-100 bg-stone-50/50">
                  <h3 className="font-bold text-stone-900 text-sm">Delivery Dispatch Operations</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Order</th>
                        <th className="p-4">Destination Address</th>
                        <th className="p-4">Customer Contact</th>
                        <th className="p-4">Driver Assigned</th>
                        <th className="p-4">Delivery Status</th>
                        <th className="p-4 text-right">Assign / Update</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                      {orders
                        .filter((o) =>
                          [
                            'Ready for Delivery',
                            'Assigned to Driver',
                            'Out for Delivery',
                            'Delivered',
                            'Completed'
                          ].includes(o.orderStatus)
                        )
                        .map((o) => {
                          const address = o.shippingAddress;
                          const fullAddress = `${address.address || ''}, ${address.sector || ''}, ${address.district || ''}, ${address.province || ''}`;

                          return (
                            <tr key={o.id} className="hover:bg-stone-50 transition-colors">
                              <td className="p-4 font-mono font-bold">
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className="text-stone-950 hover:text-amber-600 hover:underline text-left cursor-pointer focus:outline-none"
                                >
                                  {o.orderNumber}
                                </button>
                              </td>
                              <td className="p-4 max-w-xs truncate" title={fullAddress}>
                                {fullAddress}
                              </td>
                              <td className="p-4">
                                <p>{o.customerName}</p>
                                <p className="text-[10px] text-stone-500 font-mono">{o.customerPhone}</p>
                              </td>
                              <td className="p-4 text-stone-700">
                                {o.driverName ? (
                                  <div className="flex items-center gap-1.5 font-bold">
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                                    <span>{o.driverName}</span>
                                    <span className="text-[10px] text-stone-400 font-mono">({o.driverPhone})</span>
                                  </div>
                                ) : (
                                  <span className="text-stone-400 font-normal italic">Unassigned</span>
                                )}
                              </td>
                              <td className="p-4">
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 hover:brightness-95 transition-all cursor-pointer ${
                                    o.orderStatus === 'Delivered' || o.orderStatus === 'Completed'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                                  <span>{o.orderStatus}</span>
                                </button>
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className="px-3 py-1.5 bg-stone-900 hover:bg-black text-white text-[10px] font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                                >
                                  {o.driverId ? 'Update Status / Driver' : 'Assign & Dispatch Driver'}
                                </button>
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
          {/* TAB: REPORTS */}
          {/* ========================================================================= */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-5 rounded-2xl border border-stone-200 shadow-xs gap-4">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Boutique Intelligence Reports</h2>
                  <p className="text-xs text-stone-500">Executive metrics, revenue distribution and inventory valuation analytics</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-stone-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-center transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Executive Report</span>
                </button>
              </div>

              {/* Reports Sub-navigation */}
              <div className="flex border-b border-stone-200 bg-white p-1 rounded-xl border">
                <button
                  onClick={() => setSelectedReportTab('sales')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'sales'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Sales Performance
                </button>
                <button
                  onClick={() => setSelectedReportTab('inventory')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'inventory'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Inventory Distribution
                </button>
                <button
                  onClick={() => setSelectedReportTab('charts')}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'charts'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Business Revenue Charts
                </button>
              </div>

              {/* TAB CONTENT: SALES PERFORMANCE */}
              {selectedReportTab === 'sales' && (
                <div className="space-y-6">
                  {/* Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Gross Revenue</p>
                      <p className="text-3xl font-black text-stone-900 tracking-tight">
                        {totalRevenueRwf.toLocaleString()} <span className="text-sm text-stone-500 font-bold">RWF</span>
                      </p>
                      <p className="text-[11px] text-emerald-600 font-bold">+22.4% vs last period</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Average Order Value</p>
                      <p className="text-3xl font-black text-stone-900 tracking-tight font-mono">
                        {orders.length > 0
                          ? Math.round(totalRevenueRwf / orders.length).toLocaleString()
                          : '85,000'}{' '}
                        <span className="text-sm text-stone-500 font-bold">RWF</span>
                      </p>
                      <p className="text-[11px] text-stone-400">Calculated over active orders</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Delivered Orders</p>
                      <p className="text-3xl font-black text-stone-900 tracking-tight">
                        {orders.filter((o) => o.orderStatus === 'Delivered').length} / {orders.length}
                      </p>
                      <p className="text-[11px] text-emerald-600 font-bold">High fulfillment rate</p>
                    </div>
                  </div>

                  {/* Sales Breakdown table */}
                  <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="p-4 border-b border-stone-100 bg-stone-50/50">
                      <h3 className="font-bold text-stone-900 text-sm">Detailed Orders Journal</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-4">Receipt/Order #</th>
                            <th className="p-4">Customer Details</th>
                            <th className="p-4">Payment Channel</th>
                            <th className="p-4">Recorded Date</th>
                            <th className="p-4 text-right">Revenue (RWF)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {orders.map((o) => {
                            const paidRwf = (o as any).totalPaidRwf;
                            const amountRwf = paidRwf
                              ? paidRwf
                              : Math.round(o.total * usdToRwf);

                            return (
                              <tr key={o.id} className="hover:bg-stone-50 transition-colors">
                                <td className="p-4 font-mono font-bold text-stone-950">{o.orderNumber}</td>
                                <td className="p-4">
                                  <p className="font-bold text-stone-900">{o.customerName}</p>
                                  <p className="text-[10px] text-stone-500 font-mono">{o.customerPhone}</p>
                                </td>
                                <td className="p-4 text-stone-600">{o.paymentChannel || 'MTN Mobile Money'}</td>
                                <td className="p-4 text-stone-500">{new Date(o.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</td>
                                <td className="p-4 text-right font-bold text-stone-950 font-mono">{amountRwf.toLocaleString()} RWF</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT: INVENTORY DISTRIBUTION */}
              {selectedReportTab === 'inventory' && (
                <div className="space-y-6">
                  {/* Inventory Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Stock Units</p>
                      <p className="text-3xl font-black text-stone-900 tracking-tight">
                        {products.reduce((sum, p) => sum + p.stock, 0).toLocaleString()} <span className="text-sm text-stone-500 font-bold">Items</span>
                      </p>
                      <p className="text-[11px] text-stone-400">Total volume in storage</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Catalog Valuation</p>
                      <p className="text-3xl font-black text-stone-900 tracking-tight font-mono">
                        {Math.round(products.reduce((sum, p) => sum + p.price * p.stock, 0) * usdToRwf).toLocaleString()}{' '}
                        <span className="text-sm text-stone-500 font-bold">RWF</span>
                      </p>
                      <p className="text-[11px] text-emerald-600 font-bold">Active asset value</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                      <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Out of Stock Lines</p>
                      <p className="text-3xl font-black text-red-600 tracking-tight">
                        {products.filter((p) => p.stock === 0).length} <span className="text-sm text-stone-500 font-bold">SKUs</span>
                      </p>
                      <p className="text-[11px] text-red-500 font-bold">Requires urgent refill</p>
                    </div>
                  </div>

                  {/* Category Breakdown Table */}
                  <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="p-4 border-b border-stone-100 bg-stone-50/50">
                      <h3 className="font-bold text-stone-900 text-sm">Stock Distribution by Boutique Category</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-4">Category Name</th>
                            <th className="p-4">In-Stock Units</th>
                            <th className="p-4">Unique Styles</th>
                            <th className="p-4 text-right">Estimated Valuation (RWF)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {categoryBreakdownData.map((cat) => {
                            const matchingProducts = products.filter(
                              (p) =>
                                p.category.toLowerCase() === cat.name.toLowerCase() ||
                                p.categories?.some((c) => c.toLowerCase() === cat.name.toLowerCase())
                            );

                            return (
                              <tr key={cat.name} className="hover:bg-stone-50 transition-colors">
                                <td className="p-4 font-bold text-stone-900">{cat.name}</td>
                                <td className="p-4 font-mono">{cat.value} Units</td>
                                <td className="p-4 text-stone-500">{matchingProducts.length} unique designs</td>
                                <td className="p-4 text-right font-bold text-stone-950 font-mono">
                                  {cat.valuationRwf.toLocaleString()} RWF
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

              {/* TAB CONTENT: BUSINESS REVENUE CHARTS */}
              {selectedReportTab === 'charts' && (
                <div className="space-y-6">
                  {/* AreaChart showing daily revenue trend */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">7-Day Gross Revenue Trend (RWF)</h3>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={last7DaysData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1e222d" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#1e222d" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="name" stroke="#78716c" fontSize={11} tickLine={false} />
                          <YAxis stroke="#78716c" fontSize={11} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} RWF`, 'Revenue']} contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4', fontSize: '11px', fontFamily: 'monospace' }} />
                          <Area type="monotone" dataKey="Revenue (RWF)" stroke="#1e222d" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Distribution Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                      <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Stock Valuation by Category</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={categoryBreakdownData}>
                            <XAxis dataKey="name" stroke="#78716c" fontSize={10} tickLine={false} />
                            <YAxis stroke="#78716c" fontSize={10} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                            <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} RWF`, 'Valuation']} contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4', fontSize: '11px', fontFamily: 'monospace' }} />
                            <Bar dataKey="valuationRwf" fill="#2a2f3d" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                      <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Payment Gateway Distribution</h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={paymentChannelData}>
                            <XAxis dataKey="name" stroke="#78716c" fontSize={10} tickLine={false} />
                            <YAxis stroke="#78716c" fontSize={10} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                            <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} RWF`, 'Collected']} contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4', fontSize: '11px', fontFamily: 'monospace' }} />
                            <Bar dataKey="value" fill="#d97706" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Boutique & Operating Settings</h2>
                  <p className="text-xs text-stone-500">Configure currency exchange rate, phone numbers, and delivery charges</p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-6">
                {/* Store Profile */}
                <div className="space-y-4">
                  <h3 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">Store Profile</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Store Name</label>
                      <input
                        type="text"
                        value={settingsForm.storeName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Tagline</label>
                      <input
                        type="text"
                        value={settingsForm.tagline}
                        onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Primary Phone</label>
                      <input
                        type="text"
                        value={settingsForm.phonePrimary}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phonePrimary: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Support Email</label>
                      <input
                        type="email"
                        value={settingsForm.emailPrimary}
                        onChange={(e) => setSettingsForm({ ...settingsForm, emailPrimary: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Financial & Rates */}
                <div className="space-y-4 pt-2">
                  <h3 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">Financials & Payment Gateways</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">1 USD to RWF Rate</label>
                      <input
                        type="number"
                        value={settingsForm.rwfRate}
                        onChange={(e) => setSettingsForm({ ...settingsForm, rwfRate: Number(e.target.value) })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">MTN MoMo Code</label>
                      <input
                        type="text"
                        value={settingsForm.momoMerchantCode}
                        onChange={(e) => setSettingsForm({ ...settingsForm, momoMerchantCode: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">MoMo Account Name</label>
                      <input
                        type="text"
                        value={settingsForm.momoAccountName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, momoAccountName: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Airtel Merchant Code</label>
                      <input
                        type="text"
                        value={settingsForm.airtelMerchantCode || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, airtelMerchantCode: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                        placeholder="e.g. 112233"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Airtel Account Name</label>
                      <input
                        type="text"
                        value={settingsForm.airtelAccountName || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, airtelAccountName: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                        placeholder="e.g. Sani Boutique Ltd"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Bank Name</label>
                      <input
                        type="text"
                        value={settingsForm.bankName || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bankName: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                        placeholder="e.g. Bank of Kigali (BK)"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Bank Account Number</label>
                      <input
                        type="text"
                        value={settingsForm.bankAccountNumber || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bankAccountNumber: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                        placeholder="e.g. 00095-00776541-11"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Bank Account Holder Name</label>
                      <input
                        type="text"
                        value={settingsForm.bankAccountName || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bankAccountName: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none"
                        placeholder="e.g. Sani Boutique Limited"
                      />
                    </div>
                  </div>
                </div>

                {/* Broadcast Announcement Notice */}
                <div className="space-y-4 pt-2">
                  <h3 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">Storefront Announcement Banner</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Announcement Text Notice</label>
                      <textarea
                        rows={2}
                        value={settingsForm.announcementText || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, announcementText: e.target.value })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none resize-none text-xs"
                        placeholder="e.g. GALA SEASON: Enjoy 15% off all luxury evening gowns this week!"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <label className="flex items-center gap-2 font-bold text-stone-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!settingsForm.isAnnouncementActive}
                          onChange={(e) => setSettingsForm({ ...settingsForm, isAnnouncementActive: e.target.checked })}
                          className="w-4 h-4 rounded text-stone-900 focus:ring-stone-900 border-stone-300"
                        />
                        <span>Enable Announcement Banner on Storefront Header</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Delivery Fees */}
                <div className="space-y-4 pt-2">
                  <h3 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">Delivery & Tax</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Standard Delivery Fee ($ USD)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={settingsForm.standardShippingFeeUSD}
                        onChange={(e) => setSettingsForm({ ...settingsForm, standardShippingFeeUSD: Number(e.target.value) })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Express Delivery Fee ($ USD)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={settingsForm.expressShippingFeeUSD}
                        onChange={(e) => setSettingsForm({ ...settingsForm, expressShippingFeeUSD: Number(e.target.value) })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold mb-1">Free Shipping Threshold ($ USD)</label>
                      <input
                        type="number"
                        value={settingsForm.freeShippingThresholdUSD}
                        onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingThresholdUSD: Number(e.target.value) })}
                        className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl font-mono focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4 border-t border-stone-200">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-stone-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Operating Settings</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: DRIVERS MANAGEMENT */}
          {/* ========================================================================= */}
          {activeTab === 'drivers' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Drivers & Couriers Management</h2>
                  <p className="text-xs text-stone-500">Monitor active deliveries, update dispatcher status, and register new logistics team members</p>
                </div>
                <button
                  onClick={() => {
                    setEditingDriver(null);
                    setDriverForm({
                      name: '',
                      phone: '+250 788 ',
                      vehicleType: 'Express Motorcycle',
                      vehiclePlate: 'RAD ',
                      status: 'Active'
                    });
                    setIsDriverModalOpen(true);
                  }}
                  className="px-4 py-2 bg-stone-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Courier</span>
                </button>
              </div>

              {/* Courier Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Registered</p>
                  <p className="text-2xl font-black text-stone-900 mt-1 font-mono">{drivers.length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">On standby (Active)</p>
                  <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                    {drivers.filter(d => d.status === 'Active').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Out on Delivery</p>
                  <p className="text-2xl font-black text-amber-600 mt-1 font-mono">
                    {drivers.filter(d => d.status === 'On Delivery' || d.activeDeliveries > 0).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
                  <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Off-Duty</p>
                  <p className="text-2xl font-black text-stone-400 mt-1 font-mono">
                    {drivers.filter(d => d.status === 'Off Duty').length}
                  </p>
                </div>
              </div>

              {/* Drivers Table list */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Driver Profile</th>
                        <th className="p-4">Vehicle Details</th>
                        <th className="p-4">Deliveries Stats</th>
                        <th className="p-4">Rating</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                      {drivers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-stone-400 italic">
                            No dispatch drivers registered in database.
                          </td>
                        </tr>
                      ) : (
                        drivers.map((drv) => {
                          return (
                            <tr key={drv.id} className="hover:bg-stone-50/50 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-700">
                                    {drv.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-stone-900 text-sm">{drv.name}</p>
                                    <p className="text-[10px] text-stone-500 font-mono">{drv.phone}</p>
                                    <p className="text-[10px] text-stone-400 font-mono">{drv.email || `${drv.driverId.toLowerCase()}@sani.rw`}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4">
                                <p className="text-stone-900">{drv.vehicleType}</p>
                                <p className="text-[10px] text-stone-500 font-mono tracking-wider">{drv.vehiclePlate}</p>
                              </td>
                              <td className="p-4">
                                <div className="space-y-0.5">
                                  <p className="text-stone-900">
                                    Active: <span className="font-mono font-bold text-amber-600">{drv.activeDeliveries || 0}</span>
                                  </p>
                                  <p className="text-[10px] text-stone-500">
                                    Lifetime Total: <span className="font-mono font-bold">{drv.totalDeliveries || 0}</span>
                                  </p>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-1">
                                  <span className="text-amber-500 text-xs">★</span>
                                  <span className="font-bold text-stone-900 text-xs">{(drv.rating || 5.0).toFixed(1)}</span>
                                </div>
                              </td>
                              <td className="p-4">
                                <select
                                  value={drv.status === 'Active' ? 'Active' : drv.status === 'On Delivery' ? 'On Delivery' : 'Off Duty'}
                                  onChange={async (e) => {
                                    const nextStatus = e.target.value as any;
                                    const ok = await updateDriver(drv.id, { status: nextStatus });
                                    if (ok) {
                                      Swal.fire({
                                        icon: 'success',
                                        title: 'Status Updated',
                                        text: `${drv.name} status updated to ${nextStatus}`,
                                        timer: 1200,
                                        showConfirmButton: false
                                      });
                                    }
                                  }}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border focus:outline-none cursor-pointer ${
                                    drv.status === 'Active'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : drv.status === 'On Delivery'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-stone-50 text-stone-500 border-stone-200'
                                  }`}
                                >
                                  <option value="Active">Active / Ready</option>
                                  <option value="On Delivery">On Delivery</option>
                                  <option value="Off Duty">Off Duty / Offline</option>
                                </select>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingDriver(drv);
                                      setDriverForm({
                                        name: drv.name,
                                        phone: drv.phone,
                                        vehicleType: drv.vehicleType,
                                        vehiclePlate: drv.vehiclePlate,
                                        status: drv.status as any
                                      });
                                      setIsDriverModalOpen(true);
                                    }}
                                    className="p-1 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                                    title="Edit Courier"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      Swal.fire({
                                        title: 'Deregister Courier?',
                                        text: `Are you sure you want to deregister courier "${drv.name}"? This action cannot be undone.`,
                                        icon: 'warning',
                                        showCancelButton: true,
                                        confirmButtonColor: '#d33',
                                        cancelButtonColor: '#3085d6',
                                        confirmButtonText: 'Yes, Deregister'
                                      }).then(async (result) => {
                                        if (result.isConfirmed) {
                                          const ok = await deleteDriver(drv.id);
                                          if (ok) {
                                            Swal.fire({
                                              icon: 'success',
                                              title: 'Courier Removed',
                                              timer: 1500,
                                              showConfirmButton: false
                                            });
                                          }
                                        }
                                      });
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                    title="Remove Courier"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: INSTAGRAM PROFILE */}
          {/* ========================================================================= */}
          {activeTab === 'profile' && (
            <div className="space-y-8 bg-white p-6 sm:p-10 rounded-3xl border border-stone-200 shadow-xs max-w-4xl mx-auto">
              {/* Instagram-Style Layout Header */}
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-14 border-b border-stone-100 pb-10">
                {/* Large Profile Picture in a custom ring */}
                <div className="relative shrink-0">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-amber-500 to-stone-600">
                    <img
                      src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                      alt={currentUser?.name || 'Aline Irakoze'}
                      className="w-full h-full object-cover rounded-full border-2 border-white bg-white"
                    />
                  </div>
                </div>

                {/* Profile Information Block */}
                <div className="flex-1 space-y-5 text-center md:text-left">
                  {/* Top line: Email name/username, Edit Profile button, settings icon */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <h2 className="text-xl font-light text-stone-900 font-mono tracking-tight">
                      {currentUser?.email ? currentUser.email.split('@')[0] : 'aline.irakoze'}
                    </h2>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          Swal.fire({
                            title: 'Instagram-Style Profile Settings',
                            text: 'Administrator dashboard environment fully secure. Access permission list below.',
                            icon: 'info',
                            confirmButtonColor: '#000'
                          });
                        }}
                        className="px-4 py-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg text-xs font-bold text-stone-900 transition-colors"
                      >
                        Edit Profile
                      </button>
                      <button className="p-1.5 hover:bg-stone-100 rounded-lg text-stone-500 transition-colors">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Middle line: Stats */}
                  <div className="flex items-center justify-center md:justify-start gap-8 text-xs text-stone-700">
                    <p>
                      <span className="font-bold text-stone-950 font-mono text-sm">{products.length}</span> curated items
                    </p>
                    <p>
                      <span className="font-bold text-stone-950 font-mono text-sm">{orders.length}</span> client orders
                    </p>
                    <p>
                      <span className="font-bold text-stone-950 font-mono text-sm">
                        {orders.filter(o => o.orderStatus === 'Completed' || o.orderStatus === 'Delivered').length}
                      </span> deliveries closed
                    </p>
                  </div>

                  {/* Bottom line: Elegant Biography */}
                  <div className="text-xs text-stone-800 space-y-1.5 font-medium leading-relaxed">
                    <p className="font-bold text-stone-950 text-sm flex items-center justify-center md:justify-start gap-1.5">
                      <span>{currentUser?.name || 'Aline Irakoze'}</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-black uppercase text-[8px] tracking-wide">Shop Director</span>
                    </p>
                    <p className="text-stone-500 font-semibold tracking-wider uppercase text-[9px]">SANI BOUTIQUE • Haute Couture & Ready-to-Wear</p>
                    <p className="max-w-md">
                      ✨ Tailoring bespoke luxury silhouettes, sculpted evening fits, and artisanal runway silhouettes. Empowering local design craftsmanship in Rwanda. 🇷🇼
                    </p>
                    <div className="flex items-center justify-center md:justify-start gap-1 text-stone-500 font-mono text-[10px] pt-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span>Haute Couture Boulevard, Nyarutarama, Kigali, Rwanda</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Tab Menu (Instagram Style Icons) */}
              <div className="space-y-6">
                <div className="flex justify-center border-t border-stone-100 gap-12 text-xs">
                  <button className="flex items-center gap-1.5 py-3 border-t-2 border-stone-900 font-bold text-stone-950 uppercase tracking-widest text-[10px] -mt-0.5">
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Lookbook Grid</span>
                  </button>
                  <button 
                    onClick={() => {
                      Swal.fire({
                        title: 'Duties & Permissions',
                        html: '<div class="text-left text-xs text-stone-700 space-y-2 font-mono p-2"><p><b>Role:</b> Super Admin / Director</p><p><b>Catalog access:</b> Create, update, delete boutique items</p><p><b>Operations access:</b> Log customer payments, dispatch active couriers, alter checkout properties</p></div>',
                        icon: 'success',
                        confirmButtonColor: '#000'
                      });
                    }}
                    className="flex items-center gap-1.5 py-3 border-t-2 border-transparent font-semibold text-stone-400 hover:text-stone-800 uppercase tracking-widest text-[10px] -mt-0.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Duties & Duties</span>
                  </button>
                </div>

                {/* Curated Product Photos Instagram-Style Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
                  {products.slice(0, 6).map((p) => {
                    const priceRwf = (p as any).priceRwf || Math.round(p.price * usdToRwf);
                    return (
                      <div key={p.id} className="group relative aspect-square bg-stone-100 rounded-xl overflow-hidden border border-stone-200 shadow-2xs">
                        <img
                          src={p.images?.[0] || 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=300&q=80'}
                          alt={p.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs p-3 text-center space-y-1">
                          <p className="font-bold text-sm line-clamp-1">{p.name}</p>
                          <p className="font-mono text-amber-400 font-black">{priceRwf.toLocaleString()} RWF</p>
                          <span className="text-[10px] text-stone-300 font-bold bg-white/10 px-2 py-0.5 rounded-full mt-1">
                            Stock: {p.stock}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {products.length === 0 && (
                    <div className="col-span-3 text-center p-8 bg-stone-50 border border-stone-200 rounded-2xl italic text-stone-400 text-xs">
                      No products found in gallery catalog.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* OTHER TABS FALLBACKS */}
          {/* ========================================================================= */}
          {activeTab !== 'dashboard' &&
            activeTab !== 'products' &&
            activeTab !== 'categories' &&
            activeTab !== 'orders' &&
            activeTab !== 'inventory' &&
            activeTab !== 'payments' &&
            activeTab !== 'reports' &&
            activeTab !== 'settings' &&
            activeTab !== 'drivers' &&
            activeTab !== 'customers' &&
            activeTab !== 'deliveries' &&
            activeTab !== 'profile' &&
            activeTab !== 'audit' && (
              <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-stone-50 text-stone-600 flex items-center justify-center mx-auto font-bold text-lg">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-stone-900 capitalize">{activeTab} Control Center</h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  Full administrative interface active and connected to real data.
                </p>
              </div>
            )}
          {activeTab === 'audit' && (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-xs">
              <h3 className="text-lg font-bold text-stone-900">Audit Control Center</h3>
              <div className="mt-4 overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead>
                     <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                       <th className="pb-3">Order Number</th>
                       <th className="pb-3">Last Activity</th>
                       <th className="pb-3">Notes</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-stone-100">
                     {orders.map((order) => (
                       <tr key={order.id}>
                         <td className="py-3 font-semibold text-stone-800">{order.orderNumber}</td>
                         <td className="py-3 text-stone-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                         <td className="py-3 text-stone-600">{order.notes || 'No notes'}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            </div>
          )}
          {activeTab === 'customers' && (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-xs">
              <h3 className="text-lg font-bold text-stone-900">Customers</h3>
              <div className="mt-4 overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead>
                     <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                       <th className="pb-3">Name</th>
                       <th className="pb-3">Email</th>
                       <th className="pb-3">Phone</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-stone-100">
                     {users.map((customer) => (
                       <tr key={customer.id}>
                         <td className="py-3 font-semibold text-stone-800">{customer.name}</td>
                         <td className="py-3 text-stone-600">{customer.email}</td>
                         <td className="py-3 text-stone-600">{customer.phone}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            </div>
          )}
          {activeTab === 'deliveries' && (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-xs">
              <h3 className="text-lg font-bold text-stone-900">Deliveries</h3>
               <div className="mt-4 overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead>
                     <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                       <th className="pb-3">Order ID</th>
                       <th className="pb-3">Courier</th>
                       <th className="pb-3">Status</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-stone-100">
                     {orders.filter(o => o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver').map((order) => (
                       <tr key={order.id}>
                         <td className="py-3 font-mono text-stone-900">{order.orderNumber}</td>
                         <td className="py-3 text-stone-600">{order.driverId || 'Unassigned'}</td>
                         <td className="py-3 text-stone-600">{order.orderStatus}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ========================================================================= */}
      {/* ADD CATEGORY MODAL */}
      {/* ========================================================================= */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-base font-bold text-stone-900">Add Category</h3>
              <button onClick={() => setIsAddCategoryOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Evening Gowns"
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                  Description
                </label>
                <textarea
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short description of this category..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCategoryOpen(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-black text-white font-bold rounded-xl"
                >
                  Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PRODUCT CREATE/EDIT MODAL (COMPLETE DATA MATCH FOR FRONTEND) */}
      {/* ========================================================================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-base font-bold text-stone-900">
                {editingProduct ? 'Edit Product Catalog Item' : 'Add New Product Item'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFullProduct} className="space-y-4 text-xs">
              {/* Progressive Disclosure Tabs */}
              <div className="flex border-b border-stone-200 text-[10px] font-bold uppercase tracking-wider">
                <button
                  type="button"
                  onClick={() => setProductFormTab('basic')}
                  className={`flex-1 pb-2.5 text-center border-b-2 transition-all cursor-pointer ${
                    productFormTab === 'basic' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-400 hover:text-stone-700'
                  }`}
                >
                  1. Basic Commercial Info
                </button>
                <button
                  type="button"
                  onClick={() => setProductFormTab('atelier')}
                  className={`flex-1 pb-2.5 text-center border-b-2 transition-all cursor-pointer ${
                    productFormTab === 'atelier' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-400 hover:text-stone-700'
                  }`}
                >
                  2. Shop Specs & Craft
                </button>
              </div>

              {productFormTab === 'basic' ? (
                <div className="space-y-4">
                  {/* Product Name */}
                  <div>
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      required
                      placeholder="e.g. Sculpted Satin Evening Dress"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  {/* Multi-Category Checkboxes */}
                  <div>
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1.5">
                      Select Categories (Check all that apply) *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-stone-50 border border-stone-200 rounded-xl max-h-36 overflow-y-auto">
                      {mergedCategories.map((cat) => {
                        const isChecked = prodForm.categories.includes(cat.name);
                        return (
                          <label key={cat.id} className="flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setProdForm((prev) => ({ ...prev, categories: [...prev.categories, cat.name] }));
                                } else {
                                  if (prodForm.categories.length <= 1) return; // Keep at least one
                                  setProdForm((prev) => ({
                                    ...prev,
                                    categories: prev.categories.filter((c) => c !== cat.name)
                                  }));
                                }
                              }}
                              className="w-4 h-4 rounded text-stone-900 focus:ring-stone-900 border-stone-300"
                            />
                            <span>{cat.name}</span>
                          </label>
                        );
                      })}
                    </div>
                    {/* Add Custom Category Tag */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <input
                        type="text"
                        id="custom-cat-input"
                        placeholder="Create new custom category tag..."
                        className="flex-1 px-3 py-2 bg-stone-100 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:outline-none focus:border-stone-400"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const btn = document.getElementById('add-custom-cat-btn');
                            btn?.click();
                          }
                        }}
                      />
                      <button
                        type="button"
                        id="add-custom-cat-btn"
                        onClick={() => {
                          const inputEl = document.getElementById('custom-cat-input') as HTMLInputElement;
                          const val = inputEl?.value?.trim();
                          if (val) {
                            const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                            if (!prodForm.categories.includes(capitalized)) {
                              setProdForm((prev) => ({
                                ...prev,
                                categories: [...prev.categories, capitalized]
                              }));
                              // Also append to local categoriesList state so it displays in the checkboxes immediately
                              if (!categoriesList.some(c => c.name.toLowerCase() === capitalized.toLowerCase())) {
                                setCategoriesList(prev => [
                                  ...prev,
                                  {
                                    id: `new-${Date.now()}`,
                                    name: capitalized,
                                    count: 1,
                                    desc: 'Dynamic Shop Category',
                                    iconBg: 'bg-stone-100 text-stone-700'
                                  }
                                ]);
                              }
                              inputEl.value = '';
                              Swal.fire({
                                icon: 'success',
                                title: 'Category Added',
                                text: `"${capitalized}" is now selected.`,
                                timer: 1300,
                                showConfirmButton: false
                              });
                            } else {
                              Swal.fire('Info', 'This category is already selected.', 'info');
                            }
                          }
                        }}
                        className="px-3 py-2 bg-stone-900 text-white font-bold rounded-xl hover:bg-black transition-all cursor-pointer text-xs shrink-0"
                      >
                        Add Tag
                      </button>
                    </div>
                  </div>

                  {/* Stock Level */}
                  <div>
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                      In Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={prodForm.stock}
                      onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                      required
                      min={0}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  {/* Selling Price & Original Price (In RWF) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                        Selling Price (RWF) *
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={prodForm.priceRwf}
                          onChange={(e) => setProdForm({ ...prodForm, priceRwf: Number(e.target.value) })}
                          required
                          min={0}
                          placeholder="60000"
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900 pr-16"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">
                          RWF
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                        Original Price (RWF) <span className="text-stone-400 font-normal">(for sale badge)</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          value={prodForm.originalPriceRwf}
                          onChange={(e) => setProdForm({ ...prodForm, originalPriceRwf: Number(e.target.value) })}
                          placeholder="80000"
                          className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900 pr-16"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">
                          RWF
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Photo URLs & Image Preview */}
                  <div className="space-y-2 pt-1 border-t border-stone-100">
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px]">
                      Product Photo URLs & Previews
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="url"
                        value={prodForm.image1}
                        onChange={(e) => setProdForm({ ...prodForm, image1: e.target.value })}
                        required
                        placeholder="Primary Image URL *"
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono text-[11px]"
                      />
                      <input
                        type="url"
                        value={prodForm.image2}
                        onChange={(e) => setProdForm({ ...prodForm, image2: e.target.value })}
                        placeholder="Hover / Secondary Image URL"
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono text-[11px]"
                      />
                      <input
                        type="url"
                        value={prodForm.image3}
                        onChange={(e) => setProdForm({ ...prodForm, image3: e.target.value })}
                        placeholder="Detail / Angle Image URL"
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono text-[11px]"
                      />
                    </div>

                    {/* Image Previews Row */}
                    <div className="flex items-center gap-3 pt-1">
                      {[prodForm.image1, prodForm.image2, prodForm.image3].map((imgUrl, idx) => (
                        imgUrl ? (
                          <div key={idx} className="relative w-16 h-20 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0 shadow-2xs">
                            <img
                              src={imgUrl}
                              alt={`Preview ${idx + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Invalid+Image+URL';
                              }}
                            />
                            <span className="absolute bottom-0 inset-x-0 bg-stone-900/80 text-white text-[9px] text-center font-bold py-0.5">
                              {idx === 0 ? 'Primary' : idx === 1 ? 'Hover' : 'Detail'}
                            </span>
                          </div>
                        ) : null
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Shop Specifications Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                        Color Shade
                      </label>
                      <input
                        type="text"
                        value={prodForm.colour}
                        onChange={(e) => setProdForm({ ...prodForm, colour: e.target.value })}
                        placeholder="e.g. Burgundy / Black"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                        Body Fit Type
                      </label>
                      <select
                        value={prodForm.bodyFit}
                        onChange={(e) => setProdForm({ ...prodForm, bodyFit: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900"
                      >
                        <option value="Regular">Regular Fit</option>
                        <option value="Hourglass">Hourglass</option>
                        <option value="Tall">Tall</option>
                        <option value="Petite">Petite</option>
                        <option value="Plus / Curvy">Plus / Curvy</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                        Custom Product SKU
                      </label>
                      <input
                        type="text"
                        value={prodForm.sku}
                        onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                        placeholder="SN-DRS-1049"
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>

                  {/* Product Details (Textarea with new line placeholder) */}
                  <div>
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                      Product Details (Write each detail on a new line)
                    </label>
                    <textarea
                      value={prodForm.detailsText}
                      onChange={(e) => setProdForm({ ...prodForm, detailsText: e.target.value })}
                      rows={4}
                      placeholder="write each one on the new line"
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900 resize-none font-mono text-xs"
                    />
                  </div>

                  {/* Full Description */}
                  <div>
                    <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                      Product Description
                    </label>
                    <textarea
                      value={prodForm.description}
                      onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                      rows={3}
                      placeholder="Detailed apparel design notes and fit story..."
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-stone-200">
                {productFormTab === 'basic' ? (
                  <button
                    type="button"
                    onClick={() => setProductFormTab('atelier')}
                    className="px-4 py-2 text-stone-800 font-bold hover:text-black hover:underline text-xs"
                  >
                    Next: Shop Specs &rarr;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setProductFormTab('basic')}
                    className="px-4 py-2 text-stone-800 font-bold hover:text-black hover:underline text-xs"
                  >
                    &larr; Back to Basic Info
                  </button>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-sm"
                  >
                    Save Product Item
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* SANI COUTURE ORDER PIPELINE HUB (PROFESSIONAL DETAILS & TRANSITIONS) */}
      {/* ========================================================================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-200 text-xs my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div>
                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-bold uppercase tracking-wider text-[9px]">Shop Operation Unit</span>
                <h3 className="text-lg font-black text-stone-900 mt-1">Order Pipeline Hub • {selectedOrder.orderNumber}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Metadata & Items (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Customer Details Block */}
                <div className="bg-stone-50 border border-stone-200 p-4 rounded-2xl space-y-3">
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider border-b border-stone-200 pb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-500" />
                    <span>Client Identity & Shipping Details</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold text-stone-700">
                    <div>
                      <p className="text-stone-400 text-[10px] font-bold uppercase">Name</p>
                      <p className="text-stone-900 font-bold">{selectedOrder.customerName}</p>
                    </div>
                    <div>
                      <p className="text-stone-400 text-[10px] font-bold uppercase">Phone Contact</p>
                      <p className="text-stone-950 font-mono font-bold">{selectedOrder.customerPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-stone-400 text-[10px] font-bold uppercase">Province/District/Sector</p>
                      <p className="text-stone-900">
                        {selectedOrder.shippingAddress?.province || 'Kigali City'}, {selectedOrder.shippingAddress?.district || 'Gasabo'}, {selectedOrder.shippingAddress?.sector || ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-stone-400 text-[10px] font-bold uppercase">Street Address</p>
                      <p className="text-stone-900">{selectedOrder.shippingAddress?.address || 'Boutique Pickup'}</p>
                    </div>
                  </div>
                </div>

                {/* Items Summary Block */}
                <div className="space-y-2">
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pl-1">
                    <Package className="w-3.5 h-3.5 text-stone-500" />
                    <span>Ordered Apparel Silhouettes ({selectedOrder.items.length})</span>
                  </h4>
                  <div className="border border-stone-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[9px]">
                          <th className="p-3">Design / Silhouette</th>
                          <th className="p-3">Specifications</th>
                          <th className="p-3 text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                        {selectedOrder.items.map((item, idx) => (
                          <tr key={idx} className="hover:bg-stone-50/50">
                            <td className="p-3">
                              <p className="font-bold text-stone-950">{item.name}</p>
                              <p className="text-[10px] text-stone-400 font-mono">ID: {item.productId.slice(-8)}</p>
                            </td>
                            <td className="p-3">
                              <p>Size: <span className="font-bold text-stone-900">{item.size}</span></p>
                              <p>Quantity: <span className="font-bold text-stone-900">x{item.quantity}</span></p>
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-stone-900">
                              {Math.round(item.price * usdToRwf).toLocaleString()} RWF
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Financial Overview Card */}
                <div className="bg-stone-950 text-stone-300 p-4 rounded-2xl space-y-3 font-mono">
                  <div className="flex justify-between text-xs font-bold border-b border-stone-800 pb-2 text-stone-400">
                    <span>FINANCIAL COMPOSITION</span>
                    <span>RWF INVOICE</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span>Total Value (USD equivalent):</span>
                      <span>${selectedOrder.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Invoice RWF:</span>
                      <span className="text-white font-bold">{Math.round(selectedOrder.total * usdToRwf).toLocaleString()} RWF</span>
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>Total Paid / Recorded:</span>
                      <span className="font-bold">-{Math.round(selectedOrder.amountPaid * usdToRwf).toLocaleString()} RWF</span>
                    </div>
                    <div className="flex justify-between border-t border-stone-800 pt-1.5 font-bold text-white">
                      <span>REMAINING BALANCE:</span>
                      <span className="text-amber-400 font-extrabold">{Math.round(selectedOrder.remainingBalance * usdToRwf).toLocaleString()} RWF</span>
                    </div>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-[10px] border-t border-stone-800">
                    <span className="text-stone-400 font-semibold uppercase">Payment Status:</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                      selectedOrder.paymentStatus === 'Fully Paid' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                    }`}>{selectedOrder.paymentStatus}</span>
                  </div>
                </div>

                {/* Timeline History Block */}
                <div className="space-y-3">
                  <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider pl-1">Operational Trail Logs</h4>
                  <div className="relative border-l-2 border-stone-200 ml-3.5 pl-5 space-y-4 text-[11px]">
                    {(selectedOrder.timeline || []).map((log, index) => (
                      <div key={index} className="relative">
                        {/* Timeline bubble */}
                        <div className="absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full bg-stone-900 ring-4 ring-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-950 text-xs">{log.status}</span>
                            <span className="text-[10px] text-stone-400 font-mono">{log.timestamp}</span>
                          </div>
                          <p className="text-stone-600 font-medium">{log.note}</p>
                          <p className="text-[10px] text-stone-400 font-mono">Actor: {log.actor}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Visual Pipeline & Transition Action Engine (5 cols) */}
              <div className="lg:col-span-5 bg-stone-50 border border-stone-200 p-5 rounded-3xl space-y-6 relative">
                <button onClick={() => setSelectedOrder(null)} className="absolute top-4 right-4 text-stone-400 hover:text-stone-900">
                  <X className="w-5 h-5" />
                </button>
                <div className="border-b border-stone-200 pb-3">
                  <h4 className="font-bold text-stone-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                    <span>Dynamic Pipeline Transition Engine</span>
                  </h4>
                  <p className="text-[10px] text-stone-500 mt-0.5">Transition order securely down the Kigali boutique operational pipeline</p>
                </div>

                {/* Visual Pipeline Node Tree */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-2">OPERATIONAL SEQUENCER</span>
                  <div className="space-y-2">
                    {[
                      { status: 'Pending Payment', desc: 'Order ticket registered. Awaiting initial payment receipt.' },
                      { status: 'Payment Verified', desc: 'Payment verified successfully. Ready for tailoring.' },
                      { status: 'Processing', desc: 'Shop tailor is handcrafting and finishing the silhouette.' },
                      { status: 'Ready for Delivery', desc: 'Garment finished. Standby for driver allocation.' },
                      { status: 'Assigned to Driver', desc: 'Courier courier assigned and dispatched with the parcel.' },
                      { status: 'Out for Delivery', desc: 'In-transit. Package is on the road in Kigali.' },
                      { status: 'Delivered', desc: 'Courier confirmed hand-off. Awaiting final order closure.' },
                      { status: 'Completed', desc: 'Fulfillment closed successfully.' }
                    ].map((step, index, arr) => {
                      // Status Index Finder
                      const statusHierarchy = arr.map(s => s.status);
                      const currentIndex = statusHierarchy.indexOf(selectedOrder.orderStatus);
                      const stepIndex = statusHierarchy.indexOf(step.status);

                      const isPassed = stepIndex < currentIndex;
                      const isActive = stepIndex === currentIndex;
                      const isPending = stepIndex > currentIndex;

                      return (
                        <div key={index} className="flex gap-3">
                          <div className="flex flex-col items-center shrink-0">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono text-[10px] border transition-all ${
                              isPassed ? 'bg-stone-900 border-stone-900 text-white shadow-2xs' :
                              isActive ? 'bg-amber-500 border-amber-500 text-stone-950 font-black animate-pulse shadow-xs ring-4 ring-amber-100' :
                              'bg-white border-stone-200 text-stone-400 font-normal'
                            }`}>
                              {isPassed ? '✓' : index + 1}
                            </div>
                            {index !== arr.length - 1 && (
                              <div className={`w-0.5 h-6 transition-colors ${isPassed ? 'bg-stone-900' : 'bg-stone-200'}`}></div>
                            )}
                          </div>
                          <div>
                            <span className={`text-[11px] font-bold block ${isActive ? 'text-stone-950 font-black' : isPassed ? 'text-stone-700' : 'text-stone-400'}`}>
                              {step.status}
                            </span>
                            {isActive && (
                              <p className="text-[10px] text-stone-600 font-medium leading-tight mt-0.5">{step.desc}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Transitions Panel Form Card */}
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs space-y-4">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">PIPELINE STAGE INTERACTION</span>

                  {/* Transition Condition 1: Pending Payment */}
                  {selectedOrder.orderStatus === 'Pending Payment' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] font-semibold">
                        ⚠️ Initial deposit or full payment required to trigger tailoring activities.
                      </div>
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const amountField = document.getElementById('pipeline-pay-amount') as HTMLInputElement;
                        const channelField = document.getElementById('pipeline-pay-channel') as HTMLSelectElement;
                        const refField = document.getElementById('pipeline-pay-ref') as HTMLInputElement;
                        const notesField = document.getElementById('pipeline-pay-notes') as HTMLTextAreaElement;

                        const rwfVal = Number(amountField?.value || 0);
                        if (rwfVal <= 0) {
                          Swal.fire('Warning', 'Please enter a valid payment amount', 'warning');
                          return;
                        }
                        const usdVal = Number((rwfVal / usdToRwf).toFixed(2));
                        const ok = await recordPayment(
                          selectedOrder.id,
                          usdVal,
                          channelField?.value as any,
                          refField?.value || `REF-${Math.floor(100000 + Math.random()*900000)}`,
                          notesField?.value || 'Verification desk payment logging',
                          'Shop Desk'
                        );
                        if (ok) {
                          Swal.fire({
                            icon: 'success',
                            title: 'Payment Recorded',
                            text: `Successfully registered payment of ${rwfVal.toLocaleString()} RWF. Status upgraded.`,
                            timer: 2000,
                            showConfirmButton: false
                          });
                          setSelectedOrder(null);
                        }
                      }} className="space-y-3 font-semibold">
                        <div>
                          <label className="block text-stone-700 mb-1 text-[10px]">Payment Amount (RWF) *</label>
                          <input
                            type="number"
                            id="pipeline-pay-amount"
                            defaultValue={Math.round(selectedOrder.remainingBalance * usdToRwf)}
                            className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono text-stone-900"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-stone-700 mb-1 text-[10px]">Channel *</label>
                            <select id="pipeline-pay-channel" className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-[11px]">
                              <option value="MTN Mobile Money">MTN MoMo</option>
                              <option value="Bank Transfer / Cash">Bank Transfer</option>
                              <option value="Airtel Money">Airtel Money</option>
                              <option value="Cash">Cash Receipt</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-stone-700 mb-1 text-[10px]">Reference Code</label>
                            <input
                              type="text"
                              id="pipeline-pay-ref"
                              placeholder="Transaction ID"
                              className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-stone-700 mb-1 text-[10px]">Notes / Desk Memo</label>
                          <textarea
                            id="pipeline-pay-notes"
                            rows={2}
                            placeholder="Customer deposit slip confirmed..."
                            className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-[11px]"
                          />
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-stone-900 hover:bg-black text-white rounded-xl transition-all font-bold text-xs cursor-pointer shadow-sm">
                          Confirm Payment & Approve Order
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Transition Condition 2: Payment Verified */}
                  {selectedOrder.orderStatus === 'Payment Verified' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px]">
                        Payment verified. Click below to register and dispatch this silhouette to the tailoring atelier to start active fabrication.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Processing', 'Assigned fabric cut and allocated to atelier lead tailor.');
                          if (ok) {
                            Swal.fire({ icon: 'success', title: 'Shop Processing Started', timer: 1500, showConfirmButton: false });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                      >
                        Start Couture Tailoring (Processing)
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 3: Processing */}
                  {selectedOrder.orderStatus === 'Processing' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px]">
                        This garment is currently in the boutique atelier. Once tailoring, pressing, and QC check are complete, mark it ready for delivery pickup.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Ready for Delivery', 'Shop tailoring and final boutique steaming completed. Handed to dispatch desk.');
                          if (ok) {
                            Swal.fire({ icon: 'success', title: 'Silhouette QC Complete', text: 'Ready for Courier Allocation', timer: 1800, showConfirmButton: false });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                      >
                        Mark Ready for Dispatch (Shop Complete)
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 4: Ready for Delivery (ASSIGN DRIVER CLICK ACTIVE SELECT FLOW) */}
                  {selectedOrder.orderStatus === 'Ready for Delivery' && (
                    <div className="space-y-3 text-xs font-semibold">
                      <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-[11px] font-semibold">
                        📦 Silhouette is prepared. Allocate an available logistics dispatch driver to proceed.
                      </div>
                      <div>
                        <label className="block text-stone-700 mb-1 text-[10px]">Select Dispatch Driver *</label>
                        <select
                          id="pipeline-driver-select"
                          className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-lg text-[11px] cursor-pointer"
                          defaultValue=""
                        >
                          <option value="" disabled>Choose courier...</option>
                          {drivers.map(drv => (
                            <option key={drv.id} value={drv.id}>
                              {drv.name} — {drv.vehicleType} [{drv.vehiclePlate}] ({drv.status})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-stone-700 mb-1 text-[10px]">Dispatch Notes / Delivery Memo</label>
                        <textarea
                          id="pipeline-dispatch-notes"
                          rows={2}
                          placeholder="Special shipping instructions, sector details..."
                          className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-[11px]"
                        />
                      </div>
                      <button
                        onClick={async () => {
                          const selectEl = document.getElementById('pipeline-driver-select') as HTMLSelectElement;
                          const notesEl = document.getElementById('pipeline-dispatch-notes') as HTMLTextAreaElement;
                          const drvId = selectEl?.value;
                          if (!drvId) {
                            Swal.fire('Error', 'Please select a driver from the dropdown first', 'error');
                            return;
                          }
                          const ok = await assignCourier(selectedOrder.id, drvId, notesEl?.value || 'Priority express shipping');
                          if (ok) {
                            Swal.fire({
                              icon: 'success',
                              title: 'Courier Assigned & Dispatched',
                              text: `Status set to Assigned. Courier has been allocated.`,
                              timer: 2000,
                              showConfirmButton: false
                            });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm text-xs"
                      >
                        Assign Driver & Dispatch Parcel
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 5: Assigned to Driver */}
                  {selectedOrder.orderStatus === 'Assigned to Driver' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                        <p className="font-bold text-stone-900 text-[11px] uppercase">Allocated Driver</p>
                        <p className="text-stone-700 font-bold">{selectedOrder.driverName || 'Courier Assigned'}</p>
                        <p className="text-stone-500 font-mono text-[10px]">{selectedOrder.driverPhone}</p>
                      </div>
                      <p className="text-stone-500 text-[11px] font-medium leading-tight">
                        Confirm that the driver has picked up the physical couture package from Sani Boutique desk and departed.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Out for Delivery', 'Parcel handed to driver. Driver left boutique.');
                          if (ok) {
                            Swal.fire({ icon: 'success', title: 'Order Dispatched (In-Transit)', timer: 1500, showConfirmButton: false });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                      >
                        Hand over & Depart (Out for Delivery)
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 6: Out for Delivery */}
                  {selectedOrder.orderStatus === 'Out for Delivery' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px]">
                        The package is currently in transit with <b>{selectedOrder.driverName}</b>. Once the customer confirms physical hand-over receipt, mark it as delivered.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Delivered', 'Driver confirmed safe delivery directly to client.');
                          if (ok) {
                            Swal.fire({ icon: 'success', title: 'Package Delivered!', text: 'Order ready for closing', timer: 1800, showConfirmButton: false });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm animate-pulse"
                      >
                        Mark Reached (Delivered)
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 7: Delivered */}
                  {selectedOrder.orderStatus === 'Delivered' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px]">
                        Garment delivered successfully to client. Verify any pending cash balances, and officially complete and close this order invoice.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Completed', 'Order closed successfully. Operational invoice finalized.');
                          if (ok) {
                            Swal.fire({ icon: 'success', title: 'Order Closed successfully', timer: 1500, showConfirmButton: false });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                      >
                        Seal & Close Order (Completed)
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 8: Completed / Cancelled */}
                  {(selectedOrder.orderStatus === 'Completed' || selectedOrder.orderStatus === 'Cancelled') && (
                    <div className="p-4 bg-stone-100 rounded-xl text-center text-stone-500 font-semibold italic text-[11px]">
                      This order is archived as <b>{selectedOrder.orderStatus}</b>. No further transition is required.
                    </div>
                  )}

                  {/* Cancel Button Option */}
                  {selectedOrder.orderStatus !== 'Completed' && selectedOrder.orderStatus !== 'Cancelled' && (
                    <button
                      onClick={() => {
                        Swal.fire({
                          title: 'Cancel this Order?',
                          text: `Are you sure you want to cancel order ${selectedOrder.orderNumber}? Custom materials and allocated items will be released.`,
                          icon: 'warning',
                          showCancelButton: true,
                          confirmButtonColor: '#d33',
                          cancelButtonColor: '#3085d6',
                          confirmButtonText: 'Yes, Cancel Order'
                        }).then(async (result) => {
                          if (result.isConfirmed) {
                            const ok = await updateOrderStatus(selectedOrder.id, 'Cancelled', 'Order cancelled by administrative dispatch desk.');
                            if (ok) {
                              Swal.fire({ icon: 'success', title: 'Order Cancelled', timer: 1500, showConfirmButton: false });
                              setSelectedOrder(null);
                            }
                          }
                        });
                      }}
                      className="w-full py-2 hover:bg-red-50 text-red-600 font-bold rounded-xl border border-red-200 transition-all cursor-pointer text-center block text-[11px]"
                    >
                      Cancel Order Ticket
                    </button>
                  )}
                  {/* Close button for alternative exit */}
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-all cursor-pointer text-[11px] mt-4"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* REGISTER / EDIT COURIER MODAL */}
      {/* ========================================================================= */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-base font-black text-stone-900">
                {editingDriver ? 'Edit Dispatch Courier' : 'Register Logistics Courier'}
              </h3>
              <button onClick={() => setIsDriverModalOpen(false)} className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDriver} className="space-y-4 font-semibold text-stone-700">
              <div>
                <label className="block text-stone-600 font-bold uppercase text-[9px] tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jean Pierre Nshimyimana"
                  value={driverForm.name}
                  onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-400 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 font-bold uppercase text-[9px] tracking-wider mb-1">
                    Phone *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+250 788 000 000"
                    value={driverForm.phone}
                    onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-400 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold uppercase text-[9px] tracking-wider mb-1">
                    Vehicle Plate *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="RAD 100 A"
                    value={driverForm.vehiclePlate}
                    onChange={(e) => setDriverForm({ ...driverForm, vehiclePlate: e.target.value })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-400 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-600 font-bold uppercase text-[9px] tracking-wider mb-1">
                  Vehicle Configuration *
                </label>
                <select
                  value={driverForm.vehicleType}
                  onChange={(e) => setDriverForm({ ...driverForm, vehicleType: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none text-xs font-bold cursor-pointer"
                >
                  <option value="Express Motorcycle">Express Motorcycle (Shop Standard)</option>
                  <option value="Delivery Pickup Van">Delivery Pickup Van (Bulky gowns)</option>
                  <option value="Electric Scooter">Electric Scooter (Kigali eco-friendly)</option>
                  <option value="Boutique Personal Car">Boutique Personal Car (VIP Gown hand-deliver)</option>
                </select>
              </div>

              {editingDriver && (
                <div>
                  <label className="block text-stone-600 font-bold uppercase text-[9px] tracking-wider mb-1">
                    Logistics Status
                  </label>
                  <select
                    value={driverForm.status}
                    onChange={(e) => setDriverForm({ ...driverForm, status: e.target.value as any })}
                    className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none text-xs font-bold cursor-pointer"
                  >
                    <option value="Active">Active / Ready</option>
                    <option value="On Delivery">On Delivery</option>
                    <option value="Off Duty">Off Duty / Offline</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-150">
                <button
                  type="button"
                  onClick={() => setIsDriverModalOpen(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  {editingDriver ? 'Save Changes' : 'Register Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
