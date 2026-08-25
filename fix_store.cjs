const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// Interface additions
if (!code.includes('deleteOrder: (id: string) => Promise<boolean>;')) {
  code = code.replace(
    /updateOrderStatus: \(id: string, status: string, note\?: string\) => Promise<boolean>;/,
    'updateOrderStatus: (id: string, status: string, note?: string) => Promise<boolean>;\n  deleteOrder: (id: string) => Promise<boolean>;'
  );
}

if (!code.includes('deleteUser: (id: string) => Promise<boolean>;')) {
  code = code.replace(
    /updateUser: \(id: string, updates: Partial<User>\) => Promise<User | null>;/,
    'updateUser: (id: string, updates: Partial<User>) => Promise<User | null>;\n  deleteUser: (id: string) => Promise<boolean>;'
  );
}

// Function implementations
if (!code.includes('const deleteOrder = async')) {
  const deleteOrderFunc = `
  const deleteOrder = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(\`/api/orders/\${id}\`, { method: 'DELETE' });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.id !== id));
        return true;
      }
    } catch (e) {
      console.error('Failed to delete order', e);
    }
    return false;
  };
`;
  code = code.replace(/const assignDriverToOrder = async/, deleteOrderFunc + '\n  const assignDriverToOrder = async');
}

if (!code.includes('const deleteUser = async')) {
  const deleteUserFunc = `
  const deleteUser = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(\`/api/users/\${id}\`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== id));
        return true;
      }
    } catch (e) {
      console.error('Failed to delete user', e);
    }
    return false;
  };
`;
  code = code.replace(/const login = async/, deleteUserFunc + '\n  const login = async');
}

// Context Provider values
code = code.replace(/updateOrderStatus,/, 'updateOrderStatus,\n        deleteOrder,');
code = code.replace(/updateUser,/, 'updateUser,\n        deleteUser,');

fs.writeFileSync('src/context/StoreContext.tsx', code);
