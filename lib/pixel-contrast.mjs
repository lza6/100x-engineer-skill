// Text contrast measured on the screenshot a person would see, not on the CSS that painted it.
// A declared color pair can pass while the pixels under the glyphs (a photo, a gradient) do not.
// Ratios follow WCAG 2: 4.5 for body text, 3.0 for large text (24 px and up, or 18.66 px and bold).
import zlib from 'node:zlib';

// Playwright screenshots are 8-bit RGB or RGBA. Grey formats are refused instead of guessed at: reading them
// through the RGB path would splice a neighbour channel into the colour.
const CHANNELS = { 2: 3, 6: 4 };

// Reads an 8-bit non-interlaced PNG into raw channel bytes after undoing the scanline filters (RFC 2083 section 6).
export function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let pos = 8;
  let width = 0;
  let height = 0;
  let depth = 0;
  let colorType = -1;
  let interlace = 0;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('latin1', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  const channels = CHANNELS[colorType];
  if (depth !== 8 || !channels || interlace !== 0) throw new Error(`unsupported PNG: depth ${depth}, color type ${colorType}, interlace ${interlace}`);
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const at = y * stride;
    const up = at - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[at + x - channels] : 0;
      const b = y > 0 ? out[up + x] : 0;
      const c = y > 0 && x >= channels ? out[up + x - channels] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[at + x] = v & 255;
    }
  }
  return { width, height, channels, data: out };
}

const linear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luma = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
export const wcagRatio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)))];
const round1 = (n) => Math.round(n * 10) / 10;

// Pixels within this Manhattan distance of the text color are glyph paint, not the ground it sits on.
const GLYPH = 90;

// One finding per text box whose sampled ground misses the WCAG line. `scale` maps the layout CSS pixels the
// boxes were measured in to screenshot pixels; the caller reads it from the PNG (png.width over the CSS width
// the shot covers), because the device pixel ratio alone is wrong on zoomed-out phones and full-page overflow.
export function contrastFindings(image, boxes, { scale = 1 } = {}) {
  const findings = [];
  for (const box of boxes) {
    const x0 = Math.max(0, Math.round(box.x * scale));
    const y0 = Math.max(0, Math.round(box.y * scale));
    const x1 = Math.min(image.width, Math.round((box.x + box.w) * scale));
    const y1 = Math.min(image.height, Math.round((box.y + box.h) * scale));
    if (x1 - x0 < 4 || y1 - y0 < 4) continue;
    const [fr, fgColor, fb] = box.rgb;
    const alpha = box.alpha ?? 1;
    const opaque = alpha >= 1;
    const fgL = opaque ? luma(fr, fgColor, fb) : 0;
    const each = (fn) => {
      for (let y = y0; y < y1; y++) {
        let at = (y * image.width + x0) * image.channels;
        for (let x = x0; x < x1; x++, at += image.channels) fn(image.data[at], image.data[at + 1], image.data[at + 2]);
      }
    };
    let total = 0;
    const ratios = [];
    each((r, g, b) => {
      total += 1;
      if (opaque && Math.abs(r - fr) + Math.abs(g - fgColor) + Math.abs(b - fb) < GLYPH) return;
      const bgL = luma(r, g, b);
      // Translucent ink is read as the tint it makes over each pixel it sits on; an opaque box has one fg luma.
      const fgEff = opaque ? fgL : luma(fr * alpha + r * (1 - alpha), fgColor * alpha + g * (1 - alpha), fb * alpha + b * (1 - alpha));
      ratios.push(wcagRatio(fgEff, bgL));
    });
    // A box that is nearly all glyph (one huge word) leaves no ground to sample; then every pixel counts as
    // ground, and a low ratio is the honest reading: the letters sit on nothing else.
    if (opaque && ratios.length < total * 0.2) {
      ratios.length = 0;
      each((r, g, b) => ratios.push(wcagRatio(fgL, luma(r, g, b))));
    }
    ratios.sort((a, b) => a - b);
    const large = box.fontSize >= 24 || (box.fontSize >= 18.66 && box.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    const median = pct(ratios, 0.5);
    const worst = pct(ratios, 0.15);
    // The weakest 15% gets the same 0.85 tolerance demolab's checkPixelContrast gives it: one dark leaf under
    // one line of a title is not a defect; a ground that fails across the box is.
    if (median >= need && worst >= need * 0.85) continue;
    findings.push({
      check: 'contrast',
      severity: 'weak',
      sel: box.sel,
      text: box.text,
      detail: `text contrast is ${round1(median)}:1 at the median and ${round1(worst)}:1 at the weakest 15%; ${large ? 'large' : 'body'} text needs ${need}:1`,
    });
  }
  return findings;
}
