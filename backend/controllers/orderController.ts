import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { Order, PaymentLog, PaymentStatus, OrderStatus } from '../../frontend/src/types';

export const getOrders = async (req: Request, res: Response) => {
  try {
    const { customerId, status, paymentStatus } = req.query;
    let orders = await prisma.order.findMany();

    if (customerId && typeof customerId === 'string') {
      orders = orders.filter((o) => o.customerId === customerId || o.customerEmail === customerId);
    }
    if (status && typeof status === 'string') {
      orders = orders.filter((o) => o.orderStatus === status);
    }
    if (paymentStatus && typeof paymentStatus === 'string') {
      orders = orders.filter((o) => o.paymentStatus === paymentStatus);
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id, orderNumber: req.params.id }
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const {
      customerId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      shippingFee,
      tax,
      discountAmount = 0,
      total,
      notes
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Check stock & decrement or remove/exhaust stock safely without blocking order
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (product) {
        const newStock = Math.max(0, product.stock - (item.quantity || 1));
        try {
          await prisma.product.update({
            where: { id: product.id },
            data: {
              stock: newStock
            }
          });
        } catch (err) {
          console.warn('Could not update product stock:', err);
        }
      }
    }

    const settings = await prisma.settings.get();
    const calculatedSubtotal = Number(subtotal) || items.reduce((acc: number, it: any) => acc + it.price * it.quantity, 0);
    const calculatedFee = Number(shippingFee) || (calculatedSubtotal >= settings.freeShippingThresholdUSD ? 0 : settings.standardShippingFeeUSD);
    const calculatedTax = Number(tax) || Number(((calculatedSubtotal * settings.taxRatePercent) / 100).toFixed(2));
    const calculatedTotal = Number(total) || Number((calculatedSubtotal + calculatedFee + calculatedTax - Number(discountAmount)).toFixed(2));

    const orderNumber = `SANI-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const resolvedName = (customerName && customerName.trim()) 
      || (shippingAddress?.fullName && shippingAddress.fullName.trim()) 
      || (customerPhone && customerPhone.trim()) 
      || 'Customer';

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: customerId || undefined,
      customerName: resolvedName,
      customerEmail: customerEmail || shippingAddress?.email || '',
      customerPhone: customerPhone || shippingAddress?.phone || '',
      shippingAddress: shippingAddress ? {
        ...shippingAddress,
        fullName: shippingAddress.fullName?.trim() || resolvedName
      } : {
        fullName: resolvedName,
        phone: customerPhone,
        email: customerEmail,
        province: 'Kigali City',
        district: 'Gasabo',
        sector: 'Kimihurura',
        address: 'Boutique Pickup'
      },
      items,
      subtotal: calculatedSubtotal,
      shippingFee: calculatedFee,
      tax: calculatedTax,
      discountAmount: Number(discountAmount) || 0,
      total: calculatedTotal,
      amountPaid: 0,
      remainingBalance: calculatedTotal,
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
          actor: customerName || 'Client'
        }
      ]
    };

    const saved = await prisma.order.create({ data: newOrder });
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to place order', details: String(error) });
  }
};

export const recordOrderPayment = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id, orderNumber: req.params.id }
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { amountUSD, method, ref, notes, recordedBy } = req.body;
    const paidAmount = Number(amountUSD);
    if (isNaN(paidAmount) || paidAmount <= 0) {
      return res.status(400).json({ error: 'Valid positive payment amount is required' });
    }

    const settings = await prisma.settings.get();
    const rate = settings.rwfRate || 1320;
    const amountRWF = Math.round(paidAmount * rate);

    const paymentLog: PaymentLog = {
      id: `pay-${Date.now()}`,
      amountUSD: Number(paidAmount.toFixed(2)),
      amountRWF,
      method: method || 'MTN Mobile Money',
      ref: ref || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: notes || '',
      recordedBy: recordedBy || 'Admin Desk',
      recordedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    const currentLogs = order.paymentLogs || [];
    currentLogs.push(paymentLog);

    const totalPaidSoFar = Number(
      currentLogs.reduce((acc, cur) => acc + cur.amountUSD, 0).toFixed(2)
    );

    let newPaymentStatus: PaymentStatus = 'Unpaid';
    if (totalPaidSoFar >= order.total) {
      newPaymentStatus = 'Fully Paid';
    } else if (totalPaidSoFar > 0) {
      newPaymentStatus = 'Partially Paid';
    }

    const remaining = Number(Math.max(0, order.total - totalPaidSoFar).toFixed(2));
    const now = paymentLog.recordedAt;

    const timelineNote =
      newPaymentStatus === 'Fully Paid'
        ? `Full payment verified ($${paidAmount.toFixed(2)} / ${amountRWF.toLocaleString()} RWF via ${paymentLog.method}). Reference: ${paymentLog.ref}`
        : `Partial deposit verified ($${paidAmount.toFixed(2)} / ${amountRWF.toLocaleString()} RWF via ${paymentLog.method}). Remaining balance: $${remaining.toFixed(2)} (${Math.round(remaining * rate).toLocaleString()} RWF). Reference: ${paymentLog.ref}`;

    const timeline = order.timeline || [];
    timeline.push({
      status: 'Payment Verified',
      timestamp: now,
      note: timelineNote,
      actor: recordedBy || 'Admin Desk'
    });

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentLogs: currentLogs,
        amountPaid: totalPaidSoFar,
        remainingBalance: remaining,
        paymentStatus: newPaymentStatus,
        paymentChannel: paymentLog.method,
        paymentRef: paymentLog.ref,
        paymentVerifiedAt: now,
        orderStatus: order.orderStatus === 'Pending Payment' ? 'Payment Verified' : order.orderStatus,
        timeline
      }
    });

    res.json({
      success: true,
      message: `Payment of $${paidAmount.toFixed(2)} recorded successfully`,
      order: updated
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record payment', details: String(error) });
  }
};

export const assignCourier = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id, orderNumber: req.params.id }
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // STRICT PAYMENT REQUIREMENT
    if (order.amountPaid <= 0 || order.paymentStatus === 'Unpaid') {
      return res.status(400).json({
        error: 'Courier dispatch forbidden: Payment (full or partial deposit) must be verified before dispatching a driver.'
      });
    }

    const { driverId, notes } = req.body;
    const driver = await prisma.driver.findUnique({
      where: { id: driverId, driverId }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Driver / Courier not found' });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const timeline = order.timeline || [];
    timeline.push({
      status: 'Assigned to Driver',
      timestamp: now,
      note: `Dispatched to ${driver.name} (${driver.phone}) on ${driver.vehicleType} [${driver.vehiclePlate}]. ${notes || ''}`,
      actor: 'Dispatch Desk'
    });

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        driverId: driver.id,
        driverName: driver.name,
        driverPhone: driver.phone,
        orderStatus: 'Assigned to Driver',
        deliveryStatus: 'Assigned',
        deliveryAssignedAt: now,
        timeline
      }
    });

    await prisma.driver.update({
      where: { id: driver.id },
      data: {
        activeDeliveries: (driver.activeDeliveries || 0) + 1,
        status: 'On Delivery'
      }
    });

    res.json({
      success: true,
      message: `Dispatched to ${driver.name}`,
      order: updated
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to assign driver', details: String(error) });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id, orderNumber: req.params.id }
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { status, note, actor } = req.body;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updateData: Partial<Order> = {
      orderStatus: status as OrderStatus
    };

    if (status === 'Out for Delivery') {
      updateData.deliveryStatus = 'Out for Delivery';
    } else if (status === 'Delivered' || status === 'Completed') {
      updateData.deliveryStatus = 'Delivered';
      updateData.deliveredAt = now;
      if (status === 'Completed') {
        updateData.completedAt = now;
      }
      if (order.driverId) {
        const driver = await prisma.driver.findUnique({ where: { id: order.driverId } });
        if (driver) {
          const newActive = Math.max(0, (driver.activeDeliveries || 1) - 1);
          await prisma.driver.update({
            where: { id: driver.id },
            data: {
              activeDeliveries: newActive,
              totalDeliveries: (driver.totalDeliveries || 0) + 1,
              status: newActive === 0 ? 'Active' : 'On Delivery'
            }
          });
        }
      }
    }

    const timeline = order.timeline || [];
    const lastLog = timeline.length > 0 ? timeline[timeline.length - 1] : null;

    if (lastLog && lastLog.status === status && !note) {
      // Skip duplicate status update if no specific note is provided
    } else {
      timeline.push({
        status,
        timestamp: now,
        note: note || `Status updated to ${status}`,
        actor: actor || 'Seller Staff'
      });
    }
    updateData.timeline = timeline;

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: updateData
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

export const deleteOrder = async (req: Request, res: Response) => {
  try {
    await prisma.order.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
};
