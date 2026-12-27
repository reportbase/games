# Notes for an essay: a 3D simulation without trigonometry

Compiled 29 Nov 2026 (Tom: "People lean on trig to much, let's keep pushing non-trig.   Compile what you learned for an essay.").
Material for an essay, not the essay. Every number below was measured in the page (headless Chromium, `Math`'s trigonometric
functions wrapped and counted); where something is a reading rather than a measurement it says so.

## The thesis, as the work suggests it

Trigonometry is a format for angles, and angles are how people speak about turns. Inside a simulation nothing needs to be an angle:
a direction is a vector (or a slope), a turn is a fraction, a meeting is a dot product. Trig appears where a human's angle enters
the program (an aim, a camera's heading) or leaves it (a number shown). In between it is mostly habit, and some of it is waste.

## What was measured

1. **Zero-g pool's whole game uses no trigonometry.** Three full games played by the computer, levels 1, 3 and 5 (87 shots, 65 balls
   between them, every shot planned by flying several candidates): **0 trig calls**. Making 500 racks: **0**.
   - Flight: position plus velocity times the step. Drag: the speed scaled.
   - Two balls meeting: the line of centres as a vector, one square root for its length, the push along it by dot products.
   - Walls: a comparison and a sign. Pockets: the squared distance to a corner point against the reach squared (no root at all).
   - Aiming: the "ghost ball" (where the white must touch the target to send it at a corner) is the target's place moved back along
     the corner's direction by two radii; how thin the cut is, is a dot product of two unit vectors. The computer's shaky hand is a
     small random nudge to the direction vector, not an angle error.
   - Turning the rack: by a half-slope t, the turn ((1 − t²)/(1 + t²), 2t/(1 + t²)), cosine and sine with neither called; a half
     turn more is the pair negated. (Until 29 Nov it called `cos` and `sin` once per rack.)
2. **The flat pool engine (trick shots, 9-ball …) uses trig at the edge, not in the physics.** One shot: **10 calls to turn the aim**
   (`strikeOf`: the player's aim angle and the cue's tip become a direction and a spin) and **3 in the whole flight** of 281 frames.
   The same finding as wander's ENG audit (no trig in the physics, trig only turning the aim into a direction).
3. **The field drew about 1,616 trig calls a frame, and 95% of them were one number asked for again.** The board walk
   (`buildInstances`) computed the camera tilt's cosine and sine inside its loop over rows: the same two values some 1,500 times a
   frame. Asked once before the loop: **66 a frame**, nothing on the screen changed (the same numbers). The rest is the camera:
   its field of view (`tan`), its zoom, the rails, all converting the view's angles (heading, tilt) into directions.

## What it suggests

- **Angles are an interface, not a representation.** The view is held as a heading and a tilt in degrees because people turn it that
  way; every frame converts them back to directions. Held as a direction vector (and turned by a half-slope or a quaternion), the
  conversions would mostly go. Untested here: a candidate next step for the camera.
- **The one irreducible operation is the square root** (a length, to make a direction unit). Zero-g pool needs it per contact; pockets
  avoid it by comparing squares.
- **Much trig is not mathematics but repetition.** The field's 1,500 calls a frame were a constant recomputed: a habit of writing
  `Math.cos(angle)` where the value is wanted, rather than keeping the value.
- **Rational turns compose without drift.** Two half-slopes add by tangent addition, (a + b)/(1 − ab), in fractions; the series'
  *Reads and Writes* §9 and essay 14 (*Rates, not angles*) take this up. Here it was only used to place a rack.

## Cautions, for the essay to keep honest

- A random half-slope is not a random angle. A half-slope drawn evenly in [−1, 1] gives turns denser toward ±90° than toward 0°
  (density in the angle ∝ 1 + t²). For a rack's orientation that does not matter; where an even angle matters it does.
- No speed was measured. Removing trig calls is not shown here to make anything faster; the field's hoist removed ~1,550 calls a
  frame, which is cheap either way on a modern machine.
- three.js uses trig inside (perspective, rotations given as angles). The counts above are the page's own calls through `Math`,
  three.js's included where they go through `Math`; the GPU's work is not counted.
- Zero-g pool is an easy case: no gravity, no spin, no rolling. The flat engine's spin and cloth are still trig-free in their physics,
  which is the stronger evidence.

## Where it is in the code

- `ZEROG_APP` in `games.html`: `zgSim`, `zgMeet`, `zgCands`, `zgFirst`, `rackOf` (the half-slope turn).
- `buildInstances`: `_cosP`, `_sinP` (the hoist).
- `strikeOf` in `TRICK_APP` (the pool engine's aim, the one place its shots meet trig).
- `docs/tables.md`, "Zero-g pool", for the game's account.

## The camera (added the same day)

Asked to try the camera without trig. Holding the view as a direction would mean changing what the field, the gestures and many games read
and write in degrees, so the degrees stayed as the interface and the conversions went: each camera function asks a small store for an
angle's sine or tangent, which works it out once. Counted on the zero-g field: from about 80 calls a frame to **0 of the page's own with the
view still** and one new angle's worth while turning. What remains is **three.js's own, 5 a frame**: `camera.lookAt` keeps an angle (Euler)
copy of the camera's turn (an `asin` and two `atan2`), and a texture's matrix is rebuilt with the cosine and sine of its (zero) rotation.

So, for the essay: **the whole program, physics, planning and camera, does its work without trigonometry; trig is called only when a person
turns the view (once per new angle) and inside the drawing library**, which keeps angles for its own interface. The last step, the camera held
as a direction turned by half-slopes, stays untried.

## The puzzle games on boards (Dec 27)

Asked "are you using the trig free math of the pool engine other non pool games": no, the puzzle games on `PEEK_KIT` had mostly been written with
sines and cosines. Counted in the page's text (places where `Math`'s trigonometric functions are called, comments left out; not how often they run):
Suds 15, Crackle 7, Crease 4, Marbling 17, Panes 19 (and ten more in its drawings, which are wander's text word for word), Plait 5, Mobile 2, Catnap 7, Meadow 4, Sidings 4, Pinwheels 25, Paint cube 8, Quicksilver 2,
Fairy lights 0, Stargazer 18, Fair share 29, True north 12, and Pancakes 0.

Pancakes was changed over while it was being made. What it needed, now `BOARD_KIT.turn` for any game:

- `half(t)`: a turn from the slope of half of it, as `rackOf`'s. Enough for anything that turns by less than half a round.
- `over(p)`: half a round in one go, as a pancake does. A half-slope runs to infinity there; so the first quarter is a half-slope from 0 to 1, and the
  second the same way back with the cosine's sign turned about. No case is left out, and nothing is seen where the two meet: the speed is the same from both sides.
- `by(p, q)`: turns put one after another, and points turned, are the same four products. A pile lifted at one place while another is lifted
  further up is a row of these.
- The wobble as a pile lands was a sine in an exponential. As a damped spring worked out a step at a time it is the same wobble, and one that comes
  down while the last is still going just adds to it.

## The other puzzle games changed over, and compared (Dec 27)

To "Shall I make the other puzzle games trig-free too": "yes.   use this as an opportunity to do a fair comparison.   write an essay on what you learned.
     Im particularly interested if it easier to conceptualize about." Fifteen were changed over the same day (149 places to 3), and Fair share after them, by itself (29 to none). The
method, what was expected beforehand and what was measured: `no-trig-comparison.md`. The essay: `essay-no-trig.md`.

Places now: Suds 3 (its foam's own arithmetic: the area under an arc, and going along a rounded corner by its length), Panes' drawings as
they were, and none in the other sixteen. Part 7's "No trigonometry" counts them as boards are made, played, painted and touched.

What `BOARD_KIT.turn` has besides `half`, `over` and `by`:

- `back(q)`: the turn the other way. `unit(x, y)`: the way a thing points, one long; (1, 0) for a thing that points nowhere, where `atan2(0, 0)` was 0.
- `along(p, q)`, `across(p, q)` and `within(p, q, t)`: how much of p goes q's way, how much goes across it, and whether p lies within the slope `t` of
  q and forwards. This is what takes the place of an `atan2`, a difference, a `wrap` and a bound.
- `lay(ctx, x, y, q)`: the canvas moved to (x, y) and turned by the pair, in place of `translate` and `rotate`.
- `halve(q)`: half the turn, by a root.
- `part(f)`: the pair for the part `f` of a round, by sixty halvings; within 3e-15 of `Math`'s, and some eighty times as dear (1.3 µs). `round(x, y)`:
  the way back, in [0, 1), by forty doublings; within 1e-12 of a round. For where how far round is the thing itself (a cog, a turntable, an even roll).
- `ring(n)`: a round shared out evenly in `n`, kept once made.
- `sway(x)`: two parabola arcs for a round of a sine, within 0.056 of it; for a shiver or a hum, where nothing hangs on the curve.

The kit's turns are made by a function of nothing (`TURN`) whose text the maker sends to the workers, so a game's `CORE` has them as its third argument.
