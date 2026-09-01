import path from 'path';
import fs from 'fs';
import {
  Product,
  Order,
  Driver,
  User,
  StoreSettings,
  PaymentLog
} from '../../frontend/src/types';
import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_DRIVERS,
  INITIAL_USERS,
  INITIAL_STORE_SETTINGS
} from '../../frontend/src/data/initialData';

export interface DatabaseSchema {
  products: Product[];
  orders: Order[];
  drivers: Driver[];
  users: User[];
  settings: StoreSettings;
  auditLogs: any[];
}

const DATA_FILE = path.join(process.cwd(), 'database_state.json');

class SaniPrismaClient {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        const users = Array.isArray(parsed.users) ? parsed.users : [];
        // Ensure default admin user is present if user list is empty
        const hasAdmin = users.some((u: User) => u.email === 'admin@sanifashion.rw' || u.role === 'admin');
        if (!hasAdmin && INITIAL_USERS.length > 0) {
          users.push(INITIAL_USERS[0]);
        }

        const settings = {
          ...INITIAL_STORE_SETTINGS,
          ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {})
        };

        const products: Product[] = Array.isArray(parsed.products) ? parsed.products : [];
        const drivers: Driver[] = Array.isArray(parsed.drivers) ? parsed.drivers : [];

        return {
          products,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          drivers,
          users,
          settings,
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : []
        };
      }
    } catch (e) {
      console.warn('Could not read persistent database file, initializing defaults:', e);
    }
    const initialData: DatabaseSchema = {
      products: [...INITIAL_PRODUCTS],
      orders: [...INITIAL_ORDERS],
      drivers: [...INITIAL_DRIVERS],
      users: [...INITIAL_USERS],
      settings: { ...INITIAL_STORE_SETTINGS },
      auditLogs: []
    };
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write initial database_state.json:', err);
    }
    return initialData;
  }

  public save() {
    try {
      const payload = JSON.stringify(this.data, null, 2);
      fs.writeFileSync(DATA_FILE, payload, 'utf-8');
    } catch (err) {
      console.error('Error saving state to database_state.json:', err);
    }
  }

  // PRISMA MODEL REPOSITORIES
  public product = {
    findMany: async (args?: {
      where?: {
        category?: string;
        style?: string;
        colour?: string;
        bodyFit?: string;
        isSummer?: boolean;
        isOccasion?: boolean;
        isParty?: boolean;
        isNewArrival?: boolean;
        isTrending?: boolean;
        isFeatured?: boolean;
      };
      orderBy?: { [key: string]: 'asc' | 'desc' };
    }) => {
      let list = [...this.data.products];
      if (args?.where) {
        const w = args.where;
        if (w.category) {
          list = list.filter((p) =>
            p.category.toLowerCase() === w.category?.toLowerCase() ||
            p.subcategory?.toLowerCase() === w.category?.toLowerCase()
          );
        }
        if (w.style) {
          list = list.filter((p) => p.style?.toLowerCase() === w.style?.toLowerCase());
        }
        if (w.colour) {
          list = list.filter((p) => p.colour?.toLowerCase() === w.colour?.toLowerCase());
        }
        if (w.bodyFit) {
          list = list.filter((p) => p.bodyFit?.toLowerCase() === w.bodyFit?.toLowerCase());
        }
        if (w.isSummer !== undefined) list = list.filter((p) => p.isSummer === w.isSummer);
        if (w.isOccasion !== undefined) list = list.filter((p) => p.isOccasion === w.isOccasion);
        if (w.isParty !== undefined) list = list.filter((p) => p.isParty === w.isParty);
        if (w.isNewArrival !== undefined) list = list.filter((p) => p.isNewArrival === w.isNewArrival);
        if (w.isTrending !== undefined) list = list.filter((p) => p.isTrending === w.isTrending);
        if (w.isFeatured !== undefined) list = list.filter((p) => p.isFeatured === w.isFeatured);
      }
      return list;
    },
    findUnique: async (args: { where: { id?: string; slug?: string } }) => {
      return this.data.products.find(
        (p) => (args.where.id && p.id === args.where.id) || (args.where.slug && p.slug === args.where.slug)
      ) || null;
    },
    create: async (args: { data: Product }) => {
      this.data.products.unshift(args.data);
      this.save();
      return args.data;
    },
    update: async (args: { where: { id: string }; data: Partial<Product> }) => {
      const idx = this.data.products.findIndex((p) => p.id === args.where.id || p.slug === args.where.id);
      if (idx === -1) throw new Error(`Product ${args.where.id} not found`);
      this.data.products[idx] = { ...this.data.products[idx], ...args.data };
      this.save();
      return this.data.products[idx];
    },
    delete: async (args: { where: { id: string } }) => {
      const idx = this.data.products.findIndex((p) => p.id === args.where.id || p.slug === args.where.id);
      if (idx === -1) throw new Error(`Product ${args.where.id} not found`);
      const [removed] = this.data.products.splice(idx, 1);
      this.save();
      return removed;
    }
  };

  public order = {
    findMany: async (args?: { where?: { customerId?: string; customerEmail?: string; orderStatus?: string } }) => {
      let list = [...this.data.orders];
      if (args?.where) {
        const w = args.where;
        if (w.customerId) list = list.filter((o) => o.customerId === w.customerId);
        if (w.customerEmail) list = list.filter((o) => o.customerEmail === w.customerEmail);
        if (w.orderStatus) list = list.filter((o) => o.orderStatus === w.orderStatus);
      }
      return list;
    },
    findUnique: async (args: { where: { id?: string; orderNumber?: string } }) => {
      return this.data.orders.find(
        (o) => (args.where.id && o.id === args.where.id) || (args.where.orderNumber && o.orderNumber === args.where.orderNumber)
      ) || null;
    },
    create: async (args: { data: Order }) => {
      this.data.orders.unshift(args.data);
      this.save();
      return args.data;
    },
    update: async (args: { where: { id: string }; data: Partial<Order> }) => {
      const idx = this.data.orders.findIndex((o) => o.id === args.where.id || o.orderNumber === args.where.id);
      if (idx === -1) throw new Error(`Order ${args.where.id} not found`);
      this.data.orders[idx] = { ...this.data.orders[idx], ...args.data };
      this.save();
      return this.data.orders[idx];
    },
    delete: async (args: { where: { id: string } }) => {
      const idx = this.data.orders.findIndex((o) => o.id === args.where.id || o.orderNumber === args.where.id);
      if (idx === -1) throw new Error(`Order ${args.where.id} not found`);
      const [removed] = this.data.orders.splice(idx, 1);
      this.save();
      return removed;
    }
  };

  public driver = {
    findMany: async () => [...this.data.drivers],
    findUnique: async (args: { where: { id?: string; driverId?: string } }) => {
      return this.data.drivers.find(
        (d) => (args.where.id && d.id === args.where.id) || (args.where.driverId && d.driverId === args.where.driverId)
      ) || null;
    },
    create: async (args: { data: Driver }) => {
      this.data.drivers.push(args.data);
      this.save();
      return args.data;
    },
    update: async (args: { where: { id: string }; data: Partial<Driver> }) => {
      const idx = this.data.drivers.findIndex((d) => d.id === args.where.id);
      if (idx === -1) throw new Error(`Driver ${args.where.id} not found`);
      this.data.drivers[idx] = { ...this.data.drivers[idx], ...args.data };
      this.save();
      return this.data.drivers[idx];
    },
    delete: async (args: { where: { id: string } }) => {
      const idx = this.data.drivers.findIndex((d) => d.id === args.where.id);
      if (idx === -1) throw new Error(`Driver ${args.where.id} not found`);
      const [removed] = this.data.drivers.splice(idx, 1);
      this.save();
      return removed;
    }
  };

  public user = {
    findMany: async () => [...this.data.users],
    findUnique: async (args: { where: { id?: string; email?: string } }) => {
      return this.data.users.find(
        (u) => (args.where.id && u.id === args.where.id) || (args.where.email && u.email.toLowerCase() === args.where.email.toLowerCase())
      ) || null;
    },
    findFirst: async (args: { where: { id?: string; email?: string; phone?: string } }) => {
      return this.data.users.find(
        (u) =>
          (args.where.id && u.id === args.where.id) ||
          (args.where.email && u.email.toLowerCase() === args.where.email.toLowerCase()) ||
          (args.where.phone && u.phone === args.where.phone)
      ) || null;
    },
    create: async (args: { data: User }) => {
      this.data.users.push(args.data);
      this.save();
      return args.data;
    },
    update: async (args: { where: { id: string }; data: Partial<User> }) => {
      const idx = this.data.users.findIndex((u) => u.id === args.where.id);
      if (idx === -1) throw new Error(`User ${args.where.id} not found`);
      this.data.users[idx] = { ...this.data.users[idx], ...args.data };
      this.save();
      return this.data.users[idx];
    },
    delete: async (args: { where: { id: string } }) => {
      const idx = this.data.users.findIndex((u) => u.id === args.where.id);
      if (idx === -1) throw new Error(`User ${args.where.id} not found`);
      const [removed] = this.data.users.splice(idx, 1);
      this.save();
      return removed;
    }
  };

  public settings = {
    get: async () => ({ ...this.data.settings }),
    update: async (data: Partial<StoreSettings>) => {
      this.data.settings = { ...this.data.settings, ...data };
      this.save();
      return this.data.settings;
    }
  };

  public auditLog = {
    findMany: async () => [...(this.data.auditLogs || [])],
    create: async (args: { data: any }) => {
      const item = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        ...args.data
      };
      if (!this.data.auditLogs) this.data.auditLogs = [];
      this.data.auditLogs.unshift(item);
      this.save();
      return item;
    },
    delete: async (args: { where: { id: string } }) => {
      if (!this.data.auditLogs) return null;
      const idx = this.data.auditLogs.findIndex((a: any) => a.id === args.where.id);
      if (idx !== -1) {
        const [removed] = this.data.auditLogs.splice(idx, 1);
        this.save();
        return removed;
      }
      return null;
    },
    deleteMany: async (args?: any) => {
      this.data.auditLogs = [];
      this.save();
      return { count: 0 };
    }
  };
}

export const prisma = new SaniPrismaClient();
