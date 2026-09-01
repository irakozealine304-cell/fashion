import React, { useState } from 'react';
import { getSafeImageUrl } from '../lib/utils';
import {
  CheckCircle,
  Copy,
  Phone,
  ArrowRight,
  ShoppingBag,
  Clock,
  ShieldCheck,
  CreditCard,
  Building,
  Smartphone,
  ExternalLink,
  Truck,
  Check,
  AlertCircle,
  RotateCw,
  Package,
  MessageSquare,
  Sparkles,
  User,
  MapPin,
  CheckCircle2,
  Send,
  Printer
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';

export const OrderConfirmationPage: React.FC = () => {
  const {
    activeOrder,
    orders,
    formatPrice,
    usdToRwf,
    setActiveView,
    storeSettings,
    isWsConnected,
    isRefreshing,
    refreshAllData,
    updateOrderStatus
  } = useStore();

  const [copied, setCopied] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // If activeOrder is not set, fallback to the latest order in state
  const order = activeOrder || orders[0];

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="text-sm font-semibold text-neutral-800">No active order ticket found.</p>
        <button
          onClick={() => setActiveView('shop')}
          className="mt-4 px-6 py-2.5 bg-black text-white text-xs uppercase font-bold"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const handleCopyOrderNumber = () => {
    navigator.clipboard?.writeText(order.orderNumber);
    setCopied(true);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Order #${order.orderNumber} copied!`,
      showConfirmButton: false,
      timer: 2000
    });
    setTimeout(() => setCopied(false), 3000);
  };

  const handleMarkAsPackaged = async () => {
    if (isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      const targetStatus = (order.orderStatus === 'Assigned to Driver' || order.orderStatus === 'Driver Accepted Assignment') 
        ? 'Driver Accepted Package' 
        : 'Ready for Delivery';
      const note = `Garments verified, sealed in luxury SANI boutique garment bag, and marked ready for courier dispatch.`;
      const ok = await updateOrderStatus(order.id, targetStatus, note);
      if (ok) {
        Swal.fire({
          icon: 'success',
          title: 'Order Marked as Packaged! 📦',
          text: `Garment package for order #${order.orderNumber} is sealed and ready for courier handover.`,
          confirmButtonColor: '#000000',
          customClass: { popup: 'rounded-2xl' }
        });
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const isPackaged = ['Ready for Delivery', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus);
  const isDriverAssigned = Boolean(order.driverId || order.driverName);
  const isDriverAccepted = ['Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus);

  const cleanDriverPhone = order.driverPhone ? order.driverPhone.replace(/[^0-9+]/g, '') : '';
  const waDriverPhone = cleanDriverPhone.replace('+', '');
  const waDriverMessage = encodeURIComponent(
    `Hello ${order.driverName || 'Courier'}, I am following up on my SANI order #${order.orderNumber}. Destination: ${order.shippingAddress?.district || 'Kigali'}, ${order.shippingAddress?.sector || ''}.`
  );

  const totalRwf = usdToRwf(order.total);
  const paidRwf = usdToRwf(order.amountPaid || 0);
  const remainingRwf = usdToRwf(order.remainingBalance ?? (order.total - (order.amountPaid || 0)));

  // Pipeline step definitions for customer tracking
  const pipelineSteps = [
    {
      id: 'placed',
      title: 'Order Placed',
      subtitle: 'Recorded in Kigali registry',
      activeCondition: ['Pending Payment', 'Payment Verified', 'Processing', 'Ready for Delivery', 'Assigned to Driver', 'Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus),
      completedCondition: true,
      icon: ShoppingBag
    },
    {
      id: 'payment',
      title: 'Payment Verified',
      subtitle: order.paymentStatus === 'Fully Paid' ? 'Fully Settled' : order.paymentStatus === 'Partially Paid' ? 'Deposit Confirmed' : 'Awaiting Review',
      activeCondition: ['Payment Verified', 'Processing', 'Ready for Delivery', 'Assigned to Driver', 'Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus) || order.amountPaid > 0,
      completedCondition: ['Payment Verified', 'Processing', 'Ready for Delivery', 'Assigned to Driver', 'Driver Accepted Assignment', 'Driver Accepted Package', 'Handed to Driver', 'Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus) || order.paymentStatus === 'Fully Paid',
      icon: CreditCard
    },
    {
      id: 'packaged',
      title: 'Packaged & Sealed',
      subtitle: isPackaged ? 'Luxury Garment Bag Sealed' : 'Packaging in Progress',
      activeCondition: isPackaged || order.orderStatus === 'Processing',
      completedCondition: isPackaged,
      icon: Package
    },
    {
      id: 'driver',
      title: 'Driver Accepted',
      subtitle: isDriverAccepted ? (order.driverName ? `${order.driverName} Accepted` : 'Courier Allocated') : isDriverAssigned ? 'Courier Assigned' : 'Awaiting Dispatch',
      activeCondition: isDriverAssigned || isDriverAccepted,
      completedCondition: isDriverAccepted,
      icon: Truck
    },
    {
      id: 'transit',
      title: 'Out for Delivery',
      subtitle: order.orderStatus === 'Out for Delivery' ? 'En Route Across Kigali' : 'Dispatch Bay Transfer',
      activeCondition: ['Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus),
      completedCondition: ['Delivered', 'Completed'].includes(order.orderStatus),
      icon: MapPin
    },
    {
      id: 'delivered',
      title: 'Delivered & Complete',
      subtitle: order.orderStatus === 'Completed' ? 'Order Fulfilled & Closed' : order.orderStatus === 'Delivered' ? 'Handover Confirmed' : 'Final Destination',
      activeCondition: ['Delivered', 'Completed'].includes(order.orderStatus),
      completedCondition: ['Delivered', 'Completed'].includes(order.orderStatus),
      icon: CheckCircle2
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* CELEBRATION HEADER */}
      <div className="text-center space-y-3 pb-8 border-b border-neutral-200">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
          <CheckCircle className="w-9 h-9" />
        </div>
        <span className="font-brand text-xs tracking-[0.3em] text-neutral-500 uppercase">
          {storeSettings.storeName}
        </span>
        <h1 className="font-serif-luxury text-3xl sm:text-4xl font-medium text-neutral-950 uppercase">
          ORDER TICKET GENERATED
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto font-light">
          Your order has been officially recorded in the Kigali Seller registry. Follow the payment verification steps below to dispatch your courier.
        </p>

        {/* Real-Time WebSocket & Refresh Bar */}
        <div className="pt-2 flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
            <span className={`w-2 h-2 rounded-full ${isWsConnected ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></span>
            <span>{isWsConnected ? 'Live Order Tracking Stream Active' : 'Connecting to Dispatch...'}</span>
          </div>

          <button
            onClick={async () => {
              await refreshAllData();
              Swal.fire({
                icon: 'success',
                title: 'Order Status Refreshed',
                text: 'Synced payment confirmation and courier assignment with Kigali registry.',
                timer: 1200,
                showConfirmButton: false,
                customClass: { popup: 'rounded-2xl font-sans' }
              });
            }}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-full text-xs font-bold transition-all cursor-pointer"
            title="Refresh order ticket status"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#d8611b]' : 'text-neutral-600'}`} />
            <span>Refresh Status</span>
          </button>
        </div>
      </div>

      {/* IREMBO-STYLE PROFESSIONAL PENDING APPROVAL & VERIFICATION STATUS BANNER */}
      {(order.paymentStatus === 'Unpaid' || order.paymentStatus === 'Partially Paid' || order.orderStatus === 'Pending Payment') && (
        <div className="mt-8 bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-xs uppercase tracking-widest text-amber-950">
                OFFICIAL STATUS: PENDING ADMINISTRATIVE APPROVAL & VERIFICATION
              </h3>
              <p className="text-xs text-amber-800 leading-relaxed">
                This transaction and order ticket are currently locked in the Sani Fashion operations queue for payment reconciliation. Further modifications or cancellations are disabled until administrative approval is officially granted.
              </p>
              <div className="pt-2 flex items-center gap-2 text-[11px] font-bold text-amber-900">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span>System Connection: Securely Linked to Kigali Dispatch Registry</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KEY ORDER IDENTIFIER CARD */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-neutral-900 text-white p-6 sm:p-8 rounded-2xl shadow-xl">
        {/* Order Number */}
        <div className="space-y-1 sm:border-r border-neutral-800 pr-4">
          <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider block">
            Order Reference
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-base sm:text-lg font-bold tracking-wider text-amber-300">
              {order.orderNumber}
            </span>
            <button
              onClick={handleCopyOrderNumber}
              className="p-1.5 hover:bg-neutral-800 rounded-md transition-colors text-neutral-300 hover:text-white"
              title="Copy Order Number"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
          {copied && <span className="text-[10px] text-emerald-400 font-semibold">Copied to clipboard!</span>}
        </div>

        {/* Total Amount & Balance */}
        <div className="space-y-1 sm:border-r border-neutral-800 pr-4">
          <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider block">
            Total Due & Balance
          </span>
          <p className="text-xl sm:text-2xl font-bold text-white">
            {formatPrice(order.total)}
          </p>
          <p className="text-xs text-neutral-400 font-mono">
            ≈ {totalRwf.toLocaleString()} RWF
          </p>
        </div>

        {/* Current Order & Payment Status */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider block">
            Status Breakdown
          </span>
          <div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold uppercase rounded-full ${
                order.paymentStatus === 'Fully Paid'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : order.paymentStatus === 'Partially Paid'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-red-500/20 text-red-300 border border-red-500/40'
              }`}
            >
              {order.paymentStatus.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* OFFICIAL SANI FASHION BOUTIQUE COMPANY SALES RECEIPT */}
      <div className="mt-8 bg-white border-2 border-stone-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-md print:shadow-none print:border-none print:p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/sani.JPG"
              alt="Sani Boutique Logo"
              className="w-12 h-12 rounded-full border-2 border-amber-400 object-cover shadow-sm flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black tracking-wider uppercase text-stone-900 font-serif">
                  SANI FASHION BOUTIQUE
                </h2>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                  ✓ OFFICIAL SALES RECEIPT
                </span>
              </div>
              <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">
                BOUTIQUE TAX INVOICE & RECEIPT
              </p>
            </div>
          </div>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-stone-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-auto print:hidden"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* Authentic Company Document Box */}
        <div className="bg-[#fafafa] border border-stone-300 rounded-xl p-5 font-mono text-[11px] sm:text-xs text-stone-900 leading-relaxed space-y-4">
          <div className="text-center border-b border-dashed border-stone-400 pb-3 space-y-1">
            <img
              src="/sani.JPG"
              alt="Sani Boutique"
              className="w-16 h-16 rounded-full border-2 border-amber-400 object-cover shadow-md mx-auto mb-2"
            />
            <h2 className="font-black text-base tracking-wide uppercase text-stone-950 font-serif">SANI FASHION BOUTIQUE LTD</h2>
            <p className="text-[11px] text-stone-600 font-sans font-medium">Haute Couture & Luxury Fashion</p>
            <p className="text-[10px] text-stone-500">Kimironko Commercial Center, Gasabo, Kigali - Rwanda</p>
            <p className="text-[10px] text-stone-500">TEL: +250 789 270 167 (SANDRINE NIKUZE) | EMAIL: sales@sanifashion.rw</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] sm:text-[11px] border-b border-dashed border-stone-400 pb-3">
            <div>
              <span className="text-stone-500">RECEIPT NO:</span> <b className="text-stone-900">INV-SANI-{order.orderNumber}</b>
            </div>
            <div>
              <span className="text-stone-500">DATE & TIME:</span> <b>{order.createdAt}</b>
            </div>
            <div>
              <span className="text-stone-500">LOCATION:</span> <b>Kigali Main Store</b>
            </div>
            <div>
              <span className="text-stone-500">DOCUMENT TYPE:</span> <b className="text-emerald-700">OFFICIAL COMPANY SALES RECEIPT</b>
            </div>
          </div>

          <div className="border-b border-dashed border-stone-400 pb-3 space-y-1 text-[10px] sm:text-[11px]">
            <p className="font-bold uppercase text-stone-700">CLIENT / BUYER DETAILS:</p>
            <p>NAME: <b>{order.shippingAddress?.fullName || order.customerName || order.shippingAddress?.phone || order.customerPhone || 'Customer'}</b></p>
            <p>PHONE: <b>{order.shippingAddress?.phone || order.customerPhone || 'N/A'}</b></p>
            <p>DELIVERY LOCATION: <b>{order.shippingAddress?.district || 'Kigali City'}, {order.shippingAddress?.sector || 'Gasabo'}</b></p>
          </div>

          {/* ITEM TABLE */}
          <div className="overflow-x-auto border-b border-dashed border-stone-400 pb-3">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-stone-300 text-stone-500 text-[9px] uppercase">
                  <th className="py-1">ITEM</th>
                  <th className="py-1 text-center">QTY</th>
                  <th className="py-1 text-right">UNIT PRICE</th>
                  <th className="py-1 text-right">TAX RATE</th>
                  <th className="py-1 text-right">LINE TOTAL (RWF)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {order.items?.map((it, idx) => {
                  const unitPriceRwf = Math.round((it.price || 0) * (storeSettings.rwfRate || 1320));
                  const lineTotalRwf = unitPriceRwf * (it.quantity || 1);
                  return (
                    <tr key={idx}>
                      <td className="py-1.5 font-bold">{it.name} {(it as any).selectedSize || (it as any).size ? `(${ (it as any).selectedSize || (it as any).size })` : ''}</td>
                      <td className="py-1.5 text-center">{it.quantity || 1}</td>
                      <td className="py-1.5 text-right">{unitPriceRwf.toLocaleString()} RWF</td>
                      <td className="py-1.5 text-right font-bold text-emerald-700">18% VAT</td>
                      <td className="py-1.5 text-right font-bold">{lineTotalRwf.toLocaleString()} RWF</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* TAX STATUTORY BREAKDOWN */}
          <div className="space-y-2 border-b border-dashed border-stone-400 pb-3">
            <p className="font-bold text-[10px] uppercase text-stone-700">
              COMPANY TAX BREAKDOWN (18.00% VAT):
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[10px]">
                <thead>
                  <tr className="border-b border-stone-300 text-stone-500 text-[9px] uppercase">
                    <th className="text-left py-0.5">TAX TYPE</th>
                    <th className="py-0.5">RATE</th>
                    <th className="py-0.5">BASE AMOUNT (USD)</th>
                    <th className="py-0.5">TAX DUE (USD)</th>
                    <th className="py-0.5">TAX DUE (RWF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  <tr>
                    <td className="text-left py-1 font-bold">Value Added Tax (VAT)</td>
                    <td className="py-1 font-mono">18.00%</td>
                    <td className="py-1 font-mono">${(order.subtotal || 0).toFixed(2)}</td>
                    <td className="py-1 font-mono">${((order.subtotal || 0) * 0.18).toFixed(2)}</td>
                    <td className="py-1 font-mono font-bold text-stone-900">{Math.round((order.subtotal || 0) * 0.18 * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF</td>
                  </tr>
                  <tr className="font-bold bg-stone-100/80">
                    <td className="text-left py-1 text-emerald-800">TOTAL APPLICABLE TAX (VAT)</td>
                    <td className="py-1">18.00%</td>
                    <td className="py-1">${(order.subtotal || 0).toFixed(2)}</td>
                    <td className="py-1">${((order.subtotal || 0) * 0.18).toFixed(2)}</td>
                    <td className="py-1 text-emerald-800">{Math.round((order.subtotal || 0) * 0.18 * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* NET TOTALS SUMMARY */}
          <div className="space-y-1.5 text-xs border-b border-dashed border-stone-400 pb-3">
            <div className="flex justify-between text-stone-600">
              <span>Bought Products Base Subtotal:</span>
              <span className="font-mono font-bold text-stone-900">{Math.round((order.subtotal || 0) * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF (${(order.subtotal || 0).toFixed(2)} USD)</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Total Statutory Taxes (18% VAT):</span>
              <span className="font-mono font-bold text-emerald-700">+{Math.round((order.subtotal || 0) * 0.18 * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF (+${((order.subtotal || 0) * 0.18).toFixed(2)} USD)</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Kigali Express Delivery Fee:</span>
              <span className="font-mono font-bold text-stone-900">{Math.round((order.shippingFee || 0) * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF (${(order.shippingFee || 0).toFixed(2)} USD)</span>
            </div>
          </div>

          {/* TOTALS & PAYMENT STATUS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-100 p-4 rounded-xl font-bold">
            <div>
              <p className="text-[10px] text-stone-500 uppercase">PAYMENT METHOD & STATUS</p>
              <p className="text-xs text-stone-900">{order.paymentLogs?.[0]?.method || 'MTN Mobile Money / Card'}</p>
              <p className="text-[10px] text-emerald-700 uppercase font-mono">✓ PAID IN FULL & RECONCILED</p>
            </div>
            <div className="text-right text-xs">
              <p className="text-[10px] text-stone-500 uppercase">NET TOTAL AMOUNT PAID (INC. TAX & DELIVERY)</p>
              <p className="text-xl text-stone-950 font-black font-mono">{Math.round((order.total || 0) * (storeSettings.rwfRate || 1320)).toLocaleString()} RWF</p>
              <p className="text-[11px] text-stone-600 font-mono">(${(order.total || 0).toFixed(2)} USD)</p>
            </div>
          </div>

          {/* BARCODE & SCANNABLE QR CODE FOOTER */}
          <div className="pt-3 text-center space-y-3 border-t border-dashed border-stone-300 mt-4">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-1">
              {/* BARCODE */}
              <div className="flex flex-col items-center">
                <div className="h-9 px-4 bg-stone-200 border-x-2 border-stone-800 flex items-center justify-center tracking-[4px] font-mono font-bold text-xs text-stone-900 shadow-2xs">
                  ||||| ||| |||| ||||| |||
                </div>
                <span className="text-[9px] font-mono text-stone-600 mt-1 font-bold">INV-SANI-{order.orderNumber}</span>
              </div>

              {/* SCANNABLE QR CODE TO WEBSITE */}
              <div className="flex flex-col items-center">
                <a
                  href={typeof window !== 'undefined' ? window.location.origin : 'https://sanifashion.rw'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-1.5 p-2 bg-white border-2 border-amber-400/80 rounded-2xl shadow-sm hover:border-amber-600 transition-all hover:shadow-md"
                  title="Scan or Click to visit Sani Fashion Boutique Website"
                >
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : 'https://sanifashion.rw')}`}
                    alt="Scan QR Code to visit Sani Fashion Boutique website"
                    className="w-20 h-20 object-contain rounded-xl border border-stone-200"
                  />
                  <span className="text-[9px] font-mono font-extrabold text-stone-900 uppercase tracking-tight group-hover:text-amber-600 flex items-center gap-1">
                    <span>SCAN TO VISIT WEBSITE</span>
                    <ExternalLink className="w-3 h-3 text-amber-500" />
                  </span>
                </a>
              </div>
            </div>

            <p className="text-[10px] font-bold text-stone-800 uppercase pt-2 font-serif">
              MURAKOZE CYANE! / THANK YOU FOR PURCHASING WITH SANI FASHION BOUTIQUE
            </p>
            <p className="text-[9px] text-stone-500">
              OFFICIAL SALES RECEIPT GENERATED BY SANI FASHION BOUTIQUE
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 🚀 LIVE TRACKABLE ORDER PIPELINE STEPPER */}
      {/* ========================================================================= */}
      <div className="mt-8 bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d8611b] block">Live Dispatch Tracker</span>
            <h2 className="text-base sm:text-lg font-bold font-serif-luxury uppercase text-neutral-950 flex items-center gap-2">
              <span>Order Fulfillment Pipeline</span>
              <span className="text-xs font-mono font-normal text-neutral-400">({order.orderStatus})</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-neutral-600">Real-Time Sync Active</span>
          </div>
        </div>

        {/* Stepper Timeline Bar */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          {pipelineSteps.map((st, idx) => {
            const Icon = st.icon;
            return (
              <div
                key={st.id}
                className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                  st.completedCondition
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950 shadow-2xs'
                    : st.activeCondition
                    ? 'bg-amber-50/80 border-amber-300 text-amber-950 shadow-sm ring-2 ring-amber-200/60'
                    : 'bg-neutral-50/80 border-neutral-200 text-neutral-400 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      st.completedCondition ? 'bg-emerald-200/70 text-emerald-900' : st.activeCondition ? 'bg-amber-200 text-amber-900' : 'bg-neutral-200 text-neutral-500'
                    }`}>
                      0{idx + 1}
                    </span>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      st.completedCondition ? 'bg-emerald-600 text-white' : st.activeCondition ? 'bg-amber-500 text-white animate-bounce' : 'bg-neutral-200 text-neutral-400'
                    }`}>
                      {st.completedCondition ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                  <p className="text-xs font-bold leading-tight">{st.title}</p>
                  <p className="text-[10px] mt-0.5 leading-snug line-clamp-2 opacity-80">{st.subtitle}</p>
                </div>
                {st.completedCondition && (
                  <div className="mt-2 pt-2 border-t border-emerald-200/60 flex items-center gap-1 text-[9px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Completed</span>
                  </div>
                )}
                {st.activeCondition && !st.completedCondition && (
                  <div className="mt-2 pt-2 border-t border-amber-300/60 flex items-center gap-1 text-[9px] font-bold text-amber-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping"></span>
                    <span>In Progress</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Timeline Log Audit Box */}
        {order.timeline && order.timeline.length > 0 && (
          <div className="pt-2">
            <details className="group bg-neutral-50 border border-neutral-200 rounded-2xl p-4 cursor-pointer">
              <summary className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center justify-between select-none">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#d8611b]" />
                  <span>View Step-by-Step Chronological Audit History ({order.timeline.length} events)</span>
                </span>
                <span className="text-[11px] text-neutral-500 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="mt-4 space-y-2.5 pt-3 border-t border-neutral-200 text-xs">
                {order.timeline.map((log, index) => (
                  <div key={index} className="p-3 bg-white border border-neutral-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-neutral-900 uppercase text-[11px]">{log.status}</span>
                        <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-[10px] font-mono">By: {log.actor || 'System'}</span>
                      </div>
                      <p className="text-neutral-600 text-[11px] mt-0.5">{log.note}</p>
                    </div>
                    <span className="text-[10px] text-neutral-400 font-mono shrink-0">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 📦 COURIER & DRIVER REACHOUT + PACKAGING CONTROL CENTER */}
      {/* ========================================================================= */}
      <div className="mt-8 bg-white border-2 border-neutral-900 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-neutral-950 text-white rounded-2xl flex items-center justify-center">
              <Truck className="w-5 h-5 text-[#d8611b]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-wide uppercase text-neutral-950">
                Courier Dispatch & Packaging Desk
              </h2>
              <p className="text-xs text-neutral-500">
                Direct driver communication line and packaging verification.
              </p>
            </div>
          </div>

          {/* Package Status Indicator (Admin Managed) */}
          <div className="flex items-center gap-2">
            <div className={`px-4 py-2 border rounded-xl flex items-center gap-2 text-xs font-bold ${
              isPackaged
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}>
              <Package className="w-4 h-4 text-[#d8611b]" />
              <span>{isPackaged ? '✓ Packaged & Sealed by Admin' : 'Packaging Pending (Admin Bay)'}</span>
            </div>
          </div>
        </div>

        {order.driverId ? (
          <div className="space-y-4">
            {/* Driver Profile Card */}
            <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-neutral-950 text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
                  <User className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-neutral-950 text-sm">{order.driverName || 'Assigned Courier'}</h3>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold uppercase">
                      {order.orderStatus === 'Driver Accepted Assignment' || order.orderStatus === 'Driver Accepted Package' ? 'Accepted' : order.orderStatus === 'Out for Delivery' ? 'In Transit' : 'Assigned'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 font-mono mt-0.5 flex items-center gap-2">
                    <span>Phone: <b>{order.driverPhone || 'N/A'}</b></span>
                    <span>•</span>
                    <span>Status: <b className="text-emerald-700">{order.deliveryStatus || 'Active'}</b></span>
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Destination: {order.shippingAddress?.district || 'Kigali City'}, {order.shippingAddress?.sector || 'Express'} • {order.shippingAddress?.address || 'Boutique Pickup'}
                  </p>
                </div>
              </div>

              {/* REACHOUT ACTION BUTTONS */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Direct Call Button */}
                {order.driverPhone && (
                  <a
                    href={`tel:${cleanDriverPhone}`}
                    className="px-4 py-2.5 bg-neutral-950 hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Call Driver</span>
                  </a>
                )}

                {/* WhatsApp Reachout Button */}
                {order.driverPhone && (
                  <a
                    href={`https://wa.me/${waDriverPhone}?text=${waDriverMessage}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-white" />
                    <span>WhatsApp</span>
                  </a>
                )}

                {/* Quick SMS Button */}
                {order.driverPhone && (
                  <a
                    href={`sms:${cleanDriverPhone}?body=${waDriverMessage}`}
                    className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
                  >
                    <Send className="w-3.5 h-3.5 text-neutral-600" />
                    <span>SMS</span>
                  </a>
                )}
              </div>
            </div>

            {/* Packaging & Reachout Instruction Banner */}
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Driver Communication & Package Status</p>
                <p className="text-[11px] mt-0.5 text-amber-800 leading-relaxed">
                  Your assigned courier is synchronized via Kigali Dispatch. You can directly call or message the courier on WhatsApp for landmark directions or delivery scheduling. SANI Boutique team handles garment packaging and sealing.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-800 font-bold text-xs uppercase tracking-wider">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Courier Allocation in Queue</span>
              </div>
              <span className="text-[10px] font-bold text-neutral-500 uppercase">Dispatch Bay 01</span>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              As soon as payment verification completes, a dedicated SANI driver is allocated and accepted. You will receive live courier contact channels right here.
            </p>
          </div>
        )}
      </div>

      {/* PARTIAL / FULL PAYMENT STATUS BREAKDOWN */}
      <div className="mt-8 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-xs font-bold tracking-[0.2em] text-neutral-950 uppercase border-b border-neutral-200 pb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-black" />
          <span>PAYMENT RECEIPT & BALANCE AUDIT</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200">
            <span className="text-neutral-500 block uppercase tracking-wider text-[10px] font-bold">Total Order Value</span>
            <span className="text-base font-bold text-neutral-900 mt-1 block">{formatPrice(order.total)}</span>
            <span className="text-[11px] text-neutral-500">≈ {totalRwf.toLocaleString()} RWF</span>
          </div>

          <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200">
            <span className="text-emerald-800 block uppercase tracking-wider text-[10px] font-bold">Amount Paid / Received</span>
            <span className="text-base font-bold text-emerald-950 mt-1 block">
              {formatPrice(order.amountPaid || 0)}
            </span>
            <span className="text-[11px] text-emerald-700">≈ {paidRwf.toLocaleString()} RWF verified</span>
          </div>

          <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200">
            <span className="text-amber-800 block uppercase tracking-wider text-[10px] font-bold">Remaining Balance Due</span>
            <span className="text-base font-bold text-amber-950 mt-1 block">
              {formatPrice(order.remainingBalance ?? (order.total - (order.amountPaid || 0)))}
            </span>
            <span className="text-[11px] text-amber-700">
              {order.remainingBalance > 0 ? `≈ ${remainingRwf.toLocaleString()} RWF due` : 'Zero Balance'}
            </span>
          </div>
        </div>

        {/* Payment Transaction Logs Table if recorded */}
        {order.paymentLogs && order.paymentLogs.length > 0 && (
          <div className="mt-4 pt-4 border-t border-neutral-100">
            <p className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider mb-2">Verified Transaction Logs:</p>
            <div className="space-y-2">
              {order.paymentLogs.map((log) => (
                <div key={log.id} className="p-3 bg-neutral-50 rounded-lg text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border border-neutral-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900">{log.method}</span>
                      <span className="font-mono bg-neutral-200 px-2 py-0.5 rounded text-[10px] text-neutral-800">{log.ref}</span>
                    </div>
                    {log.notes && <p className="text-[11px] text-neutral-500 mt-0.5">{log.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-700">+${log.amountUSD.toFixed(2)} ({log.amountRWF.toLocaleString()} RWF)</p>
                    <p className="text-[10px] text-neutral-400">{log.recordedAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* OFFICIAL PAYMENT CHANNELS */}
        <div className="flex items-center gap-3 border-b border-neutral-200 pb-4">
          <Smartphone className="w-6 h-6 text-black" />
          <h2 className="text-base sm:text-lg font-bold tracking-wider uppercase text-neutral-950">
            OFFICIAL PAYMENT CHANNELS
          </h2>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-neutral-700 leading-relaxed font-light">
          <p className="font-medium text-neutral-900 text-sm sm:text-base">
            Call or send proof to our SANI billing desk:
          </p>

          <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-black" />
              <div>
                <span className="text-[11px] text-neutral-500 block uppercase font-bold tracking-wider">
                  Seller Dispatch Line
                </span>
                <span className="font-bold text-neutral-950 text-base">
                  {storeSettings.phonePrimary}
                </span>
              </div>
            </div>
            <a
              href={`tel:${storeSettings.phonePrimary.replace(/[^0-9+]/g, '')}`}
              className="px-5 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Call Desk Now
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* MTN Mobile Money */}
            <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                MTN MoMo Merchant
              </span>
              <p className="text-xs text-neutral-600 font-mono font-bold">
                *182*8*1*{storeSettings.momoMerchantCode}#
              </p>
              <p className="text-[11px] text-neutral-500 font-medium">
                Name: {storeSettings.momoAccountName}
              </p>
              <p className="text-[10px] text-neutral-400">Include Ref: #{order.orderNumber}</p>
            </div>

            {/* Airtel Money */}
            <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Airtel Money
              </span>
              <p className="text-xs text-neutral-600 font-mono font-bold">
                Code: {storeSettings.airtelMerchantCode}
              </p>
              <p className="text-[11px] text-neutral-500 font-medium">
                Name: {storeSettings.airtelAccountName}
              </p>
              <p className="text-[10px] text-neutral-400">Include Ref: #{order.orderNumber}</p>
            </div>

            {/* Bank of Kigali */}
            <div className="p-4 border border-neutral-200 rounded-xl bg-neutral-50 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-neutral-700" />
                {storeSettings.bankName}
              </span>
              <p className="text-[11px] text-neutral-700 font-mono font-bold break-all">
                {storeSettings.bankAccountNumber}
              </p>
              <p className="text-[10px] text-neutral-500">
                {storeSettings.bankAccountName}
              </p>
            </div>
          </div>
        </div>

      {/* ITEMS IN THIS ORDER TICKET */}
      <div className="mt-8 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xs font-bold tracking-[0.2em] text-neutral-950 uppercase border-b border-neutral-200 pb-3">
          ORDER ITEMS ({order.items?.length || 0})
        </h2>
        <div className="divide-y divide-neutral-100">
          {order.items?.map((it, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <img src={getSafeImageUrl(it.image)} alt={it.name} className="w-12 h-14 object-cover" />
                <div>
                  <p className="font-bold text-neutral-900">{it.name}</p>
                  <p className="text-neutral-500">Size: {it.size} • Qty: {it.quantity}</p>
                </div>
              </div>
              <p className="font-bold text-neutral-950">{formatPrice(it.price * it.quantity)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => {
            setActiveView('account');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-8 py-4 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>VIEW IN MY ACCOUNT PORTAL</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            setActiveView('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-8 py-4 bg-neutral-100 text-neutral-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-200 transition-colors cursor-pointer"
        >
          CONTINUE SHOPPING
        </button>
      </div>
    </div>
  );
};
