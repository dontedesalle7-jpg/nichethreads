import { getSetting } from '../db/index.js';

const ETSY_BASE_URL = 'https://api.etsy.com/v3';

/**
 * Creates a draft listing on Etsy OpenAPI v3 or mocks it if no API key is set.
 */
export async function createEtsyDraftListing({
  title,
  description,
  price,
  imageUrl,
  tags = []
}) {
  const apiKey = getSetting('ETSY_API_KEY');
  const accessToken = getSetting('ETSY_ACCESS_TOKEN');
  const shopId = getSetting('ETSY_SHOP_ID', 'mock_etsy_shop_123');
  const shippingProfileId = getSetting('ETSY_SHIPPING_PROFILE_ID', '123456');

  if (!apiKey || apiKey.startsWith('mock_') || apiKey === 'YOUR_ETSY_API_KEY') {
    console.log('[Etsy Service] MOCK Mode: Creating draft listing on Etsy for product:', title);
    return `mock_etsy_listing_${Math.random().toString(36).substring(2, 9)}`;
  }

  try {
    // 1. Create Draft Listing
    // Taxonomy ID for Unisex Adult T-Shirts is generally 10923, and sweatshirt is similar. Let's use 10923 as default
    const body = {
      quantity: 999,
      title: title.substring(0, 140), // Etsy title limit is 140 chars
      description,
      price: parseFloat(price),
      who_made: 'collective', // Since we use Printify, it is a production partner
      when_made: 'made_to_order',
      is_supply: false,
      taxonomy_id: 10923,
      shipping_profile_id: parseInt(shippingProfileId),
      state: 'draft',
      tags: tags.slice(0, 13) // Max 13 tags on Etsy
    };

    const response = await fetch(`${ETSY_BASE_URL}/application/shops/${shopId}/listings`, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Etsy API Error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    const listingId = data.listing_id;

    // 2. Upload listing image (if imageUrl is provided)
    if (imageUrl && listingId) {
      try {
        console.log('[Etsy Service] Uploading image to listing:', listingId);
        // Download the image first
        const imgResponse = await fetch(imageUrl);
        const buffer = Buffer.from(await imgResponse.arrayBuffer());

        // Note: For multipart uploads in native Node fetch, we can use the standard FormData
        const formData = new FormData();
        const blob = new Blob([buffer], { type: imgResponse.headers.get('content-type') || 'image/png' });
        formData.append('image', blob, 'mockup.png');

        const uploadResponse = await fetch(`${ETSY_BASE_URL}/application/shops/${shopId}/listings/${listingId}/images`, {
          method: 'POST',
          headers: {
            'x-api-key': apiKey,
            'Authorization': `Bearer ${accessToken}`
          },
          body: formData
        });

        if (!uploadResponse.ok) {
          console.error('[Etsy Service] Image upload failed:', await uploadResponse.text());
        }
      } catch (imgError) {
        console.error('[Etsy Service] Error uploading mockup image to Etsy:', imgError);
      }
    }

    return listingId;
  } catch (error) {
    console.error('[Etsy Service] Error creating Etsy draft listing:', error);
    throw error;
  }
}
