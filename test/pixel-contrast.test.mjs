import assert from 'node:assert/strict';
import test from 'node:test';
import zlib from 'node:zlib';
import { contrastFindings, decodePng, luma, wcagRatio } from '../lib/pixel-contrast.mjs';

function crc32(buf) {
  let crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    let c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, sum]);
}

// A plain 8-bit RGB PNG, filter 0 on every row. Good enough to round-trip through decodePng.
function buildPng(width, height, pixel) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3);
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      row[1 + x * 3] = r;
      row[2 + x * 3] = g;
      row[3 + x * 3] = b;
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const box = (extra = {}) => ({ sel: 'p', text: 'sample', x: 0, y: 0, w: 40, h: 40, rgb: [0, 0, 0], fontSize: 16, fontWeight: 400, ...extra });

test('decodePng reads the pixels of a screenshot back out', () => {
  const png = buildPng(2, 2, (x, y) => (x === 0 && y === 0 ? [255, 255, 255] : x === 1 && y === 1 ? [16, 32, 48] : [0, 0, 0]));
  const image = decodePng(png);
  assert.equal(image.width, 2);
  assert.equal(image.height, 2);
  assert.equal(image.channels, 3);
  assert.deepEqual([...image.data.subarray(0, 3)], [255, 255, 255]);
  assert.deepEqual([...image.data.subarray(9, 12)], [16, 32, 48]);
});

// Re-encodes the same pixels with one scanline filter per row class, the way real encoders mix them.
function buildFilteredPng(width, height, pixel, filterOf) {
  const bpp = 3;
  const stride = width * bpp;
  const rows = [];
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(stride);
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      row[x * 3] = r;
      row[x * 3 + 1] = g;
      row[x * 3 + 2] = b;
    }
    const filter = filterOf(y);
    const out = Buffer.alloc(1 + stride);
    out[0] = filter;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? row[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = row[x];
      if (filter === 1) v -= a;
      else if (filter === 2) v -= b;
      else if (filter === 3) v -= (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v -= pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[x + 1] = v & 255;
    }
    rows.push(out);
    prev = row;
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

test('PNG rows under every scanline filter decode back to the same pixels', () => {
  const pixel = (x, y) => [(x * 37 + y * 11) & 255, (x * 7 + y * 53) & 255, (x * 19 + y * 29) & 255];
  const plain = decodePng(buildPng(5, 5, pixel));
  for (const filter of [1, 2, 3, 4]) {
    const image = decodePng(buildFilteredPng(5, 5, pixel, () => filter));
    assert.deepEqual([...image.data], [...plain.data], `filter ${filter}`);
  }
  // A real encoder switches filters row by row.
  const mixed = decodePng(buildFilteredPng(5, 5, pixel, (y) => y % 5));
  assert.deepEqual([...mixed.data], [...plain.data], 'mixed filters');
});

test('junk is refused instead of guessed at', () => {
  assert.throws(() => decodePng(Buffer.from('not a png at all')), /not a PNG/);
  const png = buildPng(1, 1, () => [0, 0, 0]);
  png[24] = 16; // IHDR bit depth byte: 16-bit PNGs are not something a Playwright screenshot can be
  assert.throws(() => decodePng(png), /unsupported PNG/);
});

test('Black on white passes and gray on gray is a contrast finding', () => {
  const image = decodePng(buildPng(40, 40, () => [255, 255, 255]));
  assert.deepEqual(contrastFindings(image, [box()]), [], 'black ink on a white ground is 21:1');

  const gray = decodePng(buildPng(40, 40, () => [140, 140, 140]));
  const findings = contrastFindings(gray, [box({ rgb: [110, 110, 110] })]);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].check, 'contrast');
  assert.equal(findings[0].severity, 'weak');
  assert.equal(findings[0].sel, 'p');
  assert.match(findings[0].detail, /body text needs 4\.5:1/);
});

test('large text gets the 3:1 line, not the 4.5:1 line', () => {
  // #282828 ground under #828282 ink is about 3.84:1, between the two lines.
  const image = decodePng(buildPng(40, 40, () => [40, 40, 40]));
  const ink = { rgb: [130, 130, 130] };
  assert.equal(contrastFindings(image, [box({ ...ink, fontSize: 28 })]).length, 0, '28 px text needs only 3:1');
  const body = contrastFindings(image, [box({ ...ink, fontSize: 16 })]);
  assert.equal(body.length, 1);
  assert.match(body[0].detail, /body text needs 4\.5:1/);
  assert.equal(contrastFindings(image, [box({ ...ink, fontSize: 19, fontWeight: 700 })]).length, 0, 'bold 19 px counts as large');
});

test('a box smaller than the sampling floor, or off the picture, is skipped quietly', () => {
  const image = decodePng(buildPng(40, 40, () => [140, 140, 140]));
  assert.deepEqual(contrastFindings(image, [box({ rgb: [110, 110, 110], w: 3 })]), []);
  assert.deepEqual(contrastFindings(image, [box({ rgb: [110, 110, 110], x: 60, y: 60 })]), []);
});

test('the WCAG ratio helpers agree with the standard numbers', () => {
  assert.ok(Math.abs(wcagRatio(luma(0, 0, 0), luma(255, 255, 255)) - 21) < 0.01);
  assert.ok(Math.abs(wcagRatio(luma(255, 255, 255), luma(255, 255, 255)) - 1) < 1e-9);
});

test('glyph pixels in the text color are rejected before the ground is read', () => {
  // Black letters on white: a quarter of the box is glyph paint, the rest is paper. Read as ground, the paint
  // would count as a 1:1 patch; rejected the way it is, the box passes at 21:1.
  const image = decodePng(buildPng(40, 40, (x, y) => (y < 10 ? [0, 0, 0] : [255, 255, 255])));
  assert.deepEqual(contrastFindings(image, [box({ rgb: [0, 0, 0] })]), []);
});

test('a dark patch under one line fails the weakest decile even when the median passes', () => {
  // A white ground with an 18% dark band (#282828): the median is 21:1, but the weakest decile sits at about
  // 1.4:1, under the 0.85 tolerance line, so the box is a finding.
  const image = decodePng(buildPng(40, 40, (x, y) => (y < 7 ? [40, 40, 40] : [255, 255, 255])));
  const findings = contrastFindings(image, [box({ rgb: [0, 0, 0] })]);
  assert.equal(findings.length, 1);
  assert.match(findings[0].detail, /weakest 15%/);
});

test('the gamma curve is pinned at a mid grey, not only at the two endpoints', () => {
  assert.ok(Math.abs(luma(128, 128, 128) - 0.215861) < 1e-4, `luma(128) = ${luma(128, 128, 128)}`);
});

test('colour channels are read as channels, not as grey', () => {
  // #000080 deep blue under black ink is about 1.3:1; pure green under black is 15:1.
  const blue = decodePng(buildPng(40, 40, () => [0, 0, 128]));
  assert.equal(contrastFindings(blue, [box()]).length, 1, 'deep blue ground fails against black ink');
  const green = decodePng(buildPng(40, 40, () => [0, 255, 0]));
  assert.deepEqual(contrastFindings(green, [box()]), [], 'a bright green ground passes');
});

test('scale maps layout pixels to screenshot pixels (a dpr 3 shot is not read as 1x)', () => {
  // The left half of the picture is white, the right half black; boxes are given in CSS pixels at scale 2.
  const image = decodePng(buildPng(80, 80, (x) => (x < 40 ? [255, 255, 255] : [0, 0, 0])));
  assert.deepEqual(contrastFindings(image, [box({ x: 0, w: 20, h: 20 })], { scale: 2 }), [], 'CSS (0..20) lands on the white half');
  const dark = contrastFindings(image, [box({ x: 25, w: 10, h: 10 })], { scale: 2 });
  assert.equal(dark.length, 1, 'CSS (25..35) lands on the black half only with the scale applied');
});

test('a box that is all glyph paint falls back to reading every pixel as ground', () => {
  // Black on black: every sample pixel matches the ink color, so the fallback keeps the box and it fails at 1:1.
  const image = decodePng(buildPng(40, 40, () => [0, 0, 0]));
  const findings = contrastFindings(image, [box({ rgb: [0, 0, 0] })]);
  assert.equal(findings.length, 1);
  assert.match(findings[0].detail, /1:1 at the median/);
});

test('the weakest-15% tolerance passes a mostly fine ground that dips under the line only in the tail', () => {
  // 17.5% of the ground is #6e6e6e (about 4.1:1 against black): under the 4.5 line but over 4.5 * 0.85, so it passes.
  const image = decodePng(buildPng(40, 40, (x, y) => (y < 7 ? [110, 110, 110] : [255, 255, 255])));
  assert.deepEqual(contrastFindings(image, [box()]), []);
});

test('bold text counts as large only when it is also 18.66 px or more', () => {
  // A 3.84:1 ground: large passes at 3:1, body needs 4.5:1 — bold 14 px is still body text.
  const image = decodePng(buildPng(40, 40, () => [40, 40, 40]));
  const ink = { rgb: [130, 130, 130] };
  assert.equal(contrastFindings(image, [box({ ...ink, fontSize: 14, fontWeight: 700 })]).length, 1, 'bold 14 px needs 4.5:1');
});

test('the median is the middle of the box, not its best pixel', () => {
  // 60% dark ground drags the median down even though 40% is white at 21:1.
  const image = decodePng(buildPng(40, 40, (x, y) => (y < 24 ? [40, 40, 40] : [255, 255, 255])));
  assert.equal(contrastFindings(image, [box()]).length, 1);
});

test('translucent ink is read as the tint it makes over the ground', () => {
  // rgba(0, 0, 0, 0.3) on white renders about 2.1:1; read as opaque black it would pass at 21:1.
  const image = decodePng(buildPng(40, 40, () => [255, 255, 255]));
  const findings = contrastFindings(image, [box({ alpha: 0.3 })]);
  assert.equal(findings.length, 1);
  assert.match(findings[0].detail, /2\.1:1/);
});

// A grey PNG (colorType 0): decodePng refuses it instead of reading grey bytes through the RGB path.
function buildGrayPng(width, height, value) {
  const rows = [];
  for (let y = 0; y < height; y++) rows.push(Buffer.concat([Buffer.from([0]), Buffer.alloc(width, value)]));
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

test('a grey PNG is refused instead of being read through the RGB path', () => {
  assert.throws(() => decodePng(buildGrayPng(2, 2, 128)), /unsupported PNG/);
});
