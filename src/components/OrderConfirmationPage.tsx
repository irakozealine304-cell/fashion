import React, { useState } from 'react';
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
  AlertCircle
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
    storeSettings
  } = useStore();

  const [copied, setCopied] = useState(false);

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

  const totalRwf = usdToRwf(order.total);
  const paidRwf = usdToRwf(order.amountPaid || 0);
  const remainingRwf = usdToRwf(order.remainingBalance ?? (order.total - (order.amountPaid || 0)));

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
          Your order has been officially recorded in the Kigali Atelier registry. Follow the payment verification steps below to dispatch your courier.
        </p>
      </div>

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
          <p className="text-[11px] text-neutral-300">
            Order: <span className="font-semibold text-white">{order.orderStatus}</span>
          </p>
        </div>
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

      {/* COURIER DISPATCH CARD */}
      <div className="mt-8 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h2 className="text-xs font-bold tracking-[0.2em] text-neutral-950 uppercase border-b border-neutral-200 pb-3 flex items-center gap-2">
          <Truck className="w-4 h-4 text-black" />
          <span>COURIER & DELIVERY DISPATCH</span>
        </h2>

        {order.driverId ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">Courier Dispatched</span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {order.deliveryStatus || 'Out for Delivery'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <p className="text-neutral-500">Dedicated Driver:</p>
                <p className="font-bold text-neutral-900 text-sm">{order.driverName}</p>
              </div>
              <div>
                <p className="text-neutral-500">Driver Contact Hotline:</p>
                <a href={`tel:${order.driverPhone}`} className="font-bold text-black underline">
                  {order.driverPhone}
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl text-xs space-y-2">
            <div className="flex items-center gap-2 text-neutral-800 font-bold">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Awaiting Payment Confirmation for Dispatch</span>
            </div>
            <p className="text-neutral-600 leading-relaxed">
              As per atelier policy, your personal courier is assigned immediately once full payment or a partial deposit is verified by our desk.
            </p>
          </div>
        )}
      </div>

      {/* DEDICATED PAYMENT INSTRUCTIONS BOX */}
      <div className="mt-8 bg-white border-2 border-neutral-900 rounded-2xl p-6 sm:p-10 space-y-6 shadow-md">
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
                  Atelier Dispatch Line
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
                <img src={it.image} alt={it.name} className="w-12 h-14 object-cover" />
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
          className="px-8 py-4 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-colors shadow-md flex items-center justify-center gap-2"
        >
          <span>VIEW IN MY ACCOUNT PORTAL</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            setActiveView('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-8 py-4 bg-neutral-100 text-neutral-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-200 transition-colors"
        >
          CONTINUE SHOPPING
        </button>
      </div>
    </div>
  );
};
