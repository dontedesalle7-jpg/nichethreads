import express from 'express';
import { randomUUID } from 'crypto';
import db from '../db/index.js';
import { createEtsyDraftListing } from '../services/etsy.js';
import { createShopifyDraftProduct } from '../services/shopify.js';

const router = express.Router();

// POST /api/publish/etsy - Creates draft listing on Etsy
router.post('/etsy', async (req, res) => {
  const { designId, price = 24.99, title, description, mockupUrl } = req.body;
  if (!designId) {
    return res.status(400).json({ error: 'Design ID is required' });
  }

  try {
    const design = db.prepare('SELECT * FROM designs WHERE id = ?').get(designId);
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    const finalTitle = title || `${design.niche} Premium Graphic Apparel`;
    const finalDescription = description || design.prompt || 'Premium custom graphic apparel.';
    const finalMockupUrl = mockupUrl || design.transparent_url || design.original_url;

    console.log('[Publish Route] Publishing to Etsy...');
    const etsyListingId = await createEtsyDraftListing({
      title: finalTitle,
      description: finalDescription,
      price,
      imageUrl: finalMockupUrl,
      tags: [design.niche.toLowerCase(), 'custom gift']
    });

    // Create or update product mapping in db
    const existingProduct = db.prepare('SELECT id FROM products WHERE design_id = ?').get(designId);
    if (existingProduct) {
      db.prepare('UPDATE products SET etsy_listing_id = ?, status = \'published\' WHERE id = ?')
        .run(etsyListingId, existingProduct.id);
    } else {
      const localProductId = randomUUID();
      db.prepare(`
        INSERT INTO products (id, design_id, title, description, price, etsy_listing_id, printify_mockup_url, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?)
      `).run(localProductId, designId, finalTitle, finalDescription, price, etsyListingId, finalMockupUrl, new Date().toISOString());
    }

    res.json({
      success: true,
      etsy_listing_id: etsyListingId,
      message: 'Product successfully drafted on Etsy'
    });
  } catch (error) {
    console.error('[Publish Route] Etsy draft error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/publish/shopify - Creates draft product on Shopify
router.post('/shopify', async (req, res) => {
  const { designId, price = 24.99, title, description, mockupUrl } = req.body;
  if (!designId) {
    return res.status(400).json({ error: 'Design ID is required' });
  }

  try {
    const design = db.prepare('SELECT * FROM designs WHERE id = ?').get(designId);
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    const finalTitle = title || `${design.niche} Premium Graphic Apparel`;
    const finalDescription = description || design.prompt || 'Premium custom graphic apparel.';
    const finalMockupUrl = mockupUrl || design.transparent_url || design.original_url;

    console.log('[Publish Route] Publishing to Shopify...');
    const shopifyProductId = await createShopifyDraftProduct({
      title: finalTitle,
      description: finalDescription,
      price,
      imageUrl: finalMockupUrl,
      tags: [design.niche.toLowerCase(), 'custom gift']
    });

    // Create or update product mapping in db
    const existingProduct = db.prepare('SELECT id FROM products WHERE design_id = ?').get(designId);
    if (existingProduct) {
      db.prepare('UPDATE products SET shopify_product_id = ?, status = \'published\' WHERE id = ?')
        .run(shopifyProductId, existingProduct.id);
    } else {
      const localProductId = randomUUID();
      db.prepare(`
        INSERT INTO products (id, design_id, title, description, price, shopify_product_id, printify_mockup_url, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?)
      `).run(localProductId, designId, finalTitle, finalDescription, price, shopifyProductId, finalMockupUrl, new Date().toISOString());
    }

    res.json({
      success: true,
      shopify_product_id: shopifyProductId,
      message: 'Product successfully drafted on Shopify'
    });
  } catch (error) {
    console.error('[Publish Route] Shopify draft error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
