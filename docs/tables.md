# Table and ball games

Pinball, Pong, air hockey, squash, bowling, bumper pool, flock pool, Opposites, dark table, Encore, Twang, the tilt table, marble run, Bell pond, Rill, Burning glass, the tanks, trick shots, and the three taken out.

Moved here from `CLAUDE.md` (12 Nov 2026), unchanged and in the order they stood there: the dated notes of what was built, with the owner's words, the names to search for in `games.html` and the numbers measured. `CLAUDE.md` keeps the rules; read this before working on this part, and add to it when you change it. A later note overrides an earlier one where they differ (several say so).

- **Pinball** (Oct 24: "soma is cool. what other games like soma are there?", then "how about pinball"): `PINBALL_APP`, id
  `pinball`, after the tilt maze. A table a board, `W` (0.56) wide by 1 long (the app's `boardShape`), the plunger lane on the
  right, the flippers at the near end; items are laid out in the table's units and divided by W at the end, as golf's.
  - **Every board its own table** (`makeTable(idx, lv)`, `tableFor`, `TABLES` 1,500): the cabinet is the same on every board (an
    arch of 20 rails, the plunger lane with its one-way `gate` and `stop`, outlanes, inlanes, the dividers, the slingshots); the
    playfield is the board's own from its number (`boardIdx`) at a level 1–5, the ring level plus the Difficulty (Easy 0,
    Normal 1, Hard 2; `ARCADE.difficulty(…, own)`): pop bumpers in a cluster, top lanes (3, 4 from level 4), a drop bank along a
    side or across the middle, standups, a saucer on most, rubber posts, kept apart so the ball passes (`free`, `occ`). `LV`:
    the slope `g` 1.15 to 1.75, flippers 0.086 to 0.078 long and set wider (`gap`), outlanes wider (`out`), bumpers harder
    (`kick`), the ball save 10 s down to none (`save`), kickbacks in both outlanes at levels 1–3 and the left at 4 (`kb`). The
    side walls bulge in above the outlanes (`bulge`), so a ball riding a wall is turned toward the divider's post.
  - **The ball** (`sub`, 1/600 s): gravity down the table; segments (`hitSeg`) and circles (`hitCirc`) found through a grid of
    cells (`T.grid`); each kind its own bounce (`E`); a flipper is a tapered capsule turning about its pivot (26 rad/s up, 16
    down) and the ball meets its surface moving at ω × r (`hitFlipper`); bumpers and the slings' faces kick (`T.D.kick`,
    `SLING_V`); the gate is solid only to a ball going down; the saucer holds a slow ball 0.9 s and kicks it out; a kickback
    lit sends a ball in its outlane straight up along the wall, past the divider's post (sent up the middle of the lane, or
    inward, it met the post from below and fell straight back). The plunger's pull is drawn, never moved (a ball drawn down past the stop was
    pushed through it). `endBall` pays the bonus (× 500 × the multiplier, none after a tilt).
  - **Score**: bumper 100, sling 10, drop target 500 (the bank 5000, the multiplier up to ×5, both kickbacks lit, up again a
    second later), lane 300 (all lit 2000 and the multiplier up; a flipper press moves the lit lanes along, `setFlipper`),
    standup 300, saucer 1500; targets, lanes and the saucer add to the bonus.
  - **The steady player** (`botStep`): flips as the ball comes down a flipper, at a point along it drawn for each approach,
    one in ten too late (`MISS`); pulls the plunger to a power of its own. A board no one plays shows the first `REEL_T` (40)
    seconds of its game (`simGen`, sampled `REC_HZ` 30 a second: the ball, both flippers, drops, lanes, bumpers and slings
    lit, the multiplier, the kickbacks, the pull; `frameOf`, `viewOf`), worked out a little at a time (`tableSoon`, 8 ms in
    30). Par, only for a board framed or played (`wantPar`, `parGen`), is the mean of `PAR_GAMES` (3) whole games up to
    `GAME_CAP` (240 s). Measured on 20 tables a level: median par 232k, 201k, 88k, 56k and 21k; a game 177, 150, 102, 65 and
    40 s; 70–310 ms to work one out. Where the steady player's balls go (30 tables a level): an outlane 74% at level 1, 56% at
    3, 57% at 5, the rest between the flippers; a ball lasts 54, 29 and 11 s. (First the inlanes were laid narrower than the
    ball, and every ball coming down a side went down its outlane; a ball lasted 11 s at level 1.) It never nudges, which is
    how a person saves an outlane ball. 2.5 million steps of its play found no ball through a flipper.
  - **Controls**: ← → (Z and /, A and D, the Shift keys) flip; ↓, S or Enter held pulls the plunger, let go launches; ↑, W or
    N nudges, three in three seconds TILT (the flippers dead and no bonus that ball). A press on the table (touch or mouse,
    heard before the field in the capture phase: `pressAt`, `press`, `OWN`) is the left flipper on the left half and the right
    on the right, as long as it is held, both at once with two fingers, or the plunger while the ball waits on it; a finger off
    the table still flies the view. A touch's echo as a mouse press is ignored (`mouseIsTouchEcho`): the tap that started a
    game launched its ball.
  - **Through**: three balls; stars by the score against par (`starsOf`: par 3, 60% of it 2), the best a board kept
    (localStorage `pinball.best`, by board and level); a tap on a finished board, after `GRACE`, goes on to the next. The flight
    there is to the board beside, unwrapped (`gotoCell(c - 1, r)`; `onFramed` wraps what it is told): to the wrapped number,
    from the corner board it went the long way round the whole field, three seconds of empty boards.
  - **Drawn**: the playfield a picture a table (the photo tier, `paint`, 512 px tall from `HI_PX` 300 px boards, else 256: a
    gradient in the table's own hue, rays from the bumpers, the lane and the apron, rings under the lamps, arrows, the level's
    colour round it); rails and rubbers as boxes along their segments (`pbBar`), posts, bumpers with lit caps, drop targets up
    or down, the flippers (`pbFlipper`, an extruded outline, yaw never 0), the ball, and lamps (`pbLamp`, unlit) for the lanes,
    the multiplier, Shoot Again, the kickbacks and the saucer. Measured in the sandbox's software renderer: 7.75 frames a second
    framed (10 with nothing on the boards, the tall board's own cost; mini golf 6.5 with nothing).
  - The smoke test checks the levels by ring, the same table twice and another on the next board, the dials, the launch through
    the gate never coming back down the lane, 72,000 steps of the steady player with the ball never out of the cabinet, a
    flipper's throw, a bumper's kick, a drop bank down with the multiplier up and back up after, a lane lit and moved along, the
    ball save, the kickback, a tilt, the pieces and the picture, par near the corner above par far out, and real input: a
    click starting, the real Down launching, the real arrow flipping, real touches on each half and both with the view still,
    a new game's tap not launching, game over with stars and a best, a click going on to the board beside (not round the
    field); and a board no one plays moving.
  - **Eras, ramps and orbits, every table fitted to its level** (Oct 25: "what are ways we could improve pinball, like more variety
    and the further from the center, the more difficult, and more variety of styles", then "proceed" on ramps and orbits, eras, and
    tables remade until they fit):
    - **Eras** (`ERAS`, `eraOf`: by the board's number alone, so a board keeps its era at every Difficulty): wood rail (five balls,
      no drop targets or ramps, passive bumpers at half the kick, more rubber posts, a gobble hole that takes a ball rolling over it
      slower than 1.5 for 5000 and ends it; cream in a wooden frame, brass rails; bells), electro-mechanical (five balls, drop
      targets, an orbit on half; bright with chevrons, stripes and stars; chimes for the 10s, 100s and 1000s), dot-matrix (three
      balls, one or two ramps and an orbit; dark with rays, plastic ramps, a word in orange dots on the apron, `dotPanel`) and
      modern (three balls, two ramps and an orbit; navy with a grid and lines of light, wire ramps). `palette(T)` gives each era's
      colours; `beep` plays bells or chimes for the first two (`ERA_NOW`, set by `flush`).
    - **Ramps and orbits** (`T.ramps`): a mouth (two posts, a short guide back from each, `mouth`) entered across its line moving in;
      the ball then rides a set path (`spline`, a Catmull-Rom curve, read by length with `pathAt`; `rideStep`, `S.ride`). A ramp
      faces the far flipper, climbs to `zmax` (0.056 to 0.08 by level, `rampZ`) and comes down onto its own side's inlane (`T.inl`);
      the ball rides at √(v0² − 2·`GV`·z), so a weak shot stops short and rolls back out of its mouth. An orbit's two mouths are low
      on each side and its way runs round the arch between them, entered moving up at `ORBIT_V` or more. Ramp 1500, orbit 1000,
      times the combo (one more for each made within `COMBO_T`, 4 s, of the last, up to ×4; the arrows in front of the mouths blink
      while one is on). A side drop bank gives way to an orbit (the bank goes across the middle, clear of the ramps' mouths, or
      none). Drawn: ramp pieces every `RAMP_STEP` at their height (`Rp.draw`), the ball raised on a ramp (`b.z`, recorded as the
      reel's ninth number, `REC_F` 9); orbits as lanes painted on the picture, ramps' shadows too.
    - **Remade until it fits** (`fitGen`): a board's table is played by the steady player as it is made, `FIT_BALLS` (5) balls each
      cut off at `BALL_CAP` (50 s); its life (the mean ball, `lifeOf`) must fall in its level's band (`LIFE_BAND`: 28+, 20–34,
      14–26, 9–18, 4.5–12 s), else the next attempt (`makeTable(idx, lv, a)`, the playfield's seed taking the attempt) up to
      `FIT_TRIES` (6), the nearest kept (`offBand`). The run is also the board's recording. The level dials were spread further
      too (the slope 1.15 to 1.85). A board waits as its bare cabinet (`makeTable(…, true)`) until made; the framed board's table
      is worked on `URGENT_MS` (30 ms) a frame, a played one at once (`readyNow`, in `fresh`); its game is made only when played.
      Measured on 16 tables a level: lives 36, 29.5, 22, 12.5 and 7.7 s by level (one in the first three tries mostly), 10 to 430
      ms to make one. Single runs are noisy (a table's life varies about a quarter run to run), so the bands are wide.
    - The smoke test checks every era among the first 60 boards with its balls and parts, a hard shot riding a ramp up and out
      on its inlane for 1500, a second within the combo's time for 3000, a weak shot rolling back out unscored, an orbit round to
      the other mouth, a gobble hole taking a slow ball, tables fitted at levels 1, 3 and 5 (in band or every try used, a ball
      lasting over twice as long at level 1), the ramps and a ball on one drawn raised, and each era's picture.
    - A touch's echo as a mouse press is also known by the events' own times (`touchTS`, `echoOf`): with the page busy, the echo of
      the tap that began a game was handled past the field's 700 ms window and launched the ball.
  - **Multiball, toys, the upper flipper, themes, a live display** (Oct 25: "whats next for pinball", then "1,5,6,7,9"):
    - **Several balls**: the ball in play is `S.b`, the others in multiball `S.xb`; what a ball is doing is kept on it (`b.ride` on
      a ramp, `b.hold` in the saucer or waiting to be let out with `b.kick`, `b.mag` held by the magnet), and `S.ride`, `S.hold` and
      `S.sIn` are getters onto the ball in play's. `sub` steps each ball (`stepBall`, `rideStep`); a drained ball in multiball gives
      way to another (only the last one's drain is a drain), and balls meet as equal balls (`ballsMeet`). The steady player watches
      every ball, each side going for the one nearest the drain on its flippers.
    - **Multiball** (the dot-matrix and modern eras, `ERA.multi`): balls lock in the saucer, or in a ramp on a table without one
      (`T.lockBy`), while the lock is lit (`lockLit`: from the start at levels 1–2, after `LOCK_NEED` 1 or 2 ramps or orbits since the
      last lock farther out; two blue lamps by the lock, `lockSpot`). A lock keeps the ball where it was (drawn there) and brings a
      new one to the plunger; the third lock lets the two out after it (`startMulti`), and while more than one is in play every ramp
      made (every orbit on a table with no ramp) is a jackpot, `JACK0` (25,000) + 5,000 a level, 10,000 more each time. Locks stay
      from ball to ball.
    - **Toys** (by era in `ERAS`): spinners (`T.spinner`, a plate the ball spins going under it, 100 a half turn, `spinA`, `spinW`),
      rollover buttons (`T.rolls`, three, 500 each, all three 3,000), a captive ball (`T.captive`: a channel shut at its top, two posts
      at its foot closer than a ball; it moves only along the channel, met with that constraint, `capY`, `capV`; up to its top,
      2,500), a magnet (`T.magnet`, on `MAG_ON` of every `MAG_CYCLE` s, `magOn`: pulls a ball in, holds it 0.8 s and throws it up the
      table, 500) and a moving bank of three targets (`T.mbank`, sliding to and fro on the clock, `mbX`, 750 each). The upper flipper
      (`T.fl[2]`, `upper`, `side`) sits on a side wall partway up and works with that side's button (`setFlipper` works a side).
    - **Themes** (`THEMES`, `eraOf` by the board's number, beside the era): space, deep sea, a haunted house, a circus, a jungle;
      each its own hue (the era's palette follows it), art painted over the era's ground (`themeArt`), and its own jingles for a
      lock, multiball, a jackpot and a lock lit (`themeJingle`, `THEME_NOW`).
    - **The display**: dot-matrix and modern tables show the score, now and then the ball's number, and for 1.8 s what just
      happened (`MSGS`, `msg`, `dispText`) as dots lit on the apron's panel (`DISP`, 66 × 9; `pbDot` pieces from `DOT_PX` 160 px
      boards; the panel and its unlit dots are painted). Its letters are a 5 × 7 dot font of the page's own (`FONT`, `dotsOf`): drawn
      from a canvas's pixels the frame time doubled in the sandbox, every board's changing score asking the graphics card for pixels.
      Wood rail and electro-mechanical tables turn seven number reels (`pbReel`: a ten-sided drum wearing the ten figures, `reelGeo`,
      `reelTex`; `reelsOf` turns each on toward its figure, forward only, 16 figures a second), behind a bezel with a window so only
      the figure on top shows, from `REEL_PX` 120 px.
    - **Recordings** carry it all (`frameOf`, `REC_F` 20, 21 since the missions): the upper flipper, two more balls, the locks, multiball, the rollovers, the
      display's message and ball, the spinner, the captive ball and the score.
    - Refitted (`LIFE_BAND` 28+, 20–37, 14–27, 9–18, 4.5–12 s): measured on 16 tables a level, lives 39, 32, 24, 14 and 9 s; 18 to
      905 ms to make one. Over 40 tables and 90 s each the steady player locked 17 balls, set off 2 multiballs and took a jackpot.
    - The smoke test checks every theme among the first 80 boards, a saucer's and a ramp's two locks and third setting three balls
      going, a jackpot in multiball and the next one 10,000 more, a drained ball giving way to another, the lock lit only after a
      shot at level 3, the upper flipper raised with its side and throwing a ball, the spinner, rollovers, captive ball, magnet and
      moving bank each scoring, the display's words and dots, the reels rolling to the score, and a recording's frame.
  - **Missions, and a steady player who aims** (Oct 25: "whats next for pinball", then "5,1"):
    - **Missions** (`MIS`, `misStart`, `misCount`): a ball caught in the saucer (on a table with none, the top lanes all lit) starts the
      board's next mission, drawn from those its table can hold (`has`) by the board's number and how many it has started, never the
      same twice running: ramps, orbits, the drop bank, spinner shots, the rollovers, the captive ball, pop bumper hits, the top lanes,
      standups, the moving bank, the magnet. Each counts one event (`ev()` counts it before the sounds, so quiet games count too);
      `need` (by level) before `MIS_T` (30, 28, 25, 22, 20 s) pays `MIS_AWARD` (25,000) + 10,000 a level, times one more for each won
      this game (up to ×4), and 5 to the bonus; time up, nothing ('TIME UP'). It ends with the ball. Shown: the dot panel says what
      is left and the seconds three seconds in four (`dispText`; the count dropped when the line is too long), six orange clock lamps
      go out as the time runs down (all eras, painted rings at y 0.733), its targets blink, the title and a notice say it. Recorded as
      the 21st number (`misCode`, `misRead`). The moving bank's hits are their own event now (`mbank`).
    - **Aiming** (`shotNow`, `offOf`, `wantOf`, `clearTo`): as a ball comes down a lower flipper the player flies the flipper alone
      ahead from the ball as it is, each step, and flips the first moment the shot heads within `AIM_TOL` (0.05 rad, plus an angle its
      hands are off by this time, `AIM_SD`) of what it wants most that it can see straight (`clearTo`: nothing standing in the way,
      kept by place): in multiball a jackpot ramp, a lit lock, the mission's targets or the saucer to start one, any ramp or orbit; a
      want lower down only while those above head more than `AIM_OK` off; else late (`AIM_LATE`). One approach in five (`AIM_FREE`)
      it takes as it comes, still one in ten too late. A table's shots worked out in advance (the flipper alone, a ball rolling down
      it) were tried first and barely helped: the balls come at the flipper every way. Over 40 tables × 90 s: ramps 110 against 58
      flipping anywhere; an aimed flip's ball comes within 0.025 of what it aimed at 36% of the time.
    - The saucer catches a ball under `SAUCER_IN` (3.4; 2.4 before): a shot from a flipper reaches it faster than 2.4. A ball come to
      rest where no flipper reaches (on top of the right flipper's pivot) is shoved after `STILL_T` (1.5 s, `shove`, which a person's
      nudge uses too): a game sat there until its time ran out.
    - **Which 40 s are recorded** (`simGen`'s `REC_PRE`, `REC_MIN`, `recKind`): from 6 s before the game's first multiball, else its
      first mission, else the start. Of 40 boards near the corner, 2 show a multiball, 19 a mission (7 won); multiball needs three
      locks and comes mostly at the easy levels, where a game lasts (9 multiballs in 16 whole games on tables that have one).
    - Refit unchanged: lives 39, 30, 18.5, 12.4 and 7.1 s by level, all in band; 20 to 1,570 ms to make a table. Par near the corner
      is far higher (1.48 million on the smoke test's board, which plays five long balls; a level-1 board is 50k–400k).
    - Found here: the number reels kept their figures in `holder.reel`, which on a board no one plays is that board's recording, and
      wrote over its first frame; now `holder.reels`.
    - The smoke test checks a mission started by the saucer at its level's clock, won for 25,000 then 50,000, time up, ended with the
      ball, started by the lanes on a table with no saucer, recorded and read back ('12 POPS 20', the clock's lamps), a ball on a flipper
      flown ahead going up the table, the aiming player making more ramps and orbits than one that does not (16 tables), and a
      recording starting before its mission or multiball.
  - **Sparks** (Dec 30: "what other games could use special effects", then "yes, add sparks to pinball"): a bumper throws 14, a slingshot 11, a
    target 7 and a hard knock on a wall 4 (`SPARK_N`), out of the face the ball met; a jackpot, multiball and a mission won throw a shower of 80 over
    the upper half of the table. A burst is only where, which way, when and a seed (`sparkAt`, `showerAt`, in `S.sparks`), nothing is stepped, and
    each spark's place is worked out from the burst's age as it is drawn (`sparkItems`, by the kit's `BOARD_KIT.sparks` since the next note, the kind `pbSpark`, a streak along its way, in white, gold,
    orange and the table's own colour). A board no one plays reads its bumpers, slings and showers back out of its recording (`reelSparks`), which
    is unchanged; its targets and walls are not in it and throw none. Probed: 60 s of the steady player on one table with sparks and without ends on
    the same score and the ball in the same place; 80 sparks at most and 4 on average, 0.005 ms a frame to place them, 0.003 more to read a
    recording; screenshots at 1280 and 390 wide, bursts set off by hand, no page error. The smoke test was not run.
  - **A table of your own** (Oct 25: "whats next for pinball", then "1": a table editor in the bottom row, the steady player
    checking it, shared as a link):
    - **Builders and a spec**: `makeTable`'s parts are each laid by a builder (`B.orbit`, `ramp`, `upper`, `magnet`, `mbank`,
      `captive`, `spinner`, `rolls`, `gobble`, `bumper`, `bankSide`/`bankMid`/`bankNone`, `stand`, `saucer`, `post`) that also writes
      it into the table's plain spec (`T.spec`: `{v, era, theme, lv, orbit (its mouths' y or 0), ramps [[side, x, y]], upper
      [side, y], magnet [x, y, phase], mbank [xc, y, period], captive [x, y1], spinner, rolls, gobble [x, y], bumpers [[x, y]], bank
      {side, y0, n} | {x0, y, n} | null, stands [[y, side]], saucer [x, y, kick x], posts [[x, y]]}`, to a thousandth). A board's own
      table makes the same draws in the same order as before, so every board keeps its table (900 checked identical against the
      page before). `makeTable(idx, lv, a, bare, spec)` lays a spec (`layOut`; its era, theme and hue from `ehOf`); a board's spec
      made again is its table to 0.0007.
    - **The editor** (`ED`, `ed…`, the tilt maze's hooks): the dots, or the menu's Make a table for this board…, take the framed
      board's table into the editor (`edStart`: its spec through `cleanSpec`), drawn as it is made (`ED.M`, a new photo key each
      change). Tools: Bumper, Post, Saucer, Ramp (its side by the tap; one a side), Orbit (a tap lays or takes it), Drop bank
      (across, or along a side wall when tapped near one), Standup and Upper flipper (on the nearer wall), Spinner, Rollovers,
      Captive ball, Magnet, Moving bank, Gobble hole, Erase; the same tool on a part of its kind takes it away, one of a kind
      moves. A press on a part drags it, kept where it last fitted (`claimsPan`, `edDragStart`, `edDragAt`). Parts keep a ball's
      width apart and inside the playfield (`partsOf`: the circles each part takes up, makeTable's own measures; `clashOf`,
      `putPart`, `takePart`; up to 8 bumpers, 10 posts, 4 standups). Acts: Era, Theme, Level (a level whose wider flippers would
      meet a part is refused), Clear, Check (`edCheck`: the steady player's `FIT_BALLS` balls, how long one lasts against the
      level's `LIFE_BAND`, and the level it plays like), Play. Quick buttons Erase, Check, Cancel, Done. While editing the keys
      start nothing.
    - **Kept** (`MINE`, localStorage `pinball.mine`, the latest 300, read back through `cleanSpec`): `tableFor` asks it first
      (`mineTable`: the table from its spec, its recording and life from one steady-player run, par when wanted, `key` 'm' + a hash
      of the spec, so a changed table starts its best afresh: `bestKey`); `knownTable` for the boards only looked at. Framed in
      violet (`MINE_COL`); the title says "your table". Escape or Cancel leaves the board as it was. Menu: Share this board's table
      (`shareTable`, `SHARE`; the draft while making it), Forget this board's table; a shared one (`takeTable`) goes through
      `cleanSpec`.
    - The older eras' ramps were never drawn before (none had any), and drew black: wood rail's are cream, electro-mechanical's
      the table's opposite hue.
    - The smoke test checks 40 tables made again from their specs, the real dots opening the editor, a real click laying a bumper
      where it fell and a real drag moving it, a part too near another refused, a ramp a side, Check, the real ✓ keeping it in
      storage as the board's table and playing it, a shared copy on another board, and nonsense through `cleanSpec`.
- **Pong** (Oct 27: "lets create a polished pong application. what do you suggest?", then "all. provide cusomtization options in
  the bottom browser."): `PONG_APP`, id `pong`, after pinball. A table a board, `W` (0.62) wide by 1 long (the app's `boardShape`,
  `frameFit` 1.1), your paddle at the near end (seat 0, y `PY[0]` 0.94), the computer's at the far end; laid out in table units and
  divided by W at the end, as pinball's.
  - **The feel** (`tick`, `stepBall`, `hit`): ticks of 1/60 s (`TICK`), each `SUB` (8) steps; a paddle's face is met where the ball's
    way crosses it between two steps, so nothing tunnels (the smoke test: 1,600 returns at 2.5 times a level-5 serve's speed, none
    through). Where it meets the paddle sets the angle (up to `MAXA` 1 rad); each return `UP` (4%) faster, to `VMAX` (2.3) times the
    serve; the paddle's speed carries into the ball (`CARRY`) and puts spin on it (`SPIN`, curving it, dying over `SPIN_T`); a fast
    swipe into the angle is a smash (`SMASH`: 15% more, the table shakes). Paddles speed up and slow down under a limit (`acc`).
  - **The match**: first to 11 (5 or 21 from the row), won by two; the loser of a point serves after a countdown (`serveT`: 1.5 s, or
    0.6 quick; a tap or Space serves at once, `serveNow`); the board's far player serves first. Over, a tap after `GRACE` goes on to
    the board beside (`gotoCell(c - 1, r)`, as pinball).
  - **Harder farther out**: a level 1–5, the ring level plus the Difficulty (Easy 0, Normal 1, Hard 2). `LV`: the serve's speed, your
    paddle's half length (0.09 down to 0.061; the computer's `CPU_HW` 0.075), and the computer (`think`): it looks again every `react`
    s (longer on a steep ball), guesses the crossing (`landing`, walls folded in, spin not) off by `err` (more on a steep, fast ball),
    moves at `v` with `acc`, so it runs past where it meant to stop, and aims away from you at `aim`'s rate. Against the steady player
    (`STEADY`, a person's hands, the same everywhere) over 8 matches to 11: level 1 and 2 it won every one by 8–11 points, level 3
    by 2–9 (one lost), level 4 and 5 it lost; a match lasts 2–4 minutes and takes 4–7 ms to work out.
  - **Recordings and par** (`recOf`, `recWork`, `recSoon`, `recView`, `RECS` 400): a board no one plays shows the steady player against
    its computer, frames of 7 numbers at `REC_HZ` 30 for the first `REEL_T` (40) s, looped at the board's own phase, a few boards
    at a time (8 ms in 30); the framed board's match is played to the end for par (`parOf`: the points the steady player gave away
    winning; if it lost, the target). Stars (`starsOf`): a win giving away par or fewer ★★★, a win ★★, a loss with half the target ★;
    the most kept by board, level and target (localStorage `pong.best`).
  - **Hands** (`pressAt`, `handAt`, `handUp`, `OWN`, heard before the field in the capture phase, as pinball's): while a match is under
    way every press on the table is a paddle's, held under the finger (`HAND[seat].tx`, at most `HAND_V` 4 a second), so the view
    never pans under it; a touch's mouse echo is known by its time (`echoOf`). ← → (and A D with one player) move the near paddle
    (`KEY_V`), the screen's way (`screenToBoardDirs`). **Two players** (the row's Players): every touch takes the paddle of its half,
    so a finger each; the arrows against A and D; stars and a best only with one.
  - **Themes** (`THEMES`, `themeOf`: by the board's number, the corner Classic, unless the row picks one; `LOOK`, `paint` on the photo
    tier): Classic (black, white blocks, a square ball, scan lines, square-wave blips), Neon (a glowing grid, cyan and pink paddles,
    gliding sawtooth), Table tennis (a blue table, the net, red and black bats with handles, a tock) and Ice hockey (ice with skate
    marks, red and blue lines, circles and creases, mallets with knobs, a puck, a thud off the boards, a horn and the crowd for a goal).
    The centre line and the score's 3 × 5 dot digits (`DIG`, `digits`) glow; the countdown is dot digits by the server; the ball leaves
    a trail; a hit rings (a smash a gold ring), a wall flashes, a paddle squashes a moment.
  - **Sounds** (`sfx`): each theme's set, a return's pitch climbing 3% a hit of the rally; a crowd (`crowd`, filtered noise) swells in
    at rallies of 8, 14 and every 6 after.
  - **Power-ups** (off at first; `POWERS`, `powerStep`, `take`): a token in the middle of the table every `PW_GAP` (6–10) s, gone after
    `PW_LIFE`; the ball over it gives it to whoever hit last: three balls (each scores as it goes out; the serve waits for the last),
    a paddle half again as long for 8 s, curve (three times the spin) for 8 s, the game at 0.55 speed for 5 s.
  - **The row is the settings** (`tilesOf`, `setting`, `SET`, localStorage `pong.settings`): New match (Restart while playing, the
    score over it), Theme (By board, Classic, Neon, Table tennis, Ice hockey), Points (5, 11, 21), Players (One, Two), Ball speed (Slow,
    Normal, Fast: ×0.8, 1, 1.25), Paddle (Small, Normal, Large: ×0.8, 1, 1.25), Trail, Power-ups, Serve (Countdown, Quick), Shake &
    flash, Sound. What changes the play (points, players, speed, paddle, power-ups) starts every match and recording afresh.
  - The smoke test checks the levels by ring, no tunnelling, the steady player's share of points at levels 1 and 5, a recording's par,
    power-ups taken, and real input: a click starting, the real ← and a real drag moving the paddle (under the finger), a point and a
    match won with stars and a best, two real fingers each taking a paddle with the view still, a real click on the Points tile
    (stored), and a board no one plays moving.
  - **The paddle's face and its step forward, each theme's physics, four more themes, arenas** (Oct 27: "whats next for pong", then
    "3,4,5"; the row's Paddle face, Paddle moves, Physics and Arena, `ORDER` naming the tiles, `setting(key)`):
    - **Curved** (`SET.face`, `CURVE_N` 0.42): the face's normal leans out by the offset × `CURVE_N` and the ball is reflected off it
      (`hit`), so straight on at an end goes back at twice the lean and the angle in counts; Flat (the default) is as before.
    - **The step forward** (`SET.reach`, on by default; `REACH` 0.07): a paddle stands `dy` in from its end (`faceY(k, G)`, `padY`).
      A finger moved up the table from where it pressed steps it in (`HAND[seat].dyT`, `handAt`), ↑ / ↓ too (W / S, the far paddle with
      two players); let go, it steps back. A hit while stepping adds `FWD_K` × the step's speed and over `FWD_SMASH` is a smash, and the
      ball always leaves faster than the face. The face is met from where it was at a step's start to where it is at its end
      (`fyPrev`), so a fast step never lets a ball through either (smoke: 700 returns stepping in and out, none through). The computer
      and the steady player do not step.
    - **Each theme's physics** (`SET.phys`: By theme, the default, or Plain; `PHYS`, `physStep`, `bounceStep`): table tennis and tennis,
      the ball bounces on the receiver's half (`BOUNCE`: at 0.72 or 0.78 of the way, arcs `h1` and `h2`; `b.z`, drawn raised with its
      shadow, recorded as a frame's 8th number) with a tick; on the ice the puck slows to `ICE_FLOOR` of the serve (`ICE_F`), a return
      building on the speed it last left a stick at (`b.vh`: on its slid speed matches ran to the cap); air hockey's ends are walls
      but for a goal's mouth `GOAL` (0.26) wide; Space pulls toward the middle (`GRAV`, softened within `GRAV_S`; `keepGoing` keeps
      the ball off crawling). A theme's change starts every match afresh when physics follow it.
    - **Four more themes**: Tennis (a mown grass court and its lines, a net, rackets with strings and a handle, a yellow ball, a pock
      and applause), Air hockey (air holes, the red line, goal mouths in the rails, mallets with knobs, a puck, a clack and a buzzer),
      Space (nebulae and stars, a swirl and the well's rings, glowing bars, a zap) and 8-bit (big pixels, a white block border,
      paddles of pixels, square-wave arpeggios). Eight in all, by board unless the row picks one.
    - **Arenas** (`SET.arena`, off at first; `arenaOf(idx, lv)`, `ARENAS`, `arenaStep`): every piece with its twin half a turn about
      the middle (W − x, 1 − y), kept to y 0.27–0.45 and its twin, apart: a pair of bumpers at level 1 (a kick, no slower than the
      serve), short walls from 2 (some upright), from 3 sliding walls (`moverX`, `moverV`: the ball meets them moving) or, one board
      in three, a barrier across the middle with a gap, from 4 a pair of portals (in one, out of the other going on as it went,
      `portT`), at 5 more bumpers. A piece struck lights (`G.flash`). Recordings carry the arena, its sliding walls at the frame's
      time. Over 4 matches a level the steady player won 11–0s at level 1, about even at 3, lost at 5; every match ended.
    - The smoke test checks the curved face (twice its lean at an end, an angled ball reflected at the middle where flat sends it
      straight), a step forward faster and none through a stepping face, the bounce on each half and the ball raised, the puck
      slowing to its floor, air hockey's wall and goal, the well bending a ball, the arenas' pieces by level and their twins, a
      bumper, a wall and a portal each doing their part and a sliding wall where its clock says, arena matches ending at levels 1,
      3 and 5, all eight themes painted and drawn, and a real drag up the table stepping the paddle in and back on letting go.
- **Air hockey** (Oct 27: "this is a cool game. what other games could we create like pong.", then "1": "air hockey, played
  properly"): `AIRHOCKEY_APP`, id `airhockey`, after Pong, built on Pong's ways (ticks of 1/60 s in `SUB` 8 steps, recordings, par,
  stars, the row as settings, hands heard before the field). A table `W` (0.62) by 1 (`boardShape`, `frameFit` 1.1), your goal at
  the near end; each end rail but for a goal's mouth `GOAL` (0.26) in its middle.
  - **The puck and the mallets** (`stepPuck`, `hitMallet`): the puck slides with a little air drag (`drag`, by level), loses
    `E_RAIL` off each rail, at most `VMAX` × the level's speed. A mallet is a circle anywhere in its own half (`bounds`); the puck
    meets it as a circle meets a circle, the mallet as heavy as the table: off at the mallet's speed into it plus its bounce
    (`E_MAL`; a swing of 1 sends a still puck off at 1.9). Pinned against a rail the puck stays on the table, its speed into the
    rail gone, and the mallet gives way, so it is never inside a mallet (the smoke test watches nine matches).
  - **The match**: first to 7 (5 or 11 from the row). A goal puts the puck back at rest in the half of the one scored on after
    `GOAL_T`; a puck at rest on the middle line for `STILL_T` (3 s) is nudged to a side, and one that has hardly moved for twice
    that anywhere (dug into a corner) is sent toward the middle with the mallets stepping back.
  - **The computer** (`think`, `LV` by level, the ring level plus the Difficulty): looks again every `react` s; a puck coming at its
    goal, it gets in front at its guess of the crossing (`crossing`, off by `err`, more on a steep one); a puck slow in its half, it
    lines up behind it toward your goal (off by `aimErr`, a bank off a rail at `bank`'s rate) and strikes through it; a puck with no
    "behind" on the table (a corner, the end rail) it shoves out and steps back (`shove`, `back`: pressing on, it pinned the puck in
    the corner for whole matches); else it drifts home. It speeds up and slows down under `acc`. Against the steady player
    (`STEADY`) over 6 matches to 7: level 1 and 2 it won every one, level 3 half, level 4 one, level 5 none; a match 2–3.5 minutes.
  - **Hands** (`pressAt`, `handAt`, `HAND`, `OWN`): while a match is under way a press on the table is your mallet's, which goes
    where the finger is (held to your half, at most `HAND_V` 5 a second); with two players each touch takes the mallet of its
    half. Arrows move the near mallet (W A S D too with one player, the far one with two), the screen's way.
  - **Themes** (`THEMES`, `LOOK`, `paint`, by board unless the row picks one): Classic (white with air holes, red and blue), Neon,
    Stars and stripes, Wood rail (green top, a wooden rail). Mallets are a disc, a darker ring and a knob, squashed a moment as they
    strike; the puck leaves a trail; a strike rings (a hard one gold, the table shaking), a rail flashes, a goal rings its mouth;
    dot-digit scores by the middle line. Sounds: a clack, a rail's thud by how hard, a buzzer and the puck dropping.
  - **Recordings and par** (`recOf`, `recWork`, `recSoon`, `recView`): the steady player against the board's computer, 9 numbers a
    frame at 30 a second for 40 s; the framed board's match to its end for par (goals let in winning, `parOf`); stars as Pong's
    (localStorage `airhockey.best`).
  - **The row** (`tilesOf`, `setting`, `ORDER`, localStorage `airhockey.settings`): New match, Theme, Goals (5, 7, 11), Players,
    Puck speed, Your mallet (Small, Normal, Large: `MALLETS` 0.034, 0.042, 0.052), Trail, Shake & flash, Sound.
    Defaults (Oct 29: "defaults: puck speed slow.   trail - on.   shake & flash - on"): the puck Slow, Trail and Shake & flash on;
    settings saved before (`v` under 2) take those three afresh once.
  - **Rounded corners** (Oct 29: "balls get stuck in the corners in air hockey"): the corners were square, so a puck pushed into
    one met both rails, lost its speed into each and sat dead (in a corner 6% of the computer's matches, up to 7 s; pressed by a
    mallet and let go, it stayed till the 6 s nudge). Each is now an arc of radius `CR` (0.085; `cornerAt`, `inCorner`), painted
    as rail: the puck bounces off it as off a rail, a mallet is kept off it, a pinned puck loses only its speed into the arc and
    slides out along it, and a puck still in a corner for `CORNER_T` (1 s) is sent toward the middle. Measured: in a corner under
    1% of the time, 0.2 s at most; a pressed puck out in 0.45 s. The smoke test (part 7, "air hockey corners") checks all three.
  - The smoke test checks the levels by ring, a swing passed into the puck, the rail and a goal only in the mouth, the puck never
    inside a mallet, matches ending at levels 1, 3 and 5 with the steady player's share falling, a recording's par, the four themes
    painted, and real input: a click starting, a real drag putting the mallet under the finger across and along, the real arrow, a
    match won with stars and a best, two real fingers each taking a mallet with the view still, a real click on the Goals tile,
    and a board no one plays moving.
- **Squash** (Oct 27: "this is a cool game. what other games could we create like pong.", then "2 -squash"): `SQUASH_APP`, id `squash`,
  after air hockey, on Pong's ways (ticks of 1/60 s in `SUB` 8 steps, recordings, par, stars, the row as settings, hands heard
  before the field). A court `W` (0.66) by 1 (`boardShape`, `frameFit` 1.25), seen from behind: the front wall at the far end, both
  players anywhere on the floor (`bounds`), and a ball with a height.
  - **The ball** (`ballStep`): `z` under `GRAV`; off the front wall (`E_FRONT`), the side and back walls, the floor (`E_FLOOR`,
    `F_FLOOR`), rolling once a bounce is too low. The tin (`TIN`), the service line and the out line (`OUT`) are on the front wall.
  - **The rally** (`onBall`): turns go by (`G.to`); a shot must reach the front wall above the tin and under the out line before
    the floor ('tin', 'out', 'down': the hitter loses it), and the other must return it before its second bounce ('not up'). Volleys
    off the front wall, side and back walls all play. PAR scoring to 11 (5 or 15 from the row), won by two; the rally's winner
    serves from the box of its score's side (`setServe`; `serve` lobs it up and across, a tap or Enter serves yours sooner); a
    rally past `RALLY_CAP` is a let.
  - **The stroke** (`hit`): the racket meets the ball as it comes within `REACH` (Small, Normal, Large from the row) on your turn,
    below `ZREACH`. Where it meets across you sets the angle (`MAXA`), your run carries (`CARRY`), and how you move says the shot
    (`shotOf`): stepping in a drive, still a drop, going back a lob (`SHOTS`: pace, height on the wall, spread). A shot is sent to
    strike the wall at its height (`shoot`).
  - **The computer** (`think`, `LV` by level): on its turn it flies the ball ahead (`flight`) and runs to the first place it can
    reach in time, after the bounce if it can, off by `err`, standing so the ball meets it where it aims (away from you at `aim`'s
    rate), with drops and lobs (`drop`, `lob`); off its turn it goes to the T. Bodies push apart. Against the steady player
    (`STEADY`) over 8 matches to 11, its share of points 0.66, 0.68, 0.59, 0.30, 0.16 at levels 1–5; a match 4–14 minutes.
  - **Hands**: a press on the court is a player's, who runs where the finger is (at most `HAND_V` 1.6 a second); with two players
    each finger takes the player nearest it. One player: the arrows or W A S D; two: W A S D red, the arrows blue.
  - **Drawn**: the floor a picture (Classic maple, Show court, Hardcourt, Neon; `LOOK`, `paint`) with the short line, half-court
    line and service boxes; the front wall a box with its tin and lines, the side and back walls low; heights at half (`VZ`), since a
    wall its full height hid the back of the court on the board behind; players (body, head, racket, a ring under the one to hit);
    the ball raised, its shadow and trail; flashes on the wall, rings where it bounces; dot-digit scores on the floor.
  - **Recordings and par** (`recOf`, `recWork`, `recSoon`, `recView`): the steady player against the board's computer, 17 numbers
    a frame; par the points given away winning (`parOf`); stars as Pong's (localStorage `squash.best`); settings `squash.settings`
    (the row: New, Game, Mode, Points, Players, Hands, Shot, Court, Ball speed, Your reach, Guide, Trail, Flashes, Sound; `ORDER`;
    a ring with the first tile in the middle, so tiles 4–10 are brought round by a drag).
  - **Lets, strokes, the ball's height, racquetball, fives, doubles, drills** (Oct 27: "whats next for squash", then "3,4,6,7"):
    - **Four seats** (`G.pl`, `team(k)` = k % 2: 0 and 2 red, 1 and 3 blue; a seat `off` is not on the court; `seatsFor`). `G.to` is
      the side to play; either of a side may take its ball. Recordings are 17 numbers a frame (all four players, the call).
    - **Lets and strokes** (`blockStep`, `G.blkT`, `rallyEnd`): an opponent's body touching the striker's (`BLOCK_W`) on the ball's
      side of it while the striker runs at the ball; for `BLOCK_T` or more, a rally that side then loses 'not up' is a let (played
      again) when its striker was far from the ball, a stroke (its point) within `STROKE_R` reaches. The computer off its turn steps
      off the striker's way (`clearOf`: its line to where it is heading). The referee's call (`callOut`, `CALLS`) is said and written
      on the floor in a 3 × 5 dot font (`FONT`, `text`).
    - **Rallies end** (found while adding lets: rallies of two good players ran to the 60 s cap): a stroke at full stretch or on the
      run is less sure (`unsure`), late in a rally more so by the player's own `err` (`TIRE_A`), and the computer's legs tire
      (`TIRE_T`). Measured over 5 matches to 11 against the steady player, its share of points: squash 0.72, 0.58, 0.19 at levels
      1, 3, 5; racquetball 0.93, 0.59, 0.03; fives 0.75, 0.68, 0.04; a match 3–7 minutes (racquetball longer).
    - **The ball's height** (the row's Guide, on by default): a ring where the ball will first come down (`landing`, kept while the
      rally is the same, `G.landKey`), for your side's turn, all the way at levels 1–3, until it reaches the front wall at level 4,
      none at 5 (`GUIDE_LV`); a thin post from the ball to its shadow; your ring and a halo on the ball lit while it is in reach.
    - **Racquetball and fives** (`COURTS`, the row's Game, `C` on the match): racquetball no tin or out line, a ceiling (`ceil`
      0.5), a livelier ball, the short line at the middle with service lines and a dashed receiving line painted, side-out scoring
      (`scoring: 'side'`, only the server scores, 'hand out' passes the serve) to 11 won by one; fives a gloved hand (`reach` 0.75, no
      racket drawn), a slower ball, a board at 0.076 (its shots aim above it), side-out to 11. Points from the row: the game's own,
      5, 11 or 15 (`SET.target` 0 is the game's).
    - **Doubles** (the row's Players: One, Two, Doubles with a computer partner, Doubles × 2): the computer leaves a ball to a
      partner who gets there first (`earliest`), covers its own half off its turn.
    - **Drills** (the row's Mode; `newMatch(…, { drill })`, `G.drill`; every board its own by its number, `drillOf`, `DRILL_LV` by
      level; `DRILL_T` 40 s; par the steady player's score, its recording the board's show): Targets (a box on the front wall, `tw` ×
      `th`; every legal shot in it scores and a new one comes, `newTarget`), Rally (the longest run of returns alone; from level 3
      each must strike the other half of the wall, `alt`, 'OTHER SIDE'), Feeds (the machine at the wall's foot, `feed`, every `gap`
      s, away from you at `spread`'s rate, drops at `drop`'s, off a side wall at `boast`'s; a return scores when its first bounce
      comes down in the lit zone, `deep` and from level 4 `tight` to a side wall, `drillLand`, else 'SHORT'). Measured (4 boards a
      level, squash): Targets par about 9, 7, 4; Rally 25, 5, 3; Feeds 4, 7, 2 at levels 1, 3, 5. Stars: par 3, 60% 2.
  - **The swing, the shots, the styles** (Oct 27: "whats next for squash", then "1,2,6. also long press does not work to
    show bottom browser. why do some applications not support long press?"):
    - **Swing hands** (the row's Hands: Auto as before, or Swing; `G.swing`): a person hits only with a swing, asked for by a finger
      lifted off the court or Enter (with two people blue's Enter, red's Q: Space never reaches a game on its own clock, the
      field's pause takes it; `SWING`, consumed in `inputs`). The racket comes through from the middle of the swing to its end
      (`SWING_T` 0.2 s) and reaches `SWING_REACH` (1.25) times as far; the timing `tm` is where the ball is along its way when it is
      met, −1 still in front (early: across) to 1 level or past (late: toward the racket's side, `LATE_K`), past `MISHIT` (0.8) a
      mishit (slower, lower). The ring and the ball's halo light while it is in a swing's reach.
    - **Shots** (`SHOTS`): drive, drop, lob, and now the boast (hard across off the nearer side wall first) and the kill (hard and
      low, `zw` near the tin). A person's comes from a flick as the finger lifts (`flickOf`: its last tenth of a second faster than
      `FLICK_V`: up a kill, down a lob, across a boast), else the row's Shot (`SET.shot`, keys 1–5, 0 back to by movement), else
      the movement. The computer plays them at its level's `boast` and `kill` rates.
    - **Styles** (`STYLES`, `styleOf` by the board's number, the corner an all-rounder, `styled`): every board's computer a retriever,
      an attacker, a lobber, a power player (`pace` 1.15), a boaster or an all-rounder, multiplying its level's dials; named in the
      title and the start. Measured at level 3 over three matches each: the lobber's shots 32% lobs against a power player's 7%, the
      boaster's 22% boasts.
    - **Hands by skill**: every stroke's spread goes with the player's own `err` (`hands`, 0.7 to 1.5 of the base), so a level-5
      computer's kills clear the tin; without it the new risky shots made level 5 play like level 3. Over 5 matches to 11 against
      the steady player, its share of points: squash 0.87, 0.54, 0.15 at levels 1, 3, 5; racquetball 0.89, 0.67, 0.04; fives 0.83,
      0.65, 0.15.
    - **No hold of its own** (Oct 27: "its not that important. remove it."): squash, Pong, air hockey and pinball take every press
      on the board before the field while a game is under way, so the field's hold never comes there; the three dots open the row.
    - The smoke test checks no hit without a swing and a hit within one, early and late either way, a mishit slower, a boast off the
      side wall first, a kill low and fast, the flicks, the six styles and the lobber and boaster playing their own shots, and real
      input: the real Hands and Shot tiles (brought round by a real drag of the row), a real finger lifted swinging, the real Enter
      swinging.
  - The smoke test checks the levels by ring, a drive striking the wall at its height, the tin, down and not up, the angle off each
    side, drive/drop/lob by motion, a let and a stroke, the computer stepping off the striker's way, the landing foretold, the guide
    by level, the ball lit in reach, racquetball's ceiling and side-out scoring, fives' tin and reach, doubles with all four seats
    hitting, a target hit, a length scored and a short called, the rally's other side, a drill over at 40 s, matches ending at
    levels 1, 3 and 5 with the share falling, a match's and a drill's par, every court painted, and real input: a click starting, a
    real drag running the player under the finger, the real arrow, a real click serving, a match won with stars and a best, two
    real fingers each taking a player with the view still, real clicks on the Points, Game and Mode tiles, a drill started by a
    real click with the machine feeding, and a board no one plays moving.
- **Curling** (Oct 28: "2,   3 curling, bowling, marble run", the first of the new games: "stones that curl, sweeping, a house on
  every board"): `CURLING_APP`, id `curling`, after squash. The far end of a sheet a board, `W` (0.42) wide by 1 long (`boardShape`,
  `frameFit` 1.1): the house's rings (`RINGS`, the button at `TEE` 0.2), the far hog line (`HOG` 0.5), the back line, and your
  delivery at `REL` (0.93); stones `SR` (0.0128), red yours, yellow the computer's.
  - **The ice** (`slide`, steps of 1/240 s): friction `A0` slows a stone evenly (by the board's `fric`); it curls by its turn
    (`s`, ±1) at `CURL` × A0 × CV / (v + CV), so most of its curl comes as it slows; stones meet as equal masses (`E_STONE`) and both
    lose their turn. Sweeping (`SWEEP_A` 0.85 of the friction, `SWEEP_C` 0.6 of the curl) carries a draw swept all the way about
    0.13 farther. Out: touching a side line, wholly past the back line, or (a delivered stone that struck nothing) short of the
    far hog line (`hogCheck`). A draw curls about 0.04–0.05 (the house is 0.16 across its radius) and takes about 5 s.
  - **An end** (`SET.stones` each, 2–4; a game `SET.ends`, 2–8, a tie playing on an extra end): the side without the hammer first,
    by turns (`toThrow`); scored to the button (`endScore`: the side nearest scores one a stone nearer than the other's nearest,
    in the house); the side that scores gives up the hammer, a blank end keeps it.
  - **Every board its own ice and level** (`iceOf` by the board's number: curl 0.75–1.25 of `CURL`, swingier by a tenth a level;
    friction 0.92–1.08), a level 1–5 by ring plus the Difficulty, as every game with levels.
  - **The computer** (`plan`, `LV`): draws (the button, beside it, short), a guard early, freezes to your stones, stones behind its
    own and takeouts of yours (`solveDraw`, `solveHit`: the broom and weight found by a few throws of the stone alone), each played
    against the stones as they lie (`throwSim`) and valued (`valueOf`: the end's score if it ended now, the nearest stones' gap, a
    little for guards); its hands (`errX` on the broom, `errW` on the weight, `handsOn`), the best taken `pick` of the time; from
    level 3 it sweeps a stone it sees will stop short (`wantSweep`). Against the steady player (`STEADY`) over 8 games of 4 ends:
    the steady player won 8, 6, 4, 1 and 0 at levels 1–5. About 5 ms to plan a stone.
  - **Playing**: a tap or a drag on the sheet puts the broom (← → nudge it); the row's Curl (C), Weight − and + (↑ ↓), and the weight
    tile stepping through guard, draw, back of the house, hit and peel (its name from where the stone would stop, `weightName`);
    Enter, the row's Throw or a tap on your stone at the delivery throws (`throwMine`). While your stone runs, a press held on the
    sheet (heard before the field: `MATCH_KIT.hands`) or S sweeps; two brooms work at its nose. Your own last shot comes back for
    your next stone (`G.mine`). The shot is dotted before it goes (`previewOf`, unswept, through the stones as they lie): all of it
    with a ring where it stops at level 1, `PREVIEW` of it farther out (a quarter at level 5); the row's Show the shot turns it off.
  - **A board no one plays** shows an end of the steady player against its computer, worked out a throw at a time in the boards'
    share of time (`recOf`, `recWork`, `BOARD_KIT.budget(6, 40)`; frames of every stone at `REC_HZ` 15), played back on its own
    phase (`BOARD_KIT.frameAt`). About 80 ms an end.
  - **Through**: stars (a win by 3 or more ★★★, a win ★★, a draw ★), the most kept a board (`curling.best`, by board, level, ends and
    stones); a tap goes on to the board beside. Settings in `curling.settings`. Drawn: the sheet a picture (`paint`: ice, pebble,
    rings, lines, the hack), stones (`cuStone`, a lathe of granite) with handles in the team's colour turned as the stone turns
    (`cuHandle`), the broom, the dots, the sweepers' brooms (`cuBroom`), a flash where stones meet, the score in dot digits.
  - The smoke test (part 7) checks the levels by ring, a draw solved to the button, the curl both ways, sweeping farther and
    straighter, a takeout, the hog line, an end's score, games ending with the steady player better at level 1 than 5, and real
    input: a click starting, a real click putting the broom, the real Enter throwing, a real press sweeping, the computer answering,
    and a board no one plays moving.
  - **By hand** (Oct 28, "Games play with the row shut" above): a press on your stone (`STONE_GRAB`) dragged up the sheet sets the
    weight for it to come to rest about where the finger is (`weightAt`: the distance it slides, rising fast past the back line to
    a hit's and a peel's); a tap on a stone puts the broom on it with a hit's weight (`HIT_W`); a two-finger twist (`twistTurns`,
    `onTwist`) or the play pad's ⟳ turns the curl (`setCurl`).
- **Bowling** (Oct 28: "2,   3 curling, bowling, marble run", the second: "spin and pins"): `BOWLING_APP`, id `bowling`, after curling.
  *(Taken out Nov 25: bowling is now a game on the pool table, below, "Bowling on the pool table". This lane, its spares, oil, balls, view and pull bar are the record.)*
  Ten-pin, the far end of a lane a board, `W` (0.36) wide by 1 long: the pins on their deck (`SPOTS`, `S` 0.078 apart, the head
  pin at `HEAD` 0.27), the lane (`LANE` 0.27) between gutters (`GUT`) down to the foul line (`FOUL`), the arrows at `ARROWS`.
  - **The ball** (`roll`, steps of 1/240 s): straight on the oil; from the board's own oil line (`lane.oil`) the dry back end hooks
    it by its spin, `lane.hk` × hook, coming on over `RAMP`, turned across its way with its speed kept; no hook once on the deck
    or among the pins (slowed by them it turned on the spot and came back up the lane). Past the lane's edge it is in the gutter
    and touches nothing.
  - **The pins**: the ball meets them as `MB` (4.5) pins' weight; pins meet pins; the side kickbacks send them back (`E_WALL`); a
    pin struck harder than `DOWN_V` × `lane.carry` falls, lies the way it was sent and slides on under `PF`, and as it falls it lays
    its length (`TOPPLE` 0.085) onto any pin standing within 35° of its way (as real pins knock their neighbours: thin circles alone
    left the gaps between pins too wide, and a pocket ball took four); one only touched stands. A perfect pocket ball (the ball
    0.44 of a pin spacing right of the head pin, coming in at 8–11°) strikes.
  - **Frames** (`afterBall`, `scoreOf`): a strike or a second ball ends frames 1–9, the standing pins kept where they stand for
    the second; the tenth has a third ball after a strike or a spare, the pins set again whenever all are down. Scored as the game
    is (300, all 9-and-a-spare 190, all fours 80).
  - **Your shot**: where you stand (the row's Stand ◀ ▶, A D), where you aim (a tap or a drag on the lane, ← → nudge it), the
    speed (Speed − +, ↑ ↓, shown in km/h) and the hook (Hook − +, Q E, named straight to a big hook). Enter, the row's Bowl or a
    tap on the ball at the foul line bowls. Your last shot stays for the next ball. The way is dotted before it goes (`previewOf`,
    through the pins as they stand): all of it at level 1, `PREVIEW` of it farther out.
  - **Every board its own lane** (`laneOf` by the board's number at a level 1–5 by ring plus the Difficulty, `LV`): the oil ending
    sooner and the back end hooking harder farther out (`hk` 1.4–1.7 at level 1 to 2.7–3.2 at 5), so a ball off its line goes
    farther wrong, and the pins carrying less (`carry` 1.25 down to 0.85). The ball's colour is the board's.
  - **Par** is the steady player's game on the lane (`STEADY`: aim off 0.012, speed 6%, hook 20%; `pick`: the pocket with a gentle
    hook, less on a hookier lane, then for the pins left a line at each and at their middle, the most taken), worked out a ball at
    a time in the boards' share of time (`recOf`, `recWork`, `BOARD_KIT.budget(6, 40)`), its game what a board no one plays shows.
    Measured over 6 games a level: 203, 192, 190, 173 and 145 at levels 1–5; about 25 ms a game. Stars: par or better ★★★, within a
    fifth ★★, else ★; the best score kept a board (`bowling.best`); a tap on a finished lane goes on to the board beside.
  - Drawn: the lane a picture (`paint`: 39 boards, maple ends and pine between, the oil's sheen, the arrows and dots, the foul line,
    gutters, kickbacks, the pit); pins turned on a lathe with red stripes at the neck (`bwPin`, `bwPinDown` lying along its way),
    the ball, your aim, the dots, the score in dot digits at the foul line.
  - The smoke test (part 7) checks the levels by ring, the scoring (300, 190, 80, the tenth's bonus balls), a hook across the head
    pin's line, a gutter ball taking nothing, the steady player's perfect pocket balls striking and its games better at level 1
    than at 5, and real input (a click starting, a real click aiming, the real Enter bowling) and a board no one plays moving.
  - **Spares, trick shots' way** (Oct 28: "could the ideas of trick shot be applied to bowling?", then "1,2,5"): the row's last
    tile and the menu's Mode switch between Spares (the default; localStorage `bowling.settings` `mode`) and Ten frames.
    - **Every lane a leave to make** with one ball: missed, the pins go back up and it is another try (`G.spare`, `G.tries`;
      `afterBall`'s first branch). The corner is the famous leaves (`COURSE`, 15: the 10, 7 and 5 pins, a sleeper, two baby
      splits, the 2-4-7, the 3-6-10, the bucket, the 1-3-6-10, the 1-2-4-7, a washout, the 5-7, 5-10 and 4-9 splits; the 7-10,
      4-6 and big four are not makeable by any line the search tries and are left out). Every other board deals its own from its
      number at its level (`leaveGen`, `SP_LV`: two to five pins on the rack's spots, up to `SP_TRIES` 10 deals until the
      window falls in the level's band, the nearest kept).
    - **The search** (`shotSearch`, a generator worked a slice at a time, `leaveWork`, `leaveSoon`; the framed board
      `URGENT_MS` 30 a frame, a played one at once, `leaveNow`): lines at the leave's middle and at each pin, full and thin
      (`THIN`), slow and fast, straight and hooking, from either side, each aimed by `aimFor`; a line that clears is widened in
      aim at the arrows `W_STEP` (0.0005) at a time while it still clears; the widest window is the leave's (`w`), its middle
      the board's shot. 0.1–0.5 s a leave. A board still being worked out shows the leave under trial standing (`J.cur`).
    - **Par from the window** (`parOfWindow`): 0.02 (three lane boards, `BOARD_W` = LANE / 39) or more 1 try, 0.012 2, 0.007 3,
      0.004 4, less 5. Measured: windows about 0.03, 0.017, 0.01, 0.007 and 0.004 at levels 1–5; pars 1, 2.5 and 3.75 at levels
      1, 3 and 5. Stars by tries (`triesStars`: par or fewer 3, two more 2); the fewest kept a leave (`bowling.spares`, by its
      key: `g<idx>@<lv>` or `m<hash>`). The menu's Show me the shot puts the found shot on the ball (one star if made with it).
    - A board no one plays shows its leave made by the found shot (`spareRec`, the game's recording frames).
    - **Your own leave** (`ED`, `ed…`, EDIT_KIT with `gameRow`, as trick shots'): ✎ while a leave is shown, or the menu's Make a
      spare for this board…; tools Pin (a tap lays one where it falls on the deck, `DECK`), On a spot (lays or lifts the
      nearest of the ten spots), Erase, a drag moves a pin; acts Rack, Clear, Check (the search at once: its par, or no shot),
      Play. ✓ keeps it once a shot is found (`bowling.mine`, the latest 300, through `cleanLeave`: 1–10 pins on the deck, none
      overlapping) and plays it (`mineJob`); Share this board's leave and a shared link (`takeLeave`, searched again first).
    - The smoke test (part 7) checks all 15 corner leaves and generated ones at levels 1, 3 and 5 made by their own shot with par
      rising, a miss counting a try with the leave up again, `cleanLeave` refusing nonsense, and real input: a real click
      starting the lane's leave, the real Enter, the shown shot making it, the real ✎, real clicks laying pins, the real ✓
      keeping it in storage, a shared copy on another lane, and a board no one plays moving.
  - **Swiped** (Oct 28, "Games play with the row shut" above): a press on the ball dragged along the foul line moves where you stand
    (`BALL_GRAB`); dragged up the lane past `SWIPE_UP` and let go it bowls, as fast as the swipe's last tenth of a second
    (`SWIPE_V` 0.6–3.6 lane lengths a second to `V_MIN`–`V_MAX`), hooking as much as it bowed from the straight line between its
    ends (`BOW_K`). A tap on the lane still aims; the row and the keys still set it all.
  - **Oil you can read, and that wears; the ball chosen** (Oct 28: "whats next for bowling", then "1,2"):
    - **Patterns** (`PATTERNS`, a level's `pats` in `LV`): a lane is oiled to a named pattern, its length in feet from the foul line
      (`ft`, `ftY`; 60 to the head pin) and its crown: the house shots (levels 1–2, some at 3) lay more oil down the middle, so the
      outside boards' oil ends up to `CROWN_L` sooner and is `CROWN_S` dry, and a ball missed wide hooks back (a miss of 0.015 at the
      arrows lands 0.025 off on the house shot against 0.034 on a flat one); the sport patterns farther out (Bear, Chameleon,
      Scorpion, Shark, Viper, Cheetah, Wolf, Badger, 32 to 47 ft) are nearly flat. `laneOf` draws as before, the pattern last, so a
      board's hook and ball colour are the same. `dryAt(lane, x, y)` is what the hook reads (0 oil, 1 the back end).
    - **Wear** (`wearOn`, `freshLane`): a game of ten frames has its own lane with a grid of wear (`lane.wear`, `WX` × `WY`): each
      ball takes oil off where it runs (`WEAR`, more toward the pattern's end) and carries some past it (`CARRY`, over `CARRY_RUN`).
      Measured: a steady player's game moves its frame-1 strike line 0.032 left (about five boards) and wears the track to 0.16
      dry; that line still strikes at level 1 (the house shot) and leaves 3 or 4 pins at levels 3 and 5. A spare is bowled on the
      pattern as laid. The steady player re-aims each ball on the lane as it is (`aimFor` sees the wear), so par includes it.
    - **Drawn**: the oil a cool blue sheen a board at a time to where it ends there (the house shot's arch shows), fading over
      `RAMP`; a game's wear a duller track and its carry-down a faint sheen, the picture made again after every ball (`cellPhoto`'s
      key has the game's `wearV`; `PIC` keeps 160).
    - **The ball** (`BALLS`, `ballDef`, a shot's `b`; `B.def` in `roll`): `react` on the dry, `oilResp` of it on the oil, `shape` how
      late (dry to that power). Reactive solid (the ball as it was), reactive pearl (skids, turns hard late), urethane (an early
      gentle arc), plastic (`PLASTIC`, all but straight: the spare ball). Turn by mid-lane / at the pins for a hook of 0.6: solid
      0.007 / 0.027, pearl 0.0002 / 0.011, urethane 0.020 / 0.046, plastic 0.001 / 0.004. Chosen by the play pad's button, the row's
      Ball tile (index 10), the menu or B (`chooseBall`), kept in `bowling.settings` (`ball`). The steady player throws the solid at
      the pocket and the plastic at its spares (`pick`). Each ball has its own colour (`colOf`).
    - **No weights**: tried as the ball knocked aside less by the pins, and as the pins sent away faster, and left out: over 120
      pocket shots a little off line an 11 lb ball struck more than a 15 or 16 lb one in this deck's pin action, either way.
    - Measured over 4 games a level: the steady player 202, 197 and 133 at levels 1, 3 and 5.
    - The smoke test (part 7, "bowling oil and balls") checks house shots at level 1 and none at 5, the house shot's forgiveness,
      the four balls' turns, a game's wear moving the line and a spare's lane unworn, the picture's key changing after a ball, and
      the real pad button and the real B changing the ball.
- **Marble run** (Oct 28: "2,   3 curling, bowling, marble run", the third: "build a track in the bottom row, the steady player tests
  it"): `MARBLE_APP`, id `marblerun`, after bowling. A square board, an n × n grid of squares: a start chute at the far edge, high
  up (`startPiece`, blue), a cup lower down (red), rocks, some pieces laid for you (darker wood), and a stock in the bottom row.
  - **The pieces** (`EDGES`, `heightAt`; edges 0 N toward the far end, 1 E, 2 S, 3 W): a straight, a curve, a ramp (a straight that
    drops a level) and a spiral (a curve that drops a level, its high end either end: rot 0–7), each at a height `z` (its lower end)
    on a post. Drawn as troughs of wood along the middle line (`trackGeo`: a straight N to S, or a quarter circle from N round to E,
    a level `LH` (0.22 squares) high; each face twice with corners of its own, sharing them shaded the wood black), turned by yaw
    r·π/2 (the field turns an item by π − yaw, so local N to board N at yaw 0).
  - **Building** (`tapCell`): the piece in hand (the row, or 1–4), a tap on an empty square lays it turned and raised to join what
    lies beside it (`fitsAt`: every way it can lie, scored by the ends it meets at their heights, `endsInto`, the chute and the cup
    among them); a tap again on one of yours turns it to the next way, those that fit first; the row's Turn (R), Raise and Lower
    (↑ ↓) move the ringed one; Erase (X) takes back; Clear takes all yours back. The tap that picks a board out lays nothing.
  - **The run** (`runSim`, the row's Run or Enter; steps of 1/240 s): along each piece's middle line (`pointAt`), `G` × the slope
    down every drop, rolling (`MU`, `CURVE_MU` on a curve); into the next square's piece if it has an end there at the same height,
    else it falls (`why`: off the end of the track, into a rock, a piece that does not turn that way, dropped onto one lower, into
    the side of one higher); off a curve faster than the board's `vc`; back down a slope it cannot climb, stopped on the flat
    (`V0` 2 to start; a level dropped pays for about four squares). Into the cup at height 0, through.
  - **Every board its own puzzle** (`makePuzzle(idx, lv)`, `LV` by level, ring plus the Difficulty): a walk from the chute (each
    step the square with fewest ways out, so it does not shut itself in, a little toward the near end), its pieces found by the
    walk's turns, `H` drops spread along it, run in `runSim` until the marble reaches the cup (else other drops, else another walk);
    then rocks off it, some pieces laid for you (`given`), the rest in the stock with `spare`s. Levels 1–5: grids 5 to 8, 2 to 5
    levels down, rocks 0.12–0.28, laid for you a half to none, spares 2 to none, curves throwing at 3.6 down to 2.8. Par (the pieces
    beyond those laid for you): about 3, 8 and 15 at levels 1, 3 and 5; under 2 ms to make. Boards only looked at are made in the
    boards' share of time (`BOARD_KIT.budget(8, 30)`, `PUZ` keeps 1,500).
  - **Through**: in par ★★★, two more ★★, else ★; the fewest pieces kept a board (`marblerun.best`); a tap goes on to the board
    beside. The menu's Show the way lays the made way (no stars for it). A board no one plays shows the made way with the marble
    running down it on the board's own phase (`runOf`, `BOARD_KIT.loopT`).
  - The smoke test (part 7) checks the levels by ring, puzzles made at levels 1, 3 and 5 each running to the cup with par growing,
    a piece taken out and the marble falling, a piece beside the chute laid turned and raised to join it, and real input (a real
    click laying a straight under the chute, another turning it, the made way run to the cup) and a board no one plays running.
  - **Taps alone** (Oct 28, "Games play with the row shut" above): until a piece is picked in the row (`g.chosen`, by the row or
    1–4, X), a tap on an empty square lays the stock's piece that fits best (`bestFits`: every way of every piece left, scored as
    `fitsAt` scores them, more in stock first on a tie); a tap again on one of yours steps through the other ways and pieces that
    join, then takes it back (`tapAuto`); a tap on the chute or the cup runs the marble.
- **Tanks** (Oct 20: "what tank games could we build", then "1" of five: the artillery duel, as Scorched Earth plays it):
  `TANKS_APP`, id `tanks`, after Nonograms. Two tanks on rolling ground, yours on the left, the computer's on the right,
  firing in turns.
  - **The board lies as Missile Command's does**: y down the board is down, the ground filling it from `H[i]` (a height a
    column, `W` = 384) to the near edge. Since Oct 21 the board is half again as wide as it is tall (`ASP` 1.5, the app's
    `boardShape`), and the game runs in its own x (0 to `ASP`) and y, as mini golf's does; `itemsOf` divides u, scale and lift
    by `ASP` at the end, and the picture is `ASP` times as wide as it is tall. A shot is an angle and a power (`launch`, at most
    `VMAX` 1.45 heights a second), pulled down by `G` and pushed along by the wind, in 1/120 s steps (`flyStep`); it ends on a
    tank still in it, the ground, or off the sides.
  - **A burst** (`blastAt`, `BR` 0.06): the ground in its circle is dug out and the earth above falls in (a column stays one
    height); a tank inside is hurt up to `DMG` (55) at its middle, and by `FALL` × how far it drops as the ground goes. 100
    health each.
  - **Every board its own ground** (`terrainOf`, by `boardIdx` and a level 1–5, the ring level plus the Difficulty, Easy 0,
    Normal 1, Hard 2, as Lights Out): `LV` sets how rough (`amp`), how often a hill stands between the tanks and how high
    (`hillP`, `hill`; none at level 1), the wind (drawn again every turn, none at level 1, up to 0.25), how far apart the
    tanks stand (`EDGE`), and the computer's hands: the spread of its angle (`ea`, 9° down to 2.5°) and power (`ep`), tighter
    by `learn` a shot as a player zeroing in, to `FLOOR` (0.3) of where it began.
  - **The computer** (`aimFor`, `foeShot`): 14 angles × 14 powers flown in the game's own physics (at 1/60 s), then the 7 × 7
    about the best, the one landing nearest your tank and not on itself; then its hands' spread. With no spread its first
    shot hit on 20 of 20 boards. About 1 ms a shot.
  - **Controls** (Oct 21: "the aiming mechanism is hard, can it be improved?"): a tap on the board aims toward it (power by the
    distance, full at `AIM_FULL` 0.42) and fires nothing; a press anywhere and a drag aims as the finger goes, and letting go
    leaves it there (`claimsPan` on your turn, `keepsPress`, since on a slow frame the field's hold timer took the press back
    before the finger's moves were read; the tap after a drag eaten). A tap on your own tank (`onTank`), the row's Fire or Enter
    or Space fires. Until then a tap aimed and fired at once, and a drag had to start on the tank and fired as it let go.
    Arrows turn and push (W and S push too), A and D drive, 1–6 choose a shell.
  - **The shot shown before it is fired** (`previewOf`, `PREVIEW`): the shell's own path flown ahead in the game's physics, wind
    and all, and dotted from the muzzle: the whole flight to where it lands at level 1, 60%, 45%, 35% and 25% of it at levels
    2–5. Kept on the game (`g._pv`) until the aim, the tank, the wind or the ground changes. Your last shot's path stays faint.
  - **The row** (`tilesOf`): Fire (the shell in hand under it), Aim ◀ ▶ (a degree, `nudge`), Power − + (two in a hundred,
    snapped to them), the weapons, then Drive ◀ ▶; `AIM_TILES` (5) come before the weapons.
  - **Through**: stars by the health left on a win (`starsOf`: 70 three, 35 two), the most left kept a board (localStorage
    `tanks.best`); a tap on a finished board goes on to the next (golf's `nextBoard`), a hold or Start this board again
    deals it afresh.
  - **A board no one plays** shows its own duel (`duelOf`: two computer players at its level from the left until one is out,
    30 shots at most, each flight sampled `REC_HZ` 30 a second; `shownOf(Dl, at)` on the page's clock, each board at its own
    phase), made a few at a time (`duelSoon`, 8 ms in 30); 3–21 shots, 3–22 ms a duel. A duel keeps what each shot set off
    (`fx`: muzzle, trail, burst, with their times and seeds) and when each tank was hit (`hitT`).
  - **The look** (Oct 20: "how can we make this with perfect graphics", then "yes" to painting the scene, real tank models
    and effects; until then the ground was 64 boxes, a staircase on every hillside, and a tank three boxes):
    - **A picture a board** (the photo tier: `cellPhoto` → a key, `photoCanvas(key)` → `paint`): the board's own sky
      (`PALETTES` by its seed: day, dusk, night with stars and a full moon, desert), sun and glow, two ranges of far hills
      in haze, the ground's line through all 256 columns, the earth deepening, strata where the ground was laid (`H0`, so a
      burst digs through them), stones, grass along the top, bare scorched earth where a burst dug, a scorch round each
      crater. The photo tier lays a canvas's top left at the board's far right (u = 1, v = 1), so `paint` draws it turned a
      half turn. 1 ms a picture.
    - A key is one state of one board's ground (`photoState`: the live game's `ver`, or a duel's shots so far), painted
      again only when that changes; `SPECS` keeps what to paint for a key, since the field asks by key alone. 512 px a side
      for a board large on the screen, 256 under (`photoKey`: from `HI_PX` 320 for the board being played, `HI_DUEL` 480 for
      a duel's, a tenth either way so a board on the line does not flip; each new picture is a texture sent to the graphics
      card). A board under `PHOTO_PX` (20) is its tiles (`gridOf`, the palette's colours), as is any frame whose picture is
      not built yet, so a board is never a hole.
    - **The tanks in relief** (`tankGeos`): the tank's side lies on the board, as the game does, standing up off it by its
      thickness. `tkTracks` (track, road wheels, hubs), `tkHull` (hull with a sloped front, domed turret, cupola, aerial,
      skirt; the side's colour on lighter and darker parts) and `tkGun` (barrel, muzzle brake, a boss over the pivot, lying
      on the turret's face), all vertex-coloured, the turret's middle where the game aims from. A tank sits along the slope
      under it (`slopeAt`, at most `TILT_MAX` 0.5 rad), flashes white when hit, and once out is charred, burning and smoking
      (`wreckFx`). The computer's tank is the same one mirrored along its length (`tkTracksL`, `tkHullL`, each triangle wound
      back), so it faces you.
    - **Never a yaw of exactly 0** (Oct 20: "sometimes the tanks are up side down."): the field turns an item by π − yaw
      only `if (it.yaw)`, so a yaw of 0 left it unturned, half a turn from every turned item. The ground under each tank is
      flattened at the start, so a tank there stood on its turret, tracks up, until a burst tilted the ground. `yawOf` gives
      1e-6 for 0, for the hull, the tracks and the gun.
    - **Effects** (`fxItems`), worked out from how long ago each happened and its seed, so a duel shows them with nothing
      kept: the muzzle's flash and smoke along the gun; the shell glowing, a smoke trail behind it, each puff growing and
      thinning; the burst's fireball in six lobes going white, yellow, orange, red and dark, a ring of shock, sixteen clods
      and ten sparks falling under the shell's gravity (a clod that reaches the ground is gone), and smoke rising and
      drifting on the wind. Clouds cross the top of the sky with the wind (`cloudsOf`, `cloud`: how far it has carried them).
    - Measured in the sandbox's software renderer at 1280×800: zoomed out 11 frames a second against 6.5 for the boxes;
      framed, the first loop of the boards' duels is slower while their pictures are made, then 11.
  - **More to it** (Oct 21: "Growing the artillery duel", the four ideas offered: weapons, more tanks, two players on one
    device, driving):
    - **Weapons** (`WEAPONS`, `simShot`): a shell (always), a big shell (a burst 1.8 times as wide, 80), a cluster (opens at the
      top of its arc into five bomblets spread across its way, each a small burst; one landing before its top bursts as a
      bigger bomblet), a dirt bomb (lays a mound of earth the shape of its upper half, `dirtAt`), a roller (lands, rolls down
      the slope at `ROLL_V` until the ground ahead rises, it meets a tank, or 3.5 s, then bursts) and a digger (goes on into the
      ground the way it was going at `DIG_V` for 0.55 s, the earth falling in behind it, `cut`, a trench since a heightfield
      holds no caves, then a small burst; a tank it went under is hurt by the fall). Two of each a tank (`S.ammo`), chosen with
      1–6 or in the bottom row (`tilesOf`: a tile a weapon with what is left on its top line, the one in hand lit, then Drive ◀
      and Drive ▶ with the fuel; `statsStay` keeps the row up, since a tap on the field shuts a row of numbers).
    - **Two to four tanks** (the menu's Tanks, `SET.n`, localStorage `tanks.count`), every one for itself, spread across the
      board with a hill in a gap now and then; each computer goes for the nearest tank or the weakest, as its board drew its
      mind (`T.minds`, `targetOf`). The tanks on the right half are the mirrored kinds, facing left.
    - **Two players on one device** (the menu's Players, `tanks.players`; `seatsOf`): Player 1 the leftmost tank, Player 2 the
      rightmost, the computer's between, in seat colours (`ME`, `P2C`, `CPU_COL`); on a person's turn (`myTurn`) the controls
      are theirs and the board says whose turn it is; a marker bobs over the tank whose turn it is. Stars and a best only with
      one player.
    - **Driving** (`driveBy`, `drive`): A and D held, or a tap on a Drive tile (`DRIVE_STEP`), at `DRIVE_V`, `FUEL` (100)
      carrying a tank `FUEL_RANGE` (0.2) of the board, no steeper than `CLIMB` up, never off the board or into another tank (a
      wreck too). A computer whose best shot is blocked (a miss over 0.1) tries 0.1 either way and drives if it does better.
    - **One way of playing turns** (TURNS): a game (`gameNew`) is the state S, the seats, the turns so far and the effects they
      set off on its own clock (`G.fx`). A turn (`makeTurn`) is a drive, the gun turning (a computer's; yours is where you put
      it) and the shot, worked out whole when it starts; `viewAt(G, t)` reads any moment of it (the tank driving, the gun
      turning, the shells along their tracks, the ground as it was until the first burst, the health falling as each comes).
      A board no one plays is a game of the computer's tanks made a turn at a time as it is wanted (`duelNew`, `duelStep`,
      `duelSoon`: within 8 s of its clock, 8 ms in 30), its clock waiting at the last turn made, then round and round; the game
      you play (`fresh`) is the same with your seats in it, on `g.t`.
    - The computer's choice of weapon: a big shell once it has the range on a tank still strong, a cluster to open, a roller
      onto a tank below it, else the shell.
  - **Sounds** (Oct 20: "add sound effects to tanks."; `SFX`, made from noise and tones with the browser's audio, each set
    left or right by where it happens, `pan`): the gun's crack, thump and click (`cannon`); the shell's whistle, quiet as it
    climbs and falling louder as it comes down, panned from the gun to where it will land for as long as the flight (the game
    flies the shot ahead to know, in `fire`; stopped when it lands); the burst's roar and drop, crackle and earth falling back
    (`blast`); a hit's ring of struck metal (`clang`); a tank put out cooking off (`cookoff`); the computer's turret turning
    (`whirr`); a tick every 3° or 4% as you aim (`aimTick`); and since Oct 21 a dirt bomb's thump (`thud`), a cluster opening
    (`pop`), a digger grinding (`scrape`), a tank's tracks (`rumble`), and a burst as big as its weapon's. Each plays as its
    moment on the game's clock comes (`stepGame` reads `g.fx`). Only the board being played sounds; the menu's Sound turns it off.
  - The smoke test checks the levels by ring, the same ground on a board each time, hills only past level 1, the steady
    computer's hits, a burst's dig and harm, ten duels ending, a real tap aiming toward it (since Oct 21 with the shot's way
    dotted, the whole flight at level 1 landing where the shot does and a quarter of it at level 5) and a tap on the tank
    firing, the computer answering, a real drag anywhere aiming and the real Enter firing, the row's aim and power nudged, a steady shot winning with stars and a best, a board no one plays moving, the picture the
    right way round (earth at the near edge, sky at the far), a new picture after a burst, 512 and 256 px by size, a burst's
    fireball, ring, clods and smoke, the clouds going with the wind, each tank turned to the slope under it, no part of a tank
    asking for a yaw of 0, the computer's tank its mirrored kinds, and the gun, the whistle, the burst and the whirr asked for
    in a live exchange; since Oct 21 also what each weapon does, duels of two, three and four tanks ending, a real key (D)
    driving on fuel, the row's big shell chosen and spent, and three tanks with two players: after Player 1 and the computer,
    Player 2's turn with the controls theirs.
- **Tank maze, taken out** (Nov 1: "remove tank maze."): `TANKMAZE_APP` (Oct 21 to Nov 1, id `tankmaze`: tanks in a maze, one chased by the
  computer's hunters, first a battle with shells, from Oct 29 a chase with no guns, then you could shoot them) is gone, with its smoke
  checks and its `tankmaze.*` localStorage keys left behind unread. Its last form: you ran from hunters (2, 2, 3, 3, 4 tanks by level), a
  shell of yours sent a hit hunter back to its start, they never fired, touching you ended it and the best was the longest you lasted.
- **Platformer, taken out** (Oct 30–31: "remove platformer application."): `PLATFORM_APP` (a side-on level a board, seams agreeing by
  the left board's number, levels made until a steady bot crossed them clean, the player handed on to the board beside with the
  view following) lived one day, PR 152, and is gone with its smoke check.
- **Golf tanks, taken out** (Oct 29: "this ame does not work very well. it seems very complicated, but not very easy to play.",
  then "remove  golf tanks."): `GOLFTANK_APP` (Oct 22–29, the tank maze's battle on mini golf's holes, then roaming them as
  Asteroids) is gone, with what mini golf kept only for it: its kit (`_kit`, `solidsAt`, `bareOf` and the bare copies
  `H.bare`), `drawHole` (`cellItems`' `opt`), and the field items' `tilt`. Its notes below are kept as the record.
- **Trick shots** (Oct 22: "could you add the trick shot demo from wander. repos to the games application?"): `TRICK_APP`, id
  `trickshots`, after the tank maze. wander's `play-trick.html` (its main at 335fa6c), a pool table where you set an angle and a power
  and see the whole shot ahead of time, every ball it reaches, to rest.
  - **The engine is wander's, moved whole** (two spaces left): the table played from inside (`image`, `respond`, `pairs`: each ball
    reads the other's direction and v = r/d and they touch at h + v = 1, found exactly), cushions as the ball's mirror image,
    pockets that take a ball filling its view, spin and the cloth (`cloth`, `own`), the balls' grip (`gripOf`: throw, spin passed
    on), jump and massé (`inAir`, `strikeOf`), `simulate`, `sightOf` (the preview seen only `see` contacts deep), `LAYOUTS`, the
    fifteen `CHALLENGES` with their reference shots (`sol`) and `spinChecks`. Only `firstStop` (the balls passed in), `respot` (the
    table passed in) and `strikeOf`'s defaults (chalk and the cue's rise passed in) changed, since games keeps a table a board.
    Change it in wander first.
  - **The board** is the table and a unit of frame round it, 22 × 12 (`boardShape` 1 by 1/`ASP`); `Ub`, `Vb`, `Sb` put table
    units on the board (sizes in widths), `toTable` back. The cloth, frame, sights and pockets are one picture for every board
    (`paint`, the photo tier, 1024 or 256 px by size; tiles under `PHOTO_PX`); the six cushions are boxes, the balls spheres (a
    striped one a white ball with a band, `tsBand`), the cue a tapered cylinder on the shot's line, its tip a small blue ball.
    The preview is dots along each ball's way (`DOT_GAP`, at most `DOT_MAX`), a white dot at each contact, a ring where each
    stops, a gold ring on each pocket a ball drops in, a dashed ghost ball (`tsGhost`), a grey ring where the way passes out of
    sight; Paths (all, cue, off: then only the aim to the first ball and its ghost) in the menu and the row (`trickshots.paths`).
  - **The boards:** the corner block is the challenges in wander's order (`boardIdx` 0 the ½-ball cut … 14 the break; `cellOfIdx`
    turns a number back into its board). Every other board has its own trick shot (below). Free play (the menu's Free play on this
    board, `FREEPLAY`; `setupOf(idx, free)`, `FREE`) is the rack, the row of four, the jump, the massé, or fifteen balls scattered
    by the board's number. A board no one plays (`recSoon`, `shownOf`) shows its own shot:
    the cue laid on its line with the shot seen ahead (`AIM_T`), played, held (`HOLD_T`), round again, each board at its own
    phase; a challenge its reference shot, a free table its layout's (`DEMO`) or the best of five seeded shots at a ball. One is
    worked out at most every 30 ms (about 11 ms for a scattered table), `REC_CAP` 300 kept, at `REC_HZ` 30.
  - **The hand moves the stick** (Nov 21: "to move the pool stick, the player should move the stick, not the other side of the ball."): a drag lays the
    cue from the white toward the finger and the shot goes the other way (`onPan`: the aim is the finger's place mirrored through the white); until
    then a drag aimed the shot at the finger. A tap on a point still aims at it. The smoke test's real drag ends above the white and wants the shot straight down, +90°.
  - **The cue on the played board only, past the table, and the view behind it** (Nov 21: "1) only show pool stick for the default board.    2) rotate the
    view to behind the ball aligned with the pool stick when moving the pool stick.   3) i should be able to move a pool stick without restriction.  don't
    stop moving the pool stick when the movement is on another board."): a board no one plays shows its shot and no cue (`cueItems` lays the cue and tip
    only when `V.live`; `tsCueIdle` and `tsTipIdle` are unused). The cue's drag goes on when the finger leaves the board: the field's `onPan` now has a
    fourth argument, the finger's screen place, and `FIELD_WORLD.uvFree(x, y)` reads it on the ground in the board's own terms, past 0 and 1. When the
    hand lets the cue go the view turns to look along the shot, the cue toward you (`FIELD_WORLD.turnTo(deg)`, the board kept in the middle at its
    zoom); on letting go, not while dragging, since the finger is read through the view. The keys, the row's nudges and a tap's aim do not turn it.
  - **A lower tilt, and the turn in place** (Nov 21: "1) minimum tilt should be 20 degrees in pool.    2) dont center the board after moving the pools
    stick, just rotate the view."): trick shots says `pitchFloor: 20` (the field's own floor is 35; it still opens at the tilt the view has). `turnTo`
    no longer frames the board again: it turns the view about the place on the ground it is looking at, which stays where it is on the screen, at the
    zoom and tilt it has. Probed with a real pan and a real cue drag: the looked-at place the same before and after the turn.
  - **Up and down, a 40° floor, half the height, the cue from anywhere** (Nov 22: "Minimum tilt 40degrees.  Default board position is up down.  Should
    be able move the cue stick off the anywhere, doesn't restrict to the default board.   Reduce maximum zoom height by half."): `pitchFloor: 40` (20
    for a day). `frameYaw: 90`: a new app field, the heading a board is framed at by default (`fwdYaw`, `_offFwd` in the field: the arrival's fit, a
    double tap, a board brought in by a click, the menu's fit and `framedAsDefault` read it; 0 for every other app), so the table's long way runs up
    the screen; the 0 key keeps the heading it has, as in every app. `zoomMaxH` is half the field's ceiling (zoom 500 of 1000). `claimsPan` now gets the
    press's screen place as a third argument and trick shots takes a press off its board too, so a drag begun anywhere moves the cue (two fingers, the
    wheel, the rails and the keys still move the view; a tap on another board still selects it). Probed: opens at 90° with the table upright, a drag
    begun on another board turned the cue, a click selected a board, the wheel stopped at zoom 500, the tilt at 40°.
  - **The spin inset on a tap of the white, the velocity bar on a hold and a pull** (Nov 22: "If tap the cue ball, show the touch spin icon over the cue
    ball.  Long press and pull show the velocity bar."): both stood at the right of the screen whenever a table was played. The inset (`#tsCtl`, `#tsTip`)
    is hidden until the white is tapped and then lies over the white (`CTL.spin`, placed each frame by `ballScreen`); the white tapped again, a tap
    elsewhere, a drag or a shot puts it away. The bar (`#tsPull`, now an element of its own) shows when a press is held still `HOLD_MS` (450) and stands
    by the finger; the pull's length from the press (`PULL_PX` 200 the whole of it) is the power, and letting go shoots (`pullStart`, `pullMove`,
    `pullEnd`, from `claimsPan`'s timer and `onPan`); let go unpulled, nothing is shot. **A tap on the white no longer shoots**: the bar, the row's
    Shoot, Space and Enter do. The controls show at any board size (`CTL_PX` no longer gates them: the upright table measured under it). Probed with real
    input; part 5's check is rewritten for it (the click on the white, the inset over it, the held press, the pull, the shot) and was not run.
  - **Playing** (`fresh`, `shoot`, `finish`, `undo`: the page's): drag on the table to aim (`claimsPan`, `keepsPress`), tap a point
    to aim at it, tap the white, Shoot or Space/Enter to shoot; a tap while it plays jumps to its end; in free play a drag that
    starts on a ball moves it. The row (`tilesOf`, `onTile`): Shoot, Aim ◀ ▶ (0.1°), Power − +, Spin (`SPINS`: centre, follow,
    draw, stun, left, right and the four corners in turn), Cue ↓ ↑ (5°), See (free play), Paths, Tip (chalked or bare), then Undo,
    or Next ▸ on a challenge. The keys are the page's (◀ ▶ aim, shift a degree; ▲ ▼ power; [ ] and − = the tip; , . the cue's
    rise; z undo). A challenge's try is a shot: missed, the balls go back and the board says why; solved, the fewest tries kept
    (localStorage `trickshots.best`). The menu: Sound, Paths, Show me the trick (the reference shot on the cue), Next challenge,
    Start this board again, About. A shot finishes as its board is drawn, so one left mid-shot ends when it is seen again.
  - **Sounds** are the page's knocks (`SOUND`, `knock`, `soundsTo`: the cue, ball on ball, the cushion, the pocket, each as loud
    as its impact), on the arcade kit's audio and its Sound switch (`trickshots.sound`).
  - **Every board its own trick shot** (Oct 22: "1,2,5" of what came next, the first "every board its own trick shot, harder
    farther out"): past the corner's sixteen (fifteen until Dec 30), `makePuzzle(idx, lv)` makes a board's puzzle from its number at a level 1–5 (the ring
    level plus the Difficulty, Easy 0, Normal 1, Hard 2, as the tilt maze's; `levelAt`, `DL`), seeded, so always the same.
    - Kinds (each level's `kinds` in `GEN_LV`, weighted): a cut, a bank, a kick off a cushion past a ball in the way, a combination, stun,
      draw and follow into a ring, a jump over a ball, a cannon (levels 2–3: laid on the white's way it was hard to miss) and,
      from level 4, a pot with the white off two cushions into a ring. Each is laid out so a shot should exist (`potSetup`, the
      ghost ball, `mirror` of a pocket or ball across a cushion), then searched for near that aim (`searchShot`: powers, tips, the
      cue's rise); a ring is put where the reference shot's white stops, the cannon's 2 where its white passes, so both are
      reachable. Every goal is built from the puzzle's plain numbers (`goalFor`).
    - Farther out (`GEN_LV`): the preview sees 3, 2, 1, 1 and 0 contacts (level 5 the ghost ball alone), 0–1 up to 3–5 more balls
      about, cuts to 66°, shots longer (`reach`), rings 1.2 down to 0.6. Par is from the window of aim that still solves it
      (`windowOf`, `parOfWindow`: 1.2° or more one try, under 0.2° four); of `GEN_TRIES` (6) seeds the first whose window is in
      its level's `band` is kept, else the nearest. Measured on 40 boards a level: every one solved by its own shot; median window
      4.35°, 2.68°, 1.42°, 0.72° and 0.64°; par 1.0, 1.05, 1.55, 2.2 and 3.3; 12 to 220 ms to make (1.1 s at most).
    - **Harder far boards** (Oct 23: "3", of what came next: "the outer rings could hide the preview entirely, so you rely on the
      ghost ball alone, or add a 'call your pocket' rule"): level 4 now sees 0 contacts too (the ghost ball and the white's way to it
      alone, as level 5), and from level 3 the pocket is called (`GEN_LV`'s `call`; a cannon has no pot and calls none): the pocket
      the reference shot's ball drops in (`pocket`, kept in `PLAIN`), ringed red twice on the table, the text ending "in the pocket
      ringed red"; `goalFor` asks the kind's goal, then the pocket ("the 1 went in another pocket, not the one called"). A called
      puzzle's id ends in `c`, so bests from before do not carry over. Measured in Node on 20 boards a level: every one solved by
      its own shot; median window 1.39°, 0.99° and 0.69° at levels 3, 4 and 5, par 1.4, 2.7 and 3.15; 0.3–0.55 s to make.
    - **Run-outs** (Oct 23: "1", of what came next: "multi-shot puzzles: clear a small table in two or three shots, with each
      leave planned for the next, like a real run-out"): a kind of its own (`run`, from level 2, weighted 2–3 in `GEN_LV`; `genRun`):
      two object balls (three from level 4) and the white, to be cleared in as many shots, each potting a ball with the white kept
      up (`goalFor`'s `run`: "nothing went in"). `runFrom` looks for the run as a player reading the table would: each ball into
      each pocket through its ghost ball (clear lines, cuts to 70°, nearest first), stun then follow then draw, softest first,
      and for each pot whether the table it leaves runs out; a pot that leaves no next shot is a trap (`traps`, one more on par;
      rare, 0–0.1 a run measured), `RUN_BUDGET` 5,000 shots at most. The puzzle keeps the run's shots (`sols`, `sol` the first,
      `shotsN`, in `PLAIN`); par is each shot's window's par summed less one a shot after the first (at most 5), `window` the
      narrowest.
      - Played (`finish`): a shot that pots carries the table on (`g.stage`); a miss puts every ball back and the run starts again
        (`g.rot0`), a try being a whole run; cleared, it is solved in that many tries. The title says which shot of the run it is.
        Show me the trick sets the run's next shot on the cue while the table is still the reference run's, else says so.
      - A board no one plays shows the whole run (`runSim`: the shots flown one after another and joined, `RUN_GAP` 0.9 s between).
      - Measured in Node on 40 boards a level: runs 9, 13, 16 and 20 of them at levels 2–5, every one cleared by its own shots
        after the worker's round trip; pars 1–2 at level 2, 1–4 at 3, 2–5 at 4 and 5; 60–120 ms to make.
      - The messages that said "hold it to play this one again" say the menu's Start this board again, since a hold now toggles
        the row.
    - **Made in a worker** (`workers`, `WK_N` 2): the engine and generator's own text from this script (`workerSrc`: from
      TRICK_APP's start to the field's part) with a message handler, so the same puzzle comes back as plain numbers (`plainOf`,
      `puzzleOf`). The framed or played board first, then those asked for most lately; a job not asked for in 2 s is dropped
      (`JOBS`, `jobOrder`), `PUZ` keeps 800. Without a worker the generator (a `function*`, a `yield` after each shot) runs here a
      slice at a time: the urgent job up to `URGENT_MS` a frame (`pump`), the rest in idle time (`idlePump`). A board waiting shows
      its bare table. In the sandbox the in-page idle time made 3 puzzles in 9 s; the workers kept up with 59 boards in view.
    - On the frame: a generated board's level as dots in mini golf's flag colours (each on a pale rim), and three star slots, gold
      for what the best earned (`starsOf`: par or under three, two more two, else one; `BEST` by the puzzle's id, `g<idx>@<lv>`).
      Solved, the board says its stars, and a tap on it goes on to the next board (`nextBoardOf`: idx + 1, the corner's sixteen,
      then out ring by ring); a hold plays it again. The menu's Next trick shot does the same.
  - **The spin inset and the pull strip** (the same request's second, wander's own controls; `CTL`, `ctlSync`): beside the played
    table while it waits (the board `CTL_PX` 300 px across or more, hidden `CTL_GONE` (1.2 s) after it was last drawn and off the app,
    `onLeave`), page elements of their own, so a press on them never pans the view. The white seen from behind the cue (`#tsTip`):
    a press or drag puts the tip there, the dashed ring the chalk's grip, the gold tick where it rolls at once, the spin and the
    cue's rise written under it. The strip (`#tsPull`): pulled down as far as the shot is hard (all of it 60) and let go, it shoots;
    let go near the top, the power goes back. The row's Spin tile still steps the presets.
  - **The balls roll, numbered, with trails** (the same request's fifth): each ball is a kind of its own (`tsB0`…`tsB15`) wearing a
    picture (`ballTex`: its colour, a striped one's band, its number on a white circle front and back, the white's six red dots),
    turned as it has rolled (`roll`: d/R about ŷ × its way, the engine's own rolling; a game's `g.rot`, a board no one plays has
    every frame's, `rotsOf`). The field's items take a whole turn, `rot` [x, y, z, w] in the board's own frame, the item's own axes
    read in the board's terms as yaw's are (`_emitInto`: the board runs +u to −x and +v to −z, a half turn H about up, so the world's
    turn is H·q = (z, w, −x, −y); it stands in for yaw and tilt; until Oct 23 it was H·q·H⁻¹, which turned the cue round to lie
    along the shot). A moving ball leaves a short trail (`trailItems`: where it was 40 … 200 ms ago, smaller each).
  - **The cue on top, full length** (Oct 23: "the cue stick should always be on top and should extend on to the the adjacent
    boards if needed"): the played board's cue is `CUE_LEN` (21) table units, a real cue's 25 ball widths (wander's 3.2 was a
    stub), tapered (`cueGeo`: ferrule, maple, wrapped butt, vertex-coloured), turned whole along the shot with its butt raised by
    the cue's rise (`rot`), so it lies over the frame and on across the next board, and a massé's stands up from the white. It
    and its tip (`tsTip`) are drawn on top of everything: the field's kinds take `geometry.userData.onTop` (no depth test, the
    transparent pass, `renderOrder` 1000 + onTop, so the tip lies over the cue). A board no one plays shows a `CUE_IDLE` (6) cue
    drawn as any piece is (`tsCueIdle`, `tsTipIdle`), or the neighbours' cues lay across the table being played.
  - **Your own trick shot** (Oct 23: "2", of what came next: "make your own trick shot and share it"): the row becomes an editor
    (`ED`, `ed…`, as the tilt maze's and Sokoban's). Since the row is also the played table's and the field opens it by itself, its
    opening is not the editor's switch: the quick button ✎ (while a table is played) or the menu's Make a trick shot for this
    board… opens it on the framed table, its balls where they are (and its goal, if it was one of yours).
    - Tools: White (a tap moves it), Ball (a tap lays the next number), To pot, Hit first, Don't touch (a tap on a ball marks it,
      again unmarks it), Ring (a tap lays the white's ring, a tap in it takes it away), Erase; a drag moves any ball, kept off the
      others and the pockets. Acts: Bank (the ball to pot off a cushion), Kick (the white off a cushion first), Ring size, See (how
      deep the preview sees), Clear, Check, Play. Quick buttons Erase, Check, Cancel, Done.
    - A setup is plain numbers (`draftOf`, `cleanMine`): `{kind: 'mine', balls: [[n, x, z]], target, first, avoid, bank, kick,
      zone, see}`. `mineGoal` asks, in order, the white kept up, the first ball met, the cushion before it, the balls not
      touched, the pot (off a cushion for a bank), the ring, so a miss says the first thing that went wrong; `mineText` says it
      as one sentence.
    - Check and Done look for a shot (`solveMine`, in a worker of its own, `solveSoon`, else here in slices): the plain shots near
      every aim the table offers (each pocket's ghost ball, through the first ball for a combination, mirrored across each cushion
      for a bank or a kick, a fan of cuts when nothing is to be potted), the widest window of those kept, since par is about the
      easiest way; then with spin, a sweep of the whole round, and a jump if a ball is to be kept off. Every shot tried counts:
      past `MINE_BUDGET` (6,000, about 6 s) none is found, and the setup is refused. Par is from the window (`parOfWindow`).
    - Done keeps it on the board (`MINE`, localStorage `trickshots.mine`, the latest 300; `mineAt`, which `setupOf` asks first;
      its id hashes the setup, so a changed one starts a new best), framed with a violet dot (`MINE_COL`), and plays it. Escape
      or ✕ leaves the board as it was. Menu: Share this board's trick shot (`shareShot`, `SHARE`; the draft while making it) and
      Forget this board's trick shot. A shared one (`takeShot`) is checked by its own shot, or looked for again.
    - Measured: the white at one end and the 1 mid-table, Check took 0.5 s (par 3, a window of 0.34°); a ball ringed by six not to
      be touched was refused after the whole budget.
  - The smoke test checks wander's textbook results (the thresholds wander's own test holds), every reference shot solving its
    challenge on its board, a missed try putting the balls back, a real drag aiming, a real click on the white playing the ½-ball
    cut to a solve, a real Space potting on free play, the row's Spin and power, and a board no one plays going through its shot,
    drawn as balls, six cushions, the cue, dots and a ghost; since Oct 22 ("1,2,5") also generated puzzles at levels 1 and 5 solved
    by their own shots and made the same twice, par rising and the window narrowing, less seen ahead, the stars by tries, the
    balls drawn turned, three gold stars on the solved board's frame, a real click on the inset striking high and left, a real
    pull on the strip shooting, and a real click on the solved table going on to the next board; since Oct 23 the played cue full
    length, drawn on top, its butt behind the white; and the editor (the real ✎ opening it, real clicks laying a ball and
    marking it, Check finding a shot, Done keeping it in storage and its shot solving it, a shared copy on another board, a ringed
    ball refused); and the called pocket (a level-3 puzzle's own shot sinking it there, the same shot with another pocket called a
    miss that says so, none called at level 1, level 4 seeing 0, the two red rings drawn); and a run-out (a board's run found, a real miss starting it again, its own two shots played by real
    clicks clearing it on the next try, a board no one plays showing the whole run with every ball down).
- **9-ball** (Nov 22: "What other games related to pool could we create?   The should share the pool engine.", then "Proceed with your recommendation":
  9-ball against the computer first, three-cushion billiards next): `NINEBALL_APP`, id `nineball`, made inside `TRICK_APP` as `nineApp` (the comment
  NINE-BALL, ON THE SAME ENGINE has the design). It is trick shots' own app object copied (`Object.defineProperties` of its descriptors) with its name,
  menu, titles and icon, so the table, the balls, the cue and its drag, the view turned behind it, the spin inset, the velocity bar, the picture, the
  sounds, the row and the keys are the same code; the engine above "IN THE FIELD" is untouched, so the worker's text is as it was.
  - **What asks `NINE()`** (is nine-ball the app that is up): `GAMES` (a facade over two maps, `GAMES_T` and `GAMES_N`, so each app's boards keep their
    own games), the recordings' keys ('n9:' + board), `setupOf` (the rack), `demoShot` (a board no one plays shows its break), `viewOf` (no puzzle is
    waited for), `liveGame` (which app is live).
  - **The rack** (`rack9(idx)`): nine in a diamond, the 1 at its head, the 9 in its middle, the other seven by the board's number (seeded). The level is
    trick shots' (`levelAt`: the ring level plus the Difficulty, one setting for both apps): the preview sees 3, 3, 2, 2, 1 contacts (`NINE_SEE`).
  - **The rules** (`nineFinish`, called by `finish` for a game with `g.nine`): the white must meet the lowest ball first and stay on the table. A pot keeps
    the turn; a miss passes it; a foul passes it with the white in hand (you drag it, anywhere on the cloth: `claimsPan` lets only the white be taken,
    and only then); the 9 down on a legal shot wins the rack; down on a foul it goes back on its spot (`FOOT9`). You break. No push-out, no
    three-foul rule, no rail-after-contact rule.
  - **The computer** (`nineTick` from `viewOf` on the played board, `ninePlan`): 0.7 s after its turn comes it plans: with the white in hand it puts it
    behind the lowest ball on the line to a pocket; then the ghost-ball aim at the lowest ball for the four nearest pockets at powers 16 and 28, each
    flown ahead with `simulate`, the first that pots it kept (the 9 down is better), else the legal hit; then an error on the aim, normal, `NINE_ERR`
    2.2°, 1.4°, 0.8°, 0.4°, 0.15° by level. It shows the aim 1.4 s and shoots. On its turn your taps, drags, keys and row tiles do nothing to the cue.
  - **Won**: three stars with no foul of yours, two with one or two, else one; the most kept under 'n9:' + board + '@' + level in trick shots' `BEST`. A
    tap on a finished rack racks it again.
  - Probed: a rack opened, the real Space broke and potted, turns passed, fouls were counted and a rack ran down to the 9 over 31 shots (the
    computer's planner playing both sides); the page evaluate of part 5's new check ("nine-ball") returned what it wants. Part 5 itself was not run.
  - Not measured: how often the computer wins at each level against a person, and the planner's time on a slow phone (up to nine `simulate` calls a turn).
- **The pool games behind the white** (Nov 22: "The board for pool games should be auto rotated so the player is behind the cue ball.    The default tilt
  should be 40 degrees.  The zoom height should be very low so the player is close to the bal[l]."): trick shots and 9-ball stand the view behind the white,
  looking along the shot as it is aimed, tilted 40° (`BEHIND_PITCH`), as low as the eye goes (`BEHIND_H` 0.2 of a table's length asks for less than the
  field's lowest, so it is the lowest), the place looked at 2.2 table units ahead of the white (`BEHIND_AHEAD`), so the white sits in the lower middle
  of the screen. `behindCue(g)` does it through a new `FIELD_WORLD.viewTo({x, z, yaw, pitch, zoom})` when the game opens (`fitView`), when a board is
  brought in (`onFramed`) and after every shot, yours or the computer's. A cue's drag still turns the view where it stands (`turnTo`). In 9-ball the
  cue is laid toward the ball that is on when your shot comes. `noDoubleTap` is 'always' in both (the view is never the board's default, so the
  field's double tap would have reframed the whole table at any two quick taps); the whole table is the wheel, a pinch or the menu's fit away. The
  smoke test turns it off for trick shots' real clicks (`_debug.behind(false)`) and checks it by itself after the nine-ball check; that part was not run.
  Probed in both games: 40°, the white at the same place low on the screen on opening and after a break and the computer's shots.
- **Not so close, and the computer's shots too** (Nov 22: "Pool shots should not so close by default.  Rotate the computer shots behind the cue ball as
  well."): `BEHIND_H` 0.42 of a table's length (0.2 for a day, which was the field's lowest) and `BEHIND_AHEAD` 3.2, so from behind the white the rack and
  the far pockets are in view. In 9-ball `nineTick` calls `behindCue` when the computer has planned its shot, so its aim is watched from behind the white
  as yours is. Probed: opened at zoom 18 (it was 0), and with the turn handed to the computer the view turned toward its aim.
  A reset too (Dec 12: "when resetting the pool game, move the player behind the ball, the same as you do after each turn"): every reset of a pool
  board (the ↻ tile, a tap on a rack that is over, a hold, the editor's keep) goes through `restart`, which now calls `behindCue` on the new game, so
  the view stands behind the white as after a shot; not over the whole table (`WHOLE`), nor in pool hockey's view from above. Probed: pool golf and
  trick shots load with no error. Not checked: the view's turn on a reset, by eye or by a test (the tests turn `BEHIND_ON` off).
- **The whole table from the play pad, and a computer that plays position** (Nov 22: "What's your take on this pool game", then "Proceed with 2 and 3"):
  - **The whole table** (`WHOLE`, `wholeTable`, `playActs`/`onPlayAct` in both pool games): one button on the play pad goes to the whole table from above
    (the board framed at its default, tilted `WHOLE_PITCH` 68°, the table's long way up the screen from whichever end is nearer the way the view faced)
    and back behind the white. While the whole table is up, shots do not pull the view back behind the white. It is behind the white again whenever a
    game opens.
  - **Position play** (`ninePlanGen`, `leaveQ`; the comment THE COMPUTER PLAYS POSITION): levels 1–2 take the first pot found at two powers; level 3 looks
    at every pot among the four nearest pockets at four powers and keeps the one that leaves the best shot at the next ball; levels 4–5 try follow and
    draw as well, and with no pot play the legal hit that leaves you least. The plan is a generator worked 10 ms a frame. Hands' error `NINE_ERR` is now
    3.2°, 1.8°, 0.8°, 0.4°, 0.15° (the two easiest were 2.2° and 1.4°: measured, they did not differ).
  - **Measured** (`nineAuto`, a rack played out with no table drawn; the steady player is the planner at level 3, the break alternating): the computer won
    12 of 60 racks at level 1 and 18 of 60 at level 2 (after the wider errors), and 21, 26 and 32 of 40 at levels 3, 4 and 5 (before them, levels 1 and 2
    were 15 and 11 of 40). A rack is 17 to 24 shots with about two fouls a side; a shot takes 5 to 60 ms to plan in the sandbox. Against a person it is
    not measured: the steady player is the planner itself.
  - Probed with real clicks on the pad's button (tilt 40° → 68° and back, the zoom back where it was) and the computer's turn on the page's frames. Part
    5's new check ("the pad's button … the levels' search") was not run.
- **Nine-ball's boards no one plays show whole racks** (Nov 22: "Can the auto play boards play complete games, not just the break"): `nineRecGen(idx)`
  plays the board's rack out, the computer at the board's level against itself (the break, each side's planned shot, `nineFinish` judging each, to the
  9 going down or 60 shots), the shots joined as a run-out's are (`RUN_GAP` between, the pause showing the table as it stands for the next shot: the
  white back up, placed when in hand, the 9 respotted). `nineRecSoon` makes them a little a frame (a generator a board, 8 ms a frame for all of them)
  and the board shows its rack at rest until its recording is ready; kept at 20 frames a second, the latest 30 boards (`RECS_N`; trick shots' `RECS`
  is its own). Measured on three boards: 24, 27 and 15 shots, loops of 95, 113 and 65 s, 120 to 290 ms of work each, every one ending with the 9 down.
  The hands' error is random, so a board's rack differs each visit. Part 5 has a check for it, not run.


**A hold on the white shows the spin inset** (Nov 22: "Move tap the cue ball to  long press to show target readout.  Increase hit zone for long
ress."). A tap on the white showed the spin inset; it does nothing now. A press held `HOLD_MS` (450 ms) within `SPIN_HIT_PX` (72 px on the screen) of
the white shows it (`pullStart`, `spinHold`): the mark is wide for a finger, the ball being a few pixels across from above. The lift that ends the hold
aims and shoots nothing, and the hand moving while it holds moves no cue. Held anywhere else, a press is still the velocity bar's. Trick shots and
9-ball alike. The smoke test (part 5, trick shots): a real click on the white shows nothing, a real press held 40 px from it shows the inset over the
white with the aim unmoved and no shot. Found running it: on the software renderer a frame can outlast the hold before a drag's first move arrives,
so the cue-drag check became a velocity pull and shot; `_debug.holdMs` puts the hold off for that drag (a test's switch, the game's 450 ms unchanged).

**The same finger sets the spin** (Nov 22: "You should be able to adjust the dial after looking press and pan move.  Currently, I have to release and
tap  the diall again to adjust."). The hold on the white showed the spin inset and the finger then had to lift and come down on it. Now, still down,
the finger's move from where it held moves the tip's mark by as much on the inset, from where the tip was (so nothing jumps under a finger that held
beside the ball); the inset can still be tapped or dragged afterwards. Read by a capturing `pointermove` on the window for the length of the hold
(`pullStart`), since the inset stops the events that pass over it. The smoke test (part 5, trick shots): the real press that showed the inset, moved up
and right without lifting, strikes the white high and right.

**Three-cushion billiards** (Nov 22: "What is next pool game", then "Proceed", to the recommendation of three-cushion billiards). `CAROM_APP`, id
`threecushion`, made inside `TRICK_APP` as `carApp`, as nine-ball's `nineApp` is (THREE-CUSHION BILLIARDS, ON THE SAME ENGINE). Three balls (the
white, the yellow 1 and the red 3) where the board's own number puts them (`rackC`), on a table with no pockets. A point is the white meeting both
balls having touched three cushions or more before it reaches the second (`carScore`, from the shot's own `contacts` and `cushions`; touches within
0.02 s count once); a point keeps the turn, a miss passes it, the first to `CAR_TO` (3) has the game; three stars with the computer on none, two on
one, one on two. It is a match game as nine-ball is and rides its ways: the game carries `g.nine` with `car: true` and `pts`, `NINE()` is true for
both apps and `CAR()` asks which (`GAMES_C`, `carFinish`, `carPlanGen`, `carTitle`, `nineRecGen(idx, true)` for a board no one plays, its recordings
in `RECS_N` under `'c' + idx`).
- **No pockets.** The engine above the IN THE FIELD line reads `POCKETS` and its text is the worker's, so it is not touched: a carom shot is flown
  with the list emptied for the length of the call (`simC`; `simM` is what the preview and the shot ask, whichever game is up). The picture, the
  tiles and the cushions are drawn without them (`paint(S, true)` under the photo keys `carom:h` and `carom:l`, `GRID_C`, `CUSHIONS_C`).
- **One white.** In the real game each side has its own cue ball and the other's is an object ball. Here both sides play the white, so the engine's
  one cue ball, its preview and the cue serve as they are. Said to the owner when it was built; two cue balls would mean the engine's `cue` flag,
  `sightOf`'s ball 0 and the drawn colours each learning which ball is the shooter's.
- **The computer** flies the shot at every heading round the white (`CAR_ANG`: 48, 72, 96, 120, 144 by level) at the level's powers and side spins
  (`CAR_TRY`), plays the middle of the widest run of headings that score, looked at again eight times as finely from level 3, then its hand's error
  (`CAR_ERR`: 2.4°, 1.6°, 1.0°, 0.7°, 0.45°). With nothing that scores it plays softly at the nearer ball. A shot of three balls takes about 0.8 ms
  to fly, so level 5's 750 are well under a second, 10 ms a frame (`nineTick`).
- **Measured** (`carAuto`, the planner against itself on eight boards a level): it scores on 5%, 6%, 15%, 43% and 52% of its shots at levels 1 to 5.
  Powers of 22 and under were tried first and seldom reached a third cushion (level 1: 2%).
- **What you see ahead** (`CAR_SEE`): the white's way up to the second ball at levels 1 to 4, to the first ball only at level 5.
- The smoke test (part 5): three balls the same on a board each time and well apart; games apart from nine-ball's; a white sent hard into a corner
  stays up, where the same shot on the pool table goes down, and the engine's six pockets are there after; the rule on shots made up (three cushions
  then the second ball scores, two do not, cushions first then both balls scores, one ball alone does not); a point keeps the turn, a miss passes
  it, the third point wins with three stars; the computer plans a shot; the real Space shoots.

**A tap puts the dials away and moves no cue; the whole-table button at the foot** (Nov 22: "Tapping the screen clears the dials of they are open.
Tapping the screen should not move the cue stick.   Move the full board button to the bottom of the screen and remove the text label.   Hide the
button when the bottom browser is visible."). In the three pool games a tap on a point used to aim the shot at it; now a tap only shuts the spin
inset if it is up (`onCellTap`), and the cue is moved by dragging it, the keys and the row. A tap during a shot still jumps to its end, and a tap on
a solved table or a finished rack still sets it up again. The play pad of an app with `playPadLow` (the pool games) sits at the foot of the screen
at the left, clear of the dots in the middle and the chips on the right, its button without a label (the name is its tooltip), and is not shown
while the bottom row is open (`#playPad.low`, `body:not(.bb-collapsed)`); other games' pads are where they were. The smoke test (part 5): a real
click on the cloth puts the inset away with the aim and the shot count unmoved; nine-ball's pad is low, at the foot, without a label, gone with the
row open and back with it shut.
The inset is also put away by any tap anywhere on the screen, read on the window (`ctlEnsure`'s `tapFrom`): in the smoke test's own sequence the
field did not hand the table that tap, and the inset stayed up; `_debug.ateIn` and the check's `tapDbg` are what that was read with.

**8-ball** (Nov 22: "Which pool game is next?", then "Proceed", to the recommendation of 8-ball). `EIGHTBALL_APP`, id `eightball`, made inside
`TRICK_APP` as `eightApp`, as nine-ball's is (EIGHT-BALL, ON THE SAME ENGINE): the game carries `g.nine` with `eight: true` and `grp` (a side's 's'
for the solids 1–7, 't' for the stripes 9–15, null while the table is open); `NINE()` is true for it and `EIGHT()` asks which (`GAMES_E`,
`eightFinish`, `eightPlanGen`, `eightTitle`, `nineRecGen(idx, false, true)` for a board no one plays, its recordings in `RECS_N` under `'e' + idx`).
- **The rack** (`rack8`): fifteen in five rows, the 8 in the middle of the third, a solid and a stripe at the back corners, the rest by the board's
  own number.
- **The rules** (`eightFinish`): the ball met first must be on (`eightOn`: the table open, any but the 8; then one of your group; your group down,
  the 8); met wrong, nothing met or the white down is a foul, the other side in hand. The first ball potted on a fair shot gives its group (on the
  break too). A ball of your group down on a fair shot keeps the turn. The 8 down wins if it was on and the shot fair, loses otherwise, and on the
  break goes back on its spot. Not in it: calling the pocket, and the break's own fouls.
- **The computer** (`eightPlanGen`): the pots that look best over every ball that is on (`eightCands`), 2, 3, 4, 5, 6 of them by level
  (`EIGHT_N`), at nine-ball's powers, tips and hand (`NINE_ERR`); from level 3 the pot that leaves the best shot at another of its own; a shot that
  would put the 8 down out of turn is the last it would choose. In hand it puts the white behind a ball that is on, on its line to a pocket.
- **Measured** (`eightAuto`, 40 racks a level against the level-3 planner, the break alternating): levels 1 to 5 won 15%, 35%, 60%, 70% and 80%.
  Three to nine racks in forty ended with the 8 down out of turn or on a foul (the hand's error; a fair hit played with nothing to pot).
- The smoke test (part 5): the rack; games apart from nine-ball's; on shots made up, a solid down on an open table gives you the solids and keeps
  the turn, nothing down passes it, the computer meeting a solid first is a foul with you in hand, the 8 down with solids still up loses, the solids
  down and then the 8 wins with three stars, the 8 on the break is back on the table; the computer plans a shot; a rack played out with no table
  drawn has a winner and groups; the real Space breaks.

**Straight pool** (Nov 22: "Which pool game is next?", then "Proceed", to the recommendation of straight pool, 14.1 continuous). `STRAIGHT_APP`, id
`straightpool`, made inside `TRICK_APP` as `strApp`, as nine-ball's is (STRAIGHT POOL, ON THE SAME ENGINE): the game carries `g.nine` with
`str: true`, `pts` and `racks`; `NINE()` is true for it and `STR()` asks which (`GAMES_S`, `strFinish`, `strRerack`, `strPlanGen`, `strTitle`,
`nineRecGen(idx, false, false, true)`, its recordings in `RECS_N` under `'s' + idx`).
- **Called by playing it.** The real game has the ball and the pocket named before each shot. Here the ball the white meets first is the ball
  called and it must go down, in any pocket: then every ball down on the shot is a point and the turn is kept. If it stays up the turn passes and
  what else went down is back on the foot spot. Said to the owner before it was built; naming ball and pocket would be a tap before every shot.
- **Fouls**: no ball met, or the white down: a point off (a score can go below nothing), the other side in hand. Not in it: the opening break's
  own rules, three fouls in a row, the balls driven to a rail.
- **The rack comes back** (`strRerack`): one ball left, the fourteen down are set again in the triangle with its head empty (`STR_SLOTS`), in an
  order from the board's number and the count of racks; the last ball and the white stay where they lie, either moved to the head spot if it lies
  where the rack goes. None left: all fifteen. First to `STR_TO` (20) has the game; stars by how far behind the computer was (under a third of
  the way three, under two thirds two).
- **The computer** (`strPlanGen`): eight-ball's search over every ball on the table, the pot that leaves the best shot at any other ball from
  level 3, and from level 4 the fair hit that leaves you the least when there is nothing to pot. `placeInHand` is now one function for it and
  eight-ball's.
- **Measured** (`strAuto`, 24 games a level against the level-3 planner, the break alternating): levels 1 to 5 won 0%, 8%, 50%, 92% and 100%; a
  game took 84, 89, 81, 63 and 45 shots and about three racks. A long game tells the levels apart more sharply than a rack of 8-ball does. A board
  no one plays shows the first 60 shots of its game (`NINE_REC_SHOTS`), which is seldom the whole of it.
- The smoke test (part 5): the rack; games apart from nine-ball's; on shots made up, the ball met first down with another scores two and keeps the
  turn, the ball met first up passes the turn with the other back on the table, nothing met takes a point and gives the white in hand; one ball
  left, the fourteen are back with the head of the triangle empty and the last ball where it lay; the twentieth point wins with three stars; the
  computer plans a shot; a game played out with no table drawn ends at 20 with the rack set again at least once; the real Space breaks.

**The pool games, one table** (Nov 22: "Is there a lot of code reuse between the pool games?", then "Tidy the pool games into one table"). Asked how
much the five share: the engine, the table's drawing, the controls, the view, the bottom row, the computer's turn and the boards no one plays are
written once; a game adds its rack, its rules (a shot judged), its planner, its title, menu and icon, about 150 lines. What was not shared: the
four match games were told apart by a flag a game (`car`, `eight`, `str`) and a chain of "which game is up?" in a dozen places, the planners of
eight-ball and straight pool were one loop written twice, and the four apps' menus and hooks were near copies.
- **`MATCH`** (THE POOL GAMES, ONE TABLE) is an entry a game: `key`, `pre` and `best` (its keys' prefixes), `games`, `rack`, `cue`, `fresh`, `see`,
  `finish`, `planGen`, `title`, `sim`, `brk`, `recShots`, `app`. `M()` is the entry of the app that is up (null: trick shots); a game carries its
  entry's key (`g.nine.kind`, a set-up's `kind`), and `kindOf(g)` is its entry. `setupOf`, `fresh`, `finish`, `titleOf`, `nineTick`, `nineRecGen`,
  `nineRecSoon`, `simM` and the bare rack of a board being made ask the entry. `NINE()` is `!!M()` and `CAR()` is `M() === MATCH.carom` (its table
  drawn without pockets); `EIGHT()` and `STR()` are gone, and so are the flags.
- **`matchAuto(key, idx, lvA, lvB, max)`** plays a game out with no table drawn for any entry; `nineAuto`, `eightAuto` and `strAuto` are what they
  return of it, and `ninePlan`, `eightPlan`, `strPlan`, `carPlan` are `matchPlan` of their entries.
- **`potPlanGen(g, lv, on, scoreOf, stopAt)`** is the one search for a pot; `eightPlanGen` and `strPlanGen` are their games' marks for a shot
  (`scoreOf`) handed to it. Nine-ball's planner (the lowest ball, its four nearest pockets) and three-cushion's (every heading) stay their own.
- **`matchApp(m, o)`** makes an entry's app from this one's hooks: the name, the hint, the tooltips, the icon (`TABLE_ICON`, `dot`), hooks of its
  own (three-cushion's pictures), what its tests reach. Every pool game's Difficulty item now clears trick shots' recordings too (nine-ball's did).
- **A new game** is an entry in `MATCH`, its rack, rules, planner and title, a `matchApp` call, a line in `FIELD_APPS` and its id.
- **Nothing a player sees was meant to change.** Checked: with `Math.random` seeded alike, games played out by the planners on three boards a game
  come out the same before and after for all four (`eightAuto`, `strAuto`, `nineAuto`, `carAuto` against the page as it was on `main`); and the
  whole of the smoke test's part 5, where the five games' checks sit.

**One-pocket** (Nov 22: "Which pool game is next?", then "Proceed", to the recommendation of one-pocket). `ONEPOCKET_APP`, id `onepocket`: the
first game added since the table, and it is what the table said a game would be: an entry of `MATCH` ('one'), its state (`oneNew`), its rules
(`oneFinish`), its marks for a shot (`onePlanGen`), its title (`oneTitle`), a `matchApp` call, and a line in `itemsOf` for the rings. It racks as
straight pool does (`rackS`).
- **The rules**: each side owns a corner pocket at the foot (`ONE_POCK`: yours pocket 2, the computer's 5), ringed on the table, yours gold and
  the computer's red. On a fair shot every ball down in the shooter's pocket is a point and keeps the turn; a ball down in the other side's pocket
  is that side's point, whoever sent it; a ball down anywhere else is back on the foot spot. A foul (no ball met, the white down) takes a point,
  puts back what went down in the shooter's own pocket and one of the shooter's potted balls with it (`N.down`), and gives the other side the
  white in hand. First to `ONE_TO` (8). Not in it: the break from behind the line, a ball driven to a rail, three fouls.
- **A foul gives a ball back** was not in the first build: a foul took a point and the balls stayed down, so a table could run out of balls with
  neither side able to reach 8, and every shot after was a foul for want of a ball to meet. Measured then: 135 fouls a game at level 1 and 10 of
  24 games unfinished at 400 shots. A table with no ball up and no winner (fouls before any pot can still bring it about) goes to the side ahead.
- **The computer** (`onePlanGen`): `potPlanGen` with its own pocket alone (`eightCands(balls, on, only)` and `placeInHand` take the pocket's
  number); a shot is marked up for each ball in its pocket and, from level 3, for the pot it leaves there (`leave`), and down by 1.5 for each
  ball sent to yours; with nothing to pot, from level 4, the fair hit that leaves you the least at your pocket.
- The smoke test (part 5): the two pockets at the foot, ringed in two colours; on shots made up, two balls in your pocket are two points and the
  turn kept, a ball in a pocket no one owns is back on the table and the turn passes, a ball the computer sends to your pocket is yours, a foul
  takes a point and puts the ball and one of yours back with the computer in hand, the eighth point wins with three stars; the computer plans a
  shot; the search at one pocket finds no more pots than the search at all six; a game played out has a winner; the real Space breaks.
One-pocket measured after the fix (`oneAuto`, 24 games a level against the level-3 planner, the break alternating): levels 1 to 5 won 8%, 21%,
38%, 88% and 96%; a game took 67, 60, 56, 44 and 39 shots with 3.3, 2.2, 1.9, 1.1 and 0.6 fouls, and every game ended.

**The shot seen as far as the aim reaches** (Nov 22: "What does the read write paper say about the pool game", "Can we apply these ideas to any game
currently implemented", then "Proceed", to the first of what was offered: a preview that fades where the aim runs out). wander's *Reads and Writes*
uses this engine as its clean case (played from inside each ball, contact at h + v = 1; the engine audited; a collision sorted into what is read,
written and the whole table's) and has, from POL runs 8–9, that a contact multiplies an error in the aim by s/(2r·cos φ), s the run before it: on
an open table 1.5 to 2 binary digits a contact, none inside a rack. The preview's reach was a count of contacts (`sightOf(s, see)`, 3, 2 or 1 by
level), which stood for that. Now, in the match games and free play, it follows the shot (`aimSight(s, see)`, THE SHOT IS SEEN AS FAR AS THE AIM
REACHES):
- the white leaves with an aim good to `SEE_EPS[see]`: 0.1° where three contacts were seen, 0.3° for two, 1° for one (0.03° for four);
- a ball's place is in doubt by its direction's error times its run since its last contact; past a ball's radius its way is out of sight from
  there, and so is every ball it then meets;
- at a contact both balls leave with the doubt they came in with and, added, the doubt in where they met over 2r·cos φ (the paper's factor; the
  doubt carried in is kept so that a cluster, with no run, gains and spends nothing; the paper has a rack gaining digits, not followed here);
- the dots thin toward where the sight ends (`fade`, to 0.4 of their size).
A challenge keeps the count it was made and solved with (`sightFor(s, ch, see)`): its par and its "past sight" were set by it; `see` 0 is the white
to the first ball, as it was. Trick shots' free-play title reads the same sight. Worked out once a shot (`SIGHTS`, a WeakMap).
- **Measured** (a probe, the white at 30): three balls in a line six apart, the contacts in sight 1, 2, 3 at 1°, 0.3°, 0.1° (the count gave 0, 1, 3
  as it marked a contact by the depth its balls ended at); three balls touching, all three at any aim; nine-ball's break at 0.1°, 17 of 20 contacts
  and most balls' ways whole; a white run 18 units into a cut, the third contact past sight where the count showed none of four.
- Not done of what was offered: a computer whose own aim spends digits the same way (it still flies every shot exactly and then adds its hand's
  error), and mini golf's aim line.
- The smoke test (part 5): the three in a line (1, 2, 3 contacts), the three touching, the doubt growing along a run, the 1's way cut sooner at 1°
  than at 0.1°, a challenge's sight the count's, `see` 0 unchanged, and the dots drawn of more than three sizes.

**The computer trusts what its hand can bring off** (Nov 22: "Fix the computer[] losing precision.", the second of what *Reads and Writes* offered).
The planners flew every candidate exactly, chose by what the exact shot did, and only then added the hand's error, so a pot off a long run or a
combination counted as much as a straight one. Now a pot counts in full only if it is in sight at the hand's own error (`surePot(sm, lv)`: the
shot's sight worked out with `NINE_ERR` of the level as the aim, `aimSightAt(s, eps)`, the reckoning the player's preview is cut by, which
`aimSight(s, see)` now calls with `SEE_EPS`); a pot past that is a hope (`hopeOf`: marked between 1 and 1.9, above a plain hit's 0.6 and under
every pot it can be sure of). In nine-ball's planner and in `potPlanGen` (eight-ball, straight pool, one-pocket); three-cushion's already played
the middle of the widest run of headings that score.
- **Measured** (against the level-3 planner, the break alternating): nine-ball, 40 racks a level, levels 1 to 5 won 38%, 33%, 43%, 65%, 85%
  (before: 20%, 30%, 53%, 65%, 80% of 60); eight-ball, 30 racks, 20%, 40%, 60%, 70%, 80% (before 15%, 35%, 60%, 70%, 80%). The low levels
  come out closer to level 3 in nine-ball, levels 1 and 2 within a sample's noise of each other: a shaky hand that picks the pots it can make
  loses less by its shakiness.
- A probe: a pot of 3 units is sure at levels 1, 3 and 5; a pot after a run of 10 into a ball 10 from the pocket is sure only at level 5.
- The smoke test (part 5, with the aim's sight): those two pots, and a pot the hand cannot be sure of marked under 2 and over a plain hit.

**Pool golf** (Nov 22: "Then create a new mini golf game using the pools engine.  Use the best ideas from the various games to make a mini golf game
using the best ideas from the pool engine"). `POOLGOLF_APP`, id `poolgolf`: an entry of `MATCH` ('golf') for one player, a hole a board, the white
putted into it with the pool games' cue. Mini golf itself (`GOLF_APP`, its course, slopes and movers) is untouched and stays on its own physics.
- **From the pool engine**: the ball (the cloth's grip, slide and roll, side spin off a cushion, follow and draw), the cushions for a bank, ball on
  ball (loose balls on the green: one knocked aside, or into the hole), the cue's drag, the spin dial and the velocity bar, the view from behind
  the ball and the whole-table button, the shot seen ahead as far as the aim reaches, the sounds, a board no one plays playing itself.
- **From mini golf**: a green made from the board's number at its level (`golfLay`: the tee at the head, the hole toward the foot, posts, walls
  out from a long cushion with a gap of 2.8 to 3.6, sand, loose balls: by level 1 to 5 the walls 0, 0, 1, 1, 2, the posts 1, 2, 2, 3, 3, the
  sand 0, 1, 1, 2, 2, the loose balls 0, 0, 1, 2, 3); strokes counted, par, stars against par (par or under three, one over two); and the hole
  takes a ball only below `GOLF_V` (7): a ball too fast rolls over it.
- **How the engine is used**: its text is not touched. `golfSim` is the engine's own loop (`own` and `pairs` a tick, as `simulate` runs them,
  the pockets emptied) with the green's things between the two a tick: a ball off a post (a circle) or a wall (a box) at the cushions'
  restitution, slowed in sand (`GOLF_SAND`), dropped in the hole (a `sunk` with pocket −2). The layout rides on the white (`cue.H`), which every
  copy of the balls carries. A ball that leaves the green is put back where it was.
- **The table**: `MATCH` entries may say `bare` (three-cushion, golf): no pockets in the picture, the tiles or the cushions (it was `CAR()` and
  three-cushion's own hooks). An entry may say `onRec`, told when a board's recording is made: golf's sets the board's par.
- **Par** is one over the steady player's strokes on the board's recording (`golfPlanGen`, `golfPar`, `GPAR`): it tries the straight putt at
  seven powers, then every heading (72) at each, and plays the middle of the widest run that holes, or else to the place nearest the hole with
  the hole in view; no hand's error, so a board's par is the same each visit. Tried on twelve boards of levels 2 to 4 it holed every one in one
  or two strokes, which is why par is one over; a played board asks for its recording until its par is known (`golfTitle`, "par …" meanwhile).
- New pieces: `tsPost` (a cylinder), `tsSand` and `tsHole` (discs); the flag is two `tsBox`es.
- Not in it: slopes, moving obstacles, water, a course of holes in a row with a card (each board is a hole of its own); the preview's reckoning
  of the aim does not count a post or a wall as a contact.
- The smoke test (part 5): a board's green the same each time and its parts by level; on a green of our own a gentle putt drops and a hard one
  rolls over, a post turns the ball back, a wall stops it, sand shortens the roll, the engine's six pockets there after; a stroke counted and the
  ball left where it stopped; holed in two against a par of two, three stars, and in four, one; the steady player holes out and the recording
  sets par one over its strokes; the real Space putts.

**Pool hockey, the engine in real time** (Nov 22: "You said real time games don't benefit from the pool engine?  Why, shv is real-time.", then
"Proceed"). What had been said was wrong: the engine is a stepper (its `own` and `pairs` a tick, each pair of balls reading the other's h and v that
tick and touching where they sum to one); only the pool games' use of it, a whole shot flown ahead and played back, is not real time. Pool golf
had already run the two functions in a loop of its own. `POOLHOCKEY_APP`, id `poolhockey`, an entry of `MATCH` ('hockey', `rt: true`), runs them a
frame at a time as it is played (`hkFrame` from `hkLive`, in `viewOf` where the other games' `nineTick` is).
- **Air hockey was looked at first** (what "Proceed" was said to) and left as it is: its puck floats, with no roll and no cloth, where the engine's
  ball is a rolling ball on cloth; and its computer, levels, par and recordings are fitted to its own puck. A new game where the rolling ball is
  the point was built instead, said to the owner.
- **The game**: the table with no pockets, a goal's mouth in each short cushion (`HK_GOAL`, 5.6 of the 10 across), a pool ball for the puck, and
  two mallets, balls 0.85 in radius against 0.45: about seven times as heavy by the engine's own reckoning (the mass ratio is the sizes' cubed),
  each kept to its own half. Your mallet goes where your finger is (`hkAim`, from `claimsPan`, `onPan` and a tap; play starts at the first touch);
  it is set rolling at the speed that takes it there, capped at `HK_HAND`. The computer's (`hkAi`) goes behind the ball and through it toward your
  goal when the ball is on its side, else home between the ball and its own goal, looking again every `HK_LAG` (0.34 to 0.08 s by level), at
  `HK_V` (7 to 16), its aim off by `HK_ERR`. A ball through a mouth is a goal (read before the engine's cushion would turn it back); first to
  `HK_TO` (3); stars by what the computer scored (none three, one two).
- **The view** is over the whole table with your end, the head, the near one (`behindCue` and `wholeTable` for an `rt` game); no whole-table
  button, no cue, no spin dial, nothing seen ahead.
- **What a real-time game gives up**: the shot seen ahead and a planner flying shots forward. What it keeps: the ball's slide, roll and spin, the
  cushions, ball on ball with spin passed on, the exact moment of contact.
- **The table of games** took it with three more fields: `rt` (played as it is stepped: `liveView` shows no shot ahead, `shownOf` plays the
  recording straight through), `recGen` (a recording of its own: `hkRecGen`, 16 seconds of the two computers), and a ball drawn at its own size
  (`b.r`).
- **Measured** (`hkAuto`, the level-3 computer at one end against a level at the other, twelve boards of two minutes each): the goals 5–0, 8–3,
  3–3, 3–6, 5–39 for levels 1 to 5. Two computers seldom score on each other below level 5 (a goal in four minutes at level 3, the mouths at 4.6;
  they were widened to 5.6 and the game shortened from 5 to 3 for it); a person at it has not been measured.
- Not in it: pause (the app is not marked `realtime`, whose pause this does not answer to), two players, keys.
- The smoke test (part 5): a mallet goes to its place and keeps to its half; driven through the ball it sends it on; a ball through a mouth
  scores for the other side, at either end, and one beside the mouth comes off the cushion; the engine's six pockets there after; the two
  computers at it stay on the table; a goal counted and the ball served to the side scored on, the third goal wins with three stars; a board
  no one plays is a recording with no shot seen ahead; a real drag on your half, at the near end of the screen, starts play and takes your mallet
  to the finger; the real Space shoots nothing.

**The endless table, the single view's counterpart to pool** (Nov 22: "The purpose of this is to push shv.", "No single hemisphere view.   Explained
in read write paper", "Shv would just be one hemisphere of one ball", "This would be appropriate if there was unknowably large pool table with an
unknowably large number of pool balls.", "Pool by definition defined the number of pool balls", "Pool as a game is just the metaphor,  it is dhv by
definition.", then "Yes, build the endless table"). Pool the game stays the dual view's picture: its rules fix the count. The endless table is the
same balls on the same cloth with the count taken away, and is not called pool. It is built as wander's *Reads and Writes* has it (§7, "A single
vantage and the DHV, side by side"): a rule for everything nobody has touched, a read from each standpoint, and writes only where something
changed.
- **Predictions, written before the first run** (wander's lab rule):
  - E1. With each moving ball reading only its front half within its reach (the balls ahead of it nearer than two radii and one tick's travel),
    a shot on the endless table comes out as it does for a referee that holds every ball of a 7 by 7 block of patches and tests every pair: every
    ball's place the same to 10⁻⁹, over twelve shots played one after another from three starts. Killed by any ball apart by more.
  - E2. The most balls handed to the engine in any tick depends on the balls moving, not on the block: under 40 where the referee holds over a
    hundred. Killed if it passes 40, or grows when the block does.
  - E3. The record grows only by what was struck: after the twelve shots the balls written are those the referee's shots moved, and no others.
    Killed by a written ball the referee left at rest, or a moved ball not written.
  - Expected to hold because a closing pair always has one ball with the other in its front half (if B does not have A ahead, d·v_B ≤ 0 with
    d = A − B, and closing gives d·v_A < d·v_B ≤ 0, so A has B ahead); what could kill E1 is the reach, a ball met within a tick from beyond it.
- **Run 1** (as predicted above; `endCompare`, three starts of twelve shots at powers 14 to 44, a 7 by 7 block): **E1 killed, by my set-up.** The
  balls ended 765, 559 and 167 apart and the two wrote different balls (19 against 3 on an 11 by 11 block). With no cushions a ball rolls on
  v²/(2·1.2): at 30, over 300 lengths, a dozen patches, far out of the block the referee held, so the referee was missing most of what was met. E2's
  first clause held (at most 4 balls handed to the engine in a tick, against 354 held); E3 could not be read.
- **E1′, E2′, E3′, written before run 2**: the same three claims with a referee that can hold the shot: powers 5 to 12 (a roll of 50 lengths at
  most, under two patches along and four across), six shots a start, a 13 by 13 block, and a start void (not a kill) if any written ball lies
  outside the block at the end. E1′: no ball apart by more than 10⁻⁹. E2′: the endless table hands the engine under 40 balls in any tick.
  E3′: the two write the same balls.
- **Run 2** (E1′ to E3′; `endCompare`, three starts of six shots at powers 5 to 12, a 13 by 13 block, no start void): **nothing killed, and
  little tried.** Every ball ended where the referee's did (apart by exactly 0), the two wrote the same balls, and the endless table handed the
  engine at most 2 balls in a tick where the referee held 497. But shots at random headings on so sparse a cloth struck two balls in each of two
  starts and none in the third (47, 0 and 17 reads): the claim was hardly put to it.
- **E1″ to E3″, written before run 3**: the same claims with the shots aimed: each at the ball nearest the white, turned off it by up to a ball's
  width at that distance so that cuts are among them, powers 8 to 13, eight shots a start, five starts, the 13 by 13 block, a start void if a
  written ball ends outside it. The run counts only if at least 25 balls are struck over the starts that stand. E1″: no ball apart by more than
  10⁻⁹. E2″: under 40 balls handed to the engine in any tick. E3″: the same balls written.
- **Run 3** (E1″ to E3″; five starts of eight aimed shots, no start void): **nothing killed.** 30 balls struck (5, 7, 6, 4 and 8). The balls ended
  apart by at most 7.8·10⁻¹³ (the other four starts under 10⁻¹⁴: the referee carries every held ball to the tick's frame and back each tick, the
  endless table only the ones read, a last digit's difference); the two wrote the same balls; the endless table handed the engine at most 4
  balls in a tick, with 29 to 66 reads a start, where the referee held 497. The engine's four cushions and six pockets were there after.
- **What was built** (`ENDLESS_APP`, id `endless`, an entry of `MATCH` with `end: true`; THE ENDLESS TABLE in `games.html`):
  - the rule, `endRule(E, i, j)`: a patch's two to four balls from its place alone; a board is a patch (`endWorld` reads a board's size in the
    table's lengths from the field, 23.3 by 12.7 as it stands, and which way the table's x and z step among the boards; `endIJ`);
  - the read, in `endTick`: for each moving ball, the balls of the nine patches about it that are within two radii and a tick's travel and ahead
    of it (or touching it); those and the moving balls are all the engine's `own` and `pairs` are handed, sorted by name so the engine takes its
    pairs in one order whoever holds the list, the pockets and cushions emptied for the call (`noWalls`);
  - the writes, `E.wr`: a ball once struck, in its own patch's frame (`i`, `j`, `x`, `z`), with its motion, spin and how it has rolled; `E.by` is
    which of them lie in a patch. A ball read and not struck stays the rule's;
  - no frame for the whole: a tick is worked in the frame of the patch the shot began in (`E.anchor`);
  - played with pool's cue (drag, spin dial, velocity bar, Space) from the board brought in, which takes the white if it lies more than a patch
    off and nothing is moving (`endAdopt`); the shot runs as it is stepped (`endLive`); what is seen ahead is the white's way to the first ball
    in its front half (`endLine`); the picture is cloth alone (`paint(S, true, true)`, `GRID_E`), no cushions drawn.
  - The title says how many balls have been struck (all that is kept) and the most read in a tick.
- **What it is not**: evidence. By wander's rules a simulation of our own against a referee is an illustration; what the runs show is that this
  program's single view and its dual view agree on this cloth, and what each holds.
- Not in it: a board no one plays playing itself (a patch nobody strikes lies as the rule made it: the rule for that, "a board no one plays
  plays itself", is not kept here), the record kept between visits, levels, the far side of the field's own wrap.
- The smoke test (part 5): a patch's balls the same each time, two to four, inside it, another patch's different; four aimed shots on the endless
  table and for the referee of a 9 by 9 block: the same places to 10⁻⁹, the same balls written, more than the white, under 40 handed to the
  engine where the referee hands over 100; the engine's four cushions and six pockets there after; the board brought in has the white on its
  own patch, the cue, the white's way, and no cushion; the real Space sends the white rolling and it comes to rest elsewhere.

**The endless table: a rack on every board, the boards edge to edge, nothing to win** (Nov 23: "This game should just let the user smash balls, no
purpose needed.   Close the margin between boards.  Each board should have the full rack, let the player break them").
- **The rule** (`endRule`): a patch's balls are the fifteen racked at its foot (the 8 in the middle, the rest shuffled by the patch's place), where
  it had two to four scattered. The white is put down on the head spot of the board brought in (`endAdopt`).
- **The boards** lie edge to edge (`fillsCell` on the app: the field's 0.9 gap dropped), so a patch is exactly a board and the cloth is one to
  look at as it is one to play on.
- **The read, handed on** (`endTick`): racked balls touch, so a ball struck is struck into its neighbour within the tick. A ball that is read
  reads in turn: what lies about it within two radii and what is left of the tick's travel, all round. Without it the second ball of a rack
  would be met a tick late.
- **E4 and E5, written before run 4.** Four aimed breaks (powers 8, 9, 10, 11, each at the ball nearest the white, off it by 0.3, −0.4, 0.6 and
  −0.2 ball widths) on the endless table and for a referee holding every ball of a 5 by 5 block of patches (375 balls and the white). E4: every
  ball ends within 10⁻⁹ of the referee's and the two write the same balls. E5: the endless table hands the engine under 60 balls in any tick.
  Killed if a ball is apart by more, a ball is written by one and not the other, or 60 or more are handed over. Void if a ball leaves the block.
- **Run 4** (E4, E5; 701 ticks): **nothing killed, not void.** Every ball ended where the referee's did (apart by exactly 0), the two wrote the same
  16 (the white and one rack: the four breaks stayed in the first patch), and the endless table handed the engine at most 16 balls in a tick
  where the referee handed 376. One start, four shots: little tried, and no shot that carried a ball into a second rack; on the page a break at
  the cue's first power struck 25 balls and handed over at most 17.
- The boards meet: `_applyAppPosture` gave a `fillsCell` app with pictures 1.002 / 1.05 of the pitch (the gallery's, whose longer side is 1.05);
  an app with a `boardShape` of its own now takes the pitch itself, so a patch is 22 by 12, a board.
- The smoke test (part 5): a patch's fifteen, the 8 in the middle, the same each time and another patch's order different; a board as wide as
  the pitch; the four breaks against the referee of a 5 by 5 block; the rest as it was.

**A minimap while you stand behind the white** (Nov 23: "When the full board is not shown, show a  minimap in the lower right"). On every pool
table (the matches, trick shots, the endless table), while the whole table is not up (`WHOLE`), a small picture of the table from straight above
stands in the lower right, 16px from the edges as the two buttons are (`mapDraw(g, V)`, `#tsMap`, 150px across): cloth, rails and pockets (no
pockets on three-cushion, no rails on the endless table), every ball where the board draws it this frame in its own colour (a stripe a white ring
round its colour), and the shot's line from the white while it is your shot. It is drawn from the board's own view, so a running shot runs on it;
redrawn only when a ball or the aim has moved. It takes no touches, is away with the whole table up, with the bottom row open and in the editor,
and goes when no table is played (`CTL_GONE`). The canvas sits in a box of its own: the page's `body > canvas` rule put a bare canvas in the top
left. Not on it: pool golf's posts, sand and hole. Checked by a probe: on the endless table, 8-ball and three-cushion it stands 16px from the
right and the bottom, the real click on the whole-table button hides it and the next brings it back.

**The endless table is taken out** (Nov 23: "Remove the endless board."). The app (`ENDLESS_APP`, id `endless`), its entry in `MATCH`, the rule, the
read and the writes (`endRule`, `endTick`, `endCompare` and the rest), its cloth picture's grid and its check in part 5 are gone; the three
notes above are the record of what it was and what runs 1 to 4 found. The field's posture for a `fillsCell` app is as it was before it (the
gallery's 1.002 / 1.05). The minimap draws rails on every table again. Checked by a probe: the page loads with 66 apps and no error, and 9-ball,
three-cushion and pool golf still show their tables and the minimap, a shot played. Not checked: a page reopened with `endless` as the game last in.

**A game played again** (Nov 23: "Can you replay a game?", then "Yes" to keeping every shot and playing the rack back from the break with a button to
step shot by shot). In the pool matches (9-ball, 8-ball, straight pool, one-pocket, three-cushion, pool golf):
- **What is kept** (`g.log`, in `shoot`): for every shot, yours and the computer's, the balls as they lay (so a white put down by hand and a ball
  put back by the rules are in it), the strike, the cue's settings and whose it was. Nothing of the flight: the engine flies the same shot the
  same way, so the replay flies it again.
- **Playing it** (`rpGo`, `rpView`, `g.rp`): the play pad's ⏵ (there once a shot has been played and none is running) starts at the first shot.
  Each is aimed for `RP_AIM` (1.1 s, the cue and the shot's line shown), flown, held `RP_HOLD` (0.7 s), then the next; the view stands behind the
  white for each (`behindCue` with the replay's balls) unless the whole table is up; sounds, the trail and the minimap follow. The pad then has
  ⏮ (this shot again, or the one before if it has only begun), ⏸/⏵, ⏭ and ✕; a tap on the table stops and goes on. The title says which shot of
  how many and whose.
- **The game is not touched**: the replay plays copies; while it is up no shot is taken and the computer does not think (`nineTick`), and after
  the last shot or ✕ the game is where it was.
- Not in it: kept between visits (a rack begun again, or the page reloaded, starts the record again; a tap on a finished rack racks again and
  the record goes with it), pool hockey (played as it is stepped), the trick shots.
- Measured on a 9-ball board, four shots: each replayed flight ends exactly (0) where the game's next shot began.
- The smoke test (part 5): three shots played with the real Space and taps; each flown again ends where the next began; the real pad buttons
  play, step on, stop, step back and leave, the pad's glyphs and the title as they should be.

**Pool golf is taken out** (Nov 23: "Remove pool golf"). The app (`POOLGOLF_APP`, id `poolgolf`), its entry in `MATCH`, the green and its sim
(`golfLay`, `golfSim`, `golfPlanGen`, `golfPar` and the rest), its pieces (`tsPost`, `tsSand`, `tsHole`) and its check in part 5 are gone; the
note above is the record of what it was. `MATCH`'s `onRec` stays (no entry uses it now). Mini golf is not touched. Checked by a probe: the page
loads with 65 apps and no error, and 9-ball, three-cushion and pool hockey still show their tables.

**Bank pool** (Nov 23: "What next pool game", then "Proceed", to the recommendation of bank pool). An entry of `MATCH` ('bank', id `bankpool`,
`BANKPOOL_APP`), its own state, rules, search and title; the rack is 9-ball's, the replay, the minimap and the whole-table button the matches'.
- **The rules** (`bankFinish`): any ball may be hit. A ball down counts only if it met a cushion on its way (`bankedIn`: in the engine's list of
  cushions met, that ball's, at least `BANK_GAP` 0.08 s before it dropped, so a brush of the jaw as it falls is not a bank, and the white's
  cushion is not the ball's): a point each, the turn kept. A ball potted straight is back on the foot spot and the turn passes. A foul (white
  down or off, no ball met) puts back what went down, takes a point and puts one of the shooter's banked balls back with it (never below
  nothing), white in hand to the other side. First to `BANK_TO` 5; a table run dry first is the leader's.
- **The computer** (`bankCands`, `bankPlanGen`): every ball, pocket and cushion: the pocket's mouth mirrored in the cushion (`mirror`, `mouthOf`,
  `ghostOf`, the mine-solver's), the ball aimed at the image, kept where the white meets that ball first and the cut is at least 0.35; the best
  2, 3, 5, 8, 12 by level flown at two or three powers and, from level 4, a little either side of the mirror's line; marked 2 and up for a
  bank, 0.6 less a little for a fair miss (less again for a straight pot), −1 for a foul, through the matches' `hopeOf`; its hand's error
  `BANK_ERR` (4, 2.6, 1.5, 0.8, 0.3°), wider than the other matches'.
- **Measured**, four boards a level, the computer against itself: level 1 55 to 143 shots a game, level 2 19 to 84, level 3 21 to 58, level 4
  10 to 31, level 5 six or seven (it runs out from the break). With the first numbers tried (their hand's error, more banks looked at) level 3
  ran out in five shots; and a table ran dry at 0 to 2 because fouls took points and left the balls down, which is why a foul gives a ball back.
  No person has played it: how it sits against a hand is not known.
- The smoke test (part 5): a ball off a cushion a second before it drops is a point and the turn kept; one that met the cushion only as it
  fell is back up and the turn passes; the computer's bank is its point; a foul gives back the ball and a point's ball and the white in hand;
  the fifth point wins with three stars at one against; banks are found in order and one is planned; a game played out at level 3 has a
  winner at five; the real Space breaks.

**Curling from behind the stone** (Nov 23: "How about bowling and curling.  They could be similar to the pool games.", then "Proceed", to carrying the
pool games' views and pad over and leaving each game's own physics). In `CURLING_APP`:
- **Behind the stone** (`behind`, from `stepGame` once a throw, `g.viewTag`): for each throw, yours and the computer's, the view goes down behind
  the stone at the delivery looking up the sheet, tilted `BEHIND_PITCH` 40°, the eye `BEHIND_H` 0.36 sheet lengths up, looking at `BEHIND_V` 0.76
  down the sheet (0.3 and 0.6 first: the stone you drag and tap was off the bottom of the screen). A board brought in again goes there again.
- **The pad in the lower left** (`playPadLow`, as pool's): ▦ the whole sheet from above and back (`wholeSheet`, `WHOLE`, tilted 62°, fitted; the
  view is left alone while it is up), and beside it the curl while it is your throw (it had the pad to itself, with a label).
- **The house, small** (`mapDraw`, `#cuMap`, 118 px across, lower right, 16px in): from the back line to just past the hog line from straight
  above: rings, tee, centre and back lines, the hog line red, every stone grey with its side's colour, the broom ringed while a stone is aimed.
  Redrawn when a stone or the broom moves. No touches; away with the whole sheet up and with the bottom row open.
- Not done here: a replay of an end, pool's hold-and-pull bar (the weight is still the stone dragged up the sheet), the spin dial (the curl is
  the twist and the pad's button). Bowling follows.
- The smoke test (part 7): a game begun by a real click is seen tilted 40° and low, the pad in the lower left with ▦ (and the curl), the map 16px
  from the lower right; the real ▦ shows the whole sheet (higher, tilted more, the map away) and the next ▦ comes back. The older curling checks
  turn the view off (`_debug.behind(false)`): their clicks are aimed over the sheet framed whole. Run: the new check and the first curling
  check; not run: "played with the row shut", which presses the pad's curl.

**Bowling from behind the ball** (Nov 23, the second of "How about bowling and curling.  They could be similar to the pool games.", "Proceed"). In
`BOWLING_APP`, as curling's above:
- **Behind the ball** (`behind`, from `stepGame` once a ball, `g.viewTag`): the view goes down behind the ball at the foul line looking up the
  lane, tilted 40°, the eye `BEHIND_H` 0.46 lane lengths up, looking at `BEHIND_V` 0.68 (0.36 and 0.78 first: the back rows of the deck were off
  the top of the screen). Not in the leave editor.
- **The pad in the lower left** (`playPadLow`): ▦ the whole lane and back (`wholeLane`, `WHOLE`), and the ball's button beside it.
- **The pin deck, small** (`mapDraw`, `#bwMap`, lower right): the deck and gutters from above, the ten spots, every pin standing white with a
  red centre, a pin down a grey oval lying the way it fell until it is swept, the ball as it comes through.
- Not done here: a replay of a frame, pool's hold-and-pull bar (the ball is still swiped up the lane), the spin dial (the hook is the row's).
- The smoke test (part 7): as curling's check, on a ten-frame game begun by a real click; the pad's keys `view,ball`. Part 7 opens by turning
  bowling's view off for its older checks. Run: the new check and bowling's first check; not run: the spares, oil and row-shut checks.

**The pull bar in curling and bowling** (Nov 23: "Neigther game work very well.  How do I shot the ball, long press doesn't work"). With pool's
view and pool's pad the hand tried pool's shot, a press held and pulled, and nothing happened: curling was thrown by a tap on the stone and
bowling by a swipe up the lane, which nothing on the screen said.
- `PULL_BAR` (before `CURLING_APP`): pool's bar as a kit for any game. `arm(xy, o)` from `claimsPan`; a press still held still after 450 ms shows
  the bar by the finger (`#pullBar`); it fills with how far the finger goes from where it pressed (200 px the whole); `o.set(f)` as it goes,
  `o.go(f)` on the lift, `o.cancel()` if let go at once (under 0.03). A finger that moves 10 px before the wait is up is an ordinary drag. It
  listens on the window; a game's `onPan` only stands aside while `active()`.
- **Curling**: the fill is where the stone is to stop, from just up the sheet to a peel's weight (`weightAt((REL − 0.1)(1 − f))`), the dots
  showing it; the lift throws. **Bowling**: the fill is the speed, `V_MIN` to `V_MAX`; the lift bowls. In both a press off the board does it
  too, and the older ways (the stone dragged and tapped, the swipe, the tap on the ball, Enter, the row) still work.
- The smoke test (part 7, "pull bar"): in each, a real press held shows the bar, let go at once nothing is shot and the setting is as it was;
  held and pulled the setting changes and the lift throws or bowls.
- Still not carried over: a replay, the spin dial. "Neither game works very well" may be more than the shot: nothing else was changed here.

**Bowling on the pool table** (Nov 25: "Let's rewrite it to use the pool engine and camera.   The pins should be pool balls but otherwise follow
bowling rules."). The lane of Oct 28 (`BOWLING_APP` of its own) is taken out; `BOWLING_APP` is now `TRICK_APP.bowl`, an entry of the pool games'
`MATCH` (`bowl`, made by `matchApp` as the others are), id `bowling` as before. So it has pool's table, engine, cue, spin, pull bar, preview and the view
from behind the white, and its pad.
- **The pins** (`rackB`): the balls 1–10 on a deck's ten spots (`BWL_SPOT`), the 1 nearest the white, rows 2–3, 4–6, 7–10, 2.5 ball widths apart
  centre to centre (a real deck's proportion; at two widths the computer scored 166 at level 1, too forgiving), the head pin 2.6 past the table's middle.
  No pockets (flown with `simC`, drawn as three-cushion's table).
- **The white** is rolled from the head spot, in hand on the head string: a drag moves it across, not up the table (`kitchen` in the entry; the drag's
  one change in the shared code).
- **A pin is down** (`bwlDown`) when it has moved more than its radius off its spot or left the table; the standing ones go back on their spots, the
  ones down are swept off. **A gutter ball**: the white touching a cushion before the first pin, or meeting none: nothing counts and the pins stand
  as they stood.
- **The rules** (`bwlFinish`, `bwlFrames`, `bwlScore`, `bwlAfter`): ten frames, a strike ten and the next two balls, a spare ten and the next ball,
  the tenth's bonus balls with the pins set again after its strikes and spares. You and the computer bowl frames in turn; the higher total wins
  (a tie is `over` 3). Stars for a win: 3 at 200 or more, 2 at 140, else 1 (`bw:` in `trickshots.best`). The title gives each card in marks
  (`bwlMarks`: X, /, -) and its total.
- **The computer** (`bwlPlanGen`) flies balls at the nearest pins, at points across each (the pocket among them), at a level's powers and tips
  (`BWL_TRY`), and plays the one that takes most down, then its hand's error (`BWL_ERR`, 4° at level 1 to 0.45° at level 5). Measured in games of the
  computer against itself (`bwlAuto`, one board each): about 118–132 at level 1, 125–138 at level 3, 186–214 at level 5.
- **How far your ball is seen ahead**: `BWL_SEE`, 2 contacts at levels 1–2, 1 at 3–4, none at 5.
- **A board no one plays** shows a game bowled out, the computer against itself (`nineRecGen`, `BWL_REC_SHOTS` 44, a whole game).
- The smoke test (part 7, "bowling on the pool table") replaces the lane's four checks: the rack; 300, all fives 150, all fours 80 and the marks; a
  strike, a leave, a gutter ball and the spare on balls made up; the computer's plan; the real Enter bowling; a board no one plays bowling a game.
  The row-shut check and the pull bar check now play curling only; the curling-behind check clears its game's `viewTag` first (with the old bowling
  checks gone, it met a sheet whose view had been taken already). Run: part 7, whole, passing.

**Bowling: no cushions, a ditch** (Nov 25: "Can you make it more like bowling, you get two tries, remove the cushions, of the ball goes off the board it
falls in a ditch").
- **No cushions** (`simB`): the engine lets a ball off the table only over a cushion, and its text is the worker's, so a bowling ball is flown with the
  cushions and pockets taken away for the call, and the shot is cut afterwards: a ball whose middle passes the table's edge falls into the ditch from
  that frame, lies there sunk (`BWL_SINK`) where it went over, its contacts out there struck; the shot ends when the table is still. A pin in the
  ditch is down; the white in it before it meets a pin is a gutter ball. Drawn: the cushions are flat dark strips (`DITCH_C`, `ditch` in the entry).
- **Two tries**: a frame was already two balls (the turn passes only at a strike or the frame's second ball); the title now says "ball 1 of 2".
- Measured again (`bwlAuto`, computer against itself): about 57–77 at level 1, 129–134 at level 5 (the ditch takes pins that cushions sent back).
- The smoke test's bowling check (part 7) adds: no cushions met, a ball bowled off the side in the ditch and a gutter ball, a full hit's pins in the
  ditch counted down.

**Bowling: no frames, the ditch ends it, bigger balls, a scoreboard** (Nov 25: "Don't limit to two moves.     Game over if cue ball goes on the ditch.
Make the balls slighty bigger.  Add a score board to keep track of the moves."). The frames are gone (and with them `bwlFrames`, `bwlScore`,
`bwlMarks`, `bwlAfter`, the computer's frames in turn); the notes above on the frames are the record. Search for NO FRAMES in `games.html`.
- **A move is one ball** (`bwlFinish`): every pin it takes down is a point and is swept off; the rest go back on their spots (or stay where they
  stand if the white now lies on a spot). All ten down: the pins are set again (`racks`), the white sent back to the head spot only if it lies on
  a spot. A ball that meets no pin scores nothing.
- **The white plays from where it stopped**, as in pool; in hand on the head string only at the start and when a new rack sends it back.
- **Game over when the white goes into the ditch**; the pins it took on the way count. One player: the computer bowls only on boards no one plays.
- **Bigger balls**: every ball `BWL_R`, 1.15 of a pool ball's radius (the engine reads each ball's own `r`; spacing unchanged, 5 pool radii).
- **The scoreboard** (`sbDraw`, `#bwScore`, upper right below the menu): the score, the rack and move, every move's pins and running total (the
  latest twelve; X a rack cleared by one ball, – no pin met, "ditch" the last), the par and the best. Away with the bottom row open, as the map is.
- **Stars and par**: 3 at one and a half par, 2 at par, else 1; `BWL_PAR` 10, 15, 25, 45, 70 by level, from the computer's games (`bwlAuto`, four
  boards a level): about 6–10 at levels 1–2, 3–28 at 3, 27–78 at 4, 27–137 at 5. The best score kept beside the stars (`bwh:`).
- **The computer** (`bwlPlanGen`) judges each ball at its aim and at 1.3 × its hand's error either side, a ball that could lose the white scoring
  −100 for each way it does; lower powers than before, and draw at levels 4–5, so the white stops. About 0.7 s of planning a move at level 5.
- The smoke test's bowling check (part 7) is rewritten for these rules: the bigger balls; on balls made up a first ball's pins, the pins set
  again, a miss, the white in the ditch ending the game with its pins counted, a strike marked; the ditch; the computer's ball; the real Enter
  bowling and the scoreboard showing move 1; a board no one plays. Run: part 7, whole, passing.

**Bowling: the ditch keeps what falls in, the white shot out of it, no end, no scoreboard** (Nov 25: "Remove the billboard.   Leave the balls in
the ditch.   Let the player hit the cue ball from the ditch.  Going on the ditch does not end the game.    The balls in the ditch block other balls
from going in the ditch."). Search for THE DITCH KEEPS WHAT FALLS IN and NO FRAMES in `games.html`.
- **The scoreboard is taken out** (`sbDraw`, `#bwScore`); the title says the move, the rack, the score and the best.
- **The ditch** is a strip `BWL_DW` (a ball's width and a little) round the table, drawn wider and dark. A ball that falls in lies on its middle line
  where it went over, slid along it clear of the balls already there, and stays (`ditch` on the ball, not sunk). A pin in the ditch is down (a point)
  and stays there until the pins are set again; the white stays there and is bowled out of it, and is not caught again until it has been back on
  the table (one that never comes out stays where it lay).
- **The ditch blocks**: in a shot every ball in the ditch but the white struck is flown `fixed`. The engine (above IN THE FIELD, wander's
  `play-trick.html`) reads a pair's masses from their sizes, so a heavy `m` did not hold a ball still; `respond` now takes a flag: a fixed ball takes no
  push and gives the whole rebound (`image` carries `fix`). No other game sets it, so nothing else changes; the same edit is in wander's
  `play-trick.html`. A white rolled straight at a ball in the ditch rebounds off it short of the edge (hard: it is a ball's rebound, `E_BALL`).
- **Nothing ends the game**; the menu's "Start this board again" starts afresh. Stars and par are gone with the end; the best score is kept as it is
  passed (`bwh:`). The computer's planner counts a ball that could put the white in the ditch 1.5 pins worse (it was −100).
- Measured: the computer at level 4, 30 moves, 110 pins in 12 racks, the white in the ditch 9 times.
- The smoke test's bowling check (part 7) is rewritten for these rules: on balls made up the white and a pin kept in the ditch with the game going on,
  a miss from the ditch, the pins set again (the ditch's pins with them); in shots, a ball off the side lying in the ditch, the white shot out of it
  meeting pins, a ball in the ditch keeping a rolled white out (and without it the white going in); no scoreboard. Run: part 7, whole, passing.
  Not run: the pool games' parts (the engine's change is inert without the flag).


**Bowling: the balls roll along the ditch, and a race of two** (Nov 25: "The balls can move in the ditch lateraly.  Make this a two player game, first
player to clear his balls wins").
- The ditch is a trough. The engine gains a rail: a ball with `rail` (a direction) and `rp` (its place across it) moves only along the rail
  (`railOn` in `own`), and `respond` gives it a push only along the rail, its share of a push along the line of centres the square of the line's
  slope to its rail (a push square to the rail it stands against, as a fixed ball did). An engine hook `TRAP`, called on every ball after it moves,
  is how bowling puts a ball on a rail as it falls in. Without either the engine is as it was. The same change is in wander's `play-trick.html`.
- `simB` flies a ball with the cushions swapped for a frame at the ditch's outer edge (`BWL_FRAME`) and no pockets; `TRAP` puts a ball whose middle
  passes the table's edge on the ditch's middle line on that side. So a ball in the ditch rolls on along it, is knocked along it by what comes after,
  stops at the frame's ends, and still keeps out a ball that meets it square. A ball keeps its rail from shot to shot; the white struck from the
  ditch is off its rail until it has been back on the table. The cut of frames and contacts of the fixed ditch is gone.
- The race: you the solids 1–5, the computer the stripes 9–13, racked seeded by the board on the pin deck's ten spots, one of each on every pair of
  mirrored spots and on the two spots of the middle line (`rackB(idx)`). A ball is cleared when it is in the ditch, whoever bowled it; nothing is
  set again, the balls play where they lie and the white from where it stopped. You keep the turn while your ball clears one of your own;
  otherwise it passes. The first with all five in the ditch wins (one ball clearing both sides' last: the one who bowled it). Stars for your win
  by how many of the computer's are in the ditch (3 at most one, 2 at most three). The computer (`bwlPlanGen`) bowls at its own balls nearest the
  white, straight and at the ghost ball that sends one square to the nearest edge, scored own cleared less 0.6 of yours, at its aim and its error
  either side. The opponent is the computer, as in the other pool games.
- The smoke test's bowling check (part 7) is rewritten: the rack fair and seeded; on balls made up the turn kept, passed, and a win (3 stars) and a
  loss; in shots a ball off the side on the ditch's line, a ball in the ditch knocked along it by the white rolled down the ditch and by one glancing
  it from the table, staying on its line, and one keeping a white out (none, the white falling in); the computer's plan; the real Enter; a board no
  one plays (a game of 6 balls, to a win).

**Bowling: the full rack** (Nov 25: "Add the full rack of balls.   Then create a bumper pool game."). All fifteen balls, on a triangle of fifteen
spots (`BWL_ROWS` five rows, `BWL_SP` 4 radii, the head spot at `BWL_X` 1.8, so the last row stays on the table), racked as 8-ball's: the solids 1–7
yours, the stripes 9–15 the computer's, one of each on every pair of mirrored spots and on the head spot and the last row's middle, the 8 in the
middle of the third row. The 8 is the last ball (`bwlOn`): with all seven of yours in the ditch, the 8 in wins; the 8 in before then loses. Stars by
the computer's in the ditch (3 at most two, 2 at most four). The planner scores a shot sending the 8 in ±10 by whether it wins. The part 7 check
covers the rack, a win by the 8 after seven and a loss by the 8 too soon.

**Bumper pool** (the same request's second part). A new entry of `MATCH` ('bumper', the field's `bumperpool`, `BUMPER_APP`), on the pool table and its
engine; the rules in the comment over `rackBp`. Two pockets on the long middle line (`BP_POCK`, ±8.2), each guarded by two bumpers, four bumpers in a
diamond in the middle (`BP_POSTS`): flown as fixed balls held still by the engine's `TRAP` and taken out of the shot after (`simBp`), a hit on one
heard as a cushion; drawn as dark posts (`tsPost`), the pockets as dark discs ringed in their side's colour, on the pocketless table's picture.
Five balls a side, no white (new numbers 16–25: reds yours, ivories the computer's, the marked one a dark band, `ballTex`); each side's start at its
own end round the other's pocket and go into the pocket at the far end. You strike your own balls: the marked one first, then any of yours, picked by
a tap or a press on it (`pickAt`, called from `onCellTap` and `claimsPan`). A ball in its own pocket counts for its side, whoever shot it, but not
before its marked one; any other ball in, or off the table, goes back to its starting place. You shoot again while your shot puts one of yours in and
brings none back. The first with all five in wins. The computer (`bpPlanGen`) tries its balls nearest its pocket at a level's count of directions all
round (banks as likely as straight) and powers. The board's rack is the same on every board; the level is the computer's. A new part 7 check:
the rack, the rules on balls made up, a ball off a bumper that stays put, a ball between the guards into its pocket, picking, the computer's shot,
the real Enter, a board no one plays (25 balls, to a win).

**The replay hides the row's dots** (Nov 25: "when showing the replay buttons, don't show the the bottom browser button."). The replay's play-pad
buttons (⏮ ⏸/⏵ ⏭ ✕) carry `replay: true`; `playPadTick` sets `pad-replay` on the body while the pad shows one, and the CSS hides `#bbHandle`
under it. The dots come back when the replay ends or is stopped. A field-wide hook: any app's act with `replay` does the same. Probed in 9-ball:
the dots shown before, hidden during the replay, back after ✕.

**The replay in the menu** (Nov 25: "move the replay buttons into the menu."). The play pad keeps only ▦ (the whole table). The replay's buttons are
menu items in every pool match game (`rpMenu`, in `matchApp`'s menu): "Replay this game (n shots)" while there is a game to replay, and while one
plays "Replay: the shot before", "Replay: stop on this shot" / "go on", "Replay: the next shot" and "Replay: back to the game", doing what the
pad's did (`onPlayAct`). A menu item can now carry `when` (rendered only while it returns true; the menu is built each time it opens). A tap on
the table still stops a replay on its shot and goes on. The row's dots, hidden while the pad showed the replay's buttons (`pad-replay`, above),
now stay; the hook stays for any act marked `replay`. Part 5's replay check works the menu's items now, and passes.

**Replay mode** (Nov 25: "the menu should just show one menu item called replay, and when selected it shows the replay button on the footer only and
hide the full board and bottom browser buttons.   escape key or stop button cancels replay mode."). The menu's replay items are now one, Replay,
shown while there is a game to play again. Chosen, the footer's pad has only the replay's buttons, ⏮ ⏸/⏵ ⏭ ⏹, in the middle of the footer; the
whole board's ▦ and the row's dots are hidden (the acts marked `replay`, `pad-replay`). ⏹ or Escape (in the pool keys' handler, ahead of the rest)
ends it, and ▦ and the dots come back. Part 5's replay check: the menu's one Replay, the pad ⏮⏸⏭⏹ with the dots hidden and no Replay in the menu
while it plays, the steps, Escape ending it with ▦ and the dots back. Passing on its own.

**The minimap turned as the board** (Nov 25: "orientate the mini map in the same direction as the board."). The pool games' minimap (`mapDraw`,
`#tsMap`) is now a square box with no frame of its own, the table drawn in it as a rounded wooden frame turned by the angle the table's +x makes on
the screen (read through the camera with `ballScreen`), mirrored if +z comes out the other way round. So what is up the screen on the board is up
on the minimap, behind the white at any aim. Its picture is redrawn when that angle changes by 0.01 rad. Checked by screenshots in 9-ball behind
the white at two aims (the table diagonal, then across the screen): the minimap's table, white, rack and aim lie as the board's. Curling's minimap
(`#cuMap`) is unchanged.

**The minimap see-through** (Nov 25: "make the mimap transparent"). `#tsMap` is drawn at opacity 0.55 (its drop shadow taken off, which would
show through as a dark smear), so the board shows through it. Not tested beyond the style itself.

**Curling on the pool table** (Nov 25: "lets do the same thing for curling that we did for bowling.   use the pool engine."). Curling's sheet of
its own (`CURLING_APP` of Oct 28, its ice, sweeping, broom, weight names and the pull bar `PULL_BAR` it alone used) is taken out; the account above
stands as the record. `CURLING_APP` is now `TRICK_APP.curl`, an entry of `MATCH` ('curl', id `curling` still); the rules in the comment over
`CU_R` (CURLING, ON THE POOL TABLE).
- The sheet is the pool table without cushions or pockets, drawn as ice with the house (a round disc a ring, `tsDisc`, each as thin at every
  size so the smaller show over the larger), the far hog line, the tee line and the back line, the edges a dark gutter as bowling's. Stones are
  balls 1.15 a pool ball, granite with a red or yellow cap (numbers 26–33, `ballTex`).
- The throw is pool's (aim, power, the tip) from the hack; the tip's side is the curl: the engine's `TRAP` pushes a stone square to its way, the
  way it turns, more as it slows, by the board's ice (`cuIce`), until its way turns at a contact; and takes a stone whose middle leaves the sheet
  out. The default power is the weight that stops a lone stone on the button (`cuPowFor`, about 8).
- Out (`cuOut`): off the sheet, wholly past the back line, the delivered stone short of the far hog line having met none. Four stones a side an
  end, in turn; scored by the stones nearest the button (`cuEndScore`); the scorer throws first next end; four ends, an extra on a draw. Stars by
  the margin. The computer (`cuPlanGen`) weighs draws, a guard and takeouts. Sweeping is gone (no broom on the pool table).
- Part 7: the old curling checks (the sheet, its row-shut drag and pad, from behind the stone, its pull bar) are taken out; a new check covers the
  hack, an end's score, four ends to a win (3 stars), a lone stone to the button, the curl both ways, a takeout, the hog line, the computer's
  stone, the real Enter and a board no one plays. Looked at in screenshots: the house round, the stones, the view behind the stone.

**Bowling: a scratch; Replay always in the menu** (Nov 26: "Back to the bowling game. We're is the replay menu item ?    If the cue ball goes in
the gutter, it is a scratch.").
- Replay was in the menu only once a shot had been played and while nothing ran, so it was easy to miss. It is now always in every pool match
  game's menu outside a replay, greyed (`disabled` as a getter, read when the menu is built) while there is nothing to play again.
- A scratch (`bwlFinish`): the white in the gutter ends the turn whatever the ball cleared (that stays cleared), and the other side has the white in
  hand on the head string (the nearest free place to the head spot along it). The 8 in on a scratch loses. The planner counts a scratch 1.5 against
  a shot. The white is no longer played from the ditch (the code for it in `simB` stays and is no longer reached).
- Part 7's bowling check adds a scratch passing the turn with the white in hand and the 8 on a scratch losing; passing. Part 5's replay check
  passing. A probe: Replay greyed before the first shot, live after it.

**Curling taken out** (Nov 26: "Remove curling game.   Create new pool game called bumper pool."). Curling on the pool table (`MATCH.curl`,
`CURLING_APP`, its stones' textures 26–33, the house's `tsDisc`, its drawing on the table and the minimap) is gone, as are its id `curling` and its
part 7 check; the notes above stand as the record. Bumper pool was already made (Nov 25, `BUMPER_APP`, id `bumperpool`), so nothing new was
made for the second half: it stands beside bowling in the list where curling stood before it.

**A table a board** (Nov 26: "5", of the next steps offered: every board its own game, harder farther out, for bumper pool and bowling).
- Bumper pool (`bpLayout`, kept by board): the middle one of four patterns (a diamond, a square, a line across, staggered), chosen by the board's
  seed; the guards about each pocket closer the farther out (half-gap 1.15 at level 1 to 0.85 at level 5; a ball is 0.9 across); a pair of
  bumpers more from level 3, two pairs at level 5, each clear of the pockets (1.2 past the mouth), the starting places and the other bumpers. Every
  table is the same turned a half turn about its middle, so both sides play the same table. Every ball carries its board's number (`lay`), and the
  shot, the drawing, the minimap and a ball put back read that board's bumpers (`bpPostsOf`).
- Bowling (`bwlSpots`, kept by board): the rack's spacing (3.6 to 4.4 of a ball's radius) and its place (the head spot 1.4 to 2.4 past the middle)
  seeded by the board, the last row held on the table; the rack stays fair. How much harder farther out is the computer's, by level, as before.
- Part 7: bowling's racks differ across five boards and all stay on the table; bumper pool's layouts over 60 boards are all half-turn symmetric
  and clear, at least three patterns, fewer bumpers and wider guards near than far, and the shot reading a far board's own bumpers. The "off a
  bumper" shot is now played on a board whose middle is the diamond.

**Only the minimap's table see-through** (Nov 26: "Only the minimap background should be transparent"). `#tsMap` is no longer faded as a whole;
its frame and cloth are drawn at `MAP_BG` (0.45), and the pockets, bumpers, balls and the aim line over them whole. Checked by a screenshot in 9-ball.

**Two fingers are the view's, a slower cue, and the cut angle shown** (Nov 27: "The pull is being shown when two fingers pan the screen.   Don't do
that.   Roatating the cue stick is to fast.   Show the angle between the cue stick and the target ball."). In trick shots and every game on its engine:
- The first finger's press started the hold's timer (`HOLD_TM`), and a second finger landing did not stop it, so the velocity bar came up under a
  two-finger pan. Fingers down are counted on the window (`downs`, in `ctlEnsure`); when a second lands the timer stops, a bar already up goes away
  with the power as it was, and the press is let go (`DRAG = null`), so the field pans and the cue stays.
- A drag turned the cue onto the line from the white to the finger, so near the white a small move swung it a long way. Now the cue turns by
  `TURN_GAIN` (⅓) of the turn the finger makes about the white, from the heading it had when the drag began (`DRAG.f0`, `a0`, `turn`, unwrapped).
- The cut angle (`cutOf`, `cutSync`, `#tsCut`): between the cue's line and the line from the ghost ball (where the white will touch the first ball
  it meets) to that ball's middle, 0° full on, 90° a graze; worked out from the balls as they stand, cushions not followed, and shown beside that ball
  while it is your shot. `_debug.cutOf`, `cutDeg`, `turnGain`.

**The minimap turns the board** (Nov 27: "You should be able to rotate the board bu rotataing the minimap directly"). The pool games' minimap
(`#tsMap`) took no touches; now it takes a finger (`pointer-events: auto`, `touch-action: none`). A drag on it turns the view about the place it looks
at (`FIELD_WORLD.turnTo`) by the angle the finger has gone round the minimap's middle (`MAP_TURN` 1, unwrapped), so the board turns as the
minimap turns under the finger; the cue keeps its aim, and the minimap, drawn turned as the board, follows. The field's own pan is kept off it
(`overChrome` now names `#tsMap`, a change to the field's shared check). Checked by a probe in 9-ball behind the white: a real mouse drag of a
quarter turn clockwise round the minimap turned the table's long axis on the screen by 82–83° the same way (the tilted view foreshortens it), the
cue's aim unchanged, no page error. Not checked on a phone's touch, nor in the other pool games beyond sharing the code.

**The boards no one plays play again while the field rests** (Nov 27: "The background boards are not being played"). In 9-ball and the games on
its engine a board no one plays shows a whole rack played out by the computer against itself (`nineRecSoon`), and that rack is worked out only
when the board is asked for its pieces, `NINE_REC_MS` (8 ms) at a time. A field with nothing changing rests (`_restDecide`) and then draws, and so
asks, once in half a second; a board standing at its rack changes nothing, so the field kept resting and the boards in view stood still for
minutes. Now an ask that leaves a board's rack unfinished wakes the field (`window.fieldWake`), so it is asked every frame until its rack is
played; trick shots' boards do the same while their recordings wait their turn (`recSoon`'s 30 ms spacing). Checked by a probe in 9-ball: six
boards asked in turn every 20 ms, the field woken on every unfinished ask (none on main), and their racks played as on main (the first after 8–13
rounds, four to six of six by 80). Not seen on a device: headless drawing is about one frame a second, too slow for the field ever to rest, so the
rest itself was not reproduced here. Tried and taken out: finishing one board's rack before starting the next (no faster in the probe).

**A board no one plays shows one shot, not a rack** (Nov 27: "Still not playing.   You can simplify the game play to reduce the load on background
board if that helps"). After the wake above the boards still stood: each one's recording was a whole rack, up to `recShots` shots (60 in the rack
games, 30 to 60 in the others) each chosen by the computer's search, worked out 8 ms at a time. Now `nineRecGen` stops after `BG_SHOTS` (1): the
break, which needs no search, in the games that break; the first planned shot in three-cushion, bowling and bumper pool; played over and over as
before (`R.cycle`), and no plan is made after the last shot. Measured in the headless probe, the work for a board's recording (four boards each):
9-ball 0.23–0.41 s → 0–14 ms, 8-ball 0.40–0.73 s → 0–28 ms, straight pool 1.5–1.7 s → 1–17 ms, one-pocket 0.6–0.9 s → 0–24 ms, bank pool
0.9–1.6 s → 7–9 ms, three-cushion 2.6–2.9 s → 61–79 ms, bowling 0.58–0.89 s → 51–117 ms, bumper pool 2.4–3.7 s → 59–137 ms; a recording now
2.6–5.8 s long, against 37 s to 4 minutes. Pool hockey's (its own `recGen`) is unchanged. Not seen on a device.

**A board no one plays plays its game live** (Nov 27: "Don't record the background games,  they should be light weight.", then "I'd like to see
the full game in the background, no recording.   Keep each game different with a seed"). The recording of the two notes above (`nineRecSoon`,
first a whole rack, then its first shot) is gone for every match game but pool hockey. A board in view (`bgView`, `BG`) plays as the board you
play: the computer at the board's level plans each side's shot in slices of the frame (`BG_MS`, 6 ms a frame for all the boards together), holds
the aim a moment (`BG_AIM`), the shot is flown when struck (the game's own `sim`) and played by the clock, the rules judge it (`finish`), a pause
(`RUN_GAP`), the next shot; a game over (or past `recShots`) is held `HOLD_T` and a new one racked. Nothing is worked out ahead of what is shown.
Each board's games differ and repeat each visit: the planners' hand error, drawn from `Math.random`, is drawn while a background board plans from
`rng(board · 7919 + game · 104729 + 17)` (`bgSeeded`). The latest `BG_CAP` (48) boards are kept (and, since Dec 25, every board in view: Zoomed far out, the boards take
turns), and one out of view stops where it is. Checked by a
probe in 9-ball, 8-ball, straight pool, three-cushion, bowling and bumper pool: three boards' views read every 250 ms aim, run, rest and aim again,
their shots after the break different board from board, no page error. Not seen: a game played to its end and racked again, or on a device.

**The boards no one plays play games played ahead** (Nov 28: "The chess game gets it correct, why is pool more difficult", then "Let's try a
variety of pre pogramed pool games again"). As chess's boards play its baked self-play games, a pool board no one plays plays one of the games in
`POOL_GAMES`, written into the page by `node tools/bake-pool.mjs [games a level]`: for each of 9-ball, 8-ball, one-pocket, bank pool, straight
pool, three-cushion, bowling and bumper pool, two games at each level, the computer against itself (`bakeGame`, `matchAuto`'s loop) with its hand
error drawn from a seeded `rng`, at most 40 shots, 80 games and 1,927 shots in all, 201 KB of the page. Each shot is written as the table before
it (every ball's place to a thousandth, base 36; `s` sunk, `d` in the ditch) and the shot (angle to 10⁻⁴ rad, power to 0.1, tip to 0.001). A
board picks a game of its kind by its number (`phaseOf`) and a shot to begin at; at each shot it sets the table written (`tableOf`, from the
game's rack for the balls' colours, bumpers and lay), flies the shot written (the game's own `sim`, a few ms, one board's a frame or so: `BG_MS`),
plays it by the clock, then sets the next table written; after the last a hold and it begins again. Nothing is planned. The baker sets its table
to the rounded one and rounds its shot before flying it, so the boards fly exactly what was baked (first bakes without it: a thousandth of a ball
at the break grew to metres, 8–17% of balls ending 0.1 or more from the next table). Checked by `_debug.bakedCheck(key)`, every shot flown again
against the next table, balls on the table in both: 99% within 0.0007 of it in every game, 0.2–3.5% of balls still 0.1 or more off (the rules
moved none in a sample of 882; the cause not found), where a ball steps at the shot's end. A probe in 9-ball, three-cushion and bowling: three
boards aim, run and rest in different games. `bgView`'s live play stays for a game with none baked; pool hockey keeps its recording. Not seen on
a device, and a browser whose sines differ in the last digit plays a shot a little differently, the next table setting it right.

**The cut as a slope, and a tap on the minimap centres the board** (Nov 28: "show the slope not the angle on the target ball.  Taping the minimap
should center the current board"). `#tsCut` now says the cut's slope, not its angle: across over along where the white meets the ball, the line's
offset from the ball's middle over the run left of the line of centres (`cutOf`'s `slope`, |off| / √(rr² − off²)): 0 full on, 1 the half-ball hit,
growing without end toward a graze; two decimals (none past 10). A press on the minimap let go within `MAP_TAP_PX` (8) of where it came down puts
the board's middle where the view looks (`FIELD_WORLD.viewTo`), its turn, tilt and zoom kept; a drag still turns it. Checked by a probe in 9-ball:
aims giving 0, 0.228 read 0.00, 0.23 (the angle's tangent 0, 0.228); the view moved off the board left its middle 184 and 222 px from where the view
looks, a real click on the minimap put it at 0. `_debug.cutSlope`.

**A match shuts the row, and the dots become an × that stops it** (Nov 28: "For games like air hockey  when the game starts close the bottom
browser and replace the icon with the x icon to stop the game."). Pong, air hockey and squash say `running()` (the match on the board you are on
under way, `state === 'play'`) and take `stopGame()` (that board as it starts, `fresh`). The field watches `running` (every 150 ms, in
`bbMountDots`): when a game starts the bottom row is shut and the page wears `body.game-running`, which turns the upper-left dots into an × (title
"Stop the game"), shown even where the app has no row; a press on it asks `stopGame()`; when the game is no longer running (stopped, or over) the
dots come back. Another app joins by giving the two. Checked by a probe in air hockey: the row opened by a real click on the dots; a match begun
shut it and put the × at (16, 16); a real click on the × stopped the match and the dots came back; no page error. Not checked: Pong and squash
(the same two lines), or a phone.

**The power bar on the right, half as wide; a hold anywhere shows the spin** (Nov 28: "For pool games, always show the power bar on the right.
Make it half the width.    Long press shows the spin dial, not tap."). In trick shots and every game on its engine the velocity bar (`#tsPull`)
came by the finger after a hold and a pull (`pullStart`). Now it stands on the right, 16px in from the edge, centred top to bottom, 23px wide (was
46), shown whenever it is your shot (`ctlSync`: not while a shot runs, the computer's turn, the game over, pool hockey or the editor); press it,
pull down as hard as the shot and let go (its own handlers, unchanged). A press held `HOLD_MS` anywhere now shows the spin dial over the white,
the finger then setting the spin as before; it no longer needs to be within `SPIN_HIT_PX` of the white, and a hold no longer brings the bar.
Checked by a probe in 9-ball: the bar at the right edge, 23 × 230 px, on your shot; a real press held away from the white brought the spin dial; a
real pull down the bar shot (one shot, the bar gone while it ran); no page error.

**No whole-table button** (Nov 28: "Remove the bottom left full board icon"). The ▦ on the play pad in the lower left (`playActs`'s `view`, the
whole table from above, Nov 22) is gone from trick shots and every game on its engine: `playActs` gives nothing but the replay's buttons. The
minimap shows the table (a tap centres the board), and a pinch or the wheel still zooms; `wholeTable` stays for pool hockey, which is played from
over the whole table. Checked by a probe in 9-ball: the play pad with ▦ on main, no pad and no ▦ with the change; no page error.

**The replay's buttons on the bottom** (Nov 28: "The replay buttons should go on bottom"). ⏮ ⏸/⏵ ⏭ ⏹ were the play pad's (`playActs`, round
buttons at the foot); they are now chips in the games toolbar at the foot of the screen (`toolTiles`, `onToolTap`, as the block builder's tools
are), each press the same act (`onPlayAct`). The row's dots are still hidden while they are up: `playPadTick` now reads the `replay` mark on tool
tiles as on play acts (`pad-replay`). Checked by a probe in 9-ball: a shot by a real pull of the bar, the replay begun, the toolbar shows
⏮ ⏸ ⏭ ⏹ and no play pad, the dots hidden; a real click on ⏹ ended the replay and the chips went; no page error.

**The replay's buttons back on the play pad, and a replay shuts the row** (Nov 28: "Replay closes the bottom browser. Don't put the replay buttons
on the toolbar."). The note above is undone: ⏮ ⏸/⏵ ⏭ ⏹ are the play pad's again (`playActs`), centred at the foot (`pad-replay`), and not chips in
the toolbar. The play pad is hidden while the row is open, so a replay begun with the row up showed no buttons; beginning a replay (`onPlayAct`'s
`rp`, the menu's Replay) now shuts the row. Checked by a probe in 9-ball: the row opened by a real click on the dots, a shot played, the replay
begun: the row shut, the play pad showing ⏮⏸⏭⏹, no chips in the toolbar; a real click on ⏹ ended it; no page error.

**The row's × is the upper-left button; the bar wordless and easier to take** (Nov 28: "Remove the x from the bottom toolbar.    Don't hide the x
button on the upper left.   Remove the pull text.   Expand the pull bars hit zone"). With the row open the upper-left button (`#bbHandle`) is no
longer hidden: it shows an × in its ring and its press shuts the row, as it did; the row's own × (`#bbClose`) is gone. The power bar (`#tsPull`)
has no "pull" word, and a clear border 16px all round (`box-sizing: content-box`, the fill clipped to the bar inside it) takes the press: the bar
drawn as before, 23px wide 16px in from the right, its hit zone 55 × 262 px. (A slip on the way: the comment for the word's removal turned the rest
of its line, which put the inset and the bar on the page, into a comment; caught by the probe.) Checked by a probe in 9-ball: the row opened by a
real click on the dots, the × at (16, 16), a real click on it shut the row; the bar 55 × 262 px with no text; a real press 6px in from the hit
zone's left edge, outside the drawn bar, pulled down, shot; no page error.

**The × only for a running game; no focus box** (Nov 28: "Only show the x for games like air hockey.   Remove the buttons square selection box.").
With the row open the upper-left button keeps its dots (gold, as the open row's were) and its press still shuts the row; the × is only for a game
under way (`game-running`: Pong, air hockey, squash), as before. The row's own × stays gone. The square the browser drew round the button once
pressed (the focus outline, and a phone's tap highlight) is taken off it and off the menu's button. Checked by a probe in 9-ball: the row opened by
a real click, the button shown with its dots and no ×, focused with no outline, a second real click shut the row; no page error.

**The field's long press back; a round button for the spin dial** (Nov 28: "Restore the standard long press behavior in the pool games.  Add a
round dial button above the pull bar to show the spin dial."). Trick shots and every game on its engine no longer keep a still finger for
themselves (`keepsPress` taken off) or start a hold of their own (`HOLD_TM`, `pullStart`): a press held is the field's long press, as in other
games, and a press that moves still aims. The spin dial is shown by a round button above the power bar (`#tsSpinBtn`, `CTL.spinBtn`, ◎, 44px, the
menu button's round chip, 6px in from the right, 16px above the bar), shown with the bar on your shot; a press shows the dial over the white, again
puts it away (its rim gold while the dial is up); its presses are kept from the field as the play pad's are (mousedown and mouseup too, which the
first try let through, so the field took the press as a tap on the table and put the dial away). Checked by a probe in 9-ball: the button above the
bar; a real click showed the dial, a second put it away; a real 3 s hold on the table brought no dial; a real drag still turned the cue (0.087 rad);
no page error. In the headless renderer a frame can come later than `CTL_GONE` (1.2 s), so the probe reads the dial right after each click.

**The pull remembered, half at first; a tap on the table shoots** (Nov 28: "Default pull is 50%.   Save last pull value.   Tapping board pulls
default value."). The power bar's last pull that shot is kept (`PULL.f`, localStorage `trickshots.pull`; half the bar the first time) and the bar's
fill shows it while it rests. A tap on your table (`onCellTap`) now shoots at it (power 2 + 58 × the pull; 31 at half); with the spin dial up the
tap only puts the dial away, and a tap during a shot, on the computer's turn or with the rack over does what it did. Checked by a probe in 9-ball:
the bar half full at first; a tap on the table (`onCellTap` called, not a real touch) shot at power 31; a real 50 px pull shot at 14.5, saved 0.21
and left the bar at 21%; no page error.

**A ball drops into its pocket** (Nov 28: "Show a better animation for when a ball falls into a pocket."). A potted ball used to vanish in the frame
it went down. Now for `DROP_T` (0.5 s) after the moment the shot's record says it was potted (`s.sunk`, its time and pocket) it is still drawn
(`sinking`): from where it went down it slides into the pocket's middle while turning a little more than half a turn round it, shrinks to a third of
its size (`pos[i][3]`, which `itemsOf` scales the ball by) and sinks below the cloth, eased out, so it is seen to drop through. Bumper pool's
pockets are its own (`BP_POCK`); bowling's ditch is no pocket and is left as it was. Applied wherever a shot is played by the clock: yours and the
computer's (`liveView`), a replay (`rpView`), the boards no one plays (`bakedView`, `bgView`) and the recordings (`shownOf`). Checked by a probe in
9-ball: background boards sampled over a minute; the 5 into the corner pocket at (−10, 5) drawn curving in from (−9.37, 4.28), its size falling
0.97 → 0.49 and its height to −0.31 across the samples; no page error. Not looked at on a screen.

## Crowd pool (Nov 29)
Tom: "The pool engine is very realistic.   I wonder if we could create a scaled up version of that for more complicated situations", then
"Crowd tables" of the three offered, and "Yes, go ahead" to the plan. `CROWD_APP` (`TRICK_APP.crowd`), id `crowdpool`, an entry of `MATCH`
('crowd') after bumper pool.
- **The engine, scaled** (`pairs`, `pairsGrid`, `meet`, `CROWD_N` 40): every pair of balls was asked each substep whether it touched,
  n(n − 1)/2 questions. Above 40 balls the table is cut into cells a little wider than the widest pair reaches and a ball asks only its own cell
  and the eight round it, in the old order (i, then each j > i). Below 40 (every other game's rack) the loop is the one it was. Measured against
  `main` in the page: breaks of 45, 78, 105, 136 and 171 small balls gave the same frames, contacts, pots and final places to the last digit, and
  took 47–138% of the old loop's time, run to run (noisy; most of a flight is the per-ball work, not the pairs); 9-ball, straight pool, bowling and bumper pool
  shots flown the same, bit for bit. A hundred balls fly in 60–80 ms in the headless software renderer.
- **The rack** (`rackCr`): balls half a pool ball across (`CROWD_R`) and an eighth of its weight, `CROWD_ROWS` 9, 11, 13, 15, 17 rows (45, 66,
  91, 120, 153 balls at levels 1–5), the triangle's place, the white's place on the head string and each ball's colour (`face`, one of the
  fifteen, drawn as that ball: `itemsOf` uses `b.face || b.n`) the board's own. Each ball its own number `n`, so pots are counted one by one. The
  pockets are the table's: a small ball drops easily, and a crowd is cleared by breaking it up and driving through it.
- **The rules** (`crFinish`): you alone; every ball down a point; the white in a pocket back on the head spot and a shot more gone; `CROWD_SHOTS`
  14, 13, 12, 11, 10 shots by level; the shots out or the table clear ends it. Par (`CROWD_PAR`, a share of the rack) is what the computer's hand
  at the board's level sank, `crAuto` on three boards a level: 81% at level 2 (53–55 of 66), 69% at 3 (62–65 of 91), 72% at 4 (79–91 of 120),
  60% at 5 (85–95 of 153); set 0.85, 0.8, 0.7, 0.7, 0.6 (level 1 not measured, set above level 2's). Three stars at par or the table clear, two
  at three quarters of it, one below.
- **The computer** (`crPlanGen`, `crCands`) only measures par: ghost-ball pots for the likeliest balls (the ghost the white's and the small
  ball's radii away), the break into the middle of what is left and at the nearest ball, each at two powers, the most balls down kept.
- **The preview** (`pathItems`): with more than 40 balls the ways of every ball and the touches drew a blot over the rack; there the white's way
  is drawn and the ways of the balls it would put down. A ball's end ring is its own size (`b.r`; bowling's balls, 1.15 R, have rings that much
  larger now).
- **A board no one plays** (`crowdView`, `CR_VIEW`, 40 boards kept and all in view): its own break, flown once in the field's share of time and played again and
  again (planning shot after shot at a tenth of a second a flight would not fit the share).
- Checked (smoke part 5, "crowd pool", run alone): the rack sizes by level, unique numbers, the same board the same colours and another board
  other colours; three balls one shot, the white down two shots gone; the table clear three stars; one ball with the last shot one star; the
  title; a plan; a game played out; a board no one plays breaking its rack and moving; the real Space shoots. Looked at on a screen (headless):
  the rack and the aim, and after the break the balls spread with 13 of 66 down. Not played by hand on a phone.

## Domino chains (Dec 5)
Tom, in wander: "What kind of games could we create that could use lots of balls", then "Domino chains." It was built there first, as
`play-chain.html`, the same day; then "I never want games in wander" and "Yes" to building it here (wander's copy was taken out). `CHAIN_APP`
(`TRICK_APP.chain`), id `dominochains`, an entry of `MATCH` ('chain') after crowd pool, on the shared pool engine as it is (events on).
- **The puzzle:** one shot must set off every ball on the table, one after another, and the gold (the 1) must end in the pocket ringed in gold.
  Some balls stand where the board put them; the rest wait in the tray on the near rail's wood (`chnTrayAt`), sunk to the engine (`tray`,
  `mov`), drawn there (`liveView` draws a sunk `tray` ball). A drag on one (`claimsPan`, `onPan`) moves it where the finger is: onto the cloth
  where it is free of the others, and let go off the cloth it goes back to its place in the tray (`onPanEnd`). A tap on one shoots nothing. The
  reds (the bumper pool red, `face` 17) must not be touched. A try that fails says why in the title (`chnJudge`: the white down, a red touched,
  the gold up or in the wrong pocket, balls never moved, or balls still in the tray) and puts the balls back as you set them; success holds the
  table with the gold down, tap to play again. Stars by tries, par 2 (`starsOf`); best in `trickshots.best` under `dc:`. The shot is seen
  ahead one touch deep at levels 1–2 and only to the first ball at 3–5 (`CHN_SEE`).
- **A board is made from its pocket backwards** (`chnSeed`, wander's `genSeed` unchanged in its rules, made a generator that yields after
  every flight): the gold 6–20 balls from a corner pocket on a line into it, the ball before it where a cut (up to 35°, 4° less for each ball
  past three, not under 15°) sends the gold along that line, from its ghost ball back along the cut's line 3–10 balls (shorter the longer
  the chain), of 40 such places the one with the most room to the rails, and so on to the white; the reds off every line of the chain. The
  engine then plays it, the white's aim stepped 0.02° either side of the chain's own line out to 1°, at powers 40, 52, 60 (60, 50 for chains
  past four); a board is kept only if a shot passes the judge, so every board has a solution (`sol`). `chnMake` tries twelve seeds of the
  board's number and level, then four each of the shorter chains: in a probe a chain of seven failed all of the first eight seeds on one board
  of seven, every other came out in 0.3–5 s here (0.2–1.3 s for six).
- **Levels** (`CHN_SHAPE`, by the board's level 1–5): the chain 3, 4, 5, 6, 7 balls between the white and the gold, 1, 2, 2, 3, 4 of them in
  the tray, 0, 1, 2, 3, 5 reds.
- **On the workers** (`chnSoon`, `chnNext`): the generator is in an ON THE WORKERS TOO block, so a board is made on a worker (`chainId`), the
  board you are on first and the others while a worker is left for the boards' flights; where there are no workers it runs here, a slice of
  the boards' share a frame (`URGENT_MS` for the board you are on). A board waiting shows its bare table. 400 boards kept (`CHN`), not kept
  between visits. In the page 27 boards were made in 15 s on the workers.
- **A board no one plays** shows its own solution, every ball where it was made and the shot it was kept by, flown once and played again
  (`crowdView`, which now takes an entry's `show(idx)`: crowd pool's own break otherwise).
- **A board left resets** (Dec 5: "When I move to another board, the old board does not reset to auto play", then "All pool games do this"):
  see "A board left plays itself again" under the pool engine below; Domino chains was the first.
- **Tested** (part 5, "domino chains"): a board made at every level, a tray ball dragged onto the cloth through the pan hooks and back, a try
  with the tray full missed and put back, the board's solution three stars at the second try, a board no one plays flying its solution. Not
  tested with a real finger on the canvas.

## Bagatelle (Dec 6), taken out the same day
Tom: "Let's focus on the pool engine.   What games  could we do with tilt", then "Build bagatelle" (#374): nine balls shot one at a time up a
table tilted toward the player, through pins (the engine's noses) into cups valued 10 to 100. Then: "Remove this game.   What I want is a tilt
game with lots of balls rolling around and holes to fall in.   This game has no tilt and only one ball." The tilt was fixed, not the player's,
and there was one ball at a time. Taken out whole (`BAGATELLE_APP`, `MATCH.bag`, its block, its flight on the workers, its check); kept, as the
tilt table uses them: `holePts(B)` (the holes a game's balls drop into, from an entry's `holes(B)`), a ball with `cup` drawn lying in its hole
in `liveView`, and `crowdView` flying a loop entry's shot with the entry's own `m.sim` and `m.wsim`. Two things it found about the engine
on a slope stand for any game that plays one: the engine runs a shot while any ball is pulled by the slope, held against something or not,
so a ball at rest against a pin or a rail never ends a flown shot; and a ball over a hole drops in at any speed.

## Bagatelle again (Dec 13), taken out the same day
Tom: "Bagatelle game.   heard of it", "table in games", "many balls with player tilt" (#420): 12 to 24 balls let onto a board tilted toward its
near end through pins (the engine's noses, put on the table inside `ttFrame`) into nine cups worth 10 to 100, each taking one ball, the
player's tilt added across and along it. Then "switch the default so it falls to the bottom of the screen" (#421, the way down read from the
camera) and "it still rotates the board upside down" (#422: `wholeTable` turns a real-time game's view half round from the app's
`frameYaw`, so bagatelle kept the app's heading there). Then: "the tilt table game is correct.   remove Bagatelle." Taken out whole
(`MATCH.bag`, `BAGATELLE_APP`, its block, the `pins` in `ttFrame`, its drawing, the id `bagatelle`), `games.html` as it stood before #420.
Kept, as the lesson: the tilt table's game is the one Tom wants; and a real-time table game whose board has an up and a down meets
`wholeTable`'s half turn.

## The tilt table (Dec 6)
The game asked for in bagatelle's place: `TILTTABLE_APP` (`TRICK_APP.tilt`), id `tilttable`, an entry of `MATCH` ('tilt', `rt: true`) after domino
chains, played in real time as pool hockey is: the engine's own `own` and `pairs` a tick a frame (`ttFrame`), its `SLOPE` set to the tilt you
hold, on a table with the board's holes (`withTable({ pockets: … })`, each hole's radius set to the board's). The engine copy is untouched.
- **You tilt it**: a press or drag on the table tips it toward the finger, steeper the farther from the middle (`ttAim`; at a rail's middle
  `TT_MAX`, 0.06, a share: the downhill pull on a ball is G times it, about 6.6 units a second each second once rolling); it stays as you leave
  it, and a press near the middle (within 8% of the way to the rail) levels it. Gold dots from the middle point downhill, longer the steeper.
  Pool hockey's hooks were made the entry's: `live(g)` (hockey's `hkLive` where there is none), `aim(g, u, v, xy)` (`hkAim`), and its goal
  mouths are drawn only for the key `hockey`.
- **Lots of balls**: 10, 14, 18, 24, 30 by level (`TT_N`), scattered where the board's number puts them (`rackTilt`), clear of the holes and of
  each other, numbered 1 up and dressed as the 1–15 in turn (`face`). They knock into each other and come off the cushions as the engine has it.
- **Holes**: 8, 7, 6, 6, 5 by level (`TT_H`), at least 3 apart, 1.4 in from the rails, a ball's middle dropping within 0.5, 0.46, 0.42, 0.39,
  0.36 (`TT_R`; a ball's radius is 0.45). A ball down lies in its hole (`cup`). All down is the board cleared (`ttDone`): three stars at par or
  better, two at half again, one slower; best in `trickshots.best` under `tt:`. The clock starts at your first press.
- **Sized by trying it**: with holes 0.75 to 0.55 and `TT_MAX` 0.12 the steady hand cleared level 1 in 4 s and level 5 in 13–15: at that tilt
  every ball crosses the table in about a second and drops into whatever hole it meets. Halved tilt and ball-sized holes: 5–8 s and 17–22.
- **Par** (`TT_PAR` 20, 25, 30, 45, 50 s) is twice the steady hand's mean, rounded up to 5 s: the steady hand (`ttBot`) takes the ball nearest
  its nearest hole and tilts to roll it in at a speed that falls as it nears (at most 4, 0.6 + 1.2 × the distance), looking again every
  `TT_LOOK` 0.35 s and holding its tilt between; it reads every ball's place and speed exactly, which a player does not, hence the doubling. Six
  boards a level: 9 8 7 8 6 8 s, 15 8 10 13 11 11, 13 12 13 16 16 15, 26 23 17 16 22 18, 32 25 21 29 23 19.
- **A board no one plays** shows the steady hand clearing it (`ttRecGen`, at most `TT_REC_T` 40 s, held 1.5 s cleared), a recording played
  again as pool hockey's is; a ball down leaves it (`shownOf` now draws no ball where a recording's frame has none).
- **Tested** (part 5, "tilt table"): the holes and balls by level, apart; the full tilt rolls the balls downhill and a level table lets them stop;
  a ball rolled over a hole drops and lies in it; the steady hand clears boards at levels 1, 3 and 5; all down inside par is three stars; a real
  mouse drag on the board, from the middle toward the far rail, starts the clock and tilts it that way; a board no one plays is a recording. In a
  probe on a 1000 × 760 window the balls ran to the low corner under the gold dots and lay in their holes. Not tried with a real finger. Part 5 run whole: the tilt table's check passed; the one failure was
  "pool: the shot seen as far as the aim reaches", which fails alike on `main` (see bagatelle's note above in this file's history, #374).

**The table tipped, and the device's own tilt** (Dec 6: "Add the option to use the devices tilt if available.    Can you change the table itself to
show the tilt?").
- *The table drawn tipped* (`tiltItems`, at the end of `itemsOf` while the board you are on is tilted): a cloth slab of its own (a `tsBox`
  LX × LZ, under the board's own level picture until the table tips) and every piece on it, cushions, frame, holes, balls, the downhill dots,
  are raised and turned as one tabletop turned about the line across the way down: a piece at p from the middle stands (d·p)·sin θ lower, d the
  way down; a flat piece turned by the same turn (composed with its own `rot`, or its `yaw` made one), a ball only raised (its turn is its roll).
  The whole raised by what its low edge drops, so it rests on the level picture at its lowest edge and rises from there. Drawn `TT_SHOW` (2.5)
  times as steep as it is played: at full tilt 8.5° against 3.4°, which would hardly show. The items' `lift` and `rot` are the field's own (Oct 9,
  Oct 22), so nothing in the field changed. A board no one plays is drawn level.
- *The device* (`TTD`, `ttdRead`, `ttdSet`): on a touch device with `DeviceOrientationEvent` the menu has "Tilt with the device: on/off" and
  "Level the device here". On, it asks leave where the browser wants it (`DeviceOrientationEvent.requestPermission`, iOS, from the press on the
  menu item; refused, it stays off), takes the way the device is held as level, and from each reading: its tip from level (gamma across, beta
  up the screen, turned by `screen.orientation.angle` for landscape) is a way on the screen, made the table's by the camera's right and facing
  (`camera.matrixWorld`, the world's x and z running to the table's −x and −z), as steep as `TT_MAX` at 20° (`TTD_FULL`), level within 1.5°. The
  first reading starts the clock as a first press does; a press on the table still tilts it until the device moves again. Kept between visits
  (`tilttable.device`), turned on again at load where no leave is needed. In a probe (a phone's window, readings sent as events): level at the
  zero, the right edge 15° down tilting the table 0.045 toward the screen's right, the top raised 15° tilting it 0.045 toward the player.
- *Tested* (part 5, "tilt table"): the far end of a table tipped toward it stands lower and its flat pieces turned, a ball only raised; the
  device's tilt (leave given) level at the zero and its right edge down tilting the table toward the screen's right, starting the clock. In a
  probe on a phone's window the slab stood tipped, its near edge up and the balls in the low far corner. Not tried on a real phone.

**A hole takes one ball** (Dec 6: "Once a ball falls in a hole,  no more balls can fall in that hole."). The ball that drops sits in the hole and
fills it: it is no longer sunk to the engine but a fixed ball (`fixed`, `hx`, `hz`; the engine's `TRAP` puts it back on the hole each tick and
stills it, as bumper pool's bumpers are held), so the others knock against it; the hole is left out of the table the engine is given
(`ttOpen`, the holes no ball sits in), and within a tick its radius is set to 0 the moment a ball drops, so no second ball drops into it in the
same tick. Drawn sitting low in its hole (`TT_SIT`, 0.35 of a radius; to the others it is a whole ball), the hole's ring gold. So the goal is
every hole filled, more balls than holes: holes 6, 8, 10, 12, 14 by level (were 8, 7, 6, 6, 5), at least 2.6 apart, smaller farther out (a
ball's middle dropping within 0.46 down to 0.32). The steady hand now fills them in 7 5 7 8 7 7 s at level 1, 6 11 7 8 9 5, 10 8 10 5 8 7,
5 8 8 8 8 10, 15 11 10 8 11 8 at level 5 (with the first hole counts, 5 to 9, it took 2 to 9 s at every level: a table of balls finds a few holes
by itself), so par, twice its mean rounded up to 5 s, is 15, 20, 20, 20, 25 s. Part 5's check adds a second ball rolled at a filled hole: it
meets the ball in it, stays up, and the ball in the hole does not move. Part 5 run: the aim check passed (3, 1, 2, 3) and every clause of the tilt table's
but its own spacing (written 3 apart; the holes are 2.6 apart now), corrected after.

**The aim's sight read from before the touch** (Dec 6: "Fix the failing aim."). Part 5's "pool: the shot seen as far as the aim reaches" had
failed since the event engine became the default (Dec 5): three balls in a line, the aim of 0.1° saw two contacts, not three. At each contact
`aimSightAt` read the way the balls came together from frame `k`, the nearest the touch, and the one before; the event engine's frames fell
just after the touch (0.42 of a frame), the struck ball already moving, and a near-full hit (its true cosine 0.99) read as 0.64, the doubt
passed on near doubled. It now reads from the last frame at or before the touch (`floor(t·hz)`) and the one before: on both engines 3, 1, 2, 3
contacts in sight at 1°, 0.3°, 0.1° (the tick's had been 3, 1, 2, 3 already; the cuts each a little later). `useEvents` is in the pool apps'
debug for the checks.

**The far boards still** (Dec 6: "the current board and immediate boards around the current board work great, every other board in the
horizon is flashing and not drawing smoothly"). A tilt table no one plays shows a recording of the steady hand (`nineRecSoon`, as pool hockey's
boards do), and only `NINE_REC_CAP` (30) were kept: with more boards in view, each new recording pushed out the oldest, a board still on the
screen, which fell back to its rack, was recorded again (24 to 40 s of thirty balls) and pushed another out, so the boards past the thirty
flashed between rack and game and the page spent every frame recording; each frame a board waited it also scattered its balls afresh
(`rackTilt`, up to 20,000 tries). Now:
- a recording used in the last second is never pushed out: with all those kept in view, a board past them holds still at its rack and begins
  no recording until one is left behind (`nineRecSoon`, `R.used`; pool hockey's boards too);
- an entry may keep more (`recCap`): the tilt table 120; its recordings 24 s at most (were 40);
- a board's rack is worked out once and kept (`TT_RACKS`, 400), each caller handed a copy.
In a probe zoomed out over the field (1000 × 700, 20 s): before, 109 recordings made and 79 pushed out while in view; after, 100 made and none
pushed out. The software renderer's frame times were alike (its frames take a second or more either way); on a phone's GPU the saving is
the recordings no longer made over and over. The smoke test was not run.

- **More balls** (Dec 13: "add more balls to  tilt game. and adjust the number in difficult level"): `TT_N` 16, 22, 30, 38, 48 by level (it
  was 10, 14, 18, 24, 30), the holes as they were. With more balls a ball is nearer a hole, so the steady hand clears a board sooner: on 20
  boards a level (3, 10, 17, …) its mean was 4.9, 5.4, 5.5, 5.8, 6.6 s (the slowest 8.2 to 10.9 s), none failing; par, twice the mean rounded
  up to 5 s, is now 10, 15, 15, 15, 15 s (`TT_PAR`; it was 15, 20, 20, 20, 25). The farther rings are harder by their holes (more and smaller),
  not by a longer par. Measured with one headless probe of `ttAuto`; no page error. Not run: the smoke test (part 5's tilt table checks).

- **Two sizes** (Dec 13, later: "adjust balls to two sizes, only the smaller size fits in the whole"): every other ball is small (`TT_SMALL`,
  0.7 of a ball across, 0.343 of its weight), and only a small ball drops into a hole. A big ball (`big`) rides over a hole's mouth:
  `ttFrame`'s `TRAP` holds it, while its middle is over an open hole, at 0.3 of its radius above the cloth, the height at which the engine
  does not ask for a drop (the engine untouched). The steady hand rolls only the small ones. Half the balls are small, so there are always
  more small balls than holes (at level 5, 24 for 14). Gravity wells' balls stay one size. Measured with one headless probe: a big ball
  rolled straight across an open hole stays out, a small one drops; the steady hand on 20 boards a level averaged 6.9, 9.5, 9.0, 10.0,
  11.6 s and missed one board at level 4 and one at 5 within 240 s (a hole kept by big balls), so par is 15, 20, 20, 25, 25 s (`TT_PAR`).
  No page error. Not run: the smoke test.
- **Still in the corner** (Dec 13: "when I stop tilting the board, and balls are resting in the corner, I still see minor motion"). The
  table stays as you leave it (a lifted finger keeps the tilt), so the heap in the low corner is held by the slope, and it never settled:
  every few seconds it burst, balls jumping up to 1.4 a frame. The cause was the engine's cushion: the pushes between balls drove a corner
  ball into the cushion a little each tick, its exact-contact branch stepped it back only v·h, and when it stopped closing it was taken out
  to touching in one tick, up to half a ball, into its neighbour. Fixed in wander's `pool-engine.js` (a ball found deeper in a cushion than
  the tick could take it is put out to touching before Han's impulse) and copied here verbatim. Measured on wander's copy of the table: on
  five boards held tilted, the largest move a frame from 10 to 30 s is now 2e-4 to 2e-2 (0.14 to 1.4 before), and levelled the heap is
  still within two seconds. No reference shot reaches the new line, and the scale test stays bit for bit. Not run: the smoke test.

## Gravity wells (Dec 6)
Tom, of the tilt table: "Seems like we could use this to explore gravity", then, of three ways put (wells under the cloth, balls pulling on one
another, a physics test in wander), "build gravity wells as its own game". `GRAVITYWELLS_APP` (`TRICK_APP.wells`), id `gravitywells`, an entry of
`MATCH` ('wells', `rt: true`) on the tilt table's own machinery, not a copy: its layout, rack, frame, steady hand, clock, recordings, tipped
drawing and device tilt all take a kind (`ttLayout(idx, lv, kind)`, `rackTilt(idx, lv, kind)`, a ball's `tk: 'w'`, `ttRecGen(idx, kind)`,
`ttAuto(…, kind)`), with best scores under `gw:`.
- **The wells** (`ttLayout`, `GW_W` 1, 2, 2, 3, 3 by level, at least 6 apart, 3 in from the ends and 2.4 from the sides): masses under the
  cloth, the rubber sheet's picture: the cloth about a well h = −A/√(r² + ε²), ε = `GW_EPS` 1.4. Each tick (`ttFrame`) a ball's centre is
  kicked by G·(−∇h) (`gwPull`), a softened inverse square (Plummer's); the cloth's grip turns the kick into rolling as it does the tilt's, so a
  rolling ball feels 5/7 of it. A is set so the deepest pull, 2A/(3√3 ε²) at r = ε/√2, is `GW_K` (0.55 to 0.92 by level) of the steepest tilt
  (`GW_A`): the tilt can always carry a ball out, only just on the farthest boards. The engine copy is untouched.
- **The goal** is the tilt table's: every hole filled, a hole takes one ball; holes 5 to 9 (`GW_H`), at least 2.4 from a well's middle;
  balls 10 to 18 (`GW_N`), none started within 2 of a well's middle.
- **Drawn** as dents: seven discs about each well's middle, from 3.2 ε across to 0.3 ε, darker toward the middle (`tsWell`, a disc of its
  own: the dots' `tsDot` is a 12-sided disc as thick as 2% of its size, so a large one stood taller than the smaller darker ones on it and hid
  them, and the outline showed its sides); the holes and the downhill dots drawn over them. The minimap shows the dents.
- **The steady hand** leans against the wells' pull at the ball it steers (`ttBotNow` subtracts `gwPull`); it filled six boards a level in
  10 3 5 5 7 4 s, 7 7 5 6 6 10, 8 9 9 8 10 9, 9 12 8 8 11 9, 5 8 12 11 13 10: par twice its mean, rounded up to 5 s, 15, 15, 20, 20, 20 s
  (`GW_PAR`).
- **Measured in a probe**: the steepest pull at level 5 0.92 of the steepest tilt; a ball let go 3 from a well's middle with 1.5 across swung
  through it, its distance 3, 2.9, 2.2, 1.3, 1.9, 1.4, 2.3, 0.6, 2.4, 0.6 a second apart; the full tilt away carried a ball at the middle 12.5
  out, to the rail.
- **What it shows and does not**: balls curve round the dents, swing through them, settle at their bottoms. It is the analogy as it is: the
  pull of a dented sheet on a rolling ball is not quite the inverse square (the 5/7, the softening, the sheet's slope not small near the middle),
  so its orbits precess and are not Kepler's ellipses; nothing here claims they are.
- **Tested** (part 5, "gravity wells"): wells and holes by level, the holes clear of the wells; the steepest pull under the steepest tilt; a
  ball swinging through a well; the full tilt carrying one out; the steady hand filling every hole at levels 1, 3 and 5; a real drag starting
  the clock; a board no one plays a recording. Not tried with a real finger or phone.

## Zero-g pool (Nov 29)
Tom: "What about a 3d situation", then "Zero-g cube" of three offered (a cube with no gravity, a stacked rack under gravity, a bowl). `ZEROG_APP`,
id `zerogpool`, an app of its own (not an entry of trick shots' `MATCH`: its table, its view and its aiming are all three-dimensional), before
EDIT KIT.
- **The engine** (`zgSim`, `zgMeet`, `zgPairs`): balls `{ n, x, y, z, vx, vy, vz, r, m }` in a cube of side 8 (`ZG_H` 4), no gravity, so nothing
  rolls and there is no spin: a ball flies straight, meets another as smooth spheres meet (the push along the line of centres, `ZG_E` 0.95 of the
  closing speed given back), comes off a wall (`ZG_EW` 0.82), and the air slows it (`ZG_DRAG` 0.45 of its speed a second and `ZG_SLOW` 0.35 units
  a second), so a shot ends in four or five seconds. Eight steps a frame at 60 Hz. The pockets are the cube's eight corners: a ball whose centre
  comes within the level's reach of a corner point drops there. In Node, warm: a flight of 10 balls 3 ms, 35 balls 16 ms, 56 balls 31 ms, 84
  balls 81 ms (a cell grid, as crowd pool's, was slower than every pair with a quick test on x and y at these counts, so it is left off,
  `ZG_GRID` 400). A head-on hit hands the white's speed on.
- **The rack** (`rackOf`): a pyramid of 3, 3, 4, 4, 5 layers (10, 10, 20, 20, 35 balls) by level, the pockets' reach 1.3, 1.1, 1.2, 1.05, 1.1;
  the pyramid turned and moved, the white's place and the colours by the board's number. 56 balls was tried and left out: the steady player
  needed more than 60 shots.
- **Aiming**: a tap on a ball aims at it, into the corner most open to it (`zgCands`: the white at its ghost, the line to the ghost clear, the cut
  not under 0.35), or straight at it; a tap on the white shoots. The ring at the foot: ◀ ▶ ▲ ▼ nudge the aim (also the arrow keys), − + the power
  (4–24), ⦿ shoots (also Space). Taps are told apart by projecting each ball to the screen at the last pointer's place (`pickAt`, `LASTPT`, the
  app's own pointerup listener, so the field's tap call is unchanged). The shot is seen ahead: the white's way to its second touch, the first
  ball's way, the corner it would put a ball in lit gold, and dots behind the white as many as the power. Each ball's shadow on the cube's floor
  says how high it floats.
- **Rules**: every ball down one fewer; the white in a corner back to its start, two shots for that one; at three times par the board is over
  with no stars. Three stars at par or under, two within one and a half par, one for clearing it.
- **Par** (`PAR_K`, shots a ball): the steady player (`planGen`: the six likeliest pots at two powers, the most down kept, then an aim error of
  0.012) cleared six boards a level in 1.23, 1.30, 1.27, 1.35, 1.29 shots a ball (12, 13, 25, 27, 45 shots), so par 1.25, 1.3, 1.3, 1.35, 1.3 of
  the balls. The pockets' size moved it less than the count of balls does.
- **The view** (`fitCube`, 3D Tetris's `fitPit` for the cube): the whole cube between the top's rings and the foot's buttons, opening at 58°;
  the cube is 0.72 of the board, so the board in front does not stand over it.
- **A board no one plays** (`bgOf`): the steady player, a shot at a time, planned in the boards' share (`BOARD_KIT.budget(8)`).
- Checked (smoke part 5, "zero-g pool", run alone): the racks, a head-on hit, a glancing first touch, a corner pocket, the white down two shots,
  the cube cleared three stars, out of shots none, the steady player clearing a board, a board no one plays reaching a flight, and real clicks
  starting the board, aiming at a ball and shooting the white. Looked at on a screen (headless): the cube, the aim, a shot in flight. Not
  played by hand, nor on a phone; no sounds yet.
- **Sounds** (Nov 29: "Add sounds to zero-g pool"): made in the browser as trick shots' are (`knock`: a burst of noise through a band and a short
  tone under it), each as loud as its impact: the cue's tap (by the power), ball on ball (by the closing speed, the engine's contacts carrying
  it), a ball off the glass (a thin high ring, 2.9 and 4.4 kHz, the walls now carrying their closing speed `v`), a ball leaving by a corner (a
  knock falling from 320 to 90 Hz), and four rising notes when a cube is cleared with a star. Heard only on the board being played, as its shot is
  drawn (`soundsTo`: the shot's touches between the last frame drawn and this), at most four ball sounds and three glass sounds a frame, so a
  break into the pyramid is a clatter. The menu's Sound (`zerog.sound`) switches them; `heard` counts them. Checked (smoke part 5, run alone):
  the real shot of the zero-g check heard as the cue, four balls and three walls. Not listened to by a person.
- **Watched, not played** (Nov 29: "Do this 3d game as a  computer simulation , just let the player watch the games."): every board, the one
  brought in too, is the steady player's (`bgOf`): it plans in the boards' share, shows its aim (1.6 s on the board brought in, `AIM_SEEN`; 0.9 s
  elsewhere): the white's way, the first ball's way and the corner lit gold. Then it shoots, and once the cube is clear (or out of shots) it holds
  the end for 3 s and racks the board's next game (`G.game`; the rack made from the board's number and the game's, `rackOf(idx, lv, game)`). The
  board brought in is heard; its title says the level, the balls, the game and how the computer is doing against par, and the foot shows Game,
  Shots, Left and Par. The player's part is gone: the taps that aimed and shot, the ring's aim and power buttons, the keys, `GAMES`,
  `pickAt`, the best scores; a tap on the board brought in does nothing. Checked (smoke part 5, run alone): the racks, another rack each game,
  the engine's three cases, the rules, a cleared board; the board brought in seen aiming (its dots drawn), shooting and heard (the cue, 7 balls,
  4 walls); a real click on it changing nothing. Looked at on a screen (headless): the aim on the watched board, the corner lit gold.
- **Every board moving** (Nov 29: "There is very little activity, most boards don't move"): measured over the field, zoomed out (76 boards drawn,
  headless, 3.3 frames a second), not one shot was played in 40 s. Only 60 boards' games were kept (`BG`), the oldest made dropped first, and with
  more than 60 drawn each frame's new boards pushed out the ones drawn a moment before, which began again from their racks the next frame: none
  ever got as far as a shot. Now a board is moved to the back of `BG` each time it is drawn, so only boards no longer drawn are dropped, up to
  `BG_CAP` 600. And a board not brought in plans lite (`planGen(g, true)`): the likeliest pot by the geometry alone (`zgCands`), no flights
  tried, so a shot costs one flight, and it waits less while it shows no aim (`AIM_BG` 0.3 s, `REST_BG` 0.25 s; the board brought in keeps its
  1.6 s aim, its rest, and the full planner). Measured the same way: 37 shots in 40 s with the keeping fixed, 117 with the lite planner, and over
  60 s 495 shots with 54% of the boards in flight at any moment. On a phone's or a desktop's GPU the frames are many times more, so more.
- **No readout** (Nov 29: "Remove the read out on bottom."): the board brought in no longer shows Game, Shots, Left and Par at the foot
  (`footStats` gone); its title still says how its game goes.
- **The look of training** (Nov 29: "This looks to me like a nice visual of simulation training.   More of a fun visual of ai training for
  example.", "it did not need to be real training, just look real", then "Add the glow and the flash, and various speeds."). Nothing learns:
  - *The glow* (`glowOf`, `glowColor`): each cube's edges are lit (unlit kind `zgGlow`) by how its board is doing: the mean of its last five
    games' marks (`G.hist`: par over shots for a cube cleared, at most 1.3; a quarter of the share sunk for one not) with the game under way's pace
    (balls down a shot against par's) counted in; from red (half par's pace) through amber to green (par or better), in eleven steps so the
    frame's pieces are kept per colour (`FRAME_ITEMS`). A board not yet seen to play keeps the glass's pale blue.
  - *The flash* (`endGame`, `FLASH_T` 0.9 s): when a game ends the cube fills with light and fades in four steps (`zgFlash0`–`3`: an item has
    no opacity of its own), swelling a little, green for a cube cleared, red for one out of shots; then the next rack.
  - *Speeds* (`SPEEDS`, `speedOf`): each board plays at its own pace by its number, ½, ¾, 1, 1½, 2 or 2½ times, its flights and its waits
    alike (the board brought in too, heard at its speed), so the field never moves in step.
  Probed (headless, 44 boards drawn, 90 s): speeds 0.5 ×3, 0.75 ×7, 1 ×15, 1.5 ×6, 2 ×8, 2.5 ×5; every board glowing within 65 s, ten shades at
  once; the first games ended at 75 s, 16 flashes by 90 s. Smoke part 5's zero-g check (run alone) checks the colours at four marks, a
  cleared game's flash and mark, and six speeds.
- **No trigonometry** (Nov 29: "Does this use any trig", then "Yes.   People lean on trig to much, let's keep pushing non-trig."): the rack is
  turned by a half-slope (`rackOf`: ((1 − t²)/(1 + t²), 2t/(1 + t²)), a half turn more the pair negated) and the white placed by a plain fraction;
  `cos` and `sin` were called once per rack. Counted in the page with `Math`'s functions wrapped: three whole games (87 shots, every shot planned)
  0 trig calls, 500 racks 0. What is left is the camera fit (`fitCube`, the view's heading and tilt). The account, with the field's and the
  pool engine's counts, is `docs/notes-no-trig.md`.
- **Boards played on the other cores** (Nov 29: "How can we draw boards on there own core?", then "Yes, start with zero-g pool"). The drawing
  stays one renderer (one scene, one instanced draw a kind across every board; a canvas or core per board would break the one view, and a browser
  allows some 16 WebGL contexts). What moved is a board's work: planning its shot and flying it run in workers (`ZW`, `ZW_N` =
  `hardwareConcurrency` − 1, at most 6), each made from the engine's own text between `// >>> ZERO-G ENGINE` and `// <<< end of ZERO-G ENGINE`
  (`zgWorkerSrc`; the planner made a function of the balls alone for it, `zgPlanGen`, `zgNearest`, `zgRng`). A board asks once (`zgAsk`: its
  balls, its pockets' reach, lite or full, a seed for the hand's error), goes on drawing, and plays back the flight it is handed (the frames'
  buffers transferred, not copied). A board plans in full while a worker is free and lite when every worker is busy; the board brought in never
  waits. A worker that fails or cannot be made (`ZW.failed`) puts every board back on the page's own share, as before. No shared memory: GitHub
  Pages cannot send the headers it needs.
  Measured (headless, 4 cores, so 3 workers; the software renderer draws on the same cores): a worker's plan and flight are the page's to the bit,
  full and lite. The boards' work on the page's own thread (`cellItems`, ms a second) 4 and 5 against 16 and 18 on `main` (44 and 170 boards):
  about 70% less. Shots, boards in flight and frames a second were level within this machine's noise (runs of the same build differed by up to
  a half), so no gain there is claimed; on a machine with a GPU the cores the software renderer took are the workers'. With workers taken away
  the field played on on the page's own share (93 shots on 24 boards in 20 s). Smoke part 5's zero-g check (run alone) adds: workers made, and a
  worker's flight the page's to the bit.

### The pool games' boards on the other cores (29 Nov 2026)

Tom: "Yes, do the other pool games next" (after zero-g pool's boards went to workers). The boards no one plays in 9-ball, 8-ball,
one-pocket, bank pool, straight pool and crowd pool now fly the shot they show on trick shots' own workers (`workerSrc`, the engine's text up to
IN THE FIELD), not on the page. A MATCH entry marked `wsim` asks `simAsk(args, cb)` (the least busy worker, `SIMS` the waiting callbacks, a
worker's error answering them all with null); `bakedView` and `crowdView` send the ask when a board starts aiming and show the cue until the
reply comes (`G.ask`, `G.ws`), and fly on the page as before when there are no workers. The workers number one fewer than the machine's cores,
2 to 6 (`WK_N`, 2 before). A worker's flight is the page's own to the bit (a 9-ball break of 274 frames, crowd pool's 67-ball break with 16 down).
Measured headless: the page's time on 9-ball's background boards 17 → 9 ms a second; crowd pool's (one break a board) 4 → 4.

Not moved: bowling, bumper pool and three-cushion (and pool hockey), whose sims (`simB`, `simBp`, `simC`) sit below IN THE FIELD, so the workers'
text does not hold them; moving them means putting them above that line, which must stay kit-free.

Tested: part 5's pool checks. A new check flies a 9-ball and a crowd break on a worker against the page (bit for bit) and counts the boards'
shots flown there; crowd pool's "a board no one plays" check now waits between looks for the reply. Part 5's whole-table, behind-the-white
and replay checks fail on `main` too and still do.

Then (29 Nov, "Merge and continue") three-cushion, bowling and bumper pool too. Their flights wrap the engine in a few pieces below IN THE FIELD
(`noPock` and `simC`, the ditch's constants and `simB`, bumper pool's constants and `simBpOn`); those pieces are marked
`// >>> ON THE WORKERS TOO` … `// <<< end of ON THE WORKERS TOO` and `workerSrc` adds them after the engine's text, so the line itself still has
nothing of a kit above it. A marked piece may use only names above the line. Bumper pool's bumpers are laid out by the board's level (`levelAt`,
the kit's), so the page works them out and hands them in with the shot (`simBp` is now `simBpOn(…, bpPostsOf(B))`); a `wsim` that is a function
names the worker's flight (`simC`, `simB`, `simBpOn`) and what more to hand in. Pool hockey is stepped live and stays on the page.
A worker's flight is the page's own to the bit for all three. Measured headless, the page's time on their boards a second: bowling 31 → 12 ms,
bumper pool 34 → 8, three-cushion 10 → 8. Tested: part 5's pool section (the worker check now flies the three), part 7 (bowling, bumper pool) whole.

**Part 5's three stale pool checks brought up to date** (29 Nov 2026, "Fix failure checks"). Each failed on `main` because the page had moved on, not
because something was broken:
- *The whole table and back* pressed the play pad's ▦, which went on Nov 28 ("Remove the bottom left full board icon"). It now checks there is no
  button on the play pad outside a replay; the levels' search it also held (level 5 looks at more shots, a rack played out has a winner) is unchanged.
- *Behind the white* asked for the view from where it stood, but a game already opens behind the white, so the zoom could not come down. It now
  first raises the view over the whole table (`viewTo`, tilted 68°, turned a quarter), then asks: tilted 40°, on the shot's line, low, the white low in the middle.
- *The replay* expected ▦ on the pad before and after, and a game with no shots in its log; the game holds shots from the checks before it. It now
  expects the pad empty and the log to grow.
Tested: part 5's pool section, every check passing. Nothing in `games.html` changed.

**Trick shots' smoke check brought up to the controls as they are** (29 Nov 2026, "Fix the bottom row and trick shot"). The check had failed on
`main` since the Nov 27–28 changes, because it drove the controls they replaced; the game was right each time:
- *A drag* turned the cue onto the finger's line; since Nov 27 ("Roatating the cue stick is to fast.") it turns by `TURN_GAIN`, a third, of the
  finger's turn about the white. The check now wants the aim it had plus a third of the drag's turn, and the view turned to look along it.
- *A tap* on the white, and one on the cloth, changed nothing; since Nov 28 ("Tapping board pulls default value.") a tap on the table shoots at
  the pull kept. Each now has to shoot, and the table is put back as it was before the next step (its balls, counts and history: a shot that
  solves the challenge is not undone by `undo`).
- *A press held* by the white brought the spin dial; since Nov 28 ("Restore the standard long press behavior in the pool games.  Add a round dial
  button above the pull bar") it is the field's long press. The check now wants a 1.5 s hold to bring no dial, shoot nothing and leave the aim;
  the ◎ button (`#tsSpinBtn`) to bring the dial over the white; a click on the dial up and right to strike the white high and right.
- *The velocity bar* came by the finger on a hold; it stands on the right on your shot since Nov 28. The check now presses the bar itself and pulls
  it down: one shot, the bar gone while it runs.
Tested: part 5's trick shots check, passing.

**Zero-g pool: into the pocket** (30 Nov 2026, "Add an animation to zero-g  balls falling in the pocket"). A ball a corner caught vanished the frame
after. Now for `SINK_T` (0.45 s of the shot's own time) it slides from where it was caught into the corner point, smoothly in and out, shrinking to
nothing (faster at the end), and the corner glows gold while it swallows it (`sinking`, called from `itemsOf` while a shot plays, on every board).
Its place and size are straight blends, no turn worked out. A shot lasts until its last ball is swallowed (`animEnd`), so one that drops as all else
comes to rest is not cut short; the shot's frames are unchanged, so the rules see the same shot. Checked by a probe: a 9 into corner 6 at 3.37 s drawn
at its full 0.076 just before, 0.060 at 0.05 s, 0.023 at 0.2 s, gone by 0.4 s with the corner still gold, and nothing at 0.5 s; no page error.

**Zero-g pool: into the pocket, heard** (30 Nov 2026, "Add sounds for the ball falling in the pocket"). The corner's sound was one dull knock as it
caught the ball. Now it follows the fall drawn for it (`SINK_T` of the shot's time, `SINK_T`/speed seconds): air drawn in (a band of noise that
swells and slides from 1.1 kHz down to 160 Hz, a faint whistle falling under it), then as the ball is swallowed a hollow thunk falling away and two
small clicks, the ball settling. `knock` takes two more settings for it (`f1`, the band's slide; `swell`, the noise rising before it fades), the
other sounds unchanged. Checked: part 5's zero-g check, a board brought in shooting and heard; the sound itself not listened to here.

**Gas lab, a new app** (30 Nov 2026: "Seems to me that this demo could be a playground to visualize many 3d phenomenon", then "New app, start with
the gas and mixing"). `GASLAB_APP`, id `gaslab`, made in zero-g pool's closure (`const [ZEROG_APP, GASLAB_APP] = …`), so the cube, the glass,
the framing (`fitCube`) and the drawing (`frameItems`, `UV`, `K`) are shared, not copied. Even boards a gas, odd boards mixing; the level by ring
(its own Difficulty, `gaslab.level`) sets 60, 100, 150, 200 or 260 balls. Perfectly elastic balls (`glStep`: every ball moved, the walls turning
them back, the touching pairs found in a grid of cells a ball across and their velocities along the line of centres exchanged), no drag, no
pockets: the energy never changes. Watched only, as zero-g pool's boards are, each stepped to now in the boards' share of the frame (`GL_MS`).
- *The gas*: every ball starts at one speed in a random direction (a point even in a cube kept inside the ball, made a unit: no turn worked out),
  coloured by its speed against the rms speed (blue slow, white, red fast). A histogram of speeds stands in front of the cube with Maxwell's law
  for the same energy over it in gold dots; the title gives temperature and pressure (momentum given the glass a second, over its area). It starts
  again after 60 s.
- *Mixing*: red in the left half, blue in the right, slower (0.35 against the gas's 3, or they mix in 3 s), and a gold bar for how mixed: the
  entropy of mixing over 2 × 2 × 2 cells as a share of the most (4 × 4 × 4 left two balls a cell and the measure stayed low and jumped about). It
  starts again 4 s after passing 85%.
Measured: 20 s of a 150-ball gas computed in 73 ms; the energy kept to rounding; after 20 s 0.607 of the speeds below the rms speed, Maxwell's 0.608;
mixing 0 → 0.98 in a minute at level 3. Part 5's "gas lab" check holds those. Next on the list (not built): Brownian motion, a granular gas cooling
into clumps, gravity, molecules on springs.

**Gas lab: Brownian motion and a granular gas cooling** (30 Nov 2026, "1 2" of what came next). The boards go round four experiments by their
number (`GL_KINDS`: gas, mixing, Brownian, cooling). The balls now have a size and a mass each (`rad`, `mass`) and a touch can lose energy (`S.e`);
`glMeet` pushes a pair apart by their masses and gives back `S.e` of the closing speed.
- *Brownian motion*: one ball five times the others' radius (125 times their mass) at rest in a gas, its way a gold trail (`S.trail`). Measured at
  level 3: it walked 0.8 and was 0.46 from its start at 10 s, 5.9 and 4.5 at 40 s, 11.5 and 4.6 at 80 s (the glass stops it), its speed about 0.19
  against the gas's 3, the energy kept to rounding.
- *Cooling*: each touch between balls gives back half its closing speed (`GL_COOL_E`), a touch slower than 0.05 whole ("inelastic collapse"
  avoided), coloured against the speed it started at, a gold bar for the energy left. Clumping needs a dense gas: at radius 0.16 to 0.4 and the gas's
  counts, giving back 0.6 to 0.9, the share of balls in clumps (three others within 0.12 of their surface, `glClumped`) stayed under 0.1 for a
  minute: they cooled evenly. With 300 to 500 balls of radius 0.35 (`GL_COOL_N`, `GL_COOL_R`) it grows: at 45 s 0.05 at level 1, 0.15 at level
  3, 0.25 at level 5 (from 0.02 to 0.08), the energy down to 2–6% in the first 5 s. Modest: clusters in three dimensions want thousands of balls.
  It starts again after 45 s.
Part 5's gas lab check holds them (the gas and mixing checks moved to boards 4 and 5, which are still a gas and mixing).

**Gas lab: a wall that moves, and Gas lab heard** (30 Nov 2026, "1 2" of what came next again: "A wall that moves (the gas laws)" and
"Sound for Gas lab"). A fifth experiment; the boards go round five by their number (`GL_KINDS[idx % 5]`).
- **A wall that moves** (`'piston'`, `glWall`, `glWallU`): the cube's +x wall is a gold plate (`glPlate`) sliding in at a steady speed until the
  box is 40% of its volume, then out again, 30 s each way (`GL_PIST_T`), starting again after two strokes in and out. A ball meeting it comes
  back as from a still wall seen from the wall, vx = 2u − vx: the gas warms as it is squeezed and cools as it is let out, the balls coloured
  by speed against the speed they started at, a gold bar on the floor the volume. The pressure is now the push over the glass's area through
  the time (`S.pushA`), the piston's box shorter along x. Poisson's law (T·V^(2/3) kept) gives 1.84× at 40% of the box, 1.92× for the room the
  balls' centres have; measured 2.04–2.16× at 40% and 1.05–1.11× back at the start: the wall warms only the speeds along x and the touches
  share them out over seconds, so the squeeze is not wholly reversible. A 15 s stroke gave 2.08× and 1.18× back; bigger balls (radius 0.25,
  0.35) came back to 1.05×, 1.02× but warmed more (2.3×, 2.9×), a dense gas. So 30 s, the wall at 0.16 a second against the balls' 3.
- **Heard** (`GSND`, Gas lab's own Sound in the menu; zero-g pool's `knock`, whose `audio` now takes the switch to obey): on the board brought
  in only, the glass ticks as balls meet it (`S.hits`, `S.hitV` counted in `glStep`; GL_TICK of the hits, at most three a frame, as loud and
  as bright as the mean impact speed), so the patter thickens as the pressure rises and dies as a granular gas cools; mixing boards chime
  every 2.5 s, the note rising two octaves from 0% to 100% mixed, a fifth above it; the heavy Brownian ball thuds when it meets the glass.
  `glHeard` counts them.
Part 5's gas lab check: the kinds `gas,mix,brown,cool,piston`; the gas and mixing checks on boards 10 and 11 (still a gas and mixing); the
piston at 40% of the volume, warmed between 1.75 and 2.3×, back between 0.95 and 1.2×, every ball before the plate; a tick, a chime and a thud
heard, and the Sound item in the menu. Run alone it passes (2.16×, 1.11×).

**Gravity lab, a new app** (30 Nov 2026: "Create a new application for gravity"). `GRAVITY_APP`, id `gravity`, made in zero-g pool's closure
beside Gas lab (`const [ZEROG_APP, GASLAB_APP, GRAVITY_APP] = …`): the cube's frame and floor, `UV`, `fitCube`, framing, shadows, nothing copied.
Bodies pull one another by Newton's law (G = 1), stepped by leapfrog with the pull softened over `S.eps`; massive bodies first (`nm`), test
grains after them, pulled and pulling nothing (`gvAccel`). No glass: what leaves the cube goes on and is not drawn. Five experiments by the
board's number (`GV_KINDS[idx % 5]`), the level by its ring setting how many bodies (`GVL`, Easy/Normal/Hard):
- **Kepler** (2 to 6 planets): each planet's period timed once round the sun (`gvWatch`, its angle in its own orbit's plane), a from its
  energy; the title gives T²·GM/(4π²a³), Kepler's third law's 1 for every orbit. Measured 1.000 to 1.004 at level 5 over 40 s. At first the
  planets were a thousandth of the sun with eccentricities to 0.25: neighbouring orbits crossed and it read 0.95 to 1.02; now a
  hundred-thousandth, eccentricities 0.02 to 0.1.
- **A double star** (equal stars, eccentricity 0.1 to 0.5 by level, a ring of 150 to 350 grains from 1.1 to 3.8 separations): grains stirred more
  than a quarter off their circle turn red (`gvStirred`, `gvStir`); the title gives the share and how far out it reaches. Over a minute: at 0.1 a
  fifth to a third within 1.5 separations, at 0.5 nearly all within 1.5 and half or more to 2, none past 2.5 (Holman and Wiegert, 1999). The ring
  is not torn away in a minute, only stirred: clearing takes far longer.
- **Three bodies**, by level: Lagrange's triangle (equal masses, unstable, nudged 10⁻⁴ so it breaks in a few turns), the figure eight, the
  butterfly and the moth (Šuvakov and Dmitrašinović's initial conditions, `GV_SD`, each stepped one period from the start when first made,
  `gvSDfit`, which scales it to the cube and gives its period 10 s; back within 0.003 to 0.025 of where it began), and Burrau's Pythagorean
  problem (masses 3, 4, 5 at rest). Stepped finer as two come close (a share `fineK` of the time they take to meet, `gvH`); the Pythagorean
  problem needs 0.001 of it: at 0.025 its energy went 250% off and it threw a body out at the wrong time, at 0.008 and 0.003 at other times,
  at 0.001 energy kept to 10⁻⁵ and the body thrown out after t ≈ 60 of its units (45 s here), as Szebehely and Peters found (1967). About
  5 ms of stepping a second of it.
- **Collapse** (60 to 250 bodies at rest in a ball): the virial ratio 2K/|W| 0, 0.49 at 2 s, 1.62 at the bounce (4 s), then 1.0 to 1.1.
- **Two galaxies** (two cores of mass 10 starting at apocentre 5 apart, pericentre 1.1, each with a disc of 100 to 300 grains, the second
  tipped 57°): none of the stars past twice the disc's radius at first, a third of them after the pass (8 s). Restarts after two passes.
The boards restart: Kepler 240 s, the double star 90, the triangle 60, Burrau 75, collapse 45, the galaxies 18; the periodic three-body orbits
run on. Part 5's gravity lab check holds all of the above; run alone it passes.

**Gravity lab: the column and the lens** (30 Nov 2026: "Add the column and lens ideas to Gravity lab", after wander's *Reads and Writes*
§7, "Gravity on the stage, in one account"). Two more experiments; the boards go round seven (`GV_KINDS[idx % 7]`). Neither steps anything:
the probe and the source move by the clock and what they show is worked out from that (`gcProbe`, `glzSource`/`glzTrace`), the board brought
in about 16 times a second, the others 4.
- **The column** (`GC_BODIES` by level: a ball, a hollow shell, a cube, a rod, two balls, of even density, drawn as a mist; the probe to and
  fro through it): the pull summed over 3,000 directions even over the sphere (`GC_DIR`), each G·ρ·(4π/N)·(the chord of matter along it)
  (`gcChord`, `gcColumnPull`), a gold arrow, beside Newton's (`gcNewton`: exactly for the round parts, mass by mass over a grid of 36 a side
  for a box), a white one. Measured at eight places along the way: within 0.3% for the ball and the two balls, 0.5% the shell, 1% the cube,
  3.6% the rod (its grid coarse inside a thin thing); inside the shell both 0 to four places, each column met by its equal opposite. A fan of
  28 directions in the probe's level is drawn out to the cube's edge, gold where it runs through matter.
- **The lens** (the eye at the top, the lens's plane halfway down, the source on the floor; `GLZ_RE` 1.3): every point of a 90 × 90 grid on
  the lens's plane traced from the eye to the floor, s = 2ξ − H·α(ξ), and lit in the source's colour where it lands on it (`glzMap`,
  `glzPaint`); the lit patches counted are the images (8-neighbour; at 4-neighbour with a smaller source the ring broke into 16). By level: a
  point mass, 40 masses inside the ring, two masses, a point mass before a two-coloured galaxy, 30 masses wider than the ring before it.
  Measured: the source behind the mass, one ring at radius 1.30 (the cluster inside it the same 1.30); off the line, two images. The title
  gives the source's offset in ring radii and the arcs seen, and for the point mass Paczyński's brightening.
Part 5's gravity check gained a second line holding these. Run alone it passes.

**Gravity lab: clumping** (30 Nov 2026: "Is gravity a organizer", then "Add the Jeans clumping experiment"). An eighth experiment
(`'jeans'`, `gjNew`, `gjClumped`, `gjItems`; the boards go round eight). 100 to 300 equal bodies (`GJ_N`, total mass `GJ_M` 6) spread evenly
through the cube with a normal spread of speeds, in a box that wraps round (`S.per`: positions wrapped after each drift, each pair pulled by
the nearest copy in `gvAccel` and `gvEnergy`), so an endless even gas with no middle. The speeds are set so the Jeans length is half the box:
it breaks into clumps that merge, each body coloured blue to gold by how crowded it is (5 or more others where an even spread would have 0.3 of
one, `gjNear`), and warms as they bind (negative heat capacity). Measured: 0% in clumps at the start, 30–50% by 10–30 s, 8 to 12 times as
warm, energy kept to 10⁻⁴; the same gas three times as warm (Jeans length 1.5 boxes) 0% after 30 s. The first try (Jeans length a quarter of
the box, mass 20, 120 to 360 bodies) clumped within 5 s and grew 35 times as warm; and a fixed crowding radius (0.45) undercounted the small
boards' clumps (each body heavier, fewer to a clump), so the radius now goes with the count. About 125 ms of stepping a second at 300 bodies.
Part 5's gravity check gained a third line; run alone it passes.

**Gravity lab: the real sky** (30 Nov 2026: "This is a very good playground.", then "Real work presets"). A ninth experiment (`'real'`,
`grNew`, `GR_SYS`), real systems by the level: the Earth and the Moon with a geostationary satellite; the inner planets; Jupiter's four great
moons; the outer planets; TRAPPIST-1. Each body set on its orbit from its elements (a, e, i, Ω, ω, the mean longitude; Kepler's equation by
Newton's method; the ecliptic the cube's level), its mass a share of the middle body's, and left to Newton. The only number given the clock is
the middle body's GM, from the farthest body's period, so it takes 24 s (`GR_TARGET`); every other period is the physics', timed once round
(`gvWatch`, as Kepler's) and set beside the real one in the title, with how much real time a second here is. Distances to scale, sizes not;
the planets' phases are not today's, said in the title. Jupiter's moons set in their Laplace resonance, TRAPPIST-1's planets in their chain.
Measured over 26 s: every period within 0.15% of the real one but the outer planets (Saturn 0.76% short: Jupiter's pull), energy kept to 10⁻⁶,
Laplace's angle 179°. The clock was first set from the list's last body, which for the Earth is the satellite: the Moon then took 24 days a
second and never came round; now it is the farthest. Part 5's gravity check gained a fourth line; run alone with the other three, all pass.

**Gravity lab: resonances, tides and a slingshot** (30 Nov 2026: "What's next", then "2 3 4"). Three more experiments; the boards go round
twelve. `grPlace` (a body on its orbit from its elements) and `grCentre` (the whole's centre of mass at rest) are now the real sky's and these.
- **Resonances** (`rsNew`, `rsCount`, `rsWatch`): 1 Jupiter's Trojans (50 grains 60° ahead and behind, spread ±20°), 2 a hundred with Saturn,
  3 Neptune and Pluto set in their 3:2 lock (Pluto's mean longitude from 3λP − 2λN − ϖP = 180°), 4 and 5 bodies on Pluto-like orbits half in
  the lock and half out of it. Measured over 60 s: the Trojans 49 to 50 of 50 still 30°–100° ahead or behind; Pluto's nearest to Neptune 21.6 AU
  (the real least, over the lock's long swing, about 17); within 4 AU of Neptune 0 of 20 locked bodies, 14 of 20 not.
- **Tides** (`rcNew`, `rcTogether`, `rcLim`): a moon of 150 grains (mass 0.6, radius 0.2) about a planet of 30, at 1.25, 1.1, 1, 0.85 and 0.6
  times its limit. The limit is measured: where the planet's reach (the Hill radius) equals the moon's radius, the moon came apart at any
  distance the cube holds; at 3 and 3.5 times that it held (73%, 79% after 30 s), at 2.5 and 2 it did not (under 3%): its grains swing well
  past its radius. So the limit is 2.8 times (`RC_HOLD`). A first moon a fifth as heavy came apart everywhere. The moon's middle is followed by
  the grains together last time (`S.inMoon`), not by a place: found by place, it was lost between the check's snapshots and read as torn.
  Measured: 78% together after 40 s at 1.25, 70% at 1, none at 0.85 by 40 s, none at 0.6 by 10 s.
- **A slingshot** (`slNew`, `slWatch`): a Sun of 40, a planet of 1.6 on a circle, a probe set at its nearest point to the planet (behind it,
  ahead, over its pole, closer, closer and slower) and the whole stepped back 0.55 s to begin. Each speed is read as if taken at one place
  (against the Sun, the speed its energy about the Sun gives at the planet's distance; against the planet, far from it), because the probe
  climbs the Sun's pull as it passes and read plainly the climb hid the gain (behind the planet, 6.24 in and 6.05 out). Measured: behind
  4.30 → 6.95 against the Sun, ahead 6.78 → 4.56, against the planet within 6% (the Sun's pull across the pass). Played at 0.3 speed.
Part 5's gravity check gained a fifth line; run alone with the other four, all pass.

**Gas lab and Gravity lab: which experiment** (1 Dec 2026: "What's next", then "1 2", the second "a way to pick an experiment"). The menu's
"Experiment" in each lab (`labPick`, shared by both: `GPICK`, `GVPICK`) goes round its experiments and back to "all, by the board" a press at a
time; on one, every board shows that experiment, each at its own level and seed (`kindOf(idx)` in `glNew` and `gvNew`), so the boards still
differ; on "all", each board its own by its number, as before. It changes what the boards show, never the view. Remembered in localStorage
(`gaslab.experiment`, `gravity.experiment`). Part 5's check presses it twice in Gravity lab (a double star on all 25 boards about the one in
view, against twelve experiments on "all") and in Gas lab (mixing), and back to "all"; run alone it passes.

**Charge lab, a third lab** (1 Dec 2026: "What's next", then "A third lab"). `CHARGE_APP`, id `charge`, in zero-g pool's closure beside Gas lab
and Gravity lab (`const [ZEROG_APP, GASLAB_APP, GRAVITY_APP, CHARGE_APP] = …`), its Experiment picker the labs' `labPick`. Charges by Coulomb's
law (k = 1) and the Lorentz force, stepped by Boris's method (`chStep`: half the electric kick, the magnetic turn as an exact rotation, the
other half), finer where the field turns a charge fast (`chH`: a tenth of a radian a step). Six experiments:
- **A crystal** (64 to 216 ions with hard cores, 1/r⁹ in the energy, cooling by a drag, in the glass): like neighbours fall to 0, opposite ones
  climb to 2.8 to 3.7 over 150 s against a perfect block of rock salt of as many ions, 4.5 to 5 (`chBlockN`): it sets in pieces of rock salt,
  stuck, as salt cooled fast does; a drag of 0.1 for 0.25 did not change it. Neighbours counted to 1.45 cores (the lattice's spacing is 1.17
  cores, pulled in by the Madelung sum). The title first compared with rock salt's bulk (6) and Madelung's −1.55 a pair, unfair to a cluster.
- **Field lines** (`chLines`): 14 a unit of charge from each positive charge, stepped along the field to a negative one or out of the cube;
  test charges, heavily slowed, ride them. The dipole's: 13 of 18 end on a charge (the rest leave the cube to come round outside it); two like
  charges' none.
- **A magnetic field**: the cyclotron period 1.048 against 2πm/qB = 1.047; E × B drift 0.2999 for + and − against E/B = 0.30, measured
  between guiding centres (`chGc`: between the charges themselves the circling's own swing read 0.27 and 0.33); a magnetic bottle
  (`chBottle`, div-free, 4.1× at its ends) holding 0.90 and 0.95 of 120 and 60 against the loss cone's 0.868, within one to two standard errors.
- **A conductor** (`chShape`: a charge reaching the surface stays on it): every charge at the surface, the field at the middle 0.002 of the
  field just outside; twelve on a sphere reach Thomson's least, 49.1653 against 49.165 (with a drag of 3 they had crept only to 49.38 in
  60 s; now 0.5); a cube's corners hold 8–11% of the charge on 6% of its surface, a rod's ends 30% on 18%.
- **Rutherford's foil**: fired from 16 off and counted there (from the cube's side, 3.8 off, the slowest beam's share past 90° read 21.6%
  against 26.7%, the nucleus's push not yet small): 2.7% against 2.4%, 7.4–7.7% against 7.7%, 24.3% against 26.7%, within the counts' scatter.
- **Earth's belts** (the dipole with its moment south, as the Earth's): every + charge drifts west and every − east (12 and 12, 16 and 16); the
  dipole was first the wrong way round, which swaps them.
Part 5's check holds all of these.

**The labs on their own core** (1 Dec 2026: "What's next", then "2", workers for the labs' physics). Gas lab's, Gravity lab's and Charge lab's
boards are stepped in a worker (LABS ON THEIR OWN CORE, `LABW`, `labWorkerSrc`), as zero-g pool's shots are planned in its: one worker for
all three, made from the page's own text, the zero-g engine, the cube's drawing (`// >>> LAB DRAWING`) and the labs between their marks
(`// >>> LABS:` … `// <<< end of LABS`), after stand-ins for what the worker does not have (a level and a kind are sent, no sound, no menu).
Nothing outside those marks may be used inside them except in a function the worker never calls. To that end: `glNew`/`gvNew`/`chNew` take the
kind (a restart keeps it), each lab's title is a function of its state (`glTitle`, `gvTitle`, `chTitle`), and `glAdvance` returns the time it
stepped and no longer plays the sounds itself. Once a frame the page sends the boards it asked for; the worker steps them (the board brought in
first, then those served longest ago, within 14 ms: all a field's boards made at once held the first answer back for seconds, a cooling gas's
500 balls each) and sends back each board's pieces packed nine numbers a piece in a Float32Array, handed over, with its title when asked, and
for Gas lab's board brought in what it heard, which the page plays (`W.ear`). A worker that fails puts the labs back on the page as before.
Measured with the probe's default view (the page's time in the labs' `cellItems` a frame, the worker's then the page's own): Gas lab 0.27 against
47.6 ms, Gravity lab 0.05 against 58.9, Charge lab 0.12 against 13.2, and Charge lab drew 46 frames in 6 s against 30. Part 5 checks that each lab
is answered by the worker, its pieces and title arrive, and Gas lab's board brought in is heard.

### Zoomed far out, the boards take turns (Dec 25)

"yes, fix the 9-ball zoom-out problem". Zoomed far out in 9-ball the page all but stopped, and its memory climbed about 2 GB a minute until the
browser killed it; it had stopped part 1's last check (far boards) from ending.

Why: some 440 boards over 50 px were in view and `BG` kept 48. Each board asked for pushed out one asked for a moment before, so every one of them
was made afresh every frame, and each, being new, asked the workers for its shot at once. Nearly every answer was for a board already thrown away, and
the answers came back faster than the page could take them in. None of those boards ever played. 9-ball, 8-ball, one-pocket, bank pool, straight pool,
three-cushion, bowling and bumper pool had it so; flock pool, Opposites, dark table and Encore had it by asking for the choice of each board's shot
(`PICKED`, 200 kept); crowd pool, stack pool, weak spot and burst pool asked for little but never played past the 40th board; pool golf and domino chains
sorted some 400 waiting boards again for each of 400 boards (`aheadOf`).

Now, for all of them, above `aheadOf` in the trick shots' code:
- **a board in view is never pushed out** (`keepSeen`): the caps are for the boards left behind, not asked for in 1.5 s and three frames;
- **a board asks only when it can be seen to move and only a few at a time** (`boardAsk`): one under 50 px, which holds still, shows its table with
  its shot aimed and asks nothing; the workers have at most three asks each in hand, six for a board of 200 px or more, so the near ones do not
  wait behind the far. A board told no stands with its cue on the ball and asks again;
- **the flights kept are under 64 MB** (`airMB`; a crowd pool break is half a megabyte): past that, boards left behind lose theirs first, and a
  board that has played its break through gives it up to one that waits, so that all of them play in the end;
- a flight comes back from a worker as two arrays and not some 550 (`pack`, `unpack`), and the numbers in it are the same to the bit;
- `aheadOf` sorts only when a worker is free to take the first in the line.

Measured headless at 1280×800, zoomed right out for 20 s (this machine draws in software, a frame or three a second, so only the columns between
themselves mean anything): the page's time in the boards a frame, the shots asked for, and the page's memory at the end.

| | before | | | after | | |
|---|---|---|---|---|---|---|
| 9-ball | 74 ms | 8,125 | 1,378 MB | 12 ms | 329 | 433 MB |
| 8-ball | 94 | 5,659 | 1,125 | 19 | 262 | 436 |
| straight pool | 92 | 5,248 | 1,045 | 34 | 259 | 444 |
| one-pocket | 75 | 5,712 | 1,130 | 16 | 257 | 446 |
| bank pool | 65 | 5,686 | 1,057 | 23 | 273 | 414 |
| three-cushion | no answer in 15 s | | 1,980 | 12 | 398 | 406 |
| bowling | 107 | 3,630 | 1,026 | 24 | 216 | 374 |
| bumper pool | 55 | 4,842 | 1,092 | 17 | 257 | 382 |
| dark table | 49 | 1,458 | 646 | 31 | 303 | 553 |
| pool golf | 164 | 50 | 561 | 12 | 52 | 516 |
| domino chains | 79 | 19 | 596 | 20 | 19 | 558 |

Every shot asked for is answered and used, and between 25 and 106 boards were playing when looked at. Over a minute 9-ball stayed between 410 and 520 MB. Flock
pool and Opposites still take 160 to 260 ms a frame for the first twenty seconds, while some 600 boards are laid out (flock pool's had been 590 ms and
3,786 asks waiting by the half minute; it is 39 ms by then, and none waiting). Crowd pool, stack pool and weak spot cost **more** than they did, because their
boards play where they stood still: stack pool's page did 0.7 s of its own work in 20 s, against 0.4.

Checked in part 5 (far boards take turns), in a game of each kind (9-ball, crowd pool, Opposites): 130 boards asked for every frame ask for nothing at 40 px;
at 100 px each is the same board from first to last and every one plays; never more in the workers' hands than the turns allow; and once left they are
let go. It fails on five broken copies (boards in view pushed out, no limit on the asks, small boards asking, boards never let go, a
played break never given up). The 64 MB itself is not checked, only that boards past it get their turn. By a probe: 9-ball and flock pool zoomed right out
and back in, the table you play ready and the far ones let go. Not seen on a phone. Not looked into:
the trick shots' own recordings (`REC_CAP`, 300) when more than 300 of its boards are in view.

### More bodies: a tree, a mesh and a pool of workers (1 Dec 2026)
"5", from the list of what next: "More bodies. With the physics off the page, a tree method (Barnes–Hut) could take the collapse, clumping and
galaxy boards from hundreds of bodies to thousands." Gravity lab's pull is now worked out three ways (`gvAccel`): every pair summed under 300
bodies (and when `S.fine` asks for it); Barnes and Hut's tree (1986) at 300 or more (`gvTreeAccel`: an octree, a cube taken whole by its centre of
mass when its width is under 0.75 of its distance, a leaf of up to a few bodies summed exactly); and, for clumping's box that wraps round, a mesh
(`gvPMAccel`, the particle–mesh method of Hockney and Eastwood: masses shared onto a 32³ grid, the pull solved by a fast Fourier transform with the
mean taken out, Jeans's swindle, and read back from the grid). The tree was tried first in the wrapping box and gave no gain: nearly every cube there
straddles the nearest-copy boundary and has to be opened. The labs' worker is a pool now (`LABW`, up to four, one fewer than the cores), boards
shared among them by number.
The counts: collapse 200, 350, 500, 750, 1,000 by level (was 60 to 250), stepped 80 times a second; galaxies 300 to 1,500 stars a disc; clumping
400 to 2,000 (was 100 to 300), 40 steps a second. Measured in node, in milliseconds of work per simulated second: collapse 10, 101, 185, 298 at 200,
500, 750, 1,000; clumping 160 to 183 at every count (the mesh's cost is the grid's); galaxies 19 at 1,500 a disc. What the boards show is kept:
the collapse bounces with the virial ratio 1.43 to 1.61 and settles at 1.0 (200) and 1.16 to 1.23 (500 to 1,000), the same, 1.15 to 1.21, with every
pair summed, so the softening's and not the tree's; its energy kept to 1.6%. Clumping goes from even to 29–39% clumped by 30 s at 400, 1,000 and
2,000, its warm control still even; its energy drifts 6–14% over 30 s as clumps reach a cell's size (the mesh's known weakness), so part 5's bound
on it went from 1% to 20%. Part 5 also checks the tree's pulls against every pair's for the 750-body collapse (under 3% apart), the mesh's pull of
one mass falling as 1/r² near it (1.014, 0.986, 0.934 at 1, 1.5 and 2: the box's copies pull back the farther out), and that the pool has its workers. A first run found the pool choosing its worker from a board's key as a number, when the key is "c_r": it now goes by column and row.

### A pixel's worth on a far board, and the near pull summed (TreePM) (1 Dec 2026)
"What's next", then "1 2": far boards drawn more cheaply, and the clumping box's pull made right below a grid cell.
- **Far boards.** Measured zoomed out over Gravity lab, the small dots (`gvDot`) reached the field's 48,000 a kind by the middle distance
  (67,000 asked for at zoom 600, 118,000 at 900), and every board past them stood with no dots at all. Two changes: a board under 200 px
  across (not the one brought in) has its bodies of one kind and colour that fall in one 2-pixel square drawn as one, at the first one's
  place, as large as their areas added (`labThin`, A PIXEL'S WORTH ON A SMALL BOARD, in the labs, so the workers do it); and Gravity lab
  gives its small dots room for 240,000 (`itemCaps`). At zoom 900 the dots asked for came to 66,000 drawn of 114,000 merged from, under the new
  room. Every pixel with a body still has one; above 200 px every body is its own piece. The frame and glass are untouched. (CLAUDE.md's
  "every board on the screen has all its pieces at any size" is kept in this sense: bodies a board's pixel cannot tell apart are one piece.)
- **TreePM.** On the mesh alone (THE MESH) a clump that shrank to a cell lost its pull finer than a cell. The pull is now split by a Gaussian
  one cell wide: the mesh carries the far part (each wave times e^(−k²rs²), the cloud in cell's blur divided back out, the slope taken from the
  waves), and pairs nearer than 4.5 rs are summed exactly with erfc(r/2rs) + (r/rs√π)e^(−r²/4rs²), found through cells as wide as that reach,
  the two factors from a table. One mass's pull against Newton's at 0.15 to 1.2 (under a cell and past it) within 5% (1.25 cells: 3%, but
  the energy drifted twice as much); the energy over 30 s 4% of the start's (was 6–14%), half a percent of the warmed gas's motion (the gas
  starts with next to no energy of position, so part 5 now reads it both ways: under 10% and under 1%). Halving or quartering the step did not
  change the drift: it is the split's, not the step's. The cost is about three times the mesh's: 23 ms a step for 2,000 clumped bodies
  (five transforms 9 ms, the near pairs most of the rest), 550 to 1,000 ms of work a simulated second at 400 to 2,000 bodies, carried by the
  workers.

### A spiral galaxy (1 Dec 2026)
"What's next", then "1": "A spiral galaxy. With a tree, one disc of 2,000 stars that pull on each other can grow spiral arms and a central
bar by itself." Gravity lab's thirteenth experiment (`spiral`, A SPIRAL GALAXY, `spNew`, `spArms`, `spItems`): 1,000 to 2,000 stars by the
level in one disc, e^(−r/Rd), all pulling on each other through the tree, in a fixed logarithmic halo (`S.halo`, `gvHalo`, its potential in
`gvEnergy`), each star on its circle at the speed its measured pull asks (less the asymmetric drift) and stirred as Toomre's Q of 1 asks. The
level sets the disc's share of the pull at 2.2 Rd, 25% to 75%; every disc is scaled to turn once in 6 s at that radius and starts again after
four turns (24 s). Drawn: the stars bright where they crowd above their ring's mean on a smoothed polar grid (the arms), the bulge gold.
What it does, measured on three boards each: smooth at the start (the pattern above the counting noise 0.02–0.05); by 6 s the heavy disc
(75%) 2-fold at 0.24–0.51 with a bar of 0.29–0.51, and the light disc (25%) strongest at 5 or 6 fold with no bar; the middle discs two or
three trailing arms by the second turn. Tried and taken out: Q 1.3 (arms barely above the noise), and a cooling to keep the arms coming
(Sellwood and Carlberg's gas, eased toward circles over two turns: cooled to circles the heavy disc fell into clumps and flung its stars
out; cooled only back to its starting stir, the light disc clumped); without it the arms heat the disc and fade in three or four turns, which
is what star-only discs do (Sellwood, 2011), hence the restart. Its cost: 200 to 600 ms of work a simulated second (1,000 to 2,000 stars at
80 steps a second). Part 5 checks the start smooth, the heavy disc's two arms and bar and the light disc's many arms and no bar at 6 s on
three boards, and the title.

### A lab's board alone, full screen (1 Dec 2026)
"Double click a labs board to show it alone wth full screen." The three labs set `soloOnDouble`, the field's ONE BOARD, ALONE, FULL SCREEN
(`docs/field.md`): a double click shows the board by itself over the whole page, turned by a drag, nearer by the wheel or two fingers, shut by a
double click, Escape or ×. Its pieces are asked at the screen's size, so a thousand-body board shows every body (A PIXEL'S WORTH does not apply).
Then (1 Dec 2026, "Is the box needed in full screen mode", then "Yes, remove it for gravity and charge"): shown alone, Gravity lab and Charge lab
leave out their box (its edges, floor and glass; `soloItems`, `noBox`), since nothing in them touches it, and draw what has flown out of it
out to three times its size (`LAB_SOLO`, which `gvIn` reads, set in the worker around the board's pieces); the shadows stay, on a faint floor
grid of the view's own (`soloFloor`). Gas lab keeps its box: its balls bounce off it, its wall moves, its bars stand on its floor. The view is
now fitted to how far the pieces reach from the middle (the shadows left out). Part 5's check sees Gas lab in its box and the other two without.

## The pool engine, wander's, shared (Dec 4)

Dec 4: "Do the correct thing because we will be using the pool engine as a stand alone in both repositories." The engine at the
top of `TRICK_APP` (everything from the table to `spinChecks`) was a copy of wander's `play-trick.html` as of Oct 22, with games'
own additions since (fixed balls and balls on a rail for bowling's ditch, the `TRAP` hook, bumper pool's colours, the cell grid
past `CROWD_N` balls). Wander had meanwhile rewritten its engine (PEX, its plans/pex-plan.md): one top, R and G, every other amount
a ratio of its unit, so a table four times larger plays the same game bit for bit; Han's cushion; squirt; a cloth's slope; pockets
with jaws. Both are now one file, wander's `pool-engine.js`, carried here verbatim between the `pool-engine` markers and checked by
`tests/pool-sync.mjs`. What changed here with it:

- The tables a game swaps go through the engine: three-cushion and pool hockey (`noPock`) are `withTable({ pockets: 'none' })`,
  bowling `withTable({ pockets: 'none', out: BWL_DW })` (its old `BWL_FRAME` lines gone), bumper pool `withTable({ pockets:
  BP_POCK })`. `POCKETS` and `CUSHIONS` are the engine's, rebuilt by the table, never spliced.
- The cushions are Han's (2005) and the six-pocket table has jaws: a ball can rattle out of a pocket, and the corner and side
  pockets take a ball by its centre over the hole past the mouth. `POCKETS` stays the six aim points in the old order, `POCK` their
  reach, so the planners aim as before.
- The challenges' reference shots are wander's re-found ones (bank 54.9°, kick 55.8° at 18, massé 26°, two rails 16.85° at
  36.5; the throw's pair now 13° off the pocket's line).
- The struck white squirts off the cue's line with side spin (a slope, Alciatore's).

**The pool engine plays by events** (Dec 5: "Flip it .    Is it flipped on games?"). Wander's `pool-engine.js` now has its event
integrator on by default (`EVENTS = true`; `useEvents(false)` for the fixed tick), and the copy here follows it, so every pool game, trick
shots and the challenges play by events (a jump's flight until Dec 29, a slope, rails, fixed balls, `TRAP` and crowds still on the tick, as the engine
says). `POOL_GAMES` baked again on it (`node tools/bake-pool.mjs`, 5.5 minutes): `bakedCheck` over the eight kinds, balls 0.1 or more
from the next table 0–1.7% (nine 3 of 380, eight 23 of 2,038, one 36 of 3,271, bank 8 of 1,314, straight 41 of 3,634, carom 6 of 360,
bowling 3 of 1,020, bumper 0 of 365), where `main`'s bake, aimed on an older engine, had 6–62% off. Not checked: the smoke test's parts.

**A shot's direction held as a pair** (Dec 9; wander's R1604, Tom: "Ok, let's move back to the pool engine.  That is shv in code.", then
"Yes, proceed"). Wander's `pool-engine.js` (PSV, its `plans/psv-plan.md`) no longer passes a shot through angles: `strikeOf` returns the
white's direction as a unit pair `u` (its `dir` and `turn` kept as getters, worked out only when read), and `simulate`, `simulateEvents` and
`firstStop` take a pair or an angle. The copy here follows it, and the 22 places that flew a strike (`simulate(…, st.dir, …)`, a game's
`m.sim`) pass `st.u`; trick shots' preview and aim line (`shotOf`, the dots to the ghost ball) read `u`; the four planners' `firstStop`
takes the pair `[dx, dz]` they already had (their aims stay angles, as their hand error is drawn in angle). A shot so given makes no
trigonometric call where it made 13. Probed in headless Chromium against `main`: `bakedCheck('nine')` the same (380 balls, median 0,
p99 0.0007, 3 over 0.1), all 15 challenges' reference shots solve, no page error. `POOL_GAMES` not baked again: shots moved by a few units
in the last place (wander's 15 reference shots at most 3 × 10⁻¹⁵ of a table, its break 7 × 10⁻¹¹), and each board sets the next table
written. Not checked: the smoke test's parts.

**The pocket facings' directions given a length of 1** (Dec 29; Tom: "yes, fix the pocket directions in both places"). In wander's
`pool-engine.js` the pockets' facings were written as three-digit pairs whose squares added to 1.0004 and 0.99946, and the cushion's
bounce took them for 1, so a ball off a facing left up to about 0.04% too fast or too slow (found by wander's RLE run 2, its
`plans/rle-plan.md`). Each is divided by its length now (`unit2`), there first and copied here. The games written ahead still played
true on it but for one ball (straight pool, of 14,439 in all eight kinds); the five kinds with jaws were baked again, and two games of
9-ball and two of straight pool came out new, the rest the same to the letter. The table without jaws (carom, bowling, bumper) reads
no facing and was left. Checked by a probe: `bakedCheck` finds no ball 0.1 or more from the next table in any kind, and all 15 trick
shot challenges are solved by their reference shots. The smoke test was not run.

**Cushions that give back less at speed** (Dec 30; Tom, asked whether to start on it: "yes"). A cushion gave back the same part of the speed however hard it was met. It now gives back
`railGives(w)` = 0.85/(1 + 0.00505·w²/(G·R)), w the speed straight into it (`RATIO.fadeRail`), the shape of a measured snooker cushion (Mathavan and others 2009), the level as it was: a rolling ball keeps 0.80
of its speed at a metre a second, 0.76 at 2 and 0.66 at 3.5, where it kept 0.81 at each. So soft shots are as they were and hard ones come off the rail shorter. The change is in wander's engine (`plans/csp-plan.md`
there), carried across; pool hockey's round corners (`hkCorners`) and the white's guessed stop (`whiteStops`) follow it. The break's reference shot is now 1.4° at 39, the old one potting nothing. `POOL_GAMES` was made
again by `tools/bake-pool.mjs`; `tools/bake-weak.mjs --check` found every one of weak spot's buildings still falling to its weak leg, so `WK_LAID` is as it was.

**Where the white is to stop, in the pool games** (Dec 30; Tom, asked whether to add trick shots' aid to the other pool games: "yes"). 9-ball, 8-ball, one-pocket,
bank pool, straight pool and three-cushion have it (`leave` on the game's entry of `MATCH`), only while the shot is yours: the menu's Leave the white…, the row's
📍 or L, then a tap. What a strike is worth is asked of the game's own rules, its `finish` played on a copy marked `auto`, which saves nothing (`placeWorth`): one
that loses the game is never taken, one that loses the turn counts as two balls' widths off the place, a foul as four. The place is spent with the shot, and the
height you strike at comes back with your power (`placeBack`; in trick shots too). Left out: bowling and bumper pool (the ball struck goes back or down a pocket),
the games of a set number of shots on a crowd, whose preview is kept short on purpose or whose flight is long, and those with no cue. Measured on 40 tables a game,
part way through, the computer's aim at level 4 and a place the white can be sent to: within one ball's width on 218 of 240 and within two on 234 (bank pool the
worst, 31 and 39 of 40); the strike found kept the turn 106 times, where the shot the place was drawn from kept it 69; none lost the game. 13 to 80 ms a place, the longest wait in one
piece 0.1 s, one flight of a full table. Part 5 checks 9-ball's with the real tap, and that the computer's turn has none.

**Where the white is to stop, in trick shots** (Dec 30; Tom, offered an aid by which you tap where you want the white to stop and the game shows the power and
strike height that leave it there: "yes"). A tap on the table shoots, so the place is asked for first: the menu's Leave the white…, the row's 📍, or L (W is the
field's), and the next tap on the table is the place and no shot. The aim is the player's and is never touched; it fixes the cut, so the share of the first
meeting, and the power and the height of the strike are set (`placeAsk`, `placeTick`, `placeGen`), the power for that shot alone (`lent`). `whiteStops` says where
a strike leaves the white in closed form, from the share and the cloth, over 480 strikes; the nearest is flown and mended by its miss, up to four times, then looked about by
shrinking steps, at most 60 flights. A strike that sends the white in is never taken, and one that pots the ball it meets is worth two balls' widths. The ring is
green when the white will stop within a ball's width, red when not, with a ghost where it will stop; turn the cue and it is worked out again. A challenge keeps
the place for the next try, free play spends it. Measured on made tables of one to four balls, the aim a pot: of 185 places the white can be sent to (each the end
of a shot drawn by chance), it stopped within one ball's width of 162 and within two of 179; without a cushion or a second ball met, 46 and 47 of 47. Of 211 places
drawn anywhere on the cloth, many out of reach for that aim, 110 and 154. About 38 flights and 40 ms a place, in slices so the page goes on.
Part 5 checks it with the real key and a real click.

**Leaving the white by the share, tried and not taken** (Dec 30; Tom: "yes, try it in 9-ball"). wander's trial (`plans/place-white.md` there) told where
the white stops from the share of a contact, with no flight. Tried in nine-ball at levels 4 and 5: for each pot 171 powers and heights were weighed so by
the leave for the next ball, and the best six flown beside the twelve set ones. The leave, with the hand's error, was 3 to 5 in 100 better, and six more set shots
did 1 to 6. In games against the player as it is, on racks kept for the last count, 2,207 to 2,171, which is no gain (level 5 1,134 to 1,102, level 4 1,073 to
1,069; the first racks, 954 to 874, had looked better). Flying the share's shots in place of eight of the twelve did no better than the twelve. So the planner is as it was: twelve shots a pot
already find a leave about as good as the hand can use, and the share is a ball's width out with no cushion met, 2.4 with one and 5 with more.

**The hand check in the other pool games** (Dec 30; Tom: "yes, add the hand check to the other pool games"). Nine-ball, eight-ball, one-pocket, straight
pool and bumper pool at levels 4 and 5: the best 6 or 8 shots found are each flown four times more, turned as far as the hand slips (`HAND_SLIP`, which was
`BANK_SLIP`), and the one whose marks add to most over its five flights is played (`handPick`). In the four games of pots only shots that pot are looked at
so; with none, the safety is chosen as it was. Nine-ball no longer stops at the first way to the 9, nor eight-ball at the 8. The old player against the new, the same level and the
same racks, each going first in half; games won by the new and by the old:

| Game | Level 4 | Level 5 |
| --- | --- | --- |
| Nine-ball | 331 to 272 | 488 to 434 |
| Eight-ball | 177 to 117 | 217 to 197 |
| One-pocket | 216 to 191 | 203 to 181 |
| Straight pool | 49 to 45 | 28 to 9 |
| Bumper pool | 25 to 16 | 37 to 14 |

Clear for eight-ball and nine-ball at level 4 and for straight and bumper pool at level 5; the others lean the same way, and any one of them could be chance.
It is a smaller gain than bank pool's: a straight pot forgives more than a bank. A plan takes about twice the flights (nine-ball at level 5, 35 for 15), some hundredths of
a second more. Three-cushion billiards and bowling had a check of their own already, the games with a par keep the reader the par was measured with, and
the baked games were not baked again. `part5.mjs` (bank pool's check) asks that `handPick` takes the shot that stands the slips.

**The computer's banks, by the write and by its hand** (Dec 30; Tom: "yes, try aiming by the write", and to using it for the computer's bank shots,
"yes"). wander's trial (`plans/aim-write.md` there) had the write, then a search about its home, ahead of a search alone for one given bank. In bank
pool a table has many banks, and level 5 already found one on every table tried: put in by itself the write changed nothing (60.1 banks landed in 100
against 59.3, with the hand's error). What it saves in flights now goes to the hand (`BANK_SLIP`): each bank found is flown again turned as far as the
hand slips, and the one that goes in most often is played. Landed in 100, with the
hand's error, on two sets of made-up tables (250 each at level 5 and 500 at level 4; 2 to 8 balls and the white):

| Level | As it was | Write, then search, and the hand | The old search and the hand | The write alone and the hand |
| --- | --- | --- | --- | --- |
| 5 | 62 | 83 and 81 | 81 and 80 | 77 and 79 |
| 4 | 42 | 54 and 52 | 54 and 53 | 50 and 52 |

(As it was on the first set alone; on others 59 and 61, and 40 and 42.) So the gain is the hand's, but for 2 in 100 at level 5, which
the spread of such a count could give. Flights a shot: 155 for 176, and 68 for 72. **Levels 4 and 5 are harder to beat for it**; levels 1 to 3 play as they did. The games baked for
the boards no one plays were not baked again: they fly the shots written down. `part5.mjs` asks that level 5 finds a bank that stands two slips of four.

**The share and the nexus shot** (Dec 30; Tom: "is there a way to integrate more relation space ideas into the pool engine such as the Nexus", then
"yes, add the share and the nexus shot"). From wander's engine, copied across: every contact keeps `share`, how the energy two balls close with is
divided, along the line of centres and across it, the two making one whole. It is a readout and changes no shot. The board's title says it of the
first meeting (`shareWords`: "shared 49 along, 51 across"). The corner has a sixteenth challenge, **the nexus** (board 15, id `nexus`, at 3, 3, where a
made puzzle was): meet the 1 so that the two shares are about even, and let both balls stop as far from where they met, off no cushion. A white that has
begun to roll runs on too far, so it is struck low; no strike at the middle solves it. A miss says which half failed. `part5.mjs` asks the reference
shot's share, and that it solves the board, with the other fifteen's.

**The size of the ball in trick shots** (Dec 30; Tom: "can we assign a value to the pools thumb to scale it up", then "yes, add the size control to trick
shots"). The row's ⤢ Size and the menu's Ball step through a marble, the pool ball, the pool ball on the Moon, a football and a boulder 1 m across (`SIZES`,
`szRate`, kept in `trickshots.size`). The engine has one top, R and G, and all else is a ratio of them, so a shot goes the same way at every size and only its
metres and its clock change: lengths as R, times as √(R/G), speeds as √(R·G). The flight is worked out once and played by the chosen ball's clock
(`g.anim.rate`): 0.53 of the pool ball's time for the marble, 1.96, 2.46 and 4.18 for the football, the Moon and the boulder. In wander's engine the fifteen
challenges at five tops had the same contacts and ended within 10⁻¹¹ R. For any but the pool ball the table's length, the strike's speed and the running clock
are lettered on the cloth (`szLine`), upright from behind the cue to the nearest quarter turn, since the board's title is not on the screen there. It is the
model's property and no fact of the world: real cloth and balls do not keep their friction and bounce at every size. Boards no one plays, and the other pool
games, keep the pool ball. Part 5 checks it.

**Heaps on a slope, faster** (Dec 29; Tom: "Speed up the heaps"). The engine's heaps on a slope take about a third of the time: 0.14 s in the middle over 80
heaps where it was 0.38, 1.4 s at worst where it was 2.7. Level tables are bit for bit as they were (265 shots), so no baked game changes. Mended with it: a
ball going straight down a slope too steep for the drag had its shot ended in the first frame. The first copy stopped the page loading, since the engine's new
`phaseOf` was a name the app had already (it is `slopePhase` now): a new name at the engine's top is looked for here before it is copied. The account is
wander's `plans/fhp-plan.md`.

**Pool golf's cup by events** (Dec 29; Tom: "yes"). TOO FAST TO DROP and THE LIP-OUT were judged by pool golf's `TRAP`, so its putts were stepped. Both are
wander's engine's now (CUP in its plans): a table with `cup: { r, drop, lip }`, here `PG_CUP`, `PG_DROP` and `PG_LIP`. Nothing is foretold: the ball falls as
it crosses, drops if it is still over the cup when it has fallen its own radius, 0.076 s, and meets the far rim if it leaves first. At a steady speed that is the old rule;
it agreed with the hook on 890 putts of 900, and on most of the rest a ball the cloth slows over the cup now drops. The slope, the posts and the cup all go by events, and pool golf steps no more.
Twelve holes made on both pages (levels 1, 3 and 5): the steady player's strokes are the same on eleven, 3 to 5 on one, and a hole took 32, 293 and 339 ms by level where it took
46, 211 and 479. Checked: `pool-sync`, all eight recorded kinds, all 15 challenges, and part 5 of the smoke test. Not checked: by eye.

**Posts by events** (Dec 29; Tom: "yes", to fixed balls by events). In wander's engine a ball marked `fixed` is a true post now, by events and by
the tick: its share of a push and of a rub is nothing (`massOf`, `lightOf`; FXB in wander's plans). Bumper pool's `TRAP` did nothing but hold its bumpers, so
it is gone and the game plays by events; its games played ahead were baked again. Pool golf still stepped then, for the `TRAP` that watched its cup. Demolition
steps too, by its own `dmFrame`, but its steel used to be set creeping by what hit it or was
pushed into it, by up to 1.2 on six boards tried, and now stands. That makes it a little harder: a steady hand takes 39 charges on the six, where it took 34, and par, which is that hand's count, goes with it. Wander also mended a stall in heaps
lying on a slope, which no game here makes by events. Checked: `pool-sync`, all eight kinds, all 15 challenges, `bake-weak.mjs --check`, and parts 5 and 7
of the smoke test.

**A sloping table by events** (Dec 29; Tom: "yes, start on the sloping table"). Wander's engine now plays a slope by events too (`slopeMotion`,
`pieceOf`; TLT in wander's plans), so `simulate` with a `SLOPE` no longer steps. No game here plays differently: the tilt table and its kin step by
their own `ttFrame`, because the player holds the slope, and pool golf still steps, because its posts are fixed balls and its cup is watched by a `TRAP`. On a level
table the engine is bit for bit as it was. Checked: `pool-sync`, all eight kinds, all 15 challenges, `bake-weak.mjs --check`, and part 5 of the smoke test.

**A meeting taken at its moment** (Dec 29; Tom: "yes", to the nine shots where wander's two engines parted). Two balls that met were slid back
to where they had touched, as the tick needs; by events they are found on time, and the slide, some billionths of a radius, split one moment
into two. `respond` takes the meeting as it stands now. Play is as it was, but bank and straight pool, long chains of shots, no longer flew as
written, so they were baked again: every ball then lands where the next table has it but one of 3,950 in straight pool. Checked: all eight kinds,
all 15 challenges, `pool-sync`, `bake-weak.mjs --check`, and part 5 of the smoke test.

**A ball that stays against a cushion** (Dec 29; Tom: "yes, work on the ball pressed against a cushion"). In wander's engine a cushion met at a
crawl gives nothing back now, and the ball stays against it, pushed and rubbed, till it goes (`wallsOf`, `noseGrip`; TBT run 4 in wander's
plans); it counts as one cushion till the ball is a hundredth of its size away. A white that had stopped against a cushion with its follow kept
used to go through it. No game played ahead needed baking again. Checked: all eight kinds, all 15 challenges, `pool-sync`, weak
spot's boards (`bake-weak.mjs --check`), and part 5 of the smoke test (all 72; the other parts were not run again).

**Balls that touch together, and balls that stay together** (Dec 29; Tom: "yes, put both rules in the pool engine and games"). Wander's engine
met the balls of one moment one after another, in the order they were listed, and in a tight rack the list told which went in. It meets
them all at once now (`meetAll`), and balls that come together slower than `RATIO.press` stay together with a steady push till they part
(`holdOf`; TBT runs 2 and 3 in wander's plans). Of 6,000 breaks none froze and none needed the tick, 8 to 10 ms each. A pair by itself is met as before.
The straight-pool games played ahead were baked again (some of their balls ended elsewhere); the other seven kinds needed nothing. Checked:
`bakedCheck` finds no ball off in any of the eight kinds, all 15 challenges solved, `pool-sync`, and part 5 of the smoke test (all 72; the other parts were not run again).

**Breaks no longer freeze** (Dec 29; Tom: "yes, put the freeze fix in both"). About 3 breaks in 100 stopped mid-shot with balls still going (10
of 352 in wander's TBT): two balls grazing by rounding alone were asked for at one moment until the events ran
out, or a ball leaning on another with follow was lost track of and the two sank into each other. Wander's `simulateEvents` puts both
right (`RATIO.press`, `RATIO.sink`, 1 part in 100,000), and a shot not at rest in 40,000 events is played by the tick. Of 5,000 breaks none
froze, 5 went to the tick, and a break takes 14 ms where it took 82. The 8-ball and straight-pool games played ahead each had 4 balls 0.1 or
more off and were baked again (8 of their 20 games changed); the other six kinds needed nothing. Checked: `bakedCheck` finds no ball off
in any of the eight kinds, all 15 challenges solved, `pool-sync`. The full smoke test had passed on the version before this one, golf course
included, and was not run again.

**A ball in the air plays by events too** (Dec 29; Tom: "yes, make the fix in both and find a new massé shot."). Wander's
`pool-engine.js` stepped a jump's flight by the tick, and with four steps a frame it had the order of events that very small steps lead
to on only 19 of 62 made shots (its `plans/rle-plan.md`, run 3). Each landing and each meeting is found at its moment now, a shot in the
air costing a little less than before; a shot that stays on the cloth is bit for bit what it was. The massé challenge's reference shot had
gone in by the size of the step and is found again: 17.6° at 23.5, the cue raised 60°, struck 0.2 to the left (`DEMO.masse` the same). A ball
flown low over a side pocket could land outside the table and roll on for good; one 3 R past a cushion's line is off the table at any height.
Slopes, balls on a rail, fixed balls, `TRAP` and crowds are still the tick's. Checked: all 15 challenges solved, `bakedCheck` finds
no ball 0.1 or more off in any of the eight kinds (nothing baked again), and part 5's first 40 checks, the trick shots' among them; the
rest of part 5 was cut short by a time limit, and the other parts were not run.

**One path per pair at the tick's edge** (Dec 11; wander's EOS run 1, its E1, and Tom: "yes, do the engine fix"). Each ball of a pair finds
the moment of contact in its own frame; where it falls on the tick's edge (τ = tick) the two roundings could fall either side, one ball met
exactly and the other as an overlap, pushed along two lines (in wander's densest hard-disc fluid, one contact in 2.7 million lost 2.8e−5 of
its pair's energy). Wander's `respond` now takes a `want`, the pair's first ball's path, which the second takes only where its own rounding
would differ; every other contact is as before. The copy here follows it (`node tests/pool-sync.mjs` passes against wander's `main`).
In wander the reference shots' records are identical and the scale test bit for bit. `tools/bake-pool.mjs` was run again, as an engine
change asks: on the old engine and the new one it bakes the same 80 games, so the fix moves none of them. 23 of the 80 differed from those
in `main`, and the old engine baked the same 23, so they had been stale since PSV's change of Dec 9 (not baked again then); the new bake is
kept. Not checked: the smoke test's parts.

**A crowd on events** (Dec 12; wander's FLY, Tom: "let's continue to improve the shv game engine"). Wander's engine gained `flyEvents(B, tEnd,
opts)` and its `EventHeap`: a crowd on a table with no cloth, no slope and no pockets played at its moments (each ball's own time, a heap of
predictions checked by counts, cells), every contact `meet(A, B, log, true)` and every rail `han`; in wander it plays EVD's hard-disc fluid bit
for bit as EVD's own scheduler did, and the scale test holds bit for bit. Nothing else changed, and no game here calls it yet (the Gas lab could,
where its table is frictionless). The copy follows it (`node tests/pool-sync.mjs` passes); `POOL_GAMES` not baked again, since no shot's path
changes (wander's reference shots' records identical). Not checked: the smoke test's parts.

### A board left plays itself again (5 Dec 2026)
Tom, of Domino chains: "When I move to another board, the old board does not reset to auto play", then "All pool games do this". A board with a
game (`GAMES`) showed that game for as long as it was kept, so a board you had played stood still where you left it, the cue held, the tray half
placed, a match mid-rack. Now `viewOf` drops the game of a board that is not the one brought in, once another board is brought in (`LIVE` set)
and its shot has run out (`!g.anim`); the board then plays itself as a board no one plays does (a game played ahead, crowd pool's break, a chain's
solution, a trick shot's), and brought in again it starts afresh. Bests and stars are kept (`BEST`). With no board brought in (zoomed out) the
board you were on keeps its game. All of trick shots' app: every `MATCH` game and the trick shots, free play included. Probed for 9-ball, crowd
pool, trick shots and domino chains: a shot played, another board tapped, the first board's game gone, and a fresh game (no shots) on coming back.


### The event engine's holes (5 Dec 2026)
Wander's LCK run 4 found that the event engine (`simulateEvents`) asked for the holes only outside the cushions' box less
the ball's reach, though the corner holes reach into that box (0.10 of a hole's radius for a full ball, 0.47 for crowd
pool's half-size balls). So a ball could cross a pocket's edge without falling. Fixed in wander (Tom: "Yes fix it and
merge") and copied here verbatim. The fifteen challenges and the scale test are unchanged on both integrators. Crowds
past 40 balls play on the tick, which never had the gap.

### Gravity wells: the dents stay on the cloth (Dec 6)
"the gravity well extend beyond the edge of the board." A well sits as near as 2.4 from a cushion, but its dent was drawn out to 3.2ε (4.5), so it
spilled over the rail. Now a well near an edge draws its rings closer together, so the outermost stops 0.05 inside the nearer edge of the cloth. The
middle keeps its size, and the pull is unchanged (it only looks shallower toward the edge). The minimap's dents are clipped to the table. Checked:
over 20,000 well places no ring reaches past the cloth and the rings keep their order; the page loads with no errors and the screenshot shows the dents inside.

### The slingshot (Dec 6)
Of gravity wells, offered five ways on and asked for the first: "Slingshot mode for Gravity wells". It is a game of its own (`SLINGSHOT_APP`,
`?app=slingshot`, MATCH `sling`, pre `g`, best `gs:`), on gravity wells' own boards: the same wells and holes (`ttLayout(…, 'wells')`), so each
game's menu switches to the other on the board you are on ("Play this board as a slingshot", "Play this board by tilting").
- **The throw.** The table stays level. A ball waits on a tee at one end (`slTee`: the end spot farthest from the wells and holes); press anywhere,
  drag back and let go, and the ball is thrown the other way, as hard as the drag was long (`SL_PULL` 4 units for the hardest, `SL_V` 14 units a
  second). While it is aimed, gold dots show its way over the next 3 s (`slPreview`, the throw played out on a copy of the table), so the bend a
  well will give it is seen before letting go. A press let go where it was throws nothing.
- **Why it can swing round a well.** On the tilt table's felt a ball rolled round a well lost its speed in under one turn, so the slingshot's felt is
  slicker (`SL_MU`, 0.08 of the drag) and its wells pull harder (`SL_K`, three times gravity wells'). A fast throw flies by and is bent; a slower one
  is caught and goes round, its loop slowly shrinking. The cloth's grip still turns the wells' pull into rolling (5/7 of it).
- **The board.** A ball that drops fills its hole (a hole takes one); a ball that comes to rest anywhere else, or still rolls after `SL_T` 10 s, is
  gone, and the next comes from the tray along the rail (`slSupply`: the holes and `SL_SPARE` 6, 6, 5, 5, 4 by level, at most 15). Every hole filled
  clears it; the tray empty first ends it with no stars.
- **Par.** The steady hand (`slAim`) tries a ring of 48 throws at five strengths round the tee and takes the first that drops, else the one that came
  nearest an open hole. Measured on eight boards a level it filled a hole every throw (5, 6, 7, 8, 9 throws for levels 1–5; one board at level 5
  left one hole open), 0.4 to 6 s of searching for eight boards. So par is the board's holes plus `SL_SLACK` (3, 3, 3, 2, 2): three stars at par or
  fewer throws, two at two more, one for more (`slPar`, `slDone`).
- **A board no one plays** shows the steady hand throwing (`slRecGen`, up to 45 s), the tray's balls shown in it.
- Plumbing: `ttFrame` takes a sixth argument for the slingshot (the wells × `SL_K`, `MU` × `SL_MU` for the tick, put back after); a real-time
  game's `aimEnd` is called when the finger lets go (`onPanEnd`) and after a tap. The smoke test's part 5 checks it ("slingshot"): the rack, a throw
  bent past a well and a slow one carried round it, the steady hand at levels 1, 3, 5, a real drag back aimed the other way with its way dotted, the
  let-go throwing, the next ball onto the tee, the recording.

### The slingshot: the true orbit beside the throw, and puzzles (Dec 6)
Offered five ways on after the slingshot, the owner chose "2 3": the true orbit beside the dent, and hand-made puzzles.
- **The true orbit** (`slTrue`, `slTruePath`; menu "True orbit beside the throw: on/off", kept as `slingshot.orbit`, on at first). While a throw
  is aimed, a silver dotted line runs beside the gold one. It is the way a point mass would go under true gravity: GM/r² from each well, nothing
  softened, no felt, no rolling, stepped by leapfrog at a quarter of the table's tick. It starts at the ball's rolling speed (5/7 of the throw:
  the slide is spent on the cloth at once), and GM = (5/7)·SL_K·G·A, so far from a well the two pull alike. It goes off the cushions as the ball
  does and stops within 0.25 of a mass. What it shows: near a well the dent's pull falls to nothing at the middle (softened by ε) where the true
  pull grows without bound, so a close pass is swung far harder; and a true orbit keeps its size, where the ball's loop shrinks on the felt.
  Checked: started at the circle's speed 3 units from a well, the true orbit stays between 2.85 and 3.15 for 3 s, while the ball thrown the
  same way spirals in (under 2.6 within 6 s).
- **Puzzles** (`SL_PUZ`, `rackPuz`, `slPuzLayout`): the first five boards (the innermost, as trick shots' challenges are) are made by hand:
  wells, holes, a tee, black balls fixed to the cloth that block the straight way (`block`), three balls to throw. Par is a throw a hole; three
  stars at par, two at one more. The title names the puzzle and says what to do.
- **The rails take the ball** in a puzzle (`ditch`, drawn as a red edge): a ball that touches a rail is gone. First built without it, every
  puzzle could be solved about as often with the wells taken away as with them, by banking off a cushion (e.g. "Over the wall" 6.3% of all
  throws with the wells, 0.8% without). With the rails taking the ball, four of the six first designs could not be solved at all without the
  wells. "Come back" (round the well and back over a wall to a hole beside the tee) had no solution until its well was moved to (−4, 2.5).
  "Slalom" went as often without the wells as with them however its posts were placed, so it was left out.
- Each puzzle's solution (`sol`) was found by trying 720 directions × 24 strengths from its tee in the page's own physics, hole by hole. It
  takes the throw with the most neighbouring throws that also drop into the same hole, so it sits in the middle of its window, not on an edge.
  A board no one plays shows these throws. The share of all throws that drop is how narrow each puzzle is (below).
  Shares of all throws that drop, first hole: Three in three 9.1%, Between two 1.35%, Over the wall 0.39%, Round the post 0.30%, Come back
  0.05% (`win`); each kept solution replays to a ball a hole on a fresh rack. The first, Three in three, is the warm-up: its first hole
  can be reached with no well (the smoke test's "not without the wells" covers the other four).

### The slingshot: every board shows the throw's way (Dec 6)
"show the path the ball will take on all boards, not just the selected board." A board no one plays now shows, gold dotted as the board you
aim on does, the way of the throw it is about to make, and then what is left of that way while the ball is on it. The way is read from the
recording itself: `slRecGen` keeps each throw's ball and first and last frames (`S.slThrows`, at 60 a second), and `shownOf` draws that ball's
places from now to the throw's end (every other kept frame; the recording is kept at `s.hz`, 20). The pause before each throw is longer, 1.2 s
(it was 0.6 s before the first and 0.5 s between), so the way is seen before the ball goes. These boards no longer draw the trail behind the
balls, the way ahead standing in for it. Checked: a screenshot with the dotted ways on the boards beside the one brought in; the smoke test's
slingshot check reads a recording's throws and finds the thrown ball's places on the cloth through its first throw.

### The slingshot: the true orbit on every board, and four more puzzles (Dec 6)
"2 3", of four ways on: "Show the true orbit on every board" and "More puzzles".
- **The true orbit on every board.** A board no one plays now shows the silver true orbit beside the gold way of the throw it is making,
  as the board you aim on does (when the menu's true orbit is on). Each recorded throw keeps where it starts and how it was thrown
  (`slThrows`: `x0`, `z0`, `vx`, `vz`), and its true orbit is worked out once, over the throw's own time (at most 6 s), and kept with it.
- **Four more puzzles**, nine in all, in order of how narrow they are (share of all throws that drop: Three in three 9.1%, Between two
  1.35%, Figure eight 1.2%, The corner 0.91%, Over the wall 0.39%, Round the post 0.30%, The gate 0.09%, Come back 0.05%, Two bends
  0.03%). Each was kept only if the search found a way with the wells and none with them taken away (rails taking the ball, as before).
  Of eight designs tried this time, three gave nothing at all (a gate a ball and a bit wide; a hole beside the tee to be reached by a
  whole loop round a far well, in four placings; a hole in a cup of posts between two wells), and a figure eight with the hole above a bar
  over the middle worked.
- "The corner" is solved by the gentlest nudge (0.58 units a second): a well 13 units off pulls harder than the slick felt holds a ball, so
  a ball barely moving falls toward it, round it and down to the hole. Gravity doing the work is the point, so it stays.
- The puzzles now take the first nine boards, so a board that was a generated one is now a puzzle and some puzzles moved to other boards.
  A best kept for a board stays with that board.

### The slingshot: the white line is a menu option (Dec 6)
"make the white line  menu option." The white (silver) true-orbit line was on at first, the menu item only turning it off. Now it is off
until chosen: the menu's "White line, true gravity: on/off" (kept between visits, `slingshot.orbit`) shows it on the board you aim on and on
every board's recorded throws alike. The gold line, the ball's own way, is always shown.

### The slingshot: a cue (Dec 6)
"show a pool stick like the pool games". While a ball waits on the tee, the pool games' cue (`tsCue`, `tsTip`, CUE_LEN long, as `cueItems`
draws it, laid flat) lies behind it along the way it will be thrown, drawn back further the harder the pull (0.03 a unit of power, power
60 at the hardest throw, as the pool games' cue stands back with its power). Before any aim it points the way the last throw went, or
along the table toward the far end (`slCueOf`). It goes while a ball is rolling and when the board is over. Only the board you are on shows
it, as in the pool games. Checked: a screenshot of the cue behind the ball, along the dotted way; the smoke test's real drag finds the cue
along the aim, drawn back, and gone once the ball is thrown.

### The slingshot: missed balls stay on the board (Dec 6)
"leave the missed balls on the board". A ball that stops anywhere but a hole was taken off. Now it is left where it came to rest, as a ball
like any other: later throws meet it, knock it, and can knock it into a hole, which fills that hole. The wells pull harder than the slick
felt holds a ball nearly everywhere, so a missed ball comes to rest at the bottom of a well, and the wells fill with misses as a board goes on.
A ball the rails took (a puzzle's) is still gone; one still rolling when the throw's 10 s run out is held where it is. A throw is now over
when the thrown ball has dropped, gone or stopped and every ball it set rolling has settled (`slFlyOver`), so the next ball waits for the
table to be still. A ball left on the tee itself is cleared off for the next. The dotted way, the true orbit and the steady hand all see the
balls left on the board (`slFly` copies every ball on the cloth).

### The slingshot: the cue turns as the pool games' does (Dec 6)
"rotating the cue stick is to fast.   see the other pool games for correct speed." The throw's way was the line from the finger back to
where it pressed, so near the press point a small move swung the cue a long way. Now the cue turns as the pool games' cue does (Nov 27,
`TURN_GAIN`): from the way it already points (the last throw's, or along the table), by a third of the turn the finger makes about the ball
on the tee (`slAim1`, `slHeading`). How far the finger has gone from where it pressed is still the throw's strength, the cue drawing back
with it.

### The slingshot: quick shots (Dec 7)
"Slingshot should keep the balls on the board and auto reload balls for quick shots". The board you play no longer waits for the table to
be still between throws. Thrown, the next ball comes from the tray onto the tee a quarter of a second later (`SL_RELOAD`), as soon as no ball
sits on the tee's spot, and can be thrown at once while the others still roll (`slShoot`, `slReload`, `slLive`). A ball waiting on the tee is
held there (`onTee`, fixed) so the wells do not pull it off and a rolling ball knocks against it. Every ball stays on the board where it comes
to rest (but one a puzzle's rail takes), and the table is stepped until all have settled. Every hole filled ends the board at once; the tray and
tee empty, the table still and a hole open ends it with no stars. Par and stars count throws as before. The boards no one plays still throw a
ball at a time, so their gold ways read one by one. Checked: the smoke test's real drag and let-go, then the next ball on the tee while the
first is still rolling, the first still on the board.

### The tilt table plays on when it is over (Dec 7)
"Tilt table should  continue to let the player move the balls around when the game is over". With every hole filled the board's time and
stars are kept as before (`ttDone`, once), but the table no longer stops: it still tilts to a press, a drag or the device, and the balls left
over roll on. A tap or a drag on a finished board tilts it instead of starting it again (`playOn` on the MATCH entry, read by `onCellTap` and
`claimsPan`); the menu's "Start this board again" starts it again, and the title says so. Gravity wells, the same table, does the same.
Checked: the smoke test's tilt table check tilts a finished board toward a press and finds its balls rolling downhill.

### Pool hockey's smoke check waits on the game's clock (Dec 7)
"yes, fix the pool hockey check". Part 5's pool hockey real-drag check had begun to fail, on `main` as well: its mallet was still at its
faceoff place when the check looked. Traced: the game is right (given a place, the mallet is there within 0.3 s of play); the computer often
scores at once from the faceoff, and after a goal both mallets wait at their places 0.9 s, so your mallet sets off at about 2.6 s of the
game's clock. The check waited 60 frames, and in the software renderer a frame steps the game a tenth of a second at most, so it saw about
1.6 s of play. It now waits on the game's own clock (`onClock`, up to 6 s of play), as the harness says a check should.

### Pool hockey: rounded corners (Dec 7)
"pool hocky should have rounded corners so the ball does not get stuck." In a square corner the puck could sit where no mallet reached it
(a mallet is held to its own half and is 0.85 across its middle). Each corner is now a quarter circle of radius 2 (`HK_CORNER`; 2.2 is the
most before the arc reaches a goal's mouth), as a rink's boards are. After each step of the engine a ball in a corner's square (the puck or a
mallet) is kept inside its arc and comes off it as off a cushion, with the engine's own rail restitution (`hkCorners`, in `hkFrame`), so the puck
runs round the corner and out along the next rail. The engine itself is unchanged. The arc is drawn as 16 cushion pieces a corner, each
reaching back from the arc to the rail behind it. Checked: the puck sent into a corner never passes the arc and comes back out; one left still
deep in a corner is put on the arc; a screenshot of the rounded tables.

### Pool hockey: gravity wells (Dec 7)
"add gravity wells", of pool hockey. Every board's cloth now has gravity wells' dents (`hkWells`), pulling the puck and never the mallets (they
go where the hand or the computer puts them). They come in twin pairs, a well and its twin half a turn about the middle, so the two halves of
the table are alike for both sides: one pair on the nearer boards, two from level 4, each placed by the board's number 2.6 to 6 from the middle
line and within 3 of the long axis (clear of the goals' mouths), at least 4 from the others, as deep as gravity wells' at that level and
pulling `HK_WK` (3) times as hard, since a hit puck is fast. The puck curves past them, is caught, and rests in a well's middle until a mallet
knocks it out. Drawn as gravity wells' dents are, their rings kept on the cloth. The smoke check's puck off the end rail beside the mouth now
runs at z 2.95 (it ran at 4.2, which is the rounded corner now). Checked: the pairs, their places, a slow puck rolled past a well pulled in
toward it, the mallets not moved, the two computers still scoring (4–3 over 30 s of a board), a screenshot.

### Pool hockey: play begins with a faceoff (Dec 7)
"1", of four ways on: "Fix the faceoff goal in pool hockey". A fresh game's puck lay still on the middle line, and the computer goes for a
puck that is not on your side, so the moment your first press began play it struck while your mallet was still at home: measured with your
mallet left at home, the computer scored at 1.0 to 1.4 s on level-5 boards, 1.3 to 7.3 s on level 3. Now your first press begins with the
faceoff a goal gives (`hkFaceoff` in `hkAim`): both mallets home, the 0.9 s wait, the puck rolling gently toward you, so the first touch is
yours. Measured the same way: no goal in the first 10 s on any of the twelve boards tried (levels 1, 3, 5), whether you reach the puck first,
the computer does, or it comes to rest in a well. The smoke check's real drag waits up to 8 s of play now, the faceoff's wait first.

### Avalanche (Dec 7)
Of crowd pool, "what are games we could do with that?"; of six ways put, "3", the avalanche, and of three ways to play it, "Tilt to steer".
A game of its own (`AVALANCHE_APP`, `?app=avalanche`, MATCH `avalanche`, pre `v`, best `av:`) on the tilt table's machinery: crowd pool's
small balls (`CROWD_R`, an eighth of a ball's weight), 60 to 140 by level (`AV_N`), packed in rows against the table's left end (`rackAv`),
and holes in the cloth (`avLayout`), gold ones that score and black ones that cost (3 gold and 1 black at level 1 to 2 gold and 4 black at
level 5), ringed gold and red. You tilt the table as on the tilt table (`ttAim`, the device's tilt too) and the crowd pours downhill; a hole
takes as many balls as fall in it (`avFrame`: every hole open, the ball sunk where it drops). The score is gold less black. The board ends
when the cloth is empty or 45 s have run (`AV_T`), and then plays on as the tilt table does (`playOn`).
- Par is the steady hand's score on that board (`avBot`: the crowd's middle tilted toward the gold hole nearest it, leaning away from black
  holes near the crowd; `avAuto`, about 50 ms a board, worked out the first time it is asked and kept), never under a fifth of the balls.
  Measured on four boards a level its scores swing widely (level 1: 20 to 48 of 60; level 5: −26 to 78 of 140), so the floor matters on the far
  boards. Three stars at par or better, two at three fifths of it, one for anything above nothing.
- A board no one plays shows the steady hand's first 20 s (`avRecGen`, `recCap` 24, a crowd's recording being large).
- Checked: the holes and the crowd by level, three balls rolled at a gold hole all scoring in it and one at a black costing, the steady hand
  scoring, all down over with stars, a real drag tilting the table and starting the clock, the recording; a screenshot.

### Avalanche: smaller holes, the fall, and a clock (Dec 7)

Asked: "make the avalance holes smaller and add an animation when they fall in the hole. add a timer to show how long it took for all the
balls to fall in the holes." The holes are 0.36 across in half (`AV_HR`, from crowd pool's larger ones), so a ball must be steered onto one
rather than tipped near it. A ball that drops keeps where it was and the hole's centre (`fallT`, `fx`, `fz`) and slides into the centre while
sinking over `AV_FALL` (0.35 s; `avFallPos`, read by `liveView` in place of the sunk ball's missing place); the hole's ring flashes outward
in its colour, gold or red, over `AV_FLASH` (0.5 s). The clock (`avClock`, m:ss.t) stands across the far end's frame in `BOARD_KIT.type`'s
letters, each turned a quarter since the table's long way runs up the screen, white while playing and gold once all are down; it counts
from the first tilt and the board ends only when no ball is left on the cloth (the 45 s limit is gone; `AV_T` stays only for the computer's
recordings). The end's words say it: "all down in 1:23.4, …". Part 5's avalanche check adds the clock's form, the fall (part way along at
half of `AV_FALL`, below the cloth, gone after) and the end's words.

### Avalanche: the clock on the cloth, and its own row (Dec 8)

Asked: "move the timer in avalance to on the board near the center", "in avalance, replace the existing buttons in the footer with buttons
that are specific to the game. also, make the buttons standard width and height to fit the icon." The clock stands across the middle of the
cloth, larger (0.8 a letter), moved toward an end only where a hole lies under it (`avClockX`). The row was the trick shot's (Shoot, aim,
power, spin, the cue, Undo), which does nothing on a table poured by tilting; it is avalanche's own now (`avTiles`, `avTile`): ↻ start this
board again, ⊙ level the table (a press's tilt stays until the next press), ⏸/⏵ pause and go on (`N.paused`: nothing moves and the clock
waits), 📱 tilt with the device where there is a sensor, ⏭ the next board. And for every game: a row all of icons is square tiles that fit the
icon (`bbStatWidth` returns `BB_ICO`); since Dec 1 an icon's name is in its popup, but the width still measured those unseen words and took
the board's shape, so trick shots' icons were wider than tall. In a row of words and icons an icon asks only its glyph's room. Part 5's
avalanche check reads the row, the square width, pause holding the clock and level stopping the tilt.

### Avalanche: the level sets the balls and the holes (Dec 7)

Asked: "the difficulty level should adjust the number of balls and size of the holes." The level (the board's ring plus the Difficulty,
`BOARD_KIT.levelAt`) now sets both: `AV_N` 40, 70, 100, 130, 160 balls and `AV_HRS` holes 0.5, 0.43, 0.36, 0.31, 0.26 in radius, so
Easy near the middle is few balls and wide holes and Hard far out a large crowd and narrow ones. Part 5's avalanche check reads the balls and
the hole size at levels 1, 3 and 5.

### Demolition (Dec 11)
Of the physics engines wander could write as it wrote pool, "what about explosions", "how about destruction", then "what would create a game
application" and "yes, build demolition". A game of its own (`DEMOLITION_APP`, `?app=demolition`, MATCH `demolition`, pre `x`, best `dm:`) on
two additions to wander's `pool-engine.js` made for it (wander's DEM run, `plans/dem-plan.md`; copied here verbatim): the split rule
(`breakUp`: a ball marked `brk` and jolted past `RATIO.breakV`·√(GR) by one contact or by a blast splits into two to five pieces whose volumes add
to its own, a few big and many small, flying apart with its momentum) and the blast ring (`charge`, `blastStep`: a ring growing as t^(2/5), each
ball it reaches pushed outward along its own direction from the charge).
- The building (`rackDm`): blocks a ball across, packed in offset rows a little right of the table's middle, 3×3 at level 1 to 5×5 at level 5
  (`DM_DIMS`), each block's colour from the board's number; from level 3 one to three are steel (`DM_STEEL`: the black, `fixed`, never breaking, the
  blocks behind them sheltered). The table has no pockets (`withTable({ pockets: 'none' })`, the carom table's look, `bare`).
- A tap on the cloth sets a charge off there (`dmAim` marks the place, `dmFire` sets it off on the tap's end or a held press's lift, so a drag lays
  one charge, not a string); its ring is drawn orange as it grows, a dark mark where it went off, the place a held press will use gold. Every
  charge counts.
- The game's own rules (`dmFrame`), so a board never holds hundreds of pieces: a piece under `DM_RUB` (0.7) of a ball's radius is rubble and breaks no
  more; one under `DM_DUST` (0.4) is dust and leaves the table. A piece wears its block's colour (`face`, from the engine's `from`). The board is
  down when nothing of rubble's size or more stands (`dmStanding`, steel aside); the end says how many charges and how long.
- Par is the steady hand's count on that board (`dmBot`: when everything is still, a charge on the standing block with the most standing mass
  within three radii; `dmPlay`, `dmAuto`, 56 ms at level 1 and 260 ms at level 5 in the probe), taken from the board's recording when that is made
  (`dmRecGen`) or worked out when the board is finished first. Measured on four boards a level in Node first: 2 to 6 charges at level 1, 5 to 6 at
  level 3, 6 to 9 at level 5. Three stars at par or fewer, two within two of it, one for bringing it down.
- A board no one plays shows the steady hand's first 20 s (`dmRecGen`, `recCap` 12): the frames are as long as the last ball list, a piece's
  place NaN before it is made, and no trails. Its own row: build again, pause and go on, the next board.
- Checked with a probe (not added to the smoke test): the three racks by level (9, 16 with one steel, 25 with two: a draw of steel can land on one
  already steel), the steady hand bringing levels 1 and 5 down, a real click on the building setting a charge off (12 blocks to 94 entries, 7 still
  standing after 2.6 s), the ring drawn mid-blast, the row, a recording made, and no page error; screenshots. The engine copy checked with
  `tests/pool-sync.mjs` against wander's `main`.
- **Flying debris** (Dec 30: "add flying debris to Demolition in games", after wander's effects page, `pool-effects.js`): a block that breaks
  throws up 12 to 26 chips of its colour (`dmChips`, more the more of it went to dust, which used to leave the table unseen), and a charge throws
  110 embers (`dmEmbers`). The engine moves them (`own`), they glance off the blocks and never push one (`dmFlyFrame`), slide to a stop, and shrink
  away in 1.8 to 3.5 s, an ember in 0.6 to 1.9; at most `DM_FLY` (480). They are the look only: their chance is their own (`N.flyRnd`), and in the
  probe a level 5 board under four charges left every block and piece in the same place to the last digit with them and without, so par, the
  recordings and the stars are as they were. At first a chip was as small as the volume lost makes it, and could hardly be seen, so they are drawn
  larger. Two kinds of their own, `tsChip` (a lump that tumbles) and `tsEmber` (unlit). On that board 320 at the most, 0.18 ms a frame for their
  motion, 4.6 at the worst. Probed at 1280 and 390 wide, screenshots, no page error;
  the smoke test was not run.
- **On the boards no one plays** (Dec 30: "add the debris to the boards no one plays, but it can be simpler to save cpu"; DEBRIS WITH NO STEPS):
  the recording keeps where and when each block broke and each charge went off, with 5 chips a block and 14 embers a charge (`dmFar`), and each
  is a plain throw whose place is worked out from its age when it is drawn (`dmFarItems`): nothing stepped, no bounce, no block met, no tumble,
  gone where it comes down or at the frame's edge. In the probe a level 5 recording had 58 of these bursts, at most 168 bits at once and 4.5 on
  average, 0.004 to 0.007 ms a frame a board; the recorded blocks and par are the same with them. A board under 50 px still holds still.
- **The steel moves** (Dec 30: "the eight balls never move"): the black blocks, which look like the 8, were `fixed` and read as a fault. They still
  never break and still do not count as standing, but are shoved by what hits them, `DM_HEAVY` (3) times a block's weight, and a blast throws them a
  third as fast (`dmFrame` sees to that, since the engine's ring asks a ball's size and not its weight). In a probe of twelve boards at levels 3 to 5
  each steel ball rolled, ending 1.1 to 12.6 from where it stood, every board came down, and the steady hand took 64 charges where it had taken 75; par is
  its count and goes with it. The smoke test was not run.

### Pool golf (Dec 12)

Asked: "the pool engine is so good, let's use to redo the golf hole application." Of three ways put (a new golf on the engine, golf's ball run
on the engine, or the engine's ball model in golf's own world), "New golf on the engine": a game of its own in the pool family, mini golf left
as it is. An entry of `MATCH` ('pgolf', id `poolgolf`, `POOLGOLF_APP`), one player.

- **A hole a board** (`pgLayout`, by the board's number, level and a variant): the tee near the left rail, one cup toward the right
  (`PG_CUP` 0.45, a ball's width: the engine drops a ball whose centre passes over a hole at any speed, so a narrow cup asks for a true line),
  bumpers (the engine's fixed balls, as bumper pool's, red posts) and from level 3 fences (rows of small posts touching, at an angle across the
  way, brown). By level (`PG_SHAPE`): bumpers 1–5, fences 0, 0, 1, 1, 2, the cup up to 8 down to 4 in from the right rail; from level 2 the
  first bumper stands on the tee–cup line. Every gap is wider than a ball (`PG_GAP`).
- **A stroke** is a pool shot (the cue, aim, power and spin as the pool games); the next is from where the white stops. In the cup, the hole
  is done; off the table, a stroke more and the ball back.
- **Par** is a steady player's (`pgSteady`): each stroke the best of 11 aims within 40° of the cup and four powers (`pgBest`), the one that
  drops, the softest, else the one ending nearest the cup, struck with a hand's error (1.2° of aim, 4% of power, seeded), so a shot only a
  search could repeat is no hole in one. A hole it cannot finish in seven strokes is not kept (the next variant). Par its strokes, two at the
  least. Measured on six boards a level with the slope: steady strokes 1–3 at level 2, 1–2 at 3, 1–6 at 4, 1–3 at 5. The first try (every aim round the table,
  27, and a cup 0.62) banked a hole in one on almost every board.
- **A slope** (Dec 12, the same day: "add a slope to pool golf"): from level 2 the table slopes (`PG_SHAPE`, its most 0.002, 0.003, 0.004,
  0.005 by level, each board a share of that at its own heading; the cloth's drag holds a ball up to about 0.011), drawn tipped ten times
  over (`PG_TIP_SHOW`, the tilt table's `tiltItems`, the cloth a slab of its own), so a putt bends and runs on downhill.
  **An engine fault found**: on a slope the engine's rolling ball loses its drag. `cloth` measures the slip, adds the slope's pull, then
  cancels the slip it measured before the pull, so the pull's share is left as slip and the next tick takes the sliding path again, every
  tick: on a putt 6,600 sliding ticks to 1 rolling (19 to 1,145 level), counted in a scratch copy of the engine. The rolling drag acts only
  on the rolling path, so a putt on a slope of 0.0016 (a sixth of what the drag holds) rolled 49–86 units against 14–30 level, and a ball
  along a rail chattered 3,083 times until the engine's 45 s cap. The fix belongs in wander's `pool-engine.js` (measure the slip after the
  pull), then copied here; until then pool golf's own hook (`TRAP`) sets rolling again a ball whose slip is no more than one tick of the
  slope's pull (a stroke's spin is far larger and left alone), while the slope is one the drag holds (`pulled`). After it the same putt runs
  16.5 downhill, 12.3 uphill, 14.1 level, and no flight of sixty ran past 541 frames. (A first remedy, setting still a ball slower than
  0.15 a second, treated the chatter and not its cause; it is gone.) The tilt table, gravity wells and avalanche tilt past the drag, where
  the lost drag matters less, and are left as they were.
  **Fixed in the engine** (Dec 13: "fix the cloth so a ball rolls on a slope"): wander's `cloth` reads the slip again after the slope's
  pull, so the slip goes in the tick it can and the ball rolls, the drag acting; copied here verbatim, and pool golf's hook for the
  leftover slip (`hold`, `left` in `simPgOn`'s `TRAP`) is gone. Measured in the page, headless: a putt of power 6 runs 12.52 downhill
  (slope 0.004), 5.82 up, 7.94 level, the same as with the hook; the steady player's par on six boards a level from 2 to 5 is the same
  on 22 of 24, two at level 4 harder (2 to 4, 3 to 4), its seeded hand meeting a post a little differently. In wander: a stunned ball
  on a slope of 0.002 ran 405 downhill before, 2.43 after, and the tilt table's steady hand clears a little faster (6.3, 7.7, 8.5, 8.5,
  9.4 s by level against 6.9, 8.8, 10.0, 9.4, 11.1), under its par. A level table is untouched. No page error. Not run: the smoke test.
- **Too fast to drop, and the drop seen** (Dec 12: "if the ball is going to fast it should no fall in the hole.   add animation for ball failing in
  the whole"; asked which game, "Pool golf only"). The engine drops a ball whose centre comes over a plain hole at any speed; that stays the
  engine's, and pool golf's hook (`TRAP`, which the engine runs on each ball after it moves and before it asks the holes) judges the white as
  its centre comes over the cup: unsupported, it falls under G while its centre crosses what is left of the cup ahead, and drops only if it has
  fallen its own radius by the far edge, ½·G·(ahead/v)² ≥ r (`PG_DROP` 1; Holmes's putt, *Am. J. Phys.* 59, 1991, in its simplest form, no
  rebound off the cup's back). Too fast, the engine's hole is closed (`HOLES[0].r` 0) until the ball's centre leaves the cup, and it rolls on
  over; a glancing line has less cup ahead and lips out slower. Through the middle the most a ball carries and drops is 0.9·√(G/(2R)), about
  11.8 at the page's top. The drop itself was drawn already (the pool games' `sinking`: into the hole's middle, a turn, a third its size and
  under the cloth, 0.5 s), but never seen here: the white is the only ball moving, so its flight ended in the frame it dropped. The flight now
  holds its last frame `PG_HOLD` (0.7 s) after a drop. Probed in Node on the workers' own text (a level hole, the cup 12 ahead): through the
  middle, struck at 8–15 it drops; at 20 (13.6 at the cup) it rolls over, comes back off the rail and drops; 0.35 off the line, struck at 13
  (7.9 at the cup) it lips out. The page loads with no error. Par is the steady player's flights, so it counts the rule; boards' pars are made
  afresh on the workers. Not checked: the smoke test's parts, the drop by eye.
- **The lip-out slows and turns** (Dec 12: "make the lip-out slow and deflect the ball"): a ball passing over the cup meets the far rim as its centre
  leaves it; with n the pair from the cup's middle to the ball there, the part of its motion along n is cut to `PG_LIP` (0.45) and the part along the
  rim kept, and it leaves rolling. Straight through the middle it only slows; on a glancing line the rim's push, toward the cup's middle, swings it
  across the line it came on (a horseshoe). Probed on the workers' text: 0.35 off the line, 9.6 at the cup leaves at 7.7 turned 19°, 7.9 leaves at
  6.1; straight through at 13.6 it rolls on slower, comes back off the rail and drops. Par is the steady player's flights, so it counts the lip.
  Not checked: by eye, the smoke test.
- **Cost.** The search is 11 aims within 40° and four powers (`PG_AIMS`, `PG_POWS`), the fences' pegs 0.22: a hole takes 20–50 ms to make at
  level 2, 0.1–0.8 s at levels 3–5, made a slice at a time (`pgSoon`, the board you are on first); a board shows its bare table meanwhile. The
  flight runs on the workers too (`simPgOn`, in `FLY`), and a board no one plays shows the steady player's first stroke (`pgShow`, the crowd's loop).
- Its own row (`pgTiles`): ⛳ stroke, ◀ ▶ aim, − + power, ◉ spin, ↻ start the hole again, ⏭ the next board.
- Part 5's pool golf check: bumpers, fences and slope by level with every gap wider than a ball and every slope one the drag holds, sloped putts that end their flights, the steady player finishing and setting par, the
  row, a stroke from the row, the steady player's strokes holing it with stars, a board no one plays shown.

### Pool golf: holes made on the workers, so the power bar is there (Dec 12)

Asked: "add vertical bar that other pool tables have to change the ball speed. why is it so slow to initialize boards?" The bar (the pull strip,
`CTL.pull`) was already pool golf's as every pool table's; it shows once the board has a game, and a board had none until its hole was made.
Holes were made a slice at a time on the page's own thread (`pgSoon`), the board you are on with 18 ms a frame and the rest in the boards'
share (6 ms in 12), and a job went on only when its board asked again: measured on opening, the board you are on was ready in 0.9 s, but of
the 46 asked for only 17 were made in 40 s and the rest had stalled, so a board you then went to had no game and no bar. Now each hole is
made on a worker (`pgNext`, a `pgId` message, as domino chains' `chainId`; the board you are on first, the rest a worker each with one kept
free for the boards' flights): `pgLayout`, `pgBest`, `pgSteady` and `pgMake` moved into the ON THE WORKERS TOO block beside `simPgOn` (a
ball's `pgk` is pkey's sum written out, the workers having no `pkey`). Measured: the board you are on ready in 0.9 s with its bar up, all
22 holes asked for made in 2.7 s. Where there are no workers it is made here a slice at a time, as before.

### The power bar sets the power, it does not shoot (Dec 12)

Asked, of pool golf: "the power bar should not launch the ball", then "change all boards". Since Nov 28 the bar at the right (`CTL.pull`) shot
when you let go of a pull ("pull down and let go to shoot"), and a tap on the table shot at the last pull kept (`PULL.f`). Now on every pool
table a press puts the power where the finger is on the bar, measured from its top (no longer from where the press began), a drag moves it,
and letting go keeps it (still remembered as `trickshots.pull`); nothing is struck. The shot is a tap on the table or the white, the row's
Shoot (pool golf's ⛳) or Space, at the game's power, which the bar and the row's − and + both set; the bar's fill shows the game's power
while it is not held. Part 5's trick shots check now wants a real pull to set the power, shoot nothing and leave the bar up; pool golf's, a
real press two thirds down the bar setting the power to about 40 and striking nothing.

### The minimap turns the board evenly (Dec 12)

Asked: "it's hard to rotate the board with the minimap". Since Nov 27 a drag on the minimap (`#tsMap`, every pool table's) turned the view by
the angle the finger swept round the minimap's middle: near the middle a hair's move swung the board half round, and a straight drag hardly
turned it unless the finger circled. Now the turn is how far the finger travels across the line to the middle, at a fixed rate (`MAP_RAD`,
50 px a radian), wherever on the minimap it is; within `MAP_MID` (14 px) of the middle, where that line has no direction, by its sideways travel.
Measured with real drags on pool golf (the board's heading changes by less than the finger's own reading, as before): 50 px across the top
38° (42.9 before), 50 px down the right side 37° (47.9), 30 px across the middle 24° (−105.5 before), a 4 px jiggle at the middle 3.7° (300
before). A tap still centres the board. Part 5's pool golf check makes the drag across the middle and the jiggle.

### First person: the view from a ball (Dec 14)

Asked: "add a first person view to the menu. pick a random ball". Every pool table's menu (trick shots' and each `matchApp`'s, so pool golf,
the tilt games and the rest too) has **First person** (`fpvItem`): on, the camera rides a ball of the table you are on, picked at random (and
again when the one ridden drops; `fpvPick`), its eye just above the ball's top, nearly over its middle (2.3 ball radii up, 0.4 behind), looking
the way the ball rolls (over the last tenth of a second of the shot's frames), or at rest along the aim if it is the white and else at the
white, the turn eased (`fpvView`). The field's camera cannot do this itself (it circles a point on the ground no lower than about a fifth of a
board's width, tilted no less than 35°), so the field asks the app every frame for `cameraOverride()` (`docs/field.md`) and the pool tables
answer with the eye, the look, a 75° field of view and a near plane at 0.3 of a ball's radius. Off, the field's own view is back as it was.
Taps and drags are still the game's: the cue is aimed from wherever the camera stands. Seen in screenshots on 9-ball: from behind the 1, the
white and the aim's dots ahead; riding the white into the rack. Part 5's pool golf check turns it on and off.

### First person is a way to watch (Dec 14)

Asked, of First person: "it does not work very well. let' simplyfi and not let the user interact, just watch the games. move the camera to
follow the board", then "follow the cue ball if possible, pick a ball that is moving". Riding a ball while playing (aiming from inside it, the
camera's own idea of where to look against the cue's) was not good, so it is now only to watch. While it is on, the board you are on plays
itself as a board no one plays does (`viewOf` treats it as not yours: its game is let go as a board left is, and it shows a game played ahead,
a recording or a solution), its view is kept each frame (`FPV.V`), and the camera rides a ball of it: the white while it is on the table, else
a ball that is moving (one of those moving, at random), else the one it had. It looks the way the ball goes, eased, or at rest at the nearest
ball; its eye just above the ball's top, lifted with the ball when it jumps. Taps, presses, drags and keys on the table do nothing
(`claimsPan`, `onCellTap`, `onCellHold`, the keys), and the cue's controls, the bar and the minimap are put away. Off, the field's view is back
and the board is yours again, afresh. Seen in probes: 9-ball riding the white into the rack as the board plays its game; the tilt table, with no
white, riding the 7 among the holes. Part 5's pool golf check: on, the white followed with the eye just above the cloth and the table taking no
press; off, the view back and the board yours.

### First person: off with another game, and the board watched plays (Dec 14)

Asked: "turn off first person when switching to a new game. the first person should follow an auto play board." The field calls the old
app's `onLeave` on a switch, and the pool games' turns First person off there (its state is shared by every pool game, so going from one
pool game to another turned it on in the next). The second half was a fault: on 8-ball and 9-ball the board watched stood with its cue held.
Two causes. A game kept on the board you were on (zoomed out, nothing else brought in) stood at rest waiting for your shot; while First
person is on a kept game at rest is set aside (not dropped: off, it is there again) and the board plays itself. And from a ball's eye the
field past the table is in view, dozens of boards, each asking the workers for its shot every frame (about 250 asks a second, 50 waiting),
so the board watched waited behind them; while First person is on the other boards are bare tables, asked nothing (`FPV_BARE` in `viewOf`).
Probed: 8-ball, 9-ball, pool golf and bumper pool all playing under First person. Part 5's last check: on 8-ball the white moves, and
bringing up bumper pool turns First person off.

### First person: the camera raised (Dec 14)

"move the camera up a little to give a little perspective on the board. hard to see much down here." The eye was just above the ball's top
(2.3 radii up, 0.4 behind), so the cloth was seen edge on and little of the table showed. It is now 4 radii behind the ball and 6 up, looking
down about 20° to a point 10 radii ahead on the cloth: the ball stands at the foot of the view and the table opens past it (seen in a probe on
9-ball: the white in front, the 9 and 5 beside it, the cushions and pockets ahead). Part 5's pool golf check now asks for the eye above the
cloth and looking down.

### First person: the Cauchy in the ball's forward horizon (Dec 14)

"let's think about showing cauchy in the balls forward horizon", then "yes, but I suspect that this will be visually complicated. might need
menu options to show different ways to conceptualize the cauchy." The menu has "Cauchy:" beside First person, stepping off → fan → heat →
rings (fan by default), drawn only on the board watched and only while First person is on (`fpvCauchy`, after the balls in the board's pieces):
- fan: 24 lines at equal turns across the half turn in front of the ball, each to the first thing it meets, gold at a ball and pale at a
  cushion. On a straight cushion the ends crowd at the foot and spread to the sides: the lighthouse, the Cauchy laid on the cushion.
- heat: the cloth ahead tinted by 1/(1 + s²), s the way across over the way ahead (cos² of the bearing), hot straight ahead. Changed the
  same day ("the density map seems uniform not highest in the center": the heat per bearing is the same all along a ray, and all the screen
  shows lies within about 37° of the look, over 0.64): now the Cauchy centred on the look laid on the cloth, the point looked at (one thumb
  ahead) its peak, (1 + (ρ/H)²)^(−3/2) a distance ρ from it, in a heat palette linear in the heat (green, red, orange, pale yellow at the top).

### First person watches the strong players (Dec 14)

"the game seems weird, the pool shot seems bad, sometimes nothing is hit." The board watched shows a game played ahead (`POOL_GAMES`), and it
was picked from any level, where the players of levels 1 and 2 miss on purpose. Under First person it now picks only from levels 4 and 5 (its
own key in BG, `!` after it, so the board's own game is back when First person is off). Looked at first: `tools/bake-pool.mjs` run again
wrote the games byte for byte as they were, so they are not stale against the engine (bakedCheck's drift is the rules': the white in hand,
a ball spotted). Shots of the games written that touch no ball with the white (`bakedMiss`, a probe's helper), at levels 1 … 5: 9-ball
1, 1, 0, 0, 0 of about 20 a level; 8-ball 3, 0, 0, 1, 0 of about 50; straight pool 3, 3, 0, 0, 0 of 80; three-cushion 9, 6, 3, 2, 0;
bumper pool 4, 4, 4, 2, 1 of about 10, its player missing at every level (left as it is, noted).

### First person rides an auto board, untouched (Dec 15)

"the auto boards seem fine, why can't you just use one of them?" Yes, and it is simpler: First person no longer takes over the board you are
on. Turned on, it picks a board that plays itself as every board no one plays does (`fpvPick`): the board in front of you if it holds no game
of yours (not LIVE, nothing kept in GAMES), else the nearest beside it that holds none. Its view is kept for the camera, which is put over
that board wherever it lies (its grid place times the spacing), and the other boards are bare tables meanwhile (as before). Gone: the board
you were on shown as no one's (`here` set aside, your kept game set aside), its own cache key and the strong players' games only (Dec 14,
the entry above). Your game on your board is untouched. Probed: 9-ball 10 shots of 10 and 8-ball 11 of 11 touching a ball, the camera over
the board beside yours.
- rings: arcs at H·tan(kπ/16), k = 1 … 7, H the distance to the nearest ball ahead (a ball width with none): teal inside H, gold at it,
  violet past it; half the addresses within one thumb.
Seen in screenshots on 9-ball: the fan reads best; the heat is a little tiled (overlapping discs); the rings bunch near the ball and spread
past H. Part 5's First person check steps the item through all four and counts each one's pieces.

### Pool hockey: no wells, and a resting finger keeps the mallet (Dec 7)
"remove the gravity wells from the pool hockey and fix player, it is hard to move the pieces." The wells are gone from pool hockey (the table
flat again, the rounded corners and the opening faceoff kept). The hard-to-move mallet was traced with a real mouse: a finger that rested still
for half a second while holding the mallet was the field's long press (Nov 28: "Restore the standard long press behavior in the pool games."),
which took the press away, so the mallet stopped following the finger until it was lifted and pressed again (the mallet held at its first
place for 20 s while the pointer went round the table). Now a press is the game's for as long as a real-time drag is under way (`keepsPress`,
true while `DRAG.rt`: pool hockey's mallet, the tilt table's, gravity wells' and avalanche's tilt, the slingshot's pull); every other press in the
pool games is still the field's long press. The smoke check now also rests the finger past the long press and moves it on, the mallet following.

## Shepherd: the swarm, held as pairs (Dec 9)

Tom, Dec 9: "Make a game that uses the swarm and  trig free swarm engine", after wander's VSK run (`plans/vsk-plan.md` there:
the Vicsek flock with each heading held as a pair and the noise a turn composed by tangent addition, the same model as the
paper's angles to 3 × 10⁻¹⁶ a step and no trigonometric call in 3.65 × 10⁹ particle-steps). `SHEEP_APP` (`?app=shepherd`),
after Whack-a-mole.

- **The game.** A meadow, a fold against one edge, a flock; you are the dog. A press or a drag on the board you are playing
  sends the dog toward the finger (`claimsPan`, `onPan`, `AIM`; `claimMargin` 0.05), at most `dogV` a step. A sheep within
  the dog's reach turns away from it, and every sheep turns with the free sheep it can see and wanders a little. Pen the whole
  flock in two minutes (`ROUND_T`). Within par ★★★, within 1.5 × par ★★, any sheep in ★. Best: the quickest whole flock on
  each board (`shepherd.best`).
- **The swarm** (`SWARM` inside the app): Vicsek's rule in pairs. The neighbours' pairs are summed with the sheep's own, the
  dog's push added (the pair away from the dog times the neighbour count over the distance), the sum divided once by its
  length, and the noise pair composed as (cp − sq, cq + sp). The noise's bound is written by the level as a slope `k`, so its
  pair is (1, k)/√(1 + k²) and no cosine is asked for. The noise is drawn uniform in its sector by rejection from the bound's
  box, with one cross product. Walls reflect a sheep by its pair's sign. The drawing sets a sheep's face ahead of the body
  along its pair; in a recording, along the step between two frames, which is the pair times the speed. A probe that
  wrapped Math's functions counted no sin, cos, tan, atan, atan2, asin or acos through a level-5 round, its recording and
  its drawing.
- **The steady shepherd** is Strömbom's rule (Strömbom et al. 2014): collect the farthest stray when it is farther than
  `gather` √(free sheep) from the flock's middle, otherwise drive from behind the flock on the line from the fold. A board
  is kept only if it pens the whole flock in the round; else the next of eight seeds is tried (`meadow(idx, lv, try)`). Its
  time is par, and its round, recorded every second step, is what a board no one plays shows (`shown`, `BOARD_KIT.frameAt`),
  computed in the boards' share of time (`boardSoon`, `BOARD_KIT.budget(8)`).
- **Measured** in the page, 30 boards a level: every board kept. Median pars were 33.0, 49.5, 47.2, 30.9 and 38.3 s, and
  5 to 9 ms went to a board's round and recording. A round driven by the steady rule through `AIM` on the page's clock
  penned 16 of 16 in 25.1 s against par 43.6, with no page error. No smoke check was added (a probe only, Nov 21's rule).

**The engine is wander's (Dec 9).** Tom: "Proceed", to sharing the flock held as pairs as the pool engine is shared. The pair
arithmetic (the bound from a slope, the noise drawn as a pair, a pair divided by its length, the turn, a heading drawn from
the disc) is wander's `swarm-engine.js`, carried verbatim inside SHEEP_APP between `// >>> copied from wander, unchanged:
swarm-engine` and `// <<< end of swarm-engine`; the board, its walls, the dog, the fold and the steady shepherd stay in
SHEEP_APP's `SWARM`. `tests/swarm-sync.mjs` (and the "Swarm sync" workflow, on every PR and weekly) fails when the copy
drifts from wander's main. Wander checked the engine against its Python Vicsek model (VSK run 3: the same model to
1.3 × 10⁻¹⁴ after 200 steps, no trigonometric call). Measured here: Shepherd before and after, 200 rounds and 301,694 steps
in Node from the same seeds, every place, heading, dog and count bit for bit the same; in the page the five levels' median
pars unchanged (33.0, 49.5, 47.2, 30.9, 38.3 s), a played round penned 16 of 16, no trigonometric call, no page error.

### The white placed for the break (Dec 16)

"should the user be able to move the cue ball when breaking or when it fell in a hole the previous turn", then "yes" to placing it on the
break. After a scratch the white was already in hand anywhere (`N.hand`, the tournament rule; bowling's gutter scratch on the head string).
Now on your break in a game that racks (`brk`: nine-ball, eight-ball, one-pocket, bank pool, straight pool), before the first shot, the white
drags anywhere behind the head string (x ≤ HEAD[0], the quarter of the table nearest you), held at the line if dragged past (`brkHand`); the
title says "your break: drag the white anywhere behind the head string" (`handSay`, which every game's title now uses for the hand). The
computer breaks from the head spot as before. Part 5's last check drags the white behind the line, past it, and after a shot. (Every game with a break since Dec 24, below.)

### The computer places the white for its break; the ditch's mark (Dec 16)

"the computer should place the cue on the break to". It broke from the head spot every time. Now (`compBreak`) it puts the white behind
the head string, up to a twelfth of the table further back and across most of its width, chosen by the board's number, and drives it full
at the rack's front ball. This applies wherever the computer breaks: the games played ahead (`bakeGame`, re-baked), a board playing live
(`bgNew`, `nineRecGen`) and games played out (`matchAuto`).

Checking the new games found an older fault. A baked table marked a ball in bowling's ditch with a `d` after its place, but `d` is a
base-36 digit, so a place ending in 13 was read back in the ditch with its last digit lost, about one place in 36. In one 9-ball game the
computer aimed at a ball "in the ditch" for 30 shots. The mark is now `~` (`tableCode`, `tableOf`), and the games are baked again.
Shots that touch no ball (`bakedMiss`, levels 1 … 5) after the fix:
- 9-ball 0, 1, 1, 0, 1 (of 20 to 44)
- 8-ball 6, 1, 0, 0, 0
- straight pool 4, 0, 0, 0, 0 (of 80)
- three-cushion 5, 8, 2, 2, 0
- bowling 0 at every level
- bumper pool 9, 4, 2, 2, 1, its player still weak

### Stack pool (Dec 22)

"Open the games project.   ReRead the pool engine. Lets make a new pool game, but pool balls are increased to create a 3d  shapes on the break."
Asked which way to read it (the rack a shape, the break throwing the balls up into a shape, or both), Tom chose "The rack is the shape".
`STACK_APP` (`TRICK_APP.stack`), id `stackpool`, an entry of `MATCH` ('stack') after crowd pool, whose rules and board-no-one-plays it uses.
- **The shapes** (`stkPlaces`, `rackStk`): a pyramid, a cube, a ball, a tower, a temple (four-sided pyramid), a ring (a wheel on its edge), a diamond
  on its point and a spiral stair, by the board's number in turn. 19 to 43 balls at level 1, 80 to 135 at level 5, 0.8 to 0.62 of a pool ball across
  (`STK_BR`), their weight as their size cubed; the white a full ball.
- **The flight** (`simStk`, `stkTouch`, `stkSolve`, ON THE WORKERS TOO). Wander's engine is not changed. It has no ball lying on another (`inAir` is a
  jump's brief touch), so while any ball is up the touches are solved together here, ten rounds a substep, restitution 0.9 for a hit and none for
  a touch slower than the engine's `BOUNCE`, the grip the engine's `gripOf`; the cloth, the cushions, the pockets and the fall are its `own`. With
  every ball down it is the engine's tick, and a shot with none up is its `simulate`, to the bit.
- **A rack stands until it is touched** (`held`). This is the game's, not the physics': most of these shapes would not stand by themselves.
- **One speed all through** (it was slowed while it fell) and **a gentler fall** (`stkPull`): the notes below.
- **A ball on the rail's wood** bounces and rolls on off the table; off the table it comes back to the nearest free place round the foot spot, the
  white round the head spot (`stkRespot`), since crowd pool's line of forty places can be full.
- **The strike does not wait** (`shoot`, `g.anim.wait`): the preview has the white's way to the rack, shown at once, and the whole flight comes from a
  worker and takes its place. While balls are up the aim shows that way alone (`prev` on the entry, `stkPrev`).
- **The rules** are crowd pool's (`crFinish`, `crTitle`, `crPlanGen`), what differs by kind in `CR_SPEC`: 12, 12, 11, 11, 10 shots; par 0.56, 0.48, 0.51,
  0.47, 0.5 of the rack, what the computer's steady hand sank (`crAuto`, all eight shapes a level, measured again as the fall was changed).
- **Measured** (in Node, each shape at levels 1, 3 and 5): a break takes 50 to 220 ms to fly; from one picture to the next the balls' energy never
  rose; a hard hit can press two balls into each other for a moment, up to 43% of a radius at worst; no ball left lying on another at the end.
- **Checked** (part 5, "stack pool"): what the check's own comment lists. Looked at in a headless browser: all eight shapes, a break and what it
  left. Not played on a phone.

### The slingshot's smoke check reads the puzzle's title (Dec 22)

"Fix slingshot check". It had failed on `main` since the first nine boards became puzzles (Dec 6): the check plays the first board and still looked
for "Slingshot — level …", where the title now says "Slingshot puzzle 1 of 9: Three in three …". Every other value it reads was right, so the
check was brought up to the title and the game left as it is.

### Stack pool: no spurt once the balls are down (Dec 22)

"It unnaturally accelerates ball speed after all balls on the table". The fall had been shown at a quarter speed, then at half, then as it is, and each
step back up looked like the balls being pushed. The slowing is taken out: one speed from the strike to the last ball at rest, as every pool game here.
- **Measured** (in Node, the eight shapes at levels 1, 3 and 5; the balls' mean speed as pictured, four pictures after against the four before, from a
  fifth of a second into the fall): the most it rose was 1.8 to 2.1 times before, 0.93 to 1.15 now. Every ball ends where it did, to the bit, so the
  pars stand. The last ball is down 0.5 to 0.8 s after the strike (1.2 to 2.0 before) and a break is over in 4 to 6 s.
- **Checked** (part 5, "stack pool"): the same measure on one break, under 1.4.

### Stack pool: the heap comes down gently (Dec 22)

"It looks unnatural,  the balls seem to increase speed as they down." With the slowing gone (the note above) it was the fall itself. No ball was pushed
(none gains speed as it lands, the energy only falls), but at a real table's pull the heap's height turns into speed across the cloth: the balls left the
break at 2 to 6 across the cloth on average and were at 6 to 11 a quarter of a second later, while still coming down.
- **A quarter of the pull** (`STK_G`), for the balls while any is up; the cloth's grip, the cushions and the flat table are as they were. Tried: 1, 0.5, 0.25
  and 0.15 of the pull, restitution 0.9 and 0.5, and four times the grip between balls; the deader knocks alone hardly helped. This is the game's, not a
  real table's.
- **Measured** (level 3, the balls' mean speed across the cloth, just after the hit and at its most after): 2.4 to 3.8, 3.4 to 3.6, 3.6 to 5.0, 3.7 to 5.1,
  4.3 to 4.4, 4.2 to 5.5, 5.5 to 6.7, and the spiral, the tallest, 1.8 to 4.0 (it was 2.8 to 7.1, 3.5 to 6.7, 3.7 to 8.9, 3.9 to 10.6, 4.1 to 5.9, 4.3 to
  9.4, 5.7 to 10.6, 1.8 to 10.0). The last ball is down 1.0 to 2.1 s after the strike, at levels 1, 3 and 5; none is left on another.
- **The pars**, since a gentler break sinks fewer: 51%, 51%, 47%, 52%, 46% at levels 1–5 (level 1 on Easy, the only place it comes).
- **A late flight no longer skips** (`stkLand`): when the worker was still flying the break as the white reached the rack, the picture was held and then
  joined the fall as far on as it had waited. It goes on from the picture held. The hold itself is still there on a slow device.
- **Checked** (part 5, "stack pool"): the cube's spread under 1.5 times the break's own, and the late flight's clock.

### The power is the player's; stack pool's hard break (Dec 22)

"The power bar resets when I move to a new board.  Only the player should be able to change it.   The default power bar setting should be 50%.   At high
power setting, the break is unnatural."
- **One power for every board of every pool game** (`POWER.v`, localStorage `trickshots.power`; 31, half the bar, the first time), changed by the player
  alone: the bar, the row's − and +, the keys (`myPower`). A new board had come with its game's own (52 for a break, 16 for bumper pool and pool golf),
  and the computer's shot left its power on the bar. The computer still strikes at its own; the player's is back for the player's shot (`ownPower`).
  A solution the player asks to see lends its power for one shot (`g.lent`). This takes the place of the bar's last pull (`PULL`, Nov 28), which was kept
  but which no new board took. An entry's `cue` power is now only for the boards no one plays and the checks.
- **A ball flung about.** Of 266 breaks, 13 (11 of them at full power) had a ball move farther in one picture than the white could: knocked up over a pocket's mouth,
  where there is no cushion for the engine's off-the-table rule to ask, it flew on out over nothing, as far as 7 past the rail, and was put back at the
  rail as it came low. Now, past the rail's line, it goes down the pocket if it is over the hole, is off the table if it is wholly past, and bounces
  on the wood between. None in 293 breaks after.
- **A heap that hung.** At a quarter of a table's pull (the note above) a full-power hit threw the whole heap off the cloth and it stayed up, some 0.4 s.
  The pull now grows with the white's speed as it meets the rack, past half the bar's (`stkPull`): a quarter up to 31, about half at 60. Level 3 at
  full power, a quarter against this: balls lifted 12, 7, 27, 17, 23, 1, 20, 1 (by shape) against 6, 3, 14, 6, 17, 0, 10, 0; the last ball down in
  1.1 to 1.4 s against 0.8 to 1.1. The mean speed across the cloth at its most is 5.1 to 9.0 (3.8 to 7.0). The square of the speed was tried: nothing
  hangs, but the spread is 6.0 to 11.0, a real table's, which is what looked wrong before.
- **The pars** again: 56%, 48%, 51%, 47%, 50%.
- **Checked** (part 5): in "stack pool", sixteen full-power breaks with no ball flung about, and the pull; "the power is the player's", a real press on the bar.

### Weak spot: a building on legs, and one of them holds it up (Dec 22)

"stack pool is very cool, never seen anything like that". Of three ways offered to go on (new shapes; aim for a weak spot, a few balls holding up the
rest; the break seen again in slow motion), "Yes, build the weak spot version". A game of its own, `WEAK_APP` (`TRICK_APP.weak`), id `weakspot`, an entry
of `MATCH` ('weak') after stack pool, so the game Tom likes stays as it was: its flight is the same to the bit.
- **The buildings** (`wkPlan`, `wkBuild`): a block, a stair, a crane, a castle, a bridge, a temple, a cross and a horseshoe, in turn, 34 to 117 balls by the
  level, held two balls off the cloth (the white goes under) by four to eight legs, the black balls.
- **They are lightly stuck together** (`held` 2; `wkSolve`, `wkFall`, ON THE WORKERS TOO). A push that would send a ball off faster than `WK_STICK` (8)
  knocks it loose, that much slower; the tick is solved again with it loose until no more come. A ball with nothing left of what it rested on falls. A
  piece stands while its weight is over the feet it has left, and comes down whole, leaning that way, when it is not. The rest stays for the next shot.
- **The weak leg**: the one without which none of it stands (at level 1, on Easy, there can be two). It is on the side where the building is heavy and
  its legs are few. The first try chose legs by chance as the board was made: 5 to 200 ms a board here, far too long for a field of boards on a phone, and
  half the shots at other legs brought it all down too (three quarters at full power). So the layouts are worked out ahead by `tools/bake-weak.mjs` (`WK_LAID`,
  six to a building and level, each also in the mirror) and the ones kept are those that play best.
- **Measured** (the tool, in Node, all 240 layouts): the weak leg struck at a quarter, half and three quarters of its width at powers 16, 31 and 60 brought all of
  it down 2,169 times of 2,169. Of shots spread over the rest of the building 31 in a hundred did at half power, 58 at full: a hard shot can
  go through two legs. By level, at half power: 34, 37, 27, 31 and 23 at levels 1 to 5.
- **Played at random** (in Node, 529 shots, up to four on a board, at powers 12 to 60, on buildings as the shots before had left them): no ball left hanging or lying on another, none that
  jumped, nothing still standing had moved. The slowest flight took 1.6 s to work out, three at a time on a slow machine; in the page a worker does it while the white is on its way.
- **The rules** are crowd pool's (`crFinish`): 7, 7, 6, 6, 5 shots, and `WK_MORE` (2) more for all of it down at the first. Balls still standing cannot be sunk.
  Par (`CR_SPEC`) is what the computer's steady hand sank having struck the weak leg first (`wkAim`, `crAuto`, all eight buildings a level): 13 of 38 balls on average at level 1, 20 of 42, 21 of 69, 27 of 70 and 30 of 77 at level 5; a building of twice the balls gives only a few more, so par is a number for the level (`base`: 8, 13, 11, 16, 18) and 0.15 of the balls.
- **"Show the weak leg"** in the menu turns it yellow for one of the shots (`wkShow`, `wkWeak`; worked out from what stands, so it is right later on too).
- **A board no one plays** shows the shot at the building's middle, not its answer.
- **Checked** (part 5, "weak spot"): what the check's own comment lists. Looked at in a headless browser: a wrong leg and the right one, picture by picture.
  Not played on a phone.
- After a change to `wkPlan`, `wkSolve`, `wkFall` or the pool engine, `node tools/bake-weak.mjs --check` plays every layout again; without `--check` it makes new ones.

### Burst pool: a ball is a hundred motions that cancel (Dec 22)

"read the wander read write paper.    seems like each pool ball could be treated as cancelled relation space, say 100 relations that cancel each other out."
Tried first (in Node): a ball made of parts spread evenly behaves as the engine's solid ball over 2,000 hits, the same to rounding, and what its parts do
among themselves stays hidden as long as it sums to nothing. So as long as it holds, a cancelled ball is just a ball; the game is in undoing it. "yes,
let's use the pool balls to explore the ideas of the paper". A game of its own, `BURST_APP` (`TRICK_APP.burst`), id `burstpool`, an entry of `MATCH` ('burst') on
three-cushion's pocketless table.
- **A ball** is `BST_N` (100) parts, fifty pairs of opposite ways even in turn (`bstWays`), so they add to nothing, exactly.
- **It opens** (`simBurst`, ON THE WORKERS TOO) when one touch changes its speed by more than `BST_JOLT` (18; a full hit at the bar's half does, a soft one does not)
  or when it has taken in `BST_FULL` (20) parts. The parts leave at `BST_C` (40) with the ball's own motion added: evenly from a ball at rest, more of them ahead
  from one struck hard. A part goes through other parts to the first ball in its way, which takes in its weight and motion, or to a cushion.
- **A ball grows** by what it takes in (`bstR`, up to 6% wider). It has to: the engine takes a ball's weight from its size, and without it the total motion was off by up to 6%.
  Gold dots round a ball count the parts it holds, kept from shot to shot. The white gives up its own between shots and never opens.
- **The chain**: a ball takes in 100·asin(r/d)/π of an open one's parts at rest, 17 touching, 11 with their middles one and a half balls apart, 5 at three. So one neighbour does not open a ball and
  two do, and gathered past a certain closeness they all go together. Opening at 12 parts a single shot always emptied the table, at 30 almost never; at 20 it is
  one or two at first, then an avalanche of 5 to 12 as the balls fill.
- **Line balls** (Dec 22, "Yes, add the line balls to Burst pool", the offer being: "The parts don't have to be spread evenly to cancel. They can all lie along one line, half going
  each way, and still add to nothing."). Two to four of the balls by level, one to a group first, blue (`BST_LINE`) with a white cap at either end of the line.
  - Their fifty pairs all lie within 12 degrees of the line (`BST_FAN`), so they add to nothing as exactly, and until it opens the ball plays as any other, to the bit. That is
    the paper's open question made to be played with (R1671): two balls the same from outside, told apart only by opening.
  - Opened at rest, it sends 50 parts each way: a ball on the line as far off as ten of its radii opens at once, one fourteen off takes 18, one square to the line none. Struck
    hard, the jets lean with the hit, and one struck along its line sends one jet fast and leaves the other nearly standing. The cloth takes a part still out after two seconds
    (`BST_LAST`); without that a shot waited for such a one for ever (found playing at random).
  - The line is carried by the ball (`q`, a quaternion turned by the ball's real spin each tick, `bstTurn`): rolled along the line it tips over, rolled across it stays. Where
    the line leans up or down, it is taken as it lies on the cloth. A bar on the cloth shows it, on the little map too; the preview shows, in gold, where the jets of the first
    ball to open will go, and how a line will lie after a soft shot while the aim still reaches that far.
  - A ball with its stuff really along a line would be harder to turn one way than another; this one turns as a solid ball. Only its motions are on the line.
  - **Measured** (in Node): par stayed 2, 3, 3, 3, 3; the computer's hand, which does not think of the lines, now needs 2.5, 3.4, 2.9, 3.5 and 3.4 shots on average (5 to 12 boards a level).
    3,545 random shots: none off its place, none that would not end (the longest 7.7 s), none different the second time. The total motion is kept to a billionth but for the parts the cloth takes.
- **The rules** (`bstFinish`): open every ball. 8 to 12 balls in one to four groups, farther apart by level (`BST_SHAPE`), two, two, three, three and four of them line balls; 5, 6, 6, 6, 6 shots; par 2, 3, 3, 3, 3, three stars, one over
  two, else one; none if some are left. Par is what the computer's hand needed (`bstPlanGen`, 5 to 12 boards a level): 2.0, 3.1, 2.8, 2.5 and 3.0 on average.
- **Seen ahead**: the shot up to the first ball that opens, ringed gold if it will; what the parts go on to do is not shown.
- **On the cushions** (`bstSeen`): each part that gets there is a dot, in its ball's colour, piled where it landed. The white dots are where the parts would have
  piled had no ball stood in the way ("Curve" in the menu switches them). A shot's marks stay until the next.
- **What of the paper is in it** (wander, papers/reads-and-writes.md), and what is not:
  - *A thing is a write, and its faces may cancel* (§4, §13): the ball. That a ball is a hundred equal ways is the game's choice, not the paper's: how faces
    aggregate is open there (R1671).
  - *A read holds the relation space in K slots of equal weight* (§3), and its weight is 1/(1 + s²) (§1): the marks. Even ways onto a straight rail pile up as that
    curve, and half of those headed for it land within one distance of the ball either side, a = b (the nexus, §2): 0.5 exactly, checked.
  - *b = r/d read from where you stand* (§14): how many parts a neighbour takes in.
  - *A kick makes nothing new, it passes something on* (§4, §14): the parts carry exactly what the ball had. On a table without cloth the total motion, parts and all,
    is kept to a billionth at every step of forty shots, and the total weight likewise.
  - All of it is ordinary mechanics; it shows the paper's ideas and is no test of them.
- **Played at random** (in Node, 2,825 shots on boards of every level at powers 5 to 60, some with a raised cue): no ball off its place, none full and still shut, none different the second time.
  A flight takes 6 ms in the page here, the preview 4: which balls touch is only asked once two could have met.
- **Checked** (part 5, "burst pool"): what the check's own comment lists. Looked at in a headless browser at a phone's size. Not played on a phone, its sound not listened to.

### A board no one plays shows its own game's balls (Dec 22)

Found by the full smoke test ("Run the full suite"), burst pool's check: crowd pool, stack pool, weak spot, burst pool, domino chains and pool golf keep the shot
a board no one plays goes on showing in one place (`CR_VIEW`), and kept it by the board's number alone. After a change from one of the six to another the boards around
you could still show the last game's balls, and after a change of difficulty the last level's. It is kept by the game and the level too. Checked (part 5, "burst pool":
four games on the same board, one after another). In the same run blockout's sideways drag failed: its piece, pulled down by the step before, can lie wedged between the
cubes and the pit's side (21 of 259 tries), so nothing was wrong with the drag; the check lifts it first (0 of 207).

### A ball falls into its pocket (Dec 22)

"The animation for balls falling in pockets is unnatural.  Its like they are falling in a drain and the balls get tiny." The drop of Nov 28 slid a potted
ball to the pocket's middle while it turned round it and shrank to a third of its size over half a second. It falls now (`dropOf`, stepped 240 times a
second, called by `sinking`), wherever the pool games play a shot by the clock.
- **The fall**: from the last picture the flight has of the ball, at its speed there and its own size. It rolls on over the pocket's edge, turns down about
  it as its weight goes past, knocks softly on the far side if it is fast, and is gone once wholly under the cloth, which hides what of it is below; it
  goes darker as it sinks (`pos[i][3]`, which was its size, is the light left). The pull is half a table's (`DROP_G`), since at the whole of it a ball
  is out of sight in a tenth of a second.
- **A shot waits for it** (`dropsEnd`): a shot whose last mover was the ball going down had ended before the drop was seen.
- **Measured** in Node, 345 balls potted at speeds of 0.4 to 54: under the cloth in 0.16 to 0.22 s, none through the cloth beside the hole by more than
  0.001, none moved faster than 56. Looked at in a headless browser, a corner and a side pocket. Not played on a phone.
- Zero-g pool's own drop, into the corner of its cube, still shrinks: it has no cloth to go under.
- **Checked** (part 5, "a ball falls into its pocket").

### Zero-g pool: out through the corner (Dec 22)

After the table games' drop was mended ("Its like they are falling in a drain and the balls get tiny.") zero-g pool's was the last to shrink its balls;
offered as the next thing, "Yes". A ball a corner catches now flies out of the cube at its own size (`exitOf`, `exitAt`).
- **The way out**: from the last picture the flight has of it, at the speed it had there, it bends to the corner (a cubic with its place and speed at both
  ends), goes through and on for `ZG_OUT_D` (1.8 of the cube's 8) past it, fading once outside (`ZG_FADE`, four kinds, since an item has no opacity of
  its own); at a lower corner the board hides it as it goes under. Only a ball slower than `ZG_OUT_V` (3) is drawn up to that speed.
- `SINK_T` is gone: each pot has its own time, and the shot's end (`animEnd`), the gold corner and the pocket's sound follow it. The sound is never
  shorter than 0.2 s. The shot's frames are unchanged, so the rules see the same shot.
- **Checked** (part 5, "zero-g pool": 96 balls into the eight corners at four speeds, none jumping, all out of the cube; drawn at its own size, then
  fading, then gone). Looked at in a headless browser, an upper and a lower corner. Not played on a phone; the sound not listened to.

### First person begins from where you look (Dec 22)

Found by the full smoke test ("Run the full suite"): First person never began. `fpvPick` chose the board to ride by the board last brought in
(`target.boardX`), which a drag over the field leaves behind; the board beside that one is off the screen, is asked for nothing, and so there was no view to
ride. The same close behind the white, looking away from the board on its right, the one it always took. It goes by the place the view looks at now, takes a
board ahead before one behind, and asks for its first view itself. Seen in a headless browser: from boards three or more away it had not begun in 1.8 s, and began at once from the
board brought in. Checked (part 5, "First person", with a view dragged four boards along and three across).

Four checks beside it in part 5 leaned on what the checks before them left, and passed only alone: stack pool broke at the power of 4 an earlier check had set
(the power is the player's from game to game since this day), the view behind the white was asked for while the computer shot, the replay's game held its three
shots already (and then left the power's check a rack on the computer's turn), and the slingshot's title was read as the first board's. Each sets or allows for what it needs.

### Flock pool: the balls are alive (Dec 24)

"what new game could we create", and to the first of three put forward, "yes, build Flock pool". An entry of `MATCH` (`flock`, id `flockpool`), after burst
pool. Crowd pool's game (you alone, five shots, sink as many as you can) with balls that take fright at the white as it rolls near, turn away from it, and
turn with their neighbours, so the flock swerves as fish do. The first game on both of wander's engines, the pool table's and the swarm's, neither changed.
- **The fright** (`flkTurn`, once a frame, a push on each ball before the engine's own step): 0 to 1, by how near the rolling white is, or a share of the most
  frightened neighbour's, so a start runs through the flock; it wears off. The way is Shepherd's sum of unit pairs (its own, its neighbours', the way off from
  the white), turned a little by the swarm's noise. A calm ball is a pool ball and nothing more, which is why every shot ends.
- **By the level** (`FLK_N`, `FLK_BUNCH`, `FLK_SEE`, `FLK_K`, `FLK_AHEAD`): 10, 14, 18, 22, 26 balls, smaller farther out, in 1, 1, 2, 2, 3 bunches; they see the
  white from 3 to 4.6 away, wander more, and you are shown less of the shot, 1.1 s down to 0.7. A ball still going where the preview stops ends in a grey ring
  (`part` in `pathItems`), as one whose way is lost does; where the flock goes on to is yours to judge.
- **The same shot is the same shot**: the noise is drawn from where the white lies, so the aim shows what will be flown and a replay is the shot again. The level
  is kept on the balls (`flk`), so a flight anywhere, a worker's too, is the board's own.
- **The eyes** (`flkEyes`, the kind `tsEyes`): each ball looks at the white while calm and the way it runs when not.
- **A board no one plays** stands with its flock whole until a worker has picked its shot out of forty (`flkPick`, `picked`; `MATCH`'s new `wait`), then plays it.
- **Tried in Node first, to be dropped if aim did not matter.** The best first shot a search found, at three levels: at a run of 7 (`FLK_V`) it sank two thirds to three
  quarters of the flock, too much for five shots; at 3 a fifth to a third; 4 was kept, about a third. With the fright switched off, plain pool, the best first shot at 7 sank
  about a third as many, so the flock is the game.
- **Par** (`CR_SPEC`, 0.66, 0.74, 0.8, 0.72, 0.77 of the flock) is what a steady reader sank who sees only as far ahead as you do (`flkPlanGen`), 16 boards a level.
  Balls sunk by the reader, by shooting at any ball unread, by shooting anywhere: 6.6, 4.9, 2.0 of 10; 10.3, 7.0, 3.6 of 14; 14.4, 9.6, 5.8 of 18; 15.9, 12.9, 6.3 of 22;
  20.1, 14.4, 9.4 of 26.
- **Measured** in the page (headless): a flight of 6 to 14 ms, its preview 2 to 3; a shot lasts 4 s, 8 at most. In 1,346 shots at random every one came to rest, no two balls
  lay in one another and the ones flown twice agreed. One ball there came to rest past the rail's line, and two in 1,600 more at level 5; those two were in a pocket's mouth,
  the first was not looked at.
- **Checked** (part 5, "flock pool"): what the check's own comment lists. Looked at in a headless browser at a desk's size and a phone's. Not played on a phone, its sound not
  listened to.
- Found beside it: part 5's "a ball falls into its pocket" took the 8-ball game an earlier check left, and failed in a run where the computer had already put the 3 down there
  (the same on `main` without this change). It sets its own two balls now.

### The white placed for the break, in every game that has one (Dec 24)

"also on break all pool games should let the player move the cue ball.   some games already do this." Those were 9-ball, 8-ball, one-pocket, bank and straight pool (Dec 16,
`brk`). Now crowd, stack, burst and flock pool, weak spot, and three-cushion's opening shot do the same: before the first shot the white drags anywhere behind the head
string, held at the line, and the title says so (`place` in `MATCH`, `brkHand`, `handSay`).
- **Why a second name**: `brk` also has the computer break as in 9-ball, full power at the front ball from a place of its own (`compBreak`), which is no shot for these.
- **Three-cushion's white** may stand anywhere at the start, by the board's number; left alone it stays there, and dragged it goes behind the string.
- **Not changed**: bowling's white already slides along the head string; bumper pool has no white; pool golf's tee and domino chains' white belong to the hole and the puzzle;
  zero-g pool is watched, not played.
- **Par is as it was.** The steady player, given its first shot from the best of six places instead of the board's own, over the same boards: flock pool 9.7 to 10.2 of 14
  (par 10), 16.4 to 17.9 of 22 (par 16), 19.7 to 20.2 of 26 (par 20); crowd pool 49 to 53 of 66 (par 53); stack pool, weak spot and burst pool no better than chance.
  6 to 24 boards a level, so a ball either way is noise.
- **Checked** (part 5, the last check): all eleven games by the app's own hooks, flock pool by a real finger; seen with a real mouse in the six new ones. Not tried on a phone.

### Burst pool's stars under its own name (Dec 24)

Noticed while building flock pool, then "yes, fix the shared stars": bumper pool and burst pool both kept their best under `bp:`, so stars won in one showed in the other on the
same board and level. Burst pool's are under `bu:` now. A star kept before does not say which game won it, so all of those stay with bumper pool, and burst pool starts afresh.
The last check of part 5 fails if two pool games ever share a name again.

### Opposites: red and blue find each other (Dec 24)

"build Opposites next", the second of the three put forward with flock pool: red and blue balls pull on each other, and a red and a blue that touch both vanish. An entry of
`MATCH` (`opp`, id `opposites`), after flock pool, on wander's pool table with no pockets (`noPock`); the engine is not changed, the pull is a push on each ball before its step.
- **The pull** (`oppPull`, once a frame): K 4 over the square of the distance, a red and a blue together and two alike apart. The pushing apart was not in what was put forward;
  it is Charge lab's own law, and without it no crystal but the widest stood still. A ball at rest stays until the pushes on it pass 3 (`OPP_HOLD`), so a pair by itself stirs
  within 1.15 of each other, about a ball and a half; a rolling ball feels all of them.
- **The racks are crystals** (`OPP_RACKS`, `OPP_MAKE`), red beside blue as salt is: blocks, rings, slants, a plus, a stepped diamond, one to three on a board; 16 to 18 balls at
  level 1, 20 to 24, 24 to 32, 28 to 36 and 32 to 44 at 5, smaller and closer farther out. Always as many red as blue. The hardest any ball of one is pushed is 2.8 of the 3; the
  diamond at level 5's spacing came to 3.1 and fell in by itself on 55 boards of 300, so it is not used there.
- **Scattered balls were tried first** and dropped: with a pull weak enough to leave them standing, a shot read ahead met 3.6 to 5.8 pairs of ten and one at random 2.2 to 3.
  In a crystal, 8.2 to 3.
- **The chain is the score**: the first pair of a shot is worth 1, the second 2, and so on; three shots. Clearing the table took a reader 7 to 12 shots, the last pair or two a
  slog, and by the count of pairs three shots at random took eleven of fifteen to a reader's fourteen.
- **Par** (`CR_SPEC`, 0.67, 0.72, 0.67, 0.66, 0.74 of all the points there are) is the middle score of a steady reader who sees as far ahead as you do, 1.8 s at level 1 to 1.1 at 5
  (`OPP_AHEAD`, `oppRead`, `oppPlanGen`), 56 to 120 boards a level. Aimed anywhere near the crystal unread, three shots score 40 to 45%.
- **The aim starts on the nearest ball**, as the other pool games' does. It started on the crystal's middle at first, and pressing Space three times made par on half the boards;
  that par player was sending most of its tries past the balls too. Untouched, the aim now makes par on 0 to 5 boards in a hundred, and the middle on 13 to 34.
- **Seen**: a plus on the red and a minus on the blue, for whoever cannot tell the colours; a gold ring where a pair meets and its worth rising off the cloth; the meetings in
  the shot seen ahead ringed. Heard: a note for each pair, a half step up from the last.
- **A board no one plays** shows a shot picked on a worker, as flock pool's do. The two share that now: an entry's `picker` names it (`picked`, `pickShow`, `pickWait`). It was
  `pick` for an hour, already the hook that says which ball a finger takes up; the break check's real finger found it.
- **Measured** (Node): 4,507 shots at random over the five levels all came to rest, 10 s at the longest and 4.4 on average; none left a ball off the table or in another, and
  every tenth flown again came out the same. 5 to 14 ms a flight.
- **Checked** (part 5, "opposites", and the last check for the break): what the check's own comment lists. Looked at in a headless browser at a desk's size and a phone's. Not
  played on a phone, its sound not listened to.

### Dark table: only what the white lights (Dec 25)

"build Dark table next", the last of the three put forward with flock pool: "the cloth is black, and you see only what the white lights up as it rolls. You remember where the
balls were and shoot from memory." An entry of `MATCH` (`dark`, id `darktable`), after Opposites, on wander's pool table and engine; neither is changed, only what is shown of
them. Crowd pool's game: you alone, eight shots, sink as many as you can, no order; the white down a pocket is one shot more gone.
- **The light** (`dkLight`): full near the white, none at its reach. 8 to 12 balls, a reach of 3.4 to 2.2 and a fade of 3 s to 1 by level (`DK_N`, `DK_REACH`, `DK_GLOW`). A ball
  the white has lit fades where it is, or where it rolls (`dkLit`, read back from the shot's own frames, nothing kept from frame to frame), and goes on fading after the balls
  have stopped. The rack over, the lights come up.
- **The fade is 3 s at the longest**, for a longer one leaves little to remember. A hand that remembers each place to within half a ball sank 4.1 of 10 with no fade and one that
  forgets 3.0; at 1.5 s, 4.0 and 3.3; at 3 s, 4.7 and 3.7; at 5 s, 5.1 and 4.8 (18 boards each, so half a ball is noise). One that sees all sinks 8.6. A ball that stayed lit
  once you had hit it lifted both hands alike, and was dropped.
- **One veil** (`dkVeil`) over every view, before anything is drawn from it: a ball with no light on it is not in the view. So the board, the trails, the minimap, First person
  and its read, and a replay cannot show one, and a new thing drawn from a view cannot either. What reads the table's own balls goes by the mark on them (`dim`, `dkMark`): the
  slope beside the ball ahead (`cutOf`) and the shot seen ahead, which is flown with the balls you can see and no others (`dkPrev`) and so goes straight through one in the dark.
  Whatever else comes to read `g.balls` for this game must mind `dim`.
- **The cue starts toward the table's middle**, lit balls or not. It started at the nearest lit ball at first, as the other pool games' does at the nearest: that found the balls
  for you, and Space pressed eight times untouched did as well as the remembering hand on half the boards at levels 3 and 4 and 71 in a hundred at 5.
- **Heard, not seen**: every click sounds, in the light or not, and a gold ring shows at a pocket a ball drops in. The racks keep 1.5 clear of the head string, so the white
  dragged for the break never comes up against a ball in the dark, and hold no 8: black on a black cloth, it was not seen in the light either.
- **Par is 4 at every level** (`CR_SPEC`, a share of the balls), the middle score of the hand that remembers (`dkMind`, `dkPlanGen`), 74 boards a level; it makes par on 54 to 73
  in a hundred. One that shoots only at what is lit makes it on 42, 34, 25, 12 and 14 by level, Space untouched on 3 to 15, a shot at random on 1 to 9. That hand is a steady
  one, not a person: how well a person remembers has not been measured.
- **A board no one plays** has its shot picked on a worker (`dkPick`: the one of forty that sinks and lights the most) and is as dark as yours.
- **Checked** (part 5, "darktable", and the last check for the break): what the check's own comment lists; with the veil off the minimap, the slope or the shot seen ahead reading
  the hidden balls, or the cue starting at the nearest, it fails. Looked at in a headless browser at a desk's size and a phone's. Not played on a phone, its sound not listened to.

### Encore: every shot comes back (Dec 25)

"build Encore", put forward as "a pool game where every shot you've played comes back. You get five shots. After each one, the balls go back to where they started. When you
shoot again, all your earlier shots fire at the same moment as the new one. By the fifth there are five whites on the table at once, and only that last run counts." An entry of
`MATCH` (`enc`, id `encore`), after dark table, on wander's pool table and engine, neither changed. Fifteen balls scattered over the foot of the table; you alone; the score is
the balls the fifth run sinks, and a white down a pocket costs nothing.
- **An earlier shot is a ball** (`encOf`): the white it was struck with stands where it was struck from, pale blue and numbered 1 to 4, and carries its strike (`enc`: speed,
  spin, leap). `simEnc` puts the strikes on and flies them all in one go, for the engine moves any ball that starts moving. So the shot seen ahead, a replay (`g.log` keeps the
  balls) and a worker have the earlier shots with nothing said to them. Their `n` is 101 to 104: `encDown` counts 1 to 99, and what draws or counts "every ball but the
  white" for this game must mind them. The slope (`cutOf`) and the straight aim (`cueItems`) pass over them, as they are gone the moment the shot is struck.
- **It fires the same** every time: one shot alone and the same as an earlier one, the new white nearly still in a corner, came out within 1e-7 of a unit over 60 racks, 12 of
  them jumped. What becomes of it once something new touches it is the game.
- **After each run** (`encFinish`) it is seen backwards in 0.8 s (`encBack`, read back from the run's own frames, the balls rolling back too) and the table is as it was, to the
  bit. A press while it goes back ends it and shoots nothing. The new white stands in the first of five places behind the head string that no other holds (`encPlace`), and can be
  dragged about there before every shot: `place: 'each'`, which `brkHand` reads.
- **Seen ahead** (`encPrev`): the first 2.4, 1.6, 1.1, 0.75 or 0.5 s of the whole run by level, and nothing else changes by level. From 1.5 s to 1 a steady hand lost next to
  nothing (5.3 balls and 5.2), at 0.8 it sank 4.2, at 0.45 3.6, at 0.15 2.2. The earlier shots' part is known, so it is drawn small and dim as far as that; the new white's, and what it
  touches, bright and only as far as an aim can say (`aimSight`: its doubt starts at the white, so a ball with none is one the new shot has no part in).
- **Par is 5, 5, 5, 4, 4 by level** (`CR_SPEC`), the middle fifth run of a hand that looks at fourteen shots before each it plays, some from other places, and keeps the one that
  sinks the most in what is seen ahead (`encPlanGen`), 40 boards a level: it makes par on 83, 80, 55, 75 and 60 in a hundred. As good a hand that forgets its earlier shots
  makes it on 8, 3, 5, 20 and 10, Space untouched on 1, 1, 1, 7 and 7, a shot at random on 4, 3, 4, 12 and 9. The runs grow: 1.7, 3.0, 3.8, 4.6, 5.3 at level 2, where the hand
  that forgets goes 1.5, 1.9, 2.4, 2.8, 2.5. How a person does has not been measured.
- **A board no one plays** fires a fifth run, its five shots picked on a worker (`encPick`, the best of a dozen each, about 0.4 s a board here); its answer brings the earlier
  whites (`s.B`), which `picked` puts on the board.
- **Checked** (part 5, "encore"): what the check's own comment lists; with the earlier shots' spin lost, every run counted, or a press shooting while the balls go back, it fails.
  Looked at in a headless browser at a desk's size and a phone's: a shot seen ahead with four before it takes 7 to 11 ms there. Not played on a phone, its sound not listened to.

### Bell pond: ring bells where two waves meet (Dec 25)

"build Bell pond", put forward as "you ring bells by making waves meet": a pond a board with rocks in it and bells afloat; a tap drops a pebble, its ring spreads slowly; one ring
is too low to ring a bell, two that reach it at the same moment lift the water high enough; ring them all with as few pebbles as you can. `BELL_APP`, id `bellpond`, after marble
run. It uses no pool engine. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **One water** (`CORE`): a wave equation on 96 × 96 cells moves the board you play, the boards that play themselves and the par, and a bell rings when the water where it floats
  passes `MARK`. No ring or bell is worked out apart from it. `CORE`'s text also makes the worker, so it may use nothing outside itself but the random numbers it is given.
- **What keeps one ring from ringing a bell.** `SOAK`: the banks give back a part of a wave, for with all of it back one ring rang a bell from 1 place in 100. `PAD`: no pebble falls in the
  ring drawn round a silent bell or the duck. `EDGE`: one at the very edge is doubled by its own echo, so it lands 0.045 in and a tap nearer is moved there. `alone`: a place one pebble could
  raise to within 3% of the mark gets no bell. `GAP`: two pebbles on one spot at once are one ring of twice the height, so a second within 0.4 s waits.
- **The circles** (`circlesOf`, levels 1 and 2): dashes round a bell, as far out as the nearest ring still is, only where a pebble may fall. Drawn when the two would pass the mark by 12%
  or more (`SURE`): of 445 throws at one, the bell rang on 93 in 100 where they would pass it by over 20%, 80 at 10 to 20%, 66 under that. By eye the rule holds about 9 times in 10 when the farther
  of the two rings has under 4 units to go (14 to a board), 3 in 4 at 4 to 5.5, a third at 5.5 to 7, 1 in 10 beyond.
- **Par is the best of three rounds of a steady player** (`play`) that reads the rings as open-water circles. One that foresaw every echo set pars of 3 to 6, which no one going by the
  rule could reach. By level the middle par is 6, 7, 7, 9, 8 (24 boards a level). Hands out by 0.08 s and 0.2 of a unit made par on 29, 33, 29, 33 and 29 in 100 boards and came within
  two of it on 63, 63, 50, 54 and 42; hands out by 0.3 s and 0.7, on 21, 4, 4, 13 and 4. Pebbles at random took 28 at level 1 (the middle) and most often did not finish in 60 above it;
  one spot over and over never did. Those are made-up hands: how well a person judges it by eye has not been measured.
- **Drawing it.** The water is a picture on a flat square (`paint`; 96² from 200 px, 48² under), crests pale and troughs dark by height: lit by its slopes alone a ring showed as two halves. The field
  cannot see a picture change, so the square's colour goes between two whites (`flip`). Dry cells beside the water wear their wet neighbour's height (`shoreOf`), or the bank had a jagged dark rim. Flat
  pieces lie above 0.003, where the square is, and a piece given no colour is tinted by the field.
- **A board no one plays** shows the steady player's round. Under `STILL_PX` (56 px), or past the 264 pictures there are, it holds still and is not run: run without a picture, each
  was made anew every time it was asked for, 600 ms a second. Now 126 to 323 ponds on the screen take 51 to 69 ms a second in a headless browser, and the marble run's boards 9 to 14.
- **Checked** (part 7, "bellpond"): what the check's own comment lists; with the circles too wide, the double click's pebble kept, or the idle boards never throwing (they did not, for a
  while: a comment put in mid-line had shut off their start), it fails. Looked at in a headless browser at a desk's size and a phone's. Not played on a phone; its sounds (a plop, a note for
  each bell, the duck) not listened to.

### The power bar moves slowly (Dec 25)

"the power bar is not  sensitive enough, it should move slowly so player can be precise". The one bar of every pool game (`#tsPull`, its handlers in `ctlEnsure`). Until now the power
went to where the finger was and kept to it (Dec 12), the whole 58 in 236 px: a quarter of a unit a pixel, and touching the bar to change the power a little threw away what was set.
- **A drag** moves the power from where it is, wherever on the bar the finger came down, `BAR_UNIT` (1/16) a pixel: half a unit, the least there is, to 8 px of the finger, on any screen. The
  bar's end moves a quarter as far as the finger, which may leave the bar. Past an end the way back answers at once.
- **A quick tap** still puts the power where the finger is, for a big change: half the bar to full by a drag is some 460 px. It now goes to the finger exactly (it was up to 14 px off).
- **A press slower than a tap (`HOLD_MS`) that moves under `BAR_SLOP` (6 px)** changes nothing: it is a small drag, not a tap. A check that taps the bar sets `_debug.holdMs` high first, the
  renderer there being slow.
- The row's − and + (1) and the up and down keys (0.5) are as they were, and nothing on the bar shoots.
- **Checked** (part 5, "the power is the player's"): real drags and a tap; on the page before this it fails. By a probe with real touches at a phone's size, upright and on its side: 70 px
  moved the power 4 (it was some 17), the view and the aim still. Not tried on a phone: whether a quarter is slow enough, or too slow, is for the hand to say.

### Rill: steer a stream by moving earth (Dec 25)

"build Rill", put forward as "a game where you steer a stream down a hill by moving earth": a hillside a board with a spring that never stops, dry gardens and a house or two; a drag from where you dig to
where the earth goes is a spadeful, a hole in one place and a heap in another; water every garden in as few as you can, and flood no house. `RILL_APP`, id `rill`, after Bell pond. It uses no pool
engine. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **One water** (`route` in `CORE`): the steepest way down a 64 × 64 grid of heights, a hollow filled to its lowest lip. The board you play, the boards that play themselves and the par all use it. A course over
  ground changed in one place is walked again only from the first step that looked at that place (`looksOf`, `touched`): the same course on 19,200 of 19,200, in half the time. `CORE`'s text also makes the
  worker, so it may use nothing outside itself but the random numbers.
- **Both ends of a spadeful.** With earth carried anywhere, about one spadeful in ten needed both its ends. A smaller spadeful (`DS`) carried a quarter of the board at most (`CARRY`) made two ends better than
  one on about half the layouts at the harder levels, and `board` picks those: on 97, 67, 87 and 93 boards in 100 at levels 2 to 5 (30 a level) a player who thinks of one end alone needs more than the par. Of the
  par's spadefuls one to three in ten leave a pond of 40 cells or more, and from level 2 one to four in ten water two gardens at once.
- **Par** is the fewest spadefuls a wide search found, which is not a proof: the narrower search before it (6 states kept, now 24 at the end) missed one on about one board in ten, so a round under par can
  happen. The middle par is 2, 2, 3, 3 and 4 by level. A made-up hand that looks at 40 spadefuls before each and takes the one that does most makes par on 50, 13, 13, 3 and 0 boards in 100 and comes within two of it
  on 80, 60, 50, 33 and 27; one that looks at 6 makes it on 10 at level 1 and none above. How a person does has not been measured.
- **Spots, not places** (`SP`, 16 each way): with free aim, the par's own spadefuls done with a hand 1% of the board out failed on about half the boards. On the spots a hand 2.5% out does the same as an exact one.
- **The field gives `onPan` the place of the step before**, so a quick drag's heap fell a spot short: the game reads the press itself (`follow`), at each frame and at the end. The hill stands above the flat board the field
  reads a press on, so the line from the eye is followed to the ground it meets (`onHill`, `fromScreen`): within 0.007 of a board of where each spot is drawn.
- **Drawing it.** A mesh whose points move (the field keeps the geometry it is given, so new heights in it are drawn) wearing a canvas: 288 px and 64 squares from 200 px, 72 and 32 under. Ponds are the ground raised to the
  water. Beds and houses stand on the highest ground under them, or the hill covers half of them. The two whites (`flip`) are Bell pond's.
- **Cost.** The board you play takes about 0.1 ms a frame in a headless browser and 1.7 while the earth moves. 200 boards no one plays, asked for 60 times a second, took 203 ms a second with 5 ms of painting allowed in 30;
  it is 4 in 40 now. A board is made in 12 to 335 ms by level (the middle ones), so one under `ASK_PX` (40 px) is not made and shows its hill and stream.
- **Left out**: the second, muddy spring that was put forward as one way to make boards harder. The harder boards have more gardens, rock and a second house.
- **Checked** (part 7, "rill"): what the check's own comment lists; with a pond spilling below its lip, the drag's end not read, the double click's mark kept, or a flooded round kept as best, it fails. By a probe with
  real touches at a phone's size: a drag, two taps, a held finger tilting the view, a double tap, a tap to play again. Not played on a phone; its sounds (the spade, a garden, a house) not listened to.

### Burning glass: bend a mirror till every candle burns (Dec 25)

"Build Burning glass", put forward as "a lamp shines on a curved mirror, and you drag points on the mirror to bend it": handles behind a long mirror push it out or pull it in, and its light spreads or gathers on the floor;
light every candle at once, keep it off the ice, with as few handles bent as you can. `GLASS_APP`, id `burningglass`, after Rill. It uses no pool engine. The game's own comment, over the app, says how it goes; this is what
was measured and what to mind.
- **Is it a puzzle?** was tried before it was built, for the light can be had one candle at a time only if bending toward one leaves the others alone. With no more than the candles, a made-up hand that turns one handle at a
  time, always the one that helps most, made par on 40 to 100 boards in 100 by the setting. So `board` takes only a layout on which such hands (`hand`, one to five of them by level) miss the par, and ice stands where their light falls. Forty
  boards a level, eight looser hands a board that the choosing never saw: par on 99, 27, 4, 9 and 2 rounds in 100 at levels 1 to 5, and within two handles of it on 100, 80, 54, 62 and 31. How a person does has not been measured.
- **Can a finger do it?** A handle goes by notches, eight each way, and with the par's answer one notch out at one handle everything still burns 97, 83, 80, 78 and 73 times in 100 by level. A finger goes 0.018 of a board a
  notch (`PULL`, about 6 px on a phone held upright, 13 in a window 1200 wide), several times what the handle is seen to move.
- **Par is proved** (`fewest`): every notch of one handle, then of every two, and so on. It can be, for a stretch of the mirror hangs on four handles only (a cubic B-spline), so its light on the candles is worked out once
  for each setting of those four and added up (`tables`). Middle boards take 10, 130, 200, 210 and 330 ms by level, the slowest of some 1,200 took 1.6 s. Par is 2 at level 1, 3 at 2 to 4 (now and then 2), 3 or 4 at 5.
- **The mirror is along the near edge**, the light going away from the hand; put the other way round, a phone's hand would cover the candles. `CORE` counts `v` from the mirror, so the board's own is 1 less it.
- **The light seen is the light counted** to a hundredth of the lamp's: `paintLight` lays the strip between each two neighbouring rays row by row, its share spread over its width there, so it brightens where strips narrow
  or cross. Candles and ice let the light by; pillars stop the mirror's light and not the lamp's, which hangs high.
- **The whole way back.** On a board filling the page there is less screen under the mirror than a handle's notches need, so those back are shorter there (`pullBack`), down to a third.
- **A field fault it showed**: in full page a mouse let go past the board's edge left its drag on (`docs/field.md`, the last note).
- **Shared**: boards made on workers are `BOARD_KIT.maker` now, and Bell pond and Rill, which each carried the same lines, use it too.
- **Cost.** 196 boards no one plays, asked for 60 times a second, took 171 ms a second (Rill 203, Bell pond 975); the one you play 1.8 to 2.7 ms a frame while a handle moves and nothing while none does. A board under `ASK_PX` (40 px)
  is not made and shows its lamp and flat mirror.
- **Checked** (part 7, "burningglass"): what the check's own comment lists; with the mirror's law a hundredth out, the ice left out of the winning, a finished round lost to a double click, the notches back not shortened, or the
  full page's cover as it was, it fails. By probes with real touches at a phone's size, upright and on its side in full page: whole rounds to three stars. Not played on a phone; its sounds not listened to.

### Twang: a rubber band on the pool table (Dec 25)

"Cool. This rubberband idea would be great with the pool engine", then "Build Twang", put forward as a pool table with pegs and a band round them, no cue and no white: pull a stretch of the band back over a ball and let go,
move the band by one peg between pulls, five pulls to sink as many balls as you can, a slow pull with the balls' ways shown ahead. `MATCH.twang`, id `twang`, the block before domino chains'. The game's own comment, over it,
says how it goes; this is what was measured and what to mind.
- **Is it a game?** was tried before it was built, with a careful hand (`twHand`: 60 pulls looked at before each it plays, each only as far ahead as you see). It sinks 4.4, 4.1, 4.0, 3.5 and 3.5 balls with five pulls at levels 1 to 5,
  the first pull about 1.4 of them at level 1 and the last 0.6. With the band never moved it sank 0.3 fewer at level 1 and 0.7 at level 3. A good pull 0.1 off (a ninth of a ball's width) still sinks its ball 69 to 91 times in 100, by level.
  How a person does has not been measured.
- **The par is the board's own**: what that hand sank on it, 3 to 7. A table is used if the hand reaches 4, 4, 4, 3 or 3 by level (67 to 87 tables in 100 do), else the best of four. Such a game takes a worker 0.3 to 1.1 s
  by level. The hand's game goes with the board, and a board no one plays shows it (`twIdle`).
- **The band is a line to the engine**, down its middle, so a ball at rest against it stands a little into the band as drawn. At rest it is five to ten more pieces of cushion; pulled, `simTw` moves two pieces itself, for the engine
  has no cushion that moves. Its own loop, for `simulate` stops where nothing moves, as nothing does before the band comes home. `CUSH_ALL`, `CUSH_BOX` and `TRAP` are put back after every flight, whatever happens in it.
- **The band slips over a ball it would crush** (`pinned`, `under`, `free`). As first built, 1 flight in 57 drove a ball clean through another stretch and 1 in 400 left one lying across the band, squeezed where two stretches meet at a
  peg. Now a peg or a stretch in front of a ball stops the band taking it (none driven through in 8,880 flights aimed at a ball), and one the band lies across as it comes home comes out behind it (in 20,366, four ended with a ball up to
  0.05 into the line, none deeper). Mind the margin: a ball just flung is a step of its own inside the line as the band comes home, and with that taken for crushed the hand sank up to a fifth more, through the band.
- **The finger** goes twice as far as the band (`TW_GAIN`). With a real finger at a phone's size, upright and on its side in full page, the hand's games played over again sank as many as it had: 4 of 4 and 6 of 6.
- **The view**: a game with no white (`rt`) is seen from the table's head, half a turn from the field's own heading. Twang has no end that is yours and keeps the field's (`wholeTable`), or a double click would turn the board back instead of
  filling the page.
- **Shared**: a board made ahead on a worker is `aheadOf(name, make)` now, one queue in place of the two that domino chains (`chnSoon`, `chnNext`) and pool golf (`pgSoon`, `pgNext`) each carried word for word; the notes on those
  tell the queue's reasons. `idle` and `dress` in a `MATCH` entry are Twang's: a view of its own for a board no one plays, and what is drawn on yours beside the balls.
- **A field fault it showed**: Escape from a board filling the page went on out to the whole field (`docs/field.md`, the last note).
- **Cost.** 144 boards no one plays, asked for 60 times a second, took 212 ms a second, 3.5 a frame; the one you play under 0.1 a frame, a pull's way ahead 0.7 more when the finger moves (the slowest 11).
- **Checked** (part 5, "twang"): what the check's own comment lists; with a crushed ball left where it lay, a ball driven through a stretch, the engine's cushions not put back, two pegs moved in a pull, the finger's pace doubled, a pull at nothing counted, a finished board
  lost to a double click, Escape as it was, or boards no one plays left bare, it fails. Not played on a phone; its sound (`SOUND.twang`) not listened to.
- Part 5 run whole failed once, on pool golf's minimap: the drag had turned the board 14.6° past 360 and the check read −345.4. It takes the short way round now.

### Sparks: air hockey, pool hockey and Pong (Dec 30)
"yes, add sparks to air hockey, pool hockey and Pong", after pinball's ("yes, add sparks to pinball").
- **One maker for the four games**: `BOARD_KIT.sparks(bursts, colours, unit, put)`, pinball's own moved there; each game gives its bursts (where, which
  way out, age, seed, how many) and lays the pieces as its own kind (`pbSpark`, `pgSpark`, `ahSpark`, `tsSpark`). Nothing is stepped. On a pale table
  white and gold were lost, so `sparkCols` gives orange, red and amber there.
- **Pong**: 8 off a paddle, 18 off a smash, 4 off a wall, 10 every way off an arena's bumper or wall, 60 back over the table where a point went out.
- **Air hockey**: 8 off a mallet, 18 off a hard one (`SMASH_V`), 4 or 8 off a rail, 70 for a goal; a touch slower than `SPARK_V` throws none.
- Both take them from the `fx` they had (a goal's kept `SHOWER_T` now), so the row's Shake and flash turns them off, and a board no one plays reads
  them from its recording: a smash is not in Pong's, so its hits there are plain ones.
- **Pool hockey**: 9 off a knock harder than `HK_SPARK.ball`, 18 past `.hard`, 5 off a hard rail, 70 for a goal. `hkFrame` hands on where a knock was
  (`onHit`'s last argument), `hkSpark` keeps it, never two within a tenth of a second; a recording keeps its own (`R.S.sparks`).
- A goal's shower is thrown low (`high` 0.2) and far: as high as pinball's, one at the far end was seen over the next board.
- When a match is over its clock stands still, so the last goal's sparks and rings go by the page's clock instead.
- Probed: three recorded matches each of Pong and air hockey came out the same, frame for frame, as before the change; 60 sparks at most on a Pong board
  and 85 on an air hockey one (7 and 13 on average), about 0.01 ms a frame to work out a board; screenshots at 1280 of all three with bursts set off by
  hand, at 390 before the goals were made low; no page error. Pool hockey's computers draw their chances from `Math.random`, so its recordings were not
  compared. No match was played by hand, and the smoke test was not run.

### Dust: weak spot and stack pool (Dec 30)
"add dust to weak spot and stack pool", after the sparks.
- **Read back out of the flight**, which knows nothing of it (`dustOf(s, B, stuck)`): a ball whose fall stops at the cloth, coming down faster than
  `DUST_V`, raises a puff there, larger the harder it lands; in weak spot a ball that leaves its place in the building sheds a little there too. Puffs
  near each other within a twentieth of a second are one. Worked out once a flight and kept with it, so the board you play, its replay and the boards
  no one plays have it alike. No engine, no `simStk`, no par and no `WK_LAID` is changed.
- **Drawn from its age** (`dustItems`): out along the cloth, slowed by the air, a little up, wider and thinner until gone in at most 1.3 s; the 26
  largest puffs at once (`DUST_N`). A kind has one thinness, so there are three (`tsDust0` to `tsDust2`).
- **What it is made of** (`dustGeo`): first see-through balls, whose edges made the cloud look like bubbles; then soft smudges lying and standing, which
  hid the collapse and showed as thin streaks edge on; now soft smudges lying flat in two layers, thinner. Seen from very low it is thin.
- Probed: three racks of each game, one shot each: 29 to 48 puffs a flight, at most 101 pieces at once; about 1 ms once a flight to find them (3.3 at
  most), 0.01 to 0.05 ms a frame to place them; screenshots at 1280 and 390 wide with a flight held at chosen moments; no page error. No shot was played by
  hand, the replay was not looked at, the drawing's own cost was not measured, and the smoke test was not run.

### Chalk: bowling and the pool games (Dec 30)
"add chalk puffs to bowling and pool", after the dust.
- **Where**: a puff of pale blue where the cue's tip met the white, larger the harder the strike, gone within `CHALK_T` (0.75 s). Bowling here is played
  with the cue, so it is the same puff; every game with a cue has it, trick shots too. Twang's band and the tables stepped in real time (`rt`) have none,
  nor has a tip set to bare.
- **How** (`chalkItems`): read from `V.trail`, the way of the balls that every view of a shot under way already carries: where the white began and its first
  step. So replays and the boards no one plays have it with nothing added to them, and no engine, shot, par or recording is changed. The pieces are the
  dust's own kinds (`tsDust0` to `tsDust2`), hung at the tip's height. In stack pool, where the picture waits for the whole flight, the puff waits with it.
- Probed: one shot each in bowling, 8-ball, 9-ball, three-cushion, bumper pool, crowd pool, stack pool, pool golf and trick shots: seven pieces at the
  default strength, none left at 0.8 s but in stack pool's wait; screenshots of bowling and 8-ball at 1280 and 390 wide with the shot held at chosen
  moments; no page error. No shot was struck by hand, a replay and a bare tip were not looked at, and the smoke test was not run.

### Avalanche: snow (Dec 30)
"add snow spray to avalanche", after the chalk.
- **What throws it** (`snowStep`): a ball faster than `SNOW_V` leaves powder behind it, one that comes back off a cushion faster than `SNOW_HIT` sends a
  spray off it, larger the harder, and one that drops into a hole a few grains up. At most two wakes and three sprays a frame, however large the crowd.
- **The look alone**: it reads the balls after they have moved and touches none; `avFrame` only hands its `onHit` the ball as well. Each kick is a place, a
  way, a strength and a time, and its pieces are placed from its age (`snowItems`: the dust's smudges in white, and grains of `tsSpark`), at most about
  260 a board. Its clock is its own (`S.t`), the board's standing still once the last ball is down.
- **Boards no one plays** keep theirs with the recording, a wake every third frame; under 120 px across they draw none.
- The powder is thin so that holes show through it. First the wakes went through the crowd in turn and lay in stripes; now the balls are picked by chance.
- Probed: three recordings the same as before the change frame for frame, and the computer's scores the same; at most 269 pieces, about 0.01 ms a frame to
  place them; all of it gone after the last ball; screenshots at 1280 and 390 wide of a board tilted by the probe (the last touch, the picking by chance,
  at 1280 only); no page error. It was not poured by hand, drawing's own cost was not measured, and the smoke test was not run.
- **The last ball falls in** (Dec 30: "yes, fix the last ball in avalanche"): the board's clock stops when the last ball drops, and its fall and its
  hole's flash were read by that clock, so it stayed drawn at the hole. The time since is kept beside the clock (`N.past`) and both are read by the two
  together; the clock on the cloth still stops. Probed: a board with one ball left, which sinks through the cloth and is gone, its hole's flash over too.

### A firework when you win a pool game (Dec 30)
"add a firework when you win a pool game", after the puzzles' (`BOARD_KIT.firework`, `docs/puzzles.md`).
- **One place for all twenty-six**, trick shots too: `cheer`, asked in `TRICK_APP`'s `cellItems` as the table you are at is drawn. Every one of these games ends by setting
  `N.over` to 1 for you and `N.stars`, and trick shots `g.solvedIn`; so no game's rules were touched, and a new one has the firework if it ends so.
- **What a win is** (`wonIt`): against the computer, winning. Alone, the thing done: the holes filled, the building down, the chain gone off, the putt in,
  the last ball burst, the trick made. Where the round ends after so many shots whatever comes of it (`CHEER_PAR`: crowd, stack, weak spot, flock, Opposites, dark
  table, Encore, Twang, avalanche), it is par or better, the three stars. Once a game; none for a loss, a replay, or a table no one plays.
- **Laid for the table**: `firework.on(app, lay)` takes where the shells burst, how much wider than deep the board is (else the bursts are ovals) and a size;
  at a puzzle's size they went over the far rail, seen from behind the white.
- Probed in all twenty-six by setting the ending by hand: none on a loss, none on one star where par is asked, one on every win, no page errors; looked at in
  8-ball, crowd pool and the tilt table on 1280 and 390 px. No game was played through to its end, nor the smoke test run.
