import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { Product } from '../../frontend/src/types';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      category,
      style,
      colour,
      bodyFit,
      search,
      featured,
      trending,
      newArrival,
      summer,
      occasion,
      party,
      minPrice,
      maxPrice,
      sortBy
    } = req.query;

    let products = await prisma.product.findMany();

    // Filtering
    if (category && typeof category === 'string' && category !== 'All' && category !== 'ALL') {
      const cat = category.toLowerCase();
      products = products.filter((p) => {
        const directCat = p.category?.toLowerCase() === cat;
        const inCategories = Array.isArray(p.categories) && p.categories.some((c) => c.toLowerCase() === cat || c.toLowerCase().includes(cat));
        const inSub = p.subcategory?.toLowerCase() === cat || (Array.isArray(p.subcategories) && p.subcategories.some(s => s.toLowerCase() === cat));
        const inColl = p.collection?.toLowerCase() === cat || p.collection?.toLowerCase().includes(cat);
        const inFlags =
          (cat === 'summer' && p.isSummer) ||
          (cat === 'occasion' && p.isOccasion) ||
          (cat === 'party' && p.isParty) ||
          (cat === 'new in' && p.isNewArrival);
        return directCat || inCategories || inSub || inColl || inFlags;
      });
    }

    if (style && typeof style === 'string' && style !== 'All' && style !== 'All Styles') {
      products = products.filter(
        (p) => p.style?.toLowerCase() === style.toLowerCase() || p.subcategory?.toLowerCase().includes(style.toLowerCase())
      );
    }

    if (colour && typeof colour === 'string' && colour !== 'All') {
      products = products.filter((p) => p.colour?.toLowerCase() === colour.toLowerCase());
    }

    if (bodyFit && typeof bodyFit === 'string' && bodyFit !== 'All') {
      products = products.filter((p) => p.bodyFit?.toLowerCase() === bodyFit.toLowerCase());
    }

    if (summer === 'true') {
      products = products.filter((p) => p.isSummer || p.category.toLowerCase() === 'summer' || p.collection?.toLowerCase().includes('summer'));
    }

    if (occasion === 'true') {
      products = products.filter((p) => p.isOccasion || p.category.toLowerCase() === 'occasion' || p.collection?.toLowerCase().includes('occasion'));
    }

    if (party === 'true') {
      products = products.filter((p) => p.isParty || p.category.toLowerCase() === 'party' || p.collection?.toLowerCase().includes('party'));
    }

    if (newArrival === 'true') {
      products = products.filter((p) => p.isNewArrival);
    }

    if (featured === 'true') {
      products = products.filter((p) => p.isFeatured);
    }

    if (trending === 'true') {
      products = products.filter((p) => p.isTrending);
    }

    if (minPrice && !isNaN(Number(minPrice))) {
      products = products.filter((p) => p.price >= Number(minPrice));
    }

    if (maxPrice && !isNaN(Number(maxPrice))) {
      products = products.filter((p) => p.price <= Number(maxPrice));
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.style && p.style.toLowerCase().includes(q)) ||
          (p.colour && p.colour.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sortBy === 'price-low') {
      products.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      products.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popularity' || sortBy === 'relevance') {
      products.sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (sortBy === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    } else {
      // Newest
      products.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products', details: String(error) });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { slugOrId } = req.params;
    let product = await prisma.product.findUnique({ where: { id: slugOrId } });
    if (!product) {
      product = await prisma.product.findUnique({ where: { slug: slugOrId } });
    }
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve product' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const data: Product = {
      id: req.body.id || `prod-${Date.now()}`,
      name: req.body.name || 'New Fashion Product',
      slug: req.body.slug || req.body.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `prod-${Date.now()}`,
      category: req.body.category || (Array.isArray(req.body.categories) && req.body.categories[0]) || 'Dresses',
      categories: Array.isArray(req.body.categories) && req.body.categories.length > 0 
        ? req.body.categories 
        : [req.body.category || 'Dresses'],
      subcategory: req.body.subcategory || '',
      style: req.body.style || 'Maxi',
      colour: req.body.colour || 'Black',
      bodyFit: req.body.bodyFit || 'Regular',
      collection: req.body.collection || 'Collection 2026',
      price: Number(req.body.price) || 0,
      originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
      discountPercent: req.body.discountPercent ? Number(req.body.discountPercent) : undefined,
      rating: Number(req.body.rating) || 5.0,
      reviewCount: Number(req.body.reviewCount) || 0,
      images: Array.isArray(req.body.images) && req.body.images.length > 0
        ? req.body.images
        : ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80'],
      sizes: Array.isArray(req.body.sizes) && req.body.sizes.length > 0
        ? req.body.sizes
        : [
            { size: 'XS', stock: 5 },
            { size: 'S', stock: 10 },
            { size: 'M', stock: 12 },
            { size: 'L', stock: 8 },
            { size: 'XL', stock: 4 }
          ],
      description: req.body.description || 'Luxury ready-to-wear piece available at SANI boutique in Kigali.',
      details: req.body.details || {
        fabric: 'Sculpting luxury blend',
        fit: 'True to size',
        care: 'Dry clean recommended',
        delivery: 'Kigali express courier delivery'
      },
      isNewArrival: req.body.isNewArrival ?? true,
      isTrending: req.body.isTrending ?? false,
      isFeatured: req.body.isFeatured ?? true,
      isSummer: req.body.isSummer ?? false,
      isOccasion: req.body.isOccasion ?? false,
      isParty: req.body.isParty ?? false,
      stock: Number(req.body.stock) || 25,
      sku: req.body.sku || `SN-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: req.body.createdAt || new Date().toISOString()
    };

    const created = await prisma.product.create({ data });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product', details: String(error) });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(updated);
  } catch (error) {
    res.status(404).json({ error: 'Product not found or update failed' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const removed = await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true, removed });
  } catch (error) {
    res.status(404).json({ error: 'Product not found or delete failed' });
  }
};
