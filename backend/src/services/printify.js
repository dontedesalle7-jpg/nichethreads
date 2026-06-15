import { getSetting } from '../db/index.js';

const PRINTIFY_BASE_URL = 'https://api.printify.com/v1';

/**
 * Helper to make requests to Printify API
 */
async function printifyRequest(endpoint, method = 'GET', body = null) {
  const apiKey = getSetting('PRINTIFY_API_KEY');
  if (!apiKey || apiKey.startsWith('mock_') || apiKey === 'YOUR_PRINTIFY_API_KEY') {
    return null;
  }

  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };

  const config = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${PRINTIFY_BASE_URL}${endpoint}`, config);
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Printify API Error: ${response.status} ${errText}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`[Printify API Request Error] on ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Upload an image to Printify's media library.
 * @param {string} imageUrl 
 * @param {string} fileName 
 * @returns {Promise<string>} Image ID
 */
export async function uploadImageToPrintify(imageUrl, fileName = 'design.png') {
  const result = await printifyRequest('/uploads/images.json', 'POST', {
    file_name: fileName,
    url: imageUrl
  });

  if (!result) {
    console.log('[Printify Service] MOCK Mode: Mock uploading image to Printify:', imageUrl);
    return `mock_image_id_${Math.random().toString(36).substring(2, 9)}`;
  }

  return result.id;
}

/**
 * Create a printify product.
 * @param {object} params { designUrl, title, description, blueprintId, printProviderId, price }
 * @returns {Promise<object>} Product details including Printify product ID and mockups
 */
export async function createPrintifyProduct({
  designUrl,
  title,
  description,
  blueprintId = 71, // Bella+Canvas 3001
  printProviderId = 2, // Monster Digital
  price = 24.99
}) {
  const shopId = getSetting('PRINTIFY_SHOP_ID', 'mock_shop_id_123');
  
  // 1. Upload image to printify first
  const imageId = await uploadImageToPrintify(designUrl, `${title.replace(/\s+/g, '_')}.png`);
  
  const result = await printifyRequest(`/shops/${shopId}/products.json`, 'POST', {
    title,
    description,
    blueprint_id: parseInt(blueprintId),
    print_provider_id: parseInt(printProviderId),
    variants: [
      { id: 1001, price: Math.round(price * 100), is_enabled: true },
      { id: 1002, price: Math.round(price * 100), is_enabled: true }
    ],
    print_areas: [
      {
        variant_ids: [1001, 1002],
        placeholders: [
          {
            position: 'front',
            images: [
              {
                id: imageId,
                x: 0.5,
                y: 0.5,
                scale: 1,
                angle: 0
              }
            ]
          }
        ]
      }
    ]
  });

  if (!result) {
    console.log('[Printify Service] MOCK Mode: Creating mock product on Printify');
    const mockProductId = `mock_prod_${Math.random().toString(36).substring(2, 9)}`;
    return {
      id: mockProductId,
      title,
      description,
      price,
      mockup_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=80', // Beautiful white t-shirt mockup
      blueprint_id: blueprintId,
      print_provider_id: printProviderId
    };
  }

  // Get first mockup image if available
  const mockupUrl = result.images && result.images[0] ? result.images[0].src : '';

  return {
    id: result.id,
    title: result.title,
    description: result.description,
    price: (result.variants && result.variants[0] ? result.variants[0].price / 100 : price),
    mockup_url: mockupUrl,
    blueprint_id: blueprintId,
    print_provider_id: printProviderId
  };
}

/**
 * Submits an order to Printify for fulfillment.
 * @param {object} orderData Shipping info and line items
 * @returns {Promise<string>} Printify Order ID
 */
export async function submitOrderToPrintify(orderData) {
  const shopId = getSetting('PRINTIFY_SHOP_ID', 'mock_shop_id_123');
  
  // Parse line items if they are JSON strings
  const lineItems = typeof orderData.line_items === 'string' ? JSON.parse(orderData.line_items) : orderData.line_items;
  const shippingAddress = typeof orderData.shipping_address === 'string' ? JSON.parse(orderData.shipping_address) : orderData.shipping_address;

  const result = await printifyRequest(`/shops/${shopId}/orders.json`, 'POST', {
    external_id: orderData.source_order_id,
    line_items: lineItems.map(item => ({
      printify_product_id: item.printify_product_id,
      variant_id: item.variant_id || 1001,
      quantity: item.quantity || 1
    })),
    shipping_method: 1,
    address_to: {
      first_name: orderData.customer_name.split(' ')[0] || '',
      last_name: orderData.customer_name.split(' ').slice(1).join(' ') || '',
      email: orderData.customer_email,
      phone: shippingAddress.phone || '0000000000',
      country: shippingAddress.country || 'US',
      region: shippingAddress.state || '',
      city: shippingAddress.city || '',
      address1: shippingAddress.address1 || '',
      address2: shippingAddress.address2 || '',
      zip: shippingAddress.zip || ''
    }
  });

  if (!result) {
    console.log('[Printify Service] MOCK Mode: Mock submitting order to Printify');
    return `mock_order_${Math.random().toString(36).substring(2, 9)}`;
  }

  return result.id;
}
