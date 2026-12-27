# With and without trigonometry: the puzzle games compared

Dec 27 2026. Tom, asked whether the other puzzle games should be made trig-free too: "yes.   use this as an opportunity to do a fair comparison.   write an
essay on what you learned.      Im particularly interested if it easier to conceptualize about."

This file is the method, what was expected (written before any of the sixteen games was changed) and, below that, what was measured. The essay is
`essay-no-trig.md`; the earlier notes are `notes-no-trig.md`.

## What is compared

Sixteen games on `PEEK_KIT` that call `Math`'s trigonometric functions: Suds, Crackle, Crease, Marbling, Panes, Plait, Mobile, Catnap, Meadow, Sidings,
Pinwheels, Paint cube, Quicksilver, Stargazer, Fair share and True north. Each is kept as it was (`main` at 4e8245d) and rewritten with none. Pancakes was
written with trigonometry the same morning and changed over before this plan; it is the seventeenth case, and the only one whose result was known when the
expectations below were written. Fairy lights never had any.

One block is left as it is: Panes' drawings (`ROUND_DRAWINGS`), which are wander's text word for word and must stay so.

## How, the same for every game

1. **The same boards, played the same way, in both pages.** One browser holds the page as it was and as it is. For twelve boards of a game (three each at
   levels 2 to 5) each page makes the board, plays its answer move by move on a clock that is given to it, and paints it at fixed moments. Compared: the
   boards themselves; the pictures (256 px, each taken down to 64 by 64: how many are the same to the bit, the mean and the worst difference of 255); and,
   so that chance is not taken for change, the old page against itself.
2. **Calls counted, not read.** `Math.sin`, `cos`, `tan`, `asin`, `acos`, `atan` and `atan2` are wrapped while that runs: calls in making a board, in
   playing, in painting.
3. **Time.** A board made, and a picture painted in play at 448 px: the middle of many, old and new in turn, three rounds.
4. **Size.** The characters of each game's code, comments left out.
5. **Mistakes.** Every slip of mine that a check, the comparison or my own reading caught while changing a place over, by the kind of place; and every slip
   found in the code as it was.
6. **Readers who were not told.** For a handful of functions, the old text and the new given each to fresh readers (language models with no part in this
   work and no word of what is being compared), with the same questions that have one right answer: what does it return for this input; here it has one
   mistake, which line. Their marks, by version.
7. **My own account**, said to be that.

## The kinds of place

- **A. An angle kept only to be made a direction.** A magnet's lie, a comb's stroke, a cog's turn: `cos(a)`, `sin(a)`.
- **B. A round shared out evenly.** Petals, teeth, ticks: `i · 2π / n`.
- **C. A direction made an angle to compare or keep it.** `atan2`, then a difference, a `wrap`, a bound in degrees.
- **D. Going along an arc by its length.** A track's bend, a rounded corner, a soap film.
- **E. Something that swings in time or ripples in space.** A hum, a shiver: `sin(t · 70)`.
- **F. A turn in space.** Stargazer's sky, Paint cube's roll.

## Expected (before the work)

1. **Speed: no difference.** Every game's picture and board within 5% either way. A sine costs some ten nanoseconds.
2. **Boards: the same** in at least 13 of the 16 games; a maker that draws a random angle will give other boards.
3. **Pictures: the same to the eye**, and within 2 of 255 wherever the same shape is drawn by other arithmetic. Not so where a swing is given another curve (E).
4. **Size: within 3%** over the sixteen together.
5. **By kind**, for someone reading it: **C clearer** (no wrap, no quadrant, a bound is a slope); **A a little clearer or the same**; **B the same** for the
   game, and dearer for the kit, which must find the n-th part of a round somehow; **D worse**; **E worse or a stand-in**; **F not known**, perhaps better.
6. **Mistakes: more of mine per place in D and E** than in A and C. And at least one slip will turn up in the code as it was, where a `wrap` or a clamp
   has been hiding it.
7. **Readers:** on "what does it return" they do at least as well with the trigonometry, which they have read a great deal more of. On "which line is
   wrong" the pairs do better in kind C.

If 1 to 4 fail, the two ways are not the same program and the rest compares less than it seems to. If 5 to 7 come out the other way, that is the finding.

---

# What was measured

Fifteen of the sixteen were changed over first on Dec 27 (reportbase/games#498). **Fair share was changed after them, by itself**: what was expected of
it is further down, written before it was begun, and what it showed comes after that. The table and everything down to "Not done, and not known" are
those fifteen.

## The table

| Game | places | calls in 12 boards | boards the same | pictures, same board: mean, worst of 255 | boards made, ms | pictures, ms | code |
|---|---|---|---|---|---|---|---|
| Suds | 15 → 3 | 38 471 196 → 38 285 979 | 12 of 12 | 0.032, 15 | 2863.7 → 2852.4 (-0%) | 945.6 → 937.9 (-1%) | 30742 → 30831 (+0.3%) |
| Crackle | 7 → 0 | 12 143 999 → 0 | 0 of 12 | — | 1330.2 → 1629.4 (+22%) | 695.7 → 699.1 (+0%) | 23135 → 23265 (+0.6%) |
| Crease | 4 → 0 | 160 894 → 0 | 0 of 12 | — | 198.9 → 153.9 (-23%) | 373.1 → 376.4 (+1%) | 20737 → 20817 (+0.4%) |
| Marbling | 17 → 0 | 2 002 116 → 0 | 10 of 12 | 0.001, 23 | 3189.6 → 2862.7 (-10%) | 428.4 → 444.2 (+4%) | 28154 → 28123 (-0.1%) |
| Panes | 19 → 0 | 39 790 → 0 | 12 of 12 | 0.021, 12 | 356.4 → 356.6 (+0%) | 284 → 282.9 (-0%) | 21249 → 21452 (+1.0%) |
| Plait | 5 → 0 | 28 183 → 0 | 12 of 12 | 0.006, 6 | 904.9 → 898.1 (-1%) | 530 → 523.9 (-1%) | 25282 → 25292 (+0.0%) |
| Mobile | 2 → 0 | 36 990 → 0 | 12 of 12 | 0.052, 15 | 9.4 → 9.2 (-2%) | 165.7 → 163.1 (-2%) | 17343 → 17355 (+0.1%) |
| Catnap | 7 → 0 | 4 797 619 → 0 | 11 of 12 | 0.000, 0 | 674 → 436.4 (-35%) | 269.1 → 270.5 (+1%) | 15366 → 15437 (+0.5%) |
| Meadow | 4 → 0 | 10 896 → 0 | 12 of 12 | 0.000, 1 | 30 → 31.8 (+6%) | 305 → 310.4 (+2%) | 13500 → 13444 (-0.4%) |
| Sidings | 4 → 0 | 0 → 0 | 12 of 12 | 0.000, 0 | 22.8 → 23.6 (+4%) | 70.2 → 60.4 (-14%) | 17539 → 17571 (+0.2%) |
| Pinwheels | 25 → 0 | 6 310 → 0 | 12 of 12 | 0.047, 33 | 148.9 → 149.6 (+0%) | 207 → 214.2 (+3%) | 13170 → 13149 (-0.2%) |
| Paint cube | 8 → 0 | 0 → 0 | 12 of 12 | 0.000, 0 | 129.5 → 126.1 (-3%) | 36.1 → 35.5 (-2%) | 15335 → 15219 (-0.8%) |
| Quicksilver | 2 → 0 | 20 014 → 0 | 12 of 12 | 0.004, 15 | 224 → 222.8 (-1%) | 287.7 → 283.6 (-1%) | 19014 → 19045 (+0.2%) |
| Stargazer | 18 → 0 | 1 739 → 0 | 12 of 12 | 0.003, 15 | 3.7 → 6.1 (+65%) | 127.7 → 128.3 (+0%) | 21422 → 21589 (+0.8%) |
| True north | 12 → 0 | 960 555 → 0 | 10 of 12 | 0.004, 34 | 63.3 → 79 (+25%) | 588.6 → 571.6 (-3%) | 12642 → 12921 (+2.2%) |

- *places*: where the game's own text asks `Math` for a trigonometric function, before and after (comments left out). 149 became 3.
- *calls in 12 boards*: how often that ran while twelve boards were made, played by their answers and painted. Sidings' and Paint cube's places were
  not reached by that play (a bend, a roll); their own checks reach them.
- *boards the same*: of twelve. A way kept as a pair is read as the angle it stands for, so that the two can be set side by side.
- *pictures*: 64 by 64 cells, where the two pages have the same board. The old page against itself is the same to the bit, every picture of every game.
- *boards made, pictures*: milliseconds for 36 boards and 240 pictures at 448 px (Suds and Crackle: 8 and 160; Stargazer: 120 pictures), the middle of
  seven rounds, old and new in turn, **each game in two pages loaded anew**. A maker whose text did not change comes out within 6% so; before the pages were loaded
  anew one came out 36% apart (below).
- *code*: characters, comments left out. All fifteen together: 294 630 to 295 510, **+0.3%**. The kit's turns (`BOARD_KIT.turn`) are 1 414 more, once.

What the 149 places became: 26 ask the kit for the pair that stands for a part of a round (`part`) and 2 for the way back (`round`); 17 take a round
shared out evenly from it (`ring`); the rest, some hundred, are plain arithmetic on pairs or are gone.

## Against what was expected

1. **Speed: no difference — true of the pictures, not of the makers.** Every game's pictures are within 4% (Sidings' −14% is inside its own spread).
   Boards: nine games within 6%. **Catnap 35% faster, Crease 23%, Marbling 10%** (their makers asked for millions of sines, arcsines and arctangents).
   **True north 25% slower, Crackle 22%, Stargazer 65%.** Not one of the three is the arithmetic: True north's maker with the old measure put back takes
   what it took (−5%); the trial hand adds up *chords* now where it added *angles*, so it turns away other boards and tries more. Crackle's boards are
   all new ones. Stargazer's 0.07 ms a board is `part`, which costs 1.3 µs where a sine and a cosine cost 15 ns. Alone, the three functions the
   readers were given (below) take 34, 21 and 20 ns a call without trigonometry and 52, 45 and 72 with, some 15 of each being the loop that calls them.
2. **Boards the same in 13 of 16 games — no: 10 of 15.** Crease and Crackle make all new boards (a random direction is drawn from the disc; the plate
   is walked round a square and pushed out). Three have a few new ones, and each for a reason that was not foreseen: True north 2 of 12 (the sum of
   chords), Catnap 1 (how far inside a shadow is now a distance from its edge; it was an angle times a distance), Marbling 2 (a comb's way is rounded
   as a pair, not as an angle).
3. **Pictures the same to the eye — yes.** The mean is under 0.06 of 255 everywhere. The worst single cell is 6 to 34 in the games where a swing or a
   turn-over is paced by another curve, as was said it would be.
4. **Size within 3% — yes**, +0.3%.
5. **By kind** — see the essay; in short C and A as expected, B as expected, **D was mostly not done** (Suds' foam keeps its three places: the area
   under an arc is an arcsine whatever it is called), E a stand-in (`sway`, two parabola arcs, within 0.056 of a sine), F **better where the angles
   were scaffolding and no better where the turn is the state**.
6. **More mistakes in D and E than in A and C — no, and no slip was found in the old code.** My slips, all of them:
   - *the kit*: `part` stopped after 44 halvings and was 3.6e-13 off (found by setting it against `Math` over 100 000 arguments; 60 now);
   - *kind C*, Catnap: a post exactly on a lamp has no direction. `atan2(0, 0)` is 0; a division by nought is no number. Its check caught it; two tries;
   - *kind F*, Paint cube: a half-slope does not go evenly with time, and the roll was 53° over where it had been 45°. Its check caught it;
   - *kind A*, Marbling: a pair handed to the canvas where it wants an angle. **No error, and no check noticed**: the comb in the picture lay level.
     Found by reading every `rotate` that was left. It is why the new check counts what is no number given to the canvas;
   - *the checks*: 21 places in three games' checks reached into the game for an angle (True north 12, Panes 5, Marbling 4) and had to be changed;
   - *my own measuring*: a guard that took a legitimate true-or-false for a non-number (274 false alarms), and a page an hour old in which an unchanged
     maker ran 36% slower than in the other.
   None was in kind D or E. Nothing wrong turned up in the code as it was.
7. **Readers — no difference in marks.** 30 readers (18 of one model, 12 of a weaker one), each given one text: 30 of 30 on what it returns, 30 of 30 on
   which line is wrong, 29 of 30 on how it should read. The one miss was in a trigonometric text: the two arguments of `atan2` written the same. What
   they *said* each function works out differs, and is in the essay. The six texts are at the end of this file.

## The check

Part 7, "No trigonometry": every game on `PEEK_KIT` makes three boards, plays their answers, paints as it goes, and has a finger put down and dragged
98 times, with `Math`'s seven trigonometric functions counted. Sixteen games ask for none (fifteen before Fair share was changed); Suds and Panes (its
drawings) are named and counted. Nothing that is no number may reach the canvas. The kit's turns are set against `Math`. It fails on each of 16 copies
with one fault put in; two of them got by at first (a call in what reads the finger: the finger was not tried; a wrong `halve`: the check waited for
ever on a maker that could find no board) and the check was changed for both.

## Not done, and not known

- Suds' foam (3 places). Panes' drawings (wander's). (Fair share stood here when this was written; it is done now, below.)
- **The same board in every browser, to the last bit**: only where a maker uses nothing but + − × ÷ and a root, which the standard for numbers fixes; a
  sine is left to each browser. Six makers are so now (Panes, Plait, Sidings, Paint cube, Quicksilver, Pancakes). Ten still call `Math.hypot`, a power
  (`**`, `Math.pow`) or `Math.exp`, which are promised no more than a sine is. (Fair share's maker is an eleventh: it measures with `Math.hypot`.)
- Twelve places in the fifteen still give the canvas an angle that is written out or kept as a number (`ctx.rotate`), which asks nothing of `Math`.
- The games that are not on `PEEK_KIT`: Bell pond 23 places, Rill 16, Rubber band 13, Burning glass 2, and the older games.
- No person read the two forms; the readers were language models, which have read far more trigonometry than anything else.
- Not played by hand on a phone. How a geared end or an eased turn *feels* was not compared, only what is drawn.

## Expected of Fair share (written before it was begun)

It is the hard one: a cut is kept as the two angles of its ends on the rim, the answer is searched for by stepping angles, an end is slid round the rim
by a geared part of how far the finger went round, and the mice sit by angle round the table.

1. The cuts will go over wholly (ends as pairs), and `side`, `lineAt` and `through` will be shorter and plainer: `through` makes an angle today only for
   `lineAt` to take its cosine again.
2. The search will go over with one helper, as Marbling's did; its boards will be the same cheeses, but **some answers will be other ones**, for a search
   stepped another way can end at another answer.
3. **The seats and the gearing will stay numbers** (parts of a round, through the kit's `part` and `round`): there how far round is the thing itself.
4. Its check will need more changing than any other's: it reaches in for angles in some 25 places.
5. Boards made and pictures within 5%.

## What Fair share showed

Changed the same day, after the fifteen were merged. 29 calls became none, in 34 changed places.

| | before | after |
| --- | --- | --- |
| calls of `Math`'s seven while 12 boards are made, played and painted | 31 913 (making 19 529, playing 6 306, painting 6 078) | 0 |
| the cheese of 100 boards | | the same to the letter in 100 |
| the answer of those 100 boards | | the same in 100: every end within 0.0001 of a radian at levels 1 to 4 (the rounding to four places) and within 0.0009 at level 5 (where the search stops) |
| 186 pictures of 12 boards | | 0.004 of 255 apart on the mean, 12 at the worst cell |
| 36 boards made | 181.8 ms (170.8 to 245.8) | 179.1 (158.3 to 208.2): −1%, inside the spread |
| 240 pictures | 245.4 ms | 244.8: no change |
| code, comments left out | 26 105 characters | 26 381: +1.1% |

Against the five expectations:

1. **Half right.** The cuts went over wholly. `rim` was 75 characters and is 60; `level` was 350 and is 328; `through` was
   225 and is 223, and makes no arctangent for `lineAt` to undo; `side` did not change by a letter. But **`lineAt` was 109 and is 179**:

   ```js
   const lineAt = (f, d) => { const h = Math.acos(Math.max(-1, Math.min(1, d / RIM))); return [f - h, f + h]; };
   ```
   ```js
   const lineAt = ([c, s], d) => { const k = Math.max(-1, Math.min(1, d / RIM)), z = Math.sqrt(1 - k * k);
     return [[c * k + s * z, s * k - c * z], [c * k - s * z, s * k + c * z]]; };
   ```

   The first says "so far round to either side of `f`" in six characters, `f - h`. The second writes out a turn four times. It is not plainer, and ten
   readers (below) found the two equally plain.
2. **Wrong.** No answer is another one. I had reasoned from Marbling and True north, whose makers *choose* among candidates: there a measure that
   differs in its last digits can prefer another candidate. Fair share's maker *solves*: it halves towards the one line that halves the cheese, and
   steps towards the one place where three lines share it in six. Where it ends is fixed by the cheese and not by how the unknown is written. The
   search for the second halving line now goes over `over(p)`, which does not go evenly round as `p` grows, and ends at the same line.
3. **Right.** How far round the table a mouse sits, which piece goes to which mouse (an order round a table), how the knife lies as it goes from one
   cut to the next (eased the nearer way round) and how far the finger has gone round the middle all stayed numbers, in parts of a round. `part` and
   `round` are asked for 14 times in this one game, against 28 in the other fifteen together; five of the seven uses of `round` in all sixteen are here.
4. **Right**: 24 places in its check. The check goes on reckoning in angles (its own `cos` and `sin` for where an end lies) and turns what it gives
   the game and takes from it at the door, so the game's pairs are now checked against trigonometry by a witness that shares no code with them.
5. **Right**: −1% and 0%. Nearly twenty thousand calls less in twelve boards and nothing gained: this maker's time goes into cutting polygons.

**Mistakes put in**: twelve copies with one fault each in the new arithmetic. Its own check failed on nine of the eleven it was run on: the ends of a
cut the other way about, a line through a stroke turned round, an end not geared, an end geared backwards, the seats' least distance left in radians, the
knife flipped, the knife level, a number where a pair is wanted for the way a piece goes (the count check catches that one too, as something that is no
number given to the canvas), and a level reckoned across instead of along (the maker finds no answer and the check stops with an error). **Two got
past**: the first mouse seated at the near side instead of the far one (a sign lost in changing the unit: `-TAU / 4` written as `0.25`), and a piece
that lies about the middle sent to the crowded side. Neither hole was new; the check had never looked at either. It does now, and fails on both. The
twelfth, a sine put back, is caught by the count check.

**Readers**: ten more, five to each form of `lineAt`, asked what one call returns and to mend one line made wrong (an arcsine for the arccosine; `k` and
`z` changed about; in both the cut through the middle comes out with both ends at one place). 10 of 10 and 10 of 10, every one sure. Those with the
angles said "the half-angle `acos(d / RIM)` to either side of `f`"; those with the pairs said "`k` along `f` and `z` to each side across it", which is
the comment's own wording. The pair text is a third longer (457 words to 335). With the thirty before: 40 of 40 on what is returned, 40 of 40 on which
line is wrong, 39 of 40 on how it should read.

What it adds to the three kinds in the essay:

- **A kept angle can still be a go-between.** A cut was *stored* as two angles, and I had taken that for a sign that the angle was the thing itself.
  It was not: every use of a cut began by taking the cosine and sine of each end to find where it lies, and only one line in the game ever added to
  one. What tells the two kinds apart is not how a thing is kept but what is done with it.
- **Where a turn meets a direction there is a seam.** That one line was `l[G.e] += slow(G.by)`: the end goes round by a geared part of how far the
  finger has gone. It is now `l[G.e] = TK.by(l[G.e], TK.part(slow(G.by) / TAU))`, with `G.by` got from two uses of `round`. The amount stayed a
  number, the end became a pair, and the line where they meet is longer and reads worse. With Crackle's line that has no arrow, it is one of two
  places in sixteen games where I think the angle form was the better to read.
- **The step of a search over directions is an amount of turning** though the unknown is a pair. The six-mouse search steps two numbers (the point the
  three lines pass through) and three directions. Before, all five were numbers and a step was `x + t * d`. Now a step is `nudge(x, a)`, which adds to
  a number and turns a pair. It is right, and it is one more thing to hold in the head.
- **What was tuned by hand was tuned in radians and stays so.** `TAU` crosses the border five times (`0.35 / TAU`, `0.1 / TAU`, `0.5 / TAU`,
  `slow(…) / TAU`, `… * TAU`), because the lean of a trial cut, the least distance between two mice and the gearing were all found by trying, in
  radians. Parts of a round read well where the amount is a share of a round (`-0.25`, `b + 0.5`) and badly where it is a small angle.
- **A pair has a rule to keep that a number has not.** Any two numbers were a cut. Two pairs are a cut only while each is one long; the answer's are
  rounded to four places and are one long to within 0.00007 (reckoned, not measured), which puts an end 0.00002 of a board off the rim. Nothing shows.
  But it is a second number for one freedom, and something to remember.

## Read again through the tower and TVF (Dec 27)

Tom: "your mixed results comparison I think needs to consider the tower and tvf." The reading is in the essay. One thing was measured for it: Fair
share's geared end with the finger's turn held as a relation (the finger now against the finger at the grab, `by(now, back(grab))`, geared in its
half-slope `across / (1 + along)` by `slow(2t) / 2`) against as it is (two `round`, a number geared, a `part`). How far the end turns for a finger
gone so far round, as it is and as a relation: 3° gives 0.39° and 0.39°; 10° gives 3.33° and 3.34°; 23° gives 12.29° and 12.48°; 45° gives 31.13° and
32.47°; 60° gives 44.97° and 47.79°; 90° gives 73.60° and 80.80°; 150° gives 132.31° and 148.66°. Apart by at most 0.43° up to 30°, 2.82° up to 60°,
7.2° up to 90°. Reckoned in a scratch file first. **Put in the game the same day** ("yes, put the relational drag into Fair share"): Fair share's check passes
unchanged, with a real mouse bringing each end to its place, and fails on four copies with a fault in the new line (not geared, geared backwards, the
grab not turned back, the half-slope not halved). Fair share now asks for `round` three times where it asked five. Not tried under a finger.

## The texts the readers were given

Three functions, cut out of their games and made to stand alone, each with and without trigonometry. A reader had one text, the two questions (what does
this call give; here is the function with one line made wrong, which line and how should it read) and nothing else: no word of what was being compared,
and it was told to read, not to run. The comments are mine in both forms, which is a limit: I may have written the one better than the other.

### A needle on its mark (True north)

With: `onMark(-2, -0.2, 3.1)` gives true; the mistake put in was line 2.

```js
const TAU = 2 * Math.PI;
const wrap = a => a - TAU * Math.round(a / TAU);
const NEAR = 10 / 360 * TAU;
// A compass needle is pulled along (x, y). Its mark is at the angle `mark`.
// Is the needle on its mark, to within ten degrees?
function onMark(x, y, mark){
  const a = Math.atan2(y, x);
  return Math.abs(wrap(a - mark)) <= NEAR;
}
```

Without: `onMark(-2, -0.2, [-0.99914, 0.04158])` gives true; the mistake put in was line 7.

```js
const NEAR = 0.17632698070846498;   // the slope of ten degrees: 0.176 across for 1 along
// A compass needle is pulled along (x, y). Its mark lies the way (c, s), a pair that is one long.
// Is the needle on its mark, to within ten degrees?
function onMark(x, y, [c, s]){
  const along = x * c + y * s;
  const across = x * s - y * c;
  return along > 0 && Math.abs(across) <= NEAR * along;
}
```

### How far inside a shadow (Catnap)

With: `within([0, 0], [3, 4], 3, [10, 5])` gives 2.01; the mistake put in was line 8.

```js
// A lamp at l, a round post of radius r at p. The post throws a shadow away from the lamp.
// How far inside that shadow is the spot q? (Below nothing: outside it. -9: nearer the lamp than the post is.)
function within(l, p, r, q){
  const dx = p[0] - l[0], dy = p[1] - l[1], d = Math.sqrt(dx * dx + dy * dy);
  const u = q[0] - l[0], v = q[1] - l[1], D = Math.sqrt(u * u + v * v);
  if (D < d) return -9;
  const open = Math.asin(Math.min(1, r / d));
  const off = Math.abs(Math.atan2(dx * v - dy * u, dx * u + dy * v));
  return (open - off) * D;
}
```

Without: `within([0, 0], [3, 4], 3, [10, 5])` gives 2.00; the mistake put in was line 10.

```js
// A lamp at l, a round post of radius r at p. The post throws a shadow away from the lamp.
// How far inside that shadow is the spot q? (Below nothing: outside it. -9: nearer the lamp than the post is.)
function within(l, p, r, q){
  const dx = p[0] - l[0], dy = p[1] - l[1], d2 = dx * dx + dy * dy;
  const u = q[0] - l[0], v = q[1] - l[1];
  if (u * u + v * v < d2) return -9;
  const k = Math.min(r * r, d2);
  const along = dx * u + dy * v;
  const across = Math.abs(dx * v - dy * u);
  return (Math.sqrt(k) * along - Math.sqrt(d2 - k) * across) / d2;
}
```

### A crack steered along the strain (Crackle)

With: `steer(3, 1, 1, 0, 1)` gives -0.35; the mistake put in was line 8.

```js
const PULL = 0.42;
// Glass is strained along a line, told by the three numbers A, M, D (the line through the middle at half the angle of (A - D, 2 * M)).
// A line has no direction: its two ways are the same line. A crack is going the way (u, v), one long.
// How much should the crack turn towards the line? An angle; to the left if it is more than nothing.
function steer(A, M, D, u, v){
  const e = Math.sqrt((A - D) * (A - D) + 4 * M * M) / (A + D);
  let t = Math.atan2(2 * M, A - D) / 2 - Math.atan2(v, u);
  t -= Math.PI * Math.round(t / Math.PI);
  return PULL * e * t;
}
```

Without: `steer(3, 1, 1, 0, 1)` gives -0.72; the mistake put in was line 7.

```js
const PULL = 0.42;
// Glass is strained along a line, told by the three numbers A, M, D (the line through the middle at half the angle of (A - D, 2 * M)).
// A line has no direction: its two ways are the same line. A crack is going the way (u, v), one long.
// How much should the crack turn towards the line? A slope (the tangent of the turn); to the left if it is more than nothing.
function steer(A, M, D, u, v){
  const h = Math.sqrt((A - D) * (A - D) + 4 * M * M), e = h / (A + D);
  const hu = u * u - v * v, hv = 2 * u * v;
  const c2 = (hu * (A - D) + hv * 2 * M) / h;
  const s2 = (hu * 2 * M - hv * (A - D)) / h;
  return PULL * e * s2 / (1 + c2);
}
```

### A cut at a distance from the middle (Fair share), given to ten more readers

With: `lineAt(Math.PI / 2, 0.1725)` gives [0.524, 2.618]; the mistake put in was line 5 (`Math.asin`).

```js
const RIM = 0.345;   // how far the rim of the round board is from its middle
// A straight cut lies across the round board from rim to rim. It is kept as [a, b]: the angles, in radians, at which its two ends lie on the rim, as seen from the middle.
// The cut at right angles to `f` (an angle), `d` from the middle that way:
function lineAt(f, d){
  const h = Math.acos(Math.max(-1, Math.min(1, d / RIM)));
  return [f - h, f + h];
}
```

Without: `lineAt([0, 1], 0.1725)` gives [[0.866, 0.5], [-0.866, 0.5]]; the mistake put in was line 7 (`k` and `z` changed about).

```js
const RIM = 0.345;   // how far the rim of the round board is from its middle
// A straight cut lies across the round board from rim to rim. It is kept as [a, b]: its two ends, each the way it lies from the middle, a pair [x, y] that is one long.
// The cut at right angles to the way `f` (a pair that is one long), `d` from the middle that way:
// its ends lie `k` of the rim along `f` and `z` across it, the one to this side and the other to that.
function lineAt([c, s], d){
  const k = Math.max(-1, Math.min(1, d / RIM)), z = Math.sqrt(1 - k * k);
  return [[c * k + s * z, s * k - c * z], [c * k - s * z, s * k + c * z]];
}
```
