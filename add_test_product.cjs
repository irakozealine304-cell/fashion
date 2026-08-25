const fs = require('fs');
let db = JSON.parse(fs.readFileSync('database_state.json', 'utf-8'));
db.products = [{
  id: 'prod-test1',
  name: 'Test Product',
  slug: 'test-product',
  category: 'Dresses',
  categories: ['Dresses', 'New In'],
  subcategory: 'Maxi Dresses',
  style: 'Maxi',
  colour: 'Red',
  bodyFit: 'Regular',
  collection: 'Summer Edit',
  price: 50.0,
  originalPrice: 60.0,
  discountPercent: 10,
  rating: 5,
  reviewCount: 0,
  images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80'],
  sizes: [{ size: 'S', stock: 10 }],
  description: 'Test',
  details: { fabric: 'Test', fit: 'Test', care: 'Test', delivery: 'Test' },
  isNewArrival: true,
  isTrending: false,
  isFeatured: true,
  isSummer: false,
  isOccasion: false,
  isParty: false,
  stock: 10,
  sku: 'TEST-001',
  createdAt: new Date().toISOString()
}];
fs.writeFileSync('database_state.json', JSON.stringify(db));
