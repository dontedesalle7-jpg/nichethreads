import express from 'express';
import { randomUUID } from 'crypto';
import db from '../db/index.js';
import { buildPrompt } from '../services/promptBuilder.js';
import { generateImageJob, getGenerationResult } from '../services/leonardo.js';
import { removeBackground } from '../services/removeBg.js';
import { uploadUrlToStorage } from '../services/supabase.js';

const router = express.Router();

// GET all designs
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM designs ORDER BY created_at DESC');
    const designs = stmt.all();
    res.json(designs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET design by ID
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM designs WHERE id = ?');
    const design = stmt.get(req.params.id);
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }
    res.json(design);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/generate-design
router.post('/generate-design', async (req, res) => {
  const { niche, vibe, slogan } = req.body;
  if (!niche || !vibe) {
    return res.status(400).json({ error: 'Niche and vibe are required' });
  }

  try {
    // 1. Build prompt matrix with optional slogan
    const promptDetails = buildPrompt(niche, vibe, slogan);
    const designId = randomUUID();
    const createdAt = new Date().toISOString();

    // 2. Insert as pending/generating
    db.prepare(`
      INSERT INTO designs (id, niche, vibe, prompt, status, created_at)
      VALUES (?, ?, ?, ?, 'generating', ?)
    `).run(designId, niche, vibe, promptDetails.prompt, createdAt);

    // 3. Trigger Leonardo image generation job
    const jobId = await generateImageJob({
      prompt: promptDetails.prompt,
      negativePrompt: promptDetails.negativePrompt
    });

    // Respond immediately to avoid timeouts
    res.status(202).json({
      id: designId,
      niche,
      vibe,
      slogan: slogan || '',
      prompt: promptDetails.prompt,
      status: 'generating',
      created_at: createdAt
    });

    // 4. Async background polling process
    (async () => {
      let attempts = 0;
      const maxAttempts = 15;
      const delay = 4000; // 4 seconds

      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delay));
        attempts++;

        try {
          const result = await getGenerationResult(jobId);
          if (result.status === 'COMPLETE' && result.imageUrl) {
            // Update database to completed
            db.prepare('UPDATE designs SET original_url = ?, status = ? WHERE id = ?')
              .run(result.imageUrl, 'completed_original', designId);
            console.log(`[Designs Route] Generation complete for design ${designId}: ${result.imageUrl}`);
            break;
          } else if (result.status === 'FAILED') {
            db.prepare('UPDATE designs SET status = ? WHERE id = ?')
              .run('failed', designId);
            console.error(`[Designs Route] Generation failed for design ${designId}`);
            break;
          }
        } catch (pollError) {
          console.error(`[Designs Route] Error polling job ${jobId} for design ${designId}:`, pollError);
        }
      }

      // If timed out
      if (attempts >= maxAttempts) {
        db.prepare("UPDATE designs SET status = 'failed' WHERE id = ? AND status = 'generating'")
          .run(designId);
        console.error(`[Designs Route] Generation timed out for design ${designId}`);
      }
    })();

  } catch (error) {
    console.error('[Designs Route] Error generating design:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/remove-bg
router.post('/remove-bg', async (req, res) => {
  const { designId, image_url, imageUrl } = req.body;
  const targetUrl = image_url || imageUrl;

  if (!designId && !targetUrl) {
    return res.status(400).json({ error: 'Either designId or imageUrl is required' });
  }

  try {
    if (targetUrl) {
      // 1. Remove background directly from image URL
      console.log('[Designs Route] Removing background directly from URL:', targetUrl);
      const transparentUrl = await removeBackground(targetUrl);
      const supabaseUrl = await uploadUrlToStorage(transparentUrl, `transparent_url_${Date.now()}.png`);
      return res.json({
        original_url: targetUrl,
        transparent_url: transparentUrl,
        supabase_url: supabaseUrl || transparentUrl
      });
    }

    // 2. Fetch design from DB
    const design = db.prepare('SELECT * FROM designs WHERE id = ?').get(designId);
    if (!design) {
      return res.status(404).json({ error: 'Design not found' });
    }

    if (!design.original_url) {
      return res.status(400).json({ error: 'Design does not have an original image URL yet' });
    }

    // Update status to processing background removal
    db.prepare("UPDATE designs SET status = 'removing_background' WHERE id = ?").run(designId);

    // 3. Remove background
    const transparentUrl = await removeBackground(design.original_url);

    // 4. Upload to Supabase Storage if configured
    const supabaseUrl = await uploadUrlToStorage(transparentUrl, `transparent_${designId}.png`);

    // 5. Update DB
    db.prepare('UPDATE designs SET transparent_url = ?, supabase_url = ?, status = ? WHERE id = ?')
      .run(transparentUrl, supabaseUrl || transparentUrl, 'completed', designId);

    const updatedDesign = db.prepare('SELECT * FROM designs WHERE id = ?').get(designId);
    res.json(updatedDesign);

  } catch (error) {
    console.error('[Designs Route] Error removing background:', error);
    if (designId) {
      db.prepare("UPDATE designs SET status = 'failed' WHERE id = ?").run(designId);
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;
