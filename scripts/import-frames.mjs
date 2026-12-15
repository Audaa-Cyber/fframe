import fs from 'node:fs';
import path from 'node:path';
import { unzipSync } from 'fflate';

const zipPath = process.argv[2];
if (!zipPath) {
  console.error('Usage: npm run import:frames -- /path/to/extracted-frames.zip');
  process.exit(1);
}
const bytes = fs.readFileSync(zipPath);
const files = unzipSync(new Uint8Array(bytes));
const output = path.resolve('public/reference-frames');
fs.mkdirSync(output, { recursive: true });
let count = 0;
for (const [name, data] of Object.entries(files)) {
  if (!/frame_\d+\.(jpe?g|png|webp)$/i.test(name) || !data.length) continue;
  fs.writeFileSync(path.join(output, path.basename(name)), data);
  count++;
}
console.log(`Imported ${count} reference frames into ${output}`);
