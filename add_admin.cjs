const fs = require('fs');
let db = JSON.parse(fs.readFileSync('database_state.json', 'utf-8'));

if (!db.users) db.users = [];
db.users.push({
  id: 'usr-admin',
  name: 'Seller Director',
  email: 'admin@sanifashion.rw',
  phone: '+250 788 123 456',
  password: 'admin',
  role: 'admin',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  addresses: [{
    fullName: 'SANI Fashion Head Seller',
    phone: '+250 788 123 456',
    email: 'admin@sanifashion.rw',
    province: 'Kigali City',
    district: 'Gasabo',
    sector: 'Kimihurura',
    address: 'KG 9 Ave, Fashion Boulevard',
    instructions: 'Head Seller Desk'
  }],
  createdAt: '2026-01-01'
});

fs.writeFileSync('database_state.json', JSON.stringify(db, null, 2));
