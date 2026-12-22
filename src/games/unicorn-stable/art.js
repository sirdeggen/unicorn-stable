import { PALETTE } from '../../kit/wood.js';
import { STARTER, lookPaint } from './looks.js';

const W = PALETTE.walnut;
const PAPER = PALETTE.paper;
const OCHRE = PALETTE.ochre;
const BIRCH = PALETTE.birch;
const OAK = PALETTE.oak;
const SAGE = PALETTE.sage;
const CLAY = PALETTE.clay;
const SKY = PALETTE.sky;

const ATTRS = {
  maneStyle: 'mane-style',
  horn: 'horn',
  wings: 'wing',
  cutie: 'cutie',
  acc: 'acc',
};

/**
 * Picks which variant groups to draw. With no look it draws every variant
 * (the live pony, where the game un-hides the chosen ones). With a look it
 * draws only what she wears, for small album and wish pictures.
 */
function chooser(look) {
  const base = look || STARTER;
  const wears = (kind, id) => (kind === 'acc' ? base.extras.includes(id) : base[kind] === id);
  return (kind, id, inner, attrs = '') => {
    const on = wears(kind, id);
    if (look && !on) return '';
    return `<g data-${ATTRS[kind]}="${id}"${attrs ? ` ${attrs}` : ''}${on ? '' : ' hidden'}>${inner}</g>`;
  };
}

function wingPair(inner) {
  return `<g transform="translate(560,500)">${inner}</g><g transform="translate(240,500) scale(-1,1)">${inner}</g>`;
}

function edge(extra = '') {
  return `stroke="${W}" stroke-opacity="0.72" stroke-width="6" stroke-linejoin="round" ${extra}`;
}

/** A painted wooden feather, built from stacked rounded vanes. */
const FEATHER = `
  <ellipse cx="86" cy="-18" rx="92" ry="30" fill="${BIRCH}" ${edge()} transform="rotate(-16 86 -18)"/>
  <ellipse cx="112" cy="-64" rx="96" ry="26" fill="${PAPER}" ${edge()} transform="rotate(-36 112 -64)"/>
  <ellipse cx="124" cy="-108" rx="84" ry="22" fill="${BIRCH}" ${edge()} transform="rotate(-52 124 -108)"/>
  <ellipse cx="108" cy="-146" rx="64" ry="18" fill="${PAPER}" ${edge()} transform="rotate(-66 108 -146)"/>
  <ellipse class="grain" cx="100" cy="-70" rx="70" ry="78" opacity="0.35"/>
  <path d="M36-130c28 36 48 78 54 124" fill="none" stroke="${W}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="70" cy="-40" rx="16" ry="8" fill="#fff" opacity="0.4" transform="rotate(-20 70 -40)"/>
`;

const BUTTERFLY = `
  <ellipse cx="78" cy="-30" rx="70" ry="46" fill="${CLAY}" ${edge()} transform="rotate(-26 78 -30)"/>
  <ellipse cx="118" cy="-88" rx="58" ry="38" fill="${OCHRE}" ${edge()} transform="rotate(-46 118 -88)"/>
  <ellipse cx="52" cy="16" rx="48" ry="32" fill="${SKY}" ${edge()} transform="rotate(-8 52 16)"/>
  <ellipse cx="96" cy="-20" rx="28" ry="16" fill="${PAPER}" opacity="0.45" transform="rotate(-26 96 -20)"/>
  <circle cx="70" cy="-18" r="7" fill="${OCHRE}" stroke="${W}" stroke-width="2"/>
  <circle cx="120" cy="-96" r="6" fill="${PAPER}" stroke="${W}" stroke-width="2"/>
`;

const CLOUD = `
  <ellipse cx="92" cy="-10" rx="70" ry="38" fill="${PAPER}" ${edge()}/>
  <ellipse cx="140" cy="-40" rx="52" ry="34" fill="${BIRCH}" ${edge()}/>
  <ellipse cx="48" cy="-34" rx="46" ry="30" fill="${BIRCH}" ${edge()}/>
  <ellipse cx="100" cy="-52" rx="36" ry="26" fill="${PAPER}" ${edge()}/>
  <ellipse class="grain" cx="96" cy="-24" rx="60" ry="36" opacity="0.4"/>
  <ellipse cx="78" cy="-36" rx="14" ry="8" fill="#fff" opacity="0.45"/>
`;

const FAIRY = `
  <ellipse cx="108" cy="-96" rx="42" ry="118" fill="${BIRCH}" ${edge()} transform="rotate(22 108 -96)"/>
  <ellipse cx="132" cy="8" rx="28" ry="74" fill="${SKY}" ${edge()} transform="rotate(104 132 8)"/>
  <ellipse cx="100" cy="-108" rx="14" ry="70" fill="#fff" opacity="0.35" transform="rotate(22 100 -108)"/>
  <path d="M40-8C78-70 112-140 150-196" fill="none" stroke="${W}" stroke-opacity="0.35" stroke-width="4" stroke-linecap="round"/>
  <circle cx="156" cy="-200" r="10" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
`;

const HEART_WINGS = `
  <g transform="translate(64 8) rotate(56) scale(1.45)">
    <path d="M0 26C0 26-30 6-30-10-30-24-16-30 0-16 16-30 30-24 30-10 30 6 0 26 0 26Z" fill="${CLAY}" ${edge('stroke-width="3"')}/>
  </g>
  <g transform="translate(118 -96) rotate(34) scale(2.3)">
    <path d="M0 26C0 26-30 6-30-10-30-24-16-30 0-16 16-30 30-24 30-10 30 6 0 26 0 26Z" fill="${CLAY}" ${edge('stroke-width="2.4"')}/>
    <ellipse cx="-6" cy="-6" rx="8" ry="5" fill="#fff" opacity="0.35"/>
  </g>
`;

const STAR_WINGS = `
  <g transform="translate(62 0) rotate(18) scale(1.8)">
    <path d="M0-26 6-8 26-6 10 6 16 26 0 14-16 26-10 6-26-6-6-8Z" fill="${OCHRE}" ${edge('stroke-width="3"')}/>
  </g>
  <g transform="translate(124 -100) rotate(10) scale(2.9)">
    <path d="M0-26 6-8 26-6 10 6 16 26 0 14-16 26-10 6-26-6-6-8Z" fill="${OCHRE}" ${edge('stroke-width="2.2"')}/>
    <circle cx="-4" cy="-6" r="4" fill="#fff" opacity="0.4"/>
  </g>
`;

function rainbowWing() {
  const bands = [
    [CLAY, 188],
    [OCHRE, 164],
    [SAGE, 140],
    [SKY, 116],
    [BIRCH, 92],
    [OAK, 68],
  ];
  const rad = (deg) => (deg * Math.PI) / 180;
  const at = (r, deg) => `${(24 + r * Math.cos(rad(deg))).toFixed(1)} ${(16 - r * Math.sin(rad(deg))).toFixed(1)}`;
  const arcs = bands.map(([color, r]) => `<path d="M${at(r, 6)}A${r} ${r} 0 0 0 ${at(r, 84)}" fill="none" stroke="${color}" stroke-width="22" stroke-linecap="round"/>`).join('');
  return `${arcs}
    <ellipse cx="150" cy="18" rx="48" ry="26" fill="${PAPER}" ${edge()}/>
    <ellipse cx="36" cy="-140" rx="26" ry="36" fill="${PAPER}" ${edge()}/>
    <path d="M48-20c40-50 70-90 90-130" fill="none" stroke="${W}" stroke-opacity="0.3" stroke-width="3"/>`;
}

function locks(side) {
  const s = side;
  const x = (n) => 400 + s * n;
  return `
    <ellipse class="mane-fill" cx="${x(132)}" cy="328" rx="40" ry="92" ${edge('stroke-width="4"')} transform="rotate(${s * -12} ${x(132)} 328)"/>
    <ellipse class="mane-mid" cx="${x(168)}" cy="400" rx="34" ry="96" ${edge('stroke-width="4"')} transform="rotate(${s * -6} ${x(168)} 400)"/>
    <ellipse class="mane-light" cx="${x(146)}" cy="330" rx="16" ry="64" transform="rotate(${s * -12} ${x(146)} 330)"/>
    <ellipse class="mane-fill" cx="${x(154)}" cy="492" rx="28" ry="70" ${edge('stroke-width="4"')} transform="rotate(${s * -3} ${x(154)} 492)"/>
    <ellipse fill="#fff" opacity="0.33" cx="${x(124)}" cy="292" rx="10" ry="32" transform="rotate(${s * -12} ${x(124)} 292)"/>
  `;
}

function curls(side) {
  const s = side;
  const spots = [
    [146, 292, 34, 'mane-fill'],
    [178, 348, 32, 'mane-mid'],
    [168, 408, 30, 'mane-light'],
    [150, 464, 28, 'mane-fill'],
    [136, 246, 24, 'mane-mid'],
  ];
  return spots.map(([dx, y, r, cls]) => {
    const cx = 400 + s * dx;
    return `<circle class="${cls}" cx="${cx}" cy="${y}" r="${r}" ${edge('stroke-width="4"')}/>
      <circle fill="#fff" opacity="0.38" cx="${cx - s * 8}" cy="${y - 8}" r="${(r * 0.3).toFixed(1)}"/>`;
  }).join('');
}

function braid(side) {
  const s = side;
  let x = 400 + s * 124;
  let y = 280;
  const parts = [];
  for (let i = 0; i < 7; i += 1) {
    const cls = ['mane-fill', 'mane-mid', 'mane-light'][i % 3];
    const rot = (i % 2 === 0 ? -24 : 24) * s;
    parts.push(`<ellipse class="${cls}" cx="${x}" cy="${y}" rx="30" ry="16" ${edge('stroke-width="3"')} transform="rotate(${rot} ${x} ${y})"/>`);
    x += s * 8;
    y += 32;
  }
  parts.push(`<circle cx="${x}" cy="${y - 6}" r="11" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>`);
  parts.push(`<circle cx="${x - s * 3}" cy="${y - 9}" r="4" fill="#fff" opacity="0.45"/>`);
  return parts.join('');
}

function fluff(side) {
  const s = side;
  const puffs = [
    [128, 300, 46, 'mane-fill'],
    [164, 348, 40, 'mane-mid'],
    [146, 404, 34, 'mane-light'],
    [118, 246, 28, 'mane-mid'],
  ];
  return puffs.map(([dx, y, r, cls]) => {
    const cx = 400 + s * dx;
    return `<circle class="${cls}" cx="${cx}" cy="${y}" r="${r}" ${edge('stroke-width="4"')}/>
      <circle fill="#fff" opacity="0.3" cx="${cx - 8}" cy="${y - 10}" r="${(r * 0.32).toFixed(1)}"/>`;
  }).join('');
}

function pigtails(side) {
  const s = side;
  const x = (n) => 400 + s * n;
  return `
    <ellipse class="mane-fill" cx="${x(116)}" cy="248" rx="28" ry="54" ${edge('stroke-width="4"')} transform="rotate(${s * -34} ${x(116)} 248)"/>
    <ellipse class="mane-fill" cx="${x(176)}" cy="392" rx="48" ry="94" ${edge('stroke-width="4"')} transform="rotate(${s * -14} ${x(176)} 392)"/>
    <ellipse class="mane-mid" cx="${x(188)}" cy="408" rx="28" ry="70" transform="rotate(${s * -12} ${x(188)} 408)"/>
    <ellipse class="mane-light" cx="${x(166)}" cy="366" rx="12" ry="48" transform="rotate(${s * -14} ${x(166)} 366)"/>
    <ellipse fill="#fff" opacity="0.34" cx="${x(158)}" cy="350" rx="8" ry="26" transform="rotate(${s * -16} ${x(158)} 350)"/>
    <circle cx="${x(148)}" cy="298" r="22" fill="${BIRCH}" stroke="${W}" stroke-width="4"/>
    <circle cx="${x(142)}" cy="290" r="6" fill="#fff" opacity="0.55"/>
  `;
}

function bob(side) {
  const s = side;
  const x = (n) => 400 + s * n;
  return `
    <ellipse class="mane-fill" cx="${x(116)}" cy="292" rx="40" ry="70" ${edge('stroke-width="4"')} transform="rotate(${s * -10} ${x(116)} 292)"/>
    <ellipse class="mane-mid" cx="${x(128)}" cy="314" rx="22" ry="48" transform="rotate(${s * -8} ${x(128)} 314)"/>
    <circle class="mane-fill" cx="${x(136)}" cy="366" r="26" ${edge('stroke-width="4"')}/>
    <ellipse fill="#fff" opacity="0.34" cx="${x(106)}" cy="272" rx="8" ry="26" transform="rotate(${s * -10} ${x(106)} 272)"/>
  `;
}

function tailFlow() {
  return `
    <ellipse class="mane-fill" cx="198" cy="590" rx="32" ry="74" ${edge('stroke-width="4"')} transform="rotate(22 198 590)"/>
    <ellipse class="mane-mid" cx="160" cy="628" rx="28" ry="66" ${edge('stroke-width="4"')} transform="rotate(12 160 628)"/>
    <ellipse class="mane-light" cx="188" cy="574" rx="14" ry="42" transform="rotate(22 188 574)"/>
    <ellipse fill="#fff" opacity="0.34" cx="184" cy="558" rx="7" ry="20" transform="rotate(22 184 558)"/>
  `;
}

function tailCurl() {
  return `
    <circle class="mane-fill" cx="190" cy="575" r="30" ${edge('stroke-width="4"')}/>
    <circle class="mane-mid" cx="156" cy="614" r="28" ${edge('stroke-width="4"')}/>
    <circle class="mane-light" cx="186" cy="652" r="24" ${edge('stroke-width="3"')}/>
    <circle class="mane-fill" cx="218" cy="636" r="20" ${edge('stroke-width="3"')}/>
    <circle fill="#fff" opacity="0.4" cx="178" cy="566" r="9"/>
  `;
}

function tailBraid() {
  let x = 228;
  let y = 556;
  const parts = [];
  for (let i = 0; i < 5; i += 1) {
    const cls = ['mane-fill', 'mane-mid', 'mane-light'][i % 3];
    const rot = i % 2 === 0 ? 28 : -18;
    parts.push(`<ellipse class="${cls}" cx="${x}" cy="${y}" rx="26" ry="15" ${edge('stroke-width="3"')} transform="rotate(${rot} ${x} ${y})"/>`);
    x -= 20;
    y += 22;
  }
  parts.push(`<circle cx="${x + 8}" cy="${y - 8}" r="9" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>`);
  return parts.join('');
}

function tailFluff() {
  return `
    <circle class="mane-fill" cx="190" cy="590" r="38" ${edge('stroke-width="4"')}/>
    <circle class="mane-mid" cx="152" cy="628" r="32" ${edge('stroke-width="4"')}/>
    <circle class="mane-light" cx="208" cy="636" r="28" ${edge('stroke-width="3"')}/>
    <circle fill="#fff" opacity="0.32" cx="176" cy="576" r="12"/>
  `;
}

function tailPigtails() {
  return `
    <ellipse class="mane-fill" cx="180" cy="612" rx="40" ry="72" ${edge('stroke-width="4"')} transform="rotate(20 180 612)"/>
    <ellipse class="mane-mid" cx="164" cy="634" rx="24" ry="52" transform="rotate(16 164 634)"/>
    <ellipse class="mane-light" cx="186" cy="598" rx="11" ry="36" transform="rotate(20 186 598)"/>
    <circle cx="220" cy="548" r="18" fill="${BIRCH}" stroke="${W}" stroke-width="4"/>
  `;
}

function tailBun() {
  return `
    <circle class="mane-fill" cx="188" cy="594" r="46" ${edge('stroke-width="5"')}/>
    <circle class="mane-mid" cx="176" cy="604" r="26"/>
    <circle fill="#fff" opacity="0.35" cx="170" cy="576" r="11"/>
  `;
}

const FORELOCK = {
  flow: `
    <ellipse class="mane-fill" cx="400" cy="214" rx="44" ry="28" ${edge('stroke-width="4"')}/>
    <ellipse class="mane-light" cx="400" cy="206" rx="24" ry="14"/>
    <ellipse class="mane-mid" cx="338" cy="196" rx="26" ry="18" ${edge('stroke-width="3"')} transform="rotate(-16 338 196)"/>
    <ellipse class="mane-mid" cx="462" cy="196" rx="26" ry="18" ${edge('stroke-width="3"')} transform="rotate(16 462 196)"/>
  `,
  curl: `
    <circle class="mane-fill" cx="352" cy="200" r="24" ${edge('stroke-width="3"')}/>
    <circle class="mane-mid" cx="448" cy="200" r="24" ${edge('stroke-width="3"')}/>
    <circle class="mane-light" cx="400" cy="184" r="20" ${edge('stroke-width="3"')}/>
    <circle fill="#fff" opacity="0.45" cx="344" cy="192" r="7"/>
    <circle fill="#fff" opacity="0.45" cx="456" cy="192" r="7"/>
  `,
  braid: `
    <ellipse class="mane-fill" cx="400" cy="206" rx="32" ry="15" ${edge('stroke-width="3"')} transform="rotate(-8 400 206)"/>
    <ellipse class="mane-mid" cx="400" cy="188" rx="22" ry="11"/>
    <circle cx="400" cy="176" r="8" fill="${OCHRE}" stroke="${W}" stroke-width="2"/>
  `,
  fluff: `
    <circle class="mane-fill" cx="400" cy="198" r="28" ${edge('stroke-width="4"')}/>
    <circle class="mane-light" cx="364" cy="214" r="18" ${edge('stroke-width="3"')}/>
    <circle class="mane-light" cx="436" cy="214" r="18" ${edge('stroke-width="3"')}/>
    <circle fill="#fff" opacity="0.35" cx="392" cy="188" r="8"/>
  `,
  pigtails: `
    <ellipse class="mane-fill" cx="368" cy="206" rx="36" ry="18" ${edge('stroke-width="3"')} transform="rotate(-14 368 206)"/>
    <ellipse class="mane-fill" cx="432" cy="206" rx="36" ry="18" ${edge('stroke-width="3"')} transform="rotate(14 432 206)"/>
    <ellipse class="mane-light" cx="362" cy="200" rx="14" ry="7" transform="rotate(-14 362 200)"/>
    <ellipse class="mane-light" cx="438" cy="200" rx="14" ry="7" transform="rotate(14 438 200)"/>
  `,
  buns: `
    <circle class="mane-fill" cx="326" cy="152" r="38" ${edge('stroke-width="5"')}/>
    <circle class="mane-fill" cx="474" cy="152" r="38" ${edge('stroke-width="5"')}/>
    <circle class="mane-mid" cx="322" cy="150" r="22"/>
    <circle class="mane-mid" cx="478" cy="150" r="22"/>
    <circle fill="#fff" opacity="0.4" cx="312" cy="136" r="9"/>
    <circle fill="#fff" opacity="0.4" cx="488" cy="136" r="9"/>
    <circle cx="352" cy="128" r="7" fill="${OCHRE}" stroke="${W}" stroke-width="2"/>
    <circle cx="448" cy="128" r="7" fill="${OCHRE}" stroke="${W}" stroke-width="2"/>
    <ellipse class="mane-fill" cx="400" cy="210" rx="38" ry="18" ${edge('stroke-width="3"')}/>
    <ellipse class="mane-light" cx="400" cy="204" rx="18" ry="8"/>
  `,
};

const MANE_BACKS = {
  flow: () => [locks(-1) + locks(1), tailFlow()],
  curl: () => [curls(-1) + curls(1), tailCurl()],
  braid: () => [braid(-1) + braid(1), tailBraid()],
  fluff: () => [fluff(-1) + fluff(1), tailFluff()],
  pigtails: () => [pigtails(-1) + pigtails(1), tailPigtails()],
  buns: () => [bob(-1) + bob(1), tailBun()],
};

/** A turned wooden spindle. Ornaments sit on the tip. */
function spindle(tip, base, ornament) {
  const rings = [0.72, 0.48, 0.28].map((t) => {
    const y = base - (base - tip) * t;
    const half = 8 + (1 - t) * 10;
    return `<path d="M${400 - half} ${y.toFixed(0)} Q400 ${(y - 8).toFixed(0)} ${400 + half} ${y.toFixed(0)}" fill="none" stroke="${W}" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>`;
  }).join('');
  return `
    <polygon points="400,${tip} 376,${base} 424,${base}" fill="${OCHRE}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="400,${tip} 394,${base} 406,${base}" fill="${PAPER}" opacity="0.55"/>
    ${rings}
    ${ornament}
  `;
}

const HORN_ART = {
  gold: spindle(78, 198, ''),
  crystal: `
    <polygon points="400,72 368,198 432,198" fill="${PAPER}" stroke="${SKY}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="400,72 390,198 410,198" fill="#fff" opacity="0.72"/>
    <polygon points="400,110 420,184 400,168" fill="${SKY}" opacity="0.85"/>
    <path d="M384 168 Q400 156 416 168" fill="none" stroke="${W}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
  `,
  heart: `
    ${spindle(150, 200, '')}
    <path d="M400 132C400 132 370 104 370 84 370 68 384 62 398 76 404 62 404 62 404 62 404 62 416 62 430 84 430 104 400 132 400 132Z" fill="${CLAY}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="386" cy="86" rx="6" ry="4" fill="#fff" opacity="0.4"/>
  `,
  rose: `
    ${spindle(168, 202, '')}
    <ellipse cx="400" cy="132" rx="18" ry="14" fill="${CLAY}" stroke="${W}" stroke-width="3"/>
    <ellipse cx="384" cy="146" rx="14" ry="12" fill="${BIRCH}" stroke="${W}" stroke-width="3"/>
    <ellipse cx="416" cy="146" rx="14" ry="12" fill="${OAK}" stroke="${W}" stroke-width="3"/>
    <circle cx="400" cy="144" r="8" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
    <circle cx="397" cy="141" r="2.4" fill="#fff" opacity="0.6"/>
  `,
  star: `
    ${spindle(156, 202, '')}
    <path fill="${OCHRE}" stroke="${W}" stroke-width="4" stroke-linejoin="round" d="M400 78l9 24h24l-19 14 8 24-22-15-22 15 8-24-19-14h24z"/>
    <circle cx="394" cy="108" r="4" fill="#fff" opacity="0.45"/>
  `,
  candy: `
    <polygon points="400,74 372,198 428,198" fill="${PAPER}" stroke="${W}" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="400,74 392,198 408,198" fill="#fff" opacity="0.4"/>
    <path d="M384 170h32M388 146h24M392 122h16" stroke="${CLAY}" stroke-width="8" stroke-linecap="round"/>
    <path d="M390 98h12" stroke="${SAGE}" stroke-width="8" stroke-linecap="round"/>
  `,
  moon: `
    ${spindle(150, 202, '')}
    <path d="M418 66A32 32 0 1 0 418 130A28 28 0 0 1 418 66Z" fill="${OCHRE}" stroke="${W}" stroke-width="4"/>
    <ellipse cx="404" cy="90" rx="6" ry="4" fill="#fff" opacity="0.4"/>
  `,
  rainbow: `
    <polygon points="400,70 370,198 430,198" fill="${CLAY}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="400,92 378,198 422,198" fill="${OCHRE}"/>
    <polygon points="400,118 386,198 414,198" fill="${SAGE}"/>
    <polygon points="400,146 394,198 406,198" fill="${SKY}"/>
    <path d="M384 176 Q400 164 416 176" fill="none" stroke="${W}" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>
    <path d="M390 140 Q400 130 410 140" fill="none" stroke="${PAPER}" stroke-width="3" stroke-linecap="round"/>
  `,
};

const INK = `stroke="${W}" stroke-width="4" stroke-linejoin="round"`;

const CUTIE_ART = {
  heart: `<path d="M0 26C0 26-30 6-30-10-30-24-16-30 0-16 16-30 30-24 30-10 30 6 0 26 0 26Z" fill="${CLAY}" ${INK}/><ellipse cx="-8" cy="-8" rx="6" ry="4" fill="#fff" opacity="0.35"/>`,
  stars: `<path fill="${OCHRE}" ${INK} d="M0-28 7-8 28-6 11 6 17 28 0 14-17 28-11 6-28-6-7-8Z"/><circle cx="-6" cy="-8" r="3.5" fill="#fff" opacity="0.4"/>`,
  comet: `
    <path d="M-6 8C-22 22-32 36-34 48" fill="none" stroke="${CLAY}" stroke-width="8" stroke-linecap="round"/>
    <path d="M0 2C-16 16-26 32-30 48" fill="none" stroke="${OCHRE}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="14" cy="-8" r="16" fill="${PAPER}" stroke="${W}" stroke-width="4"/>
    <circle cx="18" cy="-12" r="4" fill="#fff" opacity="0.7"/>
  `,
  flower: `
    <circle cx="0" cy="-20" r="13" fill="${CLAY}" stroke="${W}" stroke-width="3"/>
    <circle cx="18" cy="-6" r="13" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
    <circle cx="12" cy="16" r="13" fill="${SAGE}" stroke="${W}" stroke-width="3"/>
    <circle cx="-12" cy="16" r="13" fill="${SKY}" stroke="${W}" stroke-width="3"/>
    <circle cx="-18" cy="-6" r="13" fill="${OAK}" stroke="${W}" stroke-width="3"/>
    <circle r="11" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
    <circle cx="-3" cy="-3" r="3" fill="#fff" opacity="0.5"/>
  `,
  moon: `
    <circle r="24" fill="${OCHRE}" stroke="${W}" stroke-width="4"/>
    <circle class="coat" cx="10" cy="-6" r="18"/>
    <ellipse cx="-8" cy="-8" rx="5" ry="3" fill="#fff" opacity="0.4"/>
  `,
  gem: `
    <polygon points="0-28 26-8 0 30-26-8" fill="${SKY}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="0-28 0 30-26-8" fill="#fff" opacity="0.28"/>
    <path d="M-26-8h52" stroke="${PAPER}" stroke-width="3"/>
  `,
  rainbow: `
    <path d="M-28 12A28 28 0 0 1 28 12" fill="none" stroke="${CLAY}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-18 12A18 18 0 0 1 18 12" fill="none" stroke="${OCHRE}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-9 12A9 9 0 0 1 9 12" fill="none" stroke="${SKY}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="-28" cy="18" r="10" fill="${PAPER}" stroke="${W}" stroke-width="3"/>
    <circle cx="28" cy="18" r="10" fill="${PAPER}" stroke="${W}" stroke-width="3"/>
  `,
  cupcake: `
    <path d="M-22 4h44l-7 30h-30z" fill="${CLAY}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-8 6l2 26M8 6l-2 26" stroke="${OAK}" stroke-width="4"/>
    <ellipse cy="-2" rx="26" ry="14" fill="${PAPER}" stroke="${W}" stroke-width="4"/>
    <circle cy="-18" r="8" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
    <circle cx="-4" cy="-20" r="2.4" fill="#fff" opacity="0.6"/>
  `,
};

function bowShape() {
  return `<g class="bow-shape">
    <ellipse cx="-22" cy="0" rx="22" ry="14" fill="${CLAY}" stroke="${W}" stroke-width="3" transform="rotate(-18 -22 0)"/>
    <ellipse cx="22" cy="0" rx="22" ry="14" fill="${CLAY}" stroke="${W}" stroke-width="3" transform="rotate(18 22 0)"/>
    <ellipse cx="-18" cy="-1" rx="10" ry="6" fill="${PAPER}" opacity="0.4" transform="rotate(-18 -18 -1)"/>
    <ellipse cx="18" cy="-1" rx="10" ry="6" fill="${PAPER}" opacity="0.4" transform="rotate(18 18 -1)"/>
    <circle r="8" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
    <path d="M-6 6-16 26-4 14Z" fill="${OAK}"/>
    <path d="M6 6 16 26 4 14Z" fill="${CLAY}"/>
  </g>`;
}

function flower(x, y, petal, center, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <circle cx="0" cy="-11" r="8" fill="${petal}" stroke="${W}" stroke-width="1.6"/>
    <circle cx="10" cy="-3" r="8" fill="${OCHRE}" stroke="${W}" stroke-width="1.6"/>
    <circle cx="6" cy="9" r="8" fill="${SAGE}" stroke="${W}" stroke-width="1.6"/>
    <circle cx="-6" cy="9" r="8" fill="${SKY}" stroke="${W}" stroke-width="1.6"/>
    <circle cx="-10" cy="-3" r="8" fill="${CLAY}" stroke="${W}" stroke-width="1.6"/>
    <circle r="6" fill="${center}" stroke="${W}" stroke-width="1.6"/>
  </g>`;
}

function sock(x, y, w, h) {
  const top = y + h - 30 - 46;
  return `
    <rect x="${x - 2}" y="${top}" width="${w + 4}" height="48" rx="10" fill="${PAPER}" stroke="${W}" stroke-opacity="0.4" stroke-width="3"/>
    <rect x="${x - 2}" y="${top + 10}" width="${w + 4}" height="9" fill="${CLAY}"/>
    <rect x="${x - 2}" y="${top + 28}" width="${w + 4}" height="9" fill="${SAGE}"/>
    <rect x="${x - 5}" y="${top - 5}" width="${w + 10}" height="13" rx="6" fill="${BIRCH}" stroke="${W}" stroke-opacity="0.35" stroke-width="2"/>
  `;
}

function leg({ x, y, w, h, far, side }, part) {
  const hoofH = 28;
  const cls = far ? 'coat-shade' : 'coat';
  return `<g class="leg ${far ? 'leg-far' : 'leg-near'} leg-${side}">
    <rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h - 16}" rx="${(w / 2).toFixed(1)}" stroke="${W}" stroke-opacity="0.75" stroke-width="7"/>
    <rect class="grain" x="${x}" y="${y}" width="${w}" height="${h - 16}" rx="${(w / 2).toFixed(1)}" opacity="0.35"/>
    <rect x="${(x + w * 0.2).toFixed(1)}" y="${y + 12}" width="${(w * 0.28).toFixed(1)}" height="22" rx="6" fill="#fff" opacity="0.28"/>
    ${part('acc', 'socks', sock(x, y, w, h))}
    <rect x="${x - 4}" y="${y + h - hoofH}" width="${w + 8}" height="${hoofH}" rx="12" fill="${W}"/>
    <rect x="${x + 4}" y="${y + h - hoofH + 5}" width="${(w * 0.42).toFixed(1)}" height="6" rx="3" fill="${PAPER}" opacity="0.35"/>
  </g>`;
}

const CAPE_BACK = `
  <path d="M300 440C230 508 206 612 218 708Q300 736 400 730Q500 736 582 708C594 612 570 508 500 440Z" fill="${OAK}" stroke="${W}" stroke-opacity="0.35" stroke-width="5"/>
  <path d="M314 456C256 516 236 606 246 690Q400 714 554 690C564 606 544 516 486 456Z" fill="${BIRCH}" opacity="0.55"/>
  <path d="M220 694Q300 726 400 720Q500 726 580 694" fill="none" stroke="${OCHRE}" stroke-width="8" stroke-linecap="round"/>
`;

const CAPE_COLLAR = `
  <path d="M300 448Q286 396 310 352Q354 384 400 394Q446 384 490 352Q514 396 500 448Q400 492 300 448Z" fill="${OAK}" stroke="${OCHRE}" stroke-width="6" stroke-linejoin="round"/>
`;

function dapple(x, y, size) {
  return `<circle cx="${x}" cy="${y}" r="${size}" fill="${OCHRE}" opacity="0.85" stroke="${W}" stroke-opacity="0.35" stroke-width="3"/>
    <circle cx="${x - size * 0.2}" cy="${y - size * 0.25}" r="${size * 0.28}" fill="#fff" opacity="0.4"/>`;
}

const DAPPLES = `
  ${dapple(478, 468, 18)}
  ${dapple(534, 552, 14)}
  ${dapple(468, 620, 13)}
  ${dapple(372, 626, 12)}
  ${dapple(346, 456, 14)}
  ${dapple(412, 540, 10)}
`;

const GLASSES = `
  <circle cx="352" cy="272" r="36" fill="${SKY}" fill-opacity="0.28" stroke="${W}" stroke-width="6"/>
  <circle cx="452" cy="272" r="36" fill="${SKY}" fill-opacity="0.28" stroke="${W}" stroke-width="6"/>
  <path d="M388 268h28" stroke="${W}" stroke-width="6" stroke-linecap="round"/>
  <path d="M316 264 292 252M488 264 512 252" stroke="${W}" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="338" cy="260" rx="8" ry="5" fill="#fff" opacity="0.55"/>
  <ellipse cx="438" cy="260" rx="8" ry="5" fill="#fff" opacity="0.55"/>
`;

const DEFS = `
  <pattern id="us-grain" width="86" height="48" patternUnits="userSpaceOnUse">
    <path d="M-4 16 C 18 8, 40 24, 90 12" fill="none" stroke="${W}" stroke-opacity="0.45" stroke-width="1.6"/>
    <path d="M-4 34 C 24 26, 52 42, 90 30" fill="none" stroke="${OAK}" stroke-opacity="0.7" stroke-width="1.3"/>
  </pattern>
  <radialGradient id="us-turn" cx="36%" cy="30%" r="72%">
    <stop offset="0" stop-color="#fff" stop-opacity="0.62"/>
    <stop offset="0.42" stop-color="#fff" stop-opacity="0.05"/>
    <stop offset="1" stop-color="${W}" stop-opacity="0.22"/>
  </radialGradient>
  <filter id="us-soft" x="-15%" y="-15%" width="130%" height="140%">
    <feDropShadow dx="0" dy="8" stdDeviation="5" flood-color="${W}" flood-opacity="0.2"/>
  </filter>
  <linearGradient id="us-rainbow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${CLAY}"/>
    <stop offset="0.35" stop-color="${OCHRE}"/>
    <stop offset="0.62" stop-color="${SAGE}"/>
    <stop offset="0.82" stop-color="${SKY}"/>
    <stop offset="1" stop-color="${OAK}"/>
  </linearGradient>
  <linearGradient id="us-rainbow-b" x1="1" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${OAK}"/>
    <stop offset="0.45" stop-color="${SKY}"/>
    <stop offset="1" stop-color="${CLAY}"/>
  </linearGradient>
  <linearGradient id="us-rainbow-c" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="${PAPER}"/>
    <stop offset="1" stop-color="${OCHRE}"/>
  </linearGradient>
  <style>
    .stable-uni .coat { fill: var(--coat, #fff6ee); }
    .stable-uni .coat-shade { fill: var(--coat-shade, #f8d5e6); }
    .stable-uni .coat-deep { fill: var(--coat-deep, #e8bfd4); }
    .stable-uni .blush { fill: var(--blush, #ffb3c9); }
    .stable-uni .mane-fill { fill: var(--mane, #ff6ea8); }
    .stable-uni .mane-mid { fill: var(--mane-mid, #ff9ec8); }
    .stable-uni .mane-light { fill: var(--mane-light, #ffd4e8); }
    .stable-uni .grain { fill: url(#us-grain); }
    .stable-uni[data-rainbow="1"] .mane-fill { fill: url(#us-rainbow); }
    .stable-uni[data-rainbow="1"] .mane-mid { fill: url(#us-rainbow-b); }
    .stable-uni[data-rainbow="1"] .mane-light { fill: url(#us-rainbow-c); }
  </style>
`;

/** Where friends who moved in stand, in pony units (feet on the floor). */
/** Feet of each visitor, beside the pony and above the bottom of the picture. */
export const RESIDENT_SPOTS = [
  [92, 720],
  [708, 720],
  [150, 770],
  [650, 770],
  [70, 640],
  [730, 640],
  [200, 690],
  [600, 690],
];

function eye(cx, cy) {
  return `<g class="eye">
    <ellipse cx="${cx}" cy="${cy}" rx="8" ry="9.2" fill="${W}"/>
    <circle cx="${cx + 2.4}" cy="${cy - 2.6}" r="2.3" fill="${PAPER}"/>
  </g>`;
}

function unicornBody(look) {
  const part = chooser(look);
  const maneBacks = Object.entries(MANE_BACKS).map(([id, build]) => {
    const [sides, tail] = build();
    return part('maneStyle', id, `<g class="tail-sway">${tail}</g><g class="mane-sway">${sides}</g>`);
  }).join('');
  const wingArt = {
    feather: FEATHER,
    butterfly: BUTTERFLY,
    cloud: CLOUD,
    fairy: FAIRY,
    heart: HEART_WINGS,
    star: STAR_WINGS,
    rainbow: rainbowWing(),
  };
  const wings = Object.entries(wingArt).map(([id, inner]) => part('wings', id, wingPair(inner))).join('');
  const cuties = Object.entries(CUTIE_ART).map(([id, inner]) => part('cutie', id, inner, 'transform="translate(292 528)"')).join('');
  const forelocks = Object.entries(FORELOCK).map(([id, inner]) => part('maneStyle', id, inner)).join('');
  const horns = Object.entries(HORN_ART).map(([id, inner]) => part('horn', id, inner)).join('');

  return `
    <g class="uni-shadow">
      <ellipse cx="400" cy="778" rx="188" ry="18" fill="${W}" opacity="0.16"/>
      <ellipse cx="400" cy="772" rx="120" ry="10" fill="${W}" opacity="0.14"/>
    </g>
    <g class="uni-root" filter="url(#us-soft)">
      <g class="uni-boop">
        ${maneBacks}
        ${wings}
        ${part('acc', 'cape', CAPE_BACK)}
        ${leg({ x: 258, y: 628, w: 54, h: 128, far: true, side: 'left' }, part)}
        ${leg({ x: 492, y: 628, w: 54, h: 128, far: true, side: 'right' }, part)}
        <ellipse class="coat" cx="400" cy="400" rx="64" ry="70" stroke="${W}" stroke-opacity="0.55" stroke-width="8"/>
        <ellipse class="coat uni-body" cx="400" cy="536" rx="162" ry="128" stroke="${W}" stroke-opacity="0.82" stroke-width="12"/>
        <ellipse cx="400" cy="536" rx="162" ry="128" fill="url(#us-turn)"/>
        <ellipse class="grain" cx="400" cy="536" rx="150" ry="116" opacity="0.2"/>
        <ellipse class="coat-deep" cx="400" cy="604" rx="108" ry="36" opacity="0.16"/>
        <path d="M300 520 Q400 548 500 520" fill="none" stroke="${W}" stroke-opacity="0.18" stroke-width="4" stroke-linecap="round"/>
        ${part('acc', 'dapples', DAPPLES)}
        ${cuties}
        ${leg({ x: 318, y: 608, w: 66, h: 150, far: false, side: 'left' }, part)}
        ${leg({ x: 424, y: 608, w: 66, h: 150, far: false, side: 'right' }, part)}
        ${part('acc', 'cape', CAPE_COLLAR)}
        <circle class="coat" cx="400" cy="276" r="106" stroke="${W}" stroke-opacity="0.82" stroke-width="12"/>
        <circle cx="400" cy="276" r="106" fill="url(#us-turn)"/>
        <circle class="grain" cx="400" cy="276" r="96" opacity="0.18"/>
        <ellipse class="coat" cx="308" cy="196" rx="28" ry="56" stroke="${W}" stroke-opacity="0.3" stroke-width="5" transform="rotate(-18 308 196)"/>
        <ellipse class="blush" cx="312" cy="204" rx="14" ry="32" transform="rotate(-18 312 204)"/>
        <ellipse class="coat" cx="492" cy="196" rx="28" ry="56" stroke="${W}" stroke-opacity="0.3" stroke-width="5" transform="rotate(18 492 196)"/>
        <ellipse class="blush" cx="488" cy="204" rx="14" ry="32" transform="rotate(18 488 204)"/>
        ${forelocks}
        <g class="uni-muzzle">
          <ellipse class="coat" cx="400" cy="334" rx="52" ry="38" stroke="${W}" stroke-opacity="0.22" stroke-width="4"/>
          <ellipse class="coat-shade" cx="400" cy="348" rx="28" ry="14" opacity="0.9"/>
          <ellipse cx="382" cy="330" rx="6" ry="4.2" fill="${W}" opacity="0.55"/>
          <ellipse cx="418" cy="330" rx="6" ry="4.2" fill="${W}" opacity="0.55"/>
        </g>
        <path class="smile" d="M374 348 Q400 366 426 348" fill="none" stroke="${W}" stroke-width="4.5" stroke-linecap="round"/>
        <path class="smile-big" d="M366 344 Q400 376 434 344" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round"/>
        <ellipse class="blush" cx="332" cy="318" rx="16" ry="9"/>
        <ellipse class="blush" cx="468" cy="318" rx="16" ry="9"/>
        ${eye(352, 268)}
        ${eye(452, 268)}
        ${part('acc', 'glasses', GLASSES)}
        ${part('acc', 'crown', `
          <path d="M334 198 354 140 378 176 400 118 422 176 446 140 466 198Z" fill="${OCHRE}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="330" y="188" width="140" height="18" rx="9" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
          <circle cx="354" cy="158" r="6" fill="${PAPER}" stroke="${W}" stroke-width="2"/>
          <circle cx="446" cy="158" r="6" fill="${SKY}" stroke="${W}" stroke-width="2"/>
          <circle cx="400" cy="196" r="7" fill="${CLAY}" stroke="${W}" stroke-width="2"/>
        `)}
        <g class="uni-horn">${horns}</g>
        ${part('acc', 'bow', bowShape(), 'transform="translate(300 214)"')}
        ${part('acc', 'bow', bowShape(), 'transform="translate(500 214)"')}
        ${part('acc', 'bow', bowShape(), 'class="tail-bow" transform="translate(214 560) scale(0.85)"')}
        ${part('acc', 'garland', `
          ${flower(318, 408, CLAY, OCHRE, 0.92)}
          ${flower(362, 396, SAGE, PAPER, 1)}
          ${flower(400, 390, CLAY, OCHRE, 1.05)}
          ${flower(438, 396, OCHRE, PAPER, 1)}
          ${flower(482, 408, SKY, OCHRE, 0.92)}
        `)}
        ${part('acc', 'necklace', `
          <path d="M340 448 Q400 496 460 448" fill="none" stroke="${OAK}" stroke-width="8" stroke-linecap="round"/>
          <circle cx="352" cy="460" r="9" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
          <circle cx="376" cy="476" r="9" fill="${SKY}" stroke="${W}" stroke-width="3"/>
          <circle cx="424" cy="476" r="9" fill="${SAGE}" stroke="${W}" stroke-width="3"/>
          <circle cx="448" cy="460" r="9" fill="${CLAY}" stroke="${W}" stroke-width="3"/>
          <circle cx="400" cy="492" r="14" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
          <circle cx="395" cy="487" r="4" fill="#fff" opacity="0.5"/>
        `)}
      </g>
    </g>
  `;
}

/** The live pony: every variant drawn once, the starter look showing. */
export function unicornSvg() {
  return `<svg class="stable-uni" viewBox="0 0 800 800" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>${DEFS}</defs>
    ${unicornBody(null)}
    <g class="uni-residents"></g>
  </svg>`;
}

/**
 * A small still picture of one look. It carries only the chosen variants and
 * borrows the grain and paint rules of the live pony on the page.
 * `close` frames her more tightly (wing tips may touch the edge).
 */
export function miniUnicornSvg(look, { close = false } = {}) {
  const paint = lookPaint(look);
  const style = Object.entries(paint.vars).map(([key, value]) => `${key}:${value}`).join(';');
  const view = close ? '44 60 712 712' : '0 0 800 800';
  return `<svg class="stable-uni stable-mini-uni" viewBox="${view}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="${style}"${paint.rainbow ? ' data-rainbow="1"' : ''}>${unicornBody(look).replace(/>\s+</g, '><').trim()}</svg>`;
}

function plankFloor() {
  return `<rect y="690" width="1200" height="110" fill="${OAK}"/>
    <rect y="690" width="1200" height="16" fill="${BIRCH}"/>
    <path d="M0 706 H1200" stroke="${W}" stroke-opacity="0.25" stroke-width="3"/>`;
}

function beam() {
  return `<rect y="0" width="1200" height="54" fill="${OAK}"/>
    <rect y="54" width="1200" height="12" fill="${BIRCH}"/>
    <path d="M0 66 H1200" stroke="${W}" stroke-opacity="0.3" stroke-width="3"/>`;
}

function room(id, inner) {
  const hidden = id === 'day' ? '' : ' hidden';
  return `<g data-stable="${id}"${hidden}>${inner}</g>`;
}

/*
 * Every stable keeps its signature pieces inside x 290..910 of the 1200-wide
 * picture. The stage is never wider than it is tall, so the sides get cut
 * but the full height always shows.
 */
export function stablesSvg() {
  return `<svg class="stable-bg-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <pattern id="us-plank" width="92" height="800" patternUnits="userSpaceOnUse">
        <rect width="92" height="800" fill="${BIRCH}"/>
        <path d="M8 0 V800 M40 0 V800 M70 0 V800" stroke="${OAK}" stroke-opacity="0.35" stroke-width="1.4"/>
        <rect x="86" width="6" height="800" fill="${OAK}" opacity="0.45"/>
      </pattern>
    </defs>
    ${room('day', `
      <rect width="1200" height="800" fill="url(#us-plank)"/>
      ${beam()}
      <rect x="300" y="150" width="220" height="180" rx="18" fill="${SKY}" stroke="${W}" stroke-width="8"/>
      <path d="M300 240 H520 M410 150 V330" stroke="${W}" stroke-opacity="0.35" stroke-width="6"/>
      <circle cx="860" cy="150" r="54" fill="${OCHRE}" stroke="${W}" stroke-width="6"/>
      <circle cx="844" cy="136" r="14" fill="#fff" opacity="0.4"/>
      <ellipse cx="360" cy="640" rx="90" ry="28" fill="${OCHRE}" opacity="0.85"/>
      <ellipse cx="330" cy="628" rx="36" ry="16" fill="${BIRCH}"/>
      <rect x="820" y="560" width="90" height="70" rx="12" fill="${OAK}" stroke="${W}" stroke-width="4"/>
      <ellipse cx="865" cy="560" rx="54" ry="16" fill="${SAGE}" stroke="${W}" stroke-width="4"/>
      ${plankFloor()}
    `)}
    ${room('moon', `
      <rect width="1200" height="800" fill="${W}"/>
      <rect width="1200" height="800" fill="${OAK}" opacity="0.35"/>
      ${beam()}
      <circle cx="820" cy="180" r="70" fill="${OCHRE}"/>
      <circle cx="848" cy="158" r="58" fill="${W}"/>
      <ellipse cx="790" cy="210" rx="10" ry="6" fill="${PAPER}" opacity="0.3"/>
      <g transform="translate(340,120)">
        <rect x="28" y="0" width="8" height="40" fill="${OAK}"/>
        <rect x="8" y="40" width="48" height="62" rx="10" fill="${OCHRE}" stroke="${W}" stroke-width="4"/>
        <rect x="18" y="52" width="28" height="28" rx="6" fill="${PAPER}" opacity="0.55"/>
      </g>
      <ellipse cx="380" cy="640" rx="80" ry="22" fill="${BIRCH}" opacity="0.35"/>
      ${plankFloor()}
    `)}
    ${room('garden', `
      <rect width="1200" height="800" fill="${PAPER}"/>
      <rect width="1200" height="360" fill="${SKY}" opacity="0.35"/>
      <circle cx="300" cy="140" r="48" fill="${OCHRE}" stroke="${W}" stroke-width="5"/>
      <ellipse cx="300" cy="620" rx="280" ry="80" fill="${SAGE}"/>
      <ellipse cx="900" cy="600" rx="300" ry="100" fill="${SAGE}" opacity="0.85"/>
      <rect x="300" y="300" width="28" height="400" rx="10" fill="${OAK}"/>
      <rect x="872" y="300" width="28" height="400" rx="10" fill="${OAK}"/>
      <rect x="300" y="380" width="600" height="18" rx="8" fill="${BIRCH}" stroke="${W}" stroke-width="3"/>
      <rect x="300" y="470" width="600" height="18" rx="8" fill="${BIRCH}" stroke="${W}" stroke-width="3"/>
      ${flower(360, 700, CLAY, OCHRE, 1.5)}
      ${flower(860, 690, OCHRE, PAPER, 1.4)}
      ${plankFloor()}
    `)}
    ${room('parlor', `
      <rect width="1200" height="800" fill="${PAPER}"/>
      <rect y="600" width="1200" height="200" fill="${OAK}"/>
      <rect y="588" width="1200" height="20" fill="${BIRCH}" stroke="${W}" stroke-opacity="0.3" stroke-width="3"/>
      <rect x="280" y="160" width="200" height="160" rx="16" fill="${SKY}" stroke="${W}" stroke-width="8"/>
      <path d="M280 240 H480 M380 160 V320" stroke="${PAPER}" stroke-width="8" opacity="0.7"/>
      <rect x="760" y="250" width="22" height="120" rx="6" fill="${OAK}"/>
      <ellipse cx="771" cy="248" rx="40" ry="16" fill="${SAGE}" stroke="${W}" stroke-width="3"/>
      ${flower(771, 230, CLAY, OCHRE, 1)}
      <ellipse cx="560" cy="700" rx="200" ry="36" fill="${BIRCH}"/>
      <rect x="470" y="640" width="180" height="28" rx="8" fill="${CLAY}" stroke="${W}" stroke-width="3"/>
      ${plankFloor()}
    `)}
    ${room('cloud', `
      <rect width="1200" height="800" fill="${PAPER}"/>
      <rect width="1200" height="800" fill="${SKY}" opacity="0.22"/>
      <ellipse cx="340" cy="160" rx="90" ry="36" fill="${PAPER}" stroke="${W}" stroke-opacity="0.25" stroke-width="4"/>
      <ellipse cx="300" cy="150" rx="40" ry="28" fill="${BIRCH}" stroke="${W}" stroke-opacity="0.2" stroke-width="3"/>
      <ellipse cx="390" cy="146" rx="46" ry="30" fill="${BIRCH}" stroke="${W}" stroke-opacity="0.2" stroke-width="3"/>
      <g transform="translate(760,150)">
        <rect x="40" y="120" width="70" height="180" rx="6" fill="${BIRCH}" stroke="${W}" stroke-width="5"/>
        <polygon points="20,130 75,40 130,130" fill="${OAK}" stroke="${W}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="62" y="180" width="26" height="40" rx="4" fill="${SKY}"/>
        <circle cx="75" cy="150" r="10" fill="${OCHRE}" stroke="${W}" stroke-width="3"/>
      </g>
      <ellipse cx="500" cy="700" rx="220" ry="40" fill="${PAPER}" stroke="${W}" stroke-opacity="0.2" stroke-width="4"/>
      <ellipse cx="860" cy="720" rx="180" ry="36" fill="${BIRCH}"/>
      ${plankFloor()}
    `)}
    ${room('snow', `
      <rect width="1200" height="800" fill="${BIRCH}"/>
      <rect width="1200" height="800" fill="${SKY}" opacity="0.18"/>
      ${beam()}
      <rect x="300" y="170" width="170" height="190" rx="12" fill="${SKY}" stroke="${W}" stroke-width="8"/>
      <path d="M300 265 H470 M385 170 V360" stroke="${PAPER}" stroke-width="8"/>
      <g transform="translate(860,430)">
        <circle cx="0" cy="120" r="48" fill="${PAPER}" stroke="${W}" stroke-width="4"/>
        <circle cx="0" cy="50" r="34" fill="${PAPER}" stroke="${W}" stroke-width="4"/>
        <ellipse cx="-12" cy="46" rx="4" ry="5" fill="${W}"/>
        <ellipse cx="12" cy="46" rx="4" ry="5" fill="${W}"/>
        <path d="M-4 58 h14 l-4 10z" fill="${OCHRE}"/>
        <path d="M-36 70 h72" stroke="${CLAY}" stroke-width="10" stroke-linecap="round"/>
      </g>
      <path d="M0 640 Q300 600 600 630 T1200 620 V800 H0Z" fill="${PAPER}"/>
      ${plankFloor()}
    `)}
    ${room('beach', `
      <rect width="1200" height="800" fill="${PAPER}"/>
      <circle cx="340" cy="180" r="56" fill="${OCHRE}" stroke="${W}" stroke-width="5"/>
      <circle cx="322" cy="164" r="14" fill="#fff" opacity="0.4"/>
      <rect y="360" width="1200" height="220" fill="${SKY}"/>
      <path d="M0 400 Q80 388 160 400 T320 400 T480 400 T640 400 T800 400 T960 400 T1120 400 T1280 400" fill="none" stroke="${PAPER}" stroke-width="6" opacity="0.8"/>
      <path d="M200 620 A400 280 0 0 1 1000 620 Z" fill="${CLAY}" opacity="0.85"/>
      <path d="M280 620 A320 220 0 0 1 920 620 Z" fill="${BIRCH}"/>
      <path d="M0 640 Q300 610 600 640 T1200 630 V800 H0Z" fill="${OCHRE}" opacity="0.55"/>
      <path d="M360 700c20-30 40-30 40 0-16 8-24 8-40 0z" fill="${CLAY}" stroke="${W}" stroke-width="3"/>
      ${plankFloor()}
    `)}
  </svg>`;
}
