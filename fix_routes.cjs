const fs = require('fs');
let code = fs.readFileSync('backend/routes/apiRoutes.ts', 'utf-8');

if (!code.includes('deleteOrder')) {
  code = code.replace(/updateOrderStatus\s*\} from '\.\.\/controllers\/orderController';/, 'updateOrderStatus, deleteOrder } from \'../controllers/orderController\';');
  code = code.replace(/apiRouter\.put\('\/orders\/:id\/status', updateOrderStatus\);/, 'apiRouter.put(\'/orders/:id/status\', updateOrderStatus);\napiRouter.delete(\'/orders/:id\', deleteOrder);');
}

if (!code.includes('deleteUser')) {
  code = code.replace(/updateUser\s*\} from '\.\.\/controllers\/userController';/, 'updateUser, deleteUser } from \'../controllers/userController\';');
  code = code.replace(/apiRouter\.put\('\/users\/:id', updateUser\);/, 'apiRouter.put(\'/users/:id\', updateUser);\napiRouter.delete(\'/users/:id\', deleteUser);');
}

fs.writeFileSync('backend/routes/apiRoutes.ts', code);
