/**
 * Uploads local product studio images to ImgBB (free tier) or Cloudinary (free tier)
 * and outputs a JSON mapping of imageKey -> public HTTPS URL.
 *
 * Usage (PowerShell):
 *   $env:IMGBB_API_KEY="your_key"; node scripts/upload-images.mjs
 *   # OR for Cloudinary:
 *   $env:CLOUDINARY_CLOUD_NAME="..."; $env:CLOUDINARY_UPLOAD_PRESET="..."; node scripts/upload-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imagesDir = path.resolve(__dirname, '../admin/public/products');
const outFile = path.resolve(__dirname, '../shared/image-urls.json');

const imgbbKey = process.env.IMGBB_API_KEY;
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

if (!imgbbKey && !(cloudName && uploadPreset)) {
  console.error('Set IMGBB_API_KEY or both CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET.');
  process.exit(1);
}

const files = fs.readdirSync(imagesDir).filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
const mapping = {};

for (const file of files) {
  const fullPath = path.join(imagesDir, file);
  const key = path.basename(file, path.extname(file));
  const buffer = fs.readFileSync(fullPath);
  const base64 = buffer.toString('base64');

  if (cloudName && uploadPreset) {
    const form = new FormData();
    form.append('file', `data:image/${path.extname(file).slice(1)};base64,${base64}`);
    form.append('upload_preset', uploadPreset);
    form.append('folder', 'aquanova-products');
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: form,
    });
    const data = await res.json();
    if (!data.secure_url) throw new Error(`Cloudinary upload failed for ${file}: ${JSON.stringify(data)}`);
    mapping[key] = data.secure_url;
  } else {
    const form = new FormData();
    form.append('image', base64);
    form.append('name', key);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`, {
      method: 'POST',
      body: form,
    });
    const data = await res.json();
    if (!data.success) throw new Error(`ImgBB upload failed for ${file}: ${JSON.stringify(data)}`);
    mapping[key] = data.data.url;
  }

  console.log(`Uploaded ${key} -> ${mapping[key]}`);
}

fs.writeFileSync(outFile, JSON.stringify(mapping, null, 2));
console.log(`\nSaved ${Object.keys(mapping).length} public image URLs to ${outFile}`);
