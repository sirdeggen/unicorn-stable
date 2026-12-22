/**
 * Which part of the unicorn a finger landed on, in her 800 x 800 drawing
 * units. The areas are generous on purpose: a near miss still lands on
 * something fun, and anything else on her is a Ta-da.
 */
export const PARTS = ['horn', 'nose', 'head', 'hoof', 'body', 'mane', 'tail', 'wing'];

const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

export function partAt(x, y, { wings = 'none' } = {}) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const dx = Math.abs(x - 400);
  if (y >= 50 && y <= 196 && dx <= 46) return 'horn';
  if (inEllipse(x, y, 400, 338, 62, 46)) return 'nose';
  if (inEllipse(x, y, 400, 270, 124, 124) || (y >= 120 && y <= 260 && dx <= 130 && dx >= 60)) return 'head';
  if (y >= 716 && y <= 790 && x >= 246 && x <= 560) return 'hoof';
  if (inEllipse(x, y, 400, 536, 170, 136) || inEllipse(x, y, 400, 400, 84, 92)) return 'body';
  if (y > 600 && y < 716 && x >= 250 && x <= 555) return 'body';
  const winged = wings && wings !== 'none';
  if (winged && dx >= 170 && dx <= 400 && y >= 180 && y <= 560) return 'wing';
  if (dx >= 90 && dx <= 230 && y >= 200 && y <= 580) return 'mane';
  if (inEllipse(x, y, 182, 612, 84, 100)) return 'tail';
  return null;
}
