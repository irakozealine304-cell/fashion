import { Product, Driver, Order, Category, User, StoreSettings } from '../types';

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  storeName: 'SANI FASHION',
  tagline: 'Luxury & Ready-to-Wear Fashion',
  announcementText: '✦ SAME-DAY EXPRESS DISPATCH • MOBILE MONEY VERIFIED • NEW ARRIVALS NOW ONLINE ✦',
  isAnnouncementActive: true,
  heroHeadline: 'Modern Sensuality, Tailored Precision.',
  heroSubheadline: 'Each piece is meticulously crafted using high-grade stretch fabrics, sculpted cuts, and timeless silhouettes built for the modern woman.',
  heroBadge: '',
  heroImage: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=2000&q=85',
  heroCtaText: 'EXPLORE COLLECTION',
  heroSecondaryCtaText: 'SHOP DRESSES',
  phonePrimary: '+250 788 123 456',
  phoneSupport: '+250 788 654 321',
  emailPrimary: 'contact@sanifashion.rw',
  physicalLocation: 'KG 9 Ave, Fashion Boulevard, Nyarutarama, Kigali, Rwanda',
  workingHours: 'Monday - Saturday: 8:30 AM - 8:00 PM (CAT)',
  momoMerchantCode: '987 654',
  momoAccountName: 'SANI FASHION BOUTIQUE LTD',
  airtelMerchantCode: '123 456',
  airtelAccountName: 'SANI FASHION SELLER',
  bankName: 'Bank of Kigali (BK)',
  bankAccountNumber: '00045-0129845-88 (RWF) / 00045-0129845-90 (USD)',
  bankAccountName: 'SANI FASHION SELLER SARL',
  rwfRate: 1320,
  standardShippingFeeUSD: 5,
  expressShippingFeeUSD: 10,
  freeShippingThresholdUSD: 100,
  taxRatePercent: 8,
  storeNotice: 'Seller orders received on Sunday will be processed on Monday morning.',
  isStoreNoticeActive: false
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-new-in',
    name: 'New In',
    slug: 'new-in',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    itemCount: 36,
    subcategories: ['This Week', 'Bestsellers', 'Runway Edit']
  },
  {
    id: 'cat-wedding',
    name: 'Wedding',
    slug: 'wedding',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    itemCount: 28,
    subcategories: ['Bridal Gowns', 'Wedding Guest', 'Bridesmaid', 'White Silhouettes']
  },
  {
    id: 'cat-party',
    name: 'Party',
    slug: 'party',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    itemCount: 45,
    subcategories: ['Bodycon Minis', 'Corset Dresses', 'Cut-Out Styles', 'Satin Slip', 'Sequin Glam']
  },
  {
    id: 'cat-casual',
    name: 'Casual',
    slug: 'casual',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    itemCount: 32,
    subcategories: ['Daytime Chic', 'Brunch Dresses', 'Ribbed Knits', 'Effortless Midi']
  },
  {
    id: 'cat-occasion',
    name: 'Occasion',
    slug: 'occasion',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
    itemCount: 38,
    subcategories: ['Gala Gowns', 'Cocktail Chic', 'Formal Evening', 'Sculpted Column']
  },
  {
    id: 'cat-summer',
    name: 'Summer',
    slug: 'summer',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    itemCount: 42,
    subcategories: ['Resort Maxi', 'Floral Prints', 'Linen Blend', 'Sundresses']
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // 1. BURGUNDY SQUARE NECK MAXI DRESS
  {
    id: 'prod-1',
    name: 'Burgundy Square Neck Sculpted Maxi Dress',
    slug: 'burgundy-square-neck-sculpted-maxi-dress',
    category: 'Occasion',
    categories: ['New In', 'Occasion', 'Party', 'Wedding', 'Dresses'],
    subcategory: 'Maxi Dresses',
    style: 'Maxi',
    colour: 'Burgundy',
    bodyFit: 'Hourglass',
    collection: 'Occasion 2026',
    price: 58.00,
    originalPrice: 75.00,
    discountPercent: 23,
    rating: 4.9,
    reviewCount: 38,
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 6 },
      { size: 'S', stock: 12 },
      { size: 'M', stock: 15 },
      { size: 'L', stock: 8 },
      { size: 'XL', stock: 4 }
    ],
    description: 'A timeless, statuesque silhouette in deep rich burgundy wine. Crafted from premium double-layered bandage crepe with a broad square neckline, thick supportive straps, and seamless ankle-length drape that sculpts effortlessly.',
    details: {
      fabric: '92% Heavyweight Crepe Jersey, 8% Elastane.',
      fit: 'Sculpted hourglass contour. True to size.',
      care: 'Dry clean or cold hand wash.',
      delivery: 'Kigali same-day dispatch available.',
      modelStats: 'Height: 177cm / 5\'9", Bust: 84cm, Waist: 61cm, Hips: 92cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isOccasion: true,
    isParty: true,
    isSummer: false,
    stock: 45,
    sku: 'SN-DRS-001',
    createdAt: '2026-08-20'
  },

  // 2. BLUSH PINK CROSS-HALTER KEYHOLE MIDI DRESS
  {
    id: 'prod-2',
    name: 'Blush Pink Cross-Halter Keyhole Midi Dress',
    slug: 'blush-pink-cross-halter-keyhole-midi-dress',
    category: 'Summer',
    categories: ['New In', 'Summer', 'Party', 'Casual', 'Occasion', 'Wedding'],
    subcategory: 'Midi Dresses',
    style: 'Midi',
    colour: 'Soft Pink',
    bodyFit: 'Regular',
    collection: 'Summer Edit',
    price: 52.00,
    originalPrice: 68.00,
    discountPercent: 24,
    rating: 5.0,
    reviewCount: 29,
    images: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 5 },
      { size: 'S', stock: 10 },
      { size: 'M', stock: 14 },
      { size: 'L', stock: 6 },
      { size: 'XL', stock: 3 }
    ],
    description: 'Enchanting pastel blush pink midi featuring a crossover halterneck with gold-tone hardware keyhole ring accent, body-hugging bandage seams, and an elegant below-the-knee hemline for summer parties and rooftop soirees.',
    details: {
      fabric: '95% Rayon Bandage Knit, 5% Spandex.',
      fit: 'Bodycon contouring fit. True to size.',
      care: 'Hand wash cold or gentle dry clean.',
      delivery: 'Available for immediate Kigali express courier delivery.',
      modelStats: 'Height: 175cm / 5\'9", Bust: 85cm, Waist: 60cm, Hips: 89cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isSummer: true,
    isParty: true,
    isOccasion: true,
    stock: 38,
    sku: 'SN-DRS-002',
    createdAt: '2026-08-19'
  },

  // 3. ESPRESSO PEACH FLORAL SLEEVELESS COLUMN GOWN
  {
    id: 'prod-3',
    name: 'Espresso Peach Floral Column Maxi Gown',
    slug: 'espresso-peach-floral-column-maxi-gown',
    category: 'Summer',
    categories: ['New In', 'Summer', 'Occasion', 'Wedding', 'Casual'],
    subcategory: 'Maxi Dresses',
    style: 'Maxi',
    colour: 'Brown Floral',
    bodyFit: 'Tall',
    collection: 'Summer Edit',
    price: 64.00,
    originalPrice: 82.00,
    discountPercent: 22,
    rating: 4.8,
    reviewCount: 24,
    images: [
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 4 },
      { size: 'S', stock: 8 },
      { size: 'M', stock: 12 },
      { size: 'L', stock: 7 },
      { size: 'XL', stock: 2 }
    ],
    description: 'An ethereal column gown showcasing hand-painted peach botanical hibiscus florals over rich espresso brown modal silk. High jewel boat neckline with dramatic open cutback and high back slit.',
    details: {
      fabric: '100% Silk Modal Satin with fluid drape.',
      fit: 'Column straight silhouette.',
      care: 'Specialist dry clean only.',
      delivery: 'Kigali 2-hour courier or Rwanda-wide 24h delivery.',
      modelStats: 'Height: 178cm / 5\'10", Bust: 83cm, Waist: 61cm, Hips: 90cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isSummer: true,
    isOccasion: true,
    isParty: false,
    stock: 33,
    sku: 'SN-DRS-003',
    createdAt: '2026-08-18'
  },

  // 4. BLACK SEQUIN PLUNGE MAXI DRESS
  {
    id: 'prod-4',
    name: 'Black Sequin Plunge Maxi Dress',
    slug: 'black-sequin-plunge-maxi-dress',
    category: 'Party',
    categories: ['Party', 'Occasion', 'New In'],
    subcategory: 'Maxi Dresses',
    style: 'Maxi',
    colour: 'Black',
    bodyFit: 'Hourglass',
    collection: 'Party Edit',
    price: 68.00,
    originalPrice: 90.00,
    discountPercent: 24,
    rating: 4.9,
    reviewCount: 42,
    images: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 8 },
      { size: 'S', stock: 16 },
      { size: 'M', stock: 18 },
      { size: 'L', stock: 10 },
      { size: 'XL', stock: 5 }
    ],
    description: 'A show-stopping, floor-sweeping gown shimmering with midnight black sequins. Features a plunging v-neckline, sculpted bodycon silhouette, thigh-high slit, and an alluring low-cut open back.',
    details: {
      fabric: '90% Polyamide, 10% Spandex compression blend.',
      fit: 'Skin-tight corset fit.',
      care: 'Hand wash cold. Line dry.',
      delivery: 'Instant Kigali courier dispatch available.',
      modelStats: 'Height: 176cm / 5\'9", Bust: 86cm, Waist: 59cm, Hips: 91cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isParty: true,
    isSummer: false,
    isOccasion: true,
    stock: 57,
    sku: 'SN-DRS-004',
    createdAt: '2026-08-17'
  },

  // 5. CHAMPAGNE DRAPED SILK SLIP GOWN
  {
    id: 'prod-5',
    name: 'Champagne Cowl Neck Liquid Satin Gown',
    slug: 'champagne-cowl-neck-liquid-satin-gown',
    category: 'Wedding',
    categories: ['Wedding', 'Occasion', 'Party', 'New In'],
    subcategory: 'Maxi Dresses',
    style: 'Slip',
    colour: 'Champagne',
    bodyFit: 'Regular',
    collection: 'Occasion 2026',
    price: 78.00,
    originalPrice: 98.00,
    discountPercent: 20,
    rating: 5.0,
    reviewCount: 35,
    images: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 4 },
      { size: 'S', stock: 9 },
      { size: 'M', stock: 11 },
      { size: 'L', stock: 6 },
      { size: 'XL', stock: 3 }
    ],
    description: 'Effortless luxury in radiant champagne satin. Draped cowl neckline with delicate spaghetti straps and a low crossover back. Perfect for bridal ceremonies, engagement dinners, and luxury celebrations.',
    details: {
      fabric: '100% Liquid Silk Satin.',
      fit: 'Fluid bias cut.',
      care: 'Dry clean only.',
      delivery: 'Kigali same-day delivery.',
      modelStats: 'Height: 177cm / 5\'10", Bust: 84cm, Waist: 61cm, Hips: 90cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isOccasion: true,
    isParty: true,
    isSummer: true,
    stock: 33,
    sku: 'SN-DRS-005',
    createdAt: '2026-08-16'
  },

  // 6. SAGE GREEN RUCHED CORSET MIDI DRESS
  {
    id: 'prod-6',
    name: 'Sage Green Ruched Mesh Corset Midi',
    slug: 'sage-green-ruched-mesh-corset-midi',
    category: 'Summer',
    categories: ['Summer', 'Party', 'Casual', 'New In', 'Occasion'],
    subcategory: 'Midi Dresses',
    style: 'Corset',
    colour: 'Sage Green',
    bodyFit: 'Petite',
    collection: 'Summer Edit',
    price: 54.00,
    originalPrice: 70.00,
    discountPercent: 23,
    rating: 4.9,
    reviewCount: 27,
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 5 },
      { size: 'S', stock: 11 },
      { size: 'M', stock: 13 },
      { size: 'L', stock: 7 },
      { size: 'XL', stock: 2 }
    ],
    description: 'Botanical sage green double-layered mesh midi dress with full-body ruching and boned corset underlay. Versatile for brunch, garden parties, or casual city outings.',
    details: {
      fabric: '92% Nylon Mesh, 8% Elastane.',
      fit: 'Sculpting midi fit with adjustable side ties.',
      care: 'Hand wash cold.',
      delivery: 'Kigali boutique pickup or express dispatch.',
      modelStats: 'Height: 174cm / 5\'8", Bust: 85cm, Waist: 62cm, Hips: 89cm'
    },
    isNewArrival: true,
    isTrending: false,
    isFeatured: true,
    isSummer: true,
    isParty: true,
    isOccasion: true,
    stock: 38,
    sku: 'SN-DRS-006',
    createdAt: '2026-08-15'
  },

  // 7. EMERALD GALA HIGH SLIT GOWN
  {
    id: 'prod-7',
    name: 'Emerald Royale Asymmetric Slit Gala Gown',
    slug: 'emerald-royale-asymmetric-slit-gala-gown',
    category: 'Occasion',
    categories: ['Wedding', 'Occasion', 'Party'],
    subcategory: 'Evening Dresses',
    style: 'Maxi',
    colour: 'Emerald',
    bodyFit: 'Tall',
    collection: 'Occasion 2026',
    price: 89.00,
    originalPrice: 115.00,
    discountPercent: 22,
    rating: 5.0,
    reviewCount: 48,
    images: [
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 3 },
      { size: 'S', stock: 7 },
      { size: 'M', stock: 10 },
      { size: 'L', stock: 5 },
      { size: 'XL', stock: 2 }
    ],
    description: 'An architectural evening gown in deep emerald crepe with one-shoulder drapery and thigh-high side slit. A standout selection for wedding receptions and black-tie galas.',
    details: {
      fabric: 'Heavyweight Matte Satin & Crepe.',
      fit: 'Floor-sweeping gown fit with boned inner corset.',
      care: 'Specialist dry clean only.',
      delivery: 'Kigali express courier delivery.',
      modelStats: 'Height: 179cm / 5\'10", Bust: 87cm, Waist: 63cm, Hips: 93cm'
    },
    isNewArrival: false,
    isTrending: true,
    isFeatured: true,
    isOccasion: true,
    isParty: true,
    isSummer: false,
    stock: 27,
    sku: 'SN-DRS-007',
    createdAt: '2026-08-10'
  },

  // 8. SCULPTED WHITE TAILORED BLAZER DRESS
  {
    id: 'prod-8',
    name: 'Ivory Sculpted Double-Breasted Blazer Dress',
    slug: 'ivory-sculpted-double-breasted-blazer-dress',
    category: 'Casual',
    categories: ['Casual', 'Occasion', 'Wedding', 'Party', 'New In'],
    subcategory: 'Mini Dresses',
    style: 'Bodycon',
    colour: 'White',
    bodyFit: 'Hourglass',
    collection: 'Occasion 2026',
    price: 76.00,
    originalPrice: 95.00,
    discountPercent: 20,
    rating: 4.9,
    reviewCount: 31,
    images: [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
    ],
    sizes: [
      { size: 'XS', stock: 4 },
      { size: 'S', stock: 8 },
      { size: 'M', stock: 12 },
      { size: 'L', stock: 6 },
      { size: 'XL', stock: 3 }
    ],
    description: 'Impeccably tailored ivory blazer dress with peak lapels, cinched waist darts, and gold hardware buttons. Equally sharp for chic casual daywear, bridal showers, and sophisticated gatherings.',
    details: {
      fabric: '70% Fine Wool, 28% Viscose, 2% Spandex.',
      fit: 'Structured tailored hourglass fit.',
      care: 'Specialist dry clean only.',
      delivery: 'Immediate Kigali dispatch.',
      modelStats: 'Height: 176cm / 5\'9", Bust: 85cm, Waist: 61cm, Hips: 90cm'
    },
    isNewArrival: true,
    isTrending: true,
    isFeatured: true,
    isOccasion: true,
    isParty: true,
    isSummer: false,
    stock: 33,
    sku: 'SN-DRS-008',
    createdAt: '2026-08-12'
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'drv-1',
    driverId: 'DRV-001',
    name: 'Jean-Paul Mugisha',
    phone: '+250 788 112 233',
    email: 'jp.mugisha@sanifashion.rw',
    vehicleType: 'Express Motorcycle',
    vehiclePlate: 'RAD 458 B',
    status: 'Active',
    activeDeliveries: 0,
    totalDeliveries: 142,
    rating: 4.9,
    createdAt: '2026-01-15'
  },
  {
    id: 'drv-2',
    driverId: 'DRV-002',
    name: 'Eric Kwizera',
    phone: '+250 788 445 566',
    email: 'eric.k@sanifashion.rw',
    vehicleType: 'Express Motorcycle',
    vehiclePlate: 'RAC 912 D',
    status: 'Active',
    activeDeliveries: 0,
    totalDeliveries: 98,
    rating: 5.0,
    createdAt: '2026-02-01'
  },
  {
    id: 'drv-3',
    driverId: 'DRV-003',
    name: 'Patrick Nshimiyimana',
    phone: '+250 788 778 899',
    email: 'patrick.n@sanifashion.rw',
    vehicleType: 'VIP Delivery Van',
    vehiclePlate: 'RAB 330 K',
    status: 'Active',
    activeDeliveries: 0,
    totalDeliveries: 64,
    rating: 4.8,
    createdAt: '2026-03-10'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Seller Director',
    email: 'admin@sanifashion.rw',
    phone: '+250 788 123 456',
    password: 'admin',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    addresses: [
      {
        fullName: 'SANI Fashion Head Seller',
        phone: '+250 788 123 456',
        email: 'admin@sanifashion.rw',
        province: 'Kigali City',
        district: 'Gasabo',
        sector: 'Kimihurura',
        address: 'KG 9 Ave, Fashion Boulevard',
        instructions: 'Head Seller Desk'
      }
    ],
    createdAt: '2026-01-01'
  },
  {
    id: 'usr-client1',
    name: 'Aline Uwase',
    email: 'irakozealine304@gmail.com',
    phone: '+250 788 889 900',
    password: 'password',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    addresses: [
      {
        fullName: 'Aline Uwase',
        phone: '+250 788 889 900',
        email: 'irakozealine304@gmail.com',
        province: 'Kigali City',
        district: 'Kicukiro',
        sector: 'Niboye',
        address: 'KK 312 St, Villa 24',
        instructions: 'Gate with black wooden accents'
      }
    ],
    createdAt: '2026-08-01'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'SANI-2026-849201',
    customerId: 'usr-client1',
    customerName: 'Aline Uwase',
    customerEmail: 'irakozealine304@gmail.com',
    customerPhone: '+250 788 889 900',
    shippingAddress: {
      fullName: 'Aline Uwase',
      phone: '+250 788 889 900',
      email: 'irakozealine304@gmail.com',
      province: 'Kigali City',
      district: 'Kicukiro',
      sector: 'Niboye',
      address: 'KK 312 St, Villa 24',
      instructions: 'Gate with black wooden accents'
    },
    items: [
      {
        id: 'cart-1',
        productId: 'prod-1',
        name: 'Burgundy Square Neck Sculpted Maxi Dress',
        price: 58.00,
        originalPrice: 75.00,
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=900&q=85',
        size: 'S',
        quantity: 1,
        stock: 12
      }
    ],
    subtotal: 58.00,
    shippingFee: 5.00,
    tax: 4.64,
    discountAmount: 0,
    total: 67.64,
    amountPaid: 67.64,
    remainingBalance: 0,
    paymentStatus: 'Fully Paid',
    paymentChannel: 'MTN Mobile Money',
    paymentRef: 'TXN-948201',
    paymentVerifiedAt: '2026-08-22 14:10',
    orderStatus: 'Assigned to Driver',
    driverId: 'drv-1',
    driverName: 'Jean-Paul Mugisha',
    driverPhone: '+250 788 112 233',
    deliveryStatus: 'Assigned',
    deliveryAssignedAt: '2026-08-22 14:30',
    createdAt: '2026-08-22 13:45',
    notes: 'Please verify fit upon handover.',
    timeline: [
      {
        status: 'Pending Payment',
        timestamp: '2026-08-22 13:45',
        note: 'Order ticket created.',
        actor: 'Aline Uwase'
      },
      {
        status: 'Payment Verified',
        timestamp: '2026-08-22 14:10',
        note: 'Full payment verified via MTN MoMo (*182*8*1*987654#). Ref: TXN-948201',
        actor: 'Admin Desk'
      },
      {
        status: 'Assigned to Driver',
        timestamp: '2026-08-22 14:30',
        note: 'Dispatched to Jean-Paul Mugisha (+250 788 112 233) on motorcycle [RAD 458 B].',
        actor: 'Dispatch Desk'
      }
    ],
    paymentLogs: [
      {
        id: 'pay-1',
        amountUSD: 67.64,
        amountRWF: 89285,
        method: 'MTN Mobile Money',
        ref: 'TXN-948201',
        notes: 'Full payment via MoMo merchant',
        recordedBy: 'Admin Desk',
        recordedAt: '2026-08-22 14:10'
      }
    ]
  }
];
