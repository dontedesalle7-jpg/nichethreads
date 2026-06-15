import express from 'express';
import db from '../db/index.js';
import { submitOrderToPrintify } from '../services/printify.js';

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

// POST /api/webhook/order-fulfilled
// Handles incoming Etsy or Shopify order fulfillment webhook events
router.post('/order-fulfilled', async (req, res) => {
  const payload = req.body;
  
  console.log('[Webhooks] Received new webhook order payload:', JSON.stringify(payload, null, 2));

  // Determine source based on payload properties
  // Shopify generally includes "admin_graphql_api_id" or "financial_status"
  // Etsy generally uses typical Open API structures
  let source = 'unknown';
  let sourceOrderId = '';
  let customerName = '';
  let customerEmail = '';
  let shippingAddress = {};
  let rawLineItems = [];

  try {
    // 1. Parse and extract platform-specific order details
    if (payload.financial_status || payload.checkout_id) {
      // Shopify Order Payload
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
      // Etsy Order Payload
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
      // Manual/Generic Webhook Structure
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
      
      // Attempt to look up the mapped Printify Product ID in our database
      let printifyProductId = findPrintifyProduct(source, externalProductId?.toString());
      
      if (!printifyProductId) {
        console.warn(`[Webhooks] Warning: Could not find Printify product map for external ID ${externalProductId}. Using fallback or raw ID.`);
        printifyProductId = externalProductId?.toString(); // Fallback to raw external ID
      }

      mappedLineItems.push({
        printify_product_id: printifyProductId,
        variant_id: item.variant_id || 1001, // Default mock variant
        quantity: item.quantity || 1
      });
    }

    // 3. Save order into local orders database
    const localOrderId = `webhook_${Date.now()}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (id, source, source_order_id, customer_name, customer_email, shipping_address, line_items, fulfillment_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(
      localOrderId,
      source,
      sourceOrderId,
      customerName,
      customerEmail,
      JSON.stringify(shippingAddress),
      JSON.stringify(mappedLineItems),
      createdAt
    );

    console.log(`[Webhooks] Order saved locally as pending: ${localOrderId}. Submitting to Printify...`);

    // 4. Submit order to Printify for fulfillment
    try {
      const printifyOrderId = await submitOrderToPrintify({
        source_order_id: sourceOrderId,
        customer_name: customerName,
        customer_email: customerEmail,
        shipping_address: JSON.stringify(shippingAddress),
        line_items: JSON.stringify(mappedLineItems)
      });

      // 5. Update fulfillment status on success
      db.prepare(`
        UPDATE orders 
        SET printify_order_id = ?, fulfillment_status = 'submitted_to_printify' 
        WHERE id = ?
      `).run(printifyOrderId, localOrderId);

      console.log(`[Webhooks] Webhook order successfully pushed to Printify! Printify Order ID: ${printifyOrderId}`);

      res.status(200).json({
        status: 'success',
        message: 'Webhook processed and order sent to Printify',
        local_order_id: localOrderId,
        printify_order_id: printifyOrderId
      });

    } catch (printifyError) {
      console.error('[Webhooks] Failed to submit order to Printify:', printifyError);
      
      // Update status to failed
      db.prepare(`
        UPDATE orders 
        SET fulfillment_status = 'failed' 
        WHERE id = ?
      `).run(localOrderId);

      res.status(500).json({
        status: 'partial_success',
        message: `Order saved locally, but Printify submission failed: ${printifyError.message}`,
        local_order_id: localOrderId
      });
    }

  } catch (error) {
    console.error('[Webhooks] Webhook parsing error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
