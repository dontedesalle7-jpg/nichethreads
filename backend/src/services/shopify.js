import { getSetting } from '../db/index.js';

/**
 * Creates a draft product on Shopify REST API or mocks it if no API key is set.
 */
export async function createShopifyDraftProduct({
  title,
  description,
  price,
  imageUrl,
  tags = []
}) {
  const shopName = getSetting('SHOPIFY_SHOP_NAME');
  const accessToken = getSetting('SHOPIFY_ADMIN_ACCESS_TOKEN');

  if (!shopName || !accessToken || accessToken.startsWith('mock_') || accessToken === 'YOUR_SHOPIFY_ACCESS_TOKEN') {
    console.log('[Shopify Service] MOCK Mode: Creating draft product on Shopify:', title);
    return `mock_shopify_product_${Math.random().toString(36).substring(2, 9)}`;
  }

  try {
    const cleanShopName = shopName.replace('.myshopify.com', '');
    const url = `https://${cleanShopName}.myshopify.com/admin/api/2023-10/products.json`;

    const body = {
      product: {
        title,
        body_html: description,
        vendor: 'NicheThreads',
        product_type: 'Apparel',
        status: 'draft',
        tags: tags.join(', '),
        images: imageUrl ? [{ src: imageUrl }] : [],
        variants: [
          {
            price: parseFloat(price).toFixed(2),
            sku: `NT-${Date.now()}`,
            inventory_policy: 'deny',
            fulfillment_service: 'manual'
          }
        ]
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Shopify API Error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    return data.product.id.toString();
  } catch (error) {
    console.error('[Shopify Service] Error creating Shopify product:', error);
    throw error;
  }
}
export default createShopifyDraftProduct;
