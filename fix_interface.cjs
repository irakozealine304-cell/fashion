const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

code = code.replace(
  /addProduct: \(prod: Partial<Product>\) => Promise<Product \|updateUser: \(id: string, updates: Partial<User>\) => Promise<User \| null>;/,
  'addProduct: (prod: Partial<Product>) => Promise<Product | null>;'
);

fs.writeFileSync('src/context/StoreContext.tsx', code);
