const svgHead = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">`;

const FRIEND_BODIES = {
  unicorn: `
    <ellipse cx="30" cy="62" rx="16" ry="18" fill="#ff8ec8"/>
    <ellipse cx="36" cy="34" rx="13" ry="15" fill="#e2b6ff"/>
    <ellipse cx="52" cy="20" rx="11" ry="11" fill="#ffb3d9"/>
    <ellipse cx="78" cy="48" rx="12" ry="16" fill="#ff9ed0"/>
    <ellipse cx="36" cy="40" rx="8" ry="14" fill="#fff6ee" transform="rotate(-18 36 40)"/>
    <ellipse cx="66" cy="38" rx="8" ry="14" fill="#fff6ee" transform="rotate(16 66 38)"/>
    <ellipse cx="36" cy="42" rx="4" ry="8" fill="#ffb3d0" transform="rotate(-18 36 42)"/>
    <ellipse cx="66" cy="40" rx="4" ry="8" fill="#ffb3d0" transform="rotate(16 66 40)"/>
    <polygon points="52,6 45,34 59,34" fill="#ffd56a"/>
    <polygon points="52,14 48,32 56,32" fill="#fff3c4"/>
    <circle cx="54" cy="58" r="26" fill="#fff6ee"/>
    <circle cx="36" cy="66" r="6" fill="#ffb3c7"/>
    <circle cx="72" cy="66" r="6" fill="#ffb3c7"/>
    <ellipse cx="44" cy="56" rx="4.5" ry="6" fill="#5a3d6e"/>
    <ellipse cx="66" cy="56" rx="4.5" ry="6" fill="#5a3d6e"/>
    <circle cx="45.5" cy="54" r="1.8" fill="#fff"/>
    <circle cx="67.5" cy="54" r="1.8" fill="#fff"/>
    <path d="M46 70 Q54 78 62 70" fill="none" stroke="#e07aa5" stroke-width="2.6" stroke-linecap="round"/>
  `,
  star: `
    <polygon points="50,6 61,36 94,38 68,58 78,90 50,72 22,90 32,58 6,38 39,36" fill="#ffd056" stroke="#fff6c8" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="42" cy="50" r="4" fill="#7a4b16"/>
    <circle cx="60" cy="50" r="4" fill="#7a4b16"/>
    <circle cx="43.4" cy="48.4" r="1.4" fill="#fff"/>
    <circle cx="61.4" cy="48.4" r="1.4" fill="#fff"/>
    <path d="M43 62 Q51 70 59 62" fill="none" stroke="#7a4b16" stroke-width="3" stroke-linecap="round"/>
    <circle cx="34" cy="60" r="4" fill="#ffb3c7"/>
    <circle cx="68" cy="60" r="4" fill="#ffb3c7"/>
  `,
  heart: `
    <path d="M50 88 C18 64 8 46 16 32 C24 18 40 20 50 34 C60 20 76 18 84 32 C92 46 82 64 50 88Z" fill="#ff6ea8" stroke="#ffd0e4" stroke-width="3"/>
    <ellipse cx="38" cy="46" rx="4" ry="5" fill="#7a2450"/>
    <ellipse cx="62" cy="46" rx="4" ry="5" fill="#7a2450"/>
    <circle cx="39.4" cy="44.4" r="1.5" fill="#fff"/>
    <circle cx="63.4" cy="44.4" r="1.5" fill="#fff"/>
    <path d="M42 58 Q50 66 58 58" fill="none" stroke="#7a2450" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="28" cy="54" rx="4" ry="3" fill="#ffd0e2"/>
    <ellipse cx="72" cy="54" rx="4" ry="3" fill="#ffd0e2"/>
  `,
  cupcake: `
    <path d="M24 52 H76 L70 86 H30 Z" fill="#f7b3d4"/>
    <path d="M24 52 H76 L70 62 H30 Z" fill="#fff"/>
    <path d="M32 62 H40 L38 86 H30 Z" fill="#ff8ec8"/>
    <path d="M48 62 H56 L54 86 H46 Z" fill="#ff8ec8"/>
    <path d="M64 62 H72 L70 86 H62 Z" fill="#ff8ec8"/>
    <ellipse cx="50" cy="48" rx="30" ry="18" fill="#ff8ebf"/>
    <ellipse cx="36" cy="42" rx="12" ry="10" fill="#ffd0e6"/>
    <ellipse cx="58" cy="40" rx="14" ry="11" fill="#ffb3d4"/>
    <circle cx="50" cy="28" r="8" fill="#ff5d8f"/>
    <circle cx="47" cy="25" r="2.4" fill="#fff" opacity="0.8"/>
    <circle cx="40" cy="48" r="2.4" fill="#7a2450"/>
    <circle cx="58" cy="48" r="2.4" fill="#7a2450"/>
    <path d="M44 56 Q50 61 56 56" fill="none" stroke="#7a2450" stroke-width="2.4" stroke-linecap="round"/>
  `,
  rainbow: `
    <path d="M14 70 A36 36 0 0 1 86 70" fill="none" stroke="#ff8eb8" stroke-width="8" stroke-linecap="round"/>
    <path d="M22 70 A28 28 0 0 1 78 70" fill="none" stroke="#ffd56a" stroke-width="8" stroke-linecap="round"/>
    <path d="M30 70 A20 20 0 0 1 70 70" fill="none" stroke="#8ed9ff" stroke-width="8" stroke-linecap="round"/>
    <circle cx="16" cy="74" r="12" fill="#fff"/>
    <circle cx="84" cy="74" r="12" fill="#fff"/>
    <circle cx="50" cy="78" r="16" fill="#fff"/>
    <circle cx="44" cy="76" r="2.3" fill="#7a4b88"/>
    <circle cx="56" cy="76" r="2.3" fill="#7a4b88"/>
    <path d="M45 84 Q50 88 55 84" fill="none" stroke="#7a4b88" stroke-width="2.3" stroke-linecap="round"/>
  `,
  flower: `
    <circle cx="50" cy="28" r="14" fill="#ffb3d9"/>
    <circle cx="72" cy="42" r="14" fill="#e2b6ff"/>
    <circle cx="68" cy="66" r="14" fill="#ffd59a"/>
    <circle cx="32" cy="66" r="14" fill="#b7f0d4"/>
    <circle cx="28" cy="42" r="14" fill="#ff9ec8"/>
    <circle cx="50" cy="50" r="18" fill="#ffe07a" stroke="#fff6cc" stroke-width="3"/>
    <circle cx="44" cy="48" r="2.6" fill="#7a4b16"/>
    <circle cx="58" cy="48" r="2.6" fill="#7a4b16"/>
    <path d="M44 57 Q51 63 58 57" fill="none" stroke="#7a4b16" stroke-width="2.5" stroke-linecap="round"/>
  `,
  butterfly: `
    <ellipse cx="28" cy="42" rx="20" ry="16" fill="#ff9ed0" transform="rotate(-20 28 42)"/>
    <ellipse cx="72" cy="42" rx="20" ry="16" fill="#e2b6ff" transform="rotate(20 72 42)"/>
    <ellipse cx="30" cy="68" rx="16" ry="14" fill="#ffd59a" transform="rotate(16 30 68)"/>
    <ellipse cx="70" cy="68" rx="16" ry="14" fill="#b7f0d4" transform="rotate(-16 70 68)"/>
    <ellipse cx="50" cy="54" rx="7" ry="22" fill="#7a4b88"/>
    <circle cx="50" cy="34" r="8" fill="#7a4b88"/>
    <circle cx="47" cy="33" r="1.6" fill="#fff"/>
    <circle cx="54" cy="33" r="1.6" fill="#fff"/>
    <path d="M47 38 Q50 41 53 38" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M46 28 Q40 16 34 18" fill="none" stroke="#7a4b88" stroke-width="2" stroke-linecap="round"/>
    <path d="M54 28 Q60 16 66 18" fill="none" stroke="#7a4b88" stroke-width="2" stroke-linecap="round"/>
    <circle cx="34" cy="18" r="2.4" fill="#ffd56a"/>
    <circle cx="66" cy="18" r="2.4" fill="#ffd56a"/>
  `,
  moon: `
    <path d="M64 16 A34 34 0 1 0 64 86 A26 26 0 1 1 64 16Z" fill="#ffe38a" stroke="#fff6cc" stroke-width="3"/>
    <circle cx="48" cy="44" r="3" fill="#7a5a16"/>
    <circle cx="62" cy="42" r="3" fill="#7a5a16"/>
    <circle cx="49" cy="43" r="1.2" fill="#fff"/>
    <circle cx="63" cy="41" r="1.2" fill="#fff"/>
    <path d="M48 58 Q56 66 66 56" fill="none" stroke="#7a5a16" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="40" cy="52" r="3.5" fill="#ffd0a8"/>
  `,
};

export const FRIENDS = [
  { id: 'unicorn' },
  { id: 'star' },
  { id: 'heart' },
  { id: 'cupcake' },
  { id: 'rainbow' },
  { id: 'flower' },
  { id: 'butterfly' },
  { id: 'moon' },
];

export function friendSvg(id) {
  const body = FRIEND_BODIES[id] || FRIEND_BODIES.star;
  return `${svgHead}${body}</svg>`;
}

export function svgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
