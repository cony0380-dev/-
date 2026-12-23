import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

type RGB = [number, number, number];

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function inRoundedRect(
  x: number,
  y: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  radius: number
): boolean {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.min(Math.max(x, rx + radius), rx + rw - radius);
  const cy = Math.min(Math.max(y, ry + radius), ry + rh - radius);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function inCircle(x: number, y: number, cx: number, cy: number, r: number): boolean {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function inTailTriangle(x: number, y: number, p: (v: number) => number): boolean {
  // Triangle (168,350), (168,412), (244,350)
  const x0 = p(168);
  const y0 = p(350);
  const x1 = p(168);
  const y1 = p(412);
  const x2 = p(244);
  const y2 = p(350);
  if (x < x0 || x > x2 || y < y0 || y > y1) return false;
  const edgeY = y1 - ((x - x1) / (x2 - x1)) * (y1 - y2);
  return y <= edgeY;
}

function renderIconPng(size: number, maskable: boolean): Buffer {
  const bg: RGB = [15, 92, 92]; // #0F5C5C
  const cream: RGB = [247, 245, 240]; // #F7F5F0
  const orange: RGB = [194, 65, 12]; // #C2410C
  const peach: RGB = [253, 186, 116]; // #FDBA74
  const muted: RGB = [148, 163, 184]; // #94A3B8

  const scale = maskable ? 0.72 : 1;
  const offset = (size * (1 - scale)) / 2;
  const map = (coord512: number) => offset + (coord512 / 512) * size * scale;
  const sc = (len512: number) => (len512 / 512) * size * scale;

  const sample = (x: number, y: number): RGB => {
    // Speech bubble cream card + tail
    if (
      inRoundedRect(x, y, map(88), map(108), sc(336), sc(248), sc(44)) ||
      inTailTriangle(x, y, map)
    ) {
      if (inRoundedRect(x, y, map(136), map(160), sc(184), sc(32), sc(16))) return bg;
      if (inRoundedRect(x, y, map(136), map(216), sc(240), sc(28), sc(14))) return orange;
      if (inRoundedRect(x, y, map(136), map(268), sc(144), sc(28), sc(14))) return muted;
      if (inCircle(x, y, map(352), map(176), sc(24))) return peach;
      return cream;
    }
    return bg;
  };

  // Raw PNG scanlines with 2x2 supersampling for crisp edges
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter type None
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const oy of [0.25, 0.75]) {
        for (const ox of [0.25, 0.75]) {
          const [sr, sg, sb] = sample(x + ox, y + oy);
          r += sr;
          g += sg;
          b += sb;
        }
      }
      const idx = rowStart + 1 + x * 4;
      raw[idx] = Math.round(r / 4);
      raw[idx + 1] = Math.round(g / 4);
      raw[idx + 2] = Math.round(b / 4);
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), renderIconPng(192, false));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), renderIconPng(512, false));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), renderIconPng(512, true));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), renderIconPng(180, false));

console.log('Generated PWA PNG icons in public/.');
