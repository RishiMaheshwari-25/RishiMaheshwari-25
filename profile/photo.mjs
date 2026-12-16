// Turns the photo into a 40x40 grid of brightness levels, with the background left out.
import sharp from 'sharp';

export const GRID = 40;
const SHADES = 7;

function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Without an outline: flood-fill a plain background in from the top and side edges. */
function plainBackground(rgb) {
  const at = (c, r) => rgb.subarray((r * GRID + c) * 3, (r * GRID + c) * 3 + 3);
  const corners = [at(0, 0), at(GRID - 1, 0)];
  const near = (p) => corners.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 48);
  const background = new Set();
  const queue = [];
  for (let i = 0; i < GRID; i++) queue.push([i, 0], [0, i], [GRID - 1, i]);
  while (queue.length) {
    const [c, r] = queue.pop();
    const key = r * GRID + c;
    if (c < 0 || r < 0 || c >= GRID || r >= GRID || background.has(key) || !near(at(c, r))) continue;
    background.add(key);
    queue.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]);
  }
  return background;
}

/** Returns GRID*GRID entries: null for background, otherwise 0 (darkest) to 6 (brightest). */
export async function faceGrid({ file, crop, outline }) {
  const meta = await sharp(file).metadata();
  const size = Math.min(crop?.size ?? Infinity, meta.width, meta.height);
  const left = Math.max(0, Math.min(crop?.x ?? Math.floor((meta.width - size) / 2), meta.width - size));
  const top = Math.max(0, Math.min(crop?.y ?? 0, meta.height - size));
  const base = () => sharp(file).extract({ left, top, width: size, height: size }).removeAlpha();

  const grey = await base()
    .greyscale()
    .sharpen({ sigma: size / 160 })
    .sharpen({ sigma: size / 160 })
    .resize(GRID, GRID, { kernel: 'lanczos3' })
    .toColourspace('b-w')
    .raw()
    .toBuffer();

  let person;
  if (outline?.length) {
    person = (c, r) => {
      let hits = 0;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          hits += insidePolygon(left + ((c + (i + 0.5) / 4) * size) / GRID, top + ((r + (j + 0.5) / 4) * size) / GRID, outline);
      return hits >= 8;
    };
  } else {
    const rgb = await base().resize(GRID, GRID).toColourspace('srgb').raw().toBuffer();
    const background = plainBackground(rgb);
    person = (c, r) => !background.has(r * GRID + c);
  }

  const cells = [];
  for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) cells.push(person(c, r) ? grey[r * GRID + c] : null);

  // Blend rank-based and linear levels so both the face and the dark hair keep detail.
  const sorted = cells.filter((v) => v !== null).sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length * 0.02)];
  const high = sorted[Math.floor(sorted.length * 0.98)];
  return cells.map((v) => {
    if (v === null) return null;
    const rank = sorted.indexOf(v) / sorted.length;
    const linear = Math.min(1, Math.max(0, (v - low) / (high - low || 1)));
    return Math.min(SHADES - 1, Math.floor((rank * 0.5 + linear * 0.5) * SHADES));
  });
}
