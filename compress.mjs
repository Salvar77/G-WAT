import sharp from 'sharp';
import { readdir, stat, rename } from 'fs/promises';
import { join, extname, basename } from 'path';

const QUALITY = 80;
const MIN_SIZE_KB = 500; // Only compress files larger than 500KB to save time, others are fine

async function compressImage(filePath) {
  const ext = extname(filePath).toLowerCase();
  const name = basename(filePath);
  
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) return;
  
  const stats = await stat(filePath);
  if (stats.size < MIN_SIZE_KB * 1024) {
    console.log(`  ⏭️  Skip (too small): ${name} (${(stats.size / 1024).toFixed(1)} KB)`);
    return;
  }
  
  const outPath = filePath.replace(/\.(png|jpg|jpeg)$/i, '.webp');
  
  try {
    await sharp(filePath)
      .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true }) // Downscale massive images
      .webp({ quality: QUALITY })
      .toFile(outPath);
    
    const newStats = await stat(outPath);
    const savings = ((1 - newStats.size / stats.size) * 100).toFixed(1);
    console.log(`  ✅ ${name} → ${basename(outPath)}  |  ${(stats.size / 1024).toFixed(0)} KB → ${(newStats.size / 1024).toFixed(0)} KB  (${savings}% smaller)`);
  } catch (err) {
    console.error(`  ❌ Failed: ${name} — ${err.message}`);
  }
}

async function walkDir(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkDir(fullPath);
    } else {
      await compressImage(fullPath);
    }
  }
}

console.log('\n🖼️  Compressing images to WebP...\n');

await walkDir('assets/image');

console.log('\n✨ Done!\n');
