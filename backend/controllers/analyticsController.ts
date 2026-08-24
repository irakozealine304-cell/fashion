import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany();
    const products = await prisma.product.findMany();
    const drivers = await prisma.driver.findMany();
    const users = await prisma.user.findMany();
    const settings = await prisma.settings.get();

    const totalOrders = orders.length;
    const totalSalesUSD = orders.reduce((acc, o) => acc + (o.amountPaid || 0), 0);
    const grossBookingsUSD = orders.reduce((acc, o) => acc + o.total, 0);
    const rate = settings.rwfRate || 1320;
    const totalSalesRWF = Math.round(totalSalesUSD * rate);

    const fullyPaidOrders = orders.filter((o) => o.paymentStatus === 'Fully Paid').length;
    const partiallyPaidOrders = orders.filter((o) => o.paymentStatus === 'Partially Paid').length;
    const unpaidOrders = orders.filter((o) => o.paymentStatus === 'Unpaid').length;

    const pendingDispatch = orders.filter(
      (o) => (o.paymentStatus === 'Fully Paid' || o.paymentStatus === 'Partially Paid') && !o.driverId
    ).length;

    const outForDelivery = orders.filter(
      (o) => o.orderStatus === 'Out for Delivery' || o.orderStatus === 'Assigned to Driver'
    ).length;

    const completedOrders = orders.filter(
      (o) => o.orderStatus === 'Completed' || o.orderStatus === 'Delivered'
    ).length;

    res.json({
      totalOrders,
      totalSalesUSD: Number(totalSalesUSD.toFixed(2)),
      totalSalesRWF,
      grossBookingsUSD: Number(grossBookingsUSD.toFixed(2)),
      fullyPaidOrders,
      partiallyPaidOrders,
      unpaidOrders,
      pendingDispatch,
      outForDelivery,
      completedOrders,
      activeDrivers: drivers.filter((d) => d.status === 'Active' || d.status === 'On Delivery').length,
      totalProducts: products.length,
      totalCustomers: users.filter((u) => u.role === 'customer').length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
};
