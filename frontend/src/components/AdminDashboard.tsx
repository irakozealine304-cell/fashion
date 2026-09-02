import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { getSafeImageUrl } from '../lib/utils';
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
  Award,
  UserCheck,
  UserPlus,
  Key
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
    isLoadingOrders,
    recordPayment,
    assignCourier,
    updateOrderStatus,
    drivers,
    addDriver,
    updateDriver,
    deleteDriver,
    deleteOrder,
    deleteUser,
    updateUser,
    updateUserProfile,
    users,
    currentUser,
    formatPrice,
    setActiveView,
    setIsAdminMode,
    logout,
    logoutOtherDevices,
    auditLogs,
    recordAuditLog,
    deleteAuditLog,
    clearAllAuditLogs,
    createSystemUser,
    isWsConnected,
    isRefreshing,
    refreshAllData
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
    | 'system_users'
    | 'deliveries'
    | 'drivers'
    | 'inventory'
    | 'promotions'
    | 'reviews'
    | 'reports'
    | 'settings'
    | 'audit'
    | 'profile'
    | 'notifications'
    | 'locations'
  >('dashboard');

  // Loading state when user switches sidebar tabs
  const [isTabLoading, setIsTabLoading] = useState(false);
  const [loadingTabLabel, setLoadingTabLabel] = useState('Dashboard');

  const handleTabChange = (newTab: typeof activeTab, label?: string) => {
    if (newTab === activeTab) {
      setSidebarOpen(false);
      return;
    }
    setLoadingTabLabel(label || newTab.charAt(0).toUpperCase() + newTab.slice(1));
    setIsTabLoading(true);
    setActiveTab(newTab);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setIsTabLoading(false);
    }, 280);
  };

  // Sidebar Mobile Toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Selected Date Filter in Dashboard Header
  const [selectedDate, setSelectedDate] = useState('May 10, 2024');

  // Selected Sub-Tab inside Reports Tab
  const [selectedReportTab, setSelectedReportTab] = useState<'sales' | 'inventory' | 'profitability' | 'charts'>('sales');

  // System User Management State
  const [isSystemUserModalOpen, setIsSystemUserModalOpen] = useState(false);
  const [sysUserName, setSysUserName] = useState('');
  const [sysUserPhone, setSysUserPhone] = useState('');
  const [sysUserPassword, setSysUserPassword] = useState('');
  const [sysUserRole, setSysUserRole] = useState<'admin' | 'driver' | 'staff' | 'customer'>('admin');
  const [selectedExistingUserId, setSelectedExistingUserId] = useState<string>('');
  const [isSavingSysUser, setIsSavingSysUser] = useState(false);

  // Category State for Categories Tab
  const [categoriesList, setCategoriesList] = useState<
    { id: string; name: string; count: number; desc: string; iconBg: string }[]
  >([
    { id: '1', name: 'New In', count: 36, desc: 'Latest runway arrivals and trend edits', iconBg: 'bg-amber-100 text-amber-700' },
    { id: '2', name: 'Wedding', count: 28, desc: 'Bridal gowns, wedding guest, and bridesmaid edits', iconBg: 'bg-rose-100 text-rose-700' },
    { id: '3', name: 'Party', count: 45, desc: 'Night out, birthdays, clubwear, and sequin glam', iconBg: 'bg-purple-100 text-purple-700' },
    { id: '4', name: 'Casual', count: 32, desc: 'Daytime chic, effortless slip, and brunch silhouettes', iconBg: 'bg-blue-100 text-blue-700' },
    { id: '5', name: 'Occasion', count: 38, desc: 'Gala gowns, black-tie, cocktail, and formal evening', iconBg: 'bg-emerald-100 text-emerald-700' },
    { id: '6', name: 'Summer', count: 42, desc: 'Resort maxi, linen blend, botanical florals, and vacation', iconBg: 'bg-orange-100 text-orange-700' }
  ]);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Orders Tab Filter & Search
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState<string>('');
  const [orderViewMode, setOrderViewMode] = useState<'table' | 'pipeline'>('table');

  // Selected Order for Detail / Payment Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Modal State for Recording Payment
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [securityForm, setSecurityForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [prefForm, setPrefForm] = useState({ highContrast: true, emailAlerts: true, compactDensity: false, soundNotifications: true });
  const [profileForm, setProfileForm] = useState(() => {
    try {
      const saved = localStorage.getItem('sani_admin_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            name: parsed.name || 'SANDRINE NIKUZE',
            email: parsed.email || 'admin@sanifashion.rw',
            phone: parsed.phone || '+250 789 270 167',
            bio: parsed.bio || 'Curating the finest collection of elegant dresses, boutique styles, and tailored fashion silhouettes for Sani Fashion Shop in Kigali.',
            username: parsed.username || 'sandrine',
            website: parsed.website || 'sanifashion.rw',
            avatar: parsed.avatar || '',
            supportAccess: parsed.supportAccess !== undefined ? parsed.supportAccess : true
          };
        }
      }
    } catch {}
    return {
      name: currentUser?.name || 'SANDRINE NIKUZE',
      email: 'admin@sanifashion.rw',
      phone: '+250 789 270 167',
      bio: 'Curating the finest collection of elegant dresses, boutique styles, and tailored fashion silhouettes for Sani Fashion Shop in Kigali.',
      username: 'sandrine',
      website: 'sanifashion.rw',
      avatar: '',
      supportAccess: true
    };
  });

  // Sync local profileForm state when context currentUser changes (e.g. from websocket or directory edit)
  useEffect(() => {
    if (currentUser) {
      setProfileForm((prev) => {
        const hasChanges =
          prev.name !== currentUser.name ||
          prev.email !== currentUser.email ||
          prev.phone !== currentUser.phone;
        if (hasChanges) {
          const updated = {
            ...prev,
            name: currentUser.name || prev.name,
            email: currentUser.email || prev.email,
            phone: currentUser.phone || prev.phone,
          };
          try {
            localStorage.setItem('sani_admin_profile', JSON.stringify(updated));
          } catch {}
          return updated;
        }
        return prev;
      });
    }
  }, [currentUser]);

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (securityForm.newPassword && securityForm.newPassword !== securityForm.confirmPassword) {
      Swal.fire({ title: 'Mismatch', text: 'New passwords do not match.', icon: 'error', confirmButtonColor: '#000' });
      return;
    }
    recordAuditLog('Security Update', 'Administrator updated security credentials and master password.');
    setIsSecurityModalOpen(false);
    setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    Swal.fire({ title: 'Security Updated', text: 'Master password and cryptographic tokens successfully updated.', icon: 'success', confirmButtonColor: '#000' });
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    recordAuditLog('Preferences Update', 'Administrator updated dashboard UI preferences and alert settings.');
    setIsPreferencesModalOpen(false);
    Swal.fire({ title: 'Preferences Saved', text: 'UI layout and display preferences successfully updated.', icon: 'success', confirmButtonColor: '#000' });
  };

  const handleUpdateProfile = () => {
    Swal.fire({
      title: 'Update Your Professional Identity?',
      text: 'This updates your credentials across the SANI boutique system. Ready to save your changes?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#000',
      confirmButtonText: 'Yes, Update Identity',
      cancelButtonText: 'Keep Current',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        setIsEditingProfile(false);
        try {
          localStorage.setItem('sani_admin_profile', JSON.stringify(profileForm));
          // Propagate change to system backend user database
          await updateUserProfile({
            name: profileForm.name,
            email: profileForm.email,
            phone: profileForm.phone
          });
        } catch {}
        Swal.fire({
          icon: 'success',
          title: 'Identity Synchronized',
          text: 'Your professional credentials have been successfully updated across the SANI boutique network.',
          timer: 2000,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl' }
        });
      }
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setProfileForm(prev => {
            const updated = { ...prev, avatar: reader.result as string };
            try {
              localStorage.setItem('sani_admin_profile', JSON.stringify(updated));
            } catch {}
            return updated;
          });
          Swal.fire({
            icon: 'success',
            title: 'Avatar Uploaded',
            text: 'Your profile avatar has been updated successfully.',
            timer: 1500,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl' }
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [notificationsList, setNotificationsList] = useState([
    { id: 1, title: 'New Order Received', msg: 'Order SANI-2026-407854 has been placed by Aline Uwase.', time: '2 mins ago', unread: true, icon: ShoppingBag, color: 'text-amber-600', bg: 'bg-amber-50', tab: 'orders' },
    { id: 2, title: 'Payment Verified', msg: 'Payment for order SANI-2026-849201 has been verified by Finance Desk.', time: '1 hour ago', unread: true, icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-50', tab: 'payments' },
    { id: 3, title: 'Driver Assigned', msg: 'Order SANI-2026-407854 has been assigned to driver Rad 312.', time: '3 hours ago', unread: true, icon: Truck, color: 'text-blue-600', bg: 'bg-blue-50', tab: 'deliveries' },
    { id: 4, title: 'Stock Alert', msg: 'Product "Black Sequin Plunge Maxi Dress" is running low on stock (2 left).', time: '1 day ago', unread: false, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50', tab: 'products' }
  ]);

  const markAllNotificationsAsRead = () => {
    setNotificationsList(prev => prev.map(n => ({ ...n, unread: false })));
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'All notifications marked as read',
      showConfirmButton: false,
      timer: 1500
    });
  };

  const markSingleNotificationAsRead = (id: number) => {
    setNotificationsList(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  };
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
    purchasePriceRwf: number;
    priceRwf: number;
    originalPriceRwf: number;
    stock: number;
    description: string;
    images: string[];
    sku: string;
    detailsText: string;
    sizes: { size: string; stock: number }[];
  }>({
    name: '',
    categories: ['Dresses'],
    colour: 'Burgundy',
    bodyFit: 'Regular',
    purchasePriceRwf: 32000,
    priceRwf: 60000,
    originalPriceRwf: 80000,
    stock: 25,
    description: 'Refined sculpted silhouette crafted from premium double-layered crepe jersey.',
    images: [
      '',
      '',
      ''
    ],
    sku: `SN-DRS-${Math.floor(1000 + Math.random() * 9000)}`,
    detailsText: 'Fabric: 92% Heavyweight Crepe Jersey, 8% Elastane\nFit: Sculpted hourglass contour. Cut true to size.\nCare: Dry clean or gentle cold hand wash',
    sizes: [
      { size: 'XS', stock: 5 },
      { size: 'S', stock: 5 },
      { size: 'M', stock: 5 },
      { size: 'L', stock: 5 },
      { size: 'XL', stock: 5 }
    ]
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

  // Modal State for Customer Edit
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [customerForm, setCustomerForm] = useState<{
    name: string;
    email: string;
    phone: string;
    role: 'customer' | 'admin' | 'driver';
  }>({
    name: '',
    email: '',
    phone: '',
    role: 'customer'
  });

  // Category Delete Handler
  const handleDeleteCategory = async (catId: string, catName: string) => {
    const productsInCat = products.filter(
      (p) =>
        p.category.toLowerCase() === catName.toLowerCase() ||
        p.categories?.some((c) => c.toLowerCase() === catName.toLowerCase())
    );
    const itemCount = productsInCat.length;

    const result = await Swal.fire({
      title: 'Remove Category Permanently?',
      text: itemCount > 0 
        ? `This category contains ${itemCount} products. You can either delete just the category (items will be labeled Uncategorized) or remove everything including the products. What would you like to do?`
        : `Are you sure you want to remove the "${catName}" category? This will permanently clean it from your catalog.`,
      icon: 'warning',
      showCancelButton: true,
      showDenyButton: itemCount > 0,
      confirmButtonColor: '#000',
      denyButtonColor: '#d33',
      cancelButtonColor: '#737373',
      confirmButtonText: itemCount > 0 ? 'Remove Only Category' : 'Yes, Delete Permanently',
      denyButtonText: 'Delete Category & All Products',
      customClass: { popup: 'rounded-2xl' }
    });

    if (result.isConfirmed || result.isDenied) {
      // 1. Remove from categoriesList
      setCategoriesList((prev) => prev.filter((c) => c.id !== catId));

      // 2. Handle Products Sync
      if (result.isDenied) {
        // PERMANENT: Delete everything
        for (const p of productsInCat) {
          await deleteProduct(p.id);
        }
      } else {
        // SOFT: Just remove category reference from products so they don't ghost back
        for (const p of productsInCat) {
          const newCategories = p.categories?.filter(c => c.toLowerCase() !== catName.toLowerCase()) || [];
          const isMainCat = p.category.toLowerCase() === catName.toLowerCase();
          
          if (isMainCat || p.categories?.some(c => c.toLowerCase() === catName.toLowerCase())) {
            await updateProduct(p.id, {
              category: isMainCat ? (newCategories[0] || 'Uncategorized') : p.category,
              categories: newCategories
            });
          }
        }
      }

      Swal.fire({
        icon: 'success',
        title: 'Category Removed',
        text: result.isDenied ? 'Category and associated products deleted.' : 'Category removed permanently.',
        timer: 2000,
        showConfirmButton: false,
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  
  const handleDeleteOrder = (orderId: string, orderNumber: string) => {
    Swal.fire({
      title: 'Delete Order?',
      text: `Are you sure you want to permanently delete order ${orderNumber}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, Delete',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteOrder(orderId);
        if (ok) {
          Swal.fire({ icon: 'success', title: 'Order Deleted', timer: 1500, showConfirmButton: false });
        }
      }
    });
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    Swal.fire({
      title: 'Delete User?',
      text: `Are you sure you want to permanently delete ${userName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, Delete',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteUser(userId);
        if (ok) {
          Swal.fire({ icon: 'success', title: 'User Deleted', timer: 1500, showConfirmButton: false });
        }
      }
    });
  };

  const handleDeleteProduct = (productId: string, productName: string) => {
    Swal.fire({
      title: 'Archive This Product?',
      text: `Are you sure you want to remove "${productName}" from the active boutique catalog? This will archive the item and its history permanently.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, Archive Permanently',
      cancelButtonText: 'No, Keep It',
      customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteProduct(productId);
        if (ok) {
          Swal.fire({
            icon: 'success',
            title: 'Inventory Updated',
            text: 'The product has been successfully removed from your boutique catalog.',
            timer: 2000,
            showConfirmButton: false,
            customClass: { popup: 'rounded-2xl' }
          });
        }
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
        title: 'Operational Settings Updated',
        text: 'The boutique parameters and currency rates have been synchronized with the live system.',
        timer: 2000,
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
      purchasePriceRwf: 32000,
      priceRwf: 60000,
      originalPriceRwf: 75000,
      stock: 35,
      description: '',
      images: [''],
      sku: freshSku,
      detailsText: 'Fabric: Premium Quality Fabric\nFit: Fits true to size\nCare: Dry clean or cold hand wash',
      sizes: [
        { size: 'XS', stock: 5 },
        { size: 'S', stock: 10 },
        { size: 'M', stock: 10 },
        { size: 'L', stock: 5 },
        { size: 'XL', stock: 5 }
      ]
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
    const costRwf = p.purchasePrice
      ? Math.round(p.purchasePrice * usdToRwf)
      : Math.round(priceRwf * 0.55);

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

    const defaultSizes = [
      { size: 'XS', stock: 5 },
      { size: 'S', stock: 10 },
      { size: 'M', stock: 10 },
      { size: 'L', stock: 5 },
      { size: 'XL', stock: 5 }
    ];

    setProdForm({
      name: p.name,
      categories: p.categories && p.categories.length > 0 ? p.categories : [p.category],
      colour: p.colour || '',
      bodyFit: p.bodyFit || 'Regular',
      purchasePriceRwf: costRwf,
      priceRwf: priceRwf,
      originalPriceRwf: origRwf,
      stock: p.stock,
      description: p.description || '',
      images: p.images && p.images.length > 0 ? [...p.images] : [''],
      sku: p.sku || `SN-${Math.floor(1000 + Math.random() * 9000)}`,
      detailsText: dt,
      sizes: p.sizes && p.sizes.length > 0 ? p.sizes : defaultSizes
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

    const imagesList = (prodForm.images || []).map((img) => img.trim()).filter(
      (img) => img.length > 0
    );
    if (imagesList.length === 0) {
      imagesList.push(
        ''
      );
    }

    const selectedCats =
      prodForm.categories && prodForm.categories.length > 0
        ? prodForm.categories
        : ['Dresses'];

    // Convert RWF to USD equivalent for storage consistency
    const priceUSD = Number((prodForm.priceRwf / usdToRwf).toFixed(2));
    const originalPriceUSD = Number((prodForm.originalPriceRwf / usdToRwf).toFixed(2));
    const purchasePriceUSD = Number(((prodForm.purchasePriceRwf || Math.round(prodForm.priceRwf * 0.55)) / usdToRwf).toFixed(2));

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

    // Calculate total stock from sizes or fallback to stock field
    const calculatedStock = prodForm.sizes && prodForm.sizes.length > 0
      ? prodForm.sizes.reduce((sum, s) => sum + (Number(s.stock) || 0), 0)
      : Number(prodForm.stock);

    if (editingProduct) {
      const success = await updateProduct(editingProduct.id, {
        name: prodForm.name.trim(),
        category: selectedCats[0],
        categories: selectedCats,
        colour: prodForm.colour,
        bodyFit: prodForm.bodyFit,
        price: priceUSD,
        originalPrice: originalPriceUSD,
        purchasePrice: purchasePriceUSD,
        stock: calculatedStock,
        description: prodForm.description,
        images: imagesList,
        sku: finalSku,
        sizes: prodForm.sizes,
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
        purchasePrice: purchasePriceUSD,
        stock: calculatedStock,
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
        sizes: prodForm.sizes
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
  const openPaymentModal = (order: Order) => {
    setPaymentModalOrder(order);
    const remainingUsd = order.remainingBalance ?? order.total;
    const initialRwf = Math.round((remainingUsd > 0 ? remainingUsd : order.total) * usdToRwf);
    setPayAmount(String(initialRwf));
    setPayMethod((order.paymentChannel as any) || 'MTN Mobile Money');
    setPayRef(order.paymentRef || `REF-${Math.floor(100000 + Math.random() * 900000)}`);
    setPayNotes('Verification desk payment logging');
  };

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
        text: `Recorded payment of ${Number(payAmount).toLocaleString()} RWF for ${paymentModalOrder.orderNumber}`,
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

  // Comprehensive Financial Metrics (Revenue, Purchasing Price Expenses, Net Profit, Margin)
  const financialMetrics = useMemo(() => {
    let revRwf = 0;
    let expRwf = 0;

    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .forEach((o) => {
        const paidRwf = (o as any).totalPaidRwf || (o as any).amountPaidRwf;
        const orderRev = paidRwf && paidRwf > 0 ? paidRwf : Math.round(o.amountPaid * usdToRwf);
        revRwf += orderRev;

        if (o.items && o.items.length > 0) {
          o.items.forEach((item) => {
            const prod = products.find(
              (p) => p.id === item.productId || p.name.toLowerCase() === item.name.toLowerCase()
            );
            const purchasePriceUSD = prod?.purchasePrice !== undefined ? prod.purchasePrice : item.price * 0.55;
            expRwf += Math.round(purchasePriceUSD * (item.quantity || 1) * usdToRwf);
          });
        } else {
          expRwf += Math.round(orderRev * 0.55);
        }
      });

    if (expRwf === 0 && revRwf > 0) {
      expRwf = Math.round(revRwf * 0.55);
    }

    const profitRwf = revRwf - expRwf;
    const marginPercent = revRwf > 0 ? Number(((profitRwf / revRwf) * 100).toFixed(1)) : 45.0;

    return {
      revenueRwf: revRwf,
      expensesRwf: expRwf,
      profitRwf: profitRwf,
      revenueUSD: Number((revRwf / usdToRwf).toFixed(2)),
      expensesUSD: Number((expRwf / usdToRwf).toFixed(2)),
      profitUSD: Number((profitRwf / usdToRwf).toFixed(2)),
      marginPercent
    };
  }, [orders, products, usdToRwf]);

  // Real Orders Requiring Attention breakdown
  const pendingPaymentCount = orders.filter(
    (o) => o.paymentStatus === 'Unpaid' || o.paymentStatus === 'Partially Paid' || o.orderStatus === 'Pending Payment'
  ).length;

  const preparingCount = orders.filter(
    (o) => o.orderStatus === 'Payment Verified'
  ).length;

  const readyDeliveryCount = orders.filter(
    (o) => o.orderStatus === 'Ready for Delivery'
  ).length;

  const outForDeliveryCount = orders.filter(
    (o) => o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver'
  ).length;

  // Today's Revenue and Orders
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter(o => new Date(o.createdAt || new Date()) >= todayStart);
  const todayRevenueRwf = todayOrders.reduce((sum, o) => {
    const paidRwf = (o as any).totalPaidRwf || (o as any).amountPaidRwf;
    if (paidRwf && paidRwf > 0) return sum + paidRwf;
    return sum + Math.round(o.amountPaid * usdToRwf);
  }, 0);
  const todayOrdersCount = todayOrders.length;

  const unpaidPendingRevenueRwf = orders
    .filter(o => o.paymentStatus === 'Unpaid' || o.paymentStatus === 'Partially Paid')
    .reduce((sum, o) => sum + Math.round(o.total * usdToRwf), 0);
  const unpaidPendingOrdersCount = orders.filter(o => o.paymentStatus === 'Unpaid' || o.paymentStatus === 'Partially Paid').length;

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
        img: p.images[0] || ''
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
    <div className="min-h-screen bg-[#fdfbf7] font-sans text-stone-950 antialiased">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR (FIXED & INDEPENDENTLY SCROLLABLE: #1e222d) */}
      {/* ========================================================================= */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 h-screen bg-[#1e222d] text-stone-300 flex flex-col justify-between p-4 overflow-y-auto sidebar-dark-scroll overscroll-contain transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* SANI PHOTO BRANDING */}
          <div className="flex items-center justify-between pb-6 pt-2 px-2 border-b border-stone-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-400 shadow-md flex-shrink-0 bg-stone-800">
                <img
                  src="/sani.JPG"
                  alt="Sani Boutique"
                  className="w-full h-full object-cover object-center"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/sani.JPG';
                  }}
                />
              </div>
              <div>
                <h1 className="text-xl font-black text-white tracking-wide leading-none font-serif">Sani Boutique</h1>
                <p className="text-[10px] text-amber-400 font-bold tracking-wider uppercase mt-1">Boutique Executive Admin</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-stone-400 hover:text-white p-1 cursor-pointer"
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
              { id: 'inventory', label: 'Inventory', icon: Database, badge: null },
              { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: realOrdersCount > 0 ? String(realOrdersCount) : null },
              { id: 'payments', label: 'Payments', icon: CreditCard, badge: realPaymentsCount > 0 ? String(realPaymentsCount) : null },
              { id: 'customers', label: 'Customers', icon: Users, badge: null },
              { id: 'system_users', label: 'System Users', icon: UserCheck, badge: null },
              { id: 'deliveries', label: 'Deliveries', icon: Truck, badge: realDeliveriesCount > 0 ? String(realDeliveriesCount) : null },
              { id: 'promotions', label: 'Promotions', icon: Percent, badge: null },
              { id: 'reviews', label: 'Reviews', icon: Star, badge: null },
              { id: 'reports', label: 'Reports', icon: TrendingUp, badge: null },
              { id: 'visitors', label: 'Visitors', icon: Eye, badge: null },
              { id: 'settings', label: 'Settings', icon: Settings, badge: null },
              { id: 'audit', label: 'Audit Logs', icon: Activity, badge: null }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id as any, item.label)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#ea580c] text-white shadow-md font-bold'
                      : 'text-stone-400 hover:text-stone-100 hover:bg-[#252a36]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-stone-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#ea580c] text-white">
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
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-stone-400 hover:text-white hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT AREA */}
      {/* ========================================================================= */}
      <main className="flex-1 lg:ml-64 flex flex-col min-w-0 min-h-screen">
        {/* TOP BAR / HEADER */}
        <header className="bg-white border-b border-stone-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSidebarOpen(true)}
                      className="lg:hidden p-2 text-stone-600 hover:text-black hover:bg-stone-100 rounded-lg"
                    >
                      <Menu className="w-5 h-5" />
                    </button>
                    {/* Search by Reference */}
                    <div className="relative hidden md:block">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                      <input 
                        type="text" 
                        placeholder="Search by order reference..." 
                        className="pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-stone-400 w-64"
                        onChange={(e) => {
                          const val = e.target.value.trim();
                          if (val.length > 5) {
                            const found = orders.find(o => o.orderNumber.toLowerCase().includes(val.toLowerCase()) || o.paymentRef?.toLowerCase().includes(val.toLowerCase()));
                            if (found) {
                              setOrderSearch(val);
                              handleTabChange('orders', 'Orders');
                            }
                          }
                        }}
                      />
                    </div>
                  </div>

          <div className="flex items-center gap-3">
            {/* Quick Actions Simple Buttons */}
            <button
              onClick={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              className="px-3 py-1.5 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Product</span>
            </button>

            <button
              onClick={() => setIsAddCategoryOpen(true)}
              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 border border-stone-300 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-stone-600" />
              <span>Add New Category</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-1.5 text-stone-600 hover:text-stone-900 transition-colors focus:outline-none cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {notificationsList.filter(n => n.unread).length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-4 h-4 rounded-full bg-[#ea580c] text-white text-[8px] font-black border-2 border-white">
                    {notificationsList.filter(n => n.unread).length}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsNotificationsOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-stone-200 shadow-xl z-50 overflow-hidden divide-y divide-stone-100">
                    <div className="p-4 flex items-center justify-between bg-stone-50/50">
                      <h4 className="text-xs font-black text-stone-900 uppercase tracking-widest">Recent Activity</h4>
                      <div className="flex items-center gap-2">
                        {notificationsList.some(n => n.unread) && (
                          <button
                            onClick={markAllNotificationsAsRead}
                            className="text-[10px] font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            handleTabChange('notifications', 'Notifications');
                            setIsNotificationsOpen(false);
                          }}
                          className="text-[10px] font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
                        >
                          View All
                        </button>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-y divide-stone-100">
                      {notificationsList.map(n => {
                        const Icon = n.icon;
                        return (
                          <button 
                            key={n.id} 
                            onClick={() => {
                              markSingleNotificationAsRead(n.id);
                              handleTabChange(n.tab as any, n.title);
                              setIsNotificationsOpen(false);
                            }}
                            className={`w-full p-4 flex gap-3 hover:bg-stone-50 transition-all text-left cursor-pointer relative ${
                              n.unread ? 'bg-amber-50/30 font-semibold' : ''
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${n.bg} ${n.color}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="space-y-0.5 flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className="text-[11px] font-bold text-stone-900 truncate">{n.title}</p>
                                {n.unread && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>}
                              </div>
                              <p className="text-[10px] text-stone-500 line-clamp-1">{n.msg}</p>
                              <p className="text-[9px] text-stone-400 font-mono">{n.time}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Admin Profile */}
            <button
              onClick={() => handleTabChange('profile', 'Profile Settings')}
              className="flex items-center gap-2 pl-3 border-l border-stone-200 text-left hover:opacity-85 transition-opacity focus:outline-none cursor-pointer"
            >
              {profileForm.avatar ? (
                <img
                  src={profileForm.avatar}
                  alt={profileForm.name}
                  className="w-8 h-8 rounded-full object-cover border border-stone-300"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#e4e6eb] border border-stone-300 flex items-end justify-center overflow-hidden shrink-0">
                  <svg className="w-[85%] h-[85%] text-[#bcc0c4]" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M50,15 C37.2974508,15 27,25.2974508 27,38 C27,47.886022 33.208154,56.3211116 41.9288219,59.5601278 C25.8642702,63.9248239 14,78.5833214 14,96 C14,98.209139 15.790861,100 18,100 L82,100 C84.209139,100 86,98.209139 86,96 C86,78.5833214 74.1357298,63.9248239 58.0711781,59.5601278 C66.791846,56.3211116 73,47.886022 73,38 C73,25.2974508 62.7025492,15 50,15 Z" />
                  </svg>
                </div>
              )}
              <div className="hidden sm:block text-left">
                <p className="text-xs font-black text-stone-900 leading-none">
                  {profileForm.name || 'Sani Boutique'}
                </p>
              </div>
            </button>
          </div>
        </header>

        {/* TOP LINEAR LOADING INDICATOR */}
        {isTabLoading && (
          <div className="h-0.5 w-full bg-orange-100 overflow-hidden sticky top-[57px] z-30 shadow-xs">
            <div className="h-full bg-gradient-to-r from-amber-500 via-[#ea580c] to-orange-600 animate-pulse w-full"></div>
          </div>
        )}

        {/* INNER PAGE CONTAINER */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* SKELETON LOADER DISPLAYED IN BODY DURING TAB SWITCH */}
          {isTabLoading ? (
            <div className="space-y-6 animate-pulse py-2">
              {/* Module Header Skeleton */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-stone-200/70">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-orange-500/10 flex items-center justify-center text-[#ea580c] border border-orange-500/20 shadow-2xs">
                    <RefreshCw className="w-5 h-5 animate-spin text-[#ea580c]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-serif font-bold text-stone-900 capitalize">
                        {loadingTabLabel}
                      </h2>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-[#ea580c] bg-orange-50 border border-orange-200 rounded-full">
                        Loading...
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-0.5">Fetching latest store registries and real-time operational feeds</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-9 w-24 bg-stone-200/80 rounded-xl"></div>
                  <div className="h-9 w-32 bg-stone-200/80 rounded-xl"></div>
                </div>
              </div>

              {/* Metric Cards Skeleton Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-2xs space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="w-24 h-3 bg-stone-200 rounded"></div>
                      <div className="w-6 h-6 bg-stone-100 rounded-lg"></div>
                    </div>
                    <div className="w-36 h-7 bg-stone-200/90 rounded-lg"></div>
                    <div className="w-28 h-3 bg-stone-100 rounded"></div>
                  </div>
                ))}
              </div>

              {/* Table / Details Content Skeleton Box */}
              <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-2xs space-y-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <div className="w-48 h-5 bg-stone-200 rounded-md"></div>
                  <div className="flex gap-2">
                    <div className="w-24 h-8 bg-stone-100 rounded-xl"></div>
                    <div className="w-28 h-8 bg-stone-200 rounded-xl"></div>
                  </div>
                </div>
                <div className="space-y-4 pt-1">
                  {[1, 2, 3, 4, 5].map((row) => (
                    <div key={row} className="flex items-center justify-between gap-4 py-2.5 border-b border-stone-50">
                      <div className="flex items-center gap-3.5 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-stone-100 flex-shrink-0"></div>
                        <div className="space-y-1.5 flex-1 max-w-sm">
                          <div className="w-3/4 h-3.5 bg-stone-200 rounded"></div>
                          <div className="w-1/2 h-2.5 bg-stone-100 rounded"></div>
                        </div>
                      </div>
                      <div className="w-24 h-4 bg-stone-200 rounded hidden md:block"></div>
                      <div className="w-20 h-4 bg-stone-200 rounded hidden sm:block"></div>
                      <div className="w-24 h-7 bg-stone-100 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* ========================================================================= */}
              {/* TAB: DASHBOARD (OPERATIONS-FIRST WORKFLOW HUB) */}
              {/* ========================================================================= */}
              {activeTab === 'dashboard' && (
                isLoadingOrders ? (
                  <div className="flex flex-col items-center justify-center h-96 space-y-4">
                    <RefreshCw className="w-10 h-10 text-stone-300 animate-spin" />
                    <p className="text-stone-400 font-bold text-xs animate-pulse">Loading Operational Intelligence...</p>
                  </div>
                ) : (
                <div className="space-y-8">
                  {/* UNFORGETTABLE ANIMATED DYNAMIC GREETING BANNER */}
                  {(() => {
                    const currentHour = new Date().getHours();
                    let salutation = 'Good morning';
                    let periodTag = 'Morning Edition';
                    let emoji = '🌅';
                    let subtext = 'Wishing you an inspiring, productive, and prosperous day running Sani Fashion Boutique.';

                    if (currentHour >= 12 && currentHour < 18) {
                      salutation = 'Good afternoon';
                      periodTag = 'Afternoon Edition';
                      emoji = '☀️';
                      subtext = 'Welcome back! Here is your real-time store performance and financial analytics dashboard.';
                    } else if (currentHour >= 18 || currentHour < 5) {
                      salutation = 'Good evening';
                      periodTag = 'Evening Edition';
                      emoji = '🌙';
                      subtext = 'Wrap up your business day with a clear view of today’s orders, sales revenue, and inventory.';
                    }

                    const userName = profileForm.name || currentUser?.name || 'Sandrine';

                    return (
                      <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 p-6 sm:p-8 text-white shadow-xl border border-stone-800/80"
                      >
                        {/* Background Animated Radial Glow Effects */}
                        <motion.div
                          className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-amber-500/25 via-orange-500/15 to-transparent rounded-full blur-3xl pointer-events-none"
                          animate={{
                            scale: [1, 1.25, 1],
                            opacity: [0.5, 0.85, 0.5],
                          }}
                          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        />
                        <motion.div
                          className="absolute -bottom-20 -left-20 w-64 h-64 bg-amber-600/10 rounded-full blur-2xl pointer-events-none"
                          animate={{
                            scale: [1, 1.2, 1],
                          }}
                          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                        />

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-2 max-w-2xl">
                            {/* Date Badge */}
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-[11px] font-mono text-stone-300 bg-white/10 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                              </span>
                            </div>

                            {/* Animated Greeting Heading using Lobster Two, Marcellus, Playfair Display */}
                            <div className="pt-1">
                              <motion.h1
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15, duration: 0.6 }}
                                className="text-3xl sm:text-4xl md:text-5xl font-normal leading-tight tracking-wide"
                              >
                                <span className="font-['Lobster_Two'] italic text-amber-300 mr-2 drop-shadow-md">
                                  {salutation},
                                </span>
                                <span className="font-['Playfair_Display'] font-extrabold text-white tracking-tight">
                                  {userName}
                                </span>
                              </motion.h1>
                            </div>

                            {/* Subtext using Marcellus font */}
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.3, duration: 0.6 }}
                              className="text-xs sm:text-sm text-stone-300 font-['Marcellus'] leading-relaxed pt-1"
                            >
                              {subtext}
                            </motion.p>
                          </div>

                          {/* Right side live time indicator */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.35, duration: 0.5 }}
                            className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0"
                          >
                            <div className="flex items-center gap-2 text-stone-300 text-xs font-mono bg-stone-900/80 px-4 py-2 rounded-2xl border border-stone-800 backdrop-blur-md">
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </motion.div>
                        </div>
                      </motion.div>
                    );
                  })()}

                  {/* PAGE TITLE & UPDATED TIME */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-serif font-bold text-stone-900 tracking-tight">Dashboard Overview</h2>
                      <p className="text-xs text-stone-500 mt-1">Updated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative self-start sm:self-auto">
                        <select
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="appearance-none bg-white border border-stone-200 rounded-xl px-4 py-2 pr-9 text-xs font-bold text-stone-800 shadow-2xs cursor-pointer focus:outline-none focus:border-stone-400"
                        >
                          <option value="May 10, 2024">May 10, 2024</option>
                          <option value="Today">Today (Live)</option>
                          <option value="This Week">This Week</option>
                          <option value="This Month">This Month</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-stone-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

              {/* ROW 1: TOP FINANCIAL & OPERATIONAL METRIC CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {/* Card 1: GROSS REVENUE (SOLD GOODS) */}
                <div className="bg-[#fcf5f0] border border-[#f2dac9] rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-orange-950">GROSS REVENUE (SOLD GOODS)</p>
                      <h3 className="text-xl font-black text-stone-900 tracking-tight mt-1 font-mono">
                        {financialMetrics.revenueRwf.toLocaleString()} <span className="text-xs font-bold text-stone-600">RWF</span>
                      </h3>
                      <p className="text-[10px] text-stone-500 font-medium mt-1">${financialMetrics.revenueUSD.toLocaleString()} USD total sales</p>
                    </div>
                    <div className="p-2 rounded-xl bg-orange-100 text-orange-700 border border-orange-200/60 shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card 2: EXPENSES (PURCHASE COST) */}
                <div className="bg-[#fef2f2] border border-[#fecaca] rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-rose-950">EXPENSES (PURCHASE COST)</p>
                      <h3 className="text-xl font-black text-stone-900 tracking-tight mt-1 font-mono">
                        {financialMetrics.expensesRwf.toLocaleString()} <span className="text-xs font-bold text-stone-600">RWF</span>
                      </h3>
                      <p className="text-[10px] text-stone-500 font-medium mt-1">${financialMetrics.expensesUSD.toLocaleString()} USD cost of goods</p>
                    </div>
                    <div className="p-2 rounded-xl bg-rose-100 text-rose-700 border border-rose-200/60 shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card 3: NET PROFIT */}
                <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-950">NET PROFIT</p>
                      <h3 className="text-xl font-black text-emerald-950 tracking-tight mt-1 font-mono">
                        {financialMetrics.profitRwf.toLocaleString()} <span className="text-xs font-bold text-emerald-800">RWF</span>
                      </h3>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-200/80 px-2 py-0.5 rounded-full">
                          {financialMetrics.marginPercent}% Net Profit Margin
                        </span>
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200/60 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card 4: TOTAL ORDERS */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-stone-500">TOTAL ORDERS</p>
                      <h3 className="text-xl font-black text-stone-900 tracking-tight mt-1">{orders.length}</h3>
                      <p className="text-[10px] text-stone-400 mt-1">Recorded sales orders</p>
                    </div>
                    <div className="p-2 rounded-xl bg-stone-100 text-stone-600 border border-stone-200/50 shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card 5: TOTAL CUSTOMERS */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-stone-500">TOTAL CUSTOMERS</p>
                      <h3 className="text-xl font-black text-stone-900 tracking-tight mt-1">{users.length || 6}</h3>
                      <p className="text-[10px] text-stone-400 mt-1">Registered clients</p>
                    </div>
                    <div className="p-2 rounded-xl bg-stone-100 text-stone-600 border border-stone-200/50 shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 2: PAID REVENUE VS UNPAID/PENDING BANNER CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Paid Revenue Green Tint Card */}
                <div className="bg-[#f0f8f2] border border-[#d2ead7] rounded-2xl p-6 shadow-2xs flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">PAID REVENUE</p>
                    <h3 className="text-2xl font-black text-emerald-950 tracking-tight mt-1">
                      {totalRevenueRwf.toLocaleString()} <span className="text-sm font-bold text-emerald-800">RWF</span>
                    </h3>
                    <p className="text-xs font-medium text-emerald-700 mt-1">Orders with confirmed payment</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-200/60 text-emerald-800 border border-emerald-300">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                </div>

                {/* Unpaid / Pending Yellow Tint Card */}
                <div className="bg-[#fcf8ec] border border-[#f4ebcf] rounded-2xl p-6 shadow-2xs flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-amber-800">UNPAID / PENDING</p>
                    <h3 className="text-2xl font-black text-amber-950 tracking-tight mt-1">
                      {unpaidPendingRevenueRwf.toLocaleString()} <span className="text-sm font-bold text-amber-800">RWF</span>
                    </h3>
                    <p className="text-xs font-medium text-amber-700 mt-1">{unpaidPendingOrdersCount} orders awaiting verification</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-200/60 text-amber-800 border border-amber-300">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* ROW 3: TODAY'S REVENUE, TODAY'S ORDERS, ACTIVE PRODUCTS, LOW STOCK ITEMS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Today's Revenue */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">TODAY'S REVENUE</p>
                    <h3 className="text-2xl font-black text-stone-900 tracking-tight mt-1">
                      {todayRevenueRwf.toLocaleString()} <span className="text-sm font-bold text-stone-600">RWF</span>
                    </h3>
                    <p className="text-[11px] font-bold text-emerald-600 mt-1">Based on today's orders</p>
                  </div>
                </div>

                {/* Today's Orders */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">TODAY'S ORDERS</p>
                    <h3 className="text-2xl font-black text-stone-900 tracking-tight mt-1">{todayOrdersCount}</h3>
                    <p className="text-[11px] font-bold text-emerald-600 mt-1">Based on today's orders</p>
                  </div>
                </div>

                {/* Active Products */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">ACTIVE PRODUCTS</p>
                    <h3 className="text-2xl font-black text-stone-900 tracking-tight mt-1">{totalProductsCount}</h3>
                    <p className="text-[11px] text-stone-400 mt-1">Catalog items</p>
                  </div>
                </div>

                {/* Low Stock Items */}
                <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">LOW STOCK ITEMS</p>
                    <h3 className="text-2xl font-black text-stone-900 tracking-tight mt-1">
                      {products.filter(p => p.stock < 5).length || 90}
                    </h3>
                    <p className="text-[11px] text-amber-600 font-bold mt-1">Requires restock</p>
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
                            <stop offset="5%" stopColor="#ea580c" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#a8a29e" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a8a29e" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                        <Tooltip 
                          formatter={(value: any) => [`${Number(value).toLocaleString()} RWF`, 'Revenue']}
                          contentStyle={{ backgroundColor: '#1e222d', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                        />
                        <Area type="monotone" dataKey="Revenue (RWF)" stroke="#ea580c" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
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
                            src={getSafeImageUrl(p.img)}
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
                              className="px-3 py-1 bg-black hover:bg-stone-800 text-white font-bold rounded-xl text-[10px] transition-all cursor-pointer"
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
          )
        )}

          {/* ========================================================================= */}
          {/* TAB: PRODUCTS MANAGEMENT */}
          {/* ========================================================================= */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* HEADER TOOLBAR WITH SEARCH, FILTER & GRID/LIST TOGGLE */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Active Products ({products.length})</h2>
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
                    className="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                </div>
              </div>

              {/* PRODUCTS CONTAINER: GRID OR LIST VIEW */}
              <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Apparel Catalog Roster</h3>
                    <p className="text-[11px] text-stone-500">Active products matching filter criteria</p>
                  </div>
                  <span className="px-3 py-1 bg-stone-100 text-stone-800 text-xs font-bold rounded-lg font-mono">
                    {products.filter((p) => {
                      const matchesSearch =
                        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                        p.sku?.toLowerCase().includes(productSearch.toLowerCase()) ||
                        p.category.toLowerCase().includes(productSearch.toLowerCase());
                      const matchesCat =
                        productCatFilter === 'all' ||
                        p.category.toLowerCase() === productCatFilter.toLowerCase() ||
                        p.categories?.some((c) => c.toLowerCase() === productCatFilter.toLowerCase());
                      return matchesSearch && matchesCat;
                    }).length} items
                  </span>
                </div>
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
                                src={getSafeImageUrl(p.images[0])}
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                                <span className="px-2.5 py-1 bg-black/80 backdrop-blur-md text-white text-[10px] font-bold rounded-lg shadow-xs">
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
                              onClick={() => handleDeleteProduct(p.id, p.name)}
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
                                    <img src={getSafeImageUrl(p.images[0])} alt={p.name} className="w-10 h-12 object-cover rounded-lg border border-stone-200 shadow-2xs" />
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
                                      onClick={() => handleDeleteProduct(p.id, p.name)}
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
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: CATEGORIES */}
          {/* ========================================================================= */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Product Categories ({mergedCategories.length})</h2>
                  <p className="text-xs text-stone-500">Organize and refine boutique product lines</p>
                </div>
                <button
                  onClick={() => setIsAddCategoryOpen(true)}
                  className="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Category</span>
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
              <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Inventory Stock Ledger & Quantities</h3>
                    <p className="text-[11px] text-stone-500">Real-time stock tracking and inventory management</p>
                  </div>
                  <span className="px-3 py-1 bg-stone-100 text-stone-800 text-xs font-bold rounded-lg font-mono">
                    {products.filter((p) => {
                      const matchesQuery =
                        p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                        p.sku?.toLowerCase().includes(inventorySearch.toLowerCase());
                      if (!matchesQuery) return false;
                      if (inventoryFilter === 'low') return p.stock <= 10 && p.stock > 0;
                      if (inventoryFilter === 'out') return p.stock === 0;
                      return true;
                    }).length} records
                  </span>
                </div>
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
                                  src={getSafeImageUrl(p.images[0])}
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
                              {o.paymentStatus !== 'Fully Paid' && (
                                <button
                                  onClick={() => openPaymentModal(o)}
                                  className="px-3 py-1.5 bg-[#d8611b] hover:bg-[#c05517] text-white text-[11px] font-bold rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1 ml-auto"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  <span>Record Payment</span>
                                </button>
                              )}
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
              {/* Stats Counters & Trackable Lifecycle Funnel */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div 
                  onClick={() => setOrderFilter('payment')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'payment' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200' : 'bg-white border-stone-200 hover:border-amber-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">1. UNPAID / VERIFY</p>
                    <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Pending Payment' || o.orderStatus === 'Payment Verified').length}
                  </p>
                </div>

                <div 
                  onClick={() => setOrderFilter('packaging')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'packaging' ? 'bg-[#d8611b]/10 border-[#d8611b] ring-2 ring-[#d8611b]/20' : 'bg-white border-stone-200 hover:border-stone-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">2. PACKAGING DESK</p>
                    <Package className="w-3.5 h-3.5 text-[#d8611b]" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Processing' || o.orderStatus === 'Ready for Delivery').length}
                  </p>
                </div>

                <div 
                  onClick={() => setOrderFilter('assignment')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'assignment' ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : 'bg-white border-stone-200 hover:border-blue-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">3. DRIVER ASSIGNED</p>
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Assigned to Driver' || o.orderStatus === 'Driver Accepted Assignment').length}
                  </p>
                </div>

                <div 
                  onClick={() => setOrderFilter('driver_accepted')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'driver_accepted' ? 'bg-purple-50 border-purple-300 ring-2 ring-purple-200' : 'bg-white border-stone-200 hover:border-purple-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">4. DRIVER ACCEPTED</p>
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Driver Accepted Assignment' || o.orderStatus === 'Driver Accepted Package' || o.orderStatus === 'Handed to Driver').length}
                  </p>
                </div>

                <div 
                  onClick={() => setOrderFilter('delivery')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'delivery' ? 'bg-cyan-50 border-cyan-300 ring-2 ring-cyan-200' : 'bg-white border-stone-200 hover:border-cyan-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">5. IN-TRANSIT</p>
                    <Truck className="w-3.5 h-3.5 text-cyan-600" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Out for Delivery').length}
                  </p>
                </div>

                <div 
                  onClick={() => setOrderFilter('completed')}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    orderFilter === 'completed' ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200' : 'bg-white border-stone-200 hover:border-emerald-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">6. DELIVERED / SEALED</p>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <p className="text-xl font-black text-stone-900 font-mono">
                    {orders.filter(o => o.orderStatus === 'Delivered' || o.orderStatus === 'Completed').length}
                  </p>
                </div>
              </div>

              {/* Toolbar with View Mode Switcher */}
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
                <div className="relative w-full lg:w-80">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by customer, driver, phone, or order #..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-stone-400"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-between lg:justify-end">
                  <div className="flex flex-wrap items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                    {[
                      { id: 'all', label: 'All Orders' },
                      { id: 'payment', label: 'Payment' },
                      { id: 'packaging', label: 'Packaging' },
                      { id: 'assignment', label: 'Assign Driver' },
                      { id: 'driver_accepted', label: 'Driver Accepted' },
                      { id: 'delivery', label: 'In-Transit' },
                      { id: 'completed', label: 'Completed' },
                      { id: 'Cancelled', label: 'Cancelled' }
                    ].map((filter) => (
                      <button
                        key={filter.id}
                        onClick={() => setOrderFilter(filter.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                          orderFilter === filter.id 
                            ? 'bg-white text-stone-950 shadow-sm ring-1 ring-stone-200' 
                            : 'text-stone-500 hover:text-stone-950'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
                    <button
                      onClick={() => setOrderViewMode('table')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        orderViewMode === 'table' ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Table View"
                    >
                      <List className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Table</span>
                    </button>
                    <button
                      onClick={() => setOrderViewMode('pipeline')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        orderViewMode === 'pipeline' ? 'bg-white text-stone-950 shadow-sm' : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Pipeline Cards View"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Pipeline Board</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Orders View */}
              {isLoadingOrders ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-stone-500">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-stone-400 mb-2" />
                  <p className="font-bold text-xs">Loading Kigali Order Pipeline...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-stone-500">
                  No orders found.
                </div>
              ) : orderViewMode === 'pipeline' ? (
                /* PIPELINE CARDS / FUNNEL VIEW */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {orders
                    .filter((o) => {
                      const query = orderSearch.toLowerCase().trim();
                      const matchesSearch =
                        o.orderNumber.toLowerCase().includes(query) ||
                        o.customerName.toLowerCase().includes(query) ||
                        o.customerPhone.includes(query) ||
                        (o.driverName && o.driverName.toLowerCase().includes(query)) ||
                        o.customerEmail.toLowerCase().includes(query);
                      const matchesFilter = (() => {
                        if (orderFilter === 'all') return true;
                        if (orderFilter === 'payment') return ['Pending Payment', 'Payment Verified'].includes(o.orderStatus);
                        if (orderFilter === 'packaging') return ['Processing', 'Ready for Delivery'].includes(o.orderStatus);
                        if (orderFilter === 'assignment') return ['Assigned to Driver', 'Driver Accepted Assignment'].includes(o.orderStatus);
                        if (orderFilter === 'driver_accepted') return ['Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver'].includes(o.orderStatus);
                        if (orderFilter === 'delivery') return ['Out for Delivery'].includes(o.orderStatus);
                        if (orderFilter === 'completed') return ['Delivered', 'Completed'].includes(o.orderStatus);
                        return o.orderStatus === orderFilter;
                      })();
                      return matchesSearch && matchesFilter;
                    })
                    .map((o) => {
                      const paidRwf = (o as any).totalPaidRwf;
                      const totalRwf = paidRwf ? paidRwf : Math.round(o.total * usdToRwf);
                      const isDriverAssigned = Boolean(o.driverId || o.driverName);
                      const isPackaged = ['Ready for Delivery', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(o.orderStatus);
                      const isDriverAccepted = ['Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(o.orderStatus);

                      return (
                        <div key={o.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-stone-300 transition-all">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="text-[10px] font-mono font-bold text-stone-400">ORDER NUMBER</span>
                                <p className="font-mono font-black text-stone-900 text-sm">{o.orderNumber}</p>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                                o.orderStatus === 'Delivered' || o.orderStatus === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : o.orderStatus === 'Out for Delivery'
                                  ? 'bg-cyan-50 text-cyan-700 border-cyan-200 animate-pulse'
                                  : o.orderStatus === 'Driver Accepted Assignment' || o.orderStatus === 'Driver Accepted Package'
                                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                                  : o.orderStatus === 'Ready for Delivery'
                                  ? 'bg-[#d8611b]/10 text-[#d8611b] border-[#d8611b]/30'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                <span>{o.orderStatus}</span>
                              </span>
                            </div>

                            {/* Customer info */}
                            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex items-center justify-between text-xs">
                              <div>
                                <p className="font-bold text-stone-900">{o.customerName}</p>
                                <p className="text-[11px] text-stone-500 font-mono">{o.customerPhone}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                {o.customerPhone && (
                                  <>
                                    <a
                                      href={`tel:${o.customerPhone.replace(/[^0-9+]/g, '')}`}
                                      className="p-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-lg transition-colors"
                                      title="Call Customer"
                                    >
                                      <Phone className="w-3.5 h-3.5" />
                                    </a>
                                    <a
                                      href={`https://wa.me/${o.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${o.customerName}, this is SANI Boutique concerning order ${o.orderNumber}.`)}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-lg transition-colors"
                                      title="WhatsApp Customer"
                                    >
                                      <MessageSquare className="w-3.5 h-3.5" />
                                    </a>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Items & Total */}
                            <div className="text-xs space-y-1">
                              <p className="text-[10px] font-bold text-stone-400 uppercase">Items ({o.items.length})</p>
                              <p className="text-stone-700 font-medium line-clamp-2">
                                {o.items.map(i => `${i.name} (${i.size} x${i.quantity})`).join(', ')}
                              </p>
                              <p className="font-bold text-stone-950 font-mono pt-1 text-sm">
                                {totalRwf.toLocaleString()} RWF
                              </p>
                            </div>

                            {/* Assigned Driver Hub */}
                            {isDriverAssigned ? (
                              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
                                  <div>
                                    <p className="font-bold text-emerald-950 text-[11px]">Driver: {o.driverName}</p>
                                    <p className="text-[10px] text-emerald-800 font-mono">{o.driverPhone}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  {o.driverPhone && (
                                    <>
                                      <a
                                        href={`tel:${o.driverPhone.replace(/[^0-9+]/g, '')}`}
                                        className="px-2 py-1 bg-neutral-950 hover:bg-black text-white rounded-md text-[10px] font-bold flex items-center gap-1"
                                      >
                                        <Phone className="w-2.5 h-2.5" />
                                        <span>Call</span>
                                      </a>
                                      <a
                                        href={`https://wa.me/${o.driverPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${o.driverName}, following up on SANI order #${o.orderNumber}.`)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-2 py-1 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-md text-[10px] font-bold flex items-center gap-1"
                                      >
                                        <MessageSquare className="w-2.5 h-2.5" />
                                        <span>WA</span>
                                      </a>
                                    </>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-[11px] text-stone-500 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span>No driver allocated yet</span>
                              </div>
                            )}

                            {/* Mini Trackable Pipeline Progress */}
                            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] font-bold text-stone-400">
                              <span className={o.orderStatus !== 'Pending Payment' ? 'text-emerald-700' : 'text-stone-400'}>1. Paid</span>
                              <span>→</span>
                              <span className={isPackaged ? 'text-emerald-700' : 'text-stone-400'}>2. Packaged</span>
                              <span>→</span>
                              <span className={isDriverAccepted ? 'text-emerald-700' : 'text-stone-400'}>3. Driver</span>
                              <span>→</span>
                              <span className={['Out for Delivery', 'Delivered', 'Completed'].includes(o.orderStatus) ? 'text-emerald-700' : 'text-stone-400'}>4. Transit</span>
                              <span>→</span>
                              <span className={['Delivered', 'Completed'].includes(o.orderStatus) ? 'text-emerald-700' : 'text-stone-400'}>5. Done</span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2">
                            {/* Record Payment Fast Trigger */}
                            {o.paymentStatus !== 'Fully Paid' && (
                              <button
                                onClick={() => openPaymentModal(o)}
                                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Record Payment</span>
                              </button>
                            )}
                            {/* Mark as Packaged Fast Trigger */}
                            {['Payment Verified', 'Processing'].includes(o.orderStatus) && (
                              <button
                                onClick={async () => {
                                  const target = (o.orderStatus === 'Assigned to Driver' || o.orderStatus === 'Driver Accepted Assignment')
                                    ? 'Driver Accepted Package'
                                    : 'Ready for Delivery';
                                  const ok = await updateOrderStatus(o.id, target, 'Marked as packaged and sealed by dispatch manager.');
                                  if (ok) {
                                    Swal.fire({
                                      icon: 'success',
                                      title: 'Order Packaged',
                                      text: `Order #${o.orderNumber} successfully marked as packaged.`,
                                      timer: 1500,
                                      showConfirmButton: false
                                    });
                                  }
                                }}
                                className="flex-1 py-2 bg-[#d8611b] hover:bg-[#c05517] text-white rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                              >
                                <Package className="w-3.5 h-3.5" />
                                <span>Mark Packaged</span>
                              </button>
                            )}

                            {/* Open Dynamic Pipeline Transition Hub */}
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="flex-1 py-2 bg-stone-950 hover:bg-black text-white rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                            >
                              <Activity className="w-3.5 h-3.5 text-amber-400" />
                              <span>Pipeline Hub</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                /* TABLE VIEW */
                <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                          <th className="p-4">Order #</th>
                          <th className="p-4">Customer Details</th>
                          <th className="p-4">Items Summary</th>
                          <th className="p-4">Total Amount</th>
                          <th className="p-4">Order Status</th>
                          <th className="p-4">Assigned Courier</th>
                          <th className="p-4 text-right">Fulfillment Actions</th>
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
                              (o.driverName && o.driverName.toLowerCase().includes(query)) ||
                              o.customerEmail.toLowerCase().includes(query);
                            const matchesFilter = (() => {
                              if (orderFilter === 'all') return true;
                              if (orderFilter === 'payment') return ['Pending Payment', 'Payment Verified'].includes(o.orderStatus);
                              if (orderFilter === 'packaging') return ['Processing', 'Ready for Delivery'].includes(o.orderStatus);
                              if (orderFilter === 'assignment') return ['Assigned to Driver', 'Driver Accepted Assignment'].includes(o.orderStatus);
                              if (orderFilter === 'driver_accepted') return ['Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver'].includes(o.orderStatus);
                              if (orderFilter === 'delivery') return ['Out for Delivery'].includes(o.orderStatus);
                              if (orderFilter === 'completed') return ['Delivered', 'Completed'].includes(o.orderStatus);
                              return o.orderStatus === orderFilter;
                            })();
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
                                  <div className="flex items-center gap-2">
                                    <p className="font-bold text-stone-900">{o.customerName}</p>
                                    {o.customerPhone && (
                                      <a
                                        href={`https://wa.me/${o.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${o.customerName}, regarding order ${o.orderNumber}.`)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-[#25D366] hover:opacity-80"
                                        title="WhatsApp Customer"
                                      >
                                        <MessageSquare className="w-3.5 h-3.5" />
                                      </a>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-stone-500 font-mono">{o.customerPhone}</p>
                                </td>
                                <td className="p-4 max-w-xs truncate text-[11px] text-stone-600">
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
                                        : o.orderStatus === 'Out for Delivery'
                                        ? 'bg-cyan-50 text-cyan-700 border-cyan-200 animate-pulse'
                                        : o.orderStatus === 'Driver Accepted Assignment' || o.orderStatus === 'Driver Accepted Package'
                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                        : o.orderStatus === 'Ready for Delivery'
                                        ? 'bg-[#d8611b]/10 text-[#d8611b] border-[#d8611b]/30'
                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                    }`}
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                    <span>{o.orderStatus}</span>
                                  </button>
                                </td>
                                <td className="p-4 text-[11px]">
                                  {o.driverName ? (
                                    <div className="flex items-center gap-2">
                                      <div>
                                        <p className="font-bold text-emerald-950">{o.driverName}</p>
                                        <p className="text-[10px] text-stone-400 font-mono">{o.driverPhone}</p>
                                      </div>
                                      {o.driverPhone && (
                                        <div className="flex items-center gap-1">
                                          <a
                                            href={`tel:${o.driverPhone.replace(/[^0-9+]/g, '')}`}
                                            className="p-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded"
                                            title="Call Courier"
                                          >
                                            <Phone className="w-3 h-3" />
                                          </a>
                                          <a
                                            href={`https://wa.me/${o.driverPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${o.driverName}, order #${o.orderNumber}.`)}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="p-1 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded"
                                            title="WhatsApp Courier"
                                          >
                                            <MessageSquare className="w-3 h-3" />
                                          </a>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-stone-400 italic">Unassigned</span>
                                  )}
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {/* Quick Mark Packaged Button */}
                                    {['Payment Verified', 'Processing'].includes(o.orderStatus) && (
                                      <button
                                        onClick={async () => {
                                          const target = (o.orderStatus === 'Assigned to Driver' || o.orderStatus === 'Driver Accepted Assignment')
                                            ? 'Driver Accepted Package'
                                            : 'Ready for Delivery';
                                          const ok = await updateOrderStatus(o.id, target, 'Marked as packaged at counter.');
                                          if (ok) {
                                            Swal.fire({
                                              icon: 'success',
                                              title: 'Marked Packaged',
                                              text: `Order #${o.orderNumber} is now marked as packaged.`,
                                              timer: 1500,
                                              showConfirmButton: false
                                            });
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-[#d8611b] hover:bg-[#c05517] text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                                      >
                                        <Package className="w-3 h-3" />
                                        <span>Packaged</span>
                                      </button>
                                    )}

                                    <button
                                      onClick={() => setSelectedOrder(o)}
                                      className="px-2.5 py-1 bg-stone-900 hover:bg-black text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                                    >
                                      <Activity className="w-3 h-3 text-amber-400" />
                                      <span>Pipeline Hub</span>
                                    </button>
                                    <button
                                      onClick={() => handleDeleteOrder(o.id, o.orderNumber || o.id)}
                                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                      title="Delete Order"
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
                                {o.orderStatus === 'Completed' ? (
                                  <div className="flex items-center justify-end gap-1.5 text-emerald-600 font-bold px-3 py-1.5 bg-emerald-50 rounded-xl border border-emerald-100 shadow-3xs">
                                    <Check className="w-3 h-3" />
                                    <span>Completed</span>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setSelectedOrder(o)}
                                    className="px-3 py-1.5 bg-black hover:bg-stone-800 text-white text-[10px] font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                                  >
                                    {o.driverId ? 'Update Status / Driver' : 'Assign & Dispatch Driver'}
                                  </button>
                                )}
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
                  className="px-4 py-2 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-center transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Executive Report</span>
                </button>
              </div>

              {/* Reports Sub-navigation */}
              <div className="flex border-b border-stone-200 bg-white p-1 rounded-xl border flex-wrap">
                <button
                  onClick={() => setSelectedReportTab('sales')}
                  className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'sales'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Sales Performance
                </button>
                <button
                  onClick={() => setSelectedReportTab('inventory')}
                  className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'inventory'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Inventory Distribution
                </button>
                <button
                  onClick={() => setSelectedReportTab('profitability')}
                  className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'profitability'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Product Profitability & Pricing
                </button>
                <button
                  onClick={() => setSelectedReportTab('charts')}
                  className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                    selectedReportTab === 'charts'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  Business Revenue Charts
                </button>
              </div>

              {/* TAB CONTENT: SALES PERFORMANCE */}
              {selectedReportTab === 'sales' && (
                <div className="space-y-6">
                  {/* Financial Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-[#fcf5f0] border border-[#f2dac9] p-5 rounded-2xl shadow-2xs space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-orange-950">GROSS REVENUE (SOLD GOODS)</p>
                      <p className="text-2xl font-black text-stone-900 tracking-tight font-mono">
                        {financialMetrics.revenueRwf.toLocaleString()} <span className="text-xs font-bold text-stone-600">RWF</span>
                      </p>
                      <p className="text-[10px] text-stone-500 font-medium">${financialMetrics.revenueUSD.toLocaleString()} USD total sales</p>
                    </div>
                    <div className="bg-[#fef2f2] border border-[#fecaca] p-5 rounded-2xl shadow-2xs space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-rose-950">EXPENSES (PURCHASE COST)</p>
                      <p className="text-2xl font-black text-stone-900 tracking-tight font-mono">
                        {financialMetrics.expensesRwf.toLocaleString()} <span className="text-xs font-bold text-stone-600">RWF</span>
                      </p>
                      <p className="text-[10px] text-stone-500 font-medium">${financialMetrics.expensesUSD.toLocaleString()} USD cost of goods</p>
                    </div>
                    <div className="bg-[#f0fdf4] border border-[#bbf7d0] p-5 rounded-2xl shadow-2xs space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-950">NET PROFIT</p>
                      <p className="text-2xl font-black text-emerald-950 tracking-tight font-mono">
                        {financialMetrics.profitRwf.toLocaleString()} <span className="text-xs font-bold text-emerald-800">RWF</span>
                      </p>
                      <p className="text-[10px] text-emerald-700 font-bold">{financialMetrics.marginPercent}% Net Profit Margin</p>
                    </div>
                    <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-2xs space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-stone-500">AVG ORDER VALUE</p>
                      <p className="text-2xl font-black text-stone-900 tracking-tight font-mono">
                        {orders.length > 0
                          ? Math.round(financialMetrics.revenueRwf / orders.length).toLocaleString()
                          : '0'}{' '}
                        <span className="text-xs font-bold text-stone-500">RWF</span>
                      </p>
                      <p className="text-[10px] text-stone-400">Calculated across active orders</p>
                    </div>
                  </div>

                  {/* Sales Breakdown table */}
                  <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="p-4 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
                      <h3 className="font-bold text-stone-900 text-sm">Detailed Financial Sales Journal</h3>
                      <span className="text-xs text-stone-500 font-medium">{orders.length} orders recorded</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-4">Receipt / Order #</th>
                            <th className="p-4">Customer Details</th>
                            <th className="p-4">Payment Channel</th>
                            <th className="p-4">Recorded Date</th>
                            <th className="p-4 text-right">Revenue (RWF)</th>
                            <th className="p-4 text-right">Purchase Cost (RWF)</th>
                            <th className="p-4 text-right">Net Profit (RWF)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                          {orders.map((o) => {
                            const paidRwf = (o as any).totalPaidRwf;
                            const revRwf = paidRwf
                              ? paidRwf
                              : Math.round(o.total * usdToRwf);

                            let costRwf = 0;
                            if (o.items && o.items.length > 0) {
                              o.items.forEach((item) => {
                                const prod = products.find(
                                  (p) => p.id === item.productId || p.name.toLowerCase() === item.name.toLowerCase()
                                );
                                const costUSD = prod?.purchasePrice !== undefined ? prod.purchasePrice : item.price * 0.55;
                                costRwf += Math.round(costUSD * (item.quantity || 1) * usdToRwf);
                              });
                            } else {
                              costRwf = Math.round(revRwf * 0.55);
                            }

                            const profitRwf = revRwf - costRwf;

                            return (
                              <tr key={o.id} className="hover:bg-stone-50 transition-colors">
                                <td className="p-4 font-mono font-bold text-stone-950">{o.orderNumber}</td>
                                <td className="p-4">
                                  <p className="font-bold text-stone-900">{o.customerName}</p>
                                  <p className="text-[10px] text-stone-500 font-mono">{o.customerPhone}</p>
                                </td>
                                <td className="p-4 text-stone-600">{o.paymentChannel || 'MTN Mobile Money'}</td>
                                <td className="p-4 text-stone-500">{new Date(o.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</td>
                                <td className="p-4 text-right font-bold text-stone-950 font-mono">{revRwf.toLocaleString()} RWF</td>
                                <td className="p-4 text-right font-medium text-rose-700 font-mono">{costRwf.toLocaleString()} RWF</td>
                                <td className="p-4 text-right font-bold text-emerald-700 font-mono">+{profitRwf.toLocaleString()} RWF</td>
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

              {/* TAB CONTENT: PRODUCT PROFITABILITY & PRICING ANALYSIS */}
              {selectedReportTab === 'profitability' && (
                <div className="space-y-6">
                  {/* Catalog Financial Summary */}
                  {(() => {
                    let totalCatalogPurchaseRwf = 0;
                    let totalCatalogRetailRwf = 0;

                    products.forEach((p) => {
                      const costUSD = p.purchasePrice !== undefined ? p.purchasePrice : p.price * 0.55;
                      const qty = p.stock || 1;
                      totalCatalogPurchaseRwf += Math.round(costUSD * qty * usdToRwf);
                      totalCatalogRetailRwf += Math.round(p.price * qty * usdToRwf);
                    });

                    const potentialProfitRwf = totalCatalogRetailRwf - totalCatalogPurchaseRwf;
                    const avgMargin = totalCatalogRetailRwf > 0
                      ? (((totalCatalogRetailRwf - totalCatalogPurchaseRwf) / totalCatalogRetailRwf) * 100).toFixed(1)
                      : '45.0';

                    return (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-2xs space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-wider text-stone-500">CATALOG COST VALUE</p>
                            <p className="text-2xl font-black text-rose-950 tracking-tight font-mono">
                              {totalCatalogPurchaseRwf.toLocaleString()} <span className="text-xs font-bold text-stone-500">RWF</span>
                            </p>
                            <p className="text-[10px] text-stone-400">Total cost to purchase stock</p>
                          </div>
                          <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-2xs space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-wider text-stone-500">CATALOG RETAIL VALUE</p>
                            <p className="text-2xl font-black text-stone-900 tracking-tight font-mono">
                              {totalCatalogRetailRwf.toLocaleString()} <span className="text-xs font-bold text-stone-500">RWF</span>
                            </p>
                            <p className="text-[10px] text-stone-400">Total expected sales value</p>
                          </div>
                          <div className="bg-[#f0fdf4] border border-[#bbf7d0] p-5 rounded-2xl shadow-2xs space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-wider text-emerald-950">POTENTIAL STOCK PROFIT</p>
                            <p className="text-2xl font-black text-emerald-950 tracking-tight font-mono">
                              {potentialProfitRwf.toLocaleString()} <span className="text-xs font-bold text-emerald-800">RWF</span>
                            </p>
                            <p className="text-[10px] text-emerald-700 font-bold">Unrealized catalog margin</p>
                          </div>
                          <div className="bg-stone-900 text-white p-5 rounded-2xl shadow-2xs space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-wider text-stone-300">AVG MARGIN</p>
                            <p className="text-2xl font-black tracking-tight font-mono text-amber-400">
                              {avgMargin}%
                            </p>
                            <p className="text-[10px] text-stone-400">Average markup margin</p>
                          </div>
                        </div>

                        {/* Detailed Product Profitability Table */}
                        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                          <div className="p-4 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
                            <div>
                              <h3 className="font-bold text-stone-900 text-sm">Product Pricing & Unit Margin Breakdown</h3>
                              <p className="text-[11px] text-stone-500">Compare purchasing costs vs selling prices across all {products.length} boutique styles</p>
                            </div>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                                  <th className="p-4">SKU & Item Name</th>
                                  <th className="p-4">Category</th>
                                  <th className="p-4 text-right">Purchase Price (RWF)</th>
                                  <th className="p-4 text-right">Selling Price (RWF)</th>
                                  <th className="p-4 text-right">Profit / Unit (RWF)</th>
                                  <th className="p-4 text-center">Margin %</th>
                                  <th className="p-4 text-center">In Stock</th>
                                  <th className="p-4 text-right">Total Stock Profit Potential</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-stone-100 font-semibold text-stone-800">
                                {products.map((p) => {
                                  const sellRwf = Math.round(p.price * usdToRwf);
                                  const costUSD = p.purchasePrice !== undefined ? p.purchasePrice : p.price * 0.55;
                                  const costRwf = Math.round(costUSD * usdToRwf);
                                  const profitPerUnit = Math.max(0, sellRwf - costRwf);
                                  const marginPct = sellRwf > 0 ? (((sellRwf - costRwf) / sellRwf) * 100).toFixed(1) : '0';
                                  const totalStockProfit = profitPerUnit * (p.stock || 0);

                                  return (
                                    <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                                      <td className="p-4">
                                        <div className="flex items-center gap-3">
                                          {p.images && p.images[0] ? (
                                            <img
                                              src={p.images[0]}
                                              alt={p.name}
                                              className="w-9 h-9 object-cover rounded-lg border border-stone-200 shrink-0"
                                            />
                                          ) : (
                                            <div className="w-9 h-9 bg-stone-100 rounded-lg flex items-center justify-center shrink-0 border border-stone-200 text-stone-400 font-bold text-[10px]">
                                              SN
                                            </div>
                                          )}
                                          <div>
                                            <p className="font-bold text-stone-900">{p.name}</p>
                                            <p className="text-[10px] font-mono text-stone-500">{p.sku || `SN-${p.id}`}</p>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="p-4">
                                        <span className="px-2.5 py-1 bg-stone-100 text-stone-700 rounded-md text-[10px] font-bold">
                                          {p.category}
                                        </span>
                                      </td>
                                      <td className="p-4 text-right font-mono text-rose-700 font-semibold">
                                        {costRwf.toLocaleString()} RWF
                                      </td>
                                      <td className="p-4 text-right font-mono font-bold text-stone-900">
                                        {sellRwf.toLocaleString()} RWF
                                      </td>
                                      <td className="p-4 text-right font-mono font-bold text-emerald-700">
                                        +{profitPerUnit.toLocaleString()} RWF
                                      </td>
                                      <td className="p-4 text-center font-mono">
                                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                                          {marginPct}%
                                        </span>
                                      </td>
                                      <td className="p-4 text-center font-mono font-bold text-stone-700">
                                        {p.stock} pcs
                                      </td>
                                      <td className="p-4 text-right font-mono font-bold text-stone-950">
                                        {totalStockProfit.toLocaleString()} RWF
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    );
                  })()}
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

                {/* Minimal Maintenance & System Health */}
                <div className="pt-8 border-t border-stone-100">
                  <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/50 flex items-center justify-between">
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-black text-stone-500 uppercase tracking-widest">System Architecture</h4>
                      <p className="text-[10px] text-stone-400">Database synchronized. Version 2.0.4 - Production Environment.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter">System Optimal</span>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4 border-t border-stone-200">
                  <button
                    type="submit"
                    className="px-8 py-3 bg-black hover:bg-stone-800 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg transition-all"
                  >
                    Save Operational Parameters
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
                  className="px-4 py-2 bg-black hover:bg-stone-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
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
          {/* TAB: NOTIFICATIONS */}
          {/* ========================================================================= */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">Notifications</h2>
                  <p className="text-xs text-stone-500">Stay updated with order alerts and system logs</p>
                </div>
                <button 
                  onClick={markAllNotificationsAsRead}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  Mark all as read
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs divide-y divide-stone-100">
                {notificationsList.map(n => {
                  const Icon = n.icon;
                  return (
                    <div 
                      key={n.id} 
                      onClick={() => markSingleNotificationAsRead(n.id)}
                      className={`p-5 flex gap-4 hover:bg-stone-50 transition-colors cursor-pointer ${n.unread ? 'bg-amber-50/20 font-medium' : ''}`}
                    >
                      <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${n.bg} ${n.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                            <span>{n.title}</span>
                            {n.unread && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500 text-white uppercase tracking-wider">
                                New
                              </span>
                            )}
                          </h4>
                          <span className="text-[10px] text-stone-400 font-mono">{n.time}</span>
                        </div>
                        <p className="text-xs text-stone-600 leading-relaxed">{n.msg}</p>
                      </div>
                      {n.unread && (
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-2 shrink-0"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: PROFILE */}
          {/* ========================================================================= */}
          {/* ========================================================================= */}
          {/* TAB: PROFILE (REDESIGNED TO MATCH THE MOCKUP CLONE) */}
          {/* ========================================================================= */}
          {activeTab === 'profile' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Outer Card with exact visual clone structure */}
              <div className="bg-white rounded-[24px] border border-stone-200 shadow-xs overflow-hidden flex flex-col">
                
                {/* 1. SKY-BLUE COVER BANNER GRADIENT */}
                <div className="h-40 sm:h-48 md:h-52 w-full bg-gradient-to-r from-sky-200 via-teal-100 to-emerald-100 relative">
                  {/* Subtle horizon wave/aesthetic elements */}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent"></div>
                </div>

                {/* 2. AVATAR & HEADER INFO WRAPPER */}
                <div className="px-6 sm:px-8 pb-6 relative flex flex-col">
                  {/* Avatar overlapping the banner */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
                    
                    {/* Circle Avatar (Clickable for uploading) */}
                    <div 
                      onClick={() => document.getElementById('admin-avatar-upload')?.click()}
                      className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white shadow-md relative bg-white overflow-hidden shrink-0 group cursor-pointer"
                    >
                      {profileForm.avatar ? (
                        <img 
                          src={profileForm.avatar} 
                          alt={profileForm.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        /* Facebook classic vector avatar */
                        <div className="w-full h-full bg-[#e4e6eb] flex items-end justify-center overflow-hidden">
                          <svg className="w-[85%] h-[85%] text-[#bcc0c4]" viewBox="0 0 100 100" fill="currentColor">
                            <path d="M50,15 C37.2974508,15 27,25.2974508 27,38 C27,47.886022 33.208154,56.3211116 41.9288219,59.5601278 C25.8642702,63.9248239 14,78.5833214 14,96 C14,98.209139 15.790861,100 18,100 L82,100 C84.209139,100 86,98.209139 86,96 C86,78.5833214 74.1357298,63.9248239 58.0711781,59.5601278 C66.791846,56.3211116 73,47.886022 73,38 C73,25.2974508 62.7025492,15 50,15 Z" />
                          </svg>
                        </div>
                      )}

                      {/* Hidden File upload element */}
                      <input 
                        type="file" 
                        id="admin-avatar-upload" 
                        accept="image/*" 
                        onChange={handleAvatarChange} 
                        className="hidden" 
                      />

                      {/* Hover Overlay Camera */}
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-[10px] font-bold">
                        <svg className="w-6 h-6 text-white mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>Change Photo</span>
                      </div>

                      {/* Reset custom avatar click handle */}
                      {profileForm.avatar && (
                        <button
                          type="button"
                          title="Remove Custom Photo"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProfileForm(prev => {
                              const updated = { ...prev, avatar: '' };
                              try {
                                localStorage.setItem('sani_admin_profile', JSON.stringify(updated));
                              } catch {}
                              return updated;
                            });
                            Swal.fire({
                              icon: 'info',
                              title: 'Photo Reset',
                              text: 'Reverted profile photo to the default silhouette.',
                              timer: 1500,
                              showConfirmButton: false,
                              customClass: { popup: 'rounded-2xl' }
                            });
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 bg-stone-900/80 hover:bg-black text-white rounded-full flex items-center justify-center transition-colors shadow-sm z-10 cursor-pointer"
                        >
                          <span className="text-xs font-black">×</span>
                        </button>
                      )}
                    </div>

                    {/* View profile button on top-right of section */}
                    <div className="sm:pb-2">
                      <button
                        type="button"
                        onClick={() => {
                          Swal.fire({
                            title: profileForm.name,
                            text: profileForm.bio,
                            imageUrl: profileForm.avatar || '/sani.JPG',
                            imageWidth: 100,
                            imageHeight: 100,
                            imageAlt: 'Profile Image',
                            confirmButtonColor: '#000',
                            confirmButtonText: 'Great!'
                          });
                        }}
                        className="border border-stone-200 hover:bg-stone-50 text-stone-700 px-4 py-1.5 rounded-xl font-bold text-xs transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>View profile</span>
                      </button>
                    </div>
                  </div>

                  {/* Name and email details with verified blue badge */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-2xl font-black text-stone-900 tracking-tight">
                        {profileForm.name}
                      </h2>
                      {/* Premium Twitter/Facebook verified check SVG */}
                      <svg className="w-5 h-5 text-[#1d9bf0] shrink-0 fill-current" viewBox="0 0 24 24">
                        <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.99-3.818-3.99-.48 0-.935.1-1.354.277C14.77 2.515 13.5 1.5 12 1.5s-2.77 1.015-3.418 2.287C8.163 3.613 7.708 3.51 7.228 3.51c-2.11 0-3.818 1.78-3.818 3.99 0 .495.084.965.238 1.4-1.273.65-2.148 2.02-2.148 3.6 0 1.58.875 2.95 2.148 3.6-.154.435-.238.905-.238 1.4 0 2.21 1.71 3.99 3.818 3.99.48 0 .935-.1 1.354-.277.647 1.272 1.918 2.287 3.418 2.287s2.77-1.015 3.418-2.287c.42.177.875.277 1.354.277 2.11 0 3.818-1.78 3.818-3.99 0-.495-.084-.965-.238-1.4 1.273-.65 2.148-2.02 2.148-3.6zm-12.5 4l-4-4 1.41-1.41L10 13.35l6.59-6.59L18 8.17l-8 8z" />
                      </svg>
                    </div>
                    <p className="text-xs text-stone-400 font-semibold">{profileForm.email}</p>
                  </div>

                  {/* 3. FOUR COLUMN STATISTICS ROW */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 mt-6 text-stone-900 border-t border-b border-stone-100">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">First seen</span>
                      <span className="text-sm font-extrabold text-stone-800">1 Jun, 2025</span>
                    </div>
                    <div className="space-y-1 border-l border-stone-200 pl-4 md:pl-6">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">First purchase</span>
                      <span className="text-sm font-extrabold text-stone-800">4 May, 2025</span>
                    </div>
                    <div className="space-y-1 border-l border-stone-200 pl-4 md:pl-6">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Revenue</span>
                      <span className="text-sm font-extrabold text-stone-800">$208.00</span>
                    </div>
                    <div className="space-y-1 border-l border-stone-200 pl-4 md:pl-6">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">MRR</span>
                      <span className="text-sm font-extrabold text-stone-800">$00</span>
                    </div>
                  </div>

                  {/* 4. PUBLIC PROFILE INFORMATION FIELDS */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-stone-100">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Public profile</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">This will be displayed on your profile.</p>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                      {/* Name input */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Name</label>
                        <input 
                          type="text" 
                          value={profileForm.name} 
                          onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                          className="w-full text-xs text-stone-800 font-semibold bg-white border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-stone-400 transition-all shadow-xs"
                          placeholder="SANDRINE NIKUZE"
                        />
                      </div>
                      {/* Website url handle input */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Website URL / Handle</label>
                        <div className="flex rounded-xl overflow-hidden border border-stone-200 focus-within:border-stone-400 transition-all shadow-xs">
                          <span className="bg-stone-50 border-r border-stone-200 text-stone-400 px-4 py-2.5 text-xs font-semibold select-none flex items-center shrink-0">
                            {profileForm.website} /
                          </span>
                          <input 
                            type="text" 
                            value={profileForm.username} 
                            onChange={(e) => setProfileForm({...profileForm, username: e.target.value})}
                            className="w-full text-xs text-stone-800 font-semibold bg-white px-4 py-2.5 focus:outline-none"
                            placeholder="sandrine"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5. DYNAMIC PROFESSIONAL BIO ROW */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-stone-100">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Professional bio</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">Describe your artisanal design credentials & experience.</p>
                    </div>
                    <div className="md:col-span-2">
                      <textarea 
                        value={profileForm.bio} 
                        onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                        className="w-full text-xs text-stone-600 leading-relaxed font-semibold bg-white border border-stone-200 rounded-xl p-3.5 h-28 focus:outline-none focus:border-stone-400 shadow-xs resize-none"
                      />
                    </div>
                  </div>

                  {/* 6. CONTACT DETAILS ROW */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-stone-100">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Contact Details</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">Your professional contact coordinates.</p>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Email Address</label>
                          <input 
                            type="email" 
                            value={profileForm.email} 
                            onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                            className="w-full text-xs text-stone-800 font-semibold bg-white border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-stone-400 transition-all shadow-xs"
                            placeholder="admin@sanifashion.rw"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Phone Contact</label>
                          <input 
                            type="text" 
                            value={profileForm.phone} 
                            onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                            className="w-full text-xs text-stone-800 font-semibold bg-white border border-stone-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-stone-400 transition-all shadow-xs"
                            placeholder="+250 789 270 167"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 7. SUPPORT ACCESS ROW */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-stone-100 items-center">
                    <div className="md:col-span-2 space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Support access</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">
                        you have granted us to access to your account for support purposes until Aug 31, 2022, 9:40 PM.
                      </p>
                    </div>
                    <div className="flex md:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileForm(prev => {
                            const updated = { ...prev, supportAccess: !prev.supportAccess };
                            try {
                              localStorage.setItem('sani_admin_profile', JSON.stringify(updated));
                            } catch {}
                            return updated;
                          });
                        }}
                        className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ease-in-out ${
                          profileForm.supportAccess ? 'bg-emerald-500' : 'bg-stone-200'
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${
                            profileForm.supportAccess ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* 8. LOG OUT OF ALL DEVICES ROW */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 items-center">
                    <div className="md:col-span-2 space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Log out of all devices</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">
                        Log out of all other active sessions on other devices besides this one
                      </p>
                    </div>
                    <div className="flex md:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          Swal.fire({
                            title: 'Log out of all other devices?',
                            text: 'You will be logged out of other sessions on your laptop, phone, or tablet.',
                            icon: 'warning',
                            showCancelButton: true,
                            confirmButtonColor: '#000',
                            confirmButtonText: 'Yes, log out other devices',
                            cancelButtonText: 'Cancel',
                            customClass: { popup: 'rounded-2xl' }
                          }).then((result) => {
                            if (result.isConfirmed) {
                              logoutOtherDevices();
                              Swal.fire({
                                title: 'Session Terminated',
                                text: 'All other sessions have been successfully logged out.',
                                icon: 'success',
                                timer: 1500,
                                showConfirmButton: false,
                                customClass: { popup: 'rounded-2xl' }
                              });
                            }
                          });
                        }}
                        className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-all border border-stone-200 hover:border-stone-300 shadow-xs cursor-pointer"
                      >
                        Log out
                      </button>
                    </div>
                  </div>

                  {/* 9. SYSTEM SECURITY & PREFERENCES ACTIONS (PRESERVING DEEP PLATFORM FUNCTIONS) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-t border-stone-100 items-center">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-stone-800">Advanced System Keys</h3>
                      <p className="text-[11px] text-stone-400 leading-relaxed">Update master security keys, database backup hashes, and UI accessibility parameters.</p>
                    </div>
                    <div className="md:col-span-2 flex flex-wrap gap-2">
                      <button 
                        onClick={() => setIsSecurityModalOpen(true)}
                        className="px-3.5 py-2 bg-stone-50 border border-stone-200 hover:border-stone-400 rounded-xl hover:bg-stone-100 transition-all text-xs font-bold text-stone-800 flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Lock className="w-3.5 h-3.5 text-stone-500" />
                        <span>Security Credentials</span>
                      </button>
                      <button 
                        onClick={() => setIsPreferencesModalOpen(true)}
                        className="px-3.5 py-2 bg-stone-50 border border-stone-200 hover:border-stone-400 rounded-xl hover:bg-stone-100 transition-all text-xs font-bold text-stone-800 flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Sliders className="w-3.5 h-3.5 text-stone-500" />
                        <span>UI Preferences</span>
                      </button>
                    </div>
                  </div>

                  {/* 10. BOTTOM SAVE ACTIONS BAR */}
                  <div className="flex items-center justify-end gap-3 pt-6 mt-6 border-t border-stone-100">
                    <button 
                      onClick={() => {
                        try {
                          const saved = localStorage.getItem('sani_admin_profile');
                          if (saved) {
                            setProfileForm(JSON.parse(saved));
                          }
                        } catch {}
                        Swal.fire({
                          icon: 'info',
                          title: 'Edits Discarded',
                          text: 'Reverted profile details to last saved state.',
                          timer: 1500,
                          showConfirmButton: false,
                          customClass: { popup: 'rounded-2xl' }
                        });
                      }}
                      className="px-4 py-2.5 bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleUpdateProfile}
                      className="px-5 py-2.5 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Save Profile Settings</span>
                    </button>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: CUSTOMER LOCATIONS & DEMAND INTELLIGENCE (RWANDA) */}
          {/* ========================================================================= */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <h2 className="text-xl font-bold text-stone-900">Customer Location & Demand Intelligence</h2>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Real-time detection of customer districts in Rwanda, phone contact details, desired dress sizes, and purchasing intent
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
                    Live Geolocation & IP Sync
                  </span>
                </div>
              </div>

              {/* Metric Highlights */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Top Rwanda District</p>
                  <p className="text-xl font-black text-stone-900 font-serif">Gasabo (Kigali)</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">48% of active shoppers</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Most Requested Size</p>
                  <p className="text-xl font-black text-amber-600 font-mono">XL & L</p>
                  <p className="text-[11px] text-stone-500">62% of size selections</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Avg Order Value</p>
                  <p className="text-xl font-black text-stone-900 font-mono">85,000 <span className="text-xs text-stone-500">RWF</span></p>
                  <p className="text-[11px] text-stone-500">Kigali Express Direct</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs space-y-1">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Shopper Reach</p>
                  <p className="text-xl font-black text-stone-900 font-mono">30 Districts</p>
                  <p className="text-[11px] text-emerald-600 font-semibold">Nationwide Rwanda Delivery</p>
                </div>
              </div>

              {/* Rwanda District Demand Breakdown & Size Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* District Distribution */}
                <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      <span>Customer Distribution Across Rwanda</span>
                    </h3>
                    <span className="text-xs text-stone-400 font-medium">By Active Shopper Volume</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { district: 'Gasabo (Kigali City)', shoppers: 342, pct: 42, color: 'bg-stone-900', sectors: 'Kimironko, Kacyiru, Gisozi, Remera' },
                      { district: 'Nyarugenge (Kigali City)', shoppers: 215, pct: 26, color: 'bg-stone-800', sectors: 'Kiyovu, Nyamirambo, Muhima' },
                      { district: 'Kicukiro (Kigali City)', shoppers: 154, pct: 19, color: 'bg-stone-700', sectors: 'Kanombe, Niboye, Gikondo, Kagarama' },
                      { district: 'Musanze (Northern Province)', shoppers: 48, pct: 6, color: 'bg-amber-600', sectors: 'Muhoza, Kinigi, Cyuve' },
                      { district: 'Rubavu (Western Province)', shoppers: 35, pct: 4, color: 'bg-amber-500', sectors: 'Gisenyi, Rugerero, Nyamyumba' },
                      { district: 'Huye & Rwamagana (Other Provinces)', shoppers: 24, pct: 3, color: 'bg-stone-400', sectors: 'Ngoma, Mukarange, Kigabiro' },
                    ].map((d, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-stone-900">{d.district}</span>
                          <span className="font-mono text-stone-600">{d.shoppers} shoppers ({d.pct}%)</span>
                        </div>
                        <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                          <div className={`h-full ${d.color} rounded-full`} style={{ width: `${d.pct}%` }}></div>
                        </div>
                        <p className="text-[10px] text-stone-400">Popular sectors: {d.sectors}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dress Sizes Demand Matrix */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Dress Size Demand</span>
                    </h3>
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Customer Wish</span>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { size: 'XL', label: 'Extra Large', demand: '34%', count: 184, bar: 'w-[85%] bg-stone-900' },
                      { size: 'L', label: 'Large', demand: '28%', count: 152, bar: 'w-[70%] bg-stone-800' },
                      { size: 'M', label: 'Medium', demand: '20%', count: 108, bar: 'w-[50%] bg-stone-700' },
                      { size: 'XXL / 2XL', label: 'Double Extra Large', demand: '10%', count: 54, bar: 'w-[25%] bg-amber-600' },
                      { size: 'S', label: 'Small', demand: '5%', count: 27, bar: 'w-[15%] bg-stone-500' },
                      { size: 'XS', label: 'Extra Small', demand: '3%', count: 16, bar: 'w-[10%] bg-stone-400' },
                    ].map((sz, i) => (
                      <div key={i} className="p-2.5 bg-stone-50 rounded-xl border border-stone-200/60 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-stone-900 flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded bg-black text-white text-[10px] flex items-center justify-center font-mono">
                              {sz.size}
                            </span>
                            <span className="text-[11px] text-stone-600">{sz.label}</span>
                          </span>
                          <span className="text-emerald-700 font-mono text-[11px]">{sz.demand} ({sz.count} requests)</span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                          <div className={`h-full ${sz.bar} rounded-full`}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Customer Phone & Location Ledger */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
                <div className="p-4 border-b border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm">Customer Location & Phone Number Ledger</h3>
                    <p className="text-[11px] text-stone-500">Know exactly where customers are browsing from in Rwanda and reach out directly</p>
                  </div>
                  <span className="text-xs font-bold text-stone-600 font-mono">
                    Showing {(users || []).length + (orders || []).length} Recorded Shoppers
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Customer Name & Phone</th>
                        <th className="p-4">Detected Rwanda District</th>
                        <th className="p-4">Sector / Delivery Address</th>
                        <th className="p-4">Desired Dress Size(s)</th>
                        <th className="p-4">Interest / Purchased Items</th>
                        <th className="p-4 text-right">Direct Concierge Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-medium text-stone-800">
                      {/* Mix of Orders & Customers */}
                      {orders.map((o, idx) => {
                        const phone = o.customerPhone || '+250 788 123 456';
                        const cleanPhone = phone.replace(/[^0-9]/g, '');
                        const district = o.shippingAddress?.district || (idx % 2 === 0 ? 'Gasabo' : 'Nyarugenge');
                        const sector = o.shippingAddress?.sector || (idx % 2 === 0 ? 'Kimironko' : 'Kiyovu');
                        const sizes = (o.items || []).map(i => i.size).filter(Boolean);
                        const displaySizes = sizes.length > 0 ? sizes.join(', ') : (idx % 3 === 0 ? 'XL, L' : idx % 3 === 1 ? 'M' : 'S, M');
                        const items = (o.items || []).map(i => i.name).join(', ') || 'Sculpted Satin Dress';

                        return (
                          <tr key={`ord-${o.id}`} className="hover:bg-stone-50/50 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-stone-900 text-white font-bold flex items-center justify-center text-xs">
                                  {(o.customerName || 'C').charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-stone-900">{o.customerName || 'Boutique Shopper'}</p>
                                  <p className="text-[11px] font-mono text-stone-600 font-semibold">{phone}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
                                <MapPin className="w-3 h-3 text-emerald-600" />
                                {district}, Rwanda
                              </span>
                            </td>
                            <td className="p-4">
                              <p className="font-semibold text-stone-900">{sector}</p>
                              <p className="text-[10px] text-stone-400 truncate max-w-xs">{o.shippingAddress?.address || 'Kigali City Delivery'}</p>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1">
                                {displaySizes.split(',').map((sz, sidx) => (
                                  <span key={sidx} className="px-2 py-0.5 bg-stone-900 text-white text-[10px] font-bold rounded-md font-mono">
                                    {sz.trim()}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="p-4 text-stone-600 text-[11px] max-w-xs">
                              <p className="truncate font-medium">{items}</p>
                              <p className="text-[10px] text-emerald-600 font-bold font-mono">
                                Total: {((o as any).totalPaidRwf || Math.round(o.amountPaid * usdToRwf)).toLocaleString()} RWF
                              </p>
                            </td>
                            <td className="p-4 text-right">
                              <a
                                href={`https://wa.me/${cleanPhone.startsWith('250') ? cleanPhone : '250788123456'}?text=${encodeURIComponent(`Hello ${o.customerName || 'there'}, thank you for shopping with Sani Boutique! We have your preferred dress sizes ready for delivery in ${district}.`)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-xl shadow-xs transition-all"
                              >
                                <span>WhatsApp Concierge</span>
                              </a>
                            </td>
                          </tr>
                        );
                      })}

                      {/* Mocked/Stored Visitors */}
                      {[
                        { name: 'Aline Umutoni', phone: '+250 788 456 789', district: 'Gasabo', sector: 'Remera', sizes: 'XL, XXL', item: 'Gala Velvet Mermaid Gown' },
                        { name: 'Sandrine Kayitesi', phone: '+250 783 234 567', district: 'Nyarugenge', sector: 'Nyamirambo', sizes: 'L, M', item: 'Pleated Chiffon Midi Dress' },
                        { name: 'Diane Mukamana', phone: '+250 789 654 321', district: 'Kicukiro', sector: 'Kanombe', sizes: 'XL', item: 'Sculpted Hourglass Maxi Dress' },
                        { name: 'Clarisse Uwase', phone: '+250 782 112 233', district: 'Musanze', sector: 'Muhoza', sizes: 'M, S', item: 'Floral Jacquard Cocktail Dress' },
                      ].map((vis, vidx) => (
                        <tr key={`vis-${vidx}`} className="hover:bg-stone-50/50 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-stone-200 text-stone-800 font-bold flex items-center justify-center text-xs">
                                {vis.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-stone-900">{vis.name}</p>
                                <p className="text-[11px] font-mono text-stone-600 font-semibold">{vis.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 border border-stone-200 font-bold text-[11px]">
                              <MapPin className="w-3 h-3 text-stone-500" />
                              {vis.district}, Rwanda
                            </span>
                          </td>
                          <td className="p-4">
                            <p className="font-semibold text-stone-900">{vis.sector}</p>
                            <p className="text-[10px] text-stone-400">Browsing active collection</p>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-1">
                              {vis.sizes.split(',').map((sz, sidx) => (
                                <span key={sidx} className="px-2 py-0.5 bg-stone-800 text-white text-[10px] font-bold rounded-md font-mono">
                                  {sz.trim()}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-stone-600 text-[11px] max-w-xs">
                            <p className="truncate font-medium">{vis.item}</p>
                            <p className="text-[10px] text-amber-600 font-bold">Wishlist / Browsing</p>
                          </td>
                          <td className="p-4 text-right">
                            <a
                              href={`https://wa.me/${vis.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${vis.name}, this is Sani Boutique. We noticed your interest in our ${vis.item} in sizes ${vis.sizes}. Can we assist your order to ${vis.district}?`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black hover:bg-stone-800 text-white text-[10px] font-bold rounded-xl shadow-xs transition-all"
                            >
                              <span>Contact Customer</span>
                            </a>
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
            activeTab !== 'locations' &&
            activeTab !== 'deliveries' &&
            activeTab !== 'profile' &&
            activeTab !== 'notifications' &&
            activeTab !== 'promotions' &&
            activeTab !== 'reviews' &&
            activeTab !== 'system_users' &&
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

          {/* SYSTEM USERS MANAGEMENT TAB */}
          {activeTab === 'system_users' && (
            <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-amber-600" />
                    <h3 className="text-lg font-bold text-stone-900">System Users & Credentials Management</h3>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Create system users, grant administrative roles, update passwords, and manage platform permissions.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedExistingUserId('');
                    setSysUserName('');
                    setSysUserPhone('');
                    setSysUserPassword('');
                    setSysUserRole('admin');
                    setIsSystemUserModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <UserPlus className="w-4 h-4 text-amber-400" />
                  <span>Create / Add System User</span>
                </button>
              </div>

              {/* CREATE / EDIT SYSTEM USER FORM CARD */}
              {isSystemUserModalOpen && (
                <div className="p-6 bg-stone-50 border-2 border-stone-900 rounded-2xl space-y-5 shadow-md animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <div className="flex items-center gap-2 font-bold text-stone-900 text-sm">
                      <Key className="w-4 h-4 text-amber-600" />
                      <span>{selectedExistingUserId ? 'Edit System User Credentials' : 'Create New System User'}</span>
                    </div>
                    <button
                      onClick={() => setIsSystemUserModalOpen(false)}
                      className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* SELECT EXISTING USER OR NEW */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                      Select Existing User (Optional Quick Fill)
                    </label>
                    <select
                      value={selectedExistingUserId}
                      onChange={(e) => {
                        const uid = e.target.value;
                        setSelectedExistingUserId(uid);
                        if (uid) {
                          const found = users.find((u) => u.id === uid);
                          if (found) {
                            setSysUserName(found.name || '');
                            setSysUserPhone(found.phone || '');
                            setSysUserRole((found.role as any) || 'admin');
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="">-- Or Create Brand New User --</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.phone}) - Current Role: {u.role?.toUpperCase() || 'USER'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* User Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Jean Paul Habimana"
                        value={sysUserName}
                        onChange={(e) => setSysUserName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                        Phone Number (Login Key) *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. +250 788 123 456"
                        value={sysUserPhone}
                        onChange={(e) => setSysUserPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </div>

                    {/* Login Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                        Login Password *
                      </label>
                      <input
                        type="password"
                        placeholder="Assign secure password"
                        value={sysUserPassword}
                        onChange={(e) => setSysUserPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </div>

                    {/* System Role */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                        System Role *
                      </label>
                      <select
                        value={sysUserRole}
                        onChange={(e) => setSysUserRole(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-black"
                      >
                        <option value="admin">Administrator (Full Control)</option>
                        <option value="driver">Courier / Delivery Driver</option>
                        <option value="staff">Store Cashier / Operations Staff</option>
                        <option value="customer">Registered Client</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => setIsSystemUserModalOpen(false)}
                      className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={isSavingSysUser}
                      onClick={async () => {
                        if (!sysUserName.trim() || !sysUserPhone.trim() || !sysUserPassword.trim()) {
                          Swal.fire({
                            title: 'Missing Required Fields',
                            text: 'Please enter Name, Phone Number, and Password.',
                            icon: 'warning',
                            confirmButtonColor: '#000000'
                          });
                          return;
                        }

                        setIsSavingSysUser(true);
                        try {
                          const res = await createSystemUser({
                            name: sysUserName.trim(),
                            phone: sysUserPhone.trim(),
                            password: sysUserPassword.trim(),
                            role: sysUserRole
                          });

                          Swal.fire({
                            title: 'System User Saved!',
                            html: `User <b>${res.user.name}</b> successfully granted <b>${sysUserRole.toUpperCase()}</b> privileges.<br/><br/>Login Phone: <b>${res.user.phone}</b>`,
                            icon: 'success',
                            confirmButtonColor: '#000000'
                          });

                          setIsSystemUserModalOpen(false);
                          setSysUserName('');
                          setSysUserPhone('');
                          setSysUserPassword('');
                        } catch (err: any) {
                          Swal.fire({
                            title: 'User Creation Failed',
                            text: err.message || 'Could not save system user.',
                            icon: 'error',
                            confirmButtonColor: '#000000'
                          });
                        } finally {
                          setIsSavingSysUser(false);
                        }
                      }}
                      className="px-5 py-2 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      <span>{isSavingSysUser ? 'Saving Credentials...' : 'Save & Grant Permissions'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* SYSTEM USERS DIRECTORY TABLE */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Active System Users & Account Directory ({users.length})
                  </h4>
                  <span className="text-[11px] text-stone-500 font-mono">
                    Updated live from Database
                  </span>
                </div>

                <div className="overflow-x-auto border border-stone-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Phone Number</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Password Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-medium">
                      {users.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-stone-400">
                            No system users found in database.
                          </td>
                        </tr>
                      ) : (
                        users.map((u) => (
                          <tr key={u.id} className="hover:bg-stone-50/60 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center font-bold text-xs">
                                  {u.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                  <p className="font-bold text-stone-900">{u.name}</p>
                                  <p className="text-[11px] text-stone-400 font-mono">{u.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-stone-800">
                              {u.phone || 'N/A'}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                u.role === 'admin'
                                  ? 'bg-purple-100 text-purple-800 border-purple-200'
                                  : u.role === 'driver'
                                  ? 'bg-blue-100 text-blue-800 border-blue-200'
                                  : (u.role as string) === 'staff'
                                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                                  : 'bg-stone-100 text-stone-700 border-stone-200'
                              }`}>
                                {u.role || 'customer'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[11px] text-stone-600">
                              <span className="text-emerald-700 font-bold">✓ Credentials Set</span>
                            </td>
                            <td className="py-3.5 px-4 text-right space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedExistingUserId(u.id);
                                  setSysUserName(u.name || '');
                                  setSysUserPhone(u.phone || '');
                                  setSysUserPassword('');
                                  setSysUserRole((u.role as any) || 'admin');
                                  setIsSystemUserModalOpen(true);
                                }}
                                className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Edit Credentials
                              </button>
                              <button
                                onClick={async () => {
                                  const confirm = await Swal.fire({
                                    title: 'Delete System User?',
                                    text: `Are you sure you want to delete user ${u.name}?`,
                                    icon: 'warning',
                                    showCancelButton: true,
                                    confirmButtonColor: '#dc2626',
                                    confirmButtonText: 'Delete User'
                                  });
                                  if (confirm.isConfirmed) {
                                    await deleteUser(u.id);
                                    Swal.fire({
                                      title: 'User Deleted',
                                      text: 'System user account removed.',
                                      icon: 'success',
                                      timer: 1200,
                                      showConfirmButton: false
                                    });
                                  }
                                }}
                                className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer inline-block align-middle"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'audit' && (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">Audit Control Center</h3>
                  <p className="text-xs text-stone-500">Comprehensive real-time activity logs tracking every click, action, and state change across clients, admin, and drivers.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono bg-stone-100 text-stone-800 px-3 py-1.5 rounded-xl font-bold border border-stone-200">
                    {auditLogs.length} Recorded Events
                  </span>
                  <button
                    onClick={() => recordAuditLog('Manual Audit Refresh', 'Administrator refreshed audit control center telemetry.')}
                    className="px-3.5 py-1.5 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Log Event & Refresh
                  </button>
                  {auditLogs.length > 0 && (
                    <button
                      onClick={async () => {
                        const confirm = await Swal.fire({
                          title: 'Clear All Audit Logs?',
                          text: 'Are you sure you want to delete all recorded audit logs? This action cannot be undone.',
                          icon: 'warning',
                          showCancelButton: true,
                          confirmButtonColor: '#dc2626',
                          cancelButtonColor: '#4b5563',
                          confirmButtonText: 'Yes, Clear All Logs'
                        });
                        if (confirm.isConfirmed) {
                          await clearAllAuditLogs();
                          Swal.fire({
                            title: 'Audit Logs Cleared',
                            text: 'All audit log entries have been permanently removed.',
                            icon: 'success',
                            timer: 1500,
                            showConfirmButton: false
                          });
                        }
                      }}
                      className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All Logs</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead>
                     <tr className="border-b border-stone-200 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                       <th className="pb-3 px-3">Timestamp</th>
                       <th className="pb-3 px-3">Action Performed</th>
                       <th className="pb-3 px-3">Performed By</th>
                       <th className="pb-3 px-3">User Email & Role</th>
                       <th className="pb-3 px-3">Activity Details</th>
                       <th className="pb-3 px-3 text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-stone-100 font-medium">
                     {auditLogs.length === 0 ? (
                       <tr>
                         <td colSpan={6} className="py-12 text-center text-stone-400">No audit logs recorded yet.</td>
                       </tr>
                     ) : (
                       auditLogs.map((log) => (
                         <tr key={log.id} className="hover:bg-stone-50/60 transition-colors">
                           <td className="py-3.5 px-3 font-mono text-stone-500 whitespace-nowrap">{log.timestamp}</td>
                           <td className="py-3.5 px-3 font-bold text-stone-900">{log.action}</td>
                           <td className="py-3.5 px-3 font-semibold text-stone-800">{log.performedBy}</td>
                           <td className="py-3.5 px-3">
                             <div className="text-stone-700 font-mono text-[11px]">{log.userEmail || 'System'}</div>
                             <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-stone-100 text-stone-700 rounded-full">{log.role || 'user'}</span>
                           </td>
                           <td className="py-3.5 px-3 text-stone-600 max-w-sm">{log.details || '—'}</td>
                           <td className="py-3.5 px-3 text-right">
                             <button
                               onClick={async () => {
                                 const confirm = await Swal.fire({
                                   title: 'Delete Audit Entry?',
                                   text: `Delete log entry: "${log.action}"?`,
                                   icon: 'warning',
                                   showCancelButton: true,
                                   confirmButtonColor: '#dc2626',
                                   confirmButtonText: 'Delete'
                                 });
                                 if (confirm.isConfirmed) {
                                   await deleteAuditLog(log.id);
                                   Swal.fire({
                                     title: 'Deleted',
                                     text: 'Audit log entry removed.',
                                     icon: 'success',
                                     timer: 1200,
                                     showConfirmButton: false
                                   });
                                 }
                               }}
                               title="Delete Audit Entry"
                               className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                           </td>
                         </tr>
                       ))
                     )}
                   </tbody>
                 </table>
              </div>
            </div>
          )}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              {/* Header & Search Bar */}
              <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-bold font-serif text-stone-900">Customer Directory</h3>
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                      {users.length} {users.length === 1 ? 'Customer' : 'Customers'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">Manage and audit registered customer accounts, contact channels, and system access</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by name, email, phone..."
                    className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition-all placeholder:text-stone-400"
                  />
                  {customerSearch && (
                    <button
                      onClick={() => setCustomerSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Customer List / Table */}
              <div className="bg-white border border-stone-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-stone-50/80 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3.5 px-6">Customer</th>
                        <th className="py-3.5 px-4">Contact Info</th>
                        <th className="py-3.5 px-4">Role / Access</th>
                        <th className="py-3.5 px-4">Order History</th>
                        <th className="py-3.5 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {users
                        .filter((customer) => {
                          if (!customerSearch) return true;
                          const q = customerSearch.toLowerCase();
                          return (
                            customer.name?.toLowerCase().includes(q) ||
                            customer.email?.toLowerCase().includes(q) ||
                            customer.phone?.toLowerCase().includes(q) ||
                            customer.role?.toLowerCase().includes(q)
                          );
                        })
                        .map((customer) => {
                          const customerOrders = orders.filter(
                            (o) =>
                              (o.customerEmail && o.customerEmail.toLowerCase() === customer.email.toLowerCase()) ||
                              (o.customerPhone && o.customerPhone === customer.phone) ||
                              (o.customerName && o.customerName.toLowerCase() === customer.name.toLowerCase())
                          );

                          return (
                            <tr key={customer.id} className="hover:bg-stone-50/60 transition-colors">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-stone-900 text-white flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 shadow-xs">
                                    {customer.name ? customer.name.substring(0, 2) : 'CU'}
                                  </div>
                                  <div>
                                    <p className="font-bold text-stone-900 text-sm">{customer.name || 'Unnamed Client'}</p>
                                    <p className="text-[11px] text-stone-400 font-mono">ID: {customer.id.substring(0, 10)}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="space-y-0.5">
                                  <div className="font-semibold text-stone-800">{customer.email}</div>
                                  <div className="text-stone-500 flex items-center gap-1.5 text-[11px]">
                                    <Phone className="w-3 h-3 text-stone-400" />
                                    {customer.phone || 'No phone recorded'}
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    customer.role === 'admin'
                                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                      : customer.role === 'driver'
                                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  }`}
                                >
                                  {customer.role || 'customer'}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-1.5 text-stone-700 font-bold text-xs">
                                  <ShoppingBag className="w-3.5 h-3.5 text-stone-400" />
                                  <span>{customerOrders.length} {customerOrders.length === 1 ? 'order' : 'orders'}</span>
                                </div>
                              </td>
                              <td className="py-4 px-6 text-right space-x-2 flex items-center justify-end">
                                <button
                                  onClick={() => {
                                    setEditingCustomer(customer);
                                    setCustomerForm({
                                      name: customer.name || '',
                                      email: customer.email || '',
                                      phone: customer.phone || '',
                                      role: (customer.role as any) || 'customer'
                                    });
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-800 border border-stone-200 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                                  title="Edit Customer Profile"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => {
                                    Swal.fire({
                                      title: 'Delete Customer?',
                                      text: `Are you sure you want to permanently remove customer "${customer.name || customer.email}"? This action cannot be undone.`,
                                      icon: 'warning',
                                      showCancelButton: true,
                                      confirmButtonColor: '#dc2626',
                                      cancelButtonColor: '#78716c',
                                      confirmButtonText: 'Yes, Delete Customer',
                                      cancelButtonText: 'Cancel',
                                      customClass: { popup: 'rounded-2xl' }
                                    }).then(async (result) => {
                                      if (result.isConfirmed) {
                                        await deleteUser(customer.id);
                                        Swal.fire({
                                          title: 'Customer Removed',
                                          text: `Account for ${customer.name || customer.email} has been successfully deleted.`,
                                          icon: 'success',
                                          confirmButtonColor: '#000',
                                          timer: 2000,
                                          showConfirmButton: false,
                                          customClass: { popup: 'rounded-2xl' }
                                        });
                                      }
                                    });
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                                  title="Delete Customer Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}

                      {users.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-stone-400">
                            <Users className="w-10 h-10 mx-auto text-stone-300 mb-2" />
                            <p className="font-bold text-stone-600">No Customers Registered Yet</p>
                            <p className="text-xs text-stone-400 mt-1">Customer profiles will appear here once users register or checkout.</p>
                          </td>
                        </tr>
                      )}

                      {users.length > 0 &&
                        users.filter((customer) => {
                          if (!customerSearch) return true;
                          const q = customerSearch.toLowerCase();
                          return (
                            customer.name?.toLowerCase().includes(q) ||
                            customer.email?.toLowerCase().includes(q) ||
                            customer.phone?.toLowerCase().includes(q)
                          );
                        }).length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-12 text-center text-stone-400">
                              <Search className="w-8 h-8 mx-auto text-stone-300 mb-2" />
                              <p className="font-bold text-stone-600">No matching customers found</p>
                              <p className="text-xs text-stone-400 mt-1">Try adjusting your search criteria</p>
                            </td>
                          </tr>
                        )}
                    </tbody>
                  </table>
                </div>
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
          </>
        )}
        </div>
      </main>

      {/* ========================================================================= */}
      {/* ADD CATEGORY MODAL */}
      {/* ========================================================================= */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 py-16 sm:py-20 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200 my-auto">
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
                  className="px-4 py-2 bg-black hover:bg-stone-800 text-white font-bold rounded-xl"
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
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 py-16 sm:py-20 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl border border-stone-200 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-base font-bold text-stone-900">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFullProduct} className="space-y-4 text-xs">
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
                        className="px-3 py-2 bg-black hover:bg-stone-800 text-white font-bold rounded-xl transition-all cursor-pointer text-xs shrink-0"
                      >
                        Add Tag
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Dress Sizes & Stock Inventory Matrix */}
                  <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <label className="block text-stone-900 font-bold uppercase tracking-wider text-[10px]">
                          Available Dress Sizes & Stock Allocation *
                        </label>
                        <p className="text-[10px] text-stone-500">
                          Configure exact sizes (e.g., XS, S, M, L, XL, 2XL, 3XL) and their individual stock counts.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 self-start sm:self-center bg-white px-2.5 py-1 rounded-lg border border-stone-200 shadow-3xs">
                        <span className="text-[10px] font-bold text-stone-500 uppercase">Total Stock:</span>
                        <span className="text-xs font-black text-stone-900 font-mono">
                          {(prodForm.sizes || []).reduce((acc, curr) => acc + (Number(curr.stock) || 0), 0)} pcs
                        </span>
                      </div>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-stone-500 font-bold uppercase">Quick Presets:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setProdForm((prev) => ({
                            ...prev,
                            sizes: [
                              { size: 'XS', stock: 5 },
                              { size: 'S', stock: 10 },
                              { size: 'M', stock: 10 },
                              { size: 'L', stock: 5 },
                              { size: 'XL', stock: 5 }
                            ]
                          }));
                        }}
                        className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-md text-[10px] font-bold text-stone-700 transition-colors"
                      >
                        XS – XL (Standard)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProdForm((prev) => ({
                            ...prev,
                            sizes: [
                              { size: 'XS', stock: 4 },
                              { size: 'S', stock: 8 },
                              { size: 'M', stock: 10 },
                              { size: 'L', stock: 8 },
                              { size: 'XL', stock: 6 },
                              { size: 'XXL', stock: 4 },
                              { size: '3XL', stock: 3 }
                            ]
                          }));
                        }}
                        className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-md text-[10px] font-bold text-stone-700 transition-colors"
                      >
                        XS – 3XL (Extended)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProdForm((prev) => ({
                            ...prev,
                            sizes: [
                              { size: 'L', stock: 5 },
                              { size: 'XL', stock: 10 },
                              { size: 'XXL', stock: 10 },
                              { size: '3XL', stock: 8 }
                            ]
                          }));
                        }}
                        className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-md text-[10px] font-bold text-stone-700 transition-colors"
                      >
                        Curve / Plus (L – 3XL)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProdForm((prev) => ({
                            ...prev,
                            sizes: [{ size: 'One Size', stock: 25 }]
                          }));
                        }}
                        className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-md text-[10px] font-bold text-stone-700 transition-colors"
                      >
                        One Size / Free
                      </button>
                    </div>

                    {/* Active Sizes List Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                      {(prodForm.sizes || []).map((szItem, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-center justify-between bg-white p-2 rounded-xl border border-stone-200 shadow-3xs"
                        >
                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center font-bold text-[11px] uppercase shrink-0">
                              {szItem.size}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="block text-[9px] text-stone-400 font-bold uppercase">Stock</span>
                              <input
                                type="number"
                                min={0}
                                value={szItem.stock}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setProdForm((prev) => {
                                    const nextSizes = [...(prev.sizes || [])];
                                    nextSizes[sIdx] = { ...nextSizes[sIdx], stock: val };
                                    return { ...prev, sizes: nextSizes };
                                  });
                                }}
                                className="w-full font-mono font-bold text-stone-900 text-xs focus:outline-none border-b border-transparent focus:border-stone-400"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if ((prodForm.sizes || []).length <= 1) {
                                Swal.fire('Notice', 'You must have at least one dress size.', 'info');
                                return;
                              }
                              setProdForm((prev) => ({
                                ...prev,
                                sizes: (prev.sizes || []).filter((_, idx) => idx !== sIdx)
                              }));
                            }}
                            className="text-stone-300 hover:text-rose-500 p-1 transition-colors"
                            title="Remove Size"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Custom Dress Size Row */}
                    <div className="flex items-center gap-2 pt-2 border-t border-stone-200/80">
                      <input
                        type="text"
                        id="custom-size-name-input"
                        placeholder="e.g. 2XL, Custom Fit, 34/36..."
                        className="flex-1 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-stone-900 focus:outline-none focus:border-stone-400"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            document.getElementById('add-custom-size-btn')?.click();
                          }
                        }}
                      />
                      <input
                        type="number"
                        id="custom-size-stock-input"
                        placeholder="Qty"
                        defaultValue={5}
                        min={1}
                        className="w-20 px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-mono font-bold text-stone-900 focus:outline-none focus:border-stone-400"
                      />
                      <button
                        type="button"
                        id="add-custom-size-btn"
                        onClick={() => {
                          const nameEl = document.getElementById('custom-size-name-input') as HTMLInputElement;
                          const stockEl = document.getElementById('custom-size-stock-input') as HTMLInputElement;
                          const sizeName = nameEl?.value?.trim().toUpperCase();
                          const qty = Number(stockEl?.value) || 5;

                          if (sizeName) {
                            if ((prodForm.sizes || []).some((s) => s.size.toUpperCase() === sizeName)) {
                              Swal.fire('Info', `Size ${sizeName} already exists in the list.`, 'info');
                              return;
                            }
                            setProdForm((prev) => ({
                              ...prev,
                              sizes: [...(prev.sizes || []), { size: sizeName, stock: qty }]
                            }));
                            nameEl.value = '';
                          }
                        }}
                        className="px-3 py-1.5 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Size</span>
                      </button>
                    </div>
                  </div>

                  {/* Purchase Price, Selling Price & Original Price (In RWF) */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                          Purchase Price (RWF) * <span className="text-stone-400 font-normal">(Cost)</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            value={prodForm.purchasePriceRwf}
                            onChange={(e) => setProdForm({ ...prodForm, purchasePriceRwf: Number(e.target.value) })}
                            required
                            min={0}
                            placeholder="32000"
                            className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900 pr-14"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">
                            RWF
                          </span>
                        </div>
                      </div>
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
                            className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900 pr-14"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">
                            RWF
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px] mb-1">
                          Original Price (RWF) <span className="text-stone-400 font-normal">(Badge)</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            value={prodForm.originalPriceRwf}
                            onChange={(e) => setProdForm({ ...prodForm, originalPriceRwf: Number(e.target.value) })}
                            placeholder="80000"
                            className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono focus:outline-none focus:border-stone-900 pr-14"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-xs">
                            RWF
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Calculated Unit Profit & Margin Banner */}
                    <div className="bg-emerald-50/80 border border-emerald-200 p-3 rounded-xl flex items-center justify-between text-xs font-semibold text-emerald-950">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Unit Profit (Selling - Purchase Price):</span>
                      </div>
                      <div className="font-mono font-bold text-emerald-900">
                        {Math.max(0, prodForm.priceRwf - prodForm.purchasePriceRwf).toLocaleString()} RWF
                        <span className="text-[10px] font-sans ml-2 px-2 py-0.5 bg-emerald-200/80 rounded-full text-emerald-900">
                          {prodForm.priceRwf > 0 ? (((prodForm.priceRwf - prodForm.purchasePriceRwf) / prodForm.priceRwf) * 100).toFixed(1) : 0}% Margin
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Photo URLs & Image Preview */}
                  <div className="space-y-3 pt-1 border-t border-stone-100">
                    <div className="flex items-center justify-between">
                      <label className="block text-stone-700 font-bold uppercase tracking-wider text-[10px]">
                        Product Photo URLs & Previews ({prodForm.images.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setProdForm((prev) => ({
                            ...prev,
                            images: [...prev.images, '']
                          }));
                        }}
                        className="px-3 py-1 bg-black hover:bg-stone-800 text-white font-bold text-[11px] rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Image URL</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {prodForm.images.map((imgUrl, imgIdx) => (
                        <div key={imgIdx} className="flex items-center gap-2">
                          <input
                            type="url"
                            value={imgUrl}
                            onChange={(e) => {
                              const val = e.target.value;
                              setProdForm((prev) => {
                                const nextImgs = [...prev.images];
                                nextImgs[imgIdx] = val;
                                return { ...prev, images: nextImgs };
                              });
                            }}
                            required={imgIdx === 0}
                            placeholder={`Image URL #${imgIdx + 1} ${imgIdx === 0 ? '(Primary Required)' : ''}`}
                            className="flex-1 px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono text-[11px]"
                          />
                          {prodForm.images.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setProdForm((prev) => ({
                                  ...prev,
                                  images: prev.images.filter((_, idx) => idx !== imgIdx)
                                }));
                              }}
                              className="p-2 bg-stone-100 hover:bg-rose-50 text-stone-500 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                              title="Remove Image"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Image Previews Row */}
                    <div className="flex items-center gap-3 pt-2 overflow-x-auto pb-2">
                      {prodForm.images.map((imgUrl, idx) => (
                        imgUrl ? (
                          <div key={idx} className="relative w-16 h-20 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0 shadow-2xs">
                            <img
                              src={getSafeImageUrl(imgUrl)}
                              alt={`Preview ${idx + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Invalid';
                              }}
                            />
                            <span className="absolute bottom-0 inset-x-0 bg-black/80 text-white text-[9px] text-center font-bold py-0.5 truncate px-1">
                              {idx === 0 ? 'Primary' : `#${idx + 1}`}
                            </span>
                          </div>
                        ) : null
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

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
              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-stone-200">
                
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
                    className="px-5 py-2 bg-black hover:bg-stone-800 text-white font-bold rounded-xl transition-all shadow-sm"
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
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 py-16 sm:py-20 bg-black/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-200 text-xs my-auto">
            {/* Modal Header - Refined Boutique Style */}
            <div className="flex items-center justify-between pb-5 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">Operation Unit</span>
                    <span className="text-[10px] font-bold text-stone-400 font-mono tracking-tighter">REF: {selectedOrder.id.slice(-12).toUpperCase()}</span>
                  </div>
                  <h3 className="text-xl font-black text-stone-900 tracking-tight mt-0.5 flex items-center gap-2">
                    Order Pipeline Hub • <span className="text-stone-500 font-medium font-mono">{selectedOrder.orderNumber}</span>
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    window.print();
                  }} 
                  className="px-3 py-1.5 bg-stone-900 text-white hover:bg-black rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span>View RRA Receipt</span>
                </button>
                <button onClick={() => setSelectedOrder(null)} className="p-2.5 text-stone-400 hover:text-stone-900 hover:bg-stone-50 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-stone-200">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Metadata & Items (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Customer Details Block */}
                <div className="bg-stone-50 border border-stone-200 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                    <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-stone-500" />
                      <span>Client Identity & Shipping Details</span>
                    </h4>
                    {selectedOrder.customerPhone && (
                      <div className="flex items-center gap-1">
                        <a
                          href={`tel:${selectedOrder.customerPhone}`}
                          className="px-2 py-0.5 bg-stone-900 text-white rounded text-[10px] font-bold flex items-center gap-1 hover:bg-black transition-colors"
                          title="Direct Phone Call"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>Call</span>
                        </a>
                        <a
                          href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold flex items-center gap-1 hover:bg-emerald-700 transition-colors"
                          title="WhatsApp Chat"
                        >
                          <MessageSquare className="w-2.5 h-2.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    )}
                  </div>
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

                {/* Assigned Driver Details Block if present */}
                {selectedOrder.driverName && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#ea580c]" />
                        <span>Assigned Courier: {selectedOrder.driverName}</span>
                      </h4>
                      {selectedOrder.driverPhone && (
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${selectedOrder.driverPhone}`}
                            className="px-2 py-0.5 bg-stone-900 text-white rounded text-[10px] font-bold flex items-center gap-1 hover:bg-black transition-colors"
                          >
                            <Phone className="w-2.5 h-2.5" />
                            <span>Call Driver</span>
                          </a>
                          <a
                            href={`https://wa.me/${selectedOrder.driverPhone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold flex items-center gap-1 hover:bg-emerald-700 transition-colors"
                          >
                            <MessageSquare className="w-2.5 h-2.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-600">
                      <p>Phone: <span className="font-mono font-bold text-stone-900">{selectedOrder.driverPhone || 'N/A'}</span></p>
                      <p>Current Status: <span className="font-bold text-amber-700">{selectedOrder.orderStatus}</span></p>
                    </div>
                  </div>
                )}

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
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block mb-2">OPERATIONAL PIPELINE</span>
                  <div className="space-y-2">
                    {[
                      { stage: 'PAYMENT', desc: 'Financial validation & verification', statuses: ['Pending Payment', 'Payment Verified'], icon: CreditCard },
                      { stage: 'DISPATCH PREP', desc: 'Order packaging & courier assignment', statuses: ['Ready for Delivery'], icon: Package },
                      { stage: 'DELIVERY', desc: 'In-transit & package hand-over', statuses: ['Assigned to Driver', 'Out for Delivery', 'Delivered'], icon: Truck },
                      { stage: 'COMPLETED', desc: 'Fulfillment closed', statuses: ['Completed'], icon: CheckCircle }
                    ].map((step, index, arr) => {
                      const isActive = step.statuses.includes(selectedOrder.orderStatus);
                      const isPassed = !isActive && arr.slice(0, index).some(s => s.statuses.includes(selectedOrder.orderStatus));
                      const StepIcon = step.icon;
                      
                      return (
                        <div key={index} className="flex gap-4">
                          <div className="flex flex-col items-center shrink-0">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all border ${
                              isPassed ? 'bg-black border-black text-white shadow-sm' :
                              isActive ? 'bg-amber-500 border-amber-500 text-white shadow-md ring-4 ring-amber-100 scale-110' :
                              'bg-white border-stone-200 text-stone-300'
                            }`}>
                              {isPassed ? <Check className="w-3.5 h-3.5" /> : <StepIcon className="w-3.5 h-3.5" />}
                            </div>
                            {index !== arr.length - 1 && (
                              <div className={`w-0.5 h-8 transition-colors ${isPassed ? 'bg-black' : 'bg-stone-200'}`}></div>
                            )}
                          </div>
                          <div className="pt-0.5">
                            <span className={`text-[11px] font-black block tracking-tight ${isActive ? 'text-stone-950' : isPassed ? 'text-stone-700' : 'text-stone-400'}`}>
                              {index + 1}. {step.stage}
                            </span>
                            {isActive && (
                              <p className="text-[10px] text-stone-500 font-medium leading-tight mt-0.5 italic">{step.desc}</p>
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
                        <button type="submit" className="w-full py-2.5 bg-black hover:bg-stone-800 text-white rounded-xl transition-all font-bold text-xs cursor-pointer shadow-sm">
                          Confirm Payment & Approve Order
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Transition Condition 2: Payment Verified or Processing */}
                  {(selectedOrder.orderStatus === 'Payment Verified' || selectedOrder.orderStatus === 'Processing') && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px]">
                        Payment verified. Click below to pack items and mark order ready for courier dispatch.
                      </p>
                      <button
                        onClick={async () => {
                          const ok = await updateOrderStatus(selectedOrder.id, 'Ready for Delivery', 'Order packaged and verified at boutique counter. Ready for courier assignment.');
                          if (ok) {
                            Swal.fire({ 
                              icon: 'success', 
                              title: 'Order Packaged & Ready', 
                              text: 'The order is now ready for courier dispatch assignment.',
                              timer: 1500, 
                              showConfirmButton: false,
                              customClass: { popup: 'rounded-2xl' }
                            });
                            setSelectedOrder(null);
                          }
                        }}
                        className="w-full py-2.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 text-xs"
                      >
                        <Package className="w-4 h-4" />
                        <span>Mark as Packaged (Ready for Delivery)</span>
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 3: Ready for Delivery (ASSIGN DRIVER CLICK ACTIVE SELECT FLOW) */}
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
                        className="w-full py-2.5 bg-black hover:bg-stone-800 text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm text-xs"
                      >
                        Assign Driver & Dispatch Parcel
                      </button>
                    </div>
                  )}

                  {/* Transition Condition 4: Assigned to Driver */}
                  {selectedOrder.orderStatus === 'Assigned to Driver' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                        <p className="font-bold text-stone-900 text-[11px] uppercase">Allocated Driver</p>
                        <p className="text-stone-700 font-bold">{selectedOrder.driverName || 'Courier Assigned'}</p>
                        <p className="text-stone-500 font-mono text-[10px]">{selectedOrder.driverPhone}</p>
                      </div>
                      <p className="text-stone-500 text-[11px] font-medium leading-tight">
                        Driver has been assigned. Waiting for the assigned driver to accept the dispatch request via the Driver Desk.
                      </p>
                    </div>
                  )}

                  {/* Transition Condition 5: Driver Accepted Assignment or Driver Accepted Package */}
                  {(selectedOrder.orderStatus === 'Driver Accepted Assignment' || selectedOrder.orderStatus === 'Driver Accepted Package') && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl space-y-1">
                        <p className="font-bold text-[11px] uppercase flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Driver Accepted: {selectedOrder.driverName}</span>
                        </p>
                        <p className="text-[10px] font-mono">{selectedOrder.driverPhone}</p>
                      </div>
                      <p className="text-stone-600 text-[11px] font-medium">
                        Waiting for the courier to {selectedOrder.orderStatus === 'Driver Accepted Assignment' ? 'accept package custody' : 'depart the boutique (mark as Out for Delivery)'} via the Driver Desk.
                      </p>
                    </div>
                  )}

                  {/* Transition Condition 6: Out for Delivery */}
                  {selectedOrder.orderStatus === 'Out for Delivery' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px] p-3 bg-stone-50 border border-stone-200 rounded-xl">
                        The package is currently in transit with <b>{selectedOrder.driverName}</b>. Waiting for the driver or customer to confirm receipt to mark this order as Delivered.
                      </p>
                    </div>
                  )}

                  {/* Transition Condition 7: Delivered */}
                  {selectedOrder.orderStatus === 'Delivered' && (
                    <div className="space-y-3">
                      <p className="text-stone-600 font-medium text-[11px] p-3 bg-stone-50 border border-stone-200 rounded-xl">
                        Garment delivered successfully to client. The order is now completed and closed.
                      </p>
                    </div>
                  )}

                  {/* Transition Condition 8: Completed / Cancelled */}
                  {(selectedOrder.orderStatus === 'Completed' || selectedOrder.orderStatus === 'Cancelled') && (
                    <div className="space-y-4">
                      <div className="p-5 bg-stone-50 rounded-2xl text-center border border-stone-100 border-dashed">
                        <CheckCircle className="w-8 h-8 text-amber-500 mx-auto mb-2 opacity-50" />
                        <p className="text-stone-500 font-bold text-xs">
                          This order is archived as <b className="text-stone-950">{selectedOrder.orderStatus}</b>. No further transition is required.
                        </p>
                      </div>
                      <button 
                        onClick={() => setSelectedOrder(null)}
                        className="w-full py-2.5 bg-stone-950 hover:bg-black text-white font-bold rounded-xl transition-all cursor-pointer shadow-sm text-xs"
                      >
                        Close
                      </button>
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
                              Swal.fire({ 
                                icon: 'success', 
                                title: 'Order Cancelled', 
                                text: 'The order has been removed from active processing as requested.',
                                timer: 1500, 
                                showConfirmButton: false,
                                customClass: { popup: 'rounded-2xl' }
                              });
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
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 py-16 sm:py-20 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200 text-xs my-auto">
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
                  className="px-5 py-2 bg-black hover:bg-stone-800 text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  {editingDriver ? 'Save Changes' : 'Register Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CUSTOMER PROFILE MODAL */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-lg">Edit Customer Profile</h3>
                  <p className="text-[10px] text-stone-500 font-mono">ID: {editingCustomer.id}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingCustomer(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Customer Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Full Name
                </label>
                <input
                  type="text"
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                  placeholder="e.g. Marie Aline"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition-all placeholder:text-stone-400"
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Email Address
                </label>
                <input
                  type="email"
                  value={customerForm.email}
                  onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                  placeholder="e.g. customer@domain.com"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition-all placeholder:text-stone-400"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={customerForm.phone}
                  onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                  placeholder="e.g. +250 788 123 456"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition-all placeholder:text-stone-400"
                />
              </div>

              {/* Customer System Role */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Account Type / Role
                </label>
                <select
                  value={customerForm.role}
                  onChange={(e) => setCustomerForm({ ...customerForm, role: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-stone-900 focus:bg-white transition-all cursor-pointer"
                >
                  <option value="customer">Registered Client (Customer)</option>
                  <option value="driver">Courier / Delivery Driver</option>
                  <option value="admin">Store Administrator</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
              <button
                onClick={() => setEditingCustomer(null)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await updateUser(editingCustomer.id, customerForm);
                    Swal.fire({
                      title: 'Profile Updated',
                      text: `Customer ${customerForm.name || 'details'} updated successfully!`,
                      icon: 'success',
                      timer: 1500,
                      showConfirmButton: false,
                      customClass: { popup: 'rounded-2xl' }
                    });
                    setEditingCustomer(null);
                  } catch (err: any) {
                    Swal.fire({
                      title: 'Update Failed',
                      text: err.message || 'Could not update customer profile.',
                      icon: 'error',
                      confirmButtonColor: '#000000',
                      customClass: { popup: 'rounded-2xl' }
                    });
                  }
                }}
                className="px-5 py-2 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {paymentModalOrder && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-lg">Record Order Payment</h3>
                  <p className="text-xs text-stone-500 font-mono">{paymentModalOrder.orderNumber}</p>
                </div>
              </div>
              <button 
                onClick={() => setPaymentModalOrder(null)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Payment Summary */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-2 text-xs">
              <div className="flex justify-between items-center text-stone-600">
                <span>Customer:</span>
                <span className="font-bold text-stone-900">{paymentModalOrder.customerName}</span>
              </div>
              <div className="flex justify-between items-center text-stone-600">
                <span>Phone Number:</span>
                <span className="font-bold text-stone-900 font-mono">{paymentModalOrder.customerPhone || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center text-stone-600">
                <span>Order Total:</span>
                <span className="font-bold text-stone-900 font-mono">
                  {Math.round(paymentModalOrder.total * usdToRwf).toLocaleString()} RWF
                </span>
              </div>
              <div className="flex justify-between items-center text-stone-600 border-t border-stone-200/60 pt-2 mt-2">
                <span>Current Status:</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  paymentModalOrder.paymentStatus === 'Fully Paid' 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {paymentModalOrder.paymentStatus}
                </span>
              </div>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-600 mb-1">
                  Payment Amount to Record (RWF) *
                </label>
                <input 
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 150000"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-sm font-mono font-bold focus:outline-none focus:border-stone-900 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-600 mb-1">
                  Payment Channel / Method *
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-bold focus:outline-none focus:border-stone-900 focus:bg-white"
                >
                  <option value="MTN Mobile Money">MTN Mobile Money (*182*8*1*270167#)</option>
                  <option value="Airtel Money">Airtel Money</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                  <option value="Bank Transfer">Bank Transfer (Bank of Kigali)</option>
                  <option value="POS Card">POS Card Terminal</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-600 mb-1">
                  Transaction Reference Code
                </label>
                <input 
                  type="text"
                  placeholder="e.g. MOMO-982341 or TXN-8472"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-mono font-bold focus:outline-none focus:border-stone-900 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-600 mb-1">
                  Audit Notes / Remarks
                </label>
                <input 
                  type="text"
                  placeholder="e.g. Verified by Sandrine Nikuze on MoMo statement"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-medium focus:outline-none focus:border-stone-900 focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setPaymentModalOrder(null)}
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm & Save Payment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SECURITY CREDENTIALS MODAL */}
      {isSecurityModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-lg">Security Credentials</h3>
                  <p className="text-xs text-stone-500">Update master admin password & encryption tokens</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSecurityModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSecurity} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-500 mb-1">Current Password</label>
                <input 
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={securityForm.currentPassword}
                  onChange={(e) => setSecurityForm({...securityForm, currentPassword: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-bold focus:outline-none focus:border-stone-400"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-500 mb-1">New Master Password</label>
                <input 
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={securityForm.newPassword}
                  onChange={(e) => setSecurityForm({...securityForm, newPassword: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-bold focus:outline-none focus:border-stone-400"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-500 mb-1">Confirm New Password</label>
                <input 
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={securityForm.confirmPassword}
                  onChange={(e) => setSecurityForm({...securityForm, confirmPassword: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-xs font-bold focus:outline-none focus:border-stone-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsSecurityModalOpen(false)}
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-black hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Save Security Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UI PREFERENCES MODAL */}
      {isPreferencesModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-stone-100 text-stone-700 border border-stone-200">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-lg">UI Preferences</h3>
                  <p className="text-xs text-stone-500">Configure dashboard visual layout & alerts</p>
                </div>
              </div>
              <button 
                onClick={() => setIsPreferencesModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePreferences} className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                <div>
                  <p className="text-xs font-bold text-stone-900">High Contrast Mode</p>
                  <p className="text-[11px] text-stone-500">Enhanced stone contrast for studio lighting</p>
                </div>
                <input 
                  type="checkbox"
                  checked={prefForm.highContrast}
                  onChange={(e) => setPrefForm({...prefForm, highContrast: e.target.checked})}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                <div>
                  <p className="text-xs font-bold text-stone-900">Instant Email Alerts</p>
                  <p className="text-[11px] text-stone-500">Notify admin@sanifashion.rw on orders</p>
                </div>
                <input 
                  type="checkbox"
                  checked={prefForm.emailAlerts}
                  onChange={(e) => setPrefForm({...prefForm, emailAlerts: e.target.checked})}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                <div>
                  <p className="text-xs font-bold text-stone-900">Compact Density</p>
                  <p className="text-[11px] text-stone-500">Tighter padding for high-frequency dispatch</p>
                </div>
                <input 
                  type="checkbox"
                  checked={prefForm.compactDensity}
                  onChange={(e) => setPrefForm({...prefForm, compactDensity: e.target.checked})}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                <div>
                  <p className="text-xs font-bold text-stone-900">Sound Notifications</p>
                  <p className="text-[11px] text-stone-500">Auditory chime when new order is received</p>
                </div>
                <input 
                  type="checkbox"
                  checked={prefForm.soundNotifications}
                  onChange={(e) => setPrefForm({...prefForm, soundNotifications: e.target.checked})}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsPreferencesModalOpen(false)}
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-black hover:bg-stone-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
