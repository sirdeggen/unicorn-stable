// Renders the app icons from scripts/icon.svg (a felt unicorn on a raspberry quilt). Needs sharp (a dev dependency).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const svg = fs.readFileSync(path.join(root, 'scripts/icon.svg'), 'utf8');
// The maskable icon keeps all the art inside the central 80%; the quilted ground still reaches the corners.
const maskable = svg.replace('<g id="art">', '<g id="art" transform="translate(102.4 102.4) scale(0.8)">');
const out = (...p) => path.join(root, 'public', ...p);
fs.mkdirSync(out('icons'), { recursive: true });
const png = (source, size, file) => sharp(Buffer.from(source)).resize(size, size).png({ compressionLevel: 9 }).toFile(file);
await Promise.all([
  png(svg, 192, out('icons/icon-192.png')),
  png(svg, 512, out('icons/icon-512.png')),
  png(maskable, 512, out('icons/icon-maskable-512.png')),
  png(svg, 180, out('apple-touch-icon.png')),
]);
console.log('icons written');
