# Is it easier to think about? Sixteen puzzle games with and without trigonometry

Dec 27 2026. Tom, asked whether the other puzzle games should be made trig-free as the pool engine is: "yes.   use this as an opportunity to do a fair
comparison.   write an essay on what you learned.      Im particularly interested if it easier to conceptualize about."

The method, the table and every number are in `no-trig-comparison.md`. This is what I make of them.

## The answer

**It is easier to think about wherever the angle was a go-between, and no easier, sometimes harder, wherever the angle was the thing itself.** About three
places in four were go-betweens; in the last and hardest game, about half. The larger gain was not in either form but in having to ask, at each of 178
places, which of the two it was. Nobody had asked that when the games were written, me included. And how a thing is kept does not answer it: only what
is done with it does.

**Read again through the tower and TVF (below), the result is not mixed but split, and the split has a name.** A pair is a read: how one thing in the
picture stands to another. An angle is a write: an amount against a zero line and a unit that are in neither. Wherever I found the pair form worse, what
was wanted was an amount, and wherever I found it better, what was wanted was a relation. I had scored two notations against each other; they are two
charts with two jobs.

## What was done

Sixteen games were rewritten so that making a board, playing it and painting it ask `Math` for no sine, cosine, tangent or any way back from one: fifteen
first, and then Fair share by itself, which I expected to be the hard one. 178 places became 3. The same twelve boards of each game were then made, played
and painted in both pages side by side. Eleven games give the same boards; pictures differ by less than 0.06 of 255 on the mean; the code is 0.4%
longer. What the expectations I wrote down beforehand got wrong is told below, because that is where the learning was.

## An angle does one of three jobs

### 1. A go-between: a direction made a number, only to be made a direction again

This is most of them. A needle and its mark, a post's shadow, a crack and the strain it follows, a sky's faces: two things with a direction each, and a
question about how they lie to each other. The old code took an arctangent of each, subtracted, wrapped the difference into half a round, and compared it
with a bound in radians. Here is how far a spot is inside a post's shadow, from Catnap, before:

```js
const open = Math.asin(Math.min(1, r / d));
const off = Math.abs(Math.atan2(dx * v - dy * u, dx * u + dy * v));
return (open - off) * D;
```

and after:

```js
const along = dx * u + dy * v, across = Math.abs(dx * v - dy * u);
return (Math.sqrt(k) * along - Math.sqrt(d2 - k) * across) / d2;
```

The second is not prettier. But every name in it is something that can be pointed at in the picture: how much of the spot's offset lies along the line
from lamp to post, how much across it. And what it returns turned out to be a thing with a name: **the distance from the spot to the shadow's edge**. The
first returns an angle to spare times a distance, which is nearly that. I had written the first, and its check, and called it "how far inside" without
seeing that it was only roughly so. For one spot the two give 2.01 and 2.00; one board in twelve of Catnap's came out different for it.

That is the pattern in this kind, and it is why I say easier: with pairs the quantities in the code are the quantities in the drawing, there is no wrap
to remember, no quadrant, no seam at half a round where a difference jumps, and no unit. The questions become two that never change: how much along, how
much across. It is also where the machine gained: Catnap's maker asked for 4.8 million arcsines and arctangents in twelve boards and is 35% faster
without them.

### 2. The thing itself: how far round

A cog that has turned so far and drives another by its teeth. A sky on a turntable. A cube that rolls evenly over its edge in a given time. There the
state *is* an amount of turning, and an amount of turning is one number. Numbers add, scale, halve, ease and stand in order; pairs do none of that. Two
turns after one another are four products. Half of a turn needs a root. "0.16 of how far the finger went round" cannot be said of a pair at all.

In those places I kept the number and changed only its unit, to parts of a round, with a word in the kit that gives the pair for it (`part`, by sixty
halvings and roots) and one for the way back (`round`). 42 of the 178 places are that, 14 of them in Fair share alone. I count them apart, because **it is trigonometry by another
name**: nothing is easier to think about, though a quarter turn written `0.25` reads better than `Math.PI / 2`, and it costs eighty times a sine and a
cosine (1.3 µs; Stargazer's maker is 65% slower for it, which is 0.07 ms a board).

Where I tried to force a pair onto this kind I was caught at once. A half-slope does not go evenly with time: Paint cube's roll stood at 53° where it had
stood at 45°, and its check said so.

### 3. A place along a curve, a beat in time

A soap film is an arc; the area under an arc is an arcsine whatever it is called, and Suds' foam keeps its three calls. A shiver or a hum is a sine of
time; I put two parabola arcs in its place, which is within 0.056 of one and nobody will see, but it is a stand-in and not an insight. I had expected to
make most of my mistakes here. I made none, because I mostly left it alone. That is the finding for this kind: I had nothing better to offer.

## What I did not expect

**A sum of angles has no twin.** True north's trial hand added up how far each needle was off its mark. With pairs the natural "how far off" is a chord,
and a sum of chords is another measure. Two boards in twelve changed and the maker is 25% slower, because the hand now turns away other candidates. I
proved it was the measure and not the arithmetic by putting the angle back for one run. Angles are additive and that is a real property, not a habit.

**A line that has no arrow is easier as an angle.** Crackle's crack follows the strain, which is a line, the same both ways. With angles: take the
difference, wrap it into a quarter round either side. With pairs: square both directions so that opposite ones agree, then compare. It is three times
as fast and no shorter, and I would not call it easier to think about. The squaring is the double-angle formula; one has to know trigonometry to see why
it works.

**Angles are still how one says how much.** `NEAR = 0.176` needs its comment: "the slope of ten degrees". Nobody pictures a slope of 0.176. The angle
left the arithmetic and stayed in every comment that says how big something is.

**The mistakes moved from my head into the machine, where they are quieter.** In the angle form the traps are a forgotten wrap, a wrong quadrant, the two
arguments of `atan2` the wrong way round. They are well known and I fell into none. In the pair form:

- a direction from a point to itself is no number at all, where `atan2(0, 0)` was quietly 0. A check caught it;
- a pair handed to something that wants an angle raises nothing in this language. The canvas turned by nothing and Marbling's comb lay level in the
  picture. **No check caught it.** I found it by reading;
- 21 places in the checks reached into a game for an angle and broke.

So the pair form is safer against the mistakes one knows to fear and open to ones one does not think of. The new check counts what is no number given to
the canvas for that reason.

**I mismeasured twice.** One unchanged game came out 36% slower in a page that had been open an hour; loaded anew, the same. I had expected speed to be
the dull part.

## The game I expected to be hard

Fair share was left for last and done by itself, with what I expected written down first. It keeps a cut across a round board as the angles of its two
ends, searches for a fair answer by stepping angles, slides an end round the rim by a geared part of how far the finger went round, and seats mice
round a table.

**A kept angle can still be a go-between.** I had taken "a cut is stored as two angles" for a sign that here the angle was the thing itself. It was
not. Every use of a cut began by taking the cosine and sine of each end to find where it lies, and one line in the whole game ever added to one. The
cuts went over to pairs, and most of what touches them got a little shorter.

**Not all of it.** The cut at right angles to `f`, so far from the middle, was `[f - h, f + h]` with `h` an arccosine: so far round to either side. As
pairs it is a turn written out four times, 179 characters for 109. I cannot call that easier. It is longer and, by ten readers, exactly as clear.

**Where a turn meets a direction there is a seam.** The one line that added to an end was the drag: `l[e] += slow(by)`. How far the finger has gone
round is truly an amount and stayed a number; the end became a pair; and the line where they meet now reads `l[e] = by(l[e], part(slow(by) / TAU))`.
With Crackle's line that has no arrow, it is one of two places in sixteen games where I think the angle form was the better to read.

**Solving is not choosing.** I expected some of its answers to change, as True north's and Marbling's had. None of a hundred did. Those two makers
*choose* the best among candidates, and a measure that differs in its last digits can prefer another. Fair share's maker *solves* for the one line that
halves the cheese, and where that lies does not depend on how the unknown is written. I had lumped the two together.

**About half of it was the thing itself.** Corners set evenly round a cheese, an order round a table, which mouse sits nearest which piece, a knife
that swings the nearer way round, how far a finger has gone. The kit's `part` and `round` are asked for 14 times in this one game, against 28 in the
other fifteen together, and five of the seven ways back from a pair to a number are here. For that half the game is no easier to think about than it
was.

Its check found something as well. I put twelve mistakes into the new arithmetic and two got past it: a sign lost in changing the unit (`-TAU / 4`
written `0.25`, which seats the first mouse at the near side of the table) and a piece sent to the crowded side. The check had never looked at either,
with angles or without.

## Read again through the tower and TVF

Tom, on reading the above (Dec 27): "the draw session is currently considering these ideas.    to me, I want a mental image of what is going on.
that's why we developed the tvf format.  see drew repos.     it's is also to relational.   your mixed results comparison I think needs to consider the
tower and tvf."

I read draw's `papers/tb_algebra.md` (the abstract, the leaves, the two ladders) and `papers/tvf.md` (§1), and wander's `plans/tower-note.md` and the
one-page model of `papers/reads-and-writes.md`. Parts, not the whole, and what follows is my reading of them against my own numbers.

**A pair is a read and an angle is a write.** Reads and Writes begins with two relations, a and b, and no size: all there is, is how b stands to a.
That is `along` and `across`. Both things are in the picture and the answer is a ratio between them, which is why there is a mental image: the needle,
its mark, and how much of the one lies along the other. An angle measures each of them against a line that is neither (the x axis) in a unit that is in
neither (the radian, which the paper lets in only with size: "the 1 is a length. Then there are amounts, a total, the circle and π"). So what I called a
go-between is a relation written down as two amounts and read back. The tower note says the same of buildings: a link between two things in view is a
ratio and needs no amount; an amount is needed only to meet something outside.

**The two charts have two jobs, and the Bridge paper says which.** "The reconstruction is proved in one coordinate system and executed in another": the
angle chart, where equal arc carries equal weight, and the slope chart, where the operations are algebraic and carry no trigonometry. Every place where
I found the pair form worse wanted *evenness*: Paint cube's roll, even in time, which stood at 53° for 45°; `over(p)`, which does not go evenly round;
True north's sum of how far each needle was off; an eased swing. That unevenness is one thing, the weight 1/(1 + s²) between the two charts. I had met
it four times and listed it as four surprises.

**So "the thing itself" was three things, and only one of them is an amount.**

- *A place on a ring*: the k-th of n alike. Seats round a table, teeth, corners of a cheese, the 28 sides of a hole. This is a count, and TVF's own
  leaves are such places. `ring(n)[k]` holds it with no amount at all. And where I wrote the number, parts of a round read better than radians
  (`-0.25`, `b + 0.5`) for a reason I noted without knowing: the round is the system's own unit, and the radian comes from outside.
- *A link between two turnings*: a cog that drives another by its teeth, a turn done twice, a turn halved. Turns compose by `by`, and a half is a
  root, which is the cascade's own step.
- *An amount met from outside*: evenly in time, an arbitrary share of a turn, a number tuned by hand with a protractor in mind. Here the write is
  truly needed, and `part` and `round` are it. They belong at the border, once.

I had counted all three as "trigonometry by another name". Only the third is.

**The seam in Fair share was mine.** I kept how far the finger had gone round as an amount, so the line had to read the finger twice with `round`,
gear the number and make a pair of it again. But where the finger is now against where it was at the grab is a relation, a pair with no `round` at all,
and it can be geared in its half-slope. Tried beside the present line: for a finger gone up to 30° round the two move the end within 0.4° of each
other; at 60° they are 2.8° apart and at 90° 7.2°. No `round`, no `part`, no `TAU`. So one of my two cases for the angle goes: I had written an amount
where there was a relation and then blamed the pair for the join. It is in the game now (Tom: "yes, put the relational drag into Fair share"), and its check passes as it stood, a real mouse included; how it feels
under a finger past a quarter turn is still not known.

**Crackle's line with no arrow has a name too.** Squaring both directions so that opposite ones agree is the papers' two arcs: a line lives on the
reader's arc, whose total is half a round, and squaring carries it to the whole round. I wrote that one has to know trigonometry to see why it works.
One has to know that, which is not trigonometry.

**And I wrote my comments in the writer's language.** `NEAR = 0.176` got the comment "the slope of ten degrees", and I concluded that angles are
still how one says how much. Said as a read it is "one across for about six along", which is a picture, and is how a roof or a road is stated. Ten
degrees is not a picture; it is a habit.

What this does not change: `lineAt` is still longer as pairs; forty readers still could not tell the forms apart; nothing is faster or slower for
being read another way. And it is not tested where it matters to Tom's point: whether a *person* gets the mental image. What it changes is the answer.
I asked which notation is easier and got "it depends". The better question is whether a thing is a relation between what is in view or an amount to be
met from outside, and for a puzzle on a board nearly all of it is the first.

## What readers showed

Forty fresh readers, language models told nothing of the purpose, each had one text of one function and two questions with one right answer. 40 of 40
said rightly what it returns, in both forms. 39 of 40 mended the line I had made wrong; the one miss was in a trigonometric text, the arguments of
`atan2` muddled. As marks that is a ceiling, and it tells the two forms apart not at all.

What they said each function *works out* is more telling:

- the shadow, with trigonometry: all five described an angle to spare times a distance, and three of them called the result "**roughly** how far inside".
  Without: the three stronger readers said "the perpendicular distance to the nearer edge of the shadow", which is exact, and which I had not seen
  myself until I wrote it so; the two weaker ones saw the two parts and not what they add up to;
- the crack, without trigonometry: all five explained it **by angles** ("the tangent of half the angle between the doubled directions"). They understood
  the pair form through the trigonometry it stands for;
- Fair share's cut, both ways: all ten right and all sure. With angles, "the half-angle to either side of `f`"; with pairs, "`k` along `f` and `z` across
  it", which are the words of my own comment. Nothing to choose, but that the pair text is a third longer.

That agrees with the three kinds above, from readers who did not know of them.

## For the machine

Pictures take the same time. Makers that had trigonometry in their inmost loop are a tenth to a third faster; Fair share's, which spends its time cutting
polygons, is no faster for twenty thousand calls fewer.

And one thing I had not been asked for. A sum, a product, a quotient and a root are fixed to the last bit by the standard every browser follows; a sine is
left to each browser to approximate. A board is made from its number on whatever device opens the page, so a maker that uses only those five is the same
board everywhere, for certain and not merely in practice. **That is not reached yet**: six makers use nothing else now (Panes, Plait, Sidings, Paint cube,
Quicksilver, Pancakes), and eleven still call `hypot`, a power or `exp`, which are promised no more than a sine is. It is a small job, not done here, and I
think it is worth more than the speed.

## What I cannot answer

Whether it is easier for a *person*. Every reader here was a language model, and so am I; we have all read a great deal more trigonometry than pair
arithmetic, which should favour the old form, and the readers did equally well on both. I wrote the comments on both forms. Nobody played the two by hand.

## A rule to work by

1. **A relation between two things in view is a pair.** Never make it a number in order to compare it: ask how much lies along and how much across.
   That holds for a turn too: where a thing is now against where it was.
2. **A place on a ring is a count**, the k-th of n.
3. **An amount is for meeting what is outside**: a time, a number tuned by hand. Keep it in parts of a round and make it a pair once, at the border.
4. **Before writing `Math.cos`, say which of these it is**, by what is done with it and not by how it is kept. That question did more than either
   answer.

## A game made that way from the start (Dec 28)

"let's create a game that brings this all together with tvf." Clay is the first of these games written with the four rules in hand and never in angles
at all. Its board is a TVF curve: leaves that are counts round a ring, each so many rungs out on a ladder of ratios, the curve between them draw's
kernel in the slope; a finger read as how much lies along a leaf's ray; a second floor of leaves said against the first. It saves itself as a `.tvf`
file that draw's reader reads back.

What I can say from making it, which the sixteen could not show because each was a translation: I did not once want an angle. There was no seam to
find, for nothing came in as an amount: the leaves are counts, the pulls whole numbers of rungs, and the only border is the screen. The picture I held
while writing was the one on the board, leaves on rays, and the code has those words. The check is where the angles are: it reckons every leaf with a
sine and a cosine, on purpose, as a second language to be wrong in separately, and the two agree to fifteen places.

It is one game, and I chose it to fit. A game about a spinning thing met from outside by a clock would still have an amount in it, and rule 3 says so.
