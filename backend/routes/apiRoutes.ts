import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController';
import {
  getOrders,
  getOrderById,
  createOrder,
  recordOrderPayment,
  assignCourier,
  updateOrderStatus, deleteOrder } from '../controllers/orderController';
import {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver
} from '../controllers/driverController';
import {
  getUsers,
  login,
  register,
  updateUser,
  changePassword,
  deleteUser
} from '../controllers/userController';
import {
  getSettings,
  updateSettings
} from '../controllers/settingsController';
import {
  getAnalytics
} from '../controllers/analyticsController';

export const apiRouter = Router();

// Health Check
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SANI FASHION Boutique Backend (Prisma / Express)',
    timestamp: new Date().toISOString()
  });
});

// Products Routes
apiRouter.get('/products', getProducts);
apiRouter.get('/products/:slugOrId', getProductById);
apiRouter.post('/products', createProduct);
apiRouter.put('/products/:id', updateProduct);
apiRouter.delete('/products/:id', deleteProduct);

// Orders Routes
apiRouter.get('/orders', getOrders);
apiRouter.get('/orders/:id', getOrderById);
apiRouter.post('/orders', createOrder);
apiRouter.post('/orders/:id/payment', recordOrderPayment);
apiRouter.post('/orders/:id/assign-driver', assignCourier);
apiRouter.put('/orders/:id/status', updateOrderStatus);
apiRouter.delete('/orders/:id', deleteOrder);

// Drivers / Courier Routes
apiRouter.get('/drivers', getDrivers);
apiRouter.post('/drivers', createDriver);
apiRouter.put('/drivers/:id', updateDriver);
apiRouter.delete('/drivers/:id', deleteDriver);

// Users / Auth Routes
apiRouter.get('/users', getUsers);
apiRouter.post('/auth/login', login);
apiRouter.post('/auth/register', register);
apiRouter.put('/users/:id', updateUser);
apiRouter.post('/users/:id/change-password', changePassword);
apiRouter.delete('/users/:id', deleteUser);

// Audit Logs Routes
import { getAuditLogs, createAuditLog } from '../controllers/auditController';
apiRouter.get('/audit-logs', getAuditLogs);
apiRouter.post('/audit-logs', createAuditLog);

// Settings Routes
apiRouter.get('/settings', getSettings);
apiRouter.put('/settings', updateSettings);

// Analytics Routes
apiRouter.get('/analytics', getAnalytics);

// Gemini AI Assistant Route
import { generateProductDetailsWithGemini } from '../controllers/geminiController';
apiRouter.post('/gemini/generate-product-details', generateProductDetailsWithGemini);

// Subscription / VIP Newsletter Route
import { subscribeNewsletter } from '../controllers/subscriptionController';
apiRouter.post('/subscribe', subscribeNewsletter);
