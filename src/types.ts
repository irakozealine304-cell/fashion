export interface ProductSize {
  size: string;
  stock: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  verified?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categories?: string[]; // Multiple categories support (e.g. ['Dresses', 'Summer', 'Occasion', 'Party', 'New In'])
  subcategory?: string;
  subcategories?: string[];
  style?: string; // e.g. "Maxi", "Midi", "Mini", "Bodycon", "Slip", "Corset", "Cut-out", "Square Neck", "Ruched"
  colour?: string; // e.g. "Burgundy", "Soft Pink", "Brown Floral", "Black", "Sage Green", "Champagne"
  bodyFit?: string; // e.g. "Regular", "Hourglass", "Tall", "Petite", "Plus / Curvy"
  collection?: string; // e.g. "Summer Edit", "Occasion 2026", "Party Wear"
  price: number; // in USD
  purchasePrice?: number; // purchase / cost price in USD
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  images: string[]; // [0] = primary, [1] = hover secondary, etc.
  sizes: ProductSize[];
  description: string;
  details: {
    fabric: string;
    fit: string;
    care: string;
    delivery: string;
    modelStats?: string;
    shippingAndReturns?: string;
  };
  reviewsList?: ProductReview[];
  isNewArrival?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  isSummer?: boolean;
  isOccasion?: boolean;
  isParty?: boolean;
  stock: number;
  sku: string;
  createdAt: string;
}

export interface CartItem {
  id: string; // unique cart line id (productId + size)
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  size: string;
  quantity: number;
  stock: number;
}

export type OrderStatus =
  | 'Pending Payment'
  | 'Payment Verified'
  | 'Processing'
  | 'Ready for Delivery'
  | 'Assigned to Driver'
  | 'Driver Accepted Assignment'
  | 'Handed to Driver'
  | 'Driver Accepted Package'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus =
  | 'Unpaid'
  | 'Partially Paid'
  | 'Fully Paid'
  | 'Payment Failed'
  | 'Refunded';

export type PaymentChannel =
  | 'MTN Mobile Money'
  | 'Airtel Money'
  | 'Bank Transfer'
  | 'Cash'
  | 'Other';

export type DeliveryStatus =
  | 'Pending'
  | 'Assigned'
  | 'Picked Up'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Completed';

export interface ShippingAddress {
  id?: string;
  fullName: string;
  phone: string;
  email: string;
  province: string;
  district: string;
  sector: string;
  address: string;
  instructions?: string;
  isDefault?: boolean;
}

export interface PaymentLog {
  id: string;
  amountUSD: number;
  amountRWF: number;
  method: PaymentChannel;
  ref: string;
  notes?: string;
  recordedBy: string;
  recordedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. SANI-2026-000123
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  tax: number;
  discountAmount: number;
  total: number;
  amountPaid: number; // accumulated USD paid
  remainingBalance: number; // total - amountPaid
  totalPaidRwf?: number;
  remainingBalanceRwf?: number;
  paymentStatus: PaymentStatus;
  paymentLogs: PaymentLog[];
  paymentChannel?: PaymentChannel;
  paymentRef?: string;
  paymentVerifiedAt?: string;
  orderStatus: OrderStatus;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  deliveryStatus?: DeliveryStatus;
  deliveryAssignedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
  createdAt: string;
  notes?: string;
  timeline: {
    status: OrderStatus | string;
    timestamp: string;
    note?: string;
    actor?: string;
  }[];
}

export interface Driver {
  id: string;
  driverId: string; // e.g. DRV-001
  name: string;
  phone: string;
  email: string;
  vehicleType: string;
  vehiclePlate: string;
  status: 'Active' | 'On Delivery' | 'Off Duty';
  activeDeliveries: number;
  totalDeliveries: number;
  rating: number;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  role: 'customer' | 'admin' | 'driver';
  avatar?: string;
  addresses?: ShippingAddress[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  itemCount: number;
  subcategories: string[];
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  announcementText: string;
  isAnnouncementActive: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  heroBadge: string;
  heroImage: string;
  heroCtaText: string;
  heroSecondaryCtaText: string;
  phonePrimary: string;
  phoneSupport: string;
  emailPrimary: string;
  physicalLocation: string;
  workingHours: string;
  momoMerchantCode: string;
  momoAccountName: string;
  airtelMerchantCode: string;
  airtelAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  rwfRate: number; // e.g. 1320
  standardShippingFeeUSD: number;
  expressShippingFeeUSD: number;
  freeShippingThresholdUSD: number;
  taxRatePercent: number; // e.g. 8
  storeNotice: string;
  isStoreNoticeActive: boolean;
}

export type Currency = 'USD' | 'RWF';

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  userEmail?: string;
  role?: string;
  details?: string;
  timestamp: string;
}
