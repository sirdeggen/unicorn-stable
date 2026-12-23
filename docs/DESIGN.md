# Unicorn Stable: design

One strong engineer can build the whole game from this file. Nothing here is an option list; where there was a choice, it is made.
Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `unicorn-stable` entry in `BRIEFS.md`. This file only adds to them.

**Files that belong to this design** (all in `docs/design/`, all runnable with plain `node`):

| File | What it is |
|---|---|
| `../../src/games/unicorn-stable/puzzles/data.js` | The 19 puzzles as exact data, with stored solutions (moved here from `puzzles.mjs`, unchanged). |
| `verify.mjs` | Reference rules and solvers. `node docs/design/verify.mjs` prints only `OK` lines. The rules now live in `src/games/unicorn-stable/puzzles/*.js` and are tested there. |
| `../../src/games/unicorn-stable/lines.js` | Every word the game says or shows (moved here from `lines.mjs`). |
| `lines-check.mjs` | Checks 12 words a line, known speakers, text for every puzzle (also `test/lines.test.js`). |
| `art-lab.html` | A page for looking at unicorns, people and places on their own (`?u=thimble,maple&s=1`, `?p=audrey,mommy&pose=idle,reach`, `?view=paddock&o=p`), served by `npm run dev`. |
| `felt-lab.html` | A runnable proof of the felt, stitch, button and frame recipes (section 6). Open it in Chrome and WebKit. |
| `build-doc.mjs` | Regenerates the marked blocks of this file from the data. Do not edit between the markers. |

## Contents
1. Audit: what stays, what goes
2. Story bible
3. Core interaction, feedback, control of error, hints
4. The puzzles
5. What she builds: the quilt, the sewing room
6. Art spec
7. Sound spec
8. Save schema and migration
9. Module plan, test hook, play script, test plan
10. Build order and commits

---

## 0. The game in one paragraph

Audrey is the new helper at a small stable. A shy young unicorn called Thimble is left at the door in the rain. Over six days, each in its own place and weather, a different unicorn comes with different feelings and needs, and each day Audrey solves three or four jobs: reading a body, hanging a pattern, balancing a scale, sorting a tack room, finishing a quilt, sharing water. What she does makes Thimble trust her, one visible step at a time: from the far corner of the barn, to the doorway, to the meadow, to her hand. Each day is sewn into a quilt square, using the very patterns she made. The look is hand-sewn felt and embroidery on a quilted landscape. The virtue is responsibility and gentleness: slow hands, the right amount, telling the truth about a mistake, staying when it is frightening.

---

## 1. Audit: what stays, what goes

The current build is one screen: a wooden-toy unicorn on a beige wall, a dock of 80 px option buttons, a wish book (24 friends who ask for looks), "presents" unlocked every four wishes, a photo album, a physics toss, no title, no story, no help. It does one thing well: a big, forgiving dress-up with a good option catalogue.

| Piece (file) | Verdict | Why (rule it is judged against) |
|---|---|---|
| `looks.js` option catalogue (coats, manes, horns, wings, marks, extras) | **Stays**, moves to `wardrobe-data.js`, recoloured to the felt palette, `stable` category removed | Good, tested free-play material. Ids stay so old saves migrate. |
| `looks.js` `BONUS_ORDER`, `bonus` flags, `isAvailable`, `availableOptions` | **Goes** | Wrapped presents unlocked by progress are locked-thing teasing (Bible: calm). Every option is open from the start. |
| `wishes.js`, `hosts.js` (24 wishes, friends, "Just right.", presents every 4, random replay) | **Goes** | A collection loop with random returning visitors and unlock rewards. Visitors who ask for things are replaced by a story where a unicorn needs something and the result is visible. |
| `save.js` encode/decode/sanitize ideas, album as photos | **Stays in spirit**: `encodeLook`, `decodeLook`, `sameLook`, `addPhoto` (renamed `addOutfit`) are reused for the wardrobe; the rest is rewritten for schema v2 | Tested logic. Counts on buttons and "photo album" language go. |
| `parts.js` (`partAt` tap zones on the unicorn) | **Stays as an idea**, rewritten for the new body: in the sewing room tapping Plum's parts gives a soft reaction (ear flick, horn chime) | A nice free-play touch. Zones are recomputed from the new art. |
| `art.js` (818 lines, wooden-toy SVG), `icons.js`, `tile.js`, `stable.css`, `panels.js`, `game.js` | **Goes**, all rewritten | The look is what the studio is leaving: peg people, beige wood, rounded cream buttons. |
| `field.js` + `kit/physics.js` + `matter-js` dependency | **Goes**, and `matter-js` is removed from `package.json` | A physics toss serves nothing in a calm game. Fewer bytes, one less dependency. |
| `kit/wood.js` (wooden palette and peg portraits) and its test | **Goes** | Wooden look. |
| `kit/motion.js`, `kit/touch.js` | **Stay** | Tested helpers (`tween`, `approach`, `sizeForFingers`, `trackDrag`). |
| `src/art/friends.js` | **Goes if nothing imports it** (the hub is not in this repo). Check with `grep -rn friends src` first | Wooden friends. |
| `tones.js` (wooden bars with a short budget) | **Idea stays** (never a slide, a short voice budget so taps cannot stack), the sounds are rewritten (section 7) | |
| Fredoka font, `OFL.txt` for it | **Goes** | Replaced by Sniglet and Andika. |
| The "Ta-da!" flash and fanfare | **Goes** | Praise is the effect in the world ("The goat can cross now" style), never a fanfare. |
| Count badges on the book and album buttons | **Goes** | Counters are the start of a collecting loop. |
| "Surprise me" | **Stays** as "Mix it up" inside the sewing room only | A random outfit for play is not a reward. |

**Montessori and calm audit of the new design** (each rule, and where it lives):

| Rule | How this design keeps it |
|---|---|
| Self-chosen work | She chooses what to do next: the day (any finished day again, or the next one), repeating any finished job ("Do again"), the quilt, or the sewing room, which is on the title from the first minute and on every resting scene. **Inside a first run of a day the jobs come one at a time in story order**, because each one starts from where the last one left Thimble (a care job ends with her asleep, the next begins when something wakes her). Nothing is shown locked or dimmed: the board shows only the finished jobs and the next one. After a day is finished all its jobs are open in any order. |
| One difficulty at a time | Every puzzle has exactly one new idea (section 4), and says it in its `idea` field. Chapters add one mechanic each. |
| Concrete before abstract | Weights are sacks with dots (numbers appear only as tags after she has balanced). Patterns are felt flags. Water is felt pails with cup marks. Sorting uses things she knows. |
| Control of error in the material | The thing shows what is wrong: the foal steps back, the scale tilts, the bunting sags between holes, the cubby header pulses, the quilt fold shows a gap, the pail pours only what fits. Table in 3.4. |
| Never a buzzer, red X, "wrong", lost lives, lost progress | There is no failure state anywhere. A refused piece goes home. "Not yet" is the word. Every move can be undone. Reloading restores the exact puzzle. |
| No timers, streaks, rewards, stars, scores | None. The only count is "Day 3" on a quilt square. Quiet 25 s wiggle of the Help button, once. |
| Next chapter never starts by itself | Each day ends at a resting scene with three equal buttons. After about three days in one sitting, the rest scene says it is a good place to stop, once. |
| Praise the effect | Every `glad` line states what changed ("Thimble is warm and dry"). No "good girl", no "smart". |
| Moral choices real but safe | One real choice in chapters 1 to 5 (section 2.4). Both ways go on; one leaves a visible mark she mends, and mending is a kind act with its own small scene. |

---

## 2. Story bible

### 2.1 People and unicorns

Audrey is the player. She has no lines of her own except the words she chooses at a choice (spoken in her cast voice). Everything else is the narrator (voice F3, speed 0.78) and the cast: Mommy (runs the stable), Daddy (Maple's owner, mends things), Mia (Clover's owner), Hugh (Biscuit's owner). Olivia, Bella, Luke and Tristan stand at the gate in Meadow Day and say nothing. Names, pronouns and hair come from `src/cast.js`.

| Unicorn | Who | Feeling and body language (true horse signals) | What she needs |
|---|---|---|---|
| **Thimble** | A foal, shy | Starts scared: head high, eyes wide with the white showing, nostrils flared, ears stiff and swivelling at every sound, tail clamped, trembling, backed into a corner. Over six days: wary, easy, glad. | To meet your hand first, to be dry, fed and warm; later quiet company in a storm. |
| **Clover** | Mia's young unicorn | Excited: head high, ears pricked forward, soft bright eyes, bouncing, tail flagged high. | A run before anything else. Too bouncy for a shy foal. |
| **Biscuit** | Hugh's round, polite, always hungry unicorn | Leans on the bin, big eyes. A full tummy rumbles and she sits down heavily. | The right amount, little and often. |
| **Maple** | Daddy's old mare | Cross because her near foreleg is stiff: ears pinned flat back (anger or pain, not fear), tail lashes, rests the sore leg on its toe. Ears come forward when she is looked after. | A tidy place where her things are easy to find; patience; she is the calm one in the storm. |
| **Plum** | A felt toy unicorn in the sewing room | Only a doll: button eyes, visible seams. Free play only. | Clothes. |

Facts that are taught are true for horses (unicorns are horses with a horn). The signals follow standard equine behaviour: a **frightened** horse holds its head high, shows the white of its eye, flares its nostrils, swivels stiff ears and clamps its tail; **pinned-flat ears** mean anger or pain; a **relaxed** horse carries its head low, with soft loose ears, a drooping lower lip and a resting hind hoof. ears and tail show feeling; a scared animal needs to sniff your hand first; a wet horse must be dried before a blanket goes on; horses eat small meals often and too much grain gives a tummy ache (colic); fresh water; old horses stiffen; horses are calmed by a steady companion in thunder; a pinwheel quilt block looks the same when turned but not when mirrored.

### 2.2 The six days (chapters)

| Day | Title | Place, time, weather | Mechanic | The one big word | Thimble this day | Square (quilt) |
|---|---|---|---|---|---|---|
| 1 | Rain at the Door | Stable doorway, dusk, rain, lantern | Care sequences, body language | body language | In the far corner. By the end she sleeps and lets you tuck the blanket. | Thimble under a blanket, raindrops |
| 2 | Ribbon Morning | Misty paddock, dawn, mist | Patterns: AB, ABB, ABC, growing, many ways | pattern | At the barn door. She lets you touch her mane; steps one step out. | Her own bunting strip (what she built in "Many ways") |
| 3 | Scoops and Scales | Feed shed, bright noon, sun shafts | Balance, ordering by weight, weights on both pans | balance | Sniffs a scoop at the edge of the shed, then eats one mouthful from your hand. | The sacks in her row order |
| 4 | The Tack Room | Tack room, late afternoon, amber light after rain | Sorting by two facts, a hidden label, choosing how to sort | category | Follows you in and waits behind the door. | The cubby grid with her chosen labels |
| 5 | The Storm Night | Stable, night, thunder and lantern | Symmetry in a quilt: fold, two folds, fold or turn | symmetry | Trembles but does not run; leans her head on your shoulder. | The quilt she finished in "Fold or turn" |
| 6 | Meadow Day | Wide meadow, bright morning, friends at the gate | Capacity: pouring; deduction: heavy apple; conservation | capacity | Trots to you across the whole meadow and puts her nose in your hand. | The pails, and the whole quilt joined |

Unicorn of the day: Thimble (1), Clover (2), Biscuit (3), Maple (4), Thimble with Maple (5), everyone (6).

### 2.3 How the virtue shows in play (never as a lecture)

* **Gentleness**: the care cards are slow things. Stroking (Clover's apology, walking Biscuit, the last stitch) only works when the finger moves slowly: faster than 450 px/s the animal's head lifts a little and the stroke does nothing ("Slow and soft. That is how she likes it."). There is no penalty; the hand lifts and tries again.
* **Responsibility**: she is trusted with the evening care (Mommy: "I think you should look after her"), the right amount of food, the tack room, a night shift in a storm, the water for everyone. Her jobs have consequences that stay on screen: a wet foal shivers until dried; a dropped bunting stays on the ground until it is hung again.
* **Honesty about a mistake** (Day 4) and **staying when it is hard** (Day 5) are chosen, not told.
* **Thimble's trust is only shown in the world**: her place on the screen and her body, never a meter.

### 2.4 The choices (one per day, days 1 to 5)

Each is a full-screen moment with two equal felt cards (picture, words, and her line spoken in Audrey's voice). Neither is "wrong". One leaves a visible gentle consequence which she mends. The choice is saved (`story.choices[day]`) and later lines may refer to it only in the art (a ribbon, a hoofprint), never in scoring.

| Day | Moment | Option A | Option B | Consequence and mending |
|---|---|---|---|---|
| 1 | Thimble in the corner (before the jobs) | Walk up to her | Sit down and wait | A: she backs into the wall, head high, eyes wide; Mommy tells her to make herself small; the same two cards return (mending = choosing to wait). B: one ear turns to her. |
| 2 | Clover tumbles the bunting (after "Ribbons on the fence") | Gently, Clover | Clover, stop that! | B: Clover hides her face, Thimble steps back; a third card appears, "Say sorry and stroke her", a slow stroke on Clover's neck (the gentle stroke rule) mends it: her ears come up. In both, the tumbled flags of the first job lie on the ground until the line `settle` ("You and Mia hang the flags again, side by side.") and they hang again, as she made them. |
| 3 | Biscuit begs (after "Biscuit's portion") | Give one more scoop | Say that is enough | A: her tummy rumbles loudly, she sits; "Walk her slowly" (slow drag of the rope around the yard) mends it. B: she licks your hand. |
| 4 | The paddock latch (after "Brushes and ribbons") | Say: it was me | Say nothing | B: Maple stares, Thimble nudges your elbow, and a card appears, **Tell Mommy now**: she taps it and says it (Audrey's voice). Both end with Daddy's line about checking the latch twice. |
| 5 | Lightning (before the jobs) | Stay with Thimble | Go in and rest | B: a soft whinny calls from the stable and a card appears, **Go back out**: she taps it and runs back; Daddy says Maple kept Thimble company. Both end with Thimble beside her. |

### 2.5 Pacing

* A day is: 4 story cards (about 30 seconds of reading) then the job board. Day 1 and Day 5 put the choice before the jobs; Days 2 to 4 after the first job (the `after` field in `lines.mjs`). Day 6 has no choice and ends with the **final stitch**.
* Jobs come **in story order** the first time through a day. When a given **number** of jobs is done a short "between" line shows Thimble moving (`between` in `lines.mjs`). A job whose start state needs explaining has an `intro` (c2: a leak wets her blanket; c3: Clover shakes rain over her) said when the job opens. The start state of each care job is in the data and follows from the end of the one before.
* The big word of the day is spoken once on the story card and kept on the job board as a stitched label she can tap to hear again.
* End of a day: closing lines, the square is sewn (6 s, skippable by tap), then the **resting scene**: the quilt on a line in the day's evening light, Thimble in her new place, and three equal buttons: **Stay and look** (explore the scene, tap the animals), **Next day**, **Sewing room**. A fourth, **Goodnight** (goes Home), appears only on the pause screen below.
* **Pause**: the third time in one sitting that the resting scene opens (the counter lives in memory, not in the save), the scene shows the two pause lines (`UI.rest.pause`) once. Nothing else changes; the buttons stay equal.
* No chapter starts by itself. "Next day" opens that day's first story card.
* **The ending (Day 6)**: after "Share the barrel", Thimble trots to Audrey; Mommy says her line; the **final stitch**: the quilt (six squares) is shown, and Audrey draws a running stitch along the last open seam with a finger (any speed, forgiving, 3 thread colours: raspberry, teal, marigold; the colour is saved and the seam stays that colour in the quilt forever). Then "Six days. Six squares. One quilt." After that the resting scene appears with **Stay and look**, **The days** (the list of finished days, each replayable), **Sewing room**. The story is not over for her: all job boards stay open for replay.

### 2.6 Every line

All lines are in `docs/design/lines.mjs` (checked by `lines-check.mjs`: 12 words at most, every speaker known). The generated block below is the same content in reading order, for reviewers. The longest spoken line is 74 characters (`s3-three-sacks.glad`): text holders must fit **two lines of 74 characters at 26 px** at every viewport.

<!-- BEGIN:script -->

#### Day 1: Rain at the Door

*Stable doorway, dusk, rain.* Big word: **body language** (How a body says what it feels, without words.)

**Story cards**

1. scene `c1-roof`
   - **Narrator**: It is evening, and rain taps the stable roof.
2. scene `c1-door`
   - **Mommy**: Audrey, come and see. A young unicorn was left at our door.
3. scene `c1-foal`
   - **Narrator**: She is wet through, and she is shaking.
   - **Mommy**: She is frightened. I think you should look after her.
4. scene `c1-tag`
   - **Narrator**: A tag on her halter says Thimble.
5. scene `c1-mia`
   - **Mia**: I heard about the new unicorn. This is Clover. She is bouncy.

**Choice** (before the jobs, scene `c1-corner`)

- **Narrator**: Thimble is in the far corner. What do you do?
- Option **Walk up to her** (she says: "I will go to her."), leads to the mending card "wait"
  - **Narrator**: Thimble backs into the wall, head high, eyes wide.
  - **Mommy**: Too fast and too tall. Try making yourself small.
- Option **Sit down and wait** (she says: "I will sit and wait.")
  - **Narrator**: You sit still. One ear turns toward you.
  - **Mommy**: That helped. Waiting is a way of asking.

**Between jobs** (when this number of jobs is done)
- after 1: **Narrator**: Thimble's ears turn to follow you.
- after 2: **Narrator**: Thimble is less afraid. She watches your hands.

**Closing**
- **Narrator**: Thimble sleeps. Her ears are soft and her tail is loose.
- **Mommy**: Goodnight, little one. You were gentle with her, Audrey.

**Square caption**: Day one. Thimble.

**Jobs**

- `c1-hello` **Say hello**
  - says: Thimble is cold and scared. Help her, one step at a time.
  - when solved: Thimble is warm and dry. She is watching you.
  - help: 1 "Look at her ears and her tail." / 2 "She wants to sniff your hand first." / 3 "Watch my hand. I will show you one step."
- `c2-tells` **What she needs**
  - says: Watch her body. It tells you what she needs.
  - on entry: Later, a leak wets her blanket. She wakes cold, hungry and thirsty.
  - when solved: Thimble is asleep. Her ears are soft and low.
  - help: 1 "Is she shivering? Is she looking at something?" / 2 "She shivers, her tummy grumbles, and she eyes the bucket." / 3 "Watch my hand. I will show you one step."
- `c3-two` **Two at the door**
  - says: Clover is bouncing and Thimble is frightened. Who needs help first?
  - on entry: Clover shakes rain over sleeping Thimble. She wakes wet and hungry.
  - when solved: Both are calm now. Clover is clean and Thimble sleeps.
  - help: 1 "Watch Thimble when Clover bounces." / 2 "Calm the bouncy one first. A run will help." / 3 "Watch my hand. I will show you one step."

#### Day 2: Ribbon Morning

*Misty paddock, dawn, mist.* Big word: **pattern** (Something that repeats, again and again.)

**Story cards**

1. scene `c2-mist`
   - **Narrator**: Morning comes slowly, wrapped in mist.
2. scene `c2-door`
   - **Narrator**: Thimble watches from the barn door. She will not come out.
3. scene `c2-mia`
   - **Mia**: Clover loves ribbons. Let us hang some for Thimble.
4. scene `c2-fence`
   - **Narrator**: A pattern is something that repeats.
   - **Narrator**: Thimble likes things she can count on.

**Choice** (after 1 job, scene `c2-tumble`)

- **Narrator**: Clover leaps through the bunting. The flags fall. What do you say?
- Option **Gently, Clover** (she says: "Gently, Clover. Let us hang them again.")
  - **Narrator**: Clover blows out a big breath. Her ears come up.
  - **Mia**: She understands you.
- Option **Clover, stop that!** (she says: "Clover, stop that!"), leads to the mending card "sorry"
  - **Narrator**: Your voice was sharp. Clover hides her face. Thimble steps back.
  - **Mia**: She was only happy. She did not mean it.
- Mending card **Say sorry and stroke her** (she says: "I am sorry, Clover.")
  - **Narrator**: You stroke her neck, slow and soft. Her ears come up again.
- Then, whichever she chose: **Narrator**: You and Mia hang the flags again, side by side.

**Between jobs** (when this number of jobs is done)
- after 2: **Narrator**: The sun climbs. The mist begins to lift.

**Closing**
- **Narrator**: Thimble takes one step out into the morning.
- **Mia**: Look! She likes our pattern.

**Square caption**: Day two. Clover came to visit.

**Jobs**

- `p1-over-under` **Ribbons on the fence**
  - says: Find the group that repeats. / Hang the flags to keep it going.
  - when solved: The pattern keeps going. Thimble watches every flag.
  - help: 1 "Say the colours out loud, one by one." / 2 "Find where the group starts again." / 3 "Watch my hand. I will show you one step."
- `p2-three-colours` **Three colours**
  - says: This group has three colours. Four flags are missing.
  - when solved: Raspberry, teal, marigold, again and again.
  - help: 1 "Look for the group of three." / 2 "Look at both sides of the hole." / 3 "Watch my hand. I will show you one step."
- `p3-growing` **Thimble's braid**
  - says: This pattern grows. Each group is one longer.
  - on entry: Thimble steps to the door. She lets you touch her mane.
  - when solved: Thimble lets you tie the last bead. She does not pull away.
  - help: 1 "Count the beads in each group." / 2 "One, two, three, four. The next group has five." / 3 "Watch my hand. I will show you one step."
- `p4-ways` **Many ways**
  - says: Use all nine flags. Make a pattern that repeats.
  - when solved: That works. There are other ways. Do you want to find them?
  - help: 1 "You have five raspberry and four teal." / 2 "Try raspberry, teal. Then try two of each." / 3 "Watch my hand. I will show you one step."
  - more: There is another way. Look again?
  - all: You found every way. Three patterns from the same flags.

#### Day 3: Scoops and Scales

*Feed shed, noon, sun.* Big word: **balance** (A scale is level when both pans weigh the same.)

**Story cards**

1. scene `c3-sun`
   - **Narrator**: Noon sun pours into the feed shed.
2. scene `c3-hugh`
   - **Hugh**: This is Biscuit. She is always hungry.
3. scene `c3-bin`
   - **Mommy**: Each unicorn needs a different amount. A young one needs little.
4. scene `c3-scale`
   - **Narrator**: A scale is level when both pans weigh the same.

**Choice** (after 1 job, scene `c3-begs`)

- **Narrator**: Biscuit gazes at the bin with big round eyes. One more scoop?
- Option **Give one more scoop** (she says: "Just one more."), leads to the mending card "walk"
  - **Narrator**: Biscuit gobbles it. Then her tummy rumbles loudly.
  - **Mommy**: Too much gives a tummy ache. A slow walk helps.
- Option **Say that is enough** (she says: "That is enough for now, Biscuit.")
  - **Narrator**: Biscuit sighs, then licks your hand.
  - **Hugh**: Small meals now, more later. That is how horses eat.
- Mending card **Walk her slowly** (she says: "Come on, Biscuit. Slowly.")
  - **Narrator**: You walk Biscuit round the yard, slowly. Her tummy settles.

**Between jobs** (when this number of jobs is done)
- after 1: **Narrator**: At the edge of the shed, Thimble sniffs a scoop.

**Closing**
- **Mommy**: The right amount is a way of caring.
- **Narrator**: Thimble eats from the bucket you hold. Just one mouthful.

**Square caption**: Day three. Biscuit's lunch.

**Jobs**

- `s1-level` **Biscuit's portion**
  - says: Biscuit's morning sack holds eight scoops. Make the scale level.
  - when solved: Level. Biscuit's meal is just right.
  - help: 1 "Level means both pans weigh the same." / 2 "Which sacks add up to eight?" / 3 "Three and five make eight. Try those."
- `s2-order` **Sacks in a row**
  - says: Put the four sacks in a row, lightest first. / Mommy will load the heaviest at the bottom.
  - when solved: Lightest to heaviest. The lightest sack is Thimble's.
  - help: 1 "Put two sacks on the scale. The low pan is heavier." / 2 "Find the lightest one first." / 3 "Watch my hand. I will show you one step."
- `s3-three-sacks` **Three sacks**
  - says: Weigh each sack with the three and five weights. / Then give it to the unicorn who needs it.
  - when solved: Each unicorn gets what she needs. Thimble one, Clover four, Biscuit seven.
  - help: 1 "Weights can go on both pans." / 2 "Put the sack and a weight on one side." / 3 "Watch my hand. I will show you one step."
  - weighed: Level. That sack holds one scoop. / Level. That sack holds four scoops. / Level. That sack holds seven scoops.
  - early: Weigh it first, so we know.

#### Day 4: The Tack Room

*Tack room, afternoon, clearing.* Big word: **category** (A group of things that are alike in one way.)

**Story cards**

1. scene `c4-light`
   - **Narrator**: Afternoon light slants into the tack room.
2. scene `c4-maple`
   - **Daddy**: This is Maple. She is old, and her leg is stiff.
3. scene `c4-ears`
   - **Narrator**: Maple's ears are back. She is cross because it hurts.
4. scene `c4-hooks`
   - **Daddy**: Everything of hers has a place, so I can find it fast.
   - **Narrator**: A category is a group of things alike in one way.

**Choice** (after 1 job, scene `c4-gate`)

- **Mommy**: The paddock latch was open this morning. Do you know why?
- Option **Say: it was me** (she says: "It was me. I forgot the latch.")
  - **Mommy**: Thank you for telling me. Now we can fix it.
- Option **Say nothing**, leads to the mending card "tell"
  - **Narrator**: Maple stares at you. Thimble nudges your elbow.
- Mending card **Tell Mommy now** (she says: "It was me. I forgot the latch.")
  - **Mommy**: Telling late is better than never. Nobody wandered out this time.
- Then, whichever she chose: **Daddy**: Check it twice. That is how we keep them safe.

**Between jobs** (when this number of jobs is done)
- after 1: **Narrator**: Thimble follows you in and waits behind the door.

**Closing**
- **Daddy**: A tidy room is a kind of care.
- **Narrator**: Maple's ears come forward. She nudges the new brush with her nose.

**Square caption**: Day four. Maple's tack room.

**Jobs**

- `t1-tidy-four` **Brushes and ribbons**
  - says: Each cubby has two labels. Put each thing in its cubby.
  - when solved: Everything is in its place.
  - help: 1 "Look at the colour and at the picture." / 2 "This cubby is Clover's, and holds brushes." / 3 "Watch my hand. I will show you one step."
- `t2-hidden-label` **The covered label**
  - says: One label is covered. Work out what belongs in that row.
  - when solved: Ribbons! The cover lifts. Everything is in its place.
  - help: 1 "What do the things already in that row share?" / 2 "Both are ribbons. What is the missing label?" / 3 "Watch my hand. I will show you one step."
- `t3-make-labels` **Two ways to sort**
  - says: Choose two labels so each cubby holds one thing.
  - when solved: That works. There are other ways too.
  - help: 1 "Every thing has three facts: whose, what, and its stitch." / 2 "Try whose and what. Then try other pairs." / 3 "Watch my hand. I will show you one step."
  - more: Another pair works too. Want to find it?

#### Day 5: The Storm Night

*Stable at night, night, storm.* Big word: **symmetry** (The same on both sides of a fold.)

**Story cards**

1. scene `c5-dark`
   - **Narrator**: Night falls. Far away, thunder rolls.
2. scene `c5-lantern`
   - **Daddy**: A big storm is coming. We will keep the stable warm.
3. scene `c5-maple`
   - **Narrator**: Thimble trembles, but Maple stands close beside her.
   - **Mommy**: Old friends help us be brave.
4. scene `c5-quilt`
   - **Narrator**: Her old blanket is torn. You will sew a new one.
   - **Narrator**: Symmetry means the same on both sides of a fold.

**Choice** (before the jobs, scene `c5-flash`)

- **Daddy**: Lightning is close. You may go in and rest. Or stay.
- Option **Stay with Thimble** (she says: "I will stay with Thimble.")
  - **Narrator**: You stay. Thimble leans her whole head on your shoulder.
- Option **Go in and rest** (she says: "I will go in and rest."), leads to the mending card "back"
  - **Narrator**: You go in. Through the window, you see the lantern glow.
  - **Narrator**: A soft whinny calls from the stable.
- Mending card **Go back out** (she says: "I am coming, Thimble.")
  - **Narrator**: You hurry back. Thimble leans on you.
  - **Daddy**: Maple kept her company until you came.

**Between jobs** (when this number of jobs is done)
- after 1: **Narrator**: The thunder is nearer. Thimble does not run. She waits for you.

**Closing**
- **Narrator**: The storm passes. Thimble sleeps under the new quilt.
- **Mommy**: You stayed calm, so she could stay calm.

**Square caption**: Day five. The storm quilt.

**Jobs**

- `q1-fold-in-half` **Thimble's quilt**
  - says: Make the right side match the left, like a mirror.
  - when solved: Fold it. Every patch meets its twin.
  - help: 1 "Fold the quilt. See which patches do not meet." / 2 "Each patch on the right needs its twin from the left." / 3 "Watch my hand. I will show you one step."
- `q2-two-folds` **Two folds**
  - says: Now fold two ways. Turn each triangle patch to fit.
  - when solved: Folded either way, the quilt matches.
  - help: 1 "Fold across, then fold down." / 2 "Turn a triangle patch until its colours meet its twin." / 3 "Watch my hand. I will show you one step."
- `q3-fold-or-turn` **Fold or turn**
  - says: Finish the quilt so a fold or a half turn matches.
  - when solved: A fold and a turn are different. Both are symmetry.
  - help: 1 "Try folding along the line. Try turning it halfway." / 2 "Pick one: mirror the top, or turn it upside down." / 3 "Watch my hand. I will show you one step."
  - more: The other finish works too. Want to find it?

#### Day 6: Meadow Day

*Wide meadow, morning, bright.* Big word: **capacity** (How much a pail can hold.)

**Story cards**

1. scene `c6-meadow`
   - **Narrator**: After the storm, the meadow is washed and bright.
2. scene `c6-pump`
   - **Mommy**: The pump broke in the night. We must carry water.
3. scene `c6-friends`
   - **Daddy**: Friends are coming to see Thimble. Everyone needs a drink.
4. scene `c6-pails`
   - **Narrator**: A pail's capacity is how much it can hold.

**Choice**: none (the final stitch instead).

**Between jobs** (when this number of jobs is done)
- after 1: **Narrator**: Thimble walks to the gate by herself.

**Closing**
- **Narrator**: Thimble trots to you across the whole meadow.
- **Narrator**: She puts her nose into your hand.
- **Mommy**: Look how far she has come. And so have you.
- **Final stitch**: Choose a thread for the last stitch. Then: "Six days. Six squares. One quilt."

**Square caption**: Day six. Meadow Day.

**Jobs**

- `r1-five-and-three` **Four from five and three**
  - says: Fetch exactly four cups with a five pail and a three pail.
  - when solved: Four cups, exactly. Thimble drinks without spilling.
  - help: 1 "Pour from one pail into another until it is full." / 2 "Fill the five. Pour into the three. What is left?" / 3 "Watch. I will show you the next pour."
- `r2-heavy-apple` **The heavy apple**
  - says: One apple is heavier. Find it using the scale only twice.
  - when solved: That one! Thimble takes it from your hand, gently.
  - help: 1 "Nine apples. Three things can happen: left, right, level." / 2 "Put three against three. The tilt tells you a lot." / 3 "Weigh three against three. Then one against one."
  - rest: The scale needs a rest. Try again with fresh weighings.
  - unsure: Thimble only takes an apple you are sure of.
- `r3-share-the-barrel` **Share the barrel**
  - says: Thimble and Maple each need four cups. Pour, but never spill.
  - when solved: Four and four. Nothing spilled, nothing lost.
  - help: 1 "Pour from the big barrel first. Nothing may be spilled." / 2 "Fill the five from the barrel. Pour five into three." / 3 "Watch. I will show you the next pour."


<!-- END:script -->

---

## 3. Core interaction, feedback, control of error, hints

### 3.1 One way to move things: drag or tap-tap

Every piece she moves (care card, flag, bead, sack, label, item, patch, pail, apple) uses one pick-and-place machine (`input/pick.js`). Pieces are at least 72 px; tap targets never under 64 px.

1. **Drag**: pointer down on a piece lifts it (scale 1.08, softer shadow offset +6 px, `pluck` sound). It follows the finger with 0 lag (set `transform` directly, no tween). Valid targets within **max(56 px, 0.08 x min(width, height))** of the piece centre get a stitched dashed ring, the nearest one is brighter. Release over the nearest valid target: it settles with a 150 ms spring and a `sew` sound. Release anywhere else: it returns along a 250 ms arc, no sound but a faint `whisp`.
2. **Tap-tap**: a quick tap (less than 10 px of movement, less than 400 ms) selects the piece: it bobs gently and wears a dashed ring, and the valid targets pulse once. A tap on a target moves the piece there along an arc (250 ms). A tap on the same piece, or on empty space, drops the selection. No mode button: the finger decides.
3. **Pick up again**: a placed piece (not a locked one) can be dragged out or tapped to select, and put somewhere else, or dropped on the tray to put it back.
4. **Hold-still rule for strokes** (Clover, Biscuit, the last stitch, the sorry): a stroke is a drag on a body. Speed is measured over the last 120 ms; at or under 450 px/s it counts as "slow and soft" and progresses a stroke meter (visible only as the animal relaxing: ears, breath), over 450 px/s the animal's head lifts and its ears swivel and nothing progresses. The hand never "fails": lifting the finger keeps what was done.
5. **Two fingers** do nothing special; a second finger is ignored while one drag is live (but never blocks Home, Help, Undo).
6. **Keyboard and switch control** (aria): every piece and target is a `button` in a sensible order; Enter picks, Enter places; the arrow keys move between targets; the same state machine runs.
7. Use `bindPress` (`src/press.js`) for plain buttons, and `hushPointers(600)` whenever a screen opens under a finger, as the old game did (`OVERLAY_QUIET_MS`).
8. Pointer capture on the dragged piece; `touch-action: none` on the stage; `pointercancel` returns the piece home.

### 3.2 Care: the rules of a foal

Care is a tiny rule world, the same in every care puzzle, so what she learns on Day 1 holds on Day 5. The reference engine is `careApply` in `verify.mjs`. Each unicorn has a set of facts. **Trust** is exactly one of `scared`, `wary`, `easy`.

| Card | Effect | "Not yet" when |
|---|---|---|
| Your hand | scared becomes wary; wary becomes easy; easy stays | never |
| Towel | removes `wet` | scared |
| Apple | removes `hungry` | scared |
| Water | removes `thirsty` | scared |
| Blanket | adds `warm` | scared, or wet (a damp blanket chills) |
| Hum | adds `asleep` | scared; wet, hungry or thirsty; not warm |
| Brush | removes `muddy` | not easy; or excited |
| Run | removes `excited` | no (if not excited: "She does not need that now") |

Rules around the cards: a card the unicorn does not need has no effect and is not a mistake ("noeffect": she politely turns her head; the card goes home); an asleep unicorn ignores everything; in `c3-two` Thimble cannot be helped while Clover is `excited` ("loud"), and each unicorn accepts only its own cards (`uses` in the data). Every reachable state can still reach the goal (verified: "no dead ends"), so there is nothing to lose.

The goal is never shown as a checklist. She sees it: shivering stops, the tummy stops rumbling, the blanket is on, the eyes close.

### 3.3 Feedback: what the world does

| Event | World | Sound | Words |
|---|---|---|---|
| Piece accepted | settles with a small bounce, a stitch knot appears | `sew` | none |
| Piece refused ("not yet") | goes home; the *material* reacts (table 3.4) | faint `whisp` | the first time per reason per puzzle: one `CARE_NOT_YET` style line, otherwise none |
| Step in care succeeds | unicorn changes pose over 0.8 s | `pleased-<card>` | the `CARE_PLEASED` line, shown in the text strip |
| Whole puzzle solved | the world changes (section 4 "Solved moment") | `solved` chime | the `glad` line, spoken |
| Hint | glow, text, helper hand | none | the hint line |

Never: red, a cross, a buzzer, a shaking screen, a lives or score counter, a "wrong" word. "Not yet" is the only negative word, and mostly there are no words at all because the animal or the material shows it.

### 3.4 Control of error: how each material shows it

| Puzzle type | What is wrong looks like | What the player can read from it |
|---|---|---|
| Care | The unicorn flinches back (head jerks up, the white of the eye shows, ears snap toward the card, tail clamps, one step back, 0.8 s) and recovers; the card goes home | Which fact stopped the card: scared (she keeps backing), wet (shivering continues), hungry (head toward basket) |
| Bunting, braid | The thread under the first flag that breaks the pattern droops into a slack loop and that flag tilts 6 degrees. Fix it and the thread pulls taut and glints. | Exactly where the pattern stops repeating |
| Scale (level) | The pans tilt in proportion to the difference (up to 14 degrees); the heavier side sinks | By how much and which way |
| Scale (order) | Direction only | Which of two is heavier |
| Cubbies | The item sits crooked on its hook for 1 s, then slides back. The header that does not match pulses (column header if whose is wrong, row header if kind is wrong; both if both). A covered header's cover pulses. | Which of the two facts is wrong |
| Quilt | Tapping **Fold** folds the quilt along its line: matching patches lie perfectly on each other and their stitch knots glint; mismatching ones show both colours as stripes over each other. | Which cells differ |
| Pour | A pail never overflows: pouring stops when the target is full or the source is empty; the amount moved is shown in the pail | The leftover, which is the point |
| Apples | Tilt direction only; a wrong guess: Thimble sniffs it and turns away | What the scale said |

### 3.5 Hint ladder (no penalty, no count kept)

The Help button (a felt thimble, 84 px, top-right under the sound toggle) is on every puzzle. Each press climbs one rung; the rung drops back to 0 as soon as she makes real progress (a placement that is accepted, or the step a hint just made).

| Rung | What happens | Spoken |
|---|---|---|
| 1 Look here | A dashed marigold running-stitch ring pulses around the region that matters (`focus` from the solver), for 4 s. In care, Thimble's ears flick toward the card or the need. | `hints[0]` |
| 2 A partial step | The ring moves to the exact piece and the exact target; the text strip shows `hints[1]`. | `hints[1]` |
| 3 Show me | Mommy's felt hand (a hand sprite sliding in from the right edge) performs that single step slowly (700 ms) and it counts as done. | `hints[2]` |

**The next step is computed from the state she has now, never from the stored solution from the start.** Each type has a `next(state)` solver, all of them reference-implemented or specified here:

| Type | `next(state)` returns the single best step |
|---|---|
| care | `careNext(puzzle, facts)` in `verify.mjs` (breadth-first search over (card, unicorn) from the current facts; proven for every reachable state of c1 to c3) |
| bunting, braid | The first hole whose letter is fixed by the answer (`expect`), left to right. For `p4-ways`: among `solutions` pick the one with the fewest mismatches with what she has placed (ties: list order); hint the next hole of it, or, if a placed flag disagrees with every solution, hint lifting the first disagreeing flag. |
| scale-level | The solution set `[left, right]` that shares the most sacks with the pans; hint the first missing sack (or the first sack in the way). |
| scale-order | The adjacent pair in her current row whose order has never been compared (a stored comparison log is kept in the snapshot); if all adjacent pairs are known, hint the first pair out of order. |
| scale-weigh | The first sack not yet weighed; the weights from `solutions[sack]`, one at a time. |
| cubbies | The first item not on its `solution` cell (t1, t2); for t3 the first missing tag from the family closest to her tags (tie: `solution`), then items. |
| quilt | Q1 and Q2: the first empty cell in reading order with its patch and rotation from `solutionGrid`; a wrongly placed patch is hinted first ("lift this"). Q3: the finish (mirror or half turn) most consistent with what she has placed (tie: mirror). |
| pour | Breadth-first search from the current amounts to the goal (`pourMoves`, `pourApply` in `verify.mjs`). |
| apples | A candidate set is kept from her weighings (weigh 3 vs 3 first; then 1 vs 1 inside the group); hint is the next weighing, then the apple to name. |

**The quiet wiggle**: after 25 s with no pointer input in a puzzle, the Help thimble tilts 6 degrees and back once (600 ms), then never again until she has acted and then been idle again. No sound, no text.

### 3.6 Undo, start over, and reloading

* **Undo** (64 px, in the left column under Home; bottom-left on a phone) steps back one placement, 50 deep, in every puzzle. In care, undo restores the facts and the pose. In pour, it restores the amounts.
* **Start over** (a smaller felt button, 64 px, under Undo) returns the puzzle to its first state after a small confirm card with a picture and a spoken line ("Start over? Your pieces go back to the start.") with two equal buttons.
* Every accepted action writes `puzzle.snap` (section 8). On reload, **Continue** restores the same puzzle with the same pieces and the same unicorn pose (settled, not animated).
* A solved puzzle is recorded (`story.done[id] += 1`) before any animation, so closing the tab during the glad moment loses nothing.

### 3.7 Reading and speech

* Every instruction and story line is shown (Andika 26 px, ink on a cream felt strip) and spoken with `createVoice({ audio, game: 'unicorn-stable' })`. Tapping the strip or the speaker button repeats it.
* **No step waits for speech.** `voice.speak()` is fire and forget. A story card has a **Next** button (96 px, bottom-right) that is active at once; it cancels the current voice. A job starts when the card is tapped, not when the line ends. The gate blocks the voice model, so the system voice or silence must still play the whole game.
* `voice.prepare()` the next three lines when a card opens.
* Voice and sound have separate toggles (top-right, 64 px): voice off shows the text only; sound off mutes the felt sounds and the ambient bed. Both persist in `settings`.
* Lines that carry a unicorn's name are spoken exactly as written (Thimble, Clover, Biscuit, Maple, Plum need no respelling).
* `aria-live="polite"` on the text strip.

---

## 4. The puzzles

Nineteen puzzles in six days. Difficulty 1 (a 4-year-old can) to 10 (an adult stops and thinks). The numbers in the data are real: `node docs/design/verify.mjs` proves each one, and proves that care has no dead ends. All of them offer Undo, Start over, Help.

<!-- BEGIN:puzzles -->

#### Day 1: Rain at the Door (body language)

**`c1-hello`: Say hello**. Type `care`, difficulty **1** of 10.

*The one new idea*: A scared foal must meet your hand before anything else.

```
unicorns: {"thimble":["scared","wet"]}
cards: ["hand","towel","apple","blanket","hum"]
goal: [["thimble","warm"],["thimble","!wet"]]
solution: [["hand","thimble"],["towel","thimble"],["blanket","thimble"]]
```

**`c2-tells`: What she needs**. Type `care`, difficulty **2** of 10.

*The one new idea*: Needs are not listed. Her body shows them: shivering, tummy, bucket. She trusts you a little now (wary).

```
unicorns: {"thimble":["wary","wet","hungry","thirsty"]}
cards: ["hand","towel","apple","water","brush","blanket","hum"]
goal: [["thimble","asleep"]]
solution: [["towel","thimble"],["apple","thimble"],["water","thimble"],["blanket","thimble"],["hum","thimble"]]
```

**`c3-two`: Two at the door**. Type `care`, difficulty **3** of 10.

*The one new idea*: Two unicorns, two kinds of need. A bouncing friend frightens a shy one: help the loud one first.

```
unicorns: {"thimble":["wary","wet","hungry"],"clover":["easy","excited","muddy"]}
loud: {"source":"clover","fact":"excited","blocks":"thimble"}
uses: {"thimble":["hand","towel","apple","blanket","hum"],"clover":["run","brush"]}
cards: ["hand","towel","apple","blanket","hum","run","brush"]
goal: [["thimble","asleep"],["clover","!muddy"]]
solution: [["run","clover"],["towel","thimble"],["apple","thimble"],["blanket","thimble"],["hum","thimble"],["brush","clover"]]
```

#### Day 2: Ribbon Morning (pattern)

**`p1-over-under`: Ribbons on the fence**. Type `bunting`, difficulty **2** of 10.

*The one new idea*: A pattern is a short group that repeats. Find the group, then keep going.

```
lines: [{"surface":"bunting","slots":"RTRTRT....","expect":"RTRTRTRTRT"},{"surface":"bunting","slots":"RTTRTTR...","expect":"RTTRTTRTTR"}]
basket: {"R":99,"T":99}
```

**`p2-three-colours`: Three colours**. Type `bunting`, difficulty **3** of 10.

*The one new idea*: A group can have three kinds. A hole in the middle is solved by the group on both sides.

```
lines: [{"surface":"bunting","slots":"RTMR..R.M.TM","expect":"RTMRTMRTMRTM"}]
basket: {"R":99,"T":99,"M":99}
```

**`p3-growing`: Thimble's braid**. Type `braid`, difficulty **4** of 10.

*The one new idea*: A pattern can grow: each group is one longer than the one before.

```
lines: [{"surface":"braid","slots":"RTTRRR.TTT..R..","expect":"RTTRRRTTTTRRRRR"}]
basket: {"R":99,"T":99}
```

**`p4-ways`: Many ways**. Type `bunting`, difficulty **5** of 10.

*The one new idea*: The same flags can make different patterns. Use every flag; every repeating pattern counts.

```
lines: [{"surface":"bunting","slots":".........","periodic":{"maxPeriod":4,"minPeriod":2}}]
basket: {"R":5,"T":4}
useAll: true
solutions: ["RTRTRTRTR","RRTTRRTTR","RTTRRTTRR"]
```

#### Day 3: Scoops and Scales (balance)

**`s1-level`: Biscuit's portion**. Type `scale-level`, difficulty **3** of 10.

*The one new idea*: Level means both pans weigh the same. Many sacks can make the same weight.

```
sealed: {"left":[8]}
shelf: [1,2,3,5]
goal: "level"
solutions: [[[],[3,5]],[[],[1,2,5]]]
```

**`s2-order`: Sacks in a row**. Type `scale-order`, difficulty **5** of 10.

*The one new idea*: You can find out which is heavier without knowing any numbers: compare, then line up.

```
hidden: [3,7,5,2]
goal: "ascending"
solution: [3,0,2,1]
```

**`s3-three-sacks`: Three sacks**. Type `scale-weigh`, difficulty **6** of 10.

*The one new idea*: Weights can go on both pans. The difference is what counts. A balanced scale tells you a weight you could not see.

```
shelf: [3,3,3,5,5]
sacks: [{"id":"x","w":7},{"id":"y","w":1},{"id":"z","w":4}]
needs: {"thimble":1,"clover":4,"biscuit":7}
goal: "weigh-then-give"
solutions: {"x":[[3],[5,5]],"y":[[5],[3,3]],"z":[[5],[3,3,3]]}
```

#### Day 4: The Tack Room (category)

**`t1-tidy-four`: Brushes and ribbons**. Type `cubbies`, difficulty **3** of 10.

*The one new idea*: Every thing has two facts: whose it is and what it is. A cubby needs both to match.

```
cols: {"attr":"whose","values":["L","R"]}
rows: {"attr":"kind","values":["brush","ribbon"]}
items: [{"id":"a","whose":"L","kind":"brush"},{"id":"b","whose":"R","kind":"brush"},{"id":"c","whose":"L","kind":"ribbon"},{"id":"d","whose":"R","kind":"ribbon"}]
placed: {}
hidden: []
solution: {"a":[0,0],"b":[0,1],"c":[1,0],"d":[1,1]}
```

**`t2-hidden-label`: The covered label**. Type `cubbies`, difficulty **5** of 10.

*The one new idea*: A covered label can be worked out from what already sits in its row.

```
cols: {"attr":"whose","values":["L","R","T"]}
rows: {"attr":"kind","values":["brush","blanket","ribbon"]}
items: [{"id":"a","whose":"L","kind":"brush"},{"id":"b","whose":"R","kind":"brush"},{"id":"c","whose":"T","kind":"brush"},{"id":"d","whose":"L","kind":"blanket"},{"id":"e","whose":"R","kind":"blanket"},{"id":"f","whose":"T","kind":"blanket"},{"id":"g","whose":"L","kind":"ribbon"},{"id":"h","whose":"R","kind":"ribbon"},{"id":"i","whose":"T","kind":"ribbon"}]
placed: {"g":[2,0],"i":[2,2]}
hidden: [{"axis":"row","index":2}]
solution: {"a":[0,0],"b":[0,1],"c":[0,2],"d":[1,0],"e":[1,1],"f":[1,2],"g":[2,0],"h":[2,1],"i":[2,2]}
```

**`t3-make-labels`: Two ways to sort**. Type `cubbies-free`, difficulty **7** of 10.

*The one new idea*: There is more than one good way to sort. Choose two labels so each cubby holds exactly one thing.

```
items: [{"id":"a","whose":"L","kind":"brush","trim":"running"},{"id":"b","whose":"L","kind":"blanket","trim":"blanket-stitch"},{"id":"c","whose":"L","kind":"ribbon","trim":"cross"},{"id":"d","whose":"R","kind":"brush","trim":"blanket-stitch"},{"id":"e","whose":"R","kind":"blanket","trim":"cross"},{"id":"f","whose":"R","kind":"ribbon","trim":"running"},{"id":"g","whose":"T","kind":"brush","trim":"cross"},{"id":"h","whose":"T","kind":"blanket","trim":"running"},{"id":"i","whose":"T","kind":"ribbon","trim":"blanket-stitch"}]
tags: {"whose":["L","R","T"],"kind":["brush","blanket","ribbon"],"trim":["running","blanket-stitch","cross"]}
families: 6
solution: {"rowAttr":"kind","colAttr":"whose","rowTags":["brush","blanket","ribbon"],"colTags":["L","R","T"]}
```

#### Day 5: The Storm Night (symmetry)

**`q1-fold-in-half`: Thimble's quilt**. Type `quilt`, difficulty **4** of 10.

*The one new idea*: Symmetry: one side is the other side seen in a mirror. The fold shows if they match.

```
cols: 4
rows: 3
axes: ["v"]
given: [[0,0,"RRRR"],[0,1,"TTTT"],[1,0,"MMMM"],[1,1,"RRRR"],[2,0,"TTTT"],[2,1,"LLLL"]]
basket: ["TTTT","RRRR","RRRR","MMMM","LLLL","TTTT"]
rotate: false
solutionGrid: [["RRRR","TTTT","TTTT","RRRR"],["MMMM","RRRR","RRRR","MMMM"],["TTTT","LLLL","LLLL","TTTT"]]
```

**`q2-two-folds`: Two folds**. Type `quilt`, difficulty **6** of 10.

*The one new idea*: Two folds at once. Patches have a turn: a mirrored triangle patch is the same patch turned.

```
cols: 4
rows: 4
axes: ["v","h"]
given: [[0,0,"RRLL"],[0,1,"MMMM"],[1,0,"TLTL"],[1,1,"TTMM"]]
rotate: true
basket: ["MMMM","RLLR","TMMT","TLTL","TLTL","MTTM","MMTT","TLTL","LRRL","MMMM","MMMM","LLRR"]
solutionGrid: [["RRLL","MMMM","MMMM","RLLR"],["TLTL","TTMM","TMMT","TLTL"],["TLTL","MTTM","MMTT","TLTL"],["LRRL","MMMM","MMMM","LLRR"]]
```

**`q3-fold-or-turn`: Fold or turn**. Type `quilt`, difficulty **8** of 10.

*The one new idea*: A mirror and a half-turn are different symmetries. The same patches can finish the quilt either way.

```
cols: 4
rows: 4
axes: ["h-or-half-turn"]
rotate: true
given: [[0,0,"LTTL"],[0,1,"MMRR"],[0,2,"RRRR"],[0,3,"TTLL"],[1,0,"TLLT"],[1,1,"LRRL"],[1,2,"TTLL"],[1,3,"RRLL"]]
basket: ["LLTT","RRLL","LTTL","LRRL","TTLL","RMMR","RRRR","LTTL"]
solutionGrid: {"mirror":[["LTTL","MMRR","RRRR","TTLL"],["TLLT","LRRL","TTLL","RRLL"],["LLTT","RRLL","LTTL","LRRL"],["TTLL","RMMR","RRRR","LTTL"]],"halfTurn":[["LTTL","MMRR","RRRR","TTLL"],["TLLT","LRRL","TTLL","RRLL"],["LLRR","LLTT","RLLR","LTTL"],["LLTT","RRRR","RRMM","TLLT"]]}
```

#### Day 6: Meadow Day (capacity)

**`r1-five-and-three`: Four from five and three**. Type `pour`, difficulty **7** of 10.

*The one new idea*: A pail is a measure. Pouring until one is full or empty leaves a leftover you can use.

```
caps: [5,3]
start: [0,0]
well: true
goal: {"anyEquals":4}
solution: [["fill",0],["pour",0,1],["empty",1],["pour",0,1],["fill",0],["pour",0,1]]
```

**`r2-heavy-apple`: The heavy apple**. Type `apples`, difficulty **9** of 10.

*The one new idea*: Three outcomes (left, right, level) can find one in nine in only two weighings.

```
count: 9
heavy: 5
weighingsPerTry: 2
strategy: {"first":[[0,1,2],[3,4,5]],"groups":[[0,1,2],[3,4,5],[6,7,8]]}
```

**`r3-share-the-barrel`: Share the barrel**. Type `pour`, difficulty **10** of 10.

*The one new idea*: No water can be added or lost: only moved. Share exactly half with only three pails.

```
caps: [8,5,3]
start: [8,0,0]
well: false
goal: {"twoEqual":4}
solution: [["pour",0,1],["pour",1,2],["pour",2,0],["pour",1,2],["pour",0,1],["pour",1,2],["pour",2,0]]
```

**What `node docs/design/verify.mjs` prints** (every line is a proof; q3 lines show the frozen grids):

```
OK   c1-hello: 9 states, shortest 3 steps, 1 shortest orders, no dead ends
OK   c2-tells: 26 states, shortest 5 steps, 12 shortest orders, no dead ends
OK   c3-two: 29 states, shortest 6 steps, 15 shortest orders, no dead ends
OK   c1-hello: hint ladder has a next step from all 9 reachable states
OK   c2-tells: hint ladder has a next step from all 26 reachable states
OK   c3-two: hint ladder has a next step from all 29 reachable states
OK   p1-p3 answers are the repeating or growing rule and agree with the given flags
OK   p1 and p2 each have exactly one repeating completion
OK   p4-ways: exactly 3 repeating patterns use 5 raspberry and 4 teal: RRTTRRTTR RTRTRTRTR RTTRRTTRR
OK   s1-level: exactly 2 ways to level 7: 1+2+5 or 3+5
OK   s2-order: four distinct hidden weights, right order D A C B; information bound is 5 weighings, free to repeat
     sack of 7: 6 level placements, none with weights on the right pan only
     sack of 1: 7 level placements, none with weights on the right pan only
     sack of 4: 5 level placements, none with weights on the right pan only
OK   s3-three-sacks: weights 7, 1 and 4 cannot be matched on one pan, each is found with weights on both pans, and they fit the three needs
OK   t1 and t2: each item has exactly one cubby; the stored solutions fit; the hidden row of t2 is fixed by the placed ribbons
OK   t3-make-labels: 6 valid label families (every ordered pair of different facts), 3!x3! label orders each
OK   q1-fold-in-half: basket = mirror of the left half; unique solution [["RRRR","TTTT","TTTT","RRRR"],["MMMM","RRRR","RRRR","MMMM"],["TTTT","LLLL","LLLL","TTTT"]]
OK   q2-two-folds: 12 patches to place, 4 kinds; solution [["RRLL","MMMM","MMMM","RLLR"],["TLTL","TTMM","TMMT","TLTL"],["TLTL","MTTM","MMTT","TLTL"],["LRRL","MMMM","MMMM","LLRR"]]
     q3 given (rows 0-1): [["LTTL","MMRR","RRRR","TTLL"],["TLLT","LRRL","TTLL","RRLL"]]
     q3 mirror finish   : [["LTTL","MMRR","RRRR","TTLL"],["TLLT","LRRL","TTLL","RRLL"],["LLTT","RRLL","LTTL","LRRL"],["TTLL","RMMR","RRRR","LTTL"]]
     q3 half-turn finish: [["LTTL","MMRR","RRRR","TTLL"],["TLLT","LRRL","TTLL","RRLL"],["LLRR","LLTT","RLLR","LTTL"],["LLTT","RRRR","RRMM","TLLT"]]
OK   q3-fold-or-turn: two different finishes (8 of 16 patches differ), both use the same 8 patches, no other symmetry works
OK   r1-five-and-three: shortest solution 6 moves: fill 5, pour 5->3, empty 3, pour 5->3, fill 5, pour 5->3
OK   r3-share-the-barrel: shortest solution 7 moves: pour 8->5, pour 5->3, pour 3->8, pour 5->3, pour 8->5, pour 5->3, pour 3->8
OK   r2-heavy-apple: 3-3-3 then 1-1-1 finds any of the nine in two weighings; one weighing cannot (3 outcomes < 9 apples); candidates(log) is exactly one apple after the two good weighings and more after poor ones
OK   19 puzzles, unique ids

21 checks passed
```

Notation: a patch `RRLL` is `[n, e, s, w]`, the colours of its four triangles clockwise from the top (R raspberry, T teal, M marigold, L lilac). A cubby cell `[r, c]` is row then column. Pail moves are `[kind, from, to]` by pail index.


<!-- END:puzzles -->

### 4.0 For whom, and what changes in the world

Every puzzle is somebody's need, and its result stays in the scene. Thimble's trust rises from the data too: she starts `scared` in `c1-hello`, `wary` in the two care puzzles after it.

| Puzzle | For | What visibly changes when it is solved |
|---|---|---|
| `c1-hello` | Thimble | The shivering stops, the blanket is on, her head turns to you; she is no longer pressed to the wall |
| `c2-tells` | Thimble | The apple basket is empty, the bucket is dry, she falls asleep; the lantern dims one step |
| `c3-two` | Clover and Thimble | Clover's mud scraps fall off and she stands clean; Thimble sleeps; the barn is quiet |
| `p1-over-under` | Thimble and Clover (welcome) | Two lines of bunting hang along the paddock fence for the rest of the day |
| `p2-three-colours` | Clover | The ribbons are tied in her mane and tail in the same three colours |
| `p3-growing` | Thimble | The braid hangs in her mane, tied by you; she holds still |
| `p4-ways` | Thimble | The pattern she found hangs over the barn door (and is kept for her quilt square) |
| `s1-level` | Biscuit | Her morning sack holds eight scoops; she eats; her tummy is round and content |
| `s2-order` | Thimble (the lightest sack) and Mommy's cart | The sacks ride in the cart in her order; Thimble's is on top |
| `s3-three-sacks` | Thimble 1, Clover 4, Biscuit 7 | Each bucket fills to its mark |
| `t1-tidy-four` | Thimble and Clover | Their brushes and ribbons hang in their own cubbies |
| `t2-hidden-label` | Thimble, Clover, Biscuit | The cover lifts to show the ribbon label; everything is in place |
| `t3-make-labels` | Maple | Her whole tack room is sorted the way she chose; Maple's nose appears over the wall |
| `q1-fold-in-half` | Thimble | The first third of the new storm quilt is sewn |
| `q2-two-folds` | Thimble | The second part of the quilt is sewn |
| `q3-fold-or-turn` | Thimble and Maple | The finished quilt goes onto Thimble's back; Maple stands close |
| `r1-five-and-three` | Thimble | Four cups in the trough; she drinks |
| `r2-heavy-apple` | Thimble | She takes the apple from your hand |
| `r3-share-the-barrel` | Thimble and Maple | Four cups each; they drink side by side |

### 4.1 How each type looks and plays

Sizes in CSS px at 1024 x 768; scale with the layout rules in 6.6. Every board sits on the day's backdrop (section 6.6), never on a plain panel.

**Care (`care`, c1 to c3).** *Surface*: the unicorn at about 55% of the stage height at stage right, Audrey (reaching pose) at stage left. *Pieces*: care cards in a felt tray along the bottom, 96 x 120 each, with an embroidered picture and the word (22 px Sniglet). *Move*: drag a card onto the unicorn (hit shape: body and head ellipses plus 40 px) or tap the card then the unicorn. Two unicorns (c3): the one under the finger gets it. Audrey's hand follows the card and does the action (towel rubs, apple held out, bucket tipped, blanket lifted, hum: she sits and puffs musical notes made of buttons). *Solved moment*: Thimble stands asleep, ears soft, a stitched "z" rising; the lantern dims one step. *Snapshot*: `{ facts: { thimble: [...], clover: [...] }, log: [[card, unicorn], ...] }`.

**Bunting and braid (`bunting`, `braid`, p1 to p4).** *Surface*: bunting: a thick rope across the board between two fence posts; slots are pennant-shaped stitched outlines (width `min(96, (boardWidth - 48) / n)`, never under 64; lines of more than 10 slots wrap to two rows). Braid (`p3-growing`): a vertical braid of three strands hanging from Thimble's mane (a close view of her neck), the slots are bead-shaped stitched outlines down the braid, groups separated by a tiny knot. *Pieces*: flags or beads in two or three felt bowls (stacks); `p4-ways` shows the exact counts as dots on each bowl and counts down as she places. *Given* flags are sewn on with a knot and cannot be moved. *Feedback*: the thread under the line (3.4). *Solved moment*: the line lifts in a breeze, all flags flutter in order from left to right (a wave), Thimble watches it. For `p4-ways`: the found pattern is added to a small "ways found" strip under the line as a stitched thumbnail and the glad line asks to find another; if she wants to, **Look again** empties the line and keeps the thumbnails; when all 3 are found the line `all` is spoken. *Snapshot*: `{ lines: ['RTRTRT....', ...], found: ['RTRTRTRTR'] }`.

**Scale: level, order, weigh (`scale-level`, `scale-order`, `scale-weigh`, s1 to s3).** *Surface*: a big felt-and-brass balance (beam 70% of the board width) with two felt pans; the sealed sack on the left pan (s1); a shelf of sacks along the bottom, each sack a felt bag 84 px with dots (1 to 5 dots) or none (hidden weights). *Move*: sacks go on either pan (up to 4 on a pan); the beam tilts 14 degrees at most, proportional to the difference, with a springy overshoot. *s2 (order)*: the four sacks have no dots (unequal sizes would give it away: all four are the same size and colour apart from a stitched letter A to D); a **row** of four slots on a shelf; she puts any two on the scale, sees the heavier sink, and arranges the row lightest to heaviest. Solved when the row is in order. *s3 (weigh)*: three sealed sacks (x, y, z), a shelf of five brass weights marked 3 and 5 with dots and numbers; when the beam is level with a sack on the left pan the sack's weight appears on a felt tag (7, 1 or 4); a sack with a tag can be given to a unicorn card (Thimble 1 scoop, Clover 4, Biscuit 7 shown as bucket marks). A sack with no tag given to a unicorn: she sniffs and says `early`. A sack with the wrong tag: the unicorn's bucket shows too much or too little and the sack goes back. *Solved moment*: each unicorn's bucket fills to its mark, Thimble first. *Snapshot*: level `{ left: [], right: [] }`, order `{ row: [], seen: [[a, b, '<'|'>'], ...] }`, weigh `{ pans: { left: [], right: [] }, tags: { x: 7 }, given: { x: 'biscuit' } }`.

**Cubbies (`cubbies`, `cubbies-free`, t1 to t3).** *Surface*: a felt pocket wall sewn onto a quilted board: a grid of pockets (cell 96 px, 100 px in portrait, 66 to 68 px on a phone) on a lilac felt hanging with white stitching, hung by two cords, column labels along the top, row labels down the left, a basket of items hung on a rail at the bottom (each item 80 px: a brush, a blanket roll or a ribbon spool, drawn in its unicorn's colour thread, with its stitch type on the trim). *Labels*: whose = the unicorn's felt portrait on a coloured tag (lilac Thimble, raspberry Clover, teal Biscuit); what = embroidered picture of brush, blanket or ribbon. *Hidden label (t2)*: a felt patch with a stitched paw print covers the row 3 tag; it lifts when she places a first item of her own in the row (the given ribbons are the clue, not the proof). *t3*: a tray of nine label tags (three kinds), six slots (3 columns, 3 rows); rules: a tag goes only on a slot of the right axis, the three tags on one axis must be of one kind, row kind and column kind differ (a refused tag goes home and its slot rings once). Items go in only when both labels of the cell are set. *Solved moment*: the pockets glow warm one by one; Maple's nose appears over the wall. *Snapshot*: `{ placed: { a: [r, c] }, tags: { rows: [..], cols: [..] } }`.

**Quilt (`quilt`, q1 to q3).** *Surface*: a quilting frame bound in lilac felt holds the quilt (cells 92 px, 84 px in portrait, 62 px on a phone) with a stitched dashed fold line and a ribbon tab on it; a basket of patches below (each 72 px, 64 px on a phone). Patches are four-triangle squares (`[n, e, s, w]`, solid, half-square triangle, cross). *Move*: place into an empty cell; tap a placed patch to turn it 90 degrees clockwise (`rotate: true` puzzles; 220 ms); drag it out to return it. Given patches are locked with a tiny knot. *Buttons*: **Fold** (one per axis: "Fold across" for a vertical line, "Fold down" for a horizontal one) and, in q3, **Turn** (half turn). Press and hold or tap to toggle the test; the overlay is described in 3.4. *Solved moment*: the quilt folds once to show a perfect fit (the glad line), Maple's old stable blanket is replaced by this quilt on Thimble's back. In q3 the other finish is offered after the glad line ("The other finish works too. Want to find it?"): **Try the other way** moves her patches back. *Snapshot*: `{ grid: [['RRLL', null, ...]], which: 'mirror' | 'halfTurn' | null }`.

**Pour (`pour`, r1, r3).** *Surface*: felt pails with stitched cup marks (1 to cap) side by side on the grass; a well on the right for r1 (tap a pail while holding it over the well or tap the well then the pail to fill it), a flower bed on the left (tip a pail onto it to empty it), the trough in the middle of the picture, a stitched wooden water trough whose ellipse of water fills as she pours, with Thimble (and Maple) standing behind it. r3: the big barrel (8) is a pail too, and there is no well and no flower bed (nothing may be spilled). *Move*: drag a pail over another pail (the source tilts 40 degrees and the water level falls and rises smoothly over 700 ms) or tap the source then the target. Pour amount = `min(source, cap(target) - target)`. Fill and empty (r1 only) are explicit: drag a pail to the well or to the flowers. *Solved moment*: when the goal is true, the right pail empties into the trough and Thimble (and Maple in r3) drinks. *Snapshot*: `{ amounts: [4, 0], moves: [['fill', 0], ...] }`.

**Apples (`apples`, r2).** *Surface*: a balance with two pans (up to 4 apples each), nine felt apples in a basket (identical but each with a stitched number 1 to 9 on its leaf), two spools of thread above the scale (the two weighings of this try), a big **Weigh** ribbon-pull button below the beam (84 px). *Move*: apples onto the pans; **Weigh** spends a spool and shows only the direction of the tilt (left, right or level; the heavy apple weighs 1.25 and the others 1, but the tilt is always the same angle). Tap an apple on the basket to pin a felt leaf marker on it (none, a green leaf for "maybe", a grey leaf for "not it"); the markers are hers and belong to this try. After two weighings she must be sure, or: the line `rest`, the apples are mixed up again (**a new random heavy apple, a clean log and no markers**: every try is a fresh problem solved in at most two weighings), and the spools refill. **Giving**: drag an apple to Thimble. Thimble only takes an apple the log makes certain (the candidate set from the weighings so far has exactly one apple, `candidates(log)`); if it has more, she waits and the line `unsure` is said and nothing is lost. When certain, the apple is the heavy one by construction: solved. Brute force is therefore impossible: only a log that really singles one out opens her mouth. *Snapshot*: `{ heavy: 5, markers: { 3: 'maybe' }, spools: 1, log: [[[0,1,2],[3,4,5],'<'], ...] }` (`heavy` is random per try; the stored `APPLES.heavy` is only the first try's).

### 4.2 Pace inside a day

First time through a day the **job board** shows the finished jobs of the day (stitched, with a running-stitch check, still tappable: "Do again") and **one** card for the next job (a small marigold thread loop on its corner). No empty slots, no dimmed or locked cards are drawn. When the last job is done once, the closing lines play and the square is sewn. After that, the day's job board shows all its jobs, open in any order; a job opened again is practice on a neutral stage: the puzzle's own start state, no intro line, the day's set with Thimble in her end-of-day place. Replays never change the story state (they only raise `story.done[id]`). An `intro` line is said in the text strip when its job opens; it never blocks play.

---

## 5. What she builds: the quilt, and the sewing room

### 5.1 The quilt (story)

One quilt, one square per day. A square is 200 x 200 design units and is made of five felt layers, **always from what she actually did**:

1. **Ground**: the day's sky colour as a felt square with a pinked edge, quilted puffs.
2. **The day's unicorn** appliqué in her own coat colours, facing right, with a blanket-stitch outline and a button eye.
3. **Her work**, shown small at the bottom (taken from `save.work`, so the square is exactly what she built):

| Day | Her work on the square |
|---|---|
| 1 | Three care icons she used, in the order she used them in the last care job (the sequence she chose is kept as `work.c3-two` = the log) |
| 2 | The pattern she chose in "Many ways" (`work.p4-ways`: the first flag pattern she found) as a strip of flags |
| 3 | The four sacks in her row order (letters A to D by size of stitched dots) |
| 4 | The 3 x 3 cubby grid with the two label kinds she picked (`work.t3-make-labels`) as tiny pictures |
| 5 | The 4 x 4 quilt she finished in "Fold or turn" (`work.q3-fold-or-turn`, with which finish she chose) |
| 6 | The two pails with 4 and 4, and the nine apples (the one she named, golden thread) |

4. **Her choice mark**: a tiny stitched symbol bottom-right: day 1 a sitting figure or a walking one; day 2 a small ribbon or a small bow in a different colour; day 3 a scoop or a hand; day 4 a latch drawn open or closed; day 5 a lantern or a window. It marks what she chose, without good or bad.
5. **A label**: "Day 3" in running-stitch lettering (Sniglet outlines drawn as running stitch) and a button in the corner.

Day squares are drawn live from data by `quilt-art.js` (never stored as images), so the save stays tiny.

**Where it is kept and visited**: the **Quilt** button on the title and in the resting scene opens the **quilt view**: the whole quilt hangs on a line in the stable yard in the evening light, with Thimble standing in front of it in her latest place. Squares are laid out in a grid with 3 columns in portrait and 6 in landscape; the six day squares first, then her free squares. Tapping a day square opens that day's **job board** (to redo jobs) with the square's caption ("Day two. Clover came to visit."). Tapping a free square opens it large with **Take it off the quilt** (a confirm card with a picture). The quilt holds at most 6 day squares and 12 free squares; when it is full the line "The quilt is full. Take one square off to add another." is shown at **Keep it**.

Before she has finished any day, the quilt view shows only a plain quilting hoop and a needle in the yard ("Your first square waits for Day one."), no empty outlines of future squares.

### 5.2 Free play: the sewing room

Open from the title from the first minute (**Sewing room** button) and from every resting scene. A small room: a quilted wall, a sewing table, a window on the day's weather (the last chapter she played), a rail of **pegs** on which her kept outfits hang. Two benches. Everything is open from the start; nothing is locked or counted.

**Dress Plum** (a felt toy unicorn standing on a stand in the middle, about 50% of the stage height). Eight tabs (icon + word, 84 px): Coat, Mane colour, Mane style, Horn, Wings, Mark, Extras (several allowed), and **Mix it up** (a random outfit; always allowed). Tap an option: Plum's piece changes with a quick "stitch in" (the new piece draws on in 300 ms). Tapping Plum's body parts gives a small reaction (`parts.js` zones, recomputed): horn chimes, an ear flicks, the tail swishes, the wings flutter. **Keep it** hangs the outfit on a peg (as a small felt hanger with a mini-Plum), at most 12 pegs; tap a peg to put the outfit on Plum; **Take it off the peg** is a small button on a selected peg with a confirm picture. Her current outfit is saved after every change (`wardrobe.look`). Undo steps back one change (30 deep).

**Stitch a patch**: a felt square (about 60% of the stage height) on a hoop. Backing colours: raspberry, lilac, teal, marigold, cream (5 round swatches). Tools (icon + word): **Thread** (freehand running stitch: dashes 8 px long, 6 px gap placed by arc length along her finger path, smoothed with a 3-point average, thread colour from 6 swatches), **Felt shapes** (heart, star, moon, flower, leaf, drop: tap to place at the centre of the hoop, then drag to move, tap the size buttons Small, Middle, Big and the turn button to turn 45 degrees), **Buttons** (four sizes, two or four holes, colour from the swatches), **Sequins**. **Undo** (up to 40). **Keep it** sews the patch onto the quilt (a free square). Limits for the save: at most 60 items and 600 path points per patch.

New game does not touch the sewing room things (the confirm line says so).

---

## 6. Art spec

The look is **hand-sewn felt and embroidery**: wool felt shapes with fibre edges, blanket stitch, satin-stitch manes, buttons, sequins and ribbon, on a quilted landscape in raspberry, lilac, teal and marigold, with soft fabric shadows. Nothing is a flat vector card on a flat colour; every surface is cloth.

### 6.1 Palette (exact hexes)

| Name | Base | Deep (shadow, stitch) | Light (highlight) | Used for |
|---|---|---|---|---|
| Raspberry | `#D83C78` | `#8C1F4E` | `#F06A9B` | Clover, buttons (primary action ring), manes, bows, hearts |
| Lilac | `#B79AE3` | `#7B5DB0` | `#DCCBF6` | Thimble, dusk and dawn skies, Mia's coat |
| Teal | `#1F9AA6` | `#0F5F6B` | `#7FD3D8` | Rain, water, dungarees, Biscuit's details, secondary buttons |
| Marigold | `#F2B31F` | `#B07C08` | `#FFD966` | Horn spirals, lantern light, main action buttons, sun |
| Cream wool | `#FFF1DA` | `#E8D2B0` | `#FFFFFF` | Text strips, muzzles, blanket stitch thread, snow-like highlights |
| Ink (text) | `#3A1E3C` | | | All text on cream (contrast 12 to 1) |
| Night plum | `#2A0F2E` | | | Shadows (as 30 to 50% alpha), storm sky base |
| Quilt wine | `#7A2F66` | `#5A1F4C` | `#9A4A84` | The quilted ground, the sewing room wall |
| Cheek pink | `#F4A1C2` | | | Cheeks, ear insides |
| Skin | `#F2D0B1` (from `cast.js` `SKIN`) | `#D9AE8A` | `#FBE3CD` | All people |
| Meadow green | `#6FC3A8` | `#3F8F7A` | `#B5E3C2` | Grass, hills (a teal family green) |
| Straw | `#E8C873` | `#B8923F` | `#F6E3A6` | Straw, hay (a marigold family colour) |
| Thread white | `#FFF8EA` | | | Dashes, running stitch highlights |

Hair (from `cast.js`): Audrey `#E2BD5F`, Mommy `#A57C55`, Daddy `#D2AE58`, Mia `#211B19`, Olivia `#EDCF85`, Bella `#6E4128`, Hugh `#9C5230`, Luke `#4A3224`, Tristan `#C29A62`.

**Day skies** (top, middle, low), light colour and shadow direction:

| Day | Sky stops | Key light | Shadows |
|---|---|---|---|
| 1 dusk, rain | `#2F2447` to `#6B3F7A` to `#E39A8F` band at the horizon | the lantern `#FFD38A` (warm pool, radius 38% of stage), cold fill `#7FA7D0` 15% | soft, fall away from the lantern |
| 2 dawn, mist | `#C9B5E8` to `#F4D3E0` to `#FFE9C9` | low sun from the left `#FFE2B8` | long, to the right, lilac-tinted |
| 3 noon, sun | `#FFE9A8` to `#FFD07A` (inside the shed warm cream) | sun shafts from the window upper left `#FFF3C4` at 35% | short, down-right |
| 4 afternoon, clearing | `#F7B26B` to `#C45A6B` window; room `#5A1F4C` | amber window light from the right `#FFC27A` | long, to the left |
| 5 night, storm | `#1D1432` to `#3A2559`; lightning flash `#FFF6D0` | lantern `#FFC76B` (small, 30%), flashes every 9 to 14 s | hard and short during a flash, soft otherwise |
| 6 morning, bright | `#8FD6C7` to `#C8EBA8` to `#FFF1C2` | high sun upper right `#FFF3C4` | short, down-left |

### 6.2 Fonts (exact packages)

| Use | Family | Package and file | Sizes |
|---|---|---|---|
| Display: the title, button words, job names, chapter titles | **Sniglet**, 800 | `@fontsource/sniglet@5.3.1`, `files/sniglet-latin-800-normal.woff2` (24 928 bytes) | button words 22 to 26 px, titles 44 to 120 px |
| Reading text: story lines, instructions, hints, grown-ups note | **Andika**, 400 and 700 | `@fontsource/andika@5.3.1`, `files/andika-latin-400-normal.woff2` (19 208) and `andika-latin-700-normal.woff2` (19 472) | story and instruction **26 px** (never under 24), labels **17 px** (never under 15) |

Get them with `npm pack @fontsource/sniglet @fontsource/andika` in a temp folder. Copy to `public/fonts/sniglet-800.woff2`, `andika-400.woff2`, `andika-700.woff2`; copy each package's `LICENSE` to `public/fonts/OFL-sniglet.txt` and `OFL-andika.txt`. Delete `fredoka-700.woff2` and `OFL.txt`. In `public/sw.js` `REQUIRED`, replace `/fonts/fredoka-700.woff2` with the three new paths (every REQUIRED path must exist in `dist`; the gate's offline test fails otherwise). `@font-face` with `font-display: swap`; `<link rel="preload" as="font" type="font/woff2" crossorigin>` for sniglet-800 and andika-400 in `index.html`. The baked title banner must wait for `document.fonts.load('800 80px Sniglet')`, but every other piece of text on the title is live DOM text. Line height 1.3 for Andika, 1.1 for Sniglet. Letter-spacing 0.01em on Andika for early readers.

### 6.3 Rendering technique

**What is drawn how.**

| Layer | Method | Why |
|---|---|---|
| Day backdrops (sky, far hills, mid set, near set) | Authored as SVG strings in code, with the felt recipe, **baked once** to bitmaps | Static, big, needs texture |
| Foreground weather (rain, mist bands, dust, fireflies) | Canvas 2D particles/ribbons, each a short *stitch* or a fabric strip; max 120 particles | Cheap, loops |
| Characters | **Parts** baked to separate bitmaps (body, neck+head, ears, horn, mane layers, tail, legs, hooves, blanket, mud) and posed by CSS `transform` on `<img>`/`<canvas>` elements | Cheap 60 fps animation; no live filters |
| Boards and pieces (flags, sacks, cubbies, patches, pails, apples) | Inline SVG groups with *no filters*: flat felt colours, the grain overlay (below), stitched edges via `blanket()` paths computed once | Many small, interactive, must restyle instantly |
| Grain | One 256 x 256 seamless canvas tile (fibres, 5200 hairs, seeded) drawn at boot (about 4 ms), used as `background-image` with `mix-blend-mode: soft-light` at 0.8 over every board, strip and button | Gives all unfiltered cloth the same wool |
| Light | A full-stage `div` with two radial gradients and `mix-blend-mode: soft-light` (lamp or sun), plus a vignette `div` (`radial-gradient` transparent to night plum 30%) | Atmosphere |
| UI text | Live DOM text | Accessibility, crisp |

**The bake** (`art/bake.js`): `bake(svgString, { w, h, scale })` builds a `Blob` of `image/svg+xml` (with the filter defs inside), loads it in an `Image`, `await img.decode()`, draws it into a `<canvas>` of `w*scale x h*scale`, and returns the canvas. Rules:

* **Scale** is `min(devicePixelRatio, 2)`, and 1.5 for any bake wider than 1400 px; backdrops are baked at scale 1 and upsampled by the browser (low frequency) while grain stays crisp because it is the overlay tile.
* **Cost measured** in desktop Chrome and WebKit (scripts in `sparkle-studio/qa/tmp/unicorn-stable/bake*.mjs`, not committed): the whole standing unicorn (560 x 500, about 40 filtered pieces): Chrome 6 ms, WebKit 94 ms at scale 1 and 205 ms at scale 2. The whole felt-lab sheet (1600 x 1000) took **2.1 s in WebKit at scale 1 and 8.4 s at scale 2**, almost all of it from about 80 diagonal stitch groups that each carried a drop-shadow filter over a huge bounding box. After the fix in the lab itself (offset strokes, `felt-lab.html` as committed) the same full sheet bakes in **275 ms in WebKit and 17 ms in Chrome**, and the unicorn in 121 ms (WebKit, scale 1) and 176 ms (scale 2). Separately: a 1600 x 1000 quilted ground of 840 gradient diamonds 11 ms, twelve big felt shapes with the `felt-lite` filter 2 ms, both together 6 ms. **A filter costs by the area of its box, so: never put a filter on a long thin group (a seam, a rope, a rain streak). Draw thread shadows as a second, offset, unfiltered stroke.** An iPad is slower by a factor of 3 to 5: assume 300 to 1000 ms per character at scale 2, and **never bake on the main path of a tap**.
* **Backdrops** use `felt-lite` (the wobble and fray displacement only, no grain: the overlay tile gives the grain) on the 6 to 12 big silhouette shapes of a set (hills, barn, door, fence, bins) and no filter on the quilted ground (flat shapes, gradients and unfiltered stitches).
* **Queue**: one bake at a time (`await` in a single promise chain), characters first, then the set, then the next scene's set in idle time (`requestIdleCallback` with a 500 ms fallback timeout).
* **Cache**: a `Map` keyed by `` `${asset}@${scale}:${paletteKey}` `` for the session. Unicorn parts are keyed by part and coat colours, so Plum changing a mane colour re-bakes only the mane. No `localStorage` of bitmaps.
* **Progressive**: every baked layer first appears as its *flat* version (the same SVG without the `felt` filter, inline, instant), then crossfades to the baked version in 250 ms. So the first frame is already a finished drawing, both the 1.2 s gate screenshot and a slow iPad look good.
* **Element stability** (the gate compares the first 80 `button`, `canvas`, `svg` elements after a delayed stylesheet): the title creates all its buttons, canvases and svgs synchronously in `mount()`, with fixed CSS sizes (no measuring in script), then only *fills* canvases later. Do not add or remove canvases on the title after mount. The **flat inline SVG stays in the DOM at the same size and position** for the life of the scene (after the crossfade it is `opacity: 0`, `pointer-events: none`), and the baked canvas exists from mount (empty until its bake ends): element counts and sizes are the same at 0.6 s and at 2.6 s whether the bake has finished or not. Start the game through `whenStyled(() => mount(root, { audio, onHome }))` (`src/ready.js`, from `sparkle-studio/shared`) and relayout from a `ResizeObserver` on the stage, not only `resize`.
* **No live `feTurbulence` or `feDisplacementMap` on anything that moves or on anything that appears more than once per scene.** The filter is used only inside bakes.
* Pause every loop when `document.hidden`; `prefers-reduced-motion: reduce` stops all idle loops except a very slow breath (0.5% scale).

**The recipes** are proven in `docs/design/felt-lab.html` (Chrome and WebKit, same output). Port these functions to `art/felt.js` exactly, with these values.

1. **Felt** (filter `felt`, bake only): hand-cut wobble `feTurbulence fractalNoise baseFrequency 0.035 numOctaves 2 seed 7` + `feDisplacementMap scale 5`; fibre fray `baseFrequency 0.7 numOctaves 2 seed 3` + `feDisplacementMap scale 2.6`; wool grain `baseFrequency "0.9 0.55" numOctaves 3 seed 11`, as a dark layer (`feColorMatrix` alpha = `0.9 R - 0.4`, colour `#1F0A29`) and a light layer (alpha = `0.9 G - 0.4`, colour `#FFFAF2`), each composited `in` the frayed shape and merged over it. Vary the seeds per piece (`seed = hash(pieceId) % 60`) so no two pieces match.
2. **Lift shadow** (bake): `feDropShadow dx 2.5 dy 4 stdDeviation 3.2 color #240A2B opacity 0.5`. Light is up-left on every scene except days 4 and 6 (flip dx with the light table 6.1).
3. **Quilted ground**: base `#7A2F66`; diamonds (cell 70 px) each with a radial gradient puff (white 0.22 at 38% 32% to night plum 0.28 at the edge); running-stitch seams along both diagonals in `#E9B6D6`, width 2.2, dash `7 6`, opacity 0.55; grain over all. For scenes, the ground colour follows the day palette and the stitch colour is the tint of it.
4. **Running stitch** (`running(path, colour, width, dash)`): the path stroked with round caps and the dash; the shadow is a **second unfiltered stroke** of the same path offset (+0.8, +1.2) in night plum at 0.4 (the lab used `feDropShadow` per group, which is what made its full-sheet bake slow; do not copy that line); a white highlight stroke at 0.3 x width offset (-0.5, -0.6) at 0.35 opacity.
5. **Blanket stitch** (`blanket(pathEl, colour, { gap, len, width, inward })`): along the path, every `gap` px a short L (length `len`, +-0.6 random) perpendicular to the edge; a base thread along the path; shadow and a thin highlight as above. Used on every felt edge that matters: buttons (gap 11, len 6, width 2.4), appliqué (gap 9, len 5, width 2), pennants (gap 12, len 8), patch squares (gap 10, len 7).
6. **Satin stitch** (`satin(path, threadId)`): fill with a pattern of 2.6 px slanted lines (light 1.2 px, mid, dark 0.5 px) at the stitch angle (`rotate(62)` for manes, `rotate(-70)` for horns, `rotate(80)` for tails), a 1.2 px darker edge, and a `sheen` gradient (white 38% in a band, plum 18% at the far side) at `soft-light`. Three threads: `satin-R` raspberry, `satin-M` marigold, `satin-L` lilac. Mane locks are 3 to 5 overlapping satin shapes, each with its own angle (+-12 degrees).
7. **Button**: disc, an inner rim (stroke black at 0.18, width 14% of r), a radial highlight, two holes `#241028` (or four) and a cross of cream thread. **Sequin**: disc + radial highlight + a centre hole at 22% of r. **French knot**: disc + a white 35% highlight dot.
8. **Pinked edge** `pinked(w, h, tooth = 9)`: a zigzag outline for tags, strips, squares (text strips use tooth 7).
9. **Felt button** `uiButton(w, h, fill, thread)`: a stadium of felt (`h/2` radius), inner blanket-stitch path inset 9 px, lift shadow. Pressed: scale 0.96, shadow dy 1, thread brightens 15%, 120 ms.
10. **Unicorn** (`art/unicorn.js`): drawn back to front: far legs (darker coat), tail, body, belly seam in blanket stitch, near legs, neck, mane locks, head, muzzle (cream), cheek (pink), ear (and inner), forelock, horn (cream with five marigold running-stitch spirals), bead eye (dark disc, white glint, small second glint, lid in running stitch), flank mark (appliqué with blanket stitch and a button), sequins on the mane. The lab draws it once; **the engineer redraws it with the proportions in 6.5**, with at least four look-and-improve rounds in screenshots.
11. **Rain** (canvas): 90 stitches (3 x 12 px, width 2) falling at 620 px/s with 12 degrees of lean, colour `#7FD3D8` at 0.55; splash = a 6 px felt ring that grows to 14 px and fades in 400 ms (max 12 live).
12. **Mist bands**: three translucent cream felt strips (opacity 0.35, 0.25, 0.18), 120% of the stage wide, drifting at 8, 14 and 20 px/s, each with a wavy top edge made of two quilting scallops.
13. **Lantern light**: an additive-looking pool (radial gradient `#FFD38A` 0.55 to 0 over 38% of the stage), flicker = alpha x (1 + 0.04 x lowpassed noise).
14. **Water** (pails): a rounded rectangle of translucent teal felt (`#1F9AA6` 0.72) with a lighter 3 px meniscus line and 3 white sequin glints that drift; the level eases with `ease.outCubic` over 700 ms.

### 6.4 Lighting rules

Every scene has one key light (table 6.1), one cool or warm fill, a vignette (night plum 30% at the corners), and a soft contact shadow under every standing figure (a blurred plum ellipse, `rx` = 40% of its width, opacity 0.32). Light never changes during a job. Between cards the key light eases over 900 ms.

### 6.5 Characters

All characters are built from felt parts with a visible stitch on every edge, bead eyes with two glints, and soft stuffing proportions (big head, round limbs). People are not peg dolls.

**Unicorn base design** (all four, facing right in play, mirrored when needed). Side view body, three-quarter head. Proportions at height 100: body barrel 38 high x 62 long, legs 44 (a foal's legs are longer in proportion: 52), neck 30, head 22 x 30, ears 12, horn 16 (foal: a stubby 9). Eye diameter 6 (foal 7). Every limb a rounded stuffed tube with a seam. Hooves are deep raspberry felt `#8C1F4E`, with a stitched half moon.

| | Coat | Mane and tail | Horn | Marks |
|---|---|---|---|---|
| Thimble (foal) | lilac `#B79AE3` with a lighter belly `#DCCBF6` | marigold and raspberry satin | tiny cream bud, 3 marigold stitches | a teal halter tag with a stitched T |
| Clover | raspberry light `#F06A9B`, cream socks | teal satin, a lilac ribbon on the tail | slender cream | freckles: 6 cream French knots on the nose |
| Biscuit | marigold light `#F6D98A`, round | raspberry satin, short | short cream | a heart appliqué, a teal bib scarf |
| Maple | teal `#1F9AA6` with a cream muzzle | lilac with cream (grey) strands | worn cream, one thread loose | a cream bandage with blanket stitch on the near foreleg; cream whisker stitches |
| Plum (doll) | cream `#FFF1DA` or her chosen coat | her chosen | her chosen | button eyes (four-hole, cross thread), blanket-stitched seams around every joint, slightly puffier |

**Rig**: every part is an element with a pivot. Posing is a table of `{ part: [rotateDeg, dx, dy, scale] }` eased with a spring (`approach`, rate 8 per second) so there is secondary motion (the tail and mane lag the body by 80 to 140 ms).

Parts and pivots (as % of the part box): `body` centre; `neckHead` pivot at the base of the neck (30% x, 90% y); `earNear`, `earFar` at their bases; `tail` at its root (90% x, 10% y); `legFN`, `legFF`, `legHN`, `legHF` at their tops; `maneBack`, `maneMid`, `forelock` hang from the neck top; `eye` lids; `tongue`; overlays: `blanket`, `mud` (6 brown felt splodges on legs and belly), `wet` (darker multiply layer clipped to the body with the same silhouette via `mask-image`) and `drops` (running-stitch drips), `zzz`.

**One pose per fact** (true horse signals; each readable by silhouette and motion, never by colour alone). The three "head high" states differ at a glance: `scared` = stiff swivelling ears, white ring, clamped tail and trembling; `excited` = pricked soft ears, flagged tail and bouncing; `cross` = head low, ears flat, tail lashing. Values for Thimble facing right: rotations clockwise-positive in degrees; head "dip" lowers the head.

| Fact or state | Pose and motion |
|---|---|
| `scared` | **Head high (-14) and turned toward you**, neck raised and stiff; **white of the eye shows** (a cream ring round the bead) and nostrils flare (two small stitched ovals widen); ears **stiff and swivelling** toward you and the door (alternating +16 and +28, jerking at every sound), not flat; tail **clamped** down (root +35); weight back (body -10 px), legs braced apart (+6 px); tremor 1.2 px at 9 Hz; backs away one step when anything approaches |
| `wary` | Head level (dip 0), neck stretched forward 10 px (sniffing); one ear toward you (+10), one sideways (-10); near foreleg lifted (-14); tail still, slightly lifted; eye softer, white ring gone; slow blink |
| `easy` | **Head lower** (dip +12, at shoulder height); ears loose and soft to the sides (+8, -8); lower lip drooping; one hind hoof resting on its toe (-4); tail hanging; soft blink every 3 to 6 s |
| `glad` (after a success) | Head up -10; ears up (+14); tail swishing +-14 degrees at 1.2 Hz; a small hop (5 px) |
| `wet` (cold) | Back hunched (spine curve -4 px), body tremor 1.6 px at 12 Hz, `wet` overlay (coat darker by 18% and flatter), `drops` dripping from the belly |
| `hungry` | Head turned toward the apple basket (dip +14), ears forward at it, nostrils flare, three small zig-zag stitches "rumble" at the belly, pulsing at 1 Hz; she licks her lips (tongue peek) |
| `thirsty` | Nose toward the bucket, a dry tongue peeks and licks at 0.5 Hz |
| `muddy` | 6 mud splodges on legs and belly; she stamps a foreleg every 2.5 s |
| `excited` (Clover) | Head high (-16); ears **pricked forward and soft** (+18, even); bright wide eyes with no white ring; nostrils relaxed; bounce 10 px at 2.4 Hz; tail **flagged high** (-40); paws alternate |
| `warm` | The blanket sits on her back, the tremor stops, ears soften |
| `asleep` | Eyes shut (a curved stitch), head dip +34, ears droop sideways (-20), a hind leg cocked and lifted 6 px, breath 2.2% at 0.12 Hz, stitched "z" letters rising and fading in a loop |
| `cross` (Maple) | Ears **pinned flat back** (-70, both: the only pose that does this), head dip +8, nostrils wrinkled, tail lashes +-24 at 1.8 Hz, a foreleg stamp every 2.5 s, a stitched frown above the eye |
| `sore` (Maple) | Near foreleg unweighted, resting on its toe (the bandage visible), head dip +10, slow breath; after Day 4 her ears come forward |
| `thinking` | Head tilt (roll +6), one ear forward one back, pupils up-left, tail still |
| `idle` | Breath 1.5% at 0.22 Hz; blink; an ear flick every 5 to 9 s; tail sway +-3 degrees at 0.3 Hz |

Every animation has a still version (reduced motion: the pose without motion).

**Audrey** (the heroine, one girl everywhere): a felt child of about five or six, **about 26% of the stage height** in landscape (22% in portrait; never under 18% even on small corner portraits). Head large and round (a third of her height with the hair), short neck. Golden blonde ponytail (`#E3B04A`, one soft felt hank with three stitched strands, a teal hair tie, it swings with a 140 ms lag). Natural face: two round bead eyes (`#3A1E3C`, with white glints), no lashes, soft pink cheek circles, a small stitched smile; no lipstick. Clothes, fully covering: a raspberry long-sleeved top (so her golden head and her body part), teal dungarees with full-length legs and turned-up cuffs (blanket-stitched pocket), sturdy brown felt boots with a stitched sole. Hands: rounded felt mittens with a separate thumb and four stitched finger lines, large enough to read at 26% height (at least 34 px wide). Poses: `idle` (standing, hands at sides), `reach` (right arm forward and low, palm down, fingers open: for care), `sit` (sitting on her heels in straw, hands in lap: for waiting and humming), `glad` (smile wide, both arms slightly raised), `think` (a hand at her chin, head tilted), `carry` (a pail in the right hand), `stroke` (hand on the animal's neck, moving), `kneel` (quilt work). Blinks every 3 to 6 s; the ponytail sways with her.

**The others** (same construction, natural faces, covering practical clothes; hair from `cast.js`): Mommy: long light-brown hair in a low plait, raspberry cardigan, cream shirt, dark teal trousers, boots; height 38%. Daddy: short blond hair, teal check shirt (running-stitch check) with sleeves, tan trousers, boots; height 42%. Mia: long black hair with a lilac headband, lilac coat, leggings, boots; height 30%. Hugh: short auburn hair, marigold knit jumper, jeans, boots; height 30%. Olivia (pale blond bun, teal raincoat), Bella (long chestnut hair, raspberry dungarees over a lilac top), Luke (swept dark hair, teal jumper), Tristan (short sandy hair, marigold cord trousers and a waistcoat): small figures at the gate on Day 6, 14% height. Each has idle, glad and a pointing/waving pose; Mommy has the helper hand (the hint hand, a felt hand with a cuff in raspberry).

### 6.6 Layout system and scene compositions

**Stage**: the visual viewport minus the safe-area insets. `portrait = height > width`. CSS variable `--u = min(W/16, H/10)` in landscape and `min(W/10, H/16)` in portrait. Sizes: story text `max(24px, 0.4u)`, labels `max(16px, 0.3u)`, normal controls `max(64px, 1.1u)`, main actions `max(84px, 1.4u)`. Art is authored twice per set: landscape (3200 x 1000 for a 2-screen pan) and portrait (2000 x 1600), with the *key area* in landscape the central 4:3 of the visible screen and in portrait the central 74% of the width, so 390 x 844 crops sides safely. Interactive boards are **DOM and SVG laid out in CSS grid regions**, not placed in art coordinates, so they never drift from the art.

**Chrome** (the same on every screen except the title where noted): **Home** top-left, 84 px (72 px under 520 px wide), always the same corner. Top-right: **Help** (thimble, puzzles only), **Sound**, **Voice** toggles, 64 px each. The **text strip** (cream pinked felt, Andika 26 px, speaker button at its left) sits top-centre between them, width `100% - 2 x (84 + 3 x 64 + 5 x 16)` at least, and under 560 px wide it drops to its own row under the top buttons. Bottom corners: **Undo** (84) bottom-left of the board and **Start over** (64) beside it; **Next** (96) bottom-right on story cards. All keep 16 px plus the safe-area inset from every edge.

**Compositions** (percentages of the stage; L = landscape 1024 x 768, P = portrait 768 x 1024; at 390 x 844 use P with the narrow rules above; 1366 x 1024 uses L and 744 x 1133 uses P):

| Screen | Landscape | Portrait |
|---|---|---|
| **Title** | Full-bleed day set (see 6.10). Banner hangs between two posts at x 18 to 82, y 3 to 30 (the name is satin-stitched into it). Audrey bottom-left, height 28%, x 8 to 24. Thimble (state by progress) centre-right, height 40%, x 52 to 76. Buttons: Continue/Begin (84 px high, 280 wide) bottom-centre x 34 to 66, y 80 to 92; New game beside it at x 68 to 84 (64 high); **Sewing room** and **Quilt** (84 px, icon + word) at x 6 to 30 and 70 to 94, y 66 to 78; **Grown-ups** (64 x 64 icon + 15 px word under it) bottom-right x 90 to 98, y 88 to 98. Nothing covers Thimble's face or the lantern. | Banner x 6 to 94, y 2 to 22. Thimble x 40 to 92, y 32 to 62 (height 30%). Audrey x 4 to 34, y 48 to 76 (28% of 1024). Buttons stacked bottom: Continue y 78 to 88 (x 12 to 88), New game y 89 to 96 (x 12 to 60), Sewing room and Quilt side by side y 64 to 75, Grown-ups bottom-right. |
| **Story card** | Illustration full-bleed (camera on the set). Text strip bottom-centre x 8 to 78, y 78 to 94, 2 lines at 26 px. Next button bottom-right 96 px. Actors in the illustration: figures 26% to 42% high at the lower third. | Illustration full-bleed. Strip x 5 to 95, y 70 to 88. Next bottom-right. Actors lower half. |
| **Choice** | The scene as a story card, the two option cards (each 300 x 150 felt tags with an embroidered picture, the words 22 px, and the spoken `say` line) side by side x 12 to 88, y 52 to 74. | The two cards stacked, x 8 to 92, y 46 to 62 and y 64 to 80 (each 150 high). |
| **Job board** | The day's set. Jobs as felt cards (200 x 150, picture + name; the next one has a thread loop) lie on a pinned cloth: row x 8 to 92, y 56 to 80, the next job's card in the middle and finished ones to its left. The big-word label (stitched, tap to hear) y 6 to 14, x 28 to 72. Thimble in her day place at right, height 34%; Audrey at left, height 28%. | Two columns of cards x 8 to 92, y 52 to 82; Thimble and Audrey upper half, y 20 to 50. |
| **Care puzzle** | Backdrop interior of the day (day 1). Audrey left x 4 to 26, y 40 to 92 (reach pose; height 26% min). Unicorn(s) right x 44 to 92, y 22 to 82 (height 55%); two unicorns split x 34 to 62 and 66 to 94. Card tray along the bottom y 78 to 98, x 6 to 80 (cards 96 x 120). Help/toggles top-right. | Unicorns y 20 to 52 (height 32%), Audrey y 46 to 70 left, card tray two rows y 74 to 98 (cards 96 x 110, up to 4 a row). |
| **Bunting** | Day 2 set. Rope across x 6 to 94, y 24 to 44 between two fence posts, slots on it; Thimble watching from the barn door lower right; flags bowls bottom x 8 to 70, y 70 to 94. Audrey left y 50 to 90. | Rope y 20 to 36 (wraps to two rows y 20 to 44 above 10 slots); bowls y 78 to 96; the animals and Audrey in the middle band y 46 to 74. |
| **Braid** | Close on Thimble's neck: braid hangs x 48 to 64, y 14 to 84 (vertical slots); bowls bottom-left; Audrey at left. | Braid x 40 to 60, y 16 to 66; bowls bottom. |
| **Scale** (level, order, weigh, apples) | Day 3 set (day 6 for apples). Beam x 18 to 82, y 20 to 52, pans y 40 to 62; shelf of sacks x 6 to 94, y 74 to 96; s2 row slots x 20 to 80, y 64 to 72; s3 unicorn cards at the right edge x 80 to 98, y 16 to 80; Audrey left y 50 to 92. | Beam x 8 to 92, y 18 to 40; row slots y 56 to 64; shelf y 76 to 96; unicorn cards in a row y 44 to 54. |
| **Cubbies** | Day 4 tack room set. Grid centred, y 15 to 69 (cells 96 px); tags tray at right x 74 to 98 (t3); item rail bottom right x 64 to 98; Audrey and the animals stand along the floor at the left, y up to 96 (see section 12). | Grid x 10 to 90, y 14 to 54 (cell 96); item rail y 76 to 96; tags y 58 to 72; Maple not shown, only her nose from the right edge. |
| **Quilt frame** | Day 5 set. Quilt x 31 to 68, y 16 to 64 (cells 92); Fold/Turn buttons x 66 to 94, y 20 to 56 (84 px); patch basket x 64 to 98, bottom (72 px patches); Thimble and Maple right, height 34% lower right (never over the buttons). | Quilt x 8 to 92, y 12 to 56 (cell 84); Fold/Turn row y 58 to 68; basket y 72 to 96 two rows. |
| **Pour** | Day 6 set. Pails on the grass x 22 to 78, y 48 to 84, pail heights proportional to capacity; well x 82 to 96, y 40 to 80; flower bed x 4 to 18; trough top-centre x 34 to 66, y 14 to 30 with Thimble (and Maple); Audrey carry pose left. | Pails y 52 to 80; well bottom-right y 70 to 90; trough y 16 to 32. |
| **Sewing a square** | The day square large in the centre (60% of the height) on a quilting hoop, needle and thread animating; Audrey sits at right (kneel). | Square y 14 to 58, Audrey below. |
| **Resting scene** | The quilt on a line across the upper third (x 4 to 96, y 6 to 38), the day's unicorn and Thimble in the lower middle (heights 40%), three picture buttons side by side at the bottom (x 8 to 92, y 80 to 96, each 84 px high, 200 wide). | The same, with three 84 px high buttons in a row, each at least 112 px wide, y 84 to 97 (under 420 px wide the labels go on two lines inside the button). |
| **Quilt view** | Yard in evening light; quilt on the line filling x 4 to 96, y 6 to 70; Thimble at lower left (height 40%). | Quilt y 6 to 62 (3 columns), Thimble below. |
| **Sewing room** | Plum centre x 34 to 66, y 14 to 86 on a stand; option panel right x 68 to 98 (a quilted felt panel, tabs along its top, options in a 3 x 4 grid of 80 px buttons); Keep it, Mix it up, Undo along the left x 4 to 30, y 60 to 90; pegs rail along the top x 4 to 30, y 6 to 50. Patch bench: hoop centre x 24 to 64, y 12 to 82; tools right. | Plum y 10 to 58; options panel y 60 to 98 (tabs in two rows). Pegs rail y 4 to 12 (small). |
| **Grown-ups sheet, New game confirm** | A pinned cloth centred, 70% wide, cream felt, ink text 24 px, two equal buttons. | 88% wide. |

**Sets** (each drawn once, both orientations): see the table in 6.7; the set of each day is panned between cards by a camera (x, y, zoom 1 to 1.4) over 900 ms.

### 6.7 The six sets and the story cards

Layers back to front: sky, far hills (quilted, 0.2 parallax), mid set (0.5), near set (1.0), foreground (1.2, drawn over actors for depth). Each has at least one living thing moving.

| Day | Sky and far | Mid and near | Foreground and life |
|---|---|---|---|
| 1 | Plum to rose dusk, dark quilted hills with seam lines; the barn roof of overlapping scalloped shingles | The barn front with a big arched door open on a warm lantern-lit interior (straw, a stall partition, an apple basket, a bucket, a hay bale); a rain barrel; a hanging lantern with a button glass | Rain stitches, splash rings in felt puddles (teal discs with sequin reflections), wet straw tufts at the bottom edge; lantern flicker; a moth made of two felt ovals |
| 2 | Lilac to peach dawn, soft quilt hills in lilac and teal, three mist bands | A paddock with white felt rails and posts, the barn at the left with its half-door open, a clothesline rope | Dew sequins on the grass, daisy appliqué, mist drifting, a felt bird crossing once a minute |
| 3 | Cream shed interior, a window upper left with sun | Oat and hay bins with embroidered tags, stacked sacks, a bench with the brass scale, a bunch of felt carrots hung to dry | Sun shafts (two cream trapezoids with soft edges), dust motes (sequins drifting), a sleeping felt cat on a sack |
| 4 | Amber window with a clearing sky and a felt rainbow arc (five strips), the room in wine | Racks with felt saddles, bridles of ribbon, a shelf of brushes, hooks, the cubby wall | Dust in the light, a cobweb stitched in a corner, the gate seen through the window |
| 5 | Indigo night, rain on the window | Two stalls (Thimble's and Maple's), the quilting frame, a hanging lantern | Lightning flash of the window every 9 to 14 s (the whole stage brightens 300 ms), rain on the window, thunder shake of 2 px (not in reduced motion) |
| 6 | Teal to cream morning, tall patchwork fields | Wide meadow, the stable far left, a gate, a well on the right, a trough, flower beds | Butterflies (felt pairs flapping), grass sway, a fluttering banner on the gate, the friends at the gate (day 6 only) |

**Story card illustrations** are compositions on the day's set: a **camera** (x as a fraction of the set width, zoom), plus actors with a pose. The 30 card scene ids in `lines.mjs`:

| Scene id | Camera and actors |
|---|---|
| `c1-roof` | Exterior, camera high left on the barn roof; rain; lantern glow in the window |
| `c1-door` | Door close: Mommy in the doorway with a lantern, Audrey half behind her (idle), looking in |
| `c1-foal` | Inside: Thimble in the far corner (scared pose), Mommy and Audrey at left, close |
| `c1-tag` | Close on Thimble's halter tag (teal, stitched T), her scared eye in the corner of the frame |
| `c1-mia` | Mia and Clover at the doorway under a raincoat hood and a dripping ribbon, Clover bouncing |
| `c1-corner` | The choice scene: wide, Thimble tiny in the corner, Audrey standing at 26% height |
| `c2-mist` | Wide landscape, no actors, mist bands |
| `c2-door` | Barn door with Thimble peeking out, wary pose, in the dark |
| `c2-mia` | Mia holding a ribbon, Clover beside her, Audrey at the left |
| `c2-fence` | The rope and posts with empty flags; Audrey on tiptoe |
| `c2-tumble` | Clover leaping through the bunting; flags fly; Mia laughing |
| `c3-sun` | The shed in sun shafts, no actors |
| `c3-hugh` | Hugh and Biscuit at the door, Biscuit leaning on the bin |
| `c3-bin` | Mommy at the bin with a scoop, Biscuit and Thimble at the edge |
| `c3-scale` | The brass scale close, Audrey's hand on a pan |
| `c3-begs` | Biscuit's big round eyes over the bin, close |
| `c4-light` | The room in amber light, no actors |
| `c4-maple` | Daddy and Maple, Maple sore pose, ears back |
| `c4-ears` | Close on Maple's pinned ears and the bandaged foreleg |
| `c4-hooks` | The wall of hooks and cubbies; Daddy pointing |
| `c4-gate` | The window view of the open gate; Mommy in the foreground with hands on hips (asking, not cross) |
| `c5-dark` | The stable exterior at night, lantern, a far flash |
| `c5-lantern` | Daddy with the lantern, the stalls behind |
| `c5-maple` | Maple standing close beside Thimble in the dark, Mommy at the door |
| `c5-quilt` | The torn old blanket on a hook, the quilting frame |
| `c5-flash` | A lightning flash on Thimble pressing against Audrey |
| `c6-meadow` | The wide washed meadow, no actors |
| `c6-pump` | Mommy at the broken pump with a pail |
| `c6-friends` | Daddy at the gate, the six children arriving small in the distance |
| `c6-pails` | The pails in a row on the grass, close |

### 6.8 Buttons, frames, strips, tags

* **Main action** (Begin, Continue, Next day, Weigh): felt stadium 84 high, marigold `#F2B31F` with a cream blanket-stitch edge, ink `#3A1E3C` word in Sniglet 26 px, an embroidered icon at the left (28 px).
* **Secondary** (New game, Sewing room, Quilt, Stay and look): 84 or 64 high, raspberry or teal felt with a cream or marigold edge, cream word.
* **Round icon buttons** (Home, Help, toggles, close, undo): a felt disc (64 or 84) with a blanket-stitch ring, a stitched icon, a label under it in Andika 15 px bold for the ones that have words (Home, Help, Undo; toggles have an aria-label and show their state by a stitched slash).
* **Icon set** (embroidery-style, drawn as running stitch and satin on a disc): home (a little barn), help (a thimble), sound (a note), voice (a mouth/speech), undo (a curved arrow of thread), start over (a spool), next (a needle with thread), hear (a speaker), close (two crossing stitches), quilt (a square of four patches), sewing (a needle and a button), grown-ups (an open book).
* **Text strip**: a cream pinked strip (tooth 7) with grain, ink text 26 px, the speaker button inside its left end, a 4 px shadow below. Never over a face or the focal light. On story cards it sits in the lower third with a 6 px gap to anything.
* **Cards** (job cards, choice options, care cards): a pinked rectangle with a blanket-stitch inset and a picture centred; the word in Sniglet 22 px underneath, on a cream tag if the card is darker than 40% luminance.
* **Frames**: the quilting frame and hoop are felt-wrapped wood drawn as a darker plum band with blanket stitches, never a box.
* **Focus** (keyboard): a dashed marigold running-stitch ring, 4 px.
* **Disabled**: 55% opacity and no stitch highlight; never red.
* **Accessible names**: every control's accessible name is its visible word, or an `aria-label` for icon-only ones; the text strip is `aria-live="polite"`; colour is never the only cue (shape, pose, motion, position carry the same information).
* **No ellipsis, no clipping**: text is never cut with `text-overflow`; a strip grows to three lines if a line needs it. Test the longest line of the game (74 characters) in every holder at every viewport.
* **No two labels touch** and none is cut by an edge: measure `scrollWidth <= clientWidth` for every label at 1024 x 768, 768 x 1024, 1366 x 1024, 744 x 1133 and 390 x 844 in the layout test and give the button more room before shrinking type.

### 6.9 Motion

| Name | What and how long | Notes |
|---|---|---|
| Breath | body scaleY 1.015 sine, 4.5 s | all animals and people (people 0.8%) |
| Blink | eye lid 140 ms, every 3 to 6 s random | |
| Ear flick | ear +-12 degrees, 220 ms, every 5 to 9 s | |
| Tail sway | +-3 degrees at 0.3 Hz; swish +-14 at 1.2 Hz when glad | secondary lag 80 ms |
| Hair/mane sway | ponytail and mane lag the body by 140 ms | `approach` rate 8 |
| Lantern flicker | glow alpha +-4%, low-passed noise | |
| Rain, mist, dust, butterflies | canvas/transform loops | pause when hidden |
| Pluck / settle / return | 80 ms lift, 150 ms spring settle, 250 ms arc return | |
| Flutter wave (solved bunting) | flags rotate +-8 degrees in a wave left to right, 60 ms apart | |
| Beam tilt | spring (stiffness 90, damping 11), overshoot about 1.5 degrees | |
| Pour | source tilts 40 degrees over 300 ms, level eases 700 ms, tilts back 300 ms | |
| Fold / turn | the far half flips about the line over 700 ms with ease-in-out and settles at 70% opacity over the near half | |
| Patch turn | 90 degrees in 220 ms with a tiny overshoot | |
| Pose change | spring 350 to 800 ms depending on the pose | the `pleased` line appears as the pose lands |
| Square sewing | stitches draw themselves (stroke-dashoffset), border 2.5 s, unicorn drops in 0.8 s with a bounce, her work 1.5 s, button 0.5 s, label 1 s; tap skips to the end | |
| Camera pan | 900 ms ease-in-out between card cameras | |

**Transition between screens**: *needle and thread*. The next screen mounts underneath. A felt flap (the old screen's snapshot is not kept; instead a full-stage `div` of the day's ground colour with a pinked edge, a `clip-path: polygon(...)` generated by `pinked`) wipes diagonally from the bottom-left to the top-right in 700 ms (`ease.inOutCubic`) while a running stitch (a short dashed SVG line in cream) travels along the leading edge and leaves a trail. Total 700 ms; input is hushed for 600 ms (`hushPointers(600)`). **Reduced motion**: a 200 ms cross-fade and no stitch travelling.

### 6.10 Title scene

A living illustration of the barn exactly as she left it, so it is different each time she returns (`title.state = trust level`, derived from the last finished day):

| Level (days finished) | Sky and weather | Thimble | Audrey |
|---|---|---|---|
| 0 (new) | Dusk rain, lantern | Only her eyes and ears in the dark of the barn door (scared: wide eyes with the white showing, stiff pricked ears) | Standing at the left with a lantern (carry pose), looking toward the door |
| 1 | Night rain easing | In the doorway, wary | Sitting on the straw (sit pose), her hand out |
| 2 | Misty dawn | At the door, one hoof outside, head up | Standing with a ribbon in hand |
| 3 | Noon | Sniffing a bucket held by Audrey | Holding the bucket |
| 4 | Late afternoon | Following Audrey, walking beside Maple | Standing between them |
| 5 | Clearing night with stars | Leaning her head on Audrey | Standing, a hand on her neck |
| 6 | Morning meadow | Running in the meadow toward the viewer, a wave of flowers | Arms out, glad |

The banner: a felt banner hung between the barn's two gable beams, **Unicorn Stable** in satin-stitch lettering (SVG `<text>` in Sniglet 800 with `fill="url(#satin-M)"`, a cream blanket-stitch edge on the banner, a raspberry outline stitched as a running stitch); two small felt unicorn heads at its ends. Letters 14% of the stage height in landscape. Nothing covers Thimble's face or the lantern.

Buttons (see 6.6): with no save, **Begin** (main). With a save: **Continue** (main, with a small stitched sub-tag "Day 3: Scoops and Scales" at 17 px under it, or "Sewing room" if she last left it) and **New game** (secondary). **Sewing room**, **Quilt** and **Grown-ups** always. **New game** asks once: a pinned cloth with a picture of the quilt folded away, the line `confirmNew.ask` spoken, two equal buttons (Start again, Keep my story). New game replaces `story`, `puzzle`, `work` and the quilt's day squares; it keeps `wardrobe`, free quilt squares and `settings`.

### 6.11 Icons

* **App icon** (`scripts/icon.svg`, 1024 x 1024 source; `make-icons.mjs` renders 192, 512 and a maskable 512 with `sharp` as a dev dependency, `npm i -D sharp`; if offline copy it from `sparkle-studio/qa/node_modules`): a raspberry felt square with quilted diamond stitching, a cream felt unicorn head appliqué (lilac forelock in satin, a marigold horn with spiral stitches, a bead eye, a cheek) centred at 62% of the width, a marigold blanket-stitch ring inside the edge, a button in the lower right. The maskable version keeps all content inside the central 80% and extends the raspberry ground to the corners. `make-icons.mjs` must not draw the old cream/oak palette any more. Also write `apple-touch-icon.png` (180).
* **favicon.svg**: 64 x 64, a raspberry rounded square, the cream unicorn head with a marigold horn and a dot eye, no filters.
* **Hub tile** (`meta.js`, `TILE_ICON`, `viewBox 0 0 160 150`, no filters, under 3 kB): a lilac felt patch with a pinked edge, the cream unicorn head with a raspberry mane and a marigold horn, a blanket-stitch border (dashed teal), a marigold button. `meta.name` is `'Unicorn Stable'`, `hue` `'#B79AE3'`.
* `manifest.webmanifest`: `name` "Unicorn Stable", `short_name` "Unicorn Stable", `description` "A felt storybook stable with puzzles for a bright five-year-old", `background_color` `#2A0F2E`, `theme_color` `#7A2F66`. `index.html`: `theme-color` `#7A2F66`, `html, body { background: #2A0F2E; }`, the same description.

---

## 7. Sound spec

Character: a **felt marimba and cloth**. Soft sine and triangle notes with a gentle 2.76 partial (as the old `tones.js` did), the texture of thread, wool and buttons, and a very quiet ambient bed per day. Everything goes through `withMix(audio, (ctx, dest, t) => ...)`; nothing is louder than 0.25 peak; most are 0.04 to 0.14. Never a slide on a note, never a buzzer. Voice budget: at most 10 sounds alive at once and at least 60 ms between two sounds of the same name. `Sound` toggle off: only voice remains. `Voice` toggle off: only sound.

**Scale for every tune and for `sew`**: D major pentatonic: D4 293.66, E4 329.63, F#4 369.99, A4 440.00, B4 493.88, D5 587.33, E5 659.25, F#5 739.99, A5 880.00 Hz.

| Name | When | Recipe |
|---|---|---|
| `pluck` | piece lifted | triangle 440 to 330 Hz over 70 ms, lowpass 1200 Hz, gain 0.10, attack 4 ms |
| `sew` | piece accepted | a "needle through felt" burst (noise, bandpass 2200 Hz, Q 3, 60 ms, 0.05) plus a marimba note: sine at the scale degree `index mod 9` of the slot (so a pattern built left to right climbs the scale), 2.76 partial at 0.2, attack 10 ms, decay 450 ms, gain 0.12 |
| `whisp` | piece returned | noise, lowpass sweeping 1800 to 600 Hz, 140 ms, gain 0.05 |
| `solved` | puzzle solved | D4, F#4, A4, D5 as marimba notes 110 ms apart, decay 900 ms, gain 0.14, through a two-tap delay (180 ms and 360 ms, feedback 0.25) |
| `button` | any button | sine 1800 Hz 20 ms gain 0.06 plus a thud (sine 120 Hz, 40 ms, 0.05) |
| `page` | story Next | noise, bandpass 2500 Hz swept to 1500, 200 ms, 0.05 (cloth rustle) |
| `hook` | cubby item accepted | two ticks: sine 900 Hz and 1350 Hz, 30 ms each, 40 ms apart, 0.07 |
| `fold` | quilt fold | rustle 500 ms (noise bandpass 1800, Q 0.8, 0.06) and a soft thump at the end (sine 90 Hz, 120 ms, 0.1) |
| `turn` | patch turn, half turn | rustle 220 ms |
| `pour` | pour | noise bandpass 900 to 500 Hz over 700 ms (0.05) with 5 to 8 water blips (sine 600 to 900 Hz random, 25 ms, 0.03) |
| `drip` | drops, water to pail | sine 1100 to 700 Hz, 60 ms, 0.05 |
| `tilt` | scale settles | a quiet sine 150 Hz, 180 ms, follows the angle, 0.03 |
| `square` | square sewing | eight ticks 70 ms apart, pitch rising a scale step each (sine, 20 ms, 0.07) |
| `pleased-hand` | she sniffs your hand | two noise puffs (bandpass 700 Hz, 80 ms each, 0.04) |
| `pleased-towel` | towel | noise swish, bandpass 1200 Hz with 8 Hz tremolo, 300 ms, 0.05 |
| `pleased-apple` | apple | two crunches (noise, highpass 1500 Hz, 40 ms, 0.07), 90 ms apart |
| `pleased-water` | water | 5 blips (sine 600 to 900 Hz, lowpass 1400 Hz, 30 ms, 0.04) |
| `pleased-blanket` | blanket | a soft thump (sine 110 Hz, 100 ms, 0.07) and a breathy fall (noise lowpass 600, 400 ms, 0.03) |
| `pleased-hum` | hum | a four-note lullaby A4 F#4 D4 F#4, triangle with 5 Hz vibrato, 380 ms each, gain 0.06 |
| `pleased-brush` | brush | three swishes (noise bandpass 2000 Hz, 140 ms, 0.04) |
| `pleased-run` | run | four soft clops (sine 120 to 80 Hz, 60 ms, 0.06) alternating, pitch jittered by 6% |
| `whicker` | a unicorn greets (not speech) | sawtooth 200 to 280 Hz through two bandpass formants (700 and 1800 Hz), 7 Hz vibrato, 450 ms, gain 0.05 |
| `snuffle` | sniffs | two noise bursts (bandpass 500 Hz, 80 ms, 0.04) |
| `sigh` | relaxes | noise lowpass 600 Hz falling, 700 ms, 0.04 |
| `stamp` | Maple stamps | sine 90 Hz 80 ms plus noise burst, 0.08 |
| `breath` | asleep | very slow noise swell, lowpass 400 Hz, 2 s, 0.02, looped while asleep |

**Ambient beds** (one per day, gain 0.05 at most, fade 1.5 s in and out, off with the Sound toggle, paused when hidden): 1 rain (pink noise lowpass 3 kHz, plus roof drops: sine 1.2 to 2.4 kHz, 15 ms, 0.02, every 80 to 300 ms); 2 dawn (two sines D3 and A3 at 0.012 and two bird tweets, triangle 2.4 to 3.2 kHz, every 9 s); 3 noon (a faint insect hum: noise bandpass 4 kHz with 40 Hz tremolo, 0.008); 4 afternoon (a clock tick: sine 2 kHz 8 ms at 1 Hz, 0.01, and a very low creak every 12 s); 5 storm (the rain bed plus thunder 1 to 2 s after each flash: noise lowpass 160 Hz, attack 0.3 s, decay 3 s, 0.12); 6 meadow (wind: noise bandpass 400 to 900 Hz slowly modulated, 0.02, and birds).

**Thimble's tune** (the resting scene, the square sewing and the final stitch; felt marimba 0.06 with a D3 and A3 pad 0.012): at 72 BPM, quarter notes: D4 F#4 A4 | F#4 D4 E4 | F#4 E4 D4 | (rest). Days 1 to 4 add one bar each (Day 1 plays bar one, Day 4 all four); Day 5 adds the pad; Day 6 plays all four bars with the pad and the final stitch ends on a high D5.

---

## 8. Save schema and migration

Key stays `'sparkle-games:unicorn-stable'` (the string must appear literally in `save.js`: the gate finds keys by regex and overwrites them with broken payloads). The payload is versioned (`v: 2`) but **the version is never trusted**: every field is validated by type.

```json
{
  "v": 2,
  "settings": { "voice": true, "sound": true },
  "story": {
    "day": 1,
    "started": false,
    "done": { "c1-hello": 2, "c2-tells": 1 },
    "choices": { "1": "wait", "2": "sharp" },
    "mended": { "2": true },
    "words": { "1": true },
    "where": { "screen": "jobs", "day": 1, "card": 0 },
    "finished": false,
    "thread": "R"
  },
  "puzzle": { "id": "c3-two", "snap": { "facts": { "thimble": ["wary"], "clover": ["easy"] }, "log": [["run", "clover"]] } },
  "work": { "p4-ways": ["RTRTRTRTR"], "s2-order": [3, 0, 2, 1], "t3-make-labels": { "rowAttr": "kind", "colAttr": "whose" }, "q3-fold-or-turn": { "which": "mirror", "grid": [["LTTL"]] } },
  "quilt": { "free": [ { "bg": "R", "items": [ { "t": "felt", "shape": "heart", "x": 0.5, "y": 0.5, "s": 1, "r": 0, "c": "M" } ] } ] },
  "wardrobe": { "look": { "coat": "cream", "maneColor": "pink", "maneStyle": "flow", "horn": "gold", "wings": "feather", "cutie": "heart", "extras": ["bow"] }, "outfits": [] }
}
```

**Fields**: `settings.*` booleans (default true). `story.day` integer 1 to 6 (default 1). `story.done` maps a *known puzzle id* to an integer 1 to 99; unknown ids are dropped. `story.choices` maps `"1"` to `"5"` to one of that day's option ids (from `lines.mjs`); anything else is dropped. `story.mended` booleans per day. `story.words` booleans per day. `story.where.screen` one of `cards`, `choice`, `jobs`, `puzzle`, `rest`, `quilt`, `sewing` with `day` 1 to 6 and `card` 0 to 9. `story.thread` one of `R`, `T`, `M` (the final stitch). `story.finished` boolean. `puzzle` is null or `{ id, snap }` where `snap` is accepted only if the puzzle module's `restore(snap)` returns a valid state, otherwise the puzzle starts fresh. `work` entries are validated by the same module, unknown ids dropped. `quilt.free` at most 12 patches, each `bg` one of `R T L M C`, at most 60 items and 600 path points in total per patch, every number clamped to its range (`x`, `y` in 0 to 1, `s` 0.5 to 3, `r` 0 to 360), unknown shapes dropped. `wardrobe.look` through `decodeLook` (unknown ids fall back to the starter), `outfits` at most 12 and no duplicates (`sameLook`).

**Sanitizer behaviour** (`sanitizeSave(raw)` is total: it never throws and always returns a complete v2 object):
1. Not an object (or `null`, an array, a string): `emptySave()`.
2. `v === 1`, or no `story` and has `look` or `album`: **migrate from v1** (below).
3. Anything else, including `{"v":99,...}` and the gate's `{"v":2,"chapter":"zz","done":7,"progress":null}`: read each field of the v2 shape on its own with defaults. Wrong types are ignored, never thrown on.
4. Storage: `loadSave()` wraps `getItem` and `JSON.parse` in `try/catch`; `writeSave()` wraps `setItem`; if storage throws, the in-memory state is used for the whole session and nothing complains. Debounced save (250 ms) plus a flush on `visibilitychange` (hidden), `pagehide`, and immediately after a solved puzzle, a choice and a kept creation.
5. `story.started` is true after Begin, so the title shows **Continue** exactly when `started` is true or `story.done` has any entry or `puzzle` is not null.

**Migration from the current key** (`v: 1`, shape `{ v, look, album, wishes, seen }`):

* `look` becomes `wardrobe.look` through `decodeLook(raw.look, ALL_OPEN)` (all bonus items are open; `stable` is dropped; ids are kept).
* each photo in `album` (a look) becomes an entry of `wardrobe.outfits` (up to 12, no duplicates).
* `wishes` and `seen` are dropped; presents are not carried (everything is open).
* `story`, `puzzle`, `work`, `quilt` start empty: her story begins fresh and the title shows **Begin**, but the sewing room already holds her old unicorn look and outfits (Plum wears her old look).
* The migrated v2 payload is written on the next save; a v1 payload is never written again.

Old coat, mane, horn, wing, mark and extra ids are kept in `wardrobe-data.js` with new felt colours, so nothing falls back to the starter by accident.

---

## 9. Module plan, test hook, play script, test plan

### 9.1 Module plan

```
src/main.js                    whenStyled(() => mount(root, { audio, onHome }));  (home still goes to the hub URL)
src/ready.js                   copied from sparkle-studio/shared/ready.js  (+ test/ready.test.js)
src/voice/speakers.js          add:  'unicorn-stable': { voice: 'F3', speed: 0.78, pitch: 1 }   (the only edit in src/voice)
src/games/unicorn-stable/
  meta.js, tile.js             hub tile (6.11)
  game.js                      mount(): stage, ResizeObserver, router, services; returns destroy()
  lines.js                     from docs/design/lines.mjs
  story.js                     what comes next: cards, choice, jobs, between lines, closing, square, rest, pause counter
  save.js                      schema v2, migrate, sanitize, debounced store
  testhook.js                  window.__sparkleTest (9.2)
  puzzles/data.js              from docs/design/puzzles.mjs
  puzzles/{care,pattern,scale,sort,quilt,pour,apples}.js   PURE: start(), apply(), isSolved(), next(), snapshot(), restore()
  puzzles/index.js             registry by id and type
  views/{care,bunting,scale,cubbies,quilt,pour,apples}.js  DOM and SVG; use input/pick.js; report moves to the host
  screens/{title,cards,choice,jobs,puzzle,rest,square,quiltview,sewing,patch,grownups,confirm}.js
  input/pick.js, input/stroke.js
  hint.js                      the ladder, the helper hand, the quiet wiggle (timer injected)
  art/{palette,felt,bake,unicorn,people,sets,props,weather,ui,icons,quilt-art}.js
  sound/{felt,ambient,tune}.js
  wardrobe-data.js, wardrobe.js, parts.js
  game.css
scripts/make-icons.mjs, scripts/icon.svg, scripts/play.mjs
```

Pure modules (`puzzles/*`, `save.js`, `story.js`, `hint.js`, `input/*`, `art/felt.js` path helpers) import no DOM so `node --test` runs them. Views take a host object `{ move(), solved(), say(), el }`. Rules for the host (`screens/puzzle.js`): it owns the chrome (Home, Help, Undo, Start over, toggles, text strip), the autosave, the hint ladder and the `window.__sparkleTest` links.

**Delete**: `stable.css`, `art.js`, `icons.js`, `looks.js` (replaced by `wardrobe-data.js`), `wishes.js`, `hosts.js`, `panels.js`, `field.js`, `tones.js`, old `tile.js`/`meta.js` bodies, `src/kit/physics.js`, `src/kit/wood.js` and their tests (`kit-physics`, `kit-wood`, `stable-wood`, `stable-wishes`, `stable-panels`), `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt`; remove `matter-js` from `package.json` and the lock file. Keep `kit/motion.js`, `kit/touch.js`, `press.js` and their tests. `src/art/friends.js` only if unused.

### 9.2 `window.__sparkleTest`

Installed in `mount()` always (it only reads). Nothing in it changes what a player sees or can do.

```js
window.__sparkleTest = {
  version: 1,
  state(),     // { screen, day, puzzle: { id, type, solved, progress: { placed, total } } | null,
               //   done: [puzzleIds], hasSave, settings, viewport: { w, h }, busy, line }
  buttons(),   // { name: { x, y, w, h } } centres in page pixels, only visible, enabled ones:
               //   begin continue newgame sewing quilt grownups home help undo startover next
               //   rest-look rest-next rest-sew confirm-yes confirm-no job:<puzzleId> option:<id> ...
  next(),      // null | { kind: 'tap'|'drag', from: {x,y}, to: {x,y}|null, note }
               //   the single next step from the CURRENT state, from the same solver as the hint ladder
  solution(),  // the stored solution data of the current puzzle
  puzzles(),   // { 1: [ids], ..., 6: [ids] }
};
```
`busy` is true during screen transitions, **the 600 ms input hush after a screen opens** (`hushPointers`), and any pose or tilt animation, so a script that waits for `!busy` never taps into a swallowed window. Screen names: `title`, `cards`, `choice`, `jobs`, `puzzle`, `rest`, `square`, `quiltview`, `sewing`, `patch`, `grownups`, `confirm`.

### 9.3 `scripts/play.mjs` (the gate contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns `{ solved, continued, reset }`. Use only `tap`, `drag` and `reload` for game input (real pointer events); read positions with `__sparkleTest`. Never tap Home (it leaves for the hub URL, which the gate counts as an external request).

1. Wait until `__sparkleTest.state().screen === 'title'`, `hasSave` false. `shot('title')`.
2. Tap `begin`. Loop: while `screen === 'cards'` wait for `!busy`, tap `next` (5 cards; `shot('cards')` once).
3. At `choice`: tap `option:wait`; tap `next` through the result lines until `jobs`. `shot('jobs')`.
4. Job 1 `c1-hello`: tap `job:c1-hello`. Solve with **drag** moves: repeat `next()`; `drag(from, to)`; wait for `!busy`. `shot('care')`. Assert `puzzle.solved`. Tap through the glad line to the job board. (`solved` = 1.)
5. Job 2 `c2-tells`: solve with **tap-tap** (`tap(from)` then `tap(to)`), proving both inputs. (`solved` = 2.)
6. Job 3 `c3-two`: do exactly one step (`run` Clover). Record `progress`. `await reload()`. Assert the title has `continue` (and not only `begin`). `continued` is true once `continue` is tapped, `puzzle.id === 'c3-two'` and `progress` equals the recorded one, and Thimble and Clover are in the same state. `shot('continued')`.
7. `await reload()` again. Tap `newgame`; assert `screen === 'confirm'`; tap `confirm-yes`; assert `hasSave` is false and `done` is empty. `reset` is true.
8. Return `{ solved: 2, continued: true, reset: true }`. The harness takes the `end` screenshot and runs the small-target layout check.

Both orientations work because every coordinate comes from `buttons()` and `next()`; the viewport only changes the layout.

### 9.4 Test plan (`npm test`, `node --test`)

| Test file | What it proves |
|---|---|
| `test/puzzles-data.test.js` | ids unique (19), every day's jobs exist in `lines.js`, every puzzle has `idea`, `d`, a solution; imports `data.js` |
| `test/puzzles-care.test.js` | port of `careApply`, BFS: shortest 3 / 5 / 6 steps (and 1 / 12 / 15 shortest orders), no dead ends, `next()` from every reachable state ends at the goal, `loud` and `uses` rules |
| `test/puzzles-pattern.test.js` | `expect` strings; uniqueness of completions for p1 to p3; p4 has exactly the 3 listed solutions; `lineStatus` finds the first conflict; `next()` |
| `test/puzzles-scale.test.js` | s1 has exactly 2 level placements; s2 order; s3 each sack levelled with weights on both pans and none on one pan; tilt function; order solver comparisons |
| `test/puzzles-sort.test.js` | t1 and t2 one cubby per item and the hidden row; t3 has 6 valid label families; placement and tag acceptance rules |
| `test/puzzles-quilt.test.js` | `mirLR`, `mirTB`, `rot90`, `canon`; Q1 unique; Q2 frozen `solutionGrid` is symmetric on both axes; Q3 both frozen finishes are solved, differ in 8 of 16 patches and use the same basket; `symTB`, `symRot180` |
| `test/puzzles-pour.test.js` | `pourApply` never exceeds capacity, conserves total when no fill or empty; R1 shortest 6; R3 shortest 7 and conserves 8; the stored solutions replay to the goal |
| `test/puzzles-apples.test.js` | for all 9 positions the strategy finds the heavy apple in two weighings; one weighing cannot (3 < 9); `candidates(log)` is one apple exactly when two weighings were well chosen, and more than one otherwise; Thimble's refusal rule |
| `test/lines.test.js` | port of `lines-check.mjs` (12 words, known speakers, every job has text, `between` keys, `after` within range) |
| `test/save.test.js` | `emptySave`; round trip; v1 to v2 migration with a copy of a real v1 payload (look, album, wishes, seen) including a wrapped-present id; the gate's broken strings (`{"v":99,"x":[1,` and `{"v":2,"chapter":"zz","done":7,"progress":null}`); `getItem` and `setItem` throwing; limits (13 outfits, 61 patch items, huge numbers); `puzzle.snap` rejected by `restore` |
| `test/story.test.js` | the flow: cards, choice slot, between lines by count, closing, square, rest, pause counter after three rests in memory, no auto next day |
| `test/pick.test.js` | drag within snap radius, release away returns home, tap-tap selection, deselect, second finger ignored, pointercancel |
| `test/stroke.test.js` | speed rule (450 px/s) with fake pointer events and a fake clock |
| `test/hint.test.js` | ladder climbs 1 to 3 and resets on progress; wiggle fires once at 25 s idle and not again until new input |
| `test/felt.test.js` | `pinked` closes, `blanket` produces the expected number of stitches for a known path length, seeded grain is deterministic, palette hexes are valid and the ink on cream contrast is above 7 |
| `test/sound.test.js` | every name in the registry runs on a fake `AudioContext` without throwing and respects the 60 ms rate limit and 10-voice cap (use `voice-fakes.js` as the pattern) |
| `test/ready.test.js` | from `sparkle-studio/shared` |
| Existing `audio-session`, `press`, `voice-*`, `kit-motion`, `kit-touch` | stay green |

**Visual QA** (not in `npm test`, run by the builder from `sparkle-studio/qa/tmp/unicorn-stable/`): screenshots of every screen at 1024 x 768, 768 x 1024, 1366 x 1024, 744 x 1133 and 390 x 844; a script measures every label (`scrollWidth <= clientWidth`, no two labels overlapping, none within 8 px of an edge), every button (at least 64 px; 84 for main actions), and Audrey's rendered height (at least 20% of the stage on the title and in play). **At least four look-and-improve rounds** on: the title, Thimble (every pose in 6.5), Audrey, one board per mechanic. Read the screenshots with the image viewer and fix what looks cheap before moving on.

---

## 10. Build order and commits

Commit after each finished step (Bible rule: one real step, one commit, message says what changed for the player or the code; never amend, squash, rebase or push; trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`). The repo builds at every commit where practical. Target about 80 commits.

1. **Foundation** (6): fonts and licences, `sw.js` REQUIRED, `ready.js` and its test, `main.js` start guard, palette and `felt.js` helpers with tests, `bake.js`, remove matter-js and the wooden kit, `speakers.js` narrator.
2. **Data** (4): move `puzzles.mjs`, `lines.mjs`, the solvers as `puzzles/*.js` with tests (one commit per type: care, pattern, scale, sort, quilt, pour and apples).
3. **Save and story** (4): `save.js` v2 with migration and tests; `story.js`; `testhook.js` skeleton; `lines.js`.
4. **Stage and chrome** (5): the stage and `ResizeObserver` layout, buttons, text strip, toggles, transition, `pick.js` and `stroke.js` with tests.
5. **Art, in rounds** (about 20, each a screenshot round): unicorn parts, Thimble poses (one commit per pose group), Audrey (idle, reach, sit, glad), Mommy and Mia, Hugh and Daddy, the six sets (one per day), props (bunting, scale, cubbies, quilt frame, pails, apples), weather, quilt squares.
6. **Screens** (8): title (with the progress states), cards, choice, jobs, rest, square sewing, quilt view, grown-ups, confirm.
7. **Puzzles** (19+): one commit per puzzle view and its data hookup, in day order, each followed by a `gate --quick` run: care (3), bunting and braid (4), scale (3), cubbies (3), quilt (3), pour (2) and apples (1).
8. **Sound** (3): the felt sounds, the ambient beds, the tune.
9. **Free play** (4): wardrobe data recoloured, Plum, the patch bench, the pegs and free squares on the quilt.
10. **Help** (2): the hint ladder, the quiet wiggle; undo and start over.
11. **Finish** (6): icons and manifest, README, `play.mjs`, the full gate, the layout measurement round, a final read of every line in every viewport, dead code removal.

**Gate notes for the builder**: `play.mjs` must pass in Chrome and WebKit at 1024 x 768 and 768 x 1024; the saves test writes `{"v":99,...}` and the `chapter: "zz"` payload under every `sparkle-` string literal in `src/games/unicorn-stable/` (including any other `sparkle-...` string you add; avoid adding new ones); the late-stylesheet check compares element sizes at 2.6 s (section 6.3); the offline check needs every `REQUIRED` path in `dist`; the gate checks COEP headers and external requests, so no CDN, no font service. Do not edit the gate; if it is wrong, say so in the result.

**Budget.** Total JS stays under 900 kB (the current build is about 200 kB with the voice engine); the game's own code is expected near 250 kB before gzip, the data (lines, puzzles) about 40 kB. No new runtime dependency. First paint is the flat title (no waiting on bakes).

**Watch-outs.** (1) iPad Safari filters are slow: bake, never animate a filtered element. (2) `mix-blend-mode` over big layers is expensive on iPad: use it only on the grain overlay and the light layer, both one element each. (3) Home is the hub link: never tap it from tests. (4) Deleting a `REQUIRED` font path without updating `sw.js` breaks installs silently. (5) The apples puzzle has a deliberate limit of two weighings per try; it is the only place where an action is spent, and it refills for free. (6) Every spoken line may be cut off: never put a puzzle rule only in speech.


---

## 11. Build notes: what changed while building

The design held. These are the places where building it showed a better way. Each is a real change, not a wish.

**Art pipeline**
* **No bake step.** `art/bake.js` was never written. A character is made of separate `<svg>` parts, each with the `felt` filter on its own group, so the browser rasterises a part once and then only moves the layer. Backdrops are four inline SVG layers with the cheaper `felt-lite` filter on their silhouettes. The gate runs in Chrome and in WebKit with these and the scene is drawn from the first frame (there is no flat-then-baked crossfade to wait for). This has not been timed on an iPad.
* **Lettering on the title is inline SVG text** (Sniglet, with the satin pattern as its fill and a dashed stitched outline), not text baked through an `Image`, because a document loaded through `Image` cannot use the page's fonts.
* **Ears and horn ride inside the head element**, so they follow the neck and add only their own turn. Rotating them as separate parts about their own pivots left them behind when the head lifted.
* **The mane is a braided row of satin locks along the crest and the tail six thin locks**; the first build used wavy satin sheets and they read as folded paper. Doll manes (the sewing room) still use sheets.
* Felt shapes are written as point lists and smoothed with a Catmull-Rom curve (`felt.js`), which is faster to author than path strings and can be tested without a DOM. Fibres standing off the edge come from the same points.

**Layout**
* The title's **Sewing room** and **Quilt** buttons moved up beside the roof so they never cover Audrey's face; in portrait the banner sits at 11 to 31% so Home does not cover its end. On a new game Thimble stands scared in the doorway, small, with the white of her eye showing, rather than being only eyes in the dark.
* The text strip has three places: top (puzzles), bottom (story cards, choices, the board, sewing a square) and just above the buttons (the resting scene). The quilt line starts below Home.
* The choice cards sit in the upper wall, not over Audrey. On day 1 the mending step shows the same two cards again; choosing to wait mends it.
* The braid (`p3-growing`) is a triangle of five rows of beads, so every bead is a 64 px target; a 15-slot vertical braid would have been 36 px each.
* The care tray, shelves and bowls keep clear of Undo, Start over and Next. Help sits under the two toggles (in the top row between Home and the toggles on a phone); Back (sewing room, quilt, patch bench) takes Help's place there, below the toggle labels.
* The grown-ups sheet has two pages (what it teaches; talk, do, credits), because the page guard stops touch scrolling and the text would not fit a phone.

**Play**
* Placed quilt patches turn on a tap (`data-tapturn` in `input/pick.js`); patches in the basket select for tap-tap as everywhere else.
* In the heavy-apple puzzle a tap on an apple selects it like every other piece. Leaf markers are put on with a **Markers** button (`data-btn=mark`) that works for one tap and one leaf, then turns itself off (round 1 review: a mode that stays on made the apples look frozen).
* **Hint for `s2-order`**: the first design (compare adjacent pairs of her row) made her row jump about. It is now selection by weighing: put wrong sacks back, find the lightest of the rest by comparing, lay it in the next free place (`order.next`, proved by `test/puzzles-scale.test.js`).
* **Strokes** (Clover's apology, walking Biscuit): after she picks the mending card a soft zone appears over the animal; a slow drag moves it on, a fast one makes her flinch and says the gentle line once. A plain tap also counts a little (six taps finish it), so a switch or a very small hand is never stuck.
* **The Next button** after a solved job appears after at most 1.6 s even while a longer celebration (the quilt folds) is still running.
* A care puzzle's start state, hints and every refusal come from `puzzles/care.js`; the body reactions (`rig.js`) come from the same fact words, so the pose is always what the rules say.

**Tests and gate**
* `scripts/play.mjs` waits 450 ms between two presses of Next: `bindPress` ignores a second press inside 350 ms on purpose.
* The save is written at once after every accepted move, so the reload in step 6 of the play script finds the same board.
* The design-time scripts in `docs/design/` import the data and words from `src/` so there is one source of truth.
* Commit trailer: the first build used `Co-Authored-By: Claude Sonnet 5.5`, from the session's attribution rule (the task text named Opus 5.6); the review round's commits carry the Opus 5.6 trailer its task text names.


---

## 12. Review round 1: what changed and why

Two critics played the finished game. Every finding was reproduced first; these are the fixes.

**Phones (390 x 844).** The caption strip sat on the Next button and on Help. Now: Help sits in the top row between Home and the toggles; on the story pages the caption sits above the Next row and its Hear button sits on that row, so the text column is the full width; long speech is shown one line after another (anything over 60 characters, or any on a phone). The quilt's fold buttons were a full-width container that swallowed taps meant for the patches under it: the container no longer takes pointer events. `scripts/play.mjs` now checks at the cards, the choice, the board and every puzzle it opens that the centre of each main control hits the control itself.

**Boards.** The sorting and quilt boards are felt hangings in lilac with stitched pockets, hung by cords, at most 55% of the picture high, so Audrey and the animals stand in a band along the floor below them (`boardLayout` in `scenes.js`). Item rails and the patch basket start at 64% of the width. On the free-labels board in portrait nobody stands in front of the barn (two trays).

**Characters.** The unicorns were redrawn as felt ponies: a round head with a small muzzle and a big eye, an upright arched neck, short pointed ears, a thick stitched horn, shorter tapered legs (`lift` is negative for the adults), a haunch seam, a braided row of satin locks for the mane, a foal with a head 14% larger and a body 16% smaller (`scene.js`). Wet is a matted belly, not a plum copy of the barrel. Audrey has one soft honey hank of hair, a raspberry top, bigger hands, and poses that answer the game: she reaches when a piece goes in and is glad when the job is done. Ears flick every six to nine seconds and heads nod slowly (still under reduced motion).

**Places.** Opening cards have the day's animal and Audrey in them. Rest scenes keep the figures above the caption and buttons. The title steps Audrey aside from the Continue button; mist lies behind the figures. The storm barn's stall plates are gone (they never matched where the animals stood). The sewing room has a window, hanging spools, a shelf and a pincushion; its wings are a fan of felt plumes; the peg rail only shows once an outfit is kept. The square screen shows one Audrey kneeling and the day's animal beside the hoop. The last stitch is a smaller quilt with the thread choices at its side, marigold ready, and it can be started from either end. The bunting hangs itself along the eave when it is done. The pour puzzle has a real trough.

**Rules and saves.** A finished puzzle takes no more moves and Undo does nothing once it is solved, so Continue can no longer reopen a solved board with no way out (and a puzzle that opens already solved shows Next at once). Continue from an empty job board goes back to the board. `localStorage` itself throwing no longer blanks the page. A screen that fails to open falls back to the title instead of freezing the thread flap. The patch she is stitching is kept as `quilt.draft`. The covered label in `t2-hidden-label` stays covered until she places a ribbon of her own. Apple markers are one tap and one leaf. Hint rungs ring the row and column, not the whole board. The very first puzzle shows one move after eight quiet seconds.

**Harder where it was too easy.** `p2-three-colours` has four holes needing all three colours, `p3-growing` needs one teal and four raspberry, `s1-level` is eight scoops from [1, 2, 3, 5].

**Not done, on purpose.** The gate has no 390 x 844 cell and cannot be edited; the covered-button check in `play.mjs` and the 390 playthroughs by hand stand in for it.


## 13. Review round 2: what changed and why

Two more critics played the finished game; the findings were reproduced first.

**Continue never gets stuck.** The sewing room and the quilt view no longer write `story.where`; `resumeTarget` has no room case. Continue always means the story (the resting scene, the board, the puzzle in progress), whatever room she visited. A save made by the old code with `where.screen` set to `sewing` or `quilt` falls through to the story position. A reload after choosing but before pressing Next goes to the board, not to card one.

**Help is honest.** `s1-level`'s Help started its best-score search at -1 and threw when a sack was on the left pan; it starts at minus infinity now and every one of the 81 pan assignments is tested. The second hint of a care puzzle names the card the next step needs, taken from the board (`CARE_TRY`); the third hint always says "Watch my hand. I will show you one step." because that is what happens.

**Chrome.** Undo and Start over live in the left column under Home (the right column is Help), so nothing stands on Audrey's feet. On a phone they stay in the bottom-left row and `scene.feetMax` keeps every figure above that row; care puzzles stand higher on a phone so the tray does not hide the animal.

**Boards and people.** The balance boards keep Audrey at the left and the animals in a band at the right (`boardLayout`); the order slots sit on a plank. The free-labels board puts its tags above and the things on a plank in two tidy columns. The care tray is one row in landscape. The pour boards were redrawn: felt buckets with a wire handle and a large stitched number tag, taller for more cups, on a plank; a trough on legs between two animals who stand on the grass and bend to drink when the water is shared (`drink` mood). Hands have four fingers and a thumb, grown-ups are slimmer with a shorter reach, there is a bending-to-talk pose (`tell`), unicorn legs taper to a cannon bone with a hock or knee and a fetlock, and the ribbon is a spool with a swallow-tail ribbon so it cannot be read as a mug.

**Places.** `art/decor.js` adds quiet life to the open sky and walls: fluttering bunting, a weathervane, birds crossing, tools on a peg rail, a swinging lantern. They are in the far layer, stop under reduced motion, and the bunting is left out where the puzzle is hanging bunting. The squares on the clothesline sway.

**Title, job board, dialogs.** Thimble is large in the doorway with her hooves above the buttons, the two rooms sit in the sky corners, and the butterflies keep above the faces. The job board is as wide as its cards (one row on a tablet, two by two on a phone). Dialogs are felt patches on a stitched raspberry backing with a ribbon and Thimble's portrait; New game puts "Keep my story" first and big, and "Hold to start again" needs a held press (about one second). The grown-ups note has stitched flowers for bullets.

**Smaller things.** The heavy apple is random each time and a rest leaves the apples on the pans. The free-square thread is a running stitch and cream stays cream. The back icon points back. Tapping an animal on the resting scene says one line, and Audrey waves. Thimble is a young unicorn who arrives wet through (her first night's apple and water are for a weaned young one, not a nursing foal).

**Not done, on purpose.** There is no lying-down pose for the unicorns. The first-ever demo still plays the first step for her after eight quiet seconds, as designed; its text is now true. On a 390 px phone the tall cubby and quilt boards still sit partly over the animals' backs.
