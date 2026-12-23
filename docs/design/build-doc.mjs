// Regenerates the marked blocks of docs/DESIGN.md from lines.mjs, puzzles.mjs and the verify output.
// `node docs/design/build-doc.mjs`. Do not edit between the markers by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CHAPTERS, PUZZLES } from '../../src/games/unicorn-stable/lines.js';
import { CARE, PATTERN, SCALE, SORT, QUILT, POUR, APPLES } from '../../src/games/unicorn-stable/puzzles/data.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const docPath = `${here}../DESIGN.md`;
const who = (w) => ({ narrator: 'Narrator', mommy: 'Mommy', daddy: 'Daddy', mia: 'Mia', hugh: 'Hugh', audrey: 'Audrey' })[w] || w;
const line = ([w, t]) => `- **${who(w)}**: ${t}`;

function script() {
  const out = [];
  for (const ch of CHAPTERS) {
    out.push(`#### Day ${ch.id}: ${ch.title}`, '', `*${ch.place}, ${ch.time}, ${ch.weather}.* Big word: **${ch.word[0]}** (${ch.word[1]})`, '');
    out.push('**Story cards**', '');
    ch.cards.forEach((c, i) => { out.push(`${i + 1}. scene \`${c.scene}\``); c.lines.forEach((l) => out.push(`   ${line(l)}`)); });
    if (ch.choice) {
      const c = ch.choice; out.push('', `**Choice** (${c.after === 0 ? 'before the jobs' : `after ${c.after} job${c.after > 1 ? 's' : ''}`}, scene \`${c.scene}\`)`, '', line(c.ask));
      for (const o of c.options) { out.push(`- Option **${o.label}**${o.say ? ` (she says: "${o.say}")` : ''}${o.mend ? `, leads to the mending card "${o.mend}"` : ''}`); o.result.forEach((l) => out.push(`  ${line(l)}`)); }
      if (c.mend) { out.push(`- Mending card **${c.mend.label}** (she says: "${c.mend.say}")`); c.mend.result.forEach((l) => out.push(`  ${line(l)}`)); }
      if (c.settle) out.push(`- Then, whichever she chose: ${line(c.settle).slice(2)}`);
    } else out.push('', '**Choice**: none (the final stitch instead).');
    const b = Object.entries(ch.between || {});
    if (b.length) { out.push('', '**Between jobs** (when this number of jobs is done)'); for (const [n, ls] of b) ls.forEach((l) => out.push(`- after ${n}: ${line(l).slice(2)}`)); }
    out.push('', '**Closing**'); ch.closing.forEach((l) => out.push(line(l)));
    if (ch.finalStitch) out.push(`- **Final stitch**: ${ch.finalStitch.ask} Then: "${ch.finalStitch.done}"`);
    out.push('', `**Square caption**: ${ch.square}`, '');
    out.push('**Jobs**', '');
    ch.jobs.forEach((j) => { const p = PUZZLES[j]; out.push(`- \`${j}\` **${p.name}**`, `  - says: ${(Array.isArray(p.ask) ? p.ask : [p.ask]).join(' / ')}`); if (p.intro) out.push(`  - on entry: ${p.intro}`); out.push(`  - when solved: ${p.glad}`, `  - help: 1 "${p.hints[0]}" / 2 "${p.hints[1]}" / 3 "${p.hints[2]}"`); for (const k of ['more', 'all', 'weighed', 'early', 'rest', 'unsure']) if (p[k]) out.push(`  - ${k}: ${Array.isArray(p[k]) ? p[k].join(' / ') : p[k]}`); });
    out.push('');
  }
  return out.join('\n');
}

const compact = (v) => JSON.stringify(v, (k, x) => (Array.isArray(x) && x.length === 4 && x.every((c) => typeof c === 'string' && c.length === 1) ? x.join('') : x));
function dataLines(p, skip) {
  const lines = [];
  for (const [k, v] of Object.entries(p)) { if (skip.includes(k)) continue; lines.push(`${k}: ${compact(v)}`); }
  return lines.join('\n');
}

function puzzles() {
  const out = [];
  const all = [...CARE, ...PATTERN, ...SCALE, ...SORT, ...QUILT, POUR[0], APPLES, POUR[1]];
  let day = 0;
  for (const p of all) {
    if (p.chapter !== day) { day = p.chapter; const ch = CHAPTERS[day - 1]; out.push(`#### Day ${day}: ${ch.title} (${ch.word[0]})`, ''); }
    const t = PUZZLES[p.id];
    out.push(`**\`${p.id}\`: ${t.name}**. Type \`${p.type}\`, difficulty **${p.d}** of 10.`, '', `*The one new idea*: ${p.idea}`, '', '```', dataLines(p, ['id', 'chapter', 'type', 'd', 'idea']), '```', '');
  }
  const verify = execFileSync('node', [`${here}verify.mjs`], { encoding: 'utf8' }).trim();
  out.push('**What `node docs/design/verify.mjs` prints** (every line is a proof; q3 lines show the frozen grids):', '', '```', verify, '```', '');
  out.push('Notation: a patch `RRLL` is `[n, e, s, w]`, the colours of its four triangles clockwise from the top (R raspberry, T teal, M marigold, L lilac). A cubby cell `[r, c]` is row then column. Pail moves are `[kind, from, to]` by pail index.', '');
  return out.join('\n');
}

function fill(doc, name, text) {
  const re = new RegExp(`(<!-- BEGIN:${name} -->)[\\s\\S]*?(<!-- END:${name} -->)`);
  if (!re.test(doc)) throw new Error(`marker ${name} missing`);
  return doc.replace(re, `$1\n\n${text}\n\n$2`);
}
let doc = readFileSync(docPath, 'utf8');
doc = fill(doc, 'script', script()); doc = fill(doc, 'puzzles', puzzles());
writeFileSync(docPath, doc); console.log('DESIGN.md updated,', doc.split('\n').length, 'lines');
