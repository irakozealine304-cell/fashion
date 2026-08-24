import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_DRIVERS,
  INITIAL_USERS,
  INITIAL_STORE_SETTINGS
} from '../src/data/initialData';

async function seed() {
  console.log('🌱 Starting Firebase Firestore & Backend Database Seeding...');

  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

    // 1. Seed Store Settings
    console.log('📦 Seeding Store Settings...');
    await setDoc(doc(db, 'settings', 'global'), INITIAL_STORE_SETTINGS);

    // 2. Seed Users (including Admin user)
    console.log('👤 Seeding Users & Admin Account...');
    for (const u of INITIAL_USERS) {
      await setDoc(doc(db, 'users', u.id), u);
    }

    // 3. Seed Products
    console.log('👗 Seeding Product Catalog...');
    for (const p of INITIAL_PRODUCTS) {
      await setDoc(doc(db, 'products', p.id), p);
    }

    // 4. Seed Drivers
    console.log('🛵 Seeding Drivers...');
    for (const d of INITIAL_DRIVERS) {
      await setDoc(doc(db, 'drivers', d.id), d);
    }

    // 5. Seed Orders
    console.log('🛍️ Seeding Orders...');
    for (const o of INITIAL_ORDERS) {
      await setDoc(doc(db, 'orders', o.id), o);
    }

    console.log('✅ Firebase Firestore & Database successfully seeded!');
    console.log('====================================================');
    console.log('🔑 Admin Credentials Seeded:');
    console.log('   Email:    admin@sanifashion.rw');
    console.log('   Password: admin123 (or admin)');
    console.log('   Phone:    +250 788 123 456');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
}

seed();
