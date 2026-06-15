import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSetting } from '../db/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../public/uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Removes background from an image using Remove.bg or mocks it if no API key is set.
 * @param {string} imageUrl 
 * @returns {Promise<string>} The path or URL to the processed transparent PNG
 */
export async function removeBackground(imageUrl) {
  const apiKey = getSetting('REMOVE_BG_API_KEY');
  
  if (!apiKey || apiKey.startsWith('mock_') || apiKey === 'YOUR_REMOVE_BG_API_KEY') {
    console.log('[Remove.bg Service] MOCK Mode: Removing background for URL:', imageUrl);
    // In mock mode, we just return the original image URL as the transparent version
    return imageUrl;
  }

  try {
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_url: imageUrl,
        size: 'auto',
        format: 'png'
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Remove.bg API Error: ${response.status} ${errText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Save locally
    const filename = `transparent_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.png`;
    const filePath = path.join(uploadsDir, filename);
    await fs.promises.writeFile(filePath, buffer);
    
    // Return relative URL to the static folder
    return `/uploads/${filename}`;
  } catch (error) {
    console.error('[Remove.bg Service] Error removing background:', error);
    throw error;
  }
}
export default removeBackground;
