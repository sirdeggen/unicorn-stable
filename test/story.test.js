import test from 'node:test';
import assert from 'node:assert/strict';
import { resumeTarget, dayOfPuzzle, afterSolve, betweenLines, chapterOf, choiceDue, choiceState, currentDay, dayComplete, dayUnlocked, doneJobs, nextJob, restPause, thimblePlace } from '../src/games/unicorn-stable/story.js';
import { emptySave } from '../src/games/unicorn-stable/save.js';

const solve = (save, day, id) => { const r = afterSolve(save, day, id); save.story.done[id] = (save.story.done[id] || 0) + 1; return r; };

test('story: jobs come one at a time in story order and a day ends after its last job', () => {
  const s = emptySave();
  for (let day = 1; day <= 6; day++) {
    const jobs = chapterOf(day).jobs;
    assert.equal(dayUnlocked(s, day), true);
    jobs.forEach((id, i) => {
      assert.equal(nextJob(s, day), id); assert.equal(currentDay(s), day);
      const r = solve(s, day, id);
      assert.equal(r.count, i + 1); assert.equal(r.closing, i === jobs.length - 1); assert.equal(r.replay, false);
    });
    assert.equal(dayComplete(s, day), true); assert.equal(nextJob(s, day), null);
  }
  assert.equal(currentDay(s), 6);
  assert.equal(solve(s, 3, 's1-level').replay, true);
});

test('story: each choice comes at its place, the mending card follows the consequence, and day 6 has none', () => {
  const s = emptySave();
  assert.equal(choiceDue(s, 1, 0), true); assert.equal(choiceDue(s, 1, 1), false);
  assert.equal(choiceState(s, 1), 'ask');
  s.story.choices[1] = 'walk'; assert.equal(choiceState(s, 1), 'mend'); assert.equal(choiceDue(s, 1, 0), true);
  s.story.mended[1] = true; assert.equal(choiceState(s, 1), 'done'); assert.equal(choiceDue(s, 1, 0), false);
  s.story.choices[1] = 'wait'; s.story.mended[1] = false; assert.equal(choiceState(s, 1), 'done');
  assert.equal(choiceState(s, 6), 'none'); assert.equal(choiceDue(s, 6, 0), false);
  for (const d of [2, 3, 4]) assert.equal(chapterOf(d).choice.after, 1);
  const t = emptySave(); t.story.done['p1-over-under'] = 1;
  assert.equal(choiceDue(t, 2, 1), true);
  const r = afterSolve({ story: { ...emptySave().story } }, 2, 'p1-over-under');
  assert.equal(r.choice, true); assert.equal(r.between, null);
});

test('story: lines between jobs come by number done, and are in the words file', () => {
  assert.equal(betweenLines(1, 1)[0][1], "Thimble's ears turn to follow you.");
  assert.equal(betweenLines(1, 3), null); assert.ok(betweenLines(6, 1)); assert.ok(betweenLines(2, 2));
  const s = emptySave(); const r = solve(s, 1, 'c1-hello'); assert.ok(r.between); assert.equal(r.closing, false);
  assert.equal(doneJobs(s, 1).length, 1);
});

test('story: the pause is said on the third rest only, once, and the counter lives in memory', () => {
  const session = { rests: 0, pausedShown: false };
  assert.equal(restPause(session), false); assert.equal(restPause(session), false); assert.equal(restPause(session), true); assert.equal(restPause(session), false);
  assert.equal(restPause({ rests: 0 }, false), false);
});

test('story: Thimble moves toward Audrey as jobs are done, never backward', () => {
  for (let day = 1; day <= 6; day++) { const xs = [0, 1, 2, 3].map((k) => thimblePlace(day, k)); assert.ok(xs.every((p) => ['scared', 'wary', 'easy'].includes(p.trust))); assert.equal(thimblePlace(day, 9).x, xs[3].x); }
  assert.equal(thimblePlace(1, 0).trust, 'scared'); assert.equal(thimblePlace(6, 3).trust, 'easy');
});

test('story: Continue never lands on a screen with no way on', () => {
  const s = emptySave();
  assert.deepEqual(resumeTarget(s), { screen: 'cards', day: 1, card: 0 });
  s.story.where = { screen: 'cards', day: 1, card: 3 }; assert.deepEqual(resumeTarget(s), { screen: 'cards', day: 1, card: 3 });
  s.story.where = { screen: 'choice', day: 1, card: 0 }; assert.deepEqual(resumeTarget(s), { screen: 'choice', day: 1 });
  s.story.choices[1] = 'wait'; s.story.where = { screen: 'jobs', day: 1, card: 0 }; assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 1 });
  for (const id of ['c1-hello']) s.story.done[id] = 1;
  assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 1 });
  s.puzzle = { id: 'c2-tells', snap: null }; assert.deepEqual(resumeTarget(s), { screen: 'puzzle', id: 'c2-tells', day: 1 }); s.puzzle = null;
  // day 1 finished, wherever she was standing: the resting scene, and from there the next day is reachable
  for (const id of ['c2-tells', 'c3-two']) s.story.done[id] = 1;
  for (const where of [{ screen: 'jobs', day: 1, card: 0 }, { screen: 'rest', day: 1, card: 0 }, { screen: 'lines', day: 1, card: 0 }]) { s.story.where = where; assert.deepEqual(resumeTarget(s), { screen: 'rest', day: 1 }); }
  s.story.where = { screen: 'cards', day: 2, card: 2 }; assert.deepEqual(resumeTarget(s), { screen: 'cards', day: 2, card: 2 });
  // day 2: the choice comes after the first job, even if she left on the page between
  s.story.done['p1-over-under'] = 1; s.story.where = { screen: 'jobs', day: 2, card: 0 };
  assert.deepEqual(resumeTarget(s), { screen: 'choice', day: 2 });
  s.story.choices[2] = 'gentle'; assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 2 });
  s.story.where = { screen: 'sewing', day: 2, card: 0 }; assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 2 });
  s.story.where = { screen: 'quilt', day: 2, card: 0 }; assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 2 });
  const all = emptySave(); for (let d = 1; d <= 6; d++) chapterOf(d).jobs.forEach((id) => { all.story.done[id] = 1; });
  all.story.where = { screen: 'jobs', day: 3, card: 0 }; assert.deepEqual(resumeTarget(all), { screen: 'finalstitch', day: 6 });
  all.story.finished = true; assert.deepEqual(resumeTarget(all), { screen: 'rest', day: 6 });
  assert.equal(dayOfPuzzle('r2-heavy-apple'), 6);
});

test('resume: Continue from an empty job board goes back to the board, not to the story cards', () => {
  const s = emptySave(); s.story.started = true; s.story.where = { screen: 'jobs', day: 1, card: 0 }; s.story.choices[1] = 'wait'; s.story.mended[1] = true;
  assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 1 });
  s.story.where = { screen: 'cards', day: 1, card: 2 };
  assert.equal(resumeTarget(s).screen, 'cards');
});

test('resume: a free-play room never captures Continue, and a reload after choosing but before Next keeps the day', () => {
  const s = emptySave(); s.story.started = true; s.story.where = { screen: 'sewing', day: 1, card: 0 };
  assert.equal(resumeTarget(s).screen, 'cards');
  for (const id of ['c1-hello']) s.story.done[id] = 1;
  s.story.where = { screen: 'quilt', day: 1, card: 0 };
  assert.deepEqual(resumeTarget(s), { screen: 'jobs', day: 1 });
  const t = emptySave(); t.story.started = true; t.story.choices[1] = 'wait'; t.story.where = { screen: 'choice', day: 1, card: 0 };
  assert.deepEqual(resumeTarget(t), { screen: 'jobs', day: 1 });
});
