// What comes next in the story (DESIGN.md 2.5). Pure: it reads the save and the words, and decides; it draws nothing.
import { CHAPTERS } from './lines.js';

export const chapterOf = (day) => CHAPTERS[Math.max(1, Math.min(6, day)) - 1];
export const jobsOf = (day) => chapterOf(day).jobs;
export const doneJobs = (save, day) => jobsOf(day).filter((id) => save.story.done[id]);
export const dayComplete = (save, day) => jobsOf(day).every((id) => save.story.done[id]);
/** The next job of a day the first time through, in story order; null when every job is done. */
export const nextJob = (save, day) => jobsOf(day).find((id) => !save.story.done[id]) || null;
/** Which day she is on: the first day not complete (6 at the end). */
export const currentDay = (save) => { for (let d = 1; d <= 6; d++) if (!dayComplete(save, d)) return d; return 6; };
export const dayUnlocked = (save, day) => day === 1 || dayComplete(save, day - 1);

/** The state of the day's choice: 'none' (no choice that day), 'ask', 'mend' (chose the one with a consequence), 'done'. */
export function choiceState(save, day) {
  const ch = chapterOf(day).choice; if (!ch) return 'none';
  const picked = save.story.choices[day]; if (!picked) return 'ask';
  const opt = ch.options.find((o) => o.id === picked);
  if (opt?.mend && !save.story.mended[day]) return 'mend';
  return 'done';
}
/** Is the choice to be shown when exactly k jobs are done (k = 0 means before the jobs)? */
export const choiceDue = (save, day, k) => { const ch = chapterOf(day).choice; return !!ch && ch.after === k && choiceState(save, day) !== 'done'; };
export const betweenLines = (day, k) => chapterOf(day).between?.[k] || null;

/**
 * Called just before a puzzle is recorded as done. Says what follows on the way back to the board.
 * replay: the puzzle was done before (or the day is finished), so nothing changes in the story.
 */
export function afterSolve(save, day, id) {
  const jobs = jobsOf(day); const wasDone = !!save.story.done[id];
  if (wasDone || dayComplete(save, day)) return { replay: true, count: doneJobs(save, day).length, between: null, choice: false, closing: false };
  const count = doneJobs(save, day).length + 1;
  const probe = { story: { ...save.story, done: { ...save.story.done, [id]: 1 } } };
  void jobs;
  return { replay: false, count, between: betweenLines(day, count), choice: choiceDue(probe, day, count), closing: count === jobsOf(day).length };
}

/** On the third time the resting scene opens in one sitting (memory only), say the two pause lines once. */
export function restPause(session, opened = true) {
  if (opened) session.rests = (session.rests || 0) + 1;
  if (session.rests === 3 && !session.pausedShown) { session.pausedShown = true; return true; }
  return false;
}

/** Where Thimble stands on the job board, by day and jobs done: an x position in percent and a mood. */
export function thimblePlace(day, done) {
  const t = Math.min(done, 3);
  const places = {
    1: [[78, 'scared'], [76, 'wary'], [70, 'wary'], [66, 'easy']],
    2: [[17, 'wary'], [17, 'wary'], [22, 'wary'], [30, 'easy']],
    3: [[88, 'wary'], [84, 'wary'], [80, 'wary'], [76, 'easy']],
    4: [[90, 'wary'], [86, 'wary'], [84, 'easy'], [82, 'easy']],
    5: [[70, 'wary'], [68, 'wary'], [66, 'easy'], [64, 'easy']],
    6: [[40, 'wary'], [44, 'easy'], [52, 'easy'], [62, 'easy']],
  };
  const [x, trust] = places[day][t];
  return { x, trust };
}

/** Day of a puzzle id. */
export const dayOfPuzzle = (id) => CHAPTERS.find((c) => c.jobs.includes(id))?.id || 1;

/**
 * Where Continue goes. Never trusts a screen that has no way on: a finished day leads to its resting scene, a day with a choice
 * still due leads to the choice, and a puzzle in progress comes back first. Pure; tested.
 */
export function resumeTarget(save) {
  const w = save.story.where; const cur = currentDay(save);
  if (save.puzzle) return { screen: 'puzzle', id: save.puzzle.id, day: dayOfPuzzle(save.puzzle.id) };
  if (w && (w.screen === 'sewing' || w.screen === 'quilt')) return { screen: w.screen === 'quilt' ? 'quiltview' : 'sewing' };
  if (dayComplete(save, 6)) return save.story.finished ? { screen: 'rest', day: 6 } : { screen: 'finalstitch', day: 6 };
  const count = doneJobs(save, cur).length;
  if (count === 0) {
    if (choiceDue(save, cur, 0) && w && w.day === cur && w.screen === 'choice') return { screen: 'choice', day: cur };
    if (w && w.day === cur && w.screen === 'jobs') return { screen: 'jobs', day: cur };
    if (cur > 1 && !(w && w.day === cur && (w.screen === 'cards' || w.screen === 'choice'))) return { screen: 'rest', day: cur - 1 };
    return { screen: 'cards', day: cur, card: w && w.day === cur && w.screen === 'cards' ? w.card : 0 };
  }
  if (choiceDue(save, cur, count)) return { screen: 'choice', day: cur };
  return { screen: 'jobs', day: cur };
}
