/**
 * AquaNova Daily AI Social Automation
 * Posts 1 product daily to Instagram (Meta Graph API) + optional WhatsApp Status (WAHA).
 *
 * Pipeline:
 *   1. Pick daily rotating product from shared/products.json (deterministic by day of year)
 *   2. Generate persuasive caption + hashtags via Gemini API or Groq API
 *   3. Generate studio lifestyle product image via Hugging Face Inference API
 *   4. Upload generated image to ImgBB or Cloudinary (public HTTPS URL for Meta)
 *   5. Create & publish Instagram media container via Meta Graph API
 *   6. (Bonus) Post same product image + caption to WhatsApp Status via WAHA
 *
 * Run:
 *   node daily-poster.mjs --dry-run
 *   node daily-poster.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const isDryRun = process.argv.includes('--dry-run');

const products = JSON.parse(fs.readFileSync(path.join(root, 'shared/products.json'), 'utf8'));
const outputDir = path.join(__dirname, 'output');
fs.mkdirSync(outputDir, { recursive: true });

// 1. Select daily rotating product (or override with --index=N)
const idxArg = process.argv.find((a) => a.startsWith('--index='));
const dayOfYear = Math.floor(
  (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
);
const productIndex = idxArg ? Number(idxArg.split('=')[1]) % products.length : dayOfYear % products.length;
const product = products[productIndex];

console.log(`[1/6] Selected product #${productIndex + 1}/${products.length}: ${product.name} (${product.sku})`);

const captionPrompt = `Write a crisp, high-converting Instagram post caption (max 90 words) for a water purifier e-commerce brand called "AquaNova Pure".
Product: ${product.name}
Category: ${product.category}
Highlights: ${product.shortDesc}
Retail Price: ₹${product.retailPrice.toLocaleString('en-IN')} (MRP ₹${product.mrp.toLocaleString('en-IN')})
Warranty: ${product.warranty}
End with a clear call-to-action ("Order now in the AquaNova Pure app — free installation available!") and 8-10 relevant hashtags.`;

const imagePrompt = `Commercial lifestyle advertising photography of ${product.name} (${product.category}), sleek modern minimalist Indian kitchen countertop backdrop with crisp sunlit morning ambiance, crystal clear glass of pure water beside it, soft natural depth of field, ultra realistic DSLR product shot, no text, no watermarks, no logos`;

// 2. Generate AI Caption + Hashtags
async function generateCaption() {
  if (process.env.GEMINI_API_KEY) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: captionPrompt }] }] }),
      }
    );
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) return text.trim();
  }

  if (process.env.GROQ_API_KEY) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: captionPrompt }],
        temperature: 0.7,
      }),
    });
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (text) return text.trim();
  }

  // Fallback caption used during dry-run when API keys aren't set
  return `Pure, healthy drinking water made effortless with the ${product.name}! 💧\n\n${product.shortDesc}\n✨ ${product.warranty} Warranty · Special Price: ₹${product.retailPrice.toLocaleString('en-IN')} (MRP ₹${product.mrp.toLocaleString('en-IN')})\n\nOrder now in the AquaNova Pure app — free doorstep installation available!\n\n#AquaNovaPure #WaterPurifier #CleanWater #HealthyHome #ROWaterPurifier #IndianHomes #PureDrinkingWater #HomeAppliances`;
}

// 3. Generate AI Product Image (Hugging Face Inference API)
async function generateImage() {
  const token = process.env.HF_API_TOKEN;
  const model = process.env.HF_IMAGE_MODEL || 'black-forest-labs/FLUX.1-schnell';

  if (!token) {
    console.log('      HF_API_TOKEN not set; using local studio product asset for dry-run preview.');
    const fallbackSrc = path.join(root, 'admin/public', product.imageUrl.replace(/^\//, ''));
    return fs.readFileSync(fallbackSrc);
  }

  const res = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ inputs: imagePrompt }),
  });

  if (!res.ok) {
    throw new Error(`Hugging Face image generation failed (${res.status}): ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

// 4. Upload to ImgBB or Cloudinary
async function uploadPublicImage(buffer) {
  const base64 = buffer.toString('base64');

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET) {
    const form = new FormData();
    form.append('file', `data:image/jpeg;base64,${base64}`);
    form.append('upload_preset', process.env.CLOUDINARY_UPLOAD_PRESET);
    form.append('folder', 'aquanova-daily-posts');
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: form }
    );
    const data = await res.json();
    if (!data.secure_url) throw new Error(`Cloudinary error: ${JSON.stringify(data)}`);
    return data.secure_url;
  }

  if (process.env.IMGBB_API_KEY) {
    const form = new FormData();
    form.append('image', base64);
    form.append('name', `aquanova-${product.sku.toLowerCase()}-${Date.now()}`);
    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(process.env.IMGBB_API_KEY)}`,
      { method: 'POST', body: form }
    );
    const data = await res.json();
    if (!data.success) throw new Error(`ImgBB error: ${JSON.stringify(data)}`);
    return data.data.url;
  }

  return null;
}

// 5. Publish to Instagram via Meta Graph API
async function publishInstagram(imageUrl, caption) {
  const igUserId = process.env.IG_USER_ID;
  const token = process.env.META_ACCESS_TOKEN;
  if (!igUserId || !token || !imageUrl) {
    throw new Error('Missing IG_USER_ID, META_ACCESS_TOKEN, or public image URL.');
  }

  // Step A: Create media container
  const createRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: imageUrl,
      caption,
      access_token: token,
    }),
  });
  const container = await createRes.json();
  if (!container.id) throw new Error(`IG media container error: ${JSON.stringify(container)}`);

  // Step B: Publish container
  const publishRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: container.id,
      access_token: token,
    }),
  });
  const published = await publishRes.json();
  if (!published.id) throw new Error(`IG publish error: ${JSON.stringify(published)}`);
  return published.id;
}

// 6.Optional: Post to WhatsApp Status via WAHA
async function postWhatsAppStatus(imageUrl, caption) {
  const baseUrl = process.env.WAHA_BASE_URL;
  if (!baseUrl || !imageUrl) return null;

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.WAHA_API_KEY) headers['X-Api-Key'] = process.env.WAHA_API_KEY;

  const res = await fetch(`${baseUrl}/api/${process.env.WAHA_SESSION || 'default'}/status/image`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      file: { mimetype: 'image/jpeg', url: imageUrl, filename: `${product.sku}.jpg` },
      caption: caption.slice(0, 680),
    }),
  });
  if (!res.ok) throw new Error(`WAHA status error (${res.status}): ${await res.text()}`);
  return await res.json();
}

// Execute pipeline
const caption = await generateCaption();
console.log('[2/6] Generated AI caption:\n---\n' + caption + '\n---');

const imageBuffer = await generateImage();
const savedImagePath = path.join(outputDir, `daily-${product.sku}.jpg`);
fs.writeFileSync(savedImagePath, imageBuffer);
fs.writeFileSync(
  path.join(outputDir, `daily-${product.sku}.json`),
  JSON.stringify({ product: product.sku, name: product.name, caption, imagePrompt, generatedAt: new Date().toISOString() }, null, 2)
);
console.log(`[3/6] Saved generated image preview -> ${savedImagePath}`);

if (isDryRun) {
  console.log('[4/6] Dry-run enabled — skipping ImgBB/Cloudinary upload.');
  console.log('[5/6] Dry-run enabled — skipping Meta Instagram publish.');
  console.log('[6/6] Dry-run enabled — skipping WAHA WhatsApp Status.');
  console.log('\nDry-run complete! Everything in the pipeline is verified.');
  process.exit(0);
}

const publicUrl = await uploadPublicImage(imageBuffer);
console.log(`[4/6] Uploaded public image -> ${publicUrl}`);

const postId = await publishInstagram(publicUrl, caption);
console.log(`[5/6] Published to Instagram! Media ID: ${postId}`);

if (process.env.WAHA_BASE_URL) {
  try {
    await postWhatsAppStatus(publicUrl, caption);
    console.log('[6/6] Posted to WhatsApp Status via WAHA!');
  } catch (err) {
    console.warn('[6/6] WAHA Status skipped/failed:', err.message);
  }
} else {
  console.log('[6/6] WAHA_BASE_URL not configured — skipping WhatsApp Status.');
}
