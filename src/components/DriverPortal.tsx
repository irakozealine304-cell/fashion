import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import { Truck, CheckCircle2, Clock, MapPin, Phone, User, Package, ShieldCheck, LogOut, ArrowRight, AlertCircle, FileText } from 'lucide-react';
import Swal from 'sweetalert2';

export const DriverPortal: React.FC = () => {
  const { orders, currentUser, logout, updateOrderStatus, drivers } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Find driver record matching current user
  const currentDriver = drivers.find(
    (d) => d.email?.toLowerCase() === currentUser?.email?.toLowerCase() || d.name.toLowerCase() === currentUser?.name?.toLowerCase()
  ) || drivers[0];

  // Assigned orders for this driver
  const assignedOrders = orders.filter(
    (o) => o.driverId === currentDriver?.id || o.driverId === currentUser?.id || o.driverPhone === currentDriver?.phone
  );

  const handleAcceptAssignment = async (order: Order) => {
    const ok = await updateOrderStatus(
      order.id,
      'Driver Accepted Assignment',
      `Driver ${currentDriver?.name} accepted the dispatch assignment.`
    );
    if (ok) {
      Swal.fire({
        icon: 'success',
        title: 'Assignment Accepted',
        text: `You have accepted order ${order.orderNumber}. Awaiting boutique package handover.`,
        timer: 1500,
        showConfirmButton: false,
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  const handleAcceptPackage = async (order: Order) => {
    const ok = await updateOrderStatus(
      order.id,
      'Driver Accepted Package',
      `Driver ${currentDriver?.name} verified package contents, inspected delivery instructions, and accepted parcel.`
    );
    if (ok) {
      setSelectedOrder(null);
      Swal.fire({
        icon: 'success',
        title: 'Package Accepted & Understood',
        text: 'You have verified the garment parcel and delivery instructions. Ready for departure.',
        timer: 2000,
        showConfirmButton: false,
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 pb-16 font-sans">
      {/* Top Header */}
      <header className="bg-black text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">SANI COURIER DESK</h1>
            <p className="text-xs text-stone-400">Driver Portal • {currentDriver?.name} ({currentDriver?.vehicleType})</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs bg-stone-900 px-3 py-1.5 rounded-lg border border-stone-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-stone-300">Plate: {currentDriver?.vehiclePlate}</span>
          </div>
          <button
            onClick={() => logout()}
            className="px-3 py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Assigned Parcels</p>
            <p className="text-2xl font-black text-stone-900">{assignedOrders.length}</p>
            <p className="text-xs text-stone-500">Active allocation queue</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Completed Deliveries</p>
            <p className="text-2xl font-black text-emerald-600">{currentDriver?.totalDeliveries || 142}</p>
            <p className="text-xs text-stone-500">Lifetime successful drops</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Driver Rating</p>
            <p className="text-2xl font-black text-amber-600">★ {currentDriver?.rating || 4.9}</p>
            <p className="text-xs text-stone-500">Verified client feedback</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Vehicle Status</p>
            <p className="text-xl font-black text-stone-900 capitalize">{currentDriver?.status || 'Active'}</p>
            <p className="text-xs text-emerald-600 font-bold">GPS Online in Kigali</p>
          </div>
        </div>

        {/* Assigned Orders List */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-stone-800" />
              <h3 className="font-bold text-stone-900 text-sm">Your Delivery Tasks & Assignments</h3>
            </div>
            <span className="text-xs px-2.5 py-1 bg-black text-white font-bold rounded-full">
              {assignedOrders.length} Assigned
            </span>
          </div>

          <div className="divide-y divide-stone-100">
            {assignedOrders.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
                  <Truck className="w-6 h-6" />
                </div>
                <h4 className="text-stone-800 font-bold text-sm">No Active Delivery Assignments</h4>
                <p className="text-stone-500 text-xs max-w-sm mx-auto">
                  When the administrative dispatch desk allocates a new couture order to your vehicle, it will appear here instantly.
                </p>
              </div>
            ) : (
              assignedOrders.map((order) => {
                const isAssigned = order.orderStatus === 'Assigned to Driver';
                const isHandedOver = order.orderStatus === 'Handed to Driver';
                const isAcceptedAssignment = order.orderStatus === 'Driver Accepted Assignment';
                const isAcceptedPackage = order.orderStatus === 'Driver Accepted Package';
                const isOutForDelivery = order.orderStatus === 'Out for Delivery';
                const isDeliveredOrCompleted = order.orderStatus === 'Delivered' || order.orderStatus === 'Completed';

                return (
                  <div key={order.id} className="p-6 hover:bg-stone-50/60 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-stone-950 text-base">{order.orderNumber}</span>
                        <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                          order.orderStatus === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                          order.orderStatus === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' :
                          order.orderStatus === 'Handed to Driver' ? 'bg-amber-100 text-amber-800' :
                          'bg-stone-100 text-stone-800'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <p className="text-stone-400 font-bold uppercase text-[10px]">Client / Recipient</p>
                          <p className="font-bold text-stone-900">{order.customerName}</p>
                          <p className="text-stone-500 font-mono">{order.customerPhone}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-stone-400 font-bold uppercase text-[10px]">Delivery Destination</p>
                          <p className="font-bold text-stone-900">
                            {order.shippingAddress.district}, {order.shippingAddress.sector}
                          </p>
                          <p className="text-stone-500">{order.shippingAddress.address}</p>
                        </div>
                      </div>

                      {order.shippingAddress.instructions && (
                        <div className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 p-2.5 rounded-xl flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span><b>Gate Instructions:</b> {order.shippingAddress.instructions}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      {/* Step 4: Driver Accept Assignment */}
                      {isAssigned && (
                        <button
                          onClick={() => handleAcceptAssignment(order)}
                          className="px-5 py-2.5 bg-black hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          <span>Accept Assignment</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}

                      {isAcceptedAssignment && (
                        <div className="text-xs text-stone-500 font-medium bg-stone-100 px-4 py-2.5 rounded-xl text-center">
                          ✓ Assignment Accepted. Awaiting boutique package handover.
                        </div>
                      )}

                      {/* Step 6: Driver Accept Package with Full Info */}
                      {isHandedOver && (
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 animate-bounce"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Review & Accept Package</span>
                        </button>
                      )}

                      {isAcceptedPackage && (
                        <div className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-center">
                          ✓ Package Accepted & Understood. Awaiting admin departure.
                        </div>
                      )}

                      {isOutForDelivery && (
                        <div className="text-xs text-blue-700 font-bold bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-xl text-center">
                          🚚 Out for Delivery — Proceed to destination.
                        </div>
                      )}

                      {isDeliveredOrCompleted && (
                        <div className="text-xs text-emerald-800 font-bold bg-emerald-100 px-4 py-2.5 rounded-xl text-center">
                          ✓ Delivery Completed Successfully
                        </div>
                      )}

                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        View Full Details
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Driver Package Review & Acceptance Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div>
                <h3 className="text-lg font-bold text-stone-900">Courier Package & Instructions Briefing</h3>
                <p className="text-xs text-stone-500 font-mono">Order {selectedOrder.orderNumber}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">Recipient & Delivery Destination</h4>
                <div className="grid grid-cols-2 gap-2 text-stone-700">
                  <p><b>Name:</b> {selectedOrder.customerName}</p>
                  <p><b>Phone:</b> {selectedOrder.customerPhone}</p>
                  <p className="col-span-2"><b>Address:</b> {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.sector}, {selectedOrder.shippingAddress.district}</p>
                  {selectedOrder.shippingAddress.instructions && (
                    <p className="col-span-2 text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200"><b>Special Instructions:</b> {selectedOrder.shippingAddress.instructions}</p>
                  )}
                </div>
              </div>

              <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">Couture Items in Parcel ({selectedOrder.items.length})</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-stone-100">
                      <div className="flex items-center gap-3">
                        <img src={it.image} alt={it.name} className="w-10 h-10 object-cover rounded-lg" />
                        <div>
                          <p className="font-bold text-stone-900">{it.name}</p>
                          <p className="text-[10px] text-stone-500">Size: {it.size} • Qty: {it.quantity}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold">${(it.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-2 text-amber-900 text-[11px]">
                <h4 className="font-bold uppercase tracking-wider">Driver Action Required</h4>
                <p>
                  By clicking <b>"Accept Package & Confirm Ready"</b>, you formally confirm that you have physically received the sealed Sani Boutique garment bag, verified the items and delivery destination, and understand your drop-off route.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Close Briefing
                </button>
                {selectedOrder.orderStatus === 'Handed to Driver' && (
                  <button
                    onClick={() => handleAcceptPackage(selectedOrder)}
                    className="flex-1 py-3 bg-black hover:bg-stone-800 text-white font-bold rounded-xl transition-colors cursor-pointer shadow-md"
                  >
                    Accept Package & Confirm Ready
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
