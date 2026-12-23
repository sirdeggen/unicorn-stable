// The felt palette (DESIGN.md 6.1). Every colour in the game comes from here.
export const C = {
  raspberry: { base: '#D83C78', deep: '#8C1F4E', light: '#F06A9B' },
  lilac: { base: '#B79AE3', deep: '#7B5DB0', light: '#DCCBF6' },
  teal: { base: '#1F9AA6', deep: '#0F5F6B', light: '#7FD3D8' },
  marigold: { base: '#F2B31F', deep: '#B07C08', light: '#FFD966' },
  cream: { base: '#FFF1DA', deep: '#E8D2B0', light: '#FFFFFF' },
  wine: { base: '#7A2F66', deep: '#5A1F4C', light: '#9A4A84' },
  meadow: { base: '#6FC3A8', deep: '#3F8F7A', light: '#B5E3C2' },
  straw: { base: '#E8C873', deep: '#B8923F', light: '#F6E3A6' },
  skin: { base: '#F2D0B1', deep: '#D9AE8A', light: '#FBE3CD' },
};
export const INK = '#3A1E3C';
export const PLUM = '#2A0F2E';
export const CHEEK = '#F4A1C2';
export const THREAD = '#FFF8EA';
/** Colour letters used by patterns and patches: R raspberry, T teal, M marigold, L lilac. */
export const LETTER = { R: C.raspberry, T: C.teal, M: C.marigold, L: C.lilac };
export const HAIR = { audrey: '#E3B04A', mommy: '#A57C55', daddy: '#D2AE58', mia: '#211B19', olivia: '#EDCF85', bella: '#6E4128', hugh: '#9C5230', luke: '#4A3224', tristan: '#C29A62' };

/** Day skies: three stops, key light and shadow (DESIGN.md 6.1). */
export const SKY = {
  1: { stops: ['#2F2447', '#6B3F7A', '#E39A8F'], light: '#FFD38A', fill: '#7FA7D0', shadow: 1 },
  2: { stops: ['#C9B5E8', '#F4D3E0', '#FFE9C9'], light: '#FFE2B8', fill: '#C9B5E8', shadow: 1 },
  3: { stops: ['#FFE9A8', '#FFD07A', '#FFF1C2'], light: '#FFF3C4', fill: '#FFE9A8', shadow: 1 },
  4: { stops: ['#F7B26B', '#C45A6B', '#5A1F4C'], light: '#FFC27A', fill: '#C45A6B', shadow: -1 },
  5: { stops: ['#1D1432', '#2C1D48', '#3A2559'], light: '#FFC76B', fill: '#5B6FA8', shadow: 1 },
  6: { stops: ['#8FD6C7', '#C8EBA8', '#FFF1C2'], light: '#FFF3C4', fill: '#B5E3C2', shadow: -1 },
};

const lum = (hex) => { const n = parseInt(hex.slice(1), 16); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const darker = (hex, t = 0.25) => mix(hex, PLUM, t);
export const lighter = (hex, t = 0.3) => mix(hex, '#FFFFFF', t);
