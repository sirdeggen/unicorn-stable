import test from 'node:test';
import assert from 'node:assert/strict';
import { createPick } from '../src/games/unicorn-stable/input/pick.js';

function rig() {
  const log = []; const T = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 300, y: 100 }];
  const m = createPick({ radius: () => 56, targets: () => T, onLift: (id) => log.push(['lift', id]), onMove: (id, dx, dy, n) => log.push(['move', id, n]), onDrop: (id, t) => log.push(['drop', id, t]), onReturn: (id) => log.push(['return', id]), onSelect: (id, ts) => log.push(['select', id, ts.length]) });
  return { m, log };
}

test('pick: a drag released within the snap radius drops on the nearest target', () => {
  const { m, log } = rig();
  m.down({ piece: 'p' }, 500, 500, 0); m.move(300, 300, 0); m.move(110, 120, 0); m.up(110, 120, 50);
  assert.deepEqual(log.filter((l) => l[0] !== 'move'), [['lift', 'p'], ['drop', 'p', 'a']]);
  assert.equal(log.find((l) => l[0] === 'move' && l[2] === 'a') !== undefined, true);
});

test('pick: a release far from every target sends the piece home', () => {
  const { m, log } = rig();
  m.down({ piece: 'p' }, 500, 500, 0); m.move(520, 400, 0); m.up(520, 400, 40);
  assert.deepEqual(log.filter((l) => l[0] !== 'move'), [['lift', 'p'], ['return', 'p']]);
});

test('pick: tap then tap places; a tap on the same piece or empty space drops the selection', () => {
  const { m, log } = rig();
  m.down({ piece: 'p' }, 10, 10, 0); m.up(11, 10, 30);
  assert.equal(m.selected, 'p'); assert.deepEqual(log[0], ['select', 'p', 2]);
  m.down({ target: 'b' }, 300, 100, 100); m.up(300, 100, 130);
  assert.deepEqual(log.slice(1), [['select', null, 0], ['drop', 'p', 'b']]);
  m.down({ piece: 'q' }, 0, 0, 200); m.up(0, 0, 220); m.down({ piece: 'q' }, 0, 0, 300); m.up(0, 0, 320);
  assert.equal(m.selected, null);
  m.down({ piece: 'q' }, 0, 0, 400); m.up(0, 0, 420); m.down({}, 50, 50, 500); m.up(50, 50, 520);
  assert.equal(m.selected, null);
});

test('pick: a second finger is ignored while one is live, and pointercancel returns the piece', () => {
  const { m, log } = rig();
  assert.equal(m.down({ piece: 'p' }, 0, 0, 0, 1), true); assert.equal(m.down({ piece: 'q' }, 5, 5, 0, 2), false);
  m.move(60, 0, 1); m.move(60, 0, 2); m.cancel(2); assert.equal(m.dragging, 'p');
  m.cancel(1); assert.deepEqual(log.filter((l) => l[0] === 'return'), [['return', 'p']]);
});
