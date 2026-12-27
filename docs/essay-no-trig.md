# Is it easier to think about? Fifteen puzzle games with and without trigonometry

Dec 27 2026. Tom, asked whether the other puzzle games should be made trig-free as the pool engine is: "yes.   use this as an opportunity to do a fair
comparison.   write an essay on what you learned.      Im particularly interested if it easier to conceptualize about."

The method, the table and every number are in `no-trig-comparison.md`. This is what I make of them.

## The answer

**It is easier to think about wherever the angle was a go-between, and no easier, sometimes harder, wherever the angle was the thing itself.** About three
places in four were go-betweens. The larger gain was not in either form but in having to ask, at each of 149 places, which of the two it was. Nobody had
asked that when the games were written, me included.

## What was done

Fifteen games were rewritten so that making a board, playing it and painting it ask `Math` for no sine, cosine, tangent or any way back from one. 149
places became 3. The same twelve boards of each game were then made, played and painted in both pages side by side. Ten games give the same boards to the
letter; pictures differ by less than 0.06 of 255 on the mean; the code is 0.3% longer. What the expectations I wrote down beforehand got wrong is told
below, because that is where the learning was.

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
halvings and roots) and one for the way back (`round`). 28 of the 149 places are that. I count them apart, because **it is trigonometry by another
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

## What readers showed

Thirty fresh readers, language models told nothing of the purpose, each had one text of one function and two questions with one right answer. 30 of 30
said rightly what it returns, in both forms. 29 of 30 mended the line I had made wrong; the one miss was in a trigonometric text, the arguments of
`atan2` muddled. As marks that is a ceiling, and it tells the two forms apart not at all.

What they said each function *works out* is more telling:

- the shadow, with trigonometry: all five described an angle to spare times a distance, and three of them called the result "**roughly** how far inside".
  Without: the three stronger readers said "the perpendicular distance to the nearer edge of the shadow", which is exact, and which I had not seen
  myself until I wrote it so; the two weaker ones saw the two parts and not what they add up to;
- the crack, without trigonometry: all five explained it **by angles** ("the tangent of half the angle between the doubled directions"). They understood
  the pair form through the trigonometry it stands for.

That agrees with the three kinds above, from readers who did not know of them.

## For the machine

Pictures take the same time. Makers that had trigonometry in their inmost loop are a tenth to a third faster.

And one thing I had not been asked for. A sum, a product, a quotient and a root are fixed to the last bit by the standard every browser follows; a sine is
left to each browser to approximate. A board is made from its number on whatever device opens the page, so a maker that uses only those five is the same
board everywhere, for certain and not merely in practice. **That is not reached yet**: six makers use nothing else now (Panes, Plait, Sidings, Paint cube,
Quicksilver, Pancakes), and ten still call `hypot`, a power or `exp`, which are promised no more than a sine is. It is a small job, not done here, and I
think it is worth more than the speed.

## What I cannot answer

Whether it is easier for a *person*. Every reader here was a language model, and so am I; we have all read a great deal more trigonometry than pair
arithmetic, which should favour the old form, and the readers did equally well on both. I wrote the comments on both forms. Nobody played the two by hand.
And one game is not done.

## One game still to do

Fair share keeps a cut as the two angles of its ends, slides an end by a geared part of the finger's turn, and seats mice round a table by angle. I
expect the cuts to go over cleanly, the seats and the gearing to stay numbers, and its check to need more changing than any other. That is written down
in the comparison file before the work, so that it can be wrong.

## A rule to work by

1. **Keep a direction as a pair.** Never make it a number in order to compare it: ask how much lies along and how much across.
2. **Keep an amount of turning as a number, in parts of a round.** Make it a pair once, at the edge, where it is drawn.
3. **Before writing `Math.cos`, say which of the two it is.** That question did more than either answer.
