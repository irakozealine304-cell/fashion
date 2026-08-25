const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// Remove deleteUser from Products section
code = code.replace(/  deleteUser: \(id: string\) => Promise<boolean>;\n/, '');

// Add updateUser and deleteUser to Users section
const usersSection = `  // Users & Authentication
  users: User[];
  currentUser: User | null;
  updateUser: (id: string, updates: Partial<User>) => Promise<User | null>;
  deleteUser: (id: string) => Promise<boolean>;`;

code = code.replace(/  \/\/ Users & Authentication\n  users: User\[\];\n  currentUser: User \| null;/g, usersSection);

fs.writeFileSync('src/context/StoreContext.tsx', code);
