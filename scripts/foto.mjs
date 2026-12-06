import fs from 'node:fs';
import path from 'node:path';
import { photoUrls } from '../db/dummy-data.mjs';

const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
const dataUrl = (mime, buf) => `data:${mime};base64,${buf.toString('base64')}`;

export async function loadPhoto(key) {
  for (const [ext, mime] of Object.entries(MIME)) {
    const p = path.resolve(process.cwd(), 'db/foto', `${key}.${ext}`);
    if (fs.existsSync(p)) return dataUrl(mime, fs.readFileSync(p));
  }
  return photoUrls[key] ?? null; // dimuat browser langsung dalam resolusi tinggi
}
