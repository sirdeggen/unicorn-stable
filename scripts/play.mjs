// The acceptance script: plays the first day with real pointer input and proves Continue and New game (DESIGN.md 9.3).
// Positions come from window.__sparkleTest, so the same script works in portrait and landscape.
export async function play({ page, shot, reload, assert, tap, drag }) {
  const T = (expr, ...args) => page.evaluate(`(${expr})(...${JSON.stringify(args)})`);
  const state = () => T(() => window.__sparkleTest.state());
  const buttons = () => T(() => window.__sparkleTest.buttons());
  const until = async (fn, what, ms = 12000) => { const t0 = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error(`timed out: ${what}`); await page.waitForTimeout(120); } };
  const idle = () => until(async () => !(await state()).busy, 'the screen to settle');
  const press = async (name) => { await idle(); const b = await until(async () => (await buttons())[name], `button ${name}`); await tap(b.x, b.y); };
  // a button that something else sits on top of cannot be pressed: the centre of each main control must hit the control itself
  const MAIN = /^(next|home|help|undo|startover|voice|sound|continue|begin|newgame|grownups|sewing|quilt|option:.*|job:.*|rest-.*|confirm-.*|card:.*)$/;
  const covered = async (where) => {
    const bad = await T((src) => { const re = new RegExp(src); const out = []; for (const e of document.querySelectorAll('.stage [data-btn]')) { if (!re.test(e.dataset.btn) || e.closest('[hidden]')) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && t !== e && !e.contains(t) && !t.contains(e)) out.push(`${e.dataset.btn} under ${t.className || t.tagName}`); } return out; }, MAIN.source);
    assert(!bad.length, `${where}: covered ${bad.join('; ')}`);
  };
  const onScreen = (name) => until(async () => (await state()).screen === name, `screen ${name}`);

  await until(async () => (await state()).screen === 'title', 'the title');
  assert(!(await state()).hasSave, 'a fresh game has no save');
  await shot('title');
  await press('begin');
  // five story cards
  await onScreen('cards');
  for (let i = 0; i < 5; i++) { await idle(); if (i === 2) await shot('cards'); await covered('cards'); await press('next'); await page.waitForTimeout(450); }
  // the first choice: sit down and wait
  await onScreen('choice'); await idle(); await covered('choice'); await shot('choice'); await press('option:wait');
  await until(async () => (await buttons()).next, 'the result lines'); await press('next');
  await onScreen('jobs'); await idle(); await covered('jobs'); await shot('jobs');

  const solveBy = async (id, how) => {
    await press(`job:${id}`); await onScreen('puzzle'); await idle(); await covered(`puzzle ${id}`);
    for (let guard = 0; guard < 24; guard++) {
      const s = await state(); if (s.puzzle?.solved) break;
      await idle(); const n = await T(() => window.__sparkleTest.next());
      assert(n, `a next step for ${id}`);
      if (how === 'drag' || n.kind === 'drag') { if (how === 'tap' && n.to) { await tap(n.from.x, n.from.y); await page.waitForTimeout(120); await tap(n.to.x, n.to.y); } else await drag(n.from.x, n.from.y, n.to.x, n.to.y); } else await tap(n.from.x, n.from.y);
      await page.waitForTimeout(250);
    }
    await until(async () => (await state()).puzzle?.solved, `${id} solved`);
  };
  const afterSolved = async () => {
    await until(async () => (await buttons()).next, 'Next after a solved job'); await press('next');
    // the little page between jobs, then the board
    for (let g = 0; g < 4; g++) { await page.waitForTimeout(500); const s = await state(); if (s.screen === 'jobs') return; if (s.screen === 'cards' || s.screen === 'lines') { await idle(); await press('next'); } }
    await onScreen('jobs');
  };
  await solveBy('c1-hello', 'drag'); await shot('care'); await afterSolved();
  await idle(); await solveBy('c2-tells', 'tap'); await afterSolved();
  let solved = 2;
  // the third job: one step, then reload
  await idle(); await press('job:c3-two'); await onScreen('puzzle'); await idle(); await covered('puzzle c3-two');
  const first = await T(() => window.__sparkleTest.next()); await drag(first.from.x, first.from.y, first.to.x, first.to.y);
  await page.waitForTimeout(500); await idle();
  const before = await state(); assert(before.puzzle.progress.placed >= 1, 'one step was made');
  await reload(); await onScreen('title');
  const bts = await buttons(); assert(bts.continue, 'Continue is offered after a reload'); await tap(bts.continue.x, bts.continue.y);
  await onScreen('puzzle'); await idle(); await page.waitForTimeout(600);
  const after = await state();
  assert(after.puzzle.id === 'c3-two', 'the same puzzle comes back');
  assert(JSON.stringify(after.puzzle.progress) === JSON.stringify(before.puzzle.progress), 'with the same progress');
  await shot('continued');
  // New game asks once, with a picture
  await reload(); await onScreen('title');
  await press('newgame'); await onScreen('confirm'); await idle(); await shot('confirm'); // starting again needs a held press, so a stray tap cannot wipe a story
  { await idle(); const y = await until(async () => (await buttons())['confirm-yes'], 'button confirm-yes'); await tap(y.x, y.y); await page.waitForTimeout(300); assert((await state()).screen === 'confirm' || (await state()).hasSave, 'a tap alone keeps the story');
    await page.mouse.move(y.x, y.y); await page.mouse.down(); await page.waitForTimeout(1300); await page.mouse.up(); }
  await onScreen('title'); await idle();
  const fin = await state(); assert(!fin.hasSave && fin.done.length === 0, 'New game starts again');
  return { solved, continued: true, reset: true };
}
