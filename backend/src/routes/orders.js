import express from 'express';
import db from '../db/index.js';

const router = express.Router();

// GET all orders
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = stmt.all().map(order => ({
      ...order,
      shipping_address: typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address,
      line_items: typeof order.line_items === 'string' ? JSON.parse(order.line_items) : order.line_items
    }));
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET order by ID
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM orders WHERE id = ?');
    const order = stmt.get(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({
      ...order,
      shipping_address: typeof order.shipping_address === 'string' ? JSON.parse(order.shipping_address) : order.shipping_address,
      line_items: typeof order.line_items === 'string' ? JSON.parse(order.line_items) : order.line_items
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/orders - Manually create a mock order (for testing)
router.post('/', (req, res) => {
  const {
    id,
    source = 'manual',
    source_order_id,
    customer_name,
    customer_email,
    shipping_address,
    line_items
  } = req.body;

  if (!customer_name || !customer_email || !line_items) {
    return res.status(400).json({ error: 'customer_name, customer_email, and line_items are required.' });
  }

  try {
    const orderId = id || `order_${Date.now()}`;
    const cleanSourceOrderId = source_order_id || `ext_${Math.random().toString(36).substring(2, 9)}`;
    const createdAt = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (id, source, source_order_id, customer_name, customer_email, shipping_address, line_items, fulfillment_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(
      orderId,
      source,
      cleanSourceOrderId,
      customer_name,
      customer_email,
      JSON.stringify(shipping_address || {}),
      JSON.stringify(line_items || []),
      createdAt
    );

    const savedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.status(201).json({
      ...savedOrder,
      shipping_address: JSON.parse(savedOrder.shipping_address),
      line_items: JSON.parse(savedOrder.line_items)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
