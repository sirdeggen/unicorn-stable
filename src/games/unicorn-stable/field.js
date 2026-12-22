import Matter from 'matter-js';
import { createWorld } from '../../kit/physics.js';
import { clampFrame, loop } from '../../kit/motion.js';

/**
 * Pixels of gravity per frame, tuned to matter.js with the kit's gravity
 * (0.9 × scale 0.001) and a little air. Used only to aim a toss.
 */
export const TOSS_ACCEL = 0.27;
export const TOSS_FRAMES = 34;

/** Velocity in pixels per frame so a body arrives near `to` under kit gravity. */
export function launchVelocity(from, to, frames = TOSS_FRAMES) {
  const n = Math.max(8, frames);
  return {
    x: (to.x - from.x) / n,
    y: (to.y - from.y - 0.5 * TOSS_ACCEL * n * n) / n,
  };
}

function spring(state, target, dtMs, stiff, damp) {
  const dt = clampFrame(dtMs) / 1000;
  if (dt === 0) return;
  const accel = (target - state.x) * stiff - state.v * damp;
  state.v += accel * dt;
  state.x += state.v * dt;
}

function resting() {
  return { x: 0, v: 0 };
}

/**
 * One screen-sized world for pieces that fly and settle, plus a spring rig
 * for the pony. `reduced` skips the loop: nothing tosses, visitors land at once.
 */
export function createPlayfield({ screen, stage, svg, pony, reduced }) {
  const y = resting();
  const rot = resting();
  const sy = { x: 1, v: 0 };
  const horn = resting();
  const mane = resting();
  const tail = resting();
  const wing = { x: 1, v: 0 };
  const pieces = [];
  let world = null;
  let floorY = 400;
  let width = 800;
  let height = 600;
  let stopLoop = () => {};

  function pointOf(el) {
    const host = screen.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return {
      x: box.left + box.width / 2 - host.left,
      y: box.top + box.height / 2 - host.top,
    };
  }

  function layout() {
    const host = screen.getBoundingClientRect();
    const stageBox = stage.getBoundingClientRect();
    const nextW = Math.max(320, host.width || 320);
    const nextH = Math.max(320, host.height || 320);
    const nextFloor = Math.min(nextH - 24, Math.max(80, stageBox.bottom - host.top - 8));
    if (world && Math.abs(nextW - width) < 2 && Math.abs(nextH - height) < 2 && Math.abs(nextFloor - floorY) < 2) return;
    width = nextW;
    height = nextH;
    floorY = nextFloor;
    if (world) world.destroy();
    world = createWorld({ width, height, gravity: 0.9, floor: true });
    world.addWall(-40, height / 2, 60, height * 3);
    world.addWall(width + 40, height / 2, 60, height * 3);
    for (const piece of pieces) {
      piece.el.remove();
      const done = piece.onRest;
      piece.onRest = null;
      done?.();
    }
    pieces.length = 0;
  }

  function spawn(html, x, yPos, r, kind) {
    while (pieces.length > 4) {
      const old = pieces.shift();
      world.remove(old.body);
      old.el.remove();
    }
    const el = document.createElement('div');
    el.className = `stable-piece stable-piece-${kind}`;
    el.style.width = `${r * 2}px`;
    el.style.height = kind === 'friend' ? `${r * 2.6}px` : `${r * 2}px`;
    el.innerHTML = html;
    screen.appendChild(el);
    const body = kind === 'friend'
      ? world.addBlock(x, yPos, r * 1.35, r * 2.3, {
        restitution: 0.16,
        friction: 0.86,
        frictionAir: 0.012,
        density: 0.004,
        inertia: Infinity,
      })
      : world.addBall(x, yPos, r, {
        restitution: 0.32,
        friction: 0.22,
        frictionAir: 0.006,
        density: 0.002,
      });
    const piece = {
      el, body, r, kind, born: performance.now(), bounces: 0, onRest: null, restAt: 0, floor: null,
    };
    pieces.push(piece);
    return piece;
  }

  function toss(fromEl, html) {
    if (reduced() || !fromEl || !world) return;
    const from = pointOf(fromEl);
    const aim = {
      x: Math.min(width - 50, Math.max(50, width * 0.34)),
      y: floorY - 30,
    };
    const piece = spawn(html || '', from.x, from.y, 26, 'token');
    piece.floor = floorY;
    Matter.Body.setVelocity(piece.body, launchVelocity(from, aim, 36));
  }

  /**
   * A visitor hops from their button and settles on the stable floor.
   * `aim` is a screen point. `onRest` runs once, when the stable picture takes over.
   */
  function carry(fromEl, html, aim, onRest) {
    if (reduced() || !fromEl || !world) {
      onRest?.();
      return;
    }
    const from = pointOf(fromEl);
    const piece = spawn(html, from.x, from.y, 34, 'friend');
    const target = aim || { x: from.x < width * 0.5 ? 90 : width - 90, y: floorY - 48 };
    piece.floor = target.y + piece.r * 1.15;
    Matter.Body.setVelocity(piece.body, launchVelocity(from, target, 40));
    piece.onRest = onRest;
  }

  function settle(piece) {
    const body = piece.body;
    const half = piece.kind === 'friend' ? piece.r * 1.15 : piece.r;
    const floor = (piece.floor ?? floorY) - half;
    if (!(body.velocity.y > 0) || body.position.y < floor) return;
    Matter.Body.setPosition(body, { x: body.position.x, y: floor });
    const bounce = piece.bounces < 2 ? body.velocity.y * -0.3 : 0;
    Matter.Body.setVelocity(body, { x: body.velocity.x * 0.72, y: bounce });
    piece.bounces += 1;
    if (!piece.restAt && (piece.bounces >= 2 || Math.abs(bounce) < 0.35)) {
      piece.restAt = performance.now() + (piece.kind === 'friend' ? 260 : 180);
    }
  }

  function frame(dt, time) {
    if (!world) return;
    world.step(dt);
    const breath = Math.sin(time / 980) * 3.2;
    spring(y, 0, dt, 58, 8.5);
    spring(rot, 0, dt, 64, 9);
    spring(sy, 1, dt, 78, 11);
    spring(horn, 0, dt, 86, 7.5);
    spring(mane, 0, dt, 38, 6.5);
    spring(tail, 0, dt, 34, 6);
    spring(wing, 1, dt, 68, 8.5);
    // One transformed element, so the big picture stays a single layer.
    if (pony) {
      const wish = Number.parseFloat(stage.style.getPropertyValue('--wish-scale')) || 1;
      pony.style.transform = `translateY(${(y.x + breath).toFixed(2)}px) rotate(${rot.x.toFixed(2)}deg) scale(${wish.toFixed(3)}, ${(wish * sy.x).toFixed(3)})`;
    }
    paintPart('--toy-horn', horn.x, 'deg');
    paintPart('--toy-mane', mane.x, 'deg');
    paintPart('--toy-tail', tail.x, 'deg');
    paintPart('--toy-wing', wing.x, '');

    const now = performance.now();
    for (let i = pieces.length - 1; i >= 0; i -= 1) {
      const piece = pieces[i];
      settle(piece);
      const place = world.place(piece.body);
      piece.el.style.transform = `translate(${place.x}px, ${place.y}px) translate(-50%, -50%) rotate(${place.angle}rad)`;
      const expired = now - piece.born > 2400;
      if ((piece.restAt && now > piece.restAt) || expired) {
        const done = piece.onRest;
        piece.onRest = null;
        world.remove(piece.body);
        piece.el.remove();
        pieces.splice(i, 1);
        done?.();
      }
    }
  }

  const painted = new Map();

  function paintPart(name, value, unit) {
    const shown = value.toFixed(2);
    if (painted.get(name) === shown) return;
    painted.set(name, shown);
    svg.style.setProperty(name, unit ? `${shown}${unit}` : shown);
  }

  function react(name) {
    if (reduced()) return;
    if (name === 'hop') {
      y.v = -210;
      rot.v = -24;
    } else if (name === 'stomp') {
      sy.x = 0.9;
      y.v = 36;
    } else if (name === 'horn') horn.v = 210;
    else if (name === 'sneeze') rot.v = 48;
    else if (name === 'giggle') rot.v = 90;
    else if (name === 'swish') mane.v = 150;
    else if (name === 'wag') tail.v = -170;
    else if (name === 'flap') wing.v = 1.8;
  }

  layout();
  if (!reduced()) stopLoop = loop(frame);

  return {
    refresh: layout,
    toss,
    carry,
    react,
    destroy() {
      stopLoop();
      stopLoop = () => {};
      for (const piece of pieces) {
        piece.onRest = null;
        piece.el.remove();
      }
      pieces.length = 0;
      world?.destroy();
      world = null;
    },
  };
}
