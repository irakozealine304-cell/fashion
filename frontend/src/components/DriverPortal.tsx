import React, { useState } from 'react';
import { getSafeImageUrl, FB_MAN_AVATAR } from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import {
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  Package,
  ShieldCheck,
  LogOut,
  ArrowRight,
  AlertCircle,
  FileText,
  RotateCw,
  Navigation,
  DollarSign,
  Calendar,
  MessageSquare,
  ExternalLink,
  ChevronRight,
  Check,
  Sparkles,
  Sliders,
  Search,
  ArrowLeft,
  Radio,
  Layers,
  Store,
  CheckCheck
} from 'lucide-react';
import Swal from 'sweetalert2';

export const DriverPortal: React.FC = () => {
  const {
    orders,
    currentUser,
    logout,
    updateOrderStatus,
    drivers,
    updateDriver,
    refreshAllData,
    isRefreshing,
    isWsConnected,
    setActiveView,
    formatPrice,
    usdToRwf
  } = useStore();

  const [activeTab, setActiveTab] = useState<'deliveries' | 'map' | 'cod' | 'profile'>('deliveries');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deliveryProofModal, setDeliveryProofModal] = useState<Order | null>(null);
  const [proofForm, setProofForm] = useState({
    receivedBy: '',
    confirmationCode: '',
    paymentCollected: true,
    cashAmountRWF: '',
    driverNotes: ''
  });
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_transit' | 'completed'>('all');
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [driverStatus, setDriverStatus] = useState<'available' | 'on_trip' | 'offline'>('available');

  // Find driver record matching current user or fallback to first
  const currentDriver =
    drivers.find(
      (d) =>
        d.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
        d.name.toLowerCase() === currentUser?.name?.toLowerCase() ||
        d.phone === currentUser?.phone
    ) || drivers[0];

  // Assigned orders for this driver
  const assignedOrders = orders.filter(
    (o) =>
      o.driverId === currentDriver?.id ||
      o.driverId === currentUser?.id ||
      o.driverPhone === currentDriver?.phone ||
      (currentDriver && o.driverName?.toLowerCase() === currentDriver.name.toLowerCase())
  );

  // Status filtered list
  const filteredOrders = assignedOrders.filter((order) => {
    if (statusFilter === 'pending') {
      return (
        order.orderStatus === 'Assigned to Driver' ||
        order.orderStatus === 'Driver Accepted Assignment' ||
        order.orderStatus === 'Handed to Driver' ||
        order.orderStatus === 'Driver Accepted Package'
      );
    }
    if (statusFilter === 'in_transit') {
      return order.orderStatus === 'Out for Delivery';
    }
    if (statusFilter === 'completed') {
      return order.orderStatus === 'Delivered' || order.orderStatus === 'Completed';
    }
    return true;
  });

  // Calculate totals
  const completedOrders = assignedOrders.filter(
    (o) => o.orderStatus === 'Delivered' || o.orderStatus === 'Completed'
  );
  const totalCODCollected = completedOrders.reduce((sum, o) => {
    return sum + (o.paymentStatus === 'Fully Paid' ? o.total : 0);
  }, 0);

  const handleAcceptAssignment = async (order: Order) => {
    if (isActionLoading) return;
    setIsActionLoading(true);
    try {
      const ok = await updateOrderStatus(
        order.id,
        'Driver Accepted Assignment',
        `Driver ${currentDriver?.name || 'Courier'} accepted dispatch task. Heading to SANI Boutique for pickup.`
      );
      if (ok) {
        Swal.fire({
          icon: 'success',
          title: 'Assignment Accepted',
          text: `You have accepted order ${order.orderNumber}. Please proceed to SANI Boutique dispatch bay.`,
          timer: 1800,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl font-sans' }
        });
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleAcceptPackage = async (order: Order) => {
    if (isActionLoading) return;
    setIsActionLoading(true);
    try {
      const ok = await updateOrderStatus(
        order.id,
        'Driver Accepted Package',
        `Driver ${currentDriver?.name || 'Courier'} verified garment package, inspected security seals, and accepted custody.`
      );
      if (ok) {
        setSelectedOrder(null);
        Swal.fire({
          icon: 'success',
          title: 'Package Handover Verified',
          text: 'You have formally verified and taken custody of the couture garments. Ready for departure.',
          timer: 2000,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl font-sans' }
        });
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleStartDelivery = async (order: Order) => {
    if (isActionLoading) return;
    setIsActionLoading(true);
    try {
      const ok = await updateOrderStatus(
        order.id,
        'Out for Delivery',
        `Driver departed SANI Boutique. In-transit to ${order.shippingAddress.district}, ${order.shippingAddress.sector}.`
      );
      if (ok) {
        setDriverStatus('on_trip');
        Swal.fire({
          icon: 'success',
          title: 'Trip Started: Out for Delivery',
          text: `Client ${order.customerName} has been notified via live tracking. Drive safely!`,
          timer: 2000,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl font-sans' }
        });
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryProofModal || isActionLoading) return;
    setIsActionLoading(true);

    try {
      const note = `Delivered successfully to ${proofForm.receivedBy || deliveryProofModal.customerName}. PIN: ${proofForm.confirmationCode || 'Verified'}. Notes: ${proofForm.driverNotes || 'Signed and accepted'}`;
      const ok = await updateOrderStatus(deliveryProofModal.id, 'Delivered', note);

      if (ok) {
        setDeliveryProofModal(null);
        setProofForm({
          receivedBy: '',
          confirmationCode: '',
          paymentCollected: true,
          cashAmountRWF: '',
          driverNotes: ''
        });
        setDriverStatus('available');

        Swal.fire({
          icon: 'success',
          title: 'Delivery Completed & Logged!',
          text: `Proof of delivery recorded. Customer order ${deliveryProofModal.orderNumber} is marked Delivered.`,
          confirmButtonColor: '#000000',
          customClass: { popup: 'rounded-2xl font-sans' }
        });
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-stone-100 flex flex-col font-sans selection:bg-[#ea580c] selection:text-white">
      {/* 1. TOP DEDICATED DRIVER BAR */}
      <header className="sticky top-0 z-40 bg-[#161922] border-b border-stone-800/80 px-4 sm:px-6 py-3.5 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Branding & Driver Profile */}
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl overflow-hidden border border-amber-500/40 bg-stone-900 p-0.5 shadow-md flex-shrink-0">
                <img
                  src={FB_MAN_AVATAR}
                  alt="Driver Profile"
                  className="w-full h-full object-cover rounded-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FB_MAN_AVATAR;
                  }}
                />
              </div>
              <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#161922] ${
                driverStatus === 'available' ? 'bg-emerald-500' : driverStatus === 'on_trip' ? 'bg-amber-500' : 'bg-stone-500'
              }`}></span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-white uppercase font-sans">
                  SANI Logistics Dispatch
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Driver Console
                </span>
              </div>
              <p className="text-xs text-stone-400">
                {currentDriver?.name || 'Courier Agent'} • {currentDriver?.vehicleType || 'Motorbike Express'} ({currentDriver?.vehiclePlate || 'RAD 312 K'})
              </p>
            </div>
          </div>

          {/* Right: Status Switcher, Live WebSocket, Refresh & Actions */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* Live WebSocket Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900/90 border border-stone-800 text-[11px] font-bold">
              <span className={`w-2 h-2 rounded-full ${isWsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
              <span className={isWsConnected ? 'text-emerald-400' : 'text-amber-400'}>
                {isWsConnected ? 'Live Dispatch Synced' : 'Reconnecting...'}
              </span>
            </div>

            {/* Status Switcher */}
            <div className="flex items-center bg-stone-900 border border-stone-800 rounded-xl p-0.5 text-xs font-bold">
              <button
                onClick={() => setDriverStatus('available')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  driverStatus === 'available' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Available
              </button>
              <button
                onClick={() => setDriverStatus('on_trip')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  driverStatus === 'on_trip' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                On Trip
              </button>
            </div>

            {/* Global Refresh Button */}
            <button
              onClick={() => {
                refreshAllData();
                Swal.fire({
                  icon: 'info',
                  title: 'Dispatches Refreshed',
                  text: 'Loaded latest orders, status updates, and customer delivery notes.',
                  timer: 1200,
                  showConfirmButton: false,
                  customClass: { popup: 'rounded-2xl font-sans' }
                });
              }}
              disabled={isRefreshing}
              className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Refresh all delivery assignments"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Switch to Boutique View */}
            <button
              onClick={() => setActiveView('home')}
              className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Switch to customer storefront"
            >
              <Store className="w-3.5 h-3.5 text-[#ea580c]" />
              <span className="hidden sm:inline">Boutique</span>
            </button>

            {/* Logout */}
            <button
              onClick={() => logout()}
              className="p-2 bg-stone-900 hover:bg-rose-950/60 text-stone-400 hover:text-rose-400 border border-stone-800 rounded-xl text-xs transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN DRIVER DASHBOARD CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-[#161922] p-4 sm:p-5 rounded-2xl border border-stone-800 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-stone-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Active Queue</span>
              <Package className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-white">{assignedOrders.length}</p>
            <p className="text-[11px] text-stone-400">
              {assignedOrders.filter(o => o.orderStatus === 'Out for Delivery').length} In-Transit now
            </p>
          </div>

          <div className="bg-[#161922] p-4 sm:p-5 rounded-2xl border border-stone-800 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-stone-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Completed Drops</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-400">
              {completedOrders.length + (currentDriver?.totalDeliveries || 42)}
            </p>
            <p className="text-[11px] text-stone-400">100% On-time delivery rate</p>
          </div>

          <div className="bg-[#161922] p-4 sm:p-5 rounded-2xl border border-stone-800 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-stone-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Collected COD</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
              {formatPrice(totalCODCollected)}
            </p>
            <p className="text-[11px] text-stone-400">
              ~{(usdToRwf(totalCODCollected)).toLocaleString()} RWF in wallet
            </p>
          </div>

          <div className="bg-[#161922] p-4 sm:p-5 rounded-2xl border border-stone-800 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-stone-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Driver Rating</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-white">★ {currentDriver?.rating || 4.9}</p>
            <p className="text-[11px] text-emerald-400 font-bold">Kigali Zone: Nyarutarama / Kacyiru</p>
          </div>
        </div>

        {/* Navigation Tabs for Driver Console */}
        <div className="bg-[#161922] p-1.5 rounded-2xl border border-stone-800 flex items-center gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('deliveries')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'deliveries'
                ? 'bg-[#ea580c] text-white shadow-md'
                : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Delivery Assignments ({assignedOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-[#ea580c] text-white shadow-md'
                : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>Kigali Route & GPS</span>
          </button>

          <button
            onClick={() => setActiveTab('cod')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'cod'
                ? 'bg-[#ea580c] text-white shadow-md'
                : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Cash on Delivery (COD)</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#ea580c] text-white shadow-md'
                : 'text-stone-400 hover:text-white hover:bg-stone-800/60'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Vehicle & Courier Profile</span>
          </button>
        </div>

        {/* TAB 1: DELIVERIES QUEUE */}
        {activeTab === 'deliveries' && (
          <div className="space-y-4">
            {/* Filter Pills & Refresh Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#161922] p-4 rounded-2xl border border-stone-800">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'all'
                      ? 'bg-white text-black'
                      : 'bg-stone-900 text-stone-400 hover:text-white'
                  }`}
                >
                  All ({assignedOrders.length})
                </button>
                <button
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'pending'
                      ? 'bg-amber-500 text-black'
                      : 'bg-stone-900 text-stone-400 hover:text-white'
                  }`}
                >
                  Pending Pickup ({assignedOrders.filter(o => o.orderStatus !== 'Out for Delivery' && o.orderStatus !== 'Delivered' && o.orderStatus !== 'Completed').length})
                </button>
                <button
                  onClick={() => setStatusFilter('in_transit')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'in_transit'
                      ? 'bg-blue-500 text-white'
                      : 'bg-stone-900 text-stone-400 hover:text-white'
                  }`}
                >
                  Out for Delivery ({assignedOrders.filter(o => o.orderStatus === 'Out for Delivery').length})
                </button>
                <button
                  onClick={() => setStatusFilter('completed')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'completed'
                      ? 'bg-emerald-500 text-black'
                      : 'bg-stone-900 text-stone-400 hover:text-white'
                  }`}
                >
                  Completed ({completedOrders.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => refreshAllData()}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-stone-800 transition-colors cursor-pointer"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
                  <span>Refresh Tasks</span>
                </button>
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="bg-[#161922] p-12 text-center rounded-2xl border border-stone-800 space-y-3">
                <div className="w-14 h-14 bg-stone-900 rounded-2xl flex items-center justify-center mx-auto text-stone-500 border border-stone-800">
                  <Truck className="w-7 h-7" />
                </div>
                <h4 className="text-white font-bold text-base">No Assigned Parcels in this Filter</h4>
                <p className="text-stone-400 text-xs max-w-md mx-auto">
                  New couture orders dispatched to your vehicle by the SANI Boutique desk will appear here instantly in real-time.
                </p>
                <button
                  onClick={() => refreshAllData()}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-bold rounded-xl border border-stone-800 transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Check for New Assignments</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const isAssigned = order.orderStatus === 'Assigned to Driver';
                  const isAcceptedAssignment = order.orderStatus === 'Driver Accepted Assignment';
                  const isHandedOver = order.orderStatus === 'Handed to Driver';
                  const isAcceptedPackage = order.orderStatus === 'Driver Accepted Package';
                  const isOutForDelivery = order.orderStatus === 'Out for Delivery';
                  const isDeliveredOrCompleted =
                    order.orderStatus === 'Delivered' || order.orderStatus === 'Completed';

                  return (
                    <div
                      key={order.id}
                      className="bg-[#161922] rounded-2xl border border-stone-800/80 p-5 sm:p-6 shadow-md hover:border-stone-700 transition-all space-y-5"
                    >
                      {/* Top Header inside Card */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800/80">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-mono font-black text-white">{order.orderNumber}</span>
                          <span
                            className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                              isDeliveredOrCompleted
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : isOutForDelivery
                                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 animate-pulse'
                                : isHandedOver
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-stone-800 text-stone-300 border border-stone-700'
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
                          <Clock className="w-3.5 h-3.5 text-stone-500" />
                          <span>{order.createdAt}</span>
                        </div>
                      </div>

                      {/* Content Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        {/* Customer Column */}
                        <div className="bg-stone-900/60 p-4 rounded-xl border border-stone-800 space-y-2">
                          <p className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Client Recipient</p>
                          <p className="text-sm font-bold text-white">{order.customerName}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <a
                              href={`tel:${order.customerPhone}`}
                              className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Call {order.customerPhone}</span>
                            </a>
                            <a
                              href={`https://wa.me/${order.customerPhone?.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>

                        {/* Location Column */}
                        <div className="bg-stone-900/60 p-4 rounded-xl border border-stone-800 space-y-2">
                          <p className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Drop-Off Destination</p>
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-white">
                                {order.shippingAddress.district}, {order.shippingAddress.sector}
                              </p>
                              <p className="text-stone-400 text-[11px]">{order.shippingAddress.address}</p>
                            </div>
                          </div>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${order.shippingAddress.address}, ${order.shippingAddress.sector}, ${order.shippingAddress.district}, Kigali Rwanda`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-bold pt-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open in Google Maps GPS</span>
                          </a>
                        </div>

                        {/* Order & Payment Summary */}
                        <div className="bg-stone-900/60 p-4 rounded-xl border border-stone-800 space-y-2">
                          <p className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Garments & Value</p>
                          <p className="font-bold text-white">
                            {order.items.length} {order.items.length === 1 ? 'Garment Bag' : 'Garment Bags'} ({formatPrice(order.total)})
                          </p>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-stone-400">Payment:</span>
                            <span className={`font-bold ${order.paymentStatus === 'Fully Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {order.paymentStatus === 'Fully Paid' ? '✓ Paid Online' : 'Cash On Delivery (Collect)'}
                            </span>
                          </div>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="w-full py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-lg text-[11px] transition-colors cursor-pointer"
                          >
                            Inspect Garment Details
                          </button>
                        </div>
                      </div>

                      {/* Special Gate Instructions */}
                      {order.shippingAddress.instructions && (
                        <div className="bg-amber-950/30 border border-amber-700/40 text-amber-200 px-4 py-2.5 rounded-xl text-xs flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-amber-300">Gate Instructions:</strong> {order.shippingAddress.instructions}
                          </span>
                        </div>
                      )}

                      {/* ACTION WORKFLOW BUTTONS */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-stone-400">
                          {isAssigned && '👉 Step 1: Confirm acceptance to start pickup route'}
                          {isAcceptedAssignment && '👉 Step 2: Proceed to SANI Boutique front desk for bag sealing'}
                          {isHandedOver && '👉 Step 3: Inspect items and confirm custody'}
                          {isAcceptedPackage && '👉 Step 4: Ready to depart for client delivery'}
                          {isOutForDelivery && '👉 Step 5: In-transit to client destination'}
                          {isDeliveredOrCompleted && '✓ Completed and verified'}
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Step 1: Accept Assignment */}
                          {isAssigned && (
                            <button
                              onClick={() => handleAcceptAssignment(order)}
                              disabled={isActionLoading}
                              className="px-5 py-2.5 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2"
                            >
                              <span>Accept Task</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          )}

                          {/* Step 2: Handover package inspection */}
                          {isHandedOver && (
                            <button
                              onClick={() => setSelectedOrder(order)}
                              disabled={isActionLoading}
                              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2 animate-bounce"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Verify & Accept Custody</span>
                            </button>
                          )}

                          {/* Step 3: Start Departure */}
                          {(isAcceptedPackage || order.orderStatus === 'Driver Accepted Package') && (
                            <button
                              onClick={() => handleStartDelivery(order)}
                              disabled={isActionLoading}
                              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2"
                            >
                              <Truck className="w-4 h-4" />
                              <span>Start Trip (Out for Delivery)</span>
                            </button>
                          )}

                          {/* Step 4: Wait for Customer to Confirm Delivery */}
                          {isOutForDelivery && (
                            <div className="px-4 py-2 bg-stone-900 border border-stone-800 rounded-xl">
                              <p className="text-xs text-stone-400 font-medium flex items-center gap-2">
                                <Clock className="w-4 h-4 text-amber-500" />
                                <span>Waiting for customer to confirm receipt in their app.</span>
                              </p>
                            </div>
                          )}

                          {isDeliveredOrCompleted && (
                            <span className="px-4 py-2 bg-emerald-950/40 text-emerald-400 border border-emerald-800/60 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                              <CheckCheck className="w-4 h-4" />
                              <span>Delivery Complete</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KIGALI MAP & ROUTE PLANNER */}
        {activeTab === 'map' && (
          <div className="bg-[#161922] rounded-2xl border border-stone-800 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-amber-400" />
                  <span>Kigali Courier Route Simulation & Active GPS Stops</span>
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Real-time routing between SANI Haute Couture Boutique and customer residential drop-offs.
                </p>
              </div>
              <button
                onClick={() => refreshAllData()}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-bold rounded-xl border border-stone-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Recalculate Route</span>
              </button>
            </div>

            {/* Visual Route Stops */}
            <div className="space-y-4">
              {/* Origin */}
              <div className="p-4 bg-stone-900/90 rounded-2xl border border-amber-500/30 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm shrink-0 border border-amber-500/40">
                  HQ
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm">SANI Fashion Haute Couture Hub (Origin)</h4>
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[10px] font-bold rounded-md">
                      Boutique Hub
                    </span>
                  </div>
                  <p className="text-xs text-stone-400">KG 13 Ave, Nyarutarama / Kimihurura, Kigali Rwanda</p>
                  <p className="text-[11px] text-stone-500">Boutique Dispatch Hotline: +250 789 270 167 (SANDRINE NIKUZE)</p>
                </div>
              </div>

              {/* Stops for each active delivery */}
              {assignedOrders.length === 0 ? (
                <div className="p-8 text-center bg-stone-900/40 rounded-2xl border border-stone-800 text-stone-400 text-xs">
                  No active route stops pending.
                </div>
              ) : (
                assignedOrders.map((order, idx) => (
                  <div
                    key={order.id}
                    className="p-4 bg-stone-900/60 rounded-2xl border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm shrink-0 border border-blue-500/40">
                        #{idx + 1}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-sm">
                            {order.customerName} ({order.orderNumber})
                          </h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 font-bold">
                            {order.orderStatus}
                          </span>
                        </div>
                        <p className="text-xs text-stone-300">
                          {order.shippingAddress.district}, {order.shippingAddress.sector} • {order.shippingAddress.address}
                        </p>
                        <p className="text-[11px] text-stone-400 font-mono">Contact: {order.customerPhone}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${order.shippingAddress.address}, ${order.shippingAddress.sector}, Kigali Rwanda`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Navigate GPS</span>
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CASH ON DELIVERY (COD) & EARNINGS */}
        {activeTab === 'cod' && (
          <div className="bg-[#161922] rounded-2xl border border-stone-800 p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-400" />
                <span>Cash on Delivery (COD) Collections & Courier Wallet</span>
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                Summary of all cash received at client drop-off points and pending remittance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-[10px] font-bold uppercase text-stone-400">Total COD Collected</p>
                <p className="text-2xl font-black text-amber-400">{formatPrice(totalCODCollected)}</p>
                <p className="text-[11px] text-stone-500">~{(usdToRwf(totalCODCollected)).toLocaleString()} RWF</p>
              </div>
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-[10px] font-bold uppercase text-stone-400">Trip Allowance / Commission</p>
                <p className="text-2xl font-black text-emerald-400">
                  {(completedOrders.length * 3000).toLocaleString()} RWF
                </p>
                <p className="text-[11px] text-stone-500">3,000 RWF per completed drop</p>
              </div>
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-[10px] font-bold uppercase text-stone-400">Remittance Status</p>
                <p className="text-xl font-bold text-white">Settled with Boutique</p>
                <p className="text-[11px] text-emerald-400 font-bold">✓ Zero outstanding deficit</p>
              </div>
            </div>

            {/* Table of Orders with Cash Collection */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-800 text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-3">Order Number</th>
                    <th className="pb-3">Client</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Value</th>
                    <th className="pb-3">Payment Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/60">
                  {assignedOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-stone-900/40">
                      <td className="py-3 font-mono font-bold text-white">{o.orderNumber}</td>
                      <td className="py-3 text-stone-300">{o.customerName}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md bg-stone-800 text-stone-300 text-[10px] font-bold">
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 font-mono font-bold text-white">{formatPrice(o.total)}</td>
                      <td className="py-3">
                        <span className={`font-bold ${o.paymentStatus === 'Fully Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {o.paymentStatus === 'Fully Paid' ? 'Pre-Paid Online' : 'Cash On Delivery'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DRIVER PROFILE & VEHICLE */}
        {activeTab === 'profile' && (
          <div className="bg-[#161922] rounded-2xl border border-stone-800 p-6 space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-stone-800">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center text-xl font-bold">
                {currentDriver?.name?.substring(0, 2) || 'CR'}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{currentDriver?.name || 'Courier Agent'}</h3>
                <p className="text-xs text-stone-400 font-mono">ID: {currentDriver?.id || 'DRV-SANI-01'}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  Certified SANI Logistics Courier
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-stone-400 text-[10px] font-bold uppercase">Vehicle Plate & Registration</p>
                <p className="text-base font-bold text-white font-mono">{currentDriver?.vehiclePlate || 'RAD 312 K'}</p>
              </div>
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-stone-400 text-[10px] font-bold uppercase">Vehicle Type</p>
                <p className="text-base font-bold text-white">{currentDriver?.vehicleType || 'Motorbike Express'}</p>
              </div>
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-stone-400 text-[10px] font-bold uppercase">Direct Phone Hotline</p>
                <p className="text-base font-bold text-white font-mono">{currentDriver?.phone || '+250 788 000 111'}</p>
              </div>
              <div className="bg-stone-900 p-4 rounded-xl border border-stone-800 space-y-1">
                <p className="text-stone-400 text-[10px] font-bold uppercase">Assigned Hub Zone</p>
                <p className="text-base font-bold text-white">Kigali Metropolitan (Nyarutarama HQ)</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL 1: GARMENT PACKAGE BRIEFING & VERIFICATION */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#161922] text-stone-100 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-800">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">Courier Garment Inspection Briefing</h3>
                <p className="text-xs text-stone-400 font-mono">Order {selectedOrder.orderNumber}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-stone-900 rounded-2xl border border-stone-800 space-y-2">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">Recipient & Destination</h4>
                <div className="grid grid-cols-2 gap-2 text-stone-300">
                  <p>
                    <b className="text-white">Name:</b> {selectedOrder.customerName}
                  </p>
                  <p>
                    <b className="text-white">Phone:</b> {selectedOrder.customerPhone}
                  </p>
                  <p className="col-span-2">
                    <b className="text-white">Address:</b> {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.sector}, {selectedOrder.shippingAddress.district}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-stone-900 rounded-2xl border border-stone-800 space-y-2">
                <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
                  Garment Items in Parcel ({selectedOrder.items.length})
                </h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-stone-950 p-2.5 rounded-xl border border-stone-800"
                    >
                      <div className="flex items-center gap-3">
                        <img src={getSafeImageUrl(it.image)} alt={it.name} className="w-10 h-10 object-cover rounded-lg" />
                        <div>
                          <p className="font-bold text-white">{it.name}</p>
                          <p className="text-[10px] text-stone-400">
                            Size: {it.size} • Qty: {it.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-white">{formatPrice(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Close
                </button>
                {selectedOrder.orderStatus === 'Handed to Driver' && (
                  <button
                    onClick={() => handleAcceptPackage(selectedOrder)}
                    className="flex-1 py-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xl transition-colors cursor-pointer shadow-md"
                  >
                    Accept & Confirm Custody
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PROOF OF DELIVERY CAPTURE */}
      {deliveryProofModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#161922] text-stone-100 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-stone-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <div>
                <h3 className="text-lg font-bold text-white">Log Proof of Delivery</h3>
                <p className="text-xs text-stone-400 font-mono">Order {deliveryProofModal.orderNumber}</p>
              </div>
              <button
                onClick={() => setDeliveryProofModal(null)}
                className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">
                  Recipient Name / Signer *
                </label>
                <input
                  type="text"
                  required
                  value={proofForm.receivedBy}
                  onChange={(e) => setProofForm({ ...proofForm, receivedBy: e.target.value })}
                  placeholder="e.g., Aline Irakoze"
                  className="w-full p-3 bg-stone-900 border border-stone-800 rounded-xl text-white font-bold focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">
                  Verification / Delivery PIN
                </label>
                <input
                  type="text"
                  value={proofForm.confirmationCode}
                  onChange={(e) => setProofForm({ ...proofForm, confirmationCode: e.target.value })}
                  placeholder="e.g., 4920"
                  className="w-full p-3 bg-stone-900 border border-stone-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div className="p-3 bg-stone-900 rounded-xl border border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Cash Collected on Drop:</span>
                  <span className="font-mono font-bold text-amber-400">
                    {deliveryProofModal.paymentStatus === 'Fully Paid'
                      ? 'Pre-Paid Online ($0 due)'
                      : `${formatPrice(deliveryProofModal.total)} (~${usdToRwf(deliveryProofModal.total).toLocaleString()} RWF)`}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Driver Drop Notes</label>
                <textarea
                  rows={2}
                  value={proofForm.driverNotes}
                  onChange={(e) => setProofForm({ ...proofForm, driverNotes: e.target.value })}
                  placeholder="e.g., Handed package directly at the front gate."
                  className="w-full p-3 bg-stone-900 border border-stone-800 rounded-xl text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setDeliveryProofModal(null)}
                  className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  {isActionLoading ? 'Submitting...' : 'Confirm Delivery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
