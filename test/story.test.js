import test from 'node:test';
import assert from 'node:assert/strict';
import { afterSolve, betweenLines, chapterOf, choiceDue, choiceState, currentDay, dayComplete, dayUnlocked, doneJobs, nextJob, restPause, thimblePlace } from '../src/games/unicorn-stable/story.js';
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
