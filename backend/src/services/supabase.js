import { createClient } from '@supabase/supabase-js';
import { getSetting } from '../db/index.js';

let supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  
  const url = getSetting('SUPABASE_URL');
  const anonKey = getSetting('SUPABASE_ANON_KEY');
  
  if (!url || !anonKey || url.startsWith('mock_') || url === 'YOUR_SUPABASE_URL') {
    return null;
  }
  
  try {
    supabaseClient = createClient(url, anonKey);
    return supabaseClient;
  } catch (error) {
    console.error('[Supabase Service] Failed to initialize client:', error);
    return null;
  }
}

/**
 * Uploads a buffer to Supabase Storage or mocks it if not configured.
 * @param {Buffer} buffer 
 * @param {string} filename 
 * @param {string} mimeType 
 * @param {string} bucketName 
 * @returns {Promise<string>} Public URL of the uploaded asset
 */
export async function uploadToStorage(buffer, filename, mimeType = 'image/png', bucketName = 'designs') {
  const client = getSupabaseClient();
  
  if (!client) {
    console.log('[Supabase Service] MOCK Mode: Mock uploading file to storage:', filename);
    // Return a mock public URL
    return `https://mock-supabase-storage.local/${bucketName}/${filename}`;
  }

  try {
    const { data, error } = await client.storage
      .from(bucketName)
      .upload(filename, buffer, {
        contentType: mimeType,
        upsert: true
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: publicUrlData } = client.storage
      .from(bucketName)
      .getPublicUrl(filename);

    return publicUrlData.publicUrl;
  } catch (error) {
    console.error('[Supabase Service] Upload error:', error);
    throw error;
  }
}

/**
 * Downloads an image from a URL and uploads it to Supabase Storage.
 * @param {string} imageUrl 
 * @param {string} filename 
 * @returns {Promise<string>} Public URL
 */
export async function uploadUrlToStorage(imageUrl, filename) {
  const client = getSupabaseClient();
  if (!client) {
    console.log('[Supabase Service] MOCK Mode: Mock uploading image URL:', imageUrl);
    return imageUrl; // Fallback to original URL
  }

  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image from URL: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentType = response.headers.get('content-type') || 'image/png';
    
    return await uploadToStorage(buffer, filename, contentType);
  } catch (error) {
    console.error('[Supabase Service] Error uploading image URL:', error);
    throw error;
  }
}
