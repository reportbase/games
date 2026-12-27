# With and without trigonometry: the puzzle games compared

Dec 27 2026. Tom, asked whether the other puzzle games should be made trig-free too: "yes.   use this as an opportunity to do a fair comparison.   write an
essay on what you learned.      Im particularly interested if it easier to conceptualize about."

This file is the method, what was expected (written before any of the sixteen games was changed) and, below that, what was measured. The essay is
`essay-no-trig.md`; the earlier notes are `notes-no-trig.md`.

## What is compared

Sixteen games on `PEEK_KIT` that call `Math`'s trigonometric functions: Suds, Crackle, Crease, Marbling, Panes, Plait, Mobile, Catnap, Meadow, Sidings,
Pinwheels, Paint cube, Quicksilver, Stargazer, Fair share and True north. Each is kept as it was (`main` at c658b42) and rewritten with none. Pancakes was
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
