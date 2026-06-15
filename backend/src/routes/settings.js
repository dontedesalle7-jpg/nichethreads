import express from 'express';
import db, { getSetting, setSetting } from '../db/index.js';

const router = express.Router();

// GET all settings
router.get('/', (req, res) => {
  try {
    const keys = [
      'LEONARDO_API_KEY',
      'LEONARDO_MODEL_ID',
      'REMOVE_BG_API_KEY',
      'SUPABASE_URL',
      'SUPABASE_ANON_KEY',
      'PRINTIFY_API_KEY',
      'PRINTIFY_SHOP_ID',
      'ETSY_API_KEY',
      'ETSY_ACCESS_TOKEN',
      'ETSY_SHOP_ID',
      'ETSY_SHIPPING_PROFILE_ID',
      'SHOPIFY_SHOP_NAME',
      'SHOPIFY_ADMIN_ACCESS_TOKEN'
    ];

    const settingsObj = {};
    keys.forEach(key => {
      // Get setting, obscuring sensitive keys in the response for security
      const val = getSetting(key, '');
      if (val && (key.includes('KEY') || key.includes('TOKEN') || key.includes('SECRET'))) {
        settingsObj[key] = val.substring(0, 4) + '...' + val.substring(Math.max(0, val.length - 4));
      } else {
        settingsObj[key] = val;
      }
    });

    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/settings - Update configuration settings
router.post('/', (req, res) => {
  const settings = req.body;

  if (typeof settings !== 'object') {
    return res.status(400).json({ error: 'Settings must be a key-value object' });
  }

  try {
    const results = {};
    Object.entries(settings).forEach(([key, value]) => {
      // Don't overwrite with obscured placeholder
      if (value && value.includes('...')) {
        results[key] = 'skipped_placeholder';
        return;
      }
      const success = setSetting(key, value?.toString() || '');
      results[key] = success ? 'updated' : 'failed';
    });

    res.json({
      message: 'Settings updated successfully',
      results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
