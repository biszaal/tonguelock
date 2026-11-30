import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const images = join(root, 'images');
const sounds = join(root, 'sounds');
mkdirSync(images, { recursive: true });
mkdirSync(sounds, { recursive: true });

const navy = [0x1a, 0x14, 0x23, 255];
const cream = [0xf6, 0xf0, 0xe4, 255];
const coral = [0xff, 0x5a, 0x36, 255];
const white = [255, 255, 255, 255];
const clear = [0, 0, 0, 0];

function crc(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let i = 0; i < 8; i += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), 8 + data.length);
  return out;
}

function png(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function blend(dst, src) {
  const a = src[3] / 255;
  if (a === 0) return dst;
  if (a === 1 || dst[3] === 0) return src;
  const outA = a + (dst[3] / 255) * (1 - a);
  return [0, 1, 2].map((i) => Math.round((src[i] * a + dst[i] * (dst[3] / 255) * (1 - a)) / outA)).concat(Math.round(outA * 255));
}

function roundedRect(px, x, y, w, h, r, colour, width, height) {
  for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy += 1) {
    for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx += 1) {
      const dx = xx < x + r ? x + r - xx : xx > x + w - r ? xx - (x + w - r) : 0;
      const dy = yy < y + r ? y + r - yy : yy > y + h - r ? yy - (y + h - r) : 0;
      if (dx * dx + dy * dy > r * r) continue;
      const i = (yy * width + xx) * 4;
      const next = blend([px[i], px[i + 1], px[i + 2], px[i + 3]], colour);
      px[i] = next[0];
      px[i + 1] = next[1];
      px[i + 2] = next[2];
      px[i + 3] = next[3];
    }
  }
}

function circle(px, cx, cy, radius, colour, width, height, hole = 0) {
  const r2 = radius * radius;
  const h2 = hole * hole;
  for (let yy = Math.max(0, Math.floor(cy - radius)); yy < Math.min(height, Math.ceil(cy + radius)); yy += 1) {
    for (let xx = Math.max(0, Math.floor(cx - radius)); xx < Math.min(width, Math.ceil(cx + radius)); xx += 1) {
      const d = (xx - cx) ** 2 + (yy - cy) ** 2;
      if (d > r2 || d < h2) continue;
      const i = (yy * width + xx) * 4;
      const next = blend([px[i], px[i + 1], px[i + 2], px[i + 3]], colour);
      px[i] = next[0];
      px[i + 1] = next[1];
      px[i + 2] = next[2];
      px[i + 3] = next[3];
    }
  }
}

function mark(size, { background, ink, accent }) {
  const px = Buffer.alloc(size * size * 4, 0);
  if (background) {
    for (let i = 0; i < px.length; i += 4) {
      px[i] = background[0];
      px[i + 1] = background[1];
      px[i + 2] = background[2];
      px[i + 3] = background[3];
    }
  }
  const card = Math.round(size * 0.62);
  const x = Math.round((size - card) / 2);
  const y = Math.round((size - card) / 2 - size * 0.02);
  roundedRect(px, x, y, card, card, Math.round(size * 0.08), ink, size, size);
  const clasp = Math.round(size * 0.16);
  circle(px, size / 2, y + card * 0.42, clasp, accent, size, size, Math.round(clasp * 0.46));
  roundedRect(
    px,
    Math.round(size / 2 - clasp * 0.72),
    Math.round(y + card * 0.46),
    Math.round(clasp * 1.44),
    Math.round(clasp * 1.15),
    Math.round(size * 0.04),
    accent,
    size,
    size,
  );
  return png(size, size, px);
}

writeFileSync(join(images, 'icon.png'), mark(1024, { background: navy, ink: cream, accent: coral }));
writeFileSync(join(images, 'android-icon-foreground.png'), mark(1024, { background: null, ink: cream, accent: coral }));
writeFileSync(join(images, 'android-icon-monochrome.png'), mark(1024, { background: null, ink: white, accent: white }));
writeFileSync(join(images, 'splash-icon.png'), mark(1024, { background: null, ink: cream, accent: coral }));
writeFileSync(join(images, 'favicon.png'), mark(48, { background: navy, ink: cream, accent: coral }));

const rate = 22050;
const duration = 0.07;
const count = Math.floor(rate * duration);
const samples = [];
for (let i = 0; i < count; i += 1) {
  const t = i / rate;
  const env = Math.exp(-t * 42);
  samples.push(Math.sin(2 * Math.PI * 880 * t) * 0.35 * env);
}
const data = Buffer.alloc(samples.length * 2);
samples.forEach((sample, index) => data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sample * 32767))), index * 2));
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24);
header.writeUInt32LE(rate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
writeFileSync(join(sounds, 'tick.wav'), Buffer.concat([header, data]));

console.log('Wrote icons and tick');
