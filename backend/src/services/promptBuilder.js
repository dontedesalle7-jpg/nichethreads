export const VIBES = {
  WATERCOLOR: 'watercolor',
  VINTAGE_RETRO: 'vintage_retro',
  MINIMALIST_VECTOR: 'minimalist_vector',
  CYBERPUNK: 'cyberpunk',
  DISTRESSED_TEXT: 'distressed_text',
  CUTE_KAWAII: 'cute_kawaii',
  CHALKBOARD_ART: 'chalkboard_art',
  CORPORATE_HUMOR: 'corporate_humor'
};

const vibeMatrices = {
  [VIBES.WATERCOLOR]: {
    promptTemplate: "Beautiful artistic watercolor illustration of [niche] themed design, soft pastel colors, delicate paint splatters, clean solid white background, high resolution, perfect print design, vector style, no shadows",
    negativePrompt: "photorealistic, shadows, gradient background, low-res, ugly, blurry, text, bad anatomy, frame, canvas texture",
    tags: ["watercolor", "artistic", "pastel art", "cute gift", "professional illustration"]
  },
  [VIBES.VINTAGE_RETRO]: {
    promptTemplate: "Distressed vintage retro 1970s style vector graphic for [niche], warm earthy colors, sunset orange and mustard yellow tones, circular retro background, grunge texture, high quality shirt design, white background",
    negativePrompt: "neon, photo, realistic, 3d render, plastic, glossy, clean lines, white border",
    tags: ["vintage", "retro 70s", "distressed graphic", "funny gift", "throwback style"]
  },
  [VIBES.MINIMALIST_VECTOR]: {
    promptTemplate: "Ultra minimalist clean flat vector icon graphic of [niche] theme, simple lines, bold solid colors, modern style, perfectly isolated on white background, premium t-shirt graphic",
    negativePrompt: "watercolor, shading, realistic, gradient, intricate details, complex, shadows, noisy, blurry",
    tags: ["minimalist", "flat design", "modern vector", "clean lines", "simple graphic"]
  },
  [VIBES.CYBERPUNK]: {
    promptTemplate: "Futuristic cyberpunk neon style vector design for [niche], high-tech components, glowing cyan and magenta accents, sleek lines, dark synthwave aesthetic, isolated on solid white background for printing",
    negativePrompt: "watercolor, retro, vintage, pastels, raw photo, realistic, background clutter, shadow",
    tags: ["cyberpunk", "synthwave", "neon glow", "futuristic", "tech aesthetic"]
  },
  [VIBES.DISTRESSED_TEXT]: {
    promptTemplate: "Gritty distressed stamp texture graphic representing [niche], bold stencil typography, retro look, single emblem, weathered look, solid black print, white background",
    negativePrompt: "colorful, watercolor, neon, gradients, clean, high tech, photo, 3d",
    tags: ["distressed text", "gritty graphic", "bold stencil", "vintage print", "rugged emblem"]
  },
  [VIBES.CUTE_KAWAII]: {
    promptTemplate: "Chibi cute kawaii vector character design of [niche] professional tools and elements, smiling faces, pastel pink and blue colors, bold black outlines, clean solid white background, adorable cartoon style",
    negativePrompt: "scary, dark, realistic, photo, watercolor, sketch, complex, gradient, shadows",
    tags: ["cute kawaii", "adorable chibi", "cartoon mascot", "happy gift", "sweet style"]
  },
  [VIBES.CHALKBOARD_ART]: {
    promptTemplate: "Hand-drawn chalk art illustration on chalkboard background representing [niche], rustic detailed lettering, clean white chalk sketch, t-shirt design style, highly detailed chalk textures, blackboard backdrop",
    negativePrompt: "colorful, watercolor, neon, photo, gradient background, flat colors, clean lines",
    tags: ["chalkboard art", "chalk sketch", "hand-drawn", "rustic design", "chalkboard style"]
  },
  [VIBES.CORPORATE_HUMOR]: {
    promptTemplate: "Witty funny corporate webcomic illustration representing [niche] life, comic style, bold outlines, flat colors, dry sarcastic humor theme, white background, print-friendly design",
    negativePrompt: "watercolor, vintage, photorealistic, serious, complex shading, 3d, dark, messy",
    tags: ["work humor", "funny job quote", "office joke", "sarcastic gift", "comic graphic"]
  }
};

/**
 * Builds a prompt construction matrix that takes a niche and vibe and returns optimized prompt details
 * @param {string} niche - e.g. "Pediatric ICU Nurse"
 * @param {string} vibe - e.g. "watercolor", "vintage_retro"
 * @param {string} slogan - optional slogan or text phrase to incorporate
 * @returns {object} { prompt, negativePrompt, title, description, tags }
 */
export function buildPrompt(niche, vibe, slogan = '') {
  const normVibe = (vibe || '').toLowerCase().replace(' ', '_');
  const matrix = vibeMatrices[normVibe] || vibeMatrices[VIBES.WATERCOLOR];
  
  let prompt = matrix.promptTemplate.replace('[niche]', niche);
  if (slogan) {
    prompt += `, with the text phrase "${slogan}" incorporated into the design in high-quality typography`;
  }
  const negativePrompt = matrix.negativePrompt;
  
  const displayVibe = (vibe || '').split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  let title = `${niche} ${displayVibe} Premium Graphic Apparel`;
  if (slogan) {
    title = `"${slogan}" - ${niche} ${displayVibe} Premium Apparel`;
  }
  
  const description = `Celebrate your profession with this custom-designed ${niche} graphic apparel in a classic ${displayVibe} style.${slogan ? ` Features the custom slogan: "${slogan}".` : ''} This unique design features custom artwork optimized for professional print quality. Perfect as a gift for coworkers, friends, or yourself! High-quality printing ensures colors stay bright and bold through every wash.`;
  
  const suggestedTags = [
    niche.toLowerCase(),
    `${niche.toLowerCase()} gift`,
    `${niche.toLowerCase()} shirt`,
    ...matrix.tags
  ].slice(0, 13); // Etsy limit is 13 tags
  
  return {
    prompt,
    negativePrompt,
    title,
    description,
    tags: suggestedTags
  };
}
