import { portrait } from '../../kit/wood.js';
import { RESIDENT_SPOTS, miniUnicornSvg } from './art.js';
import { hostName, hostOf } from './hosts.js';
import { KEY_ICONS, UI_ICONS } from './icons.js';
import { BONUS_ORDER, findOption, optionFaceFor, pickerFor } from './looks.js';
import { WISH_PAGES, wishAsks } from './wishes.js';

/** The picture for an option: a swatch, a swatch with a tiny scene, or an icon. */
export function faceHtml(cat, id) {
  const face = optionFaceFor(cat, id);
  if (!face) return '';
  if (cat === 'coat') return `<span class="stable-preview coat" style="--preview:${face.swatch}"></span>`;
  if (cat === 'maneColor') return `<span class="stable-preview mane" style="--preview:${face.swatch}"></span>`;
  if (face.swatch) {
    return `<span class="stable-swatch" style="--swatch:${face.swatch}"></span><span class="stable-mini">${face.mini}</span>`;
  }
  return face.icon;
}

export function keyHtml(picker) {
  const inner = picker.preview ? `<span class="stable-preview ${picker.preview}"></span>` : picker.icon;
  return `<button class="stable-key" type="button" data-cat="${picker.id}" aria-label="${picker.label}" aria-pressed="false">${inner}<span class="stable-key-gift" aria-hidden="true">${UI_ICONS.gift}</span></button>`;
}

export function optionHtml(cat, opt, { wrapped = false } = {}) {
  const multi = pickerFor(cat).multi;
  const inner = wrapped ? UI_ICONS.gift : faceHtml(cat, opt.id);
  const label = wrapped ? 'Present' : opt.label;
  return `<button class="stable-opt${multi ? ' stable-toggle' : ''}${wrapped ? ' is-present' : ''}" type="button" data-id="${opt.id}" aria-label="${label}" aria-pressed="false">${inner}</button>`;
}

export function chipsHtml(wish) {
  const chips = wishAsks(wish).map(([cat, id], index) => `
    <button class="stable-chip" type="button" data-ask="${index}" aria-label="${findOption(cat, id)?.label || 'Wish'}">
      ${faceHtml(cat, id)}
      <span class="stable-chip-star" aria-hidden="true">${UI_ICONS.star}</span>
    </button>`).join('');
  return `<div class="stable-chips">${chips}</div>`;
}

export function pictureHtml(look, { close = false } = {}) {
  const stable = findOption('stable', look.stable);
  return `<span class="stable-pic" style="--swatch:${stable ? stable.swatch : '#fff'}">${miniUnicornSvg(look, { close })}</span>`;
}

/**
 * One little marker per part of the picture, lit gold once she matches it.
 * Colors and extras show what to wear; the other parts show their dock key.
 */
function pipHtml([cat, id], index) {
  const inner = cat === 'coat' || cat === 'maneColor' || cat === 'extras' ? faceHtml(cat, id) : KEY_ICONS[cat];
  return `<i class="stable-pip" data-ask="${index}">${inner}</i>`;
}

export function twinHtml(wish) {
  return `
    <button class="stable-chip is-picture" type="button" data-ask="picture" aria-label="Copy my picture">
      ${pictureHtml(wish.look, { close: true })}
    </button>
    <div class="stable-pips" aria-hidden="true">${wishAsks(wish).map(pipHtml).join('')}</div>`;
}

export function cardHtml(wish) {
  return wish.look ? twinHtml(wish) : chipsHtml(wish);
}

function tierMark(page) {
  if (page.id === 'twin') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="8" width="44" height="50" rx="6" fill="#fff" stroke="var(--ribbon)" stroke-width="5"/><rect x="17" y="15" width="30" height="28" rx="3" fill="var(--ribbon)" opacity="0.5"/></svg>`;
  }
  const count = page.wishes[0].asks.length;
  return Array.from({ length: count }, () => '<i></i>').join('');
}

export function bookHtml({ doneIds, currentId = null, nextId = null, unlocked = [] }) {
  const done = new Set(doneIds);
  const pages = WISH_PAGES.map((page) => {
    const wishes = page.wishes.map((wish, index) => {
      const [cat, id] = wishAsks(wish)[0];
      const badge = wish.look ? pictureHtml(wish.look) : faceHtml(cat, id);
      const classes = [
        'stable-book-wish',
        done.has(wish.id) ? 'is-done' : '',
        wish.id === nextId ? 'is-next' : '',
        wish.id === currentId ? 'is-current' : '',
      ].filter(Boolean).join(' ');
      return `<button class="${classes}" type="button" data-wish="${wish.id}" aria-label="${hostName(wish.friend)}">
        <span class="stable-book-friend">${portrait(hostOf(wish.friend), { id: `book-${wish.id}` })}</span>
        <span class="stable-book-badge${wish.look ? ' is-picture' : ''}">${badge}</span>
        <span class="stable-book-star" aria-hidden="true">${UI_ICONS.star}</span>
      </button>`;
    }).join('');
    return `<div class="stable-ribbon" style="--ribbon:${page.ribbon}">
      <span class="stable-ribbon-tag" aria-hidden="true">${tierMark(page)}</span>
      <div class="stable-ribbon-wishes">${wishes}</div>
    </div>`;
  }).join('');
  const open = new Set(unlocked);
  const presents = BONUS_ORDER.map((key) => {
    const [cat, id] = key.split(':');
    const isOpen = open.has(key);
    return `<span class="stable-present${isOpen ? ' is-open' : ''}" data-present="${key}">${isOpen ? faceHtml(cat, id) : UI_ICONS.gift}</span>`;
  }).join('');
  return `<div class="stable-book-pages">${pages}</div>
    <div class="stable-presents" aria-hidden="true">${presents}</div>`;
}

export function albumHtml(album) {
  if (!album.length) {
    return `<div class="stable-album-empty">
      <span class="stable-album-camera">${UI_ICONS.camera}</span>
      <button class="stable-tada stable-album-first" type="button" aria-label="Ta-da">${UI_ICONS.tada}</button>
    </div>`;
  }
  const photos = album.map((look, index) => {
    const tilt = [-3, 2, -1.5, 3, -2, 1][index % 6];
    return `<button class="stable-photo" type="button" data-photo="${index}" aria-label="Photo ${index + 1}" style="--tilt:${tilt}deg">${pictureHtml(look)}</button>`;
  }).join('');
  return `<div class="stable-album-grid">${photos}</div>`;
}

/** A friend who moved in, standing on the stable floor (pony units). */
/** A peg doll with a real width, so she stands in the picture instead of filling it. */
function fittedDoll(who, id) {
  const width = 118;
  const height = Math.round((width * 210) / 160);
  return portrait(who, { id }).replace(
    '<svg ',
    `<svg x="${-width / 2}" y="${-height + 6}" width="${width}" height="${height}" `,
  );
}

export function residentHtml(friend, index) {
  const [x, y] = RESIDENT_SPOTS[index % RESIDENT_SPOTS.length];
  return `<g class="uni-friend" data-friend="${friend}" transform="translate(${x} ${y})">
    <circle class="uni-friend-hit" cx="0" cy="-46" r="58" fill="transparent"/>
    <ellipse cx="0" cy="4" rx="28" ry="7" fill="#5E4632" opacity="0.16"/>
    <g class="uni-friend-body">${fittedDoll(hostOf(friend), `stay-${friend}`)}</g>
  </g>`;
}
