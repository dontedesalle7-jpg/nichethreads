import express from 'express';
import db from '../db/index.js';
import { submitOrderToPrintify } from './printify.js';

const router = express.Router();

/**
 * Helper to find Printify Product ID from Etsy or Shopify item ID
 */
function findPrintifyProduct(source, sourceProductId) {
  try {
    let row;
    if (source === 'etsy') {
      row = db.prepare('SELECT printify_product_id FROM products WHERE etsy_listing_id = ?').get(sourceProductId);
    } else if (source === 'shopify') {
      row = db.prepare('SELECT printify_product_id FROM products WHERE shopify_product_id = ?').get(sourceProductId);
    }
    return row ? row.printify_product_id : null;
  } catch (error) {
    console.error('[Webhooks Helper] Error mapping product ID:', error);
    return null;
  }
}

// Handler function for parsing and fulfilling incoming orders
async function handleOrderFulfillment(req, res) {
  const payload = req.body;
  
  console.log('[webhook.js] Received webhook payload:', JSON.stringify(payload, null, 2));

  let source = 'unknown';
  let sourceOrderId = '';
  let customerName = '';
  let customerEmail = '';
  let shippingAddress = {};
  let rawLineItems = [];

  try {
    // 1. Extract Etsy/Shopify payload fields
    if (payload.financial_status || payload.checkout_id) {
      // Shopify
      source = 'shopify';
      sourceOrderId = payload.id ? payload.id.toString() : '';
      customerName = payload.shipping_address ? `${payload.shipping_address.first_name} ${payload.shipping_address.last_name}` : (payload.customer ? `${payload.customer.first_name} ${payload.customer.last_name}` : 'Unknown');
      customerEmail = payload.email || (payload.customer ? payload.customer.email : '');
      
      shippingAddress = {
        address1: payload.shipping_address?.address1 || '',
        address2: payload.shipping_address?.address2 || '',
        city: payload.shipping_address?.city || '',
        state: payload.shipping_address?.province || '',
        zip: payload.shipping_address?.zip || '',
        country: payload.shipping_address?.country_code || 'US',
        phone: payload.shipping_address?.phone || ''
      };

      rawLineItems = payload.line_items || [];
    } else if (payload.listing_id || payload.etsy_order_id) {
      // Etsy
      source = 'etsy';
      sourceOrderId = payload.etsy_order_id ? payload.etsy_order_id.toString() : '';
      customerName = payload.buyer_name || 'Etsy Buyer';
      customerEmail = payload.buyer_email || '';
      
      shippingAddress = {
        address1: payload.formatted_address?.address1 || payload.address1 || '',
        address2: payload.formatted_address?.address2 || payload.address2 || '',
        city: payload.formatted_address?.city || payload.city || '',
        state: payload.formatted_address?.state || payload.state || '',
        zip: payload.formatted_address?.zip || payload.zip || '',
        country: payload.formatted_address?.country || payload.country_code || 'US',
        phone: payload.phone || ''
      };

      rawLineItems = payload.items || [];
    } else {
      // Generic/Manual Webhook
      source = payload.source || 'generic';
      sourceOrderId = payload.source_order_id || `gen_${Date.now()}`;
      customerName = payload.customer_name || 'Generic Customer';
      customerEmail = payload.customer_email || '';
      shippingAddress = payload.shipping_address || {};
      rawLineItems = payload.line_items || [];
    }

    if (!sourceOrderId) {
      return res.status(400).json({ error: 'Could not resolve source_order_id from webhook payload.' });
    }

    // 2. Map line items to our Printify products
    const mappedLineItems = [];
    for (const item of rawLineItems) {
      const externalProductId = item.product_id || item.listing_id || item.id;
      let printifyProductId = findPrintifyProduct(source, externalProductId?.toString());
      
      if (!printifyProductId) {
        console.warn(`[webhook.js] Warning: Could not find Printify product map for external ID ${externalProductId}. Using fallback.`);
        printifyProductId = externalProductId?.toString();
      }

      mappedLineItems.push({
        printify_product_id: printifyProductId,
        variant_id: item.variant_id || 1001,
        quantity: item.quantity || 1
      });
    }

    // 3. Submit to Printify for fulfillment
    const printifyOrderId = await submitOrderToPrintify({
      source_order_id: sourceOrderId,
      customer_name: customerName,
      customer_email: customerEmail,
      shipping_address: JSON.stringify(shippingAddress),
      line_items: JSON.stringify(mappedLineItems)
    });

    // 4. Save order to DB via the orders structure (inserting directly to ensure integrity)
    const localOrderId = `webhook_${Date.now()}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (id, source, source_order_id, customer_name, customer_email, shipping_address, line_items, printify_order_id, fulfillment_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted_to_printify', ?)
    `).run(
      localOrderId,
      source,
      sourceOrderId,
      customerName,
      customerEmail,
      JSON.stringify(shippingAddress),
      JSON.stringify(mappedLineItems),
      printifyOrderId,
      createdAt
    );

    console.log(`[webhook.js] Order successfully processed and submitted to Printify. Printify Order ID: ${printifyOrderId}`);

    // Return the required lead payload structure
    return res.status(200).json({
      status: "fulfilled",
      printify_order_id: printifyOrderId
    });

  } catch (error) {
    console.error('[webhook.js] Webhook handling error:', error);
    res.status(500).json({ error: error.message });
  }
}

// Accept under both mount configurations to be fully bulletproof
router.post('/order-fulfilled', handleOrderFulfillment);
router.post('/api/webhook/order-fulfilled', handleOrderFulfillment);

export default router;
