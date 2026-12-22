import { PALETTE as P } from '../../kit/wood.js';

const svg = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
const ink = `stroke="${P.walnut}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

function shine(x, y, rx, ry) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="0.4"/>`;
}

export const KEY_ICONS = {
  maneStyle: svg(`
    <path d="M16 12c-6 12-4 26 4 40" fill="none" stroke="${P.clay}" stroke-width="9" stroke-linecap="round"/>
    <path d="M32 8c-4 14-2 26 6 42" fill="none" stroke="${P.ochre}" stroke-width="9" stroke-linecap="round"/>
    <path d="M46 14c-3 12 0 22 5 34" fill="none" stroke="${P.sage}" stroke-width="8" stroke-linecap="round"/>
    <path d="M18 16c-4 8-2 16 2 24" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
  `),
  horn: svg(`
    <polygon points="32,6 20,54 44,54" fill="${P.ochre}" ${ink}/>
    <polygon points="32,6 28,54 34,54" fill="${P.paper}" opacity="0.55"/>
    <path d="M24 42h16M26 30h12M28 18h8" fill="none" stroke="${P.walnut}" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
  `),
  wings: svg(`
    <ellipse cx="20" cy="36" rx="14" ry="20" fill="${P.birch}" ${ink} transform="rotate(-18 20 36)"/>
    <ellipse cx="44" cy="36" rx="14" ry="20" fill="${P.paper}" ${ink} transform="rotate(18 44 36)"/>
    ${shine(18, 28, 5, 3)}
    <circle cx="32" cy="40" r="5" fill="${P.oak}"/>
  `),
  cutie: svg(`
    <path d="M32 54C32 54 14 40 14 26c0-8 6-12 11-7 2-6 7-6 7-6s5 0 7 6c5-5 11-1 11 7 0 14-18 28-18 28z" fill="${P.clay}" ${ink}/>
    ${shine(24, 24, 5, 3)}
  `),
  stable: svg(`
    <path d="M8 30 32 12l24 18v24H8V30z" fill="${P.oak}" ${ink}/>
    <rect x="24" y="34" width="16" height="16" rx="3" fill="${P.sky}" stroke="${P.walnut}" stroke-width="3"/>
    <path d="M32 12 V28" stroke="${P.walnut}" stroke-width="3"/>
  `),
  extras: svg(`
    <path d="M12 34 18 14l8 10 6-16 6 16 8-10 6 20z" fill="${P.ochre}" ${ink}/>
    <rect x="14" y="32" width="36" height="8" rx="4" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="3"/>
    <circle cx="32" cy="36" r="4" fill="${P.clay}"/>
  `),
};

const mane = {
  flow: svg(`
    <path d="M22 8c-8 16-6 30 4 48" fill="none" stroke="${P.clay}" stroke-width="11" stroke-linecap="round"/>
    <path d="M38 12c-4 14 0 28 8 40" fill="none" stroke="${P.ochre}" stroke-width="9" stroke-linecap="round"/>
    <path d="M24 14c-5 12-3 20 2 30" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>
  `),
  curl: svg(`
    <circle cx="22" cy="22" r="11" fill="${P.clay}" ${ink}/>
    <circle cx="42" cy="20" r="9" fill="${P.ochre}" ${ink}/>
    <circle cx="24" cy="42" r="10" fill="${P.sage}" ${ink}/>
    <circle cx="42" cy="44" r="11" fill="${P.oak}" ${ink}/>
    ${shine(18, 18, 3, 2)}
  `),
  braid: svg(`
    <ellipse cx="32" cy="16" rx="13" ry="8" fill="${P.clay}" ${ink} transform="rotate(-22 32 16)"/>
    <ellipse cx="32" cy="30" rx="13" ry="8" fill="${P.ochre}" ${ink} transform="rotate(20 32 30)"/>
    <ellipse cx="32" cy="44" rx="13" ry="8" fill="${P.sage}" ${ink} transform="rotate(-22 32 44)"/>
    <circle cx="32" cy="54" r="5" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  fluff: svg(`
    <circle cx="32" cy="36" r="16" fill="${P.clay}" ${ink}/>
    <circle cx="18" cy="30" r="11" fill="${P.ochre}" ${ink}/>
    <circle cx="46" cy="30" r="11" fill="${P.sage}" ${ink}/>
    <circle cx="32" cy="18" r="9" fill="${P.birch}" ${ink}/>
    ${shine(26, 28, 5, 3)}
  `),
  pigtails: svg(`
    <ellipse cx="18" cy="42" rx="10" ry="16" fill="${P.clay}" ${ink} transform="rotate(12 18 42)"/>
    <ellipse cx="46" cy="42" rx="10" ry="16" fill="${P.clay}" ${ink} transform="rotate(-12 46 42)"/>
    <path d="M22 20c2-8 18-8 20 0" fill="none" stroke="${P.oak}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="20" cy="24" r="6" fill="${P.birch}" stroke="${P.walnut}" stroke-width="2"/>
    <circle cx="44" cy="24" r="6" fill="${P.birch}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  buns: svg(`
    <circle cx="18" cy="26" r="13" fill="${P.clay}" ${ink}/>
    <circle cx="46" cy="26" r="13" fill="${P.clay}" ${ink}/>
    ${shine(14, 22, 4, 3)}
    ${shine(42, 22, 4, 3)}
    <circle cx="18" cy="16" r="4" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
    <circle cx="46" cy="16" r="4" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
    <path d="M16 46c4 8 28 8 32 0" fill="none" stroke="${P.oak}" stroke-width="7" stroke-linecap="round"/>
  `),
};

const horn = {
  gold: svg(`
    <polygon points="32,8 18,56 46,56" fill="${P.ochre}" ${ink}/>
    <polygon points="32,8 28,56 36,56" fill="${P.paper}" opacity="0.5"/>
    <path d="M24 42h16M26 30h12" stroke="${P.walnut}" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>
  `),
  crystal: svg(`
    <polygon points="32,6 16,56 48,56" fill="${P.paper}" stroke="${P.sky}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="32,6 26,56 36,56" fill="#fff" opacity="0.7"/>
    <polygon points="32,24 40,48 32,44" fill="${P.sky}" opacity="0.8"/>
  `),
  heart: svg(`
    <polygon points="32,30 22,56 42,56" fill="${P.ochre}" ${ink}/>
    <path d="M32 30C32 30 18 18 18 10 18 4 24 2 30 8 32 2 32 2 34 8 40 2 46 4 46 10 46 18 32 30 32 30z" fill="${P.clay}" ${ink}/>
  `),
  rose: svg(`
    <polygon points="32,32 24,56 40,56" fill="${P.ochre}"/>
    <circle cx="32" cy="24" r="10" fill="${P.clay}" ${ink}/>
    <circle cx="24" cy="30" r="8" fill="${P.birch}" ${ink}/>
    <circle cx="40" cy="30" r="8" fill="${P.oak}" ${ink}/>
    <circle cx="32" cy="28" r="5" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  star: svg(`
    <polygon points="32,32 24,56 40,56" fill="${P.ochre}"/>
    <path fill="${P.ochre}" ${ink} d="M32 4l5 14h14l-11 8 4 14-12-8-12 8 4-14-11-8h14z"/>
  `),
  candy: svg(`
    <polygon points="32,6 18,56 46,56" fill="${P.paper}" ${ink}/>
    <path d="M24 44h18M26 32h14M28 20h10" stroke="${P.clay}" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 12h6" stroke="${P.sage}" stroke-width="6" stroke-linecap="round"/>
  `),
  moon: svg(`
    <polygon points="32,34 24,58 40,58" fill="${P.ochre}"/>
    <path d="M40 6A16 16 0 1 0 40 38 13 13 0 1 1 40 6Z" fill="${P.ochre}" ${ink}/>
    ${shine(34, 16, 4, 3)}
  `),
  rainbow: svg(`
    <polygon points="32,6 18,58 46,58" fill="${P.clay}" ${ink}/>
    <polygon points="32,16 22,58 42,58" fill="${P.ochre}"/>
    <polygon points="32,28 26,58 38,58" fill="${P.sage}"/>
    <polygon points="32,40 30,58 34,58" fill="${P.sky}"/>
  `),
};

const wings = {
  none: svg(`
    <circle cx="32" cy="32" r="16" fill="none" stroke="${P.oak}" stroke-width="6"/>
    <path d="M20 44 44 20" fill="none" stroke="${P.oak}" stroke-width="6" stroke-linecap="round"/>
  `),
  feather: svg(`
    <ellipse cx="22" cy="36" rx="14" ry="20" fill="${P.birch}" ${ink} transform="rotate(-22 22 36)"/>
    <ellipse cx="40" cy="30" rx="12" ry="18" fill="${P.paper}" ${ink} transform="rotate(-8 40 30)"/>
    ${shine(20, 28, 4, 2)}
  `),
  butterfly: svg(`
    <ellipse cx="18" cy="28" rx="14" ry="16" fill="${P.clay}" ${ink}/>
    <ellipse cx="46" cy="28" rx="14" ry="16" fill="${P.ochre}" ${ink}/>
    <ellipse cx="20" cy="46" rx="12" ry="12" fill="${P.sky}" ${ink}/>
    <ellipse cx="44" cy="46" rx="12" ry="12" fill="${P.sage}" ${ink}/>
    <rect x="29" y="22" width="6" height="24" rx="3" fill="${P.walnut}"/>
  `),
  cloud: svg(`
    <ellipse cx="32" cy="38" rx="18" ry="12" fill="${P.paper}" ${ink}/>
    <ellipse cx="20" cy="36" rx="10" ry="10" fill="${P.birch}" ${ink}/>
    <ellipse cx="46" cy="34" rx="12" ry="11" fill="${P.birch}" ${ink}/>
    ${shine(26, 32, 5, 3)}
  `),
  fairy: svg(`
    <ellipse cx="22" cy="32" rx="10" ry="22" fill="${P.birch}" ${ink} transform="rotate(-14 22 32)"/>
    <ellipse cx="42" cy="36" rx="8" ry="18" fill="${P.sky}" ${ink} transform="rotate(12 42 36)"/>
    ${shine(20, 24, 3, 6)}
    <circle cx="48" cy="14" r="5" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  heart: svg(`
    <path d="M18 50C18 50 4 38 4 26c0-7 5-11 10-6 1-5 6-5 6-5s5 0 6 5c5-5 10-1 10 6 0 12-18 24-18 24z" fill="${P.clay}" ${ink}/>
    <path d="M46 50C46 50 32 38 32 26c0-7 5-11 10-6 1-5 6-5 6-5s5 0 6 5c5-5 10-1 10 6 0 12-18 24-18 24z" fill="${P.oak}" ${ink}/>
  `),
  star: svg(`
    <path fill="${P.ochre}" ${ink} d="M18 8l4 12h12l-10 7 4 12-10-7-10 7 4-12L2 20h12z"/>
    <path fill="${P.birch}" ${ink} d="M44 22l3 9h9l-7 5 3 9-8-5-8 5 3-9-7-5h9z"/>
  `),
  rainbow: svg(`
    <path d="M8 48A24 24 0 0 1 56 48" fill="none" stroke="${P.clay}" stroke-width="7" stroke-linecap="round"/>
    <path d="M16 48A16 16 0 0 1 48 48" fill="none" stroke="${P.ochre}" stroke-width="7" stroke-linecap="round"/>
    <path d="M24 48A8 8 0 0 1 40 48" fill="none" stroke="${P.sage}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="10" cy="50" rx="8" ry="5" fill="${P.paper}" ${ink}/>
    <ellipse cx="54" cy="50" rx="8" ry="5" fill="${P.paper}" ${ink}/>
  `),
};

const cutie = {
  heart: svg(`<path d="M32 52C32 52 14 40 14 26c0-7 5-12 11-7 2-5 7-5 7-5s5 0 7 5c6-5 11 0 11 7 0 14-18 26-18 26z" fill="${P.clay}" ${ink}/>${shine(24, 26, 4, 3)}`),
  stars: svg(`<path fill="${P.ochre}" ${ink} d="M32 6l6 16h16l-13 10 5 16-14-9-14 9 5-16L10 22h16z"/>`),
  comet: svg(`
    <circle cx="40" cy="24" r="11" fill="${P.paper}" ${ink}/>
    <path d="M32 30C20 40 14 50 12 58" fill="none" stroke="${P.ochre}" stroke-width="7" stroke-linecap="round"/>
    <path d="M26 34C18 42 14 50 14 56" fill="none" stroke="${P.clay}" stroke-width="5" stroke-linecap="round"/>
  `),
  flower: svg(`
    <circle cx="32" cy="16" r="8" fill="${P.clay}" ${ink}/>
    <circle cx="46" cy="28" r="8" fill="${P.ochre}" ${ink}/>
    <circle cx="40" cy="46" r="8" fill="${P.sage}" ${ink}/>
    <circle cx="24" cy="46" r="8" fill="${P.sky}" ${ink}/>
    <circle cx="16" cy="28" r="8" fill="${P.oak}" ${ink}/>
    <circle cx="32" cy="32" r="8" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  moon: svg(`
    <circle cx="30" cy="32" r="16" fill="${P.ochre}" ${ink}/>
    <circle cx="40" cy="26" r="12" fill="${P.paper}"/>
  `),
  gem: svg(`
    <polygon points="32,8 52,26 32,56 12,26" fill="${P.sky}" ${ink}/>
    <polygon points="32,8 32,56 12,26" fill="#fff" opacity="0.28"/>
    <path d="M12 26h40" stroke="${P.paper}" stroke-width="3"/>
  `),
  rainbow: svg(`
    <path d="M10 42A22 22 0 0 1 54 42" fill="none" stroke="${P.clay}" stroke-width="7" stroke-linecap="round"/>
    <path d="M18 42A14 14 0 0 1 46 42" fill="none" stroke="${P.ochre}" stroke-width="7" stroke-linecap="round"/>
    <path d="M26 42A6 6 0 0 1 38 42" fill="none" stroke="${P.sky}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="12" cy="46" r="6" fill="${P.paper}" ${ink}/>
    <circle cx="52" cy="46" r="6" fill="${P.paper}" ${ink}/>
  `),
  cupcake: svg(`
    <path d="M16 34h32l-5 22H21z" fill="${P.clay}" ${ink}/>
    <path d="M26 36l1 18M38 36l-1 18" stroke="${P.oak}" stroke-width="3"/>
    <ellipse cx="32" cy="30" rx="18" ry="10" fill="${P.paper}" ${ink}/>
    <circle cx="32" cy="16" r="6" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
};

const stable = {
  day: svg(`<circle cx="32" cy="34" r="12" fill="${P.ochre}" ${ink}/>${shine(28, 30, 4, 3)}<path d="M32 8v8M32 50v8M8 34h8M48 34h8" stroke="${P.ochre}" stroke-width="5" stroke-linecap="round"/>`),
  moon: svg(`<circle cx="36" cy="32" r="16" fill="${P.ochre}" ${ink}/><circle cx="28" cy="26" r="13" fill="${P.walnut}"/>`),
  garden: svg(`<circle cx="32" cy="40" r="8" fill="${P.sage}" ${ink}/><circle cx="20" cy="30" r="8" fill="${P.clay}" ${ink}/><circle cx="44" cy="28" r="8" fill="${P.ochre}" ${ink}/><rect x="29" y="44" width="6" height="14" rx="2" fill="${P.oak}"/>`),
  parlor: svg(`<path d="M32 50C32 50 16 38 16 26c0-6 5-10 10-6 2-5 6-5 6-5s4 0 6 5c5-4 10 0 10 6 0 12-16 24-16 24z" fill="${P.clay}" ${ink}/>`),
  cloud: svg(`
    <rect x="22" y="22" width="20" height="26" fill="${P.birch}" ${ink}/>
    <polygon points="16,24 32,8 48,24" fill="${P.oak}" ${ink}/>
    <ellipse cx="32" cy="50" rx="18" ry="6" fill="${P.paper}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  snow: svg(`
    <circle cx="32" cy="40" r="12" fill="${P.paper}" ${ink}/>
    <circle cx="32" cy="22" r="8" fill="${P.paper}" ${ink}/>
    <ellipse cx="29" cy="21" rx="1.4" ry="1.8" fill="${P.walnut}"/>
    <ellipse cx="35" cy="21" rx="1.4" ry="1.8" fill="${P.walnut}"/>
    <path d="M24 28h16" stroke="${P.clay}" stroke-width="3" stroke-linecap="round"/>
  `),
  beach: svg(`
    <path d="M32 52 16 30c6-12 10-16 16-16s10 4 16 16z" fill="${P.clay}" ${ink}/>
    <path d="M32 52V16M32 52 22 24M32 52l10-28" stroke="${P.paper}" stroke-width="3" stroke-linecap="round"/>
  `),
};

const extras = {
  crown: svg(`
    <path d="M10 44 16 20l10 12 6-18 6 18 10-12 6 24z" fill="${P.ochre}" ${ink}/>
    <rect x="12" y="40" width="40" height="8" rx="3" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="3"/>
    <circle cx="32" cy="44" r="4" fill="${P.clay}"/>
    <circle cx="18" cy="28" r="3" fill="${P.paper}"/>
    <circle cx="46" cy="28" r="3" fill="${P.sky}"/>
  `),
  bow: svg(`
    <ellipse cx="18" cy="30" rx="14" ry="10" fill="${P.clay}" ${ink} transform="rotate(-16 18 30)"/>
    <ellipse cx="46" cy="30" rx="14" ry="10" fill="${P.clay}" ${ink} transform="rotate(16 46 30)"/>
    <circle cx="32" cy="32" r="6" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
    <path d="M28 36 22 50l8-6zM36 36l6 14-8-6z" fill="${P.oak}"/>
  `),
  garland: svg(`
    <circle cx="14" cy="36" r="8" fill="${P.clay}" ${ink}/>
    <circle cx="28" cy="26" r="8" fill="${P.ochre}" ${ink}/>
    <circle cx="44" cy="26" r="8" fill="${P.sage}" ${ink}/>
    <circle cx="54" cy="38" r="7" fill="${P.sky}" ${ink}/>
    <circle cx="32" cy="42" r="6" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  necklace: svg(`
    <path d="M12 24c8 20 32 20 40 0" fill="none" stroke="${P.oak}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="20" cy="36" r="5" fill="${P.ochre}" ${ink}/>
    <circle cx="32" cy="44" r="5" fill="${P.sky}" ${ink}/>
    <circle cx="44" cy="36" r="5" fill="${P.sage}" ${ink}/>
    <circle cx="32" cy="28" r="4" fill="${P.clay}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  socks: svg(`
    <path d="M16 8h14v28c0 8 6 10 14 10h4" fill="${P.paper}" ${ink}/>
    <path d="M16 16h14M16 26h14M16 36h14" stroke="${P.clay}" stroke-width="4"/>
    <path d="M30 46h16c4 0 6 8 0 8H30z" fill="${P.sage}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  glasses: svg(`
    <circle cx="20" cy="32" r="12" fill="${P.sky}" fill-opacity="0.35" stroke="${P.walnut}" stroke-width="4"/>
    <circle cx="44" cy="32" r="12" fill="${P.sky}" fill-opacity="0.35" stroke="${P.walnut}" stroke-width="4"/>
    <path d="M32 32h0.1" stroke="${P.walnut}" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 28 4 24M56 28l4-4" stroke="${P.walnut}" stroke-width="4" stroke-linecap="round"/>
  `),
  cape: svg(`
    <path d="M16 16C10 32 8 46 12 56h40c4-10 2-24-4-40z" fill="${P.oak}" ${ink}/>
    <path d="M22 20c-2 12-2 22-1 32h22c1-10 1-20-1-32z" fill="${P.birch}" opacity="0.7"/>
    <path d="M14 16c10 8 26 8 36 0" fill="none" stroke="${P.ochre}" stroke-width="5" stroke-linecap="round"/>
  `),
  dapples: svg(`
    <ellipse cx="32" cy="34" rx="22" ry="18" fill="${P.paper}" ${ink}/>
    <circle cx="22" cy="30" r="5" fill="${P.ochre}"/>
    <circle cx="38" cy="26" r="4" fill="${P.clay}"/>
    <circle cx="36" cy="40" r="5" fill="${P.sage}"/>
    <circle cx="24" cy="42" r="3.5" fill="${P.sky}"/>
  `),
};

export const OPTION_ICONS = { maneStyle: mane, horn, wings, cutie, stable, extras };

export const UI_ICONS = {
  home: `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 32 14 54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 28v22h28V28" fill="${P.birch}" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>
  <path d="M28 50V38h8v12" fill="${P.oak}"/>
</svg>`,
  tada: svg(`
    <circle cx="32" cy="32" r="10" fill="${P.paper}" stroke="${P.walnut}" stroke-width="4"/>
    <path d="M32 8v8M32 48v8M8 32h8M48 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M20 44l-6 6" stroke="${P.ochre}" stroke-width="5" stroke-linecap="round"/>
  `),
  surprise: svg(`
    <rect x="14" y="28" width="8" height="28" rx="3" fill="${P.oak}" stroke="${P.walnut}" stroke-width="3"/>
    <circle cx="42" cy="22" r="12" fill="${P.ochre}" stroke="${P.walnut}" stroke-width="3"/>
    ${shine(38, 18, 4, 3)}
    <path d="M18 28c10-16 16-16 24-4" fill="none" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
  `),
  wish: svg(`
    <path d="M32 8C18 8 8 18 8 30c0 10 8 18 20 19l-3 8 12-8c14-2 19-10 19-19C56 18 46 8 32 8z" fill="${P.paper}" ${ink}/>
    <circle cx="24" cy="30" r="3" fill="${P.walnut}"/>
    <circle cx="40" cy="30" r="3" fill="${P.walnut}"/>
    <path d="M26 38c4 4 8 4 12 0" fill="none" stroke="${P.walnut}" stroke-width="3" stroke-linecap="round"/>
  `),
  album: svg(`
    <rect x="10" y="12" width="36" height="42" rx="4" fill="${P.birch}" stroke="${P.walnut}" stroke-width="3" transform="rotate(-8 28 33)"/>
    <rect x="18" y="10" width="36" height="42" rx="4" fill="${P.paper}" stroke="${P.walnut}" stroke-width="3" transform="rotate(6 36 31)"/>
    <circle cx="36" cy="28" r="8" fill="${P.ochre}" transform="rotate(6 36 31)"/>
  `),
  book: svg(`
    <path d="M8 16c8-4 16-2 24 4v36c-8-6-16-8-24-4z" fill="${P.paper}" ${ink}/>
    <path d="M56 16c-8-4-16-2-24 4v36c8-6 16-8 24-4z" fill="${P.birch}" ${ink}/>
    <path d="M32 20v36" stroke="${P.walnut}" stroke-width="3"/>
  `),
  close: svg(`<path d="M18 18 46 46M46 18 18 46" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>`),
  next: svg(`
    <path d="M14 32h28" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
    <path d="M32 16l16 16-16 16" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  gift: svg(`
    <rect x="10" y="26" width="44" height="28" rx="4" fill="${P.oak}" ${ink}/>
    <rect x="8" y="18" width="48" height="12" rx="3" fill="${P.birch}" stroke="${P.walnut}" stroke-width="3"/>
    <rect x="28" y="18" width="8" height="36" fill="${P.ochre}"/>
    <path d="M32 18c-6-10-16-8-14-2 2 4 10 4 14 2zM32 18c6-10 16-8 14-2-2 4-10 4-14 2z" fill="${P.sage}" stroke="${P.walnut}" stroke-width="2"/>
  `),
  camera: svg(`
    <rect x="6" y="20" width="52" height="34" rx="8" fill="${P.birch}" ${ink}/>
    <path d="M22 20l4-8h12l4 8" fill="${P.oak}" stroke="${P.walnut}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="32" cy="38" r="10" fill="${P.sky}" stroke="${P.walnut}" stroke-width="4"/>
    <circle cx="28" cy="34" r="3" fill="#fff" opacity="0.7"/>
  `),
  star: svg(`<path fill="${P.ochre}" ${ink} d="M32 6l6 16h16l-13 10 5 16-14-9-14 9 5-16L10 22h16z"/>`),
};
