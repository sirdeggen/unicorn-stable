import { bindPress } from '../../press.js';
import { sizeForFingers } from '../../kit/touch.js';
import { portrait } from '../../kit/wood.js';
import { createVoice } from '../../sound.js';
import { RESIDENT_SPOTS, stablesSvg, unicornSvg } from './art.js';
import { createPlayfield } from './field.js';
import { DONE_LINE, hostName, hostOf, wishLine } from './hosts.js';
import { UI_ICONS } from './icons.js';
import {
  PICKERS,
  bonusKey,
  copyLook,
  findOption,
  lookPaint,
  pickerFor,
  randomLook,
  tidyExtras,
} from './looks.js';
import {
  albumHtml,
  bookHtml,
  cardHtml,
  faceHtml,
  keyHtml,
  optionHtml,
  pictureHtml,
  residentHtml,
} from './panels.js';
import { partAt } from './parts.js';
import { createTones } from './tones.js';
import { STORAGE_KEY, addPhoto, encodeSave, isNewPhoto, sanitizeSave } from './save.js';
import {
  WISHES,
  bonusUnlocked,
  findWish,
  firstUnmet,
  newlyMet,
  nextWishId,
  replayWishId,
  residents,
  wishAsks,
  wishProgress,
} from './wishes.js';
import './stable.css';

const GHOST_MS = 700;
// After the book or album opens or closes, a double tap's second finger lands
// on whatever just appeared under it. Fingers rest this long.
const OVERLAY_QUIET_MS = 600;
const VIEW = 800;

function loadSave() {
  try {
    return sanitizeSave(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
  } catch {
    return sanitizeSave(null);
  }
}

export function mount(root, { audio, onHome }) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motionQuery.matches;
  const saved = loadSave();
  let look = saved.look;
  let album = saved.album;
  let done = [...saved.wishes];
  const seen = new Set(saved.seen);
  let category = 'coat';
  let wish = null;
  let lastWishId = null;
  let phase = 'off';
  let alive = true;
  let lastFanfare = -Infinity;
  let lastShow = 0;
  let stageLast = 0;
  const partLast = new Map();
  let saveTimer = 0;
  let wishToken = 0;
  const timers = new Set();
  const pulses = new WeakMap();

  root.innerHTML = `
    <section class="screen stable-screen" data-game="unicorn-stable" aria-label="Unicorn stable">
      <div class="stable-stage">
        <div class="stable-bg">${stablesSvg()}</div>
        <div class="stable-glow"></div>
        <div class="stable-character">${unicornSvg()}</div>
        <div class="stable-flash" aria-hidden="true"></div>
        <div class="stable-wish" hidden>
          <div class="stable-bubble"></div>
          <button class="stable-visitor" type="button" aria-label="Friend"></button>
        </div>
        <button class="stable-book-btn" type="button" aria-label="Wish book">
          ${UI_ICONS.book}
          <span class="stable-count stable-book-count">0</span>
        </button>
      </div>
      <div class="stable-dock">
        <div class="stable-keys">${PICKERS.map(keyHtml).join('')}</div>
        <div class="stable-opts"></div>
        <div class="stable-actions">
          <button class="stable-tada" type="button" aria-label="Ta-da">
            ${UI_ICONS.tada}
            <span>Ta-da!</span>
          </button>
          <button class="stable-surprise" type="button" aria-label="Surprise me">
            ${UI_ICONS.surprise}
            <span>Surprise me</span>
          </button>
          <button class="stable-act stable-wish-btn" type="button" aria-label="Wish" aria-pressed="false">${UI_ICONS.wish}</button>
          <button class="stable-act stable-album-btn" type="button" aria-label="Photo album">
            ${UI_ICONS.album}
            <span class="stable-count stable-album-count">0</span>
          </button>
        </div>
      </div>
      <button class="home-btn" type="button" aria-label="Home">${UI_ICONS.home}</button>
      <div class="stable-overlay stable-book" hidden>
        <button class="stable-close" type="button" aria-label="Close">${UI_ICONS.close}</button>
        <div class="stable-sheet"></div>
      </div>
      <div class="stable-overlay stable-album" hidden>
        <button class="stable-close" type="button" aria-label="Close">${UI_ICONS.close}</button>
        <div class="stable-sheet"></div>
      </div>
    </section>
  `;

  const screen = root.querySelector('.stable-screen');
  const stage = screen.querySelector('.stable-stage');
  const character = screen.querySelector('.stable-character');
  const svg = screen.querySelector('.stable-uni');
  const residentsLayer = svg.querySelector('.uni-residents');
  const bg = screen.querySelector('.stable-bg-svg');
  const keys = screen.querySelector('.stable-keys');
  const opts = screen.querySelector('.stable-opts');
  const flash = screen.querySelector('.stable-flash');
  const wishEl = screen.querySelector('.stable-wish');
  const bubble = screen.querySelector('.stable-bubble');
  const visitor = screen.querySelector('.stable-visitor');
  const bookBtn = screen.querySelector('.stable-book-btn');
  const wishBtn = screen.querySelector('.stable-wish-btn');
  const albumBtn = screen.querySelector('.stable-album-btn');
  const book = screen.querySelector('.stable-book');
  const albumView = screen.querySelector('.stable-album');
  const voice = createVoice({ audio, game: 'unicorn-stable' });
  const tones = createTones(audio);
  const field = createPlayfield({ screen, stage, svg, pony: character, reduced });
  voice.prepare([DONE_LINE, 'A friend is here.'], { who: 'audrey' });

  function fingers(scope) {
    scope.querySelectorAll('button').forEach((button) => sizeForFingers(button));
  }

  // Every button acts on pointerdown. The same tap still sends a click a
  // moment later, to whatever is under the finger by then: Home under a
  // closed overlay, a dock key under a book friend, a hint chip that just
  // arrived, or an option under the hub tile that opened us. Only a click on
  // a button this tap pressed goes through.
  const pressed = new Map();
  let lastPointer = performance.now();
  let quietUntil = 0;
  const notePointer = () => {
    lastPointer = performance.now();
  };
  screen.addEventListener('pointerdown', (event) => {
    notePointer();
    if (lastPointer < quietUntil) {
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
      return;
    }
    for (const [button, at] of pressed) if (lastPointer - at > 1000) pressed.delete(button);
    const button = event.target.closest('button');
    if (button) pressed.set(button, lastPointer);
  }, true);
  screen.addEventListener('pointerup', notePointer, true);
  screen.addEventListener('pointercancel', notePointer, true);
  screen.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button && pressed.delete(button)) return;
    if (performance.now() - lastPointer > GHOST_MS) return;
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
  }, true);

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function restartClass(el, name) {
    el.classList.remove(name);
    void el.getBoundingClientRect();
    el.classList.add(name);
  }

  // Plays a class once. Playing it again restarts it, and the old timer
  // no longer cuts the new one short.
  function pulse(el, name, ms) {
    if (!el) return;
    const own = pulses.get(el) || new Map();
    pulses.set(el, own);
    const old = own.get(name);
    if (old) {
      clearTimeout(old);
      timers.delete(old);
    }
    restartClass(el, name);
    own.set(name, later(() => {
      own.delete(name);
      el.classList.remove(name);
    }, ms));
  }

  function press(el, fn, options) {
    bindPress(el, (event) => {
      audio.unlockFromGesture();
      fn(event);
    }, options);
  }

  // Saving. Ids only, so new outfits never scramble an old save.
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(encodeSave({ look, album, wishes: done, seen })));
    } catch {
      // Private mode can block storage. She still plays for this visit.
    }
  }

  function saveLookSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 300);
  }

  // Presents: one opens for every four wishes.
  const unlockedKeys = () => bonusUnlocked(done.length);
  const unseenPresents = () => unlockedKeys().filter((key) => !seen.has(key));
  const wearable = () => new Set(unlockedKeys().filter((key) => seen.has(key)));

  function showKeyed(scope, attr, value) {
    for (const node of scope.querySelectorAll(`[${attr}]`)) {
      node.toggleAttribute('hidden', node.getAttribute(attr) !== value);
    }
  }

  function applyLook() {
    const paint = lookPaint(look);
    for (const [key, value] of Object.entries(paint.vars)) svg.style.setProperty(key, value);
    if (paint.rainbow) svg.dataset.rainbow = '1';
    else delete svg.dataset.rainbow;
    showKeyed(svg, 'data-mane-style', look.maneStyle);
    showKeyed(svg, 'data-horn', look.horn);
    showKeyed(svg, 'data-wing', look.wings);
    showKeyed(svg, 'data-cutie', look.cutie);
    showKeyed(bg, 'data-stable', look.stable);
    for (const node of svg.querySelectorAll('[data-acc]')) {
      node.toggleAttribute('hidden', !look.extras.includes(node.dataset.acc));
    }
    const stable = findOption('stable', look.stable);
    if (stable) stage.style.setProperty('--glow', stable.glow);
  }

  function syncKeys() {
    const gifts = unseenPresents();
    for (const button of keys.querySelectorAll('[data-cat]')) {
      const cat = button.dataset.cat;
      const on = cat === category;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (cat === 'coat') button.style.setProperty('--preview', findOption('coat', look.coat).base);
      if (cat === 'maneColor') button.style.setProperty('--preview', findOption('maneColor', look.maneColor).preview);
      if (cat === 'extras') button.classList.toggle('is-worn', look.extras.length > 0);
      button.classList.toggle('has-gift', gifts.some((key) => key.startsWith(`${cat}:`)));
    }
  }

  function markOptions() {
    const picker = pickerFor(category);
    for (const button of opts.querySelectorAll('[data-id]')) {
      const id = button.dataset.id;
      const on = picker.multi ? look.extras.includes(id) : look[category] === id;
      button.classList.toggle(picker.multi ? 'is-worn' : 'is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function renderOptions() {
    const picker = pickerFor(category);
    const open = new Set(unlockedKeys());
    opts.innerHTML = picker.options
      .filter((opt) => !opt.bonus || open.has(bonusKey(category, opt.id)))
      .map((opt) => optionHtml(category, opt, { wrapped: opt.bonus && !seen.has(bonusKey(category, opt.id)) }))
      .join('');
    for (const button of opts.querySelectorAll('[data-id]')) {
      bindPress(button, () => choose(category, button.dataset.id, button));
    }
    fingers(opts);
    markOptions();
  }

  function openCategory(cat) {
    if (category === cat) return;
    category = cat;
    syncKeys();
    renderOptions();
  }

  function boop() {
    pulse(svg.querySelector('.uni-boop'), 'is-boop', 320);
  }

  // Her 800 x 800 drawing units on screen ('xMidYMax meet'). The box
  // includes the wish-mode scale in every browser, which getScreenCTM may not.
  function unicornMap() {
    const box = svg.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const scale = Math.min(box.width, box.height) / VIEW;
    return { scale, x0: box.left + (box.width - VIEW * scale) / 2, y0: box.bottom - VIEW * scale };
  }

  function fanfare() {
    const now = performance.now();
    if (now - lastFanfare < 900) return;
    lastFanfare = now;
    tones.yes();
  }

  function prance() {
    const now = performance.now();
    if (now - lastShow < 280) return;
    lastShow = now;
    field.react('hop');
    pulse(svg, 'is-prancing', 900);
  }

  function updateCounts() {
    screen.querySelector('.stable-album-count').textContent = String(album.length);
    screen.querySelector('.stable-album-count').hidden = album.length === 0;
    screen.querySelector('.stable-book-count').textContent = String(done.length);
    screen.querySelector('.stable-book-count').hidden = done.length === 0;
    wishBtn.classList.toggle('is-calling', done.length === 0 && phase === 'off');
  }

  function flyTo(fromEl, toEl, html, className) {
    if (reduced()) return;
    const from = fromEl.getBoundingClientRect();
    const to = toEl.getBoundingClientRect();
    const host = screen.getBoundingClientRect();
    const node = document.createElement('div');
    node.className = `stable-fly ${className}`;
    node.innerHTML = html;
    screen.appendChild(node);
    const size = node.getBoundingClientRect();
    const x0 = from.left + from.width / 2 - host.left - size.width / 2;
    const y0 = from.top + from.height / 2 - host.top - size.height / 2;
    const x1 = to.left + to.width / 2 - host.left - size.width / 2;
    const y1 = to.top + to.height / 2 - host.top - size.height / 2;
    node.style.left = `${x0}px`;
    node.style.top = `${y0}px`;
    const anim = node.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${(x1 - x0) * 0.5}px, ${(y1 - y0) * 0.5 - 60}px) scale(0.8) rotate(-8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x1 - x0}px, ${y1 - y0}px) scale(0.3) rotate(6deg)`, opacity: 0.2 },
    ], { duration: 800, easing: 'ease-in-out' });
    anim.onfinish = () => node.remove();
  }

  function snapPhoto() {
    if (!isNewPhoto(album, look)) return;
    album = addPhoto(album, look);
    persist();
    updateCounts();
    tones.tap();
    if (!reduced()) {
      restartClass(flash, 'is-flash');
      flyTo(character, albumBtn, pictureHtml(look), 'stable-fly-photo');
    }
    later(() => pulse(albumBtn, 'is-bump', 700), reduced() ? 0 : 760);
  }

  function taDa() {
    fanfare();
    prance();
    snapPhoto();
  }

  // The friend visitors and their picture wishes.
  function nextId() {
    return nextWishId(done, look) || replayWishId(Math.random, lastWishId, look);
  }

  function markChips(fresh = []) {
    if (!wish) return;
    const { met } = wishProgress(look, wish);
    for (const node of bubble.querySelectorAll('.stable-chip[data-ask], .stable-pip')) {
      const index = Number(node.dataset.ask);
      if (Number.isNaN(index)) continue;
      node.classList.toggle('is-met', met[index]);
      if (fresh.includes(index)) restartClass(node, 'is-pop');
    }
  }

  function fitStage() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const box = Math.min(width, height);
    const reserve = wishEl.hidden ? 0 : wishEl.offsetTop + wishEl.offsetHeight + 6;
    const scale = Math.max(0.6, Math.min(1, (height - reserve) / (0.92 * box)));
    stage.style.setProperty('--wish-scale', scale.toFixed(3));
  }

  function renderCard() {
    bubble.classList.remove('is-next');
    bubble.innerHTML = cardHtml(wish);
    for (const chip of bubble.querySelectorAll('.stable-chip')) {
      press(chip, () => {
        const index = chip.dataset.ask === 'picture' ? firstUnmet(look, wish) : Number(chip.dataset.ask);
        showMe(index);
      });
    }
    fingers(bubble);
    markChips();
  }

  function startWish(id) {
    const next = findWish(id);
    if (!next) return;
    wish = next;
    lastWishId = next.id;
    phase = 'asking';
    wishToken += 1;
    screen.classList.add('is-wishing');
    wishBtn.classList.add('is-on');
    wishBtn.setAttribute('aria-pressed', 'true');
    wishEl.hidden = false;
    wishEl.classList.remove('is-leaving', 'is-done');
    visitor.innerHTML = portrait(hostOf(wish.friend), { id: `visit-${wish.id}` });
    visitor.setAttribute('aria-label', hostName(wish.friend));
    visitor.hidden = false;
    renderCard();
    restartClass(wishEl, 'is-arriving');
    tones.wish();
    voice.cancel();
    voice.speak(wishLine(wish), { who: hostOf(wish.friend) });
    updateCounts();
    fitStage();
    // She may already match (a lucky friend!). Celebrate once the friend has arrived.
    const token = wishToken;
    later(() => {
      if (token === wishToken && wish && wishProgress(look, wish).done) completeWish();
    }, 900);
  }

  function leaveWish() {
    wish = null;
    phase = 'off';
    wishToken += 1;
    screen.classList.remove('is-wishing');
    wishBtn.classList.remove('is-on');
    wishBtn.setAttribute('aria-pressed', 'false');
    voice.cancel();
    tones.close();
    wishEl.classList.add('is-leaving');
    later(() => {
      if (phase === 'off') {
        wishEl.hidden = true;
        bubble.innerHTML = '';
        fitStage();
      }
    }, reduced() ? 0 : 320);
    updateCounts();
  }

  function showMe(index) {
    if (!wish || index < 0) return;
    const [cat, id] = wishAsks(wish)[index];
    openCategory(cat);
    const key = keys.querySelector(`[data-cat="${cat}"]`);
    const option = opts.querySelector(`[data-id="${id}"]`);
    tones.tap();
    pulse(key, 'is-hint', 1600);
    pulse(option, 'is-hint', 1600);
  }

  function moveIn(friend) {
    const spot = RESIDENT_SPOTS[residents(done).indexOf(friend)];
    const map = unicornMap();
    const html = portrait(hostOf(friend), { id: `fly-${friend}-${wishToken}` });
    if (!spot || !map || reduced()) {
      visitor.hidden = true;
      renderResidents(friend);
      return;
    }
    const host = screen.getBoundingClientRect();
    field.carry(visitor, html, {
      x: map.x0 + spot[0] * map.scale - host.left,
      y: map.y0 + spot[1] * map.scale - host.top,
    }, () => {
      if (alive) renderResidents(friend);
    });
    visitor.hidden = true;
  }

  function giftArrives(key) {
    const [cat] = key.split(':');
    const target = keys.querySelector(`[data-cat="${cat}"]`);
    tones.dress();
    flyTo(wishEl.hidden ? bookBtn : wishEl, target, UI_ICONS.gift, 'stable-fly-gift');
    later(() => {
      syncKeys();
      if (category === cat) renderOptions();
      pulse(target, 'is-hint', 1600);
    }, reduced() ? 0 : 780);
  }

  function completeWish() {
    if (!wish || phase !== 'asking') return;
    phase = 'done';
    const friend = wish.friend;
    const firstTime = !done.includes(wish.id);
    const before = unlockedKeys();
    if (firstTime) done = [...done, wish.id];
    const fresh = unlockedKeys().filter((key) => !before.includes(key));
    persist();
    updateCounts();
    markChips();
    fanfare();
    prance();
    voice.cancel();
    voice.speak(DONE_LINE, { who: 'audrey' });
    restartClass(wishEl, 'is-done');
    const token = wishToken;
    later(() => {
      if (token !== wishToken) {
        renderResidents();
        return;
      }
      bubble.classList.add('is-next');
      bubble.innerHTML = `<button class="stable-next" type="button" aria-label="Next friend">${UI_ICONS.next}</button>`;
      const next = bubble.querySelector('.stable-next');
      sizeForFingers(next);
      press(next, () => startWish(nextId()));
      moveIn(friend);
    }, reduced() ? 300 : 1100);
    for (const key of fresh) later(() => giftArrives(key), reduced() ? 400 : 1700);
  }

  function checkWish(before) {
    if (!wish || phase !== 'asking') return;
    const fresh = newlyMet(before, look, wish);
    markChips(fresh);
    if (fresh.length) tones.yes();
    if (wishProgress(look, wish).done) completeWish();
  }

  function renderResidents(newcomer = null) {
    const friends = residents(done).slice(0, RESIDENT_SPOTS.length);
    residentsLayer.innerHTML = friends.map(residentHtml).join('');
    if (newcomer) {
      const node = residentsLayer.querySelector(`[data-friend="${newcomer}"]`);
      if (node) restartClass(node, 'is-new');
    }
  }

  function lookChanged(before) {
    applyLook();
    syncKeys();
    markOptions();
    saveLookSoon();
    checkWish(before);
  }

  function choose(cat, id, button) {
    audio.unlockFromGesture();
    const item = findOption(cat, id);
    if (!item) return;
    const before = copyLook(look);
    const key = bonusKey(cat, id);
    if (item.bonus && !seen.has(key)) {
      // Unwrap the present in place, so this tap's click lands on the same button.
      seen.add(key);
      tones.dress();
      persist();
      if (cat === 'extras') look.extras = tidyExtras([...look.extras, id]);
      else look[cat] = id;
      if (button) {
        button.classList.remove('is-present');
        button.setAttribute('aria-label', item.label);
        button.innerHTML = faceHtml(cat, id);
        pulse(button, 'is-unwrapped', 700);
        field.toss(button, faceHtml(cat, id));
      }
      field.react('hop');
      boop();
      lookChanged(before);
      return;
    }
    if (cat === 'extras') {
      const on = look.extras.includes(id);
      look.extras = tidyExtras(on ? look.extras.filter((other) => other !== id) : [...look.extras, id]);
      if (on) tones.tap();
      else {
        tones.dress();
        if (button) field.toss(button, button.innerHTML);
        field.react('hop');
      }
      boop();
    } else if (look[cat] === id) {
      tones.tap();
    } else {
      look[cat] = id;
      tones.dress();
      if (button) field.toss(button, button.innerHTML);
      field.react('hop');
      boop();
    }
    lookChanged(before);
  }

  // Overlays: the Wish Book (every friend, every page open) and the album.
  function quiet() {
    quietUntil = performance.now() + OVERLAY_QUIET_MS;
  }

  function closeOverlay(view) {
    view.hidden = true;
    view.querySelector('.stable-sheet').innerHTML = '';
    quiet();
  }

  function openBook() {
    const sheet = book.querySelector('.stable-sheet');
    sheet.innerHTML = bookHtml({
      doneIds: done,
      currentId: wish ? wish.id : null,
      nextId: nextWishId(done, look),
      unlocked: unlockedKeys(),
    });
    for (const button of sheet.querySelectorAll('[data-wish]')) {
      press(button, () => {
        closeOverlay(book);
        startWish(button.dataset.wish);
      });
    }
    book.hidden = false;
    fingers(sheet);
    quiet();
    tones.open();
  }

  function wearPhoto(index) {
    const photo = album[index];
    if (!photo) return;
    const before = copyLook(look);
    look = copyLook(photo);
    closeOverlay(albumView);
    tones.dress();
    field.react('hop');
    boop();
    lookChanged(before);
  }

  function openAlbum() {
    const sheet = albumView.querySelector('.stable-sheet');
    sheet.innerHTML = albumHtml(album);
    for (const button of sheet.querySelectorAll('[data-photo]')) {
      press(button, () => wearPhoto(Number(button.dataset.photo)));
    }
    const first = sheet.querySelector('.stable-album-first');
    if (first) {
      press(first, () => {
        closeOverlay(albumView);
        taDa();
      });
    }
    albumView.hidden = false;
    fingers(sheet);
    quiet();
    tones.open();
  }

  for (const button of keys.querySelectorAll('[data-cat]')) {
    press(button, () => {
      tones.tap();
      openCategory(button.dataset.cat);
    });
  }

  press(screen.querySelector('.stable-tada'), () => taDa());
  press(screen.querySelector('.stable-surprise'), () => {
    const before = copyLook(look);
    look = randomLook(Math.random, { prev: look, unlocked: wearable() });
    tones.dress();
    field.toss(screen.querySelector('.stable-surprise'), UI_ICONS.surprise);
    field.react('hop');
    boop();
    lookChanged(before);
  }, { repeat: true });
  press(wishBtn, () => {
    if (phase === 'off') startWish(nextId());
    else leaveWish();
  });
  press(visitor, () => {
    field.react('giggle');
    tones.giggle();
    if (wish && phase === 'asking') showMe(firstUnmet(look, wish));
  });
  press(bookBtn, () => openBook());
  press(albumBtn, () => openAlbum());
  press(book.querySelector('.stable-close'), () => {
    tones.close();
    closeOverlay(book);
  });
  press(albumView.querySelector('.stable-close'), () => {
    tones.close();
    closeOverlay(albumView);
  });
  press(screen.querySelector('.home-btn'), () => {
    tones.close();
    voice.cancel();
    persist();
    onHome();
  });

  // Boop her! Each part has its own little reaction, and its own short
  // throttle, so two people can boop different parts at the same time.
  function react(name, ms) {
    pulse(svg, name, ms);
  }

  const REACTIONS = {
    horn() {
      react('is-horn', 700);
      field.react('horn');
      tones.horn();
    },
    nose() {
      react('is-sneeze', 650);
      field.react('sneeze');
      tones.cloth();
    },
    head() {
      react('is-giggle', 800);
      field.react('giggle');
      tones.giggle();
    },
    mane() {
      react('is-swish', 800);
      field.react('swish');
      tones.cloth();
    },
    tail() {
      react('is-wag', 700);
      field.react('wag');
      tones.cloth();
    },
    hoof() {
      react('is-stomp', 800);
      field.react('stomp');
      tones.hoof();
    },
    wing() {
      react('is-flap', 800);
      field.react('flap');
      tones.cloth();
    },
  };

  function partUnder(event) {
    const map = unicornMap();
    if (!map) return null;
    const x = (event.clientX - map.x0) / map.scale;
    const y = (event.clientY - map.y0) / map.scale;
    return partAt(x, y, { wings: look.wings });
  }

  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    if (event.cancelable) event.preventDefault();
    audio.unlockFromGesture();
    if (event.target.closest('.stable-wish')) {
      if (wish && phase === 'asking') showMe(firstUnmet(look, wish));
      return;
    }
    const friend = event.target.closest('.uni-friend');
    if (friend) {
      field.react('giggle');
      tones.tap();
      return;
    }
    const now = performance.now();
    const part = partUnder(event);
    if (part && REACTIONS[part]) {
      if (now - (partLast.get(part) || 0) < 300) return;
      partLast.set(part, now);
      REACTIONS[part]();
      return;
    }
    if (now - stageLast < 450) return;
    stageLast = now;
    taDa();
  }, { passive: false });

  const resize = new ResizeObserver(() => {
    fitStage();
    field.refresh();
  });
  resize.observe(stage);

  // iPadOS may put the page away without a Home tap. Keep her last change.
  const onHide = () => {
    if (saveTimer) persist();
  };
  const onVisibility = () => {
    if (document.hidden) onHide();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onHide);

  applyLook();
  syncKeys();
  renderOptions();
  renderResidents();
  updateCounts();
  fingers(screen);
  if (audio.isRunning()) tones.open();

  if (import.meta.env.DEV) {
    const params = new URLSearchParams(window.location.search);
    const count = Number(params.get('done'));
    if (count > 0) {
      done = WISHES.slice(0, Math.min(WISHES.length, count)).map((item) => item.id);
      for (const key of unlockedKeys()) if (params.has('seen')) seen.add(key);
      syncKeys();
      renderOptions();
      renderResidents();
      updateCounts();
    }
    if (findWish(params.get('wish'))) startWish(params.get('wish'));
    window.__stable = {
      get look() {
        return copyLook(look);
      },
      get done() {
        return [...done];
      },
      get phase() {
        return phase;
      },
      get wish() {
        return wish ? wish.id : null;
      },
      startWish,
      wear(partial) {
        const before = copyLook(look);
        look = { ...look, ...partial, extras: tidyExtras(partial.extras || look.extras) };
        lookChanged(before);
      },
      solve() {
        if (!wish) return;
        const before = copyLook(look);
        for (const [cat, id] of wishAsks(wish)) {
          if (cat === 'extras') look.extras = tidyExtras([...look.extras, id]);
          else look[cat] = id;
        }
        lookChanged(before);
      },
    };
  }

  return {
    destroy() {
      alive = false;
      field.destroy();
      voice.destroy();
      if (saveTimer) persist();
      for (const id of timers) clearTimeout(id);
      timers.clear();
      resize.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
      if (import.meta.env.DEV) delete window.__stable;
      if (screen.isConnected) screen.remove();
    },
  };
}
