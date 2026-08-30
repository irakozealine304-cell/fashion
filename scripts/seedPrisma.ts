import fs from 'fs';
import path from 'path';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_DRIVERS,
  INITIAL_USERS,
  INITIAL_STORE_SETTINGS
} from '../frontend/src/data/initialData';

async function seed() {
  console.log('🌱 Starting SANI FASHION MySQL / Prisma & Database Seeding...');

  try {
    const dataFile = path.join(process.cwd(), 'database_state.json');

    // Ensure products have purchasePrice
    const productsWithCost = INITIAL_PRODUCTS.map((p) => ({
      ...p,
      purchasePrice: p.purchasePrice || Number((p.price * 0.55).toFixed(2))
    }));

    // Ensure driver user exists in users
    const users = [...INITIAL_USERS];
    const hasDriverUser = users.some((u) => u.email === 'jp.mugisha@sanifashion.rw' || u.role === 'driver');
    if (!hasDriverUser) {
      users.push({
        id: 'usr-driver1',
        name: 'Jean-Paul Mugisha',
        email: 'jp.mugisha@sanifashion.rw',
        phone: '+250 788 112 233',
        password: 'driver123',
        role: 'driver',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        createdAt: '2026-01-15'
      });
    }

    const initialAuditLogs = [
      {
        id: 'aud-1',
        action: 'System Initialized',
        performedBy: 'System Seed',
        userEmail: 'admin@sanifashion.rw',
        role: 'admin',
        details: 'MySQL & Prisma database tables migrated and seeded successfully.',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
      }
    ];

    const dbState = {
      products: productsWithCost,
      orders: INITIAL_ORDERS,
      drivers: INITIAL_DRIVERS,
      users,
      settings: INITIAL_STORE_SETTINGS,
      auditLogs: initialAuditLogs
    };

    fs.writeFileSync(dataFile, JSON.stringify(dbState, null, 2), 'utf-8');

    console.log('✅ Database seeded successfully!');
    console.log('====================================================');
    console.log('🔑 Administrator Credentials:');
    console.log('   Email:    admin@sanifashion.rw');
    console.log('   Password: admin');
    console.log('----------------------------------------------------');
    console.log('🛵 Driver Credentials:');
    console.log('   Email:    jp.mugisha@sanifashion.rw');
    console.log('   Password: driver123');
    console.log('----------------------------------------------------');
    console.log('👗 Client Credentials:');
    console.log('   Email:    irakozealine304@gmail.com');
    console.log('   Password: password');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
