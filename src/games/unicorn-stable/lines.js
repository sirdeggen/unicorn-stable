import { VOICE_CREDIT } from '../../voice/index.js';

// Every word the game says or shows. Source of truth: the engineer moves this to src/games/unicorn-stable/lines.js.
// who: narrator | audrey | mommy | daddy | mia | hugh. Audrey's lines are only the ones she chooses.
// Rules (checked by `node docs/design/lines-check.mjs`): at most 12 words a line, plain and warm, no baby talk,
// praise the effect, never the child. A line is ONE idea. Text is shown and spoken; speech never gates anything.

export const UI = {
  title: { name: 'Unicorn Stable', begin: 'Begin', continue: 'Continue', newGame: 'New game', sewing: 'Sewing room', quilt: 'Quilt', grownups: 'Grown-ups' },
  confirmNew: { ask: 'Start the story again? Your sewing room things stay.', yes: 'Hold to start again', no: 'Keep my story' },
  mendAsk: 'Make it right. What will you do?',
  common: { home: 'Home', help: 'Help', undo: 'Undo', startOver: 'Start over', next: 'Next', hear: 'Hear', close: 'Close', sound: 'Sound', voice: 'Voice', done: 'Done', save: 'Keep it' },
  rest: { tap: { thimble: 'Thimble nudges your hand.', clover: 'Clover blows a warm breath on your hair.', biscuit: 'Biscuit nibbles your sleeve, hoping for oats.', maple: 'Maple rests her cheek against you.', audrey: 'You wave. They are glad you stayed.' }, look: 'Stay and look', next: 'Next day', sew: 'Sewing room', goodnight: 'Goodnight', pause: ['The lamp is low. This is a good place to rest.', 'The stable will be here tomorrow.'] },
  jobs: { heading: 'Jobs for today', again: 'Do again' },
  hint: { aria: 'Help', quiet: 'Need a hand?' },
  quilt: { title: 'The quilt', free: 'Sewing room squares', back: 'Back' },
  sewing: { intro: 'Plum is a felt unicorn. She likes new clothes.', dress: 'Dress Plum', patch: 'Stitch a patch', mix: 'Mix it up', keep: 'Keep it', pegs: 'My outfits' },
  puzzle: { startOverAsk: 'Start over? Your pieces go back to the start.', startOverYes: 'Start over', startOverNo: 'Keep going', fold: 'Fold', foldAcross: 'Fold across', foldDown: 'Fold down', turn: 'Turn', weigh: 'Weigh', giveTo: 'Give it to Thimble', lookAgain: 'Look again', otherWay: 'Try the other way', again: 'Do again', big: 'The big word' },
  quiltView: { full: 'The quilt is full. Take one square off to add another.', first: 'Your first square waits for Day one.', takeOff: 'Take it off the quilt', takeOffAsk: 'Take this square off the quilt?', takeOffYes: 'Take it off', takeOffNo: 'Keep it on', days: 'The days' },
  wardrobe: { coat: 'Coat', maneColor: 'Mane colour', maneStyle: 'Mane style', horn: 'Horn', wings: 'Wings', cutie: 'Mark', extras: 'Extras', takeOffPeg: 'Take it off the peg', takeOffPegAsk: 'Take this outfit off the peg?', yes: 'Take it off', no: 'Keep it on' },
  sewingMore: { full: 'The pegs are full. Take one off to hang another.', kept: 'Hung on a peg.', already: 'That outfit is already on a peg.', plum: 'Plum is a felt unicorn. She likes new clothes.', back: 'Back', patchFull: 'The quilt is full. Take one square off to add another.', patchKept: 'Sewn onto the quilt.', pickThread: 'Pick a colour and stitch.' },
  patchTools: { thread: 'Thread', felt: 'Felt shapes', buttons: 'Buttons', sequins: 'Sequins', small: 'Small', middle: 'Middle', big: 'Big', turn: 'Turn' },
  stroke: { gentle: 'Slow and soft. That is how she likes it.', fast: 'Too fast. Try slower.' },
};

export const GROWNUPS = {
  heading: 'For grown-ups',
  teaches: [
    'Day 1, Rain at the Door: reading feelings from body language, and care in the right order.',
    'Day 2, Ribbon Morning: patterns that repeat, group by group, and that one set of flags can make many patterns.',
    'Day 3, Scoops and Scales: balance, weighing without numbers, and weights on both pans.',
    'Day 4, The Tack Room: sorting by two facts at once, deducing a hidden label, choosing a way to sort.',
    'Day 5, The Storm Night: mirror and turn symmetry in a quilt, and how to test each by folding or turning.',
    'Day 6, Meadow Day: capacity, conservation of water, and finding one in nine with two weighings.',
  ],
  ask: 'Talk about it: How could you tell Thimble was frightened without any words?',
  doAway: 'Try this away from the screen: fold a sheet of paper in half, cut a shape in the fold, and open it.',
  credits: ['Made for Audrey.', 'Fonts: Sniglet and Andika, both under the SIL Open Font Licence.', VOICE_CREDIT],
};

// ---------- the story --------------------------------------------------------------------------
// jobs come ONE AT A TIME in this order the first time through a day (the story state flows from job to job);
// between: lines shown when that NUMBER of jobs is done. settle (in a choice) is said when the choice is finished.
// card = one illustrated page: scene id (see DESIGN.md section 6.7) and one or two lines.
// interlude = a choice after a job. Both options are kind to the story; one has a visible consequence that she mends.
export const CHAPTERS = [
  {
    id: 1, title: 'Rain at the Door', place: 'Stable doorway', time: 'dusk', weather: 'rain', word: ['body language', 'How a body says what it feels, without words.'],
    cards: [
      { scene: 'c1-roof', lines: [['narrator', 'It is evening, and rain taps the stable roof.']] },
      { scene: 'c1-door', lines: [['mommy', 'Audrey, come and see. A young unicorn was left at our door.']] },
      { scene: 'c1-foal', lines: [['narrator', 'She is wet through, and she is shaking.'], ['mommy', 'She is frightened. I think you should look after her.']] },
      { scene: 'c1-tag', lines: [['narrator', 'A tag on her halter says Thimble.']] },
      { scene: 'c1-mia', lines: [['mia', 'I heard about the new unicorn. This is Clover. She is bouncy.']] },
    ],
    choice: {
      after: 0, scene: 'c1-corner', ask: ['narrator', 'Thimble is in the far corner. What do you do?'],
      options: [
        { id: 'walk', label: 'Walk up to her', say: 'I will go to her.', result: [['narrator', 'Thimble backs into the wall, head high, eyes wide.'], ['mommy', 'Too fast and too tall. Try making yourself small.']], mend: 'wait' },
        { id: 'wait', label: 'Sit down and wait', say: 'I will sit and wait.', result: [['narrator', 'You sit still. One ear turns toward you.'], ['mommy', 'That helped. Waiting is a way of asking.']] },
      ],
    },
    wordLine: ['narrator', 'Body language is how a body says what it feels.'],
    jobs: ['c1-hello', 'c2-tells', 'c3-two'],
    between: { 1: [['narrator', 'Thimble\'s ears turn to follow you.']], 2: [['narrator', 'Thimble is less afraid. She watches your hands.']] },
    closing: [['narrator', 'Thimble sleeps. Her ears are soft and her tail is loose.'], ['mommy', 'Goodnight, little one. You were gentle with her, Audrey.']],
    square: 'Day one. Thimble.',
  },
  {
    id: 2, title: 'Ribbon Morning', place: 'Misty paddock', time: 'dawn', weather: 'mist',
    word: ['pattern', 'Something that repeats, again and again.'],
    cards: [
      { scene: 'c2-mist', lines: [['narrator', 'Morning comes slowly, wrapped in mist.']] },
      { scene: 'c2-door', lines: [['narrator', 'Thimble watches from the barn door. She will not come out.']] },
      { scene: 'c2-mia', lines: [['mia', 'Clover loves ribbons. Let us hang some for Thimble.']] },
      { scene: 'c2-fence', lines: [['narrator', 'A pattern is something that repeats.'], ['narrator', 'Thimble likes things she can count on.']] },
    ],
    choice: {
      after: 1, scene: 'c2-tumble', ask: ['narrator', 'Clover leaps through the bunting. The flags fall. What do you say?'],
      options: [
        { id: 'gentle', label: 'Gently, Clover', say: 'Gently, Clover. Let us hang them again.', result: [['narrator', 'Clover blows out a big breath. Her ears come up.'], ['mia', 'She understands you.']] },
        { id: 'sharp', label: 'Clover, stop that!', say: 'Clover, stop that!', result: [['narrator', 'Your voice was sharp. Clover hides her face. Thimble steps back.'], ['mia', 'She was only happy. She did not mean it.']], mend: 'sorry' },
      ],
      mend: { id: 'sorry', label: 'Say sorry and stroke her', say: 'I am sorry, Clover.', result: [['narrator', 'You stroke her neck, slow and soft. Her ears come up again.']] },
      settle: ['narrator', 'You and Mia hang the flags again, side by side.'],
    },
    jobs: ['p1-over-under', 'p2-three-colours', 'p3-growing', 'p4-ways'],
    between: { 2: [['narrator', 'The sun climbs. The mist begins to lift.']] },
    closing: [['narrator', 'Thimble takes one step out into the morning.'], ['mia', 'Look! She likes our pattern.']],
    square: 'Day two. Clover came to visit.',
  },
  {
    id: 3, title: 'Scoops and Scales', place: 'Feed shed', time: 'noon', weather: 'sun',
    word: ['balance', 'A scale is level when both pans weigh the same.'],
    cards: [
      { scene: 'c3-sun', lines: [['narrator', 'Noon sun pours into the feed shed.']] },
      { scene: 'c3-hugh', lines: [['hugh', 'This is Biscuit. She is always hungry.']] },
      { scene: 'c3-bin', lines: [['mommy', 'Each unicorn needs a different amount. A young one needs little.']] },
      { scene: 'c3-scale', lines: [['narrator', 'A scale is level when both pans weigh the same.']] },
    ],
    choice: {
      after: 1, scene: 'c3-begs', ask: ['narrator', 'Biscuit gazes at the bin with big round eyes. One more scoop?'],
      options: [
        { id: 'more', label: 'Give one more scoop', say: 'Just one more.', result: [['narrator', 'Biscuit gobbles it. Then her tummy rumbles loudly.'], ['mommy', 'Too much gives a tummy ache. A slow walk helps.']], mend: 'walk' },
        { id: 'enough', label: 'Say that is enough', say: 'That is enough for now, Biscuit.', result: [['narrator', 'Biscuit sighs, then licks your hand.'], ['hugh', 'Small meals now, more later. That is how horses eat.']] },
      ],
      mend: { id: 'walk', label: 'Walk her slowly', say: 'Come on, Biscuit. Slowly.', result: [['narrator', 'You walk Biscuit round the yard, slowly. Her tummy settles.']] },
    },
    jobs: ['s1-level', 's2-order', 's3-three-sacks'],
    between: { 1: [['narrator', 'At the edge of the shed, Thimble sniffs a scoop.']] },
    closing: [['mommy', 'The right amount is a way of caring.'], ['narrator', 'Thimble eats from the bucket you hold. Just one mouthful.']],
    square: 'Day three. Biscuit\'s lunch.',
  },
  {
    id: 4, title: 'The Tack Room', place: 'Tack room', time: 'afternoon', weather: 'clearing',
    word: ['category', 'A group of things that are alike in one way.'],
    cards: [
      { scene: 'c4-light', lines: [['narrator', 'Afternoon light slants into the tack room.']] },
      { scene: 'c4-maple', lines: [['daddy', 'This is Maple. She is old, and her leg is stiff.']] },
      { scene: 'c4-ears', lines: [['narrator', 'Maple\'s ears are back. She is cross because it hurts.']] },
      { scene: 'c4-hooks', lines: [['daddy', 'Everything of hers has a place, so I can find it fast.'], ['narrator', 'A category is a group of things alike in one way.']] },
    ],
    choice: {
      after: 1, scene: 'c4-gate', ask: ['mommy', 'The paddock latch was open this morning. Do you know why?'],
      options: [
        { id: 'tell', label: 'Say: it was me', say: 'It was me. I forgot the latch.', result: [['mommy', 'Thank you for telling me. Now we can fix it.']] },
        { id: 'quiet', label: 'Say nothing', say: '', result: [['narrator', 'Maple stares at you. Thimble nudges your elbow.']], mend: 'tell' },
      ],
      mend: { id: 'tell', label: 'Tell Mommy now', say: 'It was me. I forgot the latch.', result: [['mommy', 'Telling late is better than never. Nobody wandered out this time.']] },
      settle: ['daddy', 'Check it twice. That is how we keep them safe.'],
    },
    jobs: ['t1-tidy-four', 't2-hidden-label', 't3-make-labels'],
    between: { 1: [['narrator', 'Thimble follows you in and waits behind the door.']] },
    closing: [['daddy', 'A tidy room is a kind of care.'], ['narrator', 'Maple\'s ears come forward. She nudges the new brush with her nose.']],
    square: 'Day four. Maple\'s tack room.',
  },
  {
    id: 5, title: 'The Storm Night', place: 'Stable at night', time: 'night', weather: 'storm',
    word: ['symmetry', 'The same on both sides of a fold.'],
    cards: [
      { scene: 'c5-dark', lines: [['narrator', 'Night falls. Far away, thunder rolls.']] },
      { scene: 'c5-lantern', lines: [['daddy', 'A big storm is coming. We will keep the stable warm.']] },
      { scene: 'c5-maple', lines: [['narrator', 'Thimble trembles, but Maple stands close beside her.'], ['mommy', 'Old friends help us be brave.']] },
      { scene: 'c5-quilt', lines: [['narrator', 'Her old blanket is torn. You will sew a new one.'], ['narrator', 'Symmetry means the same on both sides of a fold.']] },
    ],
    choice: {
      after: 0, scene: 'c5-flash', ask: ['daddy', 'Lightning is close. You may go in and rest. Or stay.'],
      options: [
        { id: 'stay', label: 'Stay with Thimble', say: 'I will stay with Thimble.', result: [['narrator', 'You stay. Thimble leans her whole head on your shoulder.']] },
        { id: 'rest', label: 'Go in and rest', say: 'I will go in and rest.', result: [['narrator', 'You go in. Through the window, you see the lantern glow.'], ['narrator', 'A soft whinny calls from the stable.']], mend: 'back' },
      ],
      mend: { id: 'back', label: 'Go back out', say: 'I am coming, Thimble.', result: [['narrator', 'You hurry back. Thimble leans on you.'], ['daddy', 'Maple kept her company until you came.']] },
    },
    jobs: ['q1-fold-in-half', 'q2-two-folds', 'q3-fold-or-turn'],
    between: { 1: [['narrator', 'The thunder is nearer. Thimble does not run. She waits for you.']] },
    closing: [['narrator', 'The storm passes. Thimble sleeps under the new quilt.'], ['mommy', 'You stayed calm, so she could stay calm.']],
    square: 'Day five. The storm quilt.',
  },
  {
    id: 6, title: 'Meadow Day', place: 'Wide meadow', time: 'morning', weather: 'bright',
    word: ['capacity', 'How much a pail can hold.'],
    cards: [
      { scene: 'c6-meadow', lines: [['narrator', 'After the storm, the meadow is washed and bright.']] },
      { scene: 'c6-pump', lines: [['mommy', 'The pump broke in the night. We must carry water.']] },
      { scene: 'c6-friends', lines: [['daddy', 'Friends are coming to see Thimble. Everyone needs a drink.']] },
      { scene: 'c6-pails', lines: [['narrator', 'A pail\'s capacity is how much it can hold.']] },
    ],
    choice: null,
    jobs: ['r1-five-and-three', 'r2-heavy-apple', 'r3-share-the-barrel'],
    between: { 1: [['narrator', 'Thimble walks to the gate by herself.']] },
    closing: [
      ['narrator', 'Thimble trots to you across the whole meadow.'], ['narrator', 'She puts her nose into your hand.'],
      ['mommy', 'Look how far she has come. And so have you.'],
    ],
    finalStitch: { ask: 'Choose a thread for the last stitch.', done: 'Six days. Six squares. One quilt.' },
    square: 'Day six. Meadow Day.',
  },
];

// ---------- puzzle text -------------------------------------------------------------------------
// ask: shown and spoken on entry (array = said one after the other). glad: said when it is solved.
// hints: [look here, partial step, show me]. Level 3 is spoken as the helper hand shows the step.
export const PUZZLES = {
  'c1-hello': { name: 'Say hello', ask: ['Thimble is cold and scared. Help her, one step at a time.'], glad: 'Thimble is warm and dry. She is watching you.', hints: ['Look at her ears and her tail.', 'She wants to sniff your hand first.', 'Watch my hand. I will show you one step.'] },
  'c2-tells': { name: 'What she needs', intro: 'Later, a leak wets her blanket. She wakes cold, hungry and thirsty.', ask: ['Watch her body. It tells you what she needs.'], glad: 'Thimble is asleep. Her ears are soft and low.', hints: ['Is she shivering? Is she looking at something?', 'She shivers, her tummy grumbles, and she eyes the bucket.', 'Watch my hand. I will show you one step.'] },
  'c3-two': { name: 'Two at the door', intro: 'Clover shakes rain over sleeping Thimble. She wakes wet and hungry.', ask: ['Clover is bouncing and Thimble is frightened. Who needs help first?'], glad: 'Both are calm now. Clover is clean and Thimble sleeps.', hints: ['Watch Thimble when Clover bounces.', 'Calm the bouncy one first. A run will help.', 'Watch my hand. I will show you one step.'] },
  'p1-over-under': { name: 'Ribbons on the fence', ask: ['Find the group that repeats.', 'Hang the flags to keep it going.'], glad: 'The pattern keeps going. Thimble watches every flag.', hints: ['Say the colours out loud, one by one.', 'Find where the group starts again.', 'Watch my hand. I will show you one step.'] },
  'p2-three-colours': { name: 'Three colours', ask: ['This group has three colours. Four flags are missing.'], glad: 'Raspberry, teal, marigold, again and again.', hints: ['Look for the group of three.', 'Look at both sides of the hole.', 'Watch my hand. I will show you one step.'] },
  'p3-growing': { name: 'Thimble\'s braid', intro: 'Thimble steps to the door. She lets you touch her mane.', ask: ['This pattern grows. Each group is one longer.'], glad: 'Thimble lets you tie the last bead. She does not pull away.', hints: ['Count the beads in each group.', 'One, two, three, four. The next group has five.', 'Watch my hand. I will show you one step.'] },
  'p4-ways': { name: 'Many ways', ask: ['Use all nine flags. Make a pattern that repeats.'], glad: 'That works. There are other ways. Do you want to find them?', hints: ['You have five raspberry and four teal.', 'Try raspberry, teal. Then try two of each.', 'Watch my hand. I will show you one step.'], more: 'There is another way. Look again?', all: 'You found every way. Three patterns from the same flags.' },
  's1-level': { name: 'Biscuit\'s portion', ask: ['Biscuit\'s morning sack holds eight scoops. Make the scale level.'], glad: 'Level. Biscuit\'s meal is just right.', hints: ['Level means both pans weigh the same.', 'Which sacks add up to eight?', 'Three and five make eight. Try those.'] },
  's2-order': { name: 'Sacks in a row', ask: ['Put the four sacks in a row, lightest first.', 'Mommy will load the heaviest at the bottom.'], glad: 'Lightest to heaviest. The lightest sack is Thimble\'s.', hints: ['Put two sacks on the scale. The low pan is heavier.', 'Find the lightest one first.', 'Watch my hand. I will show you one step.'] },
  's3-three-sacks': { name: 'Three sacks', ask: ['Weigh each sack with the three and five weights.', 'Then give it to the unicorn who needs it.'], glad: 'Each unicorn gets what she needs. Thimble one, Clover four, Biscuit seven.', hints: ['Weights can go on both pans.', 'Put the sack and a weight on one side.', 'Watch my hand. I will show you one step.'], weighed: ['Level. That sack holds one scoop.', 'Level. That sack holds four scoops.', 'Level. That sack holds seven scoops.'], early: 'Weigh it first, so we know.' },
  't1-tidy-four': { name: 'Brushes and ribbons', ask: ['Each cubby has two labels. Put each thing in its cubby.'], glad: 'Everything is in its place.', hints: ['Look at the colour and at the picture.', 'This cubby is Clover\'s, and holds brushes.', 'Watch my hand. I will show you one step.'] },
  't2-hidden-label': { name: 'The covered label', ask: ['One label is covered. Work out what belongs in that row.'], glad: 'Ribbons! The cover lifts. Everything is in its place.', hints: ['What do the things already in that row share?', 'Both are ribbons. What is the missing label?', 'Watch my hand. I will show you one step.'] },
  't3-make-labels': { name: 'Two ways to sort', ask: ['Choose two labels so each cubby holds one thing.'], glad: 'That works. There are other ways too.', hints: ['Every thing has three facts: whose, what, and its stitch.', 'Try whose and what. Then try other pairs.', 'Watch my hand. I will show you one step.'], more: 'Another pair works too. Want to find it?' },
  'q1-fold-in-half': { name: 'Thimble\'s quilt', ask: ['Make the right side match the left, like a mirror.'], glad: 'Fold it. Every patch meets its twin.', hints: ['Fold the quilt. See which patches do not meet.', 'Each patch on the right needs its twin from the left.', 'Watch my hand. I will show you one step.'] },
  'q2-two-folds': { name: 'Two folds', ask: ['Now fold two ways. Turn each triangle patch to fit.'], glad: 'Folded either way, the quilt matches.', hints: ['Fold across, then fold down.', 'Turn a triangle patch until its colours meet its twin.', 'Watch my hand. I will show you one step.'] },
  'q3-fold-or-turn': { name: 'Fold or turn', ask: ['Finish the quilt so a fold or a half turn matches.'], glad: 'A fold and a turn are different. Both are symmetry.', hints: ['Try folding along the line. Try turning it halfway.', 'Pick one: mirror the top, or turn it upside down.', 'Watch my hand. I will show you one step.'], more: 'The other finish works too. Want to find it?' },
  'r1-five-and-three': { name: 'Four from five and three', ask: ['Fetch exactly four cups with a five pail and a three pail.'], glad: 'Four cups, exactly. Thimble drinks without spilling.', hints: ['Pour from one pail into another until it is full.', 'Fill the five. Pour into the three. What is left?', 'Watch. I will show you the next pour.'] },
  'r2-heavy-apple': { name: 'The heavy apple', ask: ['One apple is heavier. Find it using the scale only twice.'], glad: 'That one! Thimble takes it from your hand, gently.', hints: ['Nine apples. Three things can happen: left, right, level.', 'Put three against three. The tilt tells you a lot.', 'Weigh three against three. Then one against one.'], rest: 'The scale needs a rest. Try again with fresh weighings.', unsure: 'Thimble only takes an apple you are sure of.' },
  'r3-share-the-barrel': { name: 'Share the barrel', ask: ['Thimble and Maple each need four cups. Pour, but never spill.'], glad: 'Four and four. Nothing spilled, nothing lost.', hints: ['Pour from the big barrel first. Nothing may be spilled.', 'Fill the five from the barrel. Pour five into three.', 'Watch. I will show you the next pour.'] },
};

// ---------- care words ---------------------------------------------------------------------------
/** The second hint of a care puzzle names the card the next step needs, from the real state. */
export const CARE_TRY = { hand: 'Try your hand first.', towel: 'Try the towel.', apple: 'Try the apple.', water: 'Try the water.', blanket: 'Try the blanket.', hum: 'Try a quiet hum.', brush: 'Try the brush.', run: 'Try a run.' };
export const CARE_CARDS = { hand: 'Your hand', towel: 'Towel', apple: 'Apple', water: 'Water', blanket: 'Blanket', hum: 'Hum', brush: 'Brush', run: 'Run' };
export const CARE_PLEASED = {
  hand: ['She sniffs your fingers. One ear turns to you.', 'She presses her nose into your hand.'],
  towel: 'The towel rubs her dry. She stops shivering.',
  apple: 'Crunch. Her tummy stops grumbling.',
  water: 'She drinks, slow and long.',
  blanket: 'The blanket is warm. She leans into it.',
  hum: 'You hum softly. Her eyes grow heavy.',
  brush: 'Clover stands still while you brush.',
  run: 'Clover trots a lap and puffs out her breath.',
};
export const CARE_NOT_YET = {
  scared: 'She is not ready. She wants to sniff your hand first.',
  wet: 'A damp blanket makes her colder. Dry her first.',
  need: 'She is too hungry or thirsty to sleep yet.',
  cold: 'She needs to be warm first.',
  trust: 'She does not know you well enough yet.',
  excited: 'Clover is bouncing too much to be brushed.',
  loud: 'Clover is too bouncy. Thimble is frightened.',
  noeffect: 'She does not need that now.',
};
export const FREEPLAY = { plum: 'Plum', patchNames: ['A patch for the quilt'] };
