import { getSetting } from '../db/index.js';

/**
 * Triggers a Leonardo.ai image generation job or mocks it if no API key is set.
 * @param {object} params { prompt, negativePrompt, width, height }
 * @returns {Promise<string>} The generation ID
 */
export async function generateImageJob({ prompt, negativePrompt, width = 1024, height = 1024 }) {
  const apiKey = getSetting('LEONARDO_API_KEY');
  const modelId = getSetting('LEONARDO_MODEL_ID', 'ac614f96-1082-45bf-beac-b99412eb943b'); // Vision XL default
  
  if (!apiKey || apiKey.startsWith('mock_') || apiKey === 'YOUR_LEONARDO_API_KEY') {
    console.log('[Leonardo Service] MOCK Mode: Triggering image gen job for prompt:', prompt);
    // Return a random mock job ID
    return `mock_job_${Math.random().toString(36).substring(2, 15)}`;
  }

  try {
    const response = await fetch('https://cloud.leonardo.ai/api/rest/v1/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        negative_prompt: negativePrompt || "",
        modelId,
        width,
        height,
        num_images: 1,
        presetStyle: "NONE"
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Leonardo API Error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    if (!data.sdGenerationJob || !data.sdGenerationJob.generationId) {
      throw new Error('Leonardo API did not return a valid generation ID');
    }

    return data.sdGenerationJob.generationId;
  } catch (error) {
    console.error('[Leonardo Service] Error triggering image job:', error);
    throw error;
  }
}

/**
 * Polls the Leonardo.ai generation status or mocks it.
 * @param {string} generationId 
 * @returns {Promise<object>} { status, imageUrl }
 */
export async function getGenerationResult(generationId) {
  const apiKey = getSetting('LEONARDO_API_KEY');
  
  if (generationId.startsWith('mock_job_')) {
    console.log('[Leonardo Service] MOCK Mode: Polling job:', generationId);
    // Simulate delay: we just return COMPLETE instantly for ease of demo
    const mockImages = [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=80', // Beautiful watercolor flowers
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80', // Cool flat vector graphics
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80', // Modern vector design
      'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=80'  // Chalkboard-like design sketch
    ];
    // Return a semi-random but stable image based on the generation ID hash
    const index = Math.abs(generationId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % mockImages.length;
    return {
      status: 'COMPLETE',
      imageUrl: mockImages[index]
    };
  }

  try {
    const response = await fetch(`https://cloud.leonardo.ai/api/rest/v1/generations/${generationId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Leonardo API Error: ${response.status} ${errText}`);
    }

    const data = await response.json();
    const job = data.generations_by_pk;
    
    if (!job) {
      return { status: 'PENDING', imageUrl: null };
    }

    if (job.status === 'COMPLETE' || job.status === 'SUCCESS') {
      const images = job.generated_images || [];
      if (images.length === 0) {
        throw new Error('Leonardo job completed but returned no images');
      }
      return {
        status: 'COMPLETE',
        imageUrl: images[0].url
      };
    } else if (job.status === 'FAILED') {
      return { status: 'FAILED', imageUrl: null };
    } else {
      return { status: 'PENDING', imageUrl: null };
    }
  } catch (error) {
    console.error('[Leonardo Service] Error polling image result:', error);
    throw error;
  }
}
