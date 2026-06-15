import express from 'express';
import { randomUUID } from 'crypto';
import db from '../db/index.js';
import { createPrintifyProduct } from '../services/printify.js';
import { createEtsyDraftListing } from '../services/etsy.js';
import { createShopifyDraftProduct } from '../services/shopify.js';

const router = express.Router();

// GET all products
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products ORDER BY created_at DESC');
    const products = stmt.all();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET product by ID
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = stmt.get(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/products - Push design to Printify, and optionally Etsy & Shopify
router.post('/', async (req, res) => {
  const {
    designId,
    blueprintId = 71, // Bella+Canvas 3001 Unisex Tee
    printProviderId = 2, // Monster Digital
    price = 24.99,
    title,
    description,
    platforms = ['printify'] // e.g. ['printify', 'etsy', 'shopify']
  } = req.body;

  if (!designId) {
    return res.status(400).json({ error: 'Design ID is required' });
  }

  try {
    // 1. Fetch design details
    const design = db.prepare('SELECT * FROM designs WHERE id = ?').get(designId);
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    if (!design.transparent_url && !design.supabase_url) {
      return res.status(400).json({ error: 'Design is not ready. Transparent background is required.' });
    }

    // Determine clean print design image URL (prefer Supabase public url, fall back to transparent URL or original)
    const designUrl = design.supabase_url || design.transparent_url || design.original_url;

    // Use custom title/description or default to design details
    const finalTitle = title || `${design.niche} ${design.vibe} Premium Tee`;
    const finalDescription = description || `Celebrate your role as a ${design.niche} with this awesome premium custom printed apparel. Printed on soft, durable fabrics for long-lasting wear.`;

    // 2. Create on Printify
    console.log('[Products Route] Creating product on Printify...');
    const printifyProduct = await createPrintifyProduct({
      designUrl,
      title: finalTitle,
      description: finalDescription,
      blueprintId,
      printProviderId,
      price
    });

    const localProductId = randomUUID();
    const createdAt = new Date().toISOString();

    // Insert product row as draft first
    db.prepare(`
      INSERT INTO products (id, design_id, blueprint_id, printify_product_id, printify_mockup_url, title, description, price, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    `).run(
      localProductId,
      designId,
      blueprintId,
      printifyProduct.id,
      printifyProduct.mockup_url,
      finalTitle,
      finalDescription,
      price,
      createdAt
    );

    let etsyListingId = null;
    let shopifyProductId = null;
    const errors = [];

    // Parse tag recommendations if available
    const suggestedTags = [design.niche.toLowerCase(), 'custom apparel', 'gift idea'];

    // 3. Optional: Publish to Etsy
    if (platforms.includes('etsy')) {
      try {
        console.log('[Products Route] Publishing to Etsy...');
        etsyListingId = await createEtsyDraftListing({
          title: finalTitle,
          description: finalDescription,
          price,
          imageUrl: printifyProduct.mockup_url,
          tags: suggestedTags
        });
        db.prepare('UPDATE products SET etsy_listing_id = ? WHERE id = ?').run(etsyListingId, localProductId);
      } catch (etsyError) {
        console.error('[Products Route] Etsy publish error:', etsyError);
        errors.push(`Etsy Publish Failed: ${etsyError.message}`);
      }
    }

    // 4. Optional: Publish to Shopify
    if (platforms.includes('shopify')) {
      try {
        console.log('[Products Route] Publishing to Shopify...');
        shopifyProductId = await createShopifyDraftProduct({
          title: finalTitle,
          description: finalDescription,
          price,
          imageUrl: printifyProduct.mockup_url,
          tags: suggestedTags
        });
        db.prepare('UPDATE products SET shopify_product_id = ? WHERE id = ?').run(shopifyProductId, localProductId);
      } catch (shopifyError) {
        console.error('[Products Route] Shopify publish error:', shopifyError);
        errors.push(`Shopify Publish Failed: ${shopifyError.message}`);
      }
    }

    // 5. Update overall status to published if successfully posted to Etsy or Shopify
    if (etsyListingId || shopifyProductId) {
      db.prepare("UPDATE products SET status = 'published' WHERE id = ?").run(localProductId);
    }

    const finalProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(localProductId);

    res.status(201).json({
      product: finalProduct,
      published_platforms: {
        printify: printifyProduct.id,
        etsy: etsyListingId,
        shopify: shopifyProductId
      },
      errors: errors.length > 0 ? errors : null
    });

  } catch (error) {
    console.error('[Products Route] Error creating product:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
