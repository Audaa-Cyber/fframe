import fs from 'node:fs';
import path from 'node:path';
import { unzipSync } from 'fflate';
import sharp from 'sharp';

const zipPath = process.argv[2];
if (!zipPath) {
  console.error('Usage: npm run import:frames -- /absolute/path/to/frames.zip');
  process.exit(1);
}
if (!fs.existsSync(zipPath)) {
  console.error(`Frame archive not found: ${zipPath}`);
  process.exit(1);
}

const archive = unzipSync(new Uint8Array(fs.readFileSync(zipPath)));
const output = path.resolve('public/frames');
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

const entries = Object.entries(archive)
  .filter(([name, data]) => /frame_\d+\.(jpe?g|png|webp)$/i.test(name) && data.length)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));

if (entries.length !== 187) {
  console.warn(`Expected 187 frames, found ${entries.length}. Importing the available frames.`);
}

let totalBytes = 0;
for (const [name, data] of entries) {
  const match = path.basename(name).match(/frame_(\d+)/i);
  const number = Number(match?.[1]);
  const destination = path.join(output, `frame_${String(number).padStart(3, '0')}.webp`);
  await sharp(Buffer.from(data))
    .rotate()
    .webp({ quality: 72, effort: 4 })
    .toFile(destination);
  totalBytes += fs.statSync(destination).size;
  console.log(`Optimized ${path.basename(name)} → ${path.basename(destination)}`);
}

console.log(`Imported ${entries.length} frames into ${output}`);
console.log(`Optimized frame payload: ${(totalBytes / 1024 / 1024).toFixed(2)} MiB`);
