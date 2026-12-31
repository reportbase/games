# Puzzles and makers

The tilt maze, Bejeweled, Simon, Lights Out, Whack-a-mole, Nonograms, Sudoku, Hashi, Sokoban, the puzzle makers, 3D Tetris, Soma, the flash cards, the game lab, Rubber band, Suds, Crackle, Crease, Marbling.

Moved here from `CLAUDE.md` (12 Nov 2026), unchanged and in the order they stood there: the dated notes of what was built, with the owner's words, the names to search for in `games.html` and the numbers measured. `CLAUDE.md` keeps the rules; read this before working on this part, and add to it when you change it. A later note overrides an earlier one where they differ (several say so).

- **Tilt maze** (Oct 14: "what are more games like mini-golf we could create", then "tilt maze"): `TILT_APP`, id `tiltmaze`,
  after Sokoban. A marble on a board you tip, through a maze to the gold ring, past holes.
  - **Every board its own maze** (`mazeFor`, `makeMaze`): from the board's number (`boardIdx`, golf's Szudzik pairing) at a level
    1–5, the ring level plus the Difficulty (Easy 0, Normal 1, Hard 2), as golf and Sokoban. `LV` sets each level: the maze's
    size, loops (walls taken out after a backtracking walk), holes off the way (dead ends and branches first), holes in the
    outside corner of a turn on the way (a marble going too fast runs on into them), holes beside the way on a straight
    (`side`, `SIDE_R`, `SIDE_OFF`: ride the wall and it drops) and how hard the board tips (`g`, on `G`). The ring is the cell
    farthest from the start. The outer wall is the level's colour (golf's flag colours).
  - **Harder** (Oct 20: "the title maze should be more difficult. all levels are to easy."): 7, 9, 11, 13 and 15 cells a side
    (5, 6, 7, 8, 10 before), loops 0.06 down to 0.02, holes off the way 0.16–0.3, corner holes from level 1 at 0.25–0.85 (from
    level 3 before), side holes from level 2 at 0.15–0.45, the tip 1 to 1.5 times as strong; stars tighter (`starsOf`: 1.15 ×
    par for three, 1.6 × for two). Measured on 12 boards a level: every one finished by the steady player on its first try;
    par 12.1, 17.8, 23.1, 32.7 and 43.6 s; 11 to 145 holes; 6 to 71 ms to make.
  - **Played before you see it**: a steady player (`botTilt`: toward the next cell of the shortest way from wherever the marble
    is, braking on its speed) rolls each maze (`playRun`, `TIME_CAP` 120 s); a maze it cannot finish without a fall is made
    again from the next seed (up to 8 times, then without corner holes). Its time is the board's par and its run, sampled 30
    times a second, is what the board shows when no one plays it (`shownBall`, each board at its own phase). Measured on 30
    boards a level: all finished on the first try; par 7.4, 9.4, 12.2, 14.6 and 20.7 s; 3–15 ms to make. Boards only looked at
    get theirs a few at a time (`mazeSoon`, 8 ms in 30) and show a bare floor till then; `MAZES` keeps 1,500.
  - **The marble** (`stepBall`): pulled by `G` times the tilt, slowed by rolling (`ROLL`), walls are boxes (`wallsOf`: runs along
    a line laid as one box, `WB` by cell) it is pushed out of and bounces off (`BOUNCE`), in 1/240 s steps; a frame catches up
    to a quarter of a second. Over a hole's middle it drops (0.6 s) and comes back at the start.
  - **Tipping** (`tiltNow`): the arrow keys or WASD hold a tip, a drag tips the board toward the finger (more, the further it
    is), and the menu's Tilt steering uses the phone (`ARCADE.tilt`); they add up. The clock starts at the first tip.
  - **Through**: time against par as stars (`starsOf`: ≤ 1.3 × par 3, ≤ 2 × par 2, else 1), the best on each board kept
    (localStorage `tiltmaze.best`); a tap on a finished board goes on to the next (golf's `nextBoard`), a hold starts again.
  - **Your own mazes** (Oct 20: "let the user create their own mazes."): the bottom row is a maze editor, as Sokoban's (`ED`,
    `ed…`, `MINE` inside `TILT_APP`, with the same hooks). Opening it (the dots, or the menu's Make a maze for this board…) takes
    the framed board's maze into the editor. Tools: Wall (a tap toggles the edge between two cells nearest it, `edgeAt`; a drag
    paints edges as the first one went), Hole (a tap lays one, again takes it off), Start, Ring, Erase; acts: Clear, Fill, Size
    (7–15), Generate (a made maze of that size to start from), Check, Play; quick buttons Erase, Check, Cancel, Done. Check and
    Done want the ring reachable; the steady player's time is its par, or it is kept without a par if the player cannot finish
    it. A maze is `{ m, E, S, holes: [[x, y, r?]], start, goal }` (`dataOf`, `cleanMaze`), kept on the board (localStorage
    `tiltmaze.mine`, the latest 300; `mineMaze`, which `mazeFor` asks first), framed in violet (`MINE_COL`), tipping as level 2
    does (`MINE_G`). Escape or Cancel leaves the board as it was; the menu has Share this board's maze (`SHARE`, `takeMaze`) and
    Forget this board's maze.
  - The smoke test checks the sizes by level, the steady player finishing 30 mazes (each made again until it does) and never
    passing a wall, the real arrow keys rolling the marble, a hole and the ring, a board no one plays moving, and the editor:
    opened by the real dots, a walled-up maze refused, walls, a hole, the start and the ring laid by taps, Done keeping it with
    a par in storage (read back as the page reads it on load), and a shared copy on another board.
- **Bejeweled** (`GEMS_APP`, id `bejeweled`):
  - **Pearls and lit squares** (Oct 28: "in bejeweld application, the pieces should all be small raised circles like the white
    one, but with different colors. also, when sliding pieces, highlight the selected cells."): all seven kinds are the white one's
    flattened sphere (`PEARL`, `CUTS[6]`), told apart by `COLS`; the faceted cuts are kept, not drawn. The squares being swapped are
    lit pale blue (`litOf`, `gridOf`): the square a drag began on, the one it heads for once the finger has gone 0.08 of a square
    (`g.drag`, which also lets go a gem tapped before), then both while the gems slide and slide back (`g.lit`, `g.litUntil`).
  - **Special gems, a goal on every board, the feel, size and colours** (Oct 28: "whats next for bejeweld", then "1,2,5,6"):
    - A gem is `{ k, sp }`: k a colour 0–6, `HYPER_K` 7 or `STONE_K` 8. `groupsOf` finds the runs and joins them where they share a
      gem. A group of five or more makes a hypercube, a line across meeting a line down a star, four a flame (`clearGroups`), at the
      swapped gem of the group, else where the lines meet, else the longest run's middle. `spread` fires every special caught (a
      flame its 3 × 3, a star its row and column, a hypercube blasted the commonest colour); a hypercube swapped takes every gem of
      the other's colour, two of them the board (`hyperSwap`). A stone goes when a matched gem beside it does or a blast covers it.
    - **Goals** (`specOf(idx, lv)`, seeded; `LV` by level, the ring level plus the Difficulty): a score, so many of a colour (two
      colours farther out), all the ice (panes on squares, one or two thick: a gem cleared on a square breaks one; `ICE1`, `ICE2`, a
      frost pane `bjIce`), or all the stones; stones also stand in the way at levels 4–5; 5 colours at levels 1–2, 6 at 3–4, 7 at 5.
    - **Par** (`parGen`, `parFor`, `PARS`): the steady player (`plan`: every swap tried in a copy, `copyOf`/`simMove`, its cascades
      falling with gems of its own drawn, the one doing most for the goal taken, then specials and score) over `PAR_RUNS` (3) games,
      `PAR_CAP` 60. The moves allowed (`g.limit`) are par × the level's `slack` (2 at level 1 to 1.15 at 5), at least par + 2. Worked
      out for the framed board `URGENT_MS` a frame, at once for a board played (10–50 ms). Measured on 24 boards a level: median par
      8, 8, 13, 14 and 34 moves at levels 1–5; ice the slowest goal (25–50 from level 3).
    - Made: stars by moves against par (`starsOf`: par 3, 1.3 × par 2, else 1), the fewest kept (`bejeweled.best`, by board, level,
      size and colours); a tap after `GRACE` goes on to the board beside. Out of moves: a tap begins again. No swap left: the gems
      shuffle where they stand (`shuffle`), stones kept.
    - **Endless** (the Mode): the game as it was with the specials, no goal, no limit; taking a board carries on from what it showed.
    - **Boards no one plays** (`SHOWS`, `showAt`): each a game of its own on its own clock, played by `quickPick` (the swap clearing
      most, the goal's squares first), begun again `HOLD_T` after its goal is made or `SHOW_CAP` moves.
    - **The feel**: pops (`pops`, `POP_T`), the points floating up in the small dot font (`floats`), cascades called GOOD … INCREDIBLE
      in the big one (`words`, `text5`), a star's row and column flashing (`beams`), bursts (`BOOM`), a special made swelling once
      (`born`); sounds (`beep`, `bejeweled.sound`): a chime climbing a whole tone a cascade step, the specials, ice, stones, a fanfare.
    - **Settings** (`SET`, `bejeweled.settings`, the menu and the row: New/Restart, Mode, Board size 6–10, Colours 5/6/7 or by level,
      Sound): a change starts every board afresh. `g.n` and `g.K` are the game's own.
  - The smoke test (part 7) checks every kind the pearl, the levels, pars, each special made and a flame's 3 × 3, and real input: a
    drag lighting both squares and making a flame, clicks swapping a hypercube, a goal made with stars and a best, a click going on
    to the next board, a board out of moves, the real Size tile, and a board no one plays moving.
- **Simon** (Oct 15: "Are you familiar with the game called simon?", then "Yes"): `SIMON_APP`, id `simon`, after the tilt maze.
  Coloured pads round a hub, each with its tone (the toy's four, 415/310/252/209 Hz, then a pentatonic run): it plays a
  sequence, you play it back, a step longer each round; a wrong pad or too long a wait (`wait`) ends it, the score the
  longest sequence played back.
  - **Every board its own sequence** (`seqOf`: drawn as wanted from a generator seeded by `boardIdx` and the level, no pad
    three times running), at a level 1–5 by ring plus the Difficulty, as the tilt maze. `LV`: 4 pads (levels 1–2), 6 (3–4),
    8 (5); each step lit `on` s with `gap` between, both quickening 3.5% a step as the sequence grows (`stepOf`, at most to
    0.55 of themselves), and `wait` s to answer.
  - States `ready`, `show`, `input`, `pause`, `over` (`stepGame`, `press`, `over`). Tap a pad (`padAt` by angle round the
    middle), or press 1–8 (with four pads the arrows too); a tap on a board not begun or over starts it, a hold too. When it
    is over the pad wanted flashes. Best a board in localStorage `simon.best`.
  - **Every tap a press** (Oct 15: "the simon buttons are very hard to push"): a sequence often has one pad twice running,
    and the field read a quick second tap on the same spot as a double-tap (reframing, never reaching the game): of five
    quick real touches on one pad, two were lost. `noDoubleTap()` says yes while a game shows, waits or pauses. And `padAt`
    gives the whole board out: past a pad's rim, the gaps and the corners are the pad in that direction (the hub is the
    middle 0.8 of its radius). The smoke test taps one pad five times quickly with real touches.
  - A board no one plays lights its own sequence, rounds 1 to 8 and round again, each board at its own phase (`shownLit`).
  - Pads are wedges of their own kinds (`smPad<P>_<p>`, `padGeo`, faces wound to look out); lit, a pad is its full colour
    and raised a little, else 38% of it.
  - The kit's `difficulty(key, title, own)`: `own` for games with levels by ring of their own (Sokoban, the tilt maze,
    Simon) keeps the label plain and leaves out the steps at rings 7 and 31.
  - The smoke test checks the pads by ring, the same sequence on a board each time, three rounds played back and a wrong
    pad ending it, a real click starting a board and a real click on the right pad taken, and a board no one plays lighting.
  - **No colour dots** (Nov 1: "simon - remove the bottom row, and move the top row to the bottom."): the strip of one dot a colour went. The ring is drawn at `RING_K` to leave the strip for the slider.
  - **The history slider** (Nov 1: "the top of simon board should have a slider that lets the player pan through the current games history.", then moved to the near edge, `SL_V` 0.95): along the near edge a row of dots, one for each step of the sequence so far (`g.n`, from two steps up), oldest on the left, each in its pad's colour (`sliderItems`, `slSp`). A press on that strip (`SL_HIT`, the bottom tenth of the board; `claimsPan`, so the view never pans under it) or a drag along it (`onPan`, the tap after a drag eaten) picks a step (`g.view`, `look`, `viewAt`): its pad lights with its tone, its dot is ringed white and the answer's clock stops. A tap anywhere else, a pad pressed or the next round puts it live again. **Shown and hidden** (Nov 1: "toggle the bottom row visibility by clicking anywhere in the margin or board background."): a tap past the pads' ring (`padAt` gives 'bg' beyond `R_OUT` × `RING_K` × 1.12: the margin and the corners) toggles the slider (`SLIDER`, localStorage `simon.slider`); the gaps between pads and just past a rim are still the pad. The ring is `RING_K` 0.84. The smoke test ("simon: a real drag along the top slider") drags it both ways with the real mouse.
- **Simon plays songs** (Nov 8: "can you add buttons to pre-set songs?", then "Simon: play a tune"): the bottom row (`statTiles`, `onStatTap`: the three dots now show on Simon) has an Own tile and a button a song
  (`SONGS`: Twinkle, Mary's lamb, Ode to Joy, Jingle Bells, Happy Birthday, then (Nov 8: "can you add more songs?") Row Your Boat, Frère Jacques, Au clair, Hot Cross Buns, London Bridge, Itsy Bitsy and the Fifth Symphony, twelve as MIDI notes, 8 to 27 long; the menu's Song steps through them too); a tap begins that tune on the framed board (`playSong`, `songSeq`): round n
  plays its first n notes and you play them back, the whole song played back wins (`finishSong`, the best kept under `s<k>` in `simon.best`). Each distinct note is a pad, lowest first and clockwise, the pads 4, 6
  or 8 as many as the song has notes, and a pad sounds at its note's own pitch (`S.freq`, `beep`'s fourth argument) so the tune is the tune and not the toy's four tones; a song's steps are one length
  (`D` on 0.4 s, gap 0.12, 5 s to answer). The song in hand (`SONG`) holds for the session and every game made while it is up (a reset, another board) plays it; Own puts the board's sequences back. The
  smoke test (part 7, "simon songs") checks the pads, each pad's pitch, the buttons, round n playing n notes, Twinkle won and kept, and a wrong pad losing.
- **Lights Out** (Oct 16: "what other simple games could we do", then "lights out, nonograms and whack a mole"): `LIGHTS_APP`,
  id `lightsout`, after Simon. A grid of lights; a press flips its square and the four beside it; put every light out in as
  few presses as you can.
  - **Every board its own pattern** (`dealOf`, `makeDeal`): from the board's number (`boardIdx`, golf's Szudzik pairing) at a
    level 1–5, the ring level plus the Difficulty (Easy 0, Normal 1, Hard 2), as Simon. `LV`: 4, 5, 5, 6 and 7 squares a side,
    and a band the fewest presses must fall in (3–5, 5–7, 8–10, 10–13, 14–18). A pattern is dealt by pressing k different
    seeded squares on a dark board, so it can always be put out; up to `TRIES` (24) are made until the par lands in the band,
    else the nearest is kept. `DEALS` keeps 1,500.
  - **Par exact** (`solveLO`, `reducedOf`): Gaussian elimination over GF(2) on the press matrix (done once a size, keeping what
    it does to the right-hand side), then every combination of the free columns tried for the lightest way out. The matrix is
    singular on 4×4 (four free) and 5×5 (two), so a pattern there has 16 or 4 ways out and the pressed set is often not the
    shortest; on 6×6 and 7×7 the way out is unique. The fewest presses is the board's par.
  - Measured on 100 boards a level: par 3.9, 6.1, 8.9, 11.7 and 15.8 presses (every one in its band), 1.2, 1.8, 1.5, 1 and 1
    tries, about 0.04 ms a deal.
  - Tap a square (`cellOf`). Through: presses against par as stars (`starsOf`, as Sokoban's: at par 3, within half again 2,
    else 1), the fewest on each board kept (localStorage `lightsout.best`, by board and level); a tap on a board put out goes on
    to the next (golf's `nextBoard`), a hold or Start this board again deals it afresh. The menu's Hint flashes one press of a
    shortest way out from the lights as they are (`hint`, a blue halo).
  - The squares are the board's colours (`cellGrid`: off a dark checker, lit a warm floor), and each lit square stands up as a
    glowing tile (`loOn`, unlit); the square just pressed has a pale halo for a moment (`loHalo`). A board no one plays
    presses its own way out a square at a time, holds dark, and lights again (`shownOf`, each board at its own phase); the
    board you are on shows its lights as dealt.
  - **Every tap a press**: `noDoubleTap()` says yes while the framed board is not out, so two quick presses on one square
    (Simon's lesson of Oct 15) both reach the game.
  - The smoke test checks the sizes by ring, the same deal on a board each time, par against the fewest presses found by light
    chasing (every top row, then each row pressed under the lights above: a different way) on 15 boards a level, each in its
    band and rising, the way out putting it out with three stars, a hint being one press of a shortest way, three real clicks
    (an inner square, a corner, an edge) flipping exactly their cross, five quick real touches on one square being five
    presses, and a board no one plays moving.
- **Whack-a-mole** (Oct 16: "what other simple games could we do", then "lights out, nonograms and whack a mole"): `MOLE_APP`,
  id `whackamole`, after Simon. A grid of holes; moles pop up for a moment and you bonk them before they duck back, for a round of
  `ROUND_T` (30 s) after a "3, 2, 1" (`COUNT`, 1.5 s).
  - **The rules**: a mole is a point, a golden one three, a bomb costs three and a tap on an empty hole one (`VALUE`, `MISS`); the
    score never goes under nothing. A second whack on a mole still squashed (`BONK`, 0.3 s) is free, unless another has come up in
    that hole. A tap anywhere in a hole's square is that hole (`holeAt`); with nine holes the number pad works too (7 top left).
    States `ready`, `count`, `play`, `over` (`begin`, `stepGame`, `tap`, `over`), on the page's own clock.
  - **Every board its own round** (`makeRound`, kept by `roundAt` in `ROUNDS`, 1,500): every pop (when, which hole, how long up,
    mole, gold or bomb) drawn from a generator seeded by `boardIdx` and the level, so a board's round is always the same. A pop
    takes a hole with nothing in it, not the last one if it can, and waits while `most` are out. The level is the ring level plus
    the Difficulty (Easy 0, Normal 1, Hard 2), as Simon. `LV`: holes 3×3 (levels 1–2), 4×4 (3–4), 5×5 (5); a mole up 1.3, 1.1,
    0.95, 0.88, 0.82 s; a pop every 0.95, 0.75, 0.6, 0.5, 0.42 s on average; at most 1, 2, 2, 3, 3 out at once; bombs 12–18% and
    golden moles 6–8% from level 3. Stays and waits shorten 30% over the round (`QUICKEN`).
  - **Par, from a steady player** (`steady`): one tap at a time, seeing a mole 0.35 s after it shows (`REACT`), moving the mallet in
    0.08 s + 0.3 s a board's width (`TRAVEL`), going for the mole it can reach first and never a bomb. Its score is the board's
    par; stars are yours against it (`starsOf`: par 3, 60% of it 2, else 1). Its taps (`hits`) are what a board no one plays shows
    bonked. Measured on 30 boards a level: par 25.4, 44.4, 48.1, 51.4 and 52.4 points; pops 25.5, 45.2, 55.5, 69.3 and 82.1 a
    round; it reaches 99%, 98%, 89%, 78% and 63% of the moles (with stays of 1.25 down to 0.68 s it reached 22% at level 5 and par
    fell as the levels rose); 0.1–0.8 ms to make a round with its par.
  - A board no one is playing plays its round on the page's clock with the steady player's bonks, each board at its own phase
    (`shownT`), a 2.5 s rest between rounds. Played, a bar along the bottom edge is the time left.
  - Looks: holes are dark discs in an earth rim (kit discs), a mole a body and dome with eyes, nose and belly in one vertex-coloured
    kind (`wmMole`; the item colour makes it brown, gold, or white for the bonk's flash), rising through the board's face (a
    negative `lift`, so the part still under it is hidden); a bonk squashes it (`sy` 0.45) with a ring of light; a bomb is black
    with a red fuse and a spark (`wmBomb`); a miss reddens the hole's rim.
  - `noDoubleTap()` is true while counting and in play (Simon's lesson). Finished, a tap goes on to the next board (golf's
    `nextBoard`), after a 0.8 s grace (`GRACE`) so the last whacks of a round don't fly you off; a hold starts it again. Best a
    board in localStorage `whackamole.best`.
  - The smoke test checks the holes by ring, a board's round the same each time and another's different, pops rising, stays
    shortening and bombs only from level 3, the scoring (mole, free second whack, gold, miss, bomb, the floor), the round ending
    at its time with the score kept as best, a real click starting a board's count and real clicks on two up moles scoring and on
    an empty hole costing, five quick real touches on one hole (moles there one after another) all taken, and a board no one plays
    popping.
  - **A margin and a history slider** (Nov 1: "similarly, the memory game should let the user browse the games history. adjust the board size to accomodate.", then "move the history slider to the bottom of the board."; `FRAME`, `sliderItems`, `viewIdx`): `MEMORY_APP`'s cards stand in a board one square larger all round (a 6 × 6 is 8 × 8 squares of the board, `gridOf` gives `n + 2`, the margin a dark wood; `itemsOf`, `onCellTap` and the far fabric follow), and the bottom margin holds a dot for each turn so far (`g.moves`, `{ a, b, hit }`, from two turns up): green for a pair made, red for a miss, oldest on the left. A press or drag along it (`claimsPan`, `onPan`) picks a turn (`g.view`): the pairs made up to it and its two cards turned up (`viewOf`), the dot ringed white; a tap on a card puts it live again. The smoke test ("memory: the cards in a margin …") drags it with the real mouse.
- **Nonograms** (Oct 16: "what other simple games could we do", then "lights out, nonograms and whack a mole"): `NONOGRAM_APP`,
  id `nonograms`, after Simon. Picross: numbers along the top of each column and the left of each row give its runs of filled
  squares in order; fill the squares to match every line and the picture comes out in colour.
  - **Play**: a tap fills a square, a tap again clears it. Cross mode (the two marks in the board's top left corner, the menu's
    Taps, or X on the keys; localStorage `nonograms.mode`) makes a tap mark a square empty with an X; a hold or a right click
    always crosses. A drag (`claimsPan`/`onPan`, as Flow's) does what a tap would have done to the first square to every square
    it passes in that square's row or column (the first move decides which) that was as the first one was; the tap the field
    still calls after a short drag is eaten (`DRAG.moved`, golf's `ateTap`). Fills are free, as on paper: nothing says one is
    wrong, but a fill on a square the picture leaves empty is counted (`wrong`), and the stars are by those (`starsOf`: none
    ★★★, one or two ★★, more ★). Best a board (most stars, then quickest) in localStorage `nonograms.best`. Solved, a tap goes
    on to the next board (golf's `nextBoard`), a hold starts it again. A line whose filled squares read as its clue has its
    numbers greyed (`lineDone`).
  - **Every board its own picture** (`makePuzzle(idx, lv)`, `puzzleFor`): from `boardIdx` and a level 1–5, ring plus the
    Difficulty (Easy 0, Normal 1, Hard 2), as Simon. `LV`: 5, 6, 8, 10 and 12 squares a side; the share filled 0.62, 0.58,
    0.54, 0.52, 0.5 (fewer filled, more short runs); at least 0, 0, 3, 4, 5 sweeps of the line solver (`minPasses`).
  - **The generator** (`pictureOf`): noise blurred once (a 3×3 blur) and cut at the quantile for the level's share, so the
    pictures are blobs, not static; three boards in ten mirror it left to right, one in eight top to bottom.
  - **One answer, no guessing**: `lineSolve` lays a clue's runs every way that agrees with what a line knows (bit masks, a line
    at most 12) and keeps what every way agrees on; `solveLines` sweeps rows and columns to a fixed point. A picture is kept
    only if the lines alone finish it (`fair`: so it is unique and needs no guess) in `minPasses` sweeps or more; a stalled one
    is counted to two (`countSolutions`, the lines after every guess) and kept only as a fallback if unique; denser pictures if
    nothing comes in 40 tries.
  - **Measured** (200 boards a level, in Node): every one fair and unique, none from a fallback; 1.0, 1.1, 1.2, 2.0, 2.7
    pictures tried; 2.4, 2.9, 3.4, 4.3, 5.6 sweeps; 0.1–0.5 ms to make (2.6 at most). The clue bands come out 2–5 numbers deep.
  - **Drawn**: the board is M × M squares of the field's tiles (`cellGrid`, M = n + K, K the most numbers any line has, at
    least 2): the bands slate, a stripe a line; the grid paper in a faint checker, blocks of five a shade apart from 8×8 up;
    filled squares ink blue; solved, each patch of the picture a colour near the board's own hue on a pale wash (`paletteOf`).
    Only the numbers (seven-segment digits, one flat unlit piece a digit, `ngD0`…`ngD9`, from 120 px boards up, `DIGIT_PX`),
    the crosses (`ngX`) and the corner's marks (`ngQuad`) are pieces.
  - A board no one plays (`shownView`) fills its picture in, a square at a time row by row (0.42 s a row), shows it in colour
    for 3.2 s, then blank, round again, each board at its own phase. The framed board shows its puzzle blank, to be played.
  - `noDoubleTap()` says yes while the framed board's puzzle is not solved, so two quick taps on a square fill and clear it.
  - The smoke test checks the sizes and levels by ring, 60 sampled puzzles (clues are their pictures', one answer, the lines
    alone reach it, the level's sweeps), a 2×2 with two answers, the rules (a wrong fill counted, a cross not, the picture
    filled reads as solved); real clicks filling exactly the squares clicked and clearing one, the corner's marks switching to
    crosses, a real drag filling a row, the whole picture by real clicks solved and a click then going on; four quick real
    touches on one square read as four taps; and a board no one plays going through every stage of its cycle (`shownView(P,
    at)`, `cycleOf`: a few seconds sampled on the page's clock can fall wholly in the picture's rest, which failed once) and
    moving on the page's clock over a whole cycle.
- **Sudoku** (Nov 7: "lets build a new game based our experice with the other games"): `SUDOKU_APP`, id `sudoku`, after Nonograms. The
  classic, built the way the other puzzles were: every board its own puzzle, harder further out, one answer, rated by a solver that plays
  like a person, the board itself the controls, a board no one plays solving itself.
  - **Every board its own puzzle** (`makePuzzle(idx, lv)`, `puzzleFor`, `PUZZLES` 1,500): from the board's number (`boardIdx`) at a level
    1–5, the ring level plus the Difficulty (Easy 0, Normal 1, Hard 2), as Lights Out and Nonograms. `LV` (a level's grid, the givens it may
    keep, the grade of the human solver it must need, the full grids to try): 6×6 with 2×3 boxes; then four 9×9s: grade 1 (naked singles
    alone, 40–46 givens), 2 (hidden singles, 32–37), 3–4 (locked candidates, pairs and triples, 27–31), 4–5 (X-wing, swordfish, XY-wing, 22–27).
    Measured on 60 boards a level: every one with one answer; givens 16.7, 42.8, 33.5, 28.4, 26.3; mean grade 1, 1, 2, 3.2, 4.6; 0.1, 0.3, 1.7, 15
    and 47 ms to make (154 at worst).
  - **The solvers** (`SUDOKU CORE START … END`, pure, so a probe can run them in node): `suSolve(N, grid, limit, R)` counts answers by
    backtracking on the square with fewest candidates (a full grid is one drawn from an empty grid with `R` shuffling the digits);
    `suRate(N, grid, firstOnly)` is the human solver, easiest first and one thing at a time: naked single (1), hidden single (2), locked
    candidates (3), naked pairs and triples and hidden pairs (4), X-wing, swordfish, XY-wing (5); its `steps` are the placements in order,
    each with the grade of what it took since the last, and its `level` the puzzle's grade (checked against the answers over 300 puzzles: it
    never put a wrong digit down, and about 12% of minimal puzzles stall it, which is why the hardest levels keep trying). `suMake` takes
    squares out of a full grid (a square and its half-turn twin together) while one answer remains, down to the level's givens, and keeps the
    first of up to `tries` grids whose grade is in the level's band, else the nearest (a board whose grade missed says "beyond the logic here").
  - **Boards looked at are made a few milliseconds a frame** (the boards' share of time, `SOON`): a level 5 takes 47 ms on average, one go a
    visible stop, so `suMake` is worked a try at a time and carried on from where it got to (`suJob`, `JOBS`); the answer is the same however
    it is paced (`makePaced` in the smoke test). The board you play is made at once.
  - **The board is the controls** (Oct 28, "Games play with the row shut"): M = N + 2 squares across, the grid in a margin of one; the far
    margin holds the level as dots in its flag colour, the clock (m:ss, seven segments) and a red strike for each fault (most five), the near
    margin the digits 1 to N as buttons (cream; dim where a digit is all placed). Tap a square (gold; its row, column and box a cool tint, the
    same digit a warm one, a wrong digit pink), tap a digit; the same digit again takes it out; a given never changes. The play pad has what a
    gesture does not: Notes (pencil marks, a bit a digit, small digits in the square from boards 240 px wide; a digit put in clears it from
    its peers' notes), Erase, Undo and Hint. The keys do it all: 1–9, Backspace, arrows (the screen's directions, `screenToBoardDirs`), N, Z,
    H (not 0, which frames the board). No message ever shows; the title says what the game is (`cellTitle`: the level, the grade, best, the
    digits placed, the hint's technique).
  - **Faults and stars**: a wrong digit put down (shown red as it goes in; the menu's Show mistakes turns that off) or a press of Hint is a
    fault; none ★★★, one or two ★★, more ★; the best (most stars, then quickest) kept (`sudoku.best`, by board and level). **Hint**: a wrong
    digit is found first (shown pink; the second press puts the right one in), else the human solver is asked for its next step from the
    digits as they stand (never your notes), the square lit and selected and the technique in the title, the second press putting its digit in;
    a grid it cannot go on from lights the square with fewest candidates and says it is a guess.
  - **A board no one plays solves itself**: its givens, then each digit in the order the human solver found them (`P.order`; a stalled
    puzzle's rest in answer order), a step (0.32 s) apart, the grid held, then again, each board at its own phase (`shownView`, `cycleOf`).
    Solved, a tap plays it again where it is.
  - **`BOARD_KIT.flat`** (`geo`, `rect`, `digit`, `cross`): Nonograms' flat unlit pieces and seven-segment digits, moved into the kit whole
    so the two share one copy (item kinds `skD0`…`skD9`, `skX`, `skDot` here).
  - Found building it: the sandbox's software renderer takes 2–5 s a frame (the page's JS is idle 97% of that, Sudoku's included), so a
    camera that "looks still" over four looks a quarter second apart is only between two frames: a real click right after `__settle` landed
    off the board. The check aims only once the point reads back as the square and holds still 300 ms (`aimAt`).
  - The smoke test (part 5) checks the sizes and levels by ring, 30 sampled puzzles each with one answer that the human solver finishes with
    the answer's digits, the climb in givens and grade, a classic grid's one answer, an empty 4×4's many and a broken grid's none, a paced
    make equal to a whole one, the rules by hand (a given fixed, notes, a digit clearing its peers' notes, undo, a wrong digit, both hint
    presses, the stars), real input (a click on a square and a digit, a given staying, the same digit taking it out, the keys, arrows,
    Backspace, Z, the play pad's four buttons, a real click finishing a puzzle and another starting it again), four quick real touches on one
    digit, and a board no one plays going through every step of its solve.
- **Hashi** (Nov 7: "what next game should we add", then "hashi"): `HASHI_APP`, id `hashi`, after Sudoku. Bridges: islands on a sea carry numbers;
  lay one or two bridges between islands that face one another along a row or column so each island has its number, none across another, all
  one group. Built the way Sudoku was.
  - **Every board its own sea** (`makePuzzle(idx, lv)`, `puzzleFor`, `PUZZLES` 1,500): from the board's number (`boardIdx`) at a level 1–5, the
    ring level plus the Difficulty (Easy 0, Normal 1, Hard 2), as Lights Out and Sudoku. `LV`: 7, 9, 11, 13 and 15 squares a side with 8–10,
    14–17, 22–26, 32–38 and 44–50 islands, and the grades a puzzle may need (see below). Islands are never side by side (a bridge needs a square
    to lie on); two are a pair when they face along a row or column with no island between (`hsGraph`: `E` the pairs with the squares between
    them, `cross` the pairs each would cross, `by` an island's pairs, `islAt`, `eH`/`eV` the pair a square lies on).
  - **Made so it has one answer** (`hsLayout`, `hsMake`): a layout is grown, each island a bridge away (2 to `reach` squares) from one with
    nothing that way, on squares no bridge lies on, then loose neighbours are joined now and then for loops (`o.p2` the share given two bridges,
    `o.extra` the loops); the numbers are what each island ends up with. It is kept when the human solver (`hsRate`) finishes it, which proves one
    answer, or `hsSolve` (backtracking over the techniques, to two answers) finds exactly one when the human solver stalls; the hardest technique
    it needed must fall in the level's `grade` band (and `ifs` what-ifs at least, level 5), else the nearest of `tries` is kept (`P.miss`).
    Measured on 60 boards a level (Node): 0.3, 0.7, 0.9, 1.3 and 36 ms each (level 5 takes about 30 layouts to find one with one answer that needs
    two what-ifs), every one in its band; the human solver and the backtracking solver agree on 600 random layouts, and a layout's own bridges are
    always an answer.
  - **The human solver** (`hsRate`, `hsProp`): each pair holds the fewest and most bridges it can still take (`lo`, `hi`, 0–2, hi starting at
    the smaller of 2 and its two islands' numbers); a technique is one sweep, the easiest first, back to the easiest after any change: 1 counting
    (an island's bridges add up to its number: what it needs against what its neighbours can still give), 2 crossings (a bridge laid shuts every
    pair it crosses), 3 loose groups (a bridge that would close a group of full islands off from the rest is not laid; `hsGroups`), 4 the way out
    (a group not yet joined with one way left takes it), 5 what-ifs (a pair's fewest or most, followed through 1–4, cannot be). The grade is the
    hardest technique that changed anything; 6 is a puzzle it stalled on. (Found while checking: the loose-group rule counted an island's need
    with the pair's own bridges in it, so it closed a pair off that was not; fixed by a run of the two solvers against each other.) Way out
    (4) is rarely the hardest need: the levels' bands are counting, crossings, loose groups, then what-ifs.
  - **The board is the controls**: `M = N + 2` squares across, the sea in a margin of one, the far margin the level's dots, the clock and a strike
    for each fault. Tap an island and the next one it faces (the second becomes the first of the next pair), drag from island to island (one drag
    goes on through several, `claimsPan`, `onPan`), or tap the sea between two islands (`tileAt`: at a crossing, the pair with a bridge, else the
    line nearer the tap): a pair goes none, one, two, none (`cycle`); a pair another bridge crosses cannot take its first. An island turns green
    when it has its number and pink with too many; the pairs the selected island could still bridge show pale blue. The play pad has Erase (the
    island's bridges, one move), Undo and Hint; the keys: arrows select the neighbour that way (the screen's, `nbrDir`), Shift with an arrow lays the
    bridge, Backspace, Z, H. `noDoubleTap` while a puzzle is on the framed board.
  - **Faults and stars**: a bridge laid that the answer does not have (the count above the answer's) shows red (the menu's Show mistakes turns that
    off) and is a fault; a press of Hint is one. The first press lights the pair the next logical step finds (the solver run from the bridges as they
    stand, `hintOf`: a wrong bridge first, else `hsRate`'s first bridge laid; no logic left lights a pair the answer wants and says it is a guess)
    and the technique in the title, the second lays it. None ★★★, one or two ★★, more ★; the best on a board is kept (`hashi.best`).
  - **A board no one plays** lays its bridges one at a time in the order the solver found them (`P.order`, `shownView`, `cycleOf`: 1.6 s bare, a
    bridge every 0.32 s, 3.2 s held, each board at its own phase). Boards only looked at get their puzzle a few milliseconds a frame (`SOON`,
    `JOBS`, `hsJob`: a job is a layout a try), bare sea till then.
  - The smoke test (part 5) checks the sizes and levels by ring, 30 sampled puzzles (one answer, the solvers agreeing, a valid answer, the grade in
    its band, the order laying the answer), the climb in islands and grade, the solver on a ring of 2s, 3s and 1s, a crossing and two islands side
    by side, a paced make equal to a whole one, the rules by hand (the cycle and its fault, undo, a crossing refused, erase and its undo, a wrong
    bridge's hint, the stars), a hint's step sound from fifteen states a player could be in, real input (clicks on two islands, the sea between them,
    the keys, the play pad, a real drag laying two bridges, a real click finishing it and another starting it again), four quick real touches, and
    a board no one plays going through every step.
- **A lone 1 stands in the middle of its square** (Nov 7: "#1 is not center aligned", on Hashi's islands; Sudoku's and Nonograms' squares had it too):
  the kit's seven-segment 1 (`BOARD_KIT.flat.digit`) is two strokes at its glyph's right edge, so a piece laid on a square's middle put the 1 a
  fifth of its height to the right (2048's digits were centred the same way on Nov 1, `figures`). The three games' `numItems` (Nonograms', Sudoku's,
  Hashi's) shift a number that is a lone 1 back by `BOARD_KIT.flat.ONE_AT` (0.19) of its height; a 1 beside other digits (a clue of 12, a clock) stands
  in its slot as a calculator's does. The smoke test (Sudoku's and Hashi's first checks) wants every digit's ink on its column's or island's middle. The
  idle-board checks (Sudoku, Hashi) now sample until the board has moved three times, up to a cycle: a four-second window fell wholly in the rest at either
  end of a cycle about one run in ten.
- **Soma's "can it be built" click waits for its tile** (Nov 7, CI on the Home PR, smoke 4/7): the real click on the row's ✗ tile was skipped when the tile
  had not been laid out 700 ms after the row opened (a busy runner), so the hint was never counted; the check now waits for the tile to be found and to
  hold still (up to 10 s) and keeps where it clicked for the failure's message. Nothing in the page changed.
- **Flash cards** (Oct 25: "how about flash card application?", then "Built-in decks" and "Spaced repetition"): `FLASH_APP`, id
  `flashcards`, after Nonograms. A deck laid over the field, a card a board, studied on a spaced-repetition schedule.
  - **Decks are loaded, not written in the page** (Oct 25, later: "dont type out the cards by hand. it must be loaded like json or
    epub."): a deck comes from a file opened or dropped (the field's Open; the menu's Open a deck…; `importDeckFiles`, from
    `_loadFiles`) or a flare bucket (`_bucketIngest`: every `.csv`, `.tsv` and `.txt`, and any `.json` that is a deck, opened
    when the bucket has no pictures, archive, PDF or book). Read by `readDeckText`: a card a line, front, back and a note, split
    by tabs, else commas, semicolons or pipes (the most common in the first lines; CSV quotes honoured, `splitLine`); a header
    naming its columns (front/question/term, back/answer/definition, note) says which is which; Anki's text export as it is
    (`#separator`, `#columns`, `#deck`, HTML taken down to words, `plain`); `#deck:` and `#ask:` lines of our own. A `.json` is a
    deck (`deckOfJson`) when it is `{format: "flashcards", name, ask, cards: [[front, back, note?] or {front, back, note}]}` (or
    names itself and has `cards`), or a bare list of {front, back} (question/answer, term/definition); `_loadFiles` reads each
    `.json` first and gives a deck to the flash cards, any other to the JSON viewer. A deck is kept in localStorage
    `flashcards.decks` (its key its name and a hash of its cards, `makeDeck`; at most `MAX_CARDS` 5,000 a deck) and comes back
    next time; the menu's Deck steps through them (`flashcards.deck`), Remove this deck takes one off with its progress. A
    card's progress is kept by its own id (`cid`, a hash of its front and back), so it follows the card when a file is edited.
    With no deck every board is a card saying how to bring one (`fc:empty`), and the row's one tile opens the picker.
    **The deck's own picker takes any file** (Oct 25: "json is disabled in flashcard application"): a phone greys out every file
    the field's Open (`#importImageFile`, its `accept` list) cannot match by type, and a .json saved on a phone is often typed as
    text or nothing. Open a deck… and the row's tile open a picker of their own with no `accept` (`pickDecks`), and a file from
    it is read by what it holds (`deckOfAny`: text starting `{` or `[` tried as a JSON deck, else lines of cards). `decks/` in
    the repo holds five deck files to start from (world and US state capitals, the elements, the times tables, Spanish words):
    open them, drop them or put them in a bucket; the page does not load them by itself.
  - **A card a board**: a board's card is `boardIdx` round the deck (`cardOf`), so the corner is card 1 and every card hangs on many
    boards. Each is a picture (the photo tier: `paint`, 640 or 320 px tall from `HI_PX` 260 px boards; the board `ASP` 1.6 wide,
    the app's `boardShape`; drawn turned a half turn, as tanks'), its far edge in its state's colour (`stateOf`: blue new,
    orange learning, red due, green known; `cellGrid` that colour alone for a tiny board). `SPECS` keeps what to paint by key.
  - **Studying**: a tap on the framed card turns it over (Space or Enter; `TURNED` by board); the back has the answer, a note, and
    four buttons along the near edge (v ≥ `BTN_V` 0.78) with when the card would come back: Again, Hard, Good, Easy (a tap, the
    row's tiles or 1–4; `gradeHere`). Graded, the view flies to the nearest board holding the next card (`nextDue`: learning
    cards due, then known cards due, by when; then new ones while the day's `NEW_PER_DAY` 20 last; then a learning card within
    `LEARN_AHEAD` 20 min), found by a spiral out from where you are (`boardFor`). Nothing due: the board says when the next is.
    N or the menu's Next card due flies there. The row: Show answer / Front, the four grades with their intervals, and the
    New, Learning and Due counts. `noDoubleTap` while a board is framed.
  - **The schedule** (`after`, `grade`; SM-2 as Anki plays it): learning steps 1 and 10 min (Hard 6 min, or 1.5 × the step), a
    day on graduating, Easy four days; a known card Good × ease, Hard × 1.2 (ease − 0.15), Easy × ease × 1.3 (ease + 0.15),
    Again back to learning with half the interval (ease − 0.2, never under 1.3, a lapse counted). Kept on the real clock in
    localStorage `flashcards.srs` (by deck: card → [state, step, days, ease, due, reps, lapses], and the day's new count). The
    menu's Forget this deck's progress clears a deck.
  - A board no one studies turns its card over now and then (`FLIP_T` 9 s, `BACK_T` 3.2 s of it on its back), each board at its
    own phase; the framed board holds still.
  - The smoke test checks no deck till one is loaded, four decks opened through the real picker (decks/capitals.tsv, a CSV
    with quotes, an Anki export with HTML, a JSON deck) and kept, a plain JSON still going to the JSON viewer, the deck picker taking any file (a JSON deck with no extension), the cards by board, the steps (1m, 6m, 10m, 4d; then 1m, 15m, 1d, 4d), graduating, a known
    card coming due first, its interval growing and Again putting it back with less ease, the nearest board holding a card, and
    real input: a real click turning the framed card, a real click on Good grading it and flying to the next card's board, the
    real Space and 3, the row's tiles, and a board no one studies turning over.
- **Game lab: games changed by asking Claude** (Oct 25: "seems to me these simpler games are good foundation to let the user add
  features, through a prompt. so the player could develop there own game with AI interaction.", then "2" of the three ways offered:
  the rules rewritten, not only the dials turned): `GAMELAB_APP`, id `gamelab`, after the flash cards. A board's game is a small
  RULES MODULE of plain JavaScript; the player says what to change, Claude writes the whole module again, and the board plays the
  new version at once, every version kept.
  - **The interface** (`LAB_SYS`, what Claude is told; the starters are written against it, so they are its examples):
    `const game = { title, size (2–24 squares a side, or level => size), realtime, setup(level, rand) -> state, tap(state, x, y,
    rand), key(state, k, rand), step(state, dt, rand), view(state) -> { squares, pieces, status, message, score, over, won, size } }`.
    Row 0 is the far row; keys are 'up', 'down', 'left', 'right' (the arrows and WASD, as the board lies: `screenToBoardDirs`),
    'enter', 'space', letters. Pieces are `{ shape: tile | block | ball | disc | ring | peg | cone | gem, x, y, size, height, z, color,
    glow }` in squares; a glowing one is its kind's unlit twin (`gl_<shape>`, `gl_<shape>_L`). `rand` is seeded by the board (its
    number and how many times it was started again), so a board deals the same game; the level is the ring level, 1–5.
  - **Starters** (`STARTERS`): Lights Out, Whack-a-mole and Snake, round the boards by `boardIdx` (the corner Lights Out), and a
    blank board; the menu's Start from … puts any of them on the framed board as a version. Since Oct 26 ("Add more starter
    games") also 2048 (a swipe or arrow slides the tiles, which glide, numbers on them; the goal tile 128 to 2048 by level), Gems
    (a match-three: swap by a swipe or two taps, cascades, a target score within the moves; 4 to 6 colours, fewer moves farther
    out), Pong (first to 5 against a computer quicker by level; drag, tap or the arrows), Maze (a backtracking maze 9 to 17 squares
    a side, keys, a tap or a swipe that runs to a turning; from level 3 only the way near you is seen) and Connect Four (against a
    computer that looks 0 to 3 moves ahead with alpha-beta, slipping less farther out; 2 before the first move for two players):
    `starterOf` goes round every starter but the blank. Each has its own player and passes the check; out of 20 games their players
    win level 1 / 3 / 5: Gems 20 / 13 / 10, 2048 19 / 3 / 0, Connect Four 20 / 19 / 0, Pong 20 / 20 / 0, the maze always (bigger
    farther out). The smoke test checks every starter passing the check.
  - **The sandbox** (`BOX`): a module never runs in the page. It runs in a Worker made inside a hidden iframe with `sandbox=
    "allow-scripts"` (an origin of its own: no storage, no cookies, no page) whose policy is `default-src 'none'` (a blob Worker
    inherits it: fetch, XMLHttpRequest and importScripts refused, measured), and the Worker's ways out are deleted too. The frame
    stops a Worker that has not answered in `LAB_TIMEOUT` (1.5 s a call, 5 s a trial) and starts another; the game whose call hung
    is marked broken, the others start again. What comes back is checked before it is drawn (`cleanView`: colours, sizes, at most
    600 pieces, words cut short). `trial` runs a module at levels 1, 3 and 5 with taps, keys and two seconds of its clock; an
    error names its line in the module.
  - **Playing** (`RUN` by board, `RUN_CAP` 300): every board shows its game's opening; the framed board plays: a tap is its square,
    keys go to a game with `key`, and a realtime game steps once a frame (a step out at a time, `tick`), only after the player's
    first tap or key on it (`rec.go`: a snake framed by a flight hit the wall before it was seen). A game over: a tap, Enter or
    Space starts it again. The board's title has the game's status.
  - **Asking** (`change`, the bottom row's Change it… or the menu's Change this board's game…, `ASK`, `#labAskBox`): through the
    coach's gateway (`coachEndpoint`, `coachHeaders`: the sign-in's session, a daily allowance each; signed out, the box offers Sign
    in), streamed as the 3d studio's requests are (`streamCall`, no answer for 60 s drops it). Claude gets the module and the words,
    and answers with one sentence and the whole module in one ```js block (`parseReply`); the module is tried (`trial`) before it is
    kept, and a broken one goes back with its error and line, up to `FIX_TRIES` (2) times, after which the board keeps the game it
    had. Models (the menu's Claude: …, localStorage `gamelab.model`): Sonnet 5.5 by default, Opus, Haiku; a gateway that does not
    know one falls back to `claude-sonnet-5`. The box lists the versions, what each asked and what Claude said it did.
  - **Versions** (`MINE`, localStorage `gamelab.mine` by board: `{ v: [{ src, note, ask, at }], cur }`, at most 16 a board and 1.5 MB
    in all, the boards changed least lately going first): Undo and Redo (the row and the menu), Restart, Rules (`#labRulesBox`: the
    module to read or change by hand, Apply trying it first), Share (a link `?app=gamelab&setup=` carrying the module, `SHARE`; opened,
    it is tried and put on the framed board as a version, said to run in the sandbox), Forget this board's versions.
  - The smoke test checks the starters in the sandbox, the corner board playing Lights Out, an endless loop stopped and an error's
    line, a real click flipping exactly a cross, a shared game finding no fetch, XMLHttpRequest, localStorage or document, Change
    it… through the real box (the gateway mocked: a broken reply sent back with its error, the fixed one kept as version 2 and in
    storage), Undo, and Snake waiting until the real ArrowUp turns it.
  - **The editing loop and more to build with** (Oct 26: "it works. i asked it to change to 7x7 in whack mole. whats next.", then
    "1,2"):
    - **History**: each request carries the board's last `HISTORY` (4) asks before the current version and what Claude said it did
      (`historyOf`), so "faster again" means something.
    - **Fix it**: a version that breaks while played (`rec.err`, a square the trial never reached) turns the row's first tile into
      🔧 Fix it, and the box and the menu have it too (`fixIt`): `change(c, r, words, { fix, line })` sends "This version breaks while
      it is played: …" with the line, no words needed; kept with the ask "Fix it: …".
    - **Chips** under the box's words (`CHIPS`: Make it faster, Add sounds, Swipe to move, …): a tap adds one to what is written.
    - **Sounds**: the Worker has `sound(kind, pitch, seconds)` (beep, click, chime, buzz, boom, up, down, win, lose, tone; at most 8
      a call, `OUT`), sent back with the view and played for the framed board (`playSounds`, on `ARCADE.tone`; the menu's Sound,
      localStorage `gamelab.sound`).
    - **Words**: a piece `{ shape: 'text', text, x, y, size, color }` is drawn a letter at a time, each letter its own kind (`gch_`
      + its code point, made when first asked for through the `itemGeometries` Proxy, `glyphGeo`) from a 5 × 7 dot font of its own
      (`FONT`: capitals, digits, a few signs and ♥ ★), flat and unlit, turned with `yaw` 1e-6 so it reads as the board is framed.
    - **Drags and swipes**: a game with `drag(state, x0, y0, x1, y1, done, rand)` (squares, fractional) keeps every press on its board
      (`keepsPress`, `claimsPan`): moves are sent as they come (one call out at a time), and the lift once more with done true, where a
      swipe is read; the tap after a drag is eaten (`dragAte`). The trial drags too.
    - **Gliding**: a piece with an `id` slides from where it was drawn to where it is over its `glide` seconds (0.12 by default,
      eased; `glideFrom`, `glideAt`, `rec.anim`); more than `GLIDE_FAR` (3) squares jumps. The starters use them: Snake's segments
      glide a step at a time with a chime for an apple and a sound to lose, Whack-a-mole clicks and buzzes, Lights Out clicks.
    - `LAB_SYS` tells Claude all of it. The smoke test puts a game with all four on a board: its words drawn letter by letter, a real
      click gliding a piece with a click asked for, a real drag read as a swipe left (and not as a tap), the game broken in play by
      the real Z and a click, Fix it sending its error and line (the gateway mocked) and keeping the fix, and the history naming it.
  - **Its own player, the boards no one plays, and the check** (Oct 26: "what next for game lab", then "1,2"):
    - Every module Claude writes has `game.bot(state, rand)`: a move (`{ tap }`, `{ key }`, `{ drag }`, `[x, y]` or `'up'`) or
      nothing; asked every step of a realtime game, once a move of a turn by turn one (`act`, `playOne` in the Worker). It may read
      the whole state and must not change it; at a person's pace. `game.wins` marks a game won or lost rather than scored.
    - **Boards no one plays** show a recording of it playing the board's own deal (`rec`, `recSlice`: the Worker plays 25 ms of its
      time a call, `PLAY_MS`, one call out at a time; `PLAYS` by board, `PLAYS_CAP` 80; frames every 0.1 s of a realtime game or
      every move, up to `REC_T` 40 s or `REC_MOVES` 120), held `HOLD` s at the end and played again, each board at its own phase
      (`shownAt`); pieces with ids slide between frames (`shownView`). The squares follow it too (`cellGrid`).
    - **Par and stars**: the recording's end is the board's par (`parOf`: moves or seconds to a win, or the score); a game played
      to its end on the framed board gets stars against it (`starsAt`: a win at par or under ★★★, within half again ★★, else ★; a
      score at par ★★★, 60% ★★), the most kept by board and version (localStorage `gamelab.best`), par and best in the title.
    - **The check** (`check` in the Worker, `checkOf`): after the trial, its player plays it three times at level 1 and once at 3
      (two minutes or 400 moves each, 450 ms of the Worker a run). It goes back to Claude, as a broken version does, with no player,
      over at once every time, nothing on the board ever changing, or a game to win never won at level 1; the box says what its
      player did. The Rules box and links are tried only.
    - The starters have players: Lights Out keeps the squares it still needs (`need`) and is a game to win, Whack-a-mole taps a mole
      up 0.35 s, a tap every 0.25 s at most, Snake heads for the apple by the safe square with the most room (`roomAt`).
    - **The sandbox times the call it is on**: the host frame now times only the call the Worker is working on, from when it
      reaches it (`arm`, `head`), so a recording slice queued behind a two-second check is not stopped, and the call blamed for a
      hang is the one the Worker was stuck on.
    - The smoke test checks the starters passing, the four refusals, Change it… sending a version with no player back and keeping
      the next, a board no one plays moving through its recording, and a one-tap game's par of 1 move with a real click's win
      kept as three stars.
  - **Harder farther out, measured, and My games** (Oct 26: "whats next", then "4,6"):
    - The check plays level 5 too (three runs at level 1, one at 3, two at 5, 380 ms of the Worker each; a run keeps its board's
      size `n`). `hardness` sets level 1 beside level 5 (`statsAt`): level 5 is harder if the board is bigger, or, for a game to win,
      fewer are won or the wins take a fifth more moves (seconds, realtime), or, for a game of points, more are over, sooner by a
      fifth, or a fifth fewer points. None so, the version goes back to Claude with the numbers ("level 5 is no harder than level
      1 …"); after `FIX_TRIES` it is kept anyway, its note saying it plays the same farther out. `LAB_SYS` asks for it (HARDER
      FARTHER OUT). The box's note gives both levels (Lights Out: 4×4 won in 2.7 moves, 7×7 in 8; Snake over after 19 s and 5.6 s).
    - **My games** (`openMineList`, `#labMineBox`, `mineList`): every board changed, newest first: its game's name (`titleOf`: the
      running meta, else the module's `title:`), the board, which version of how many, when, the last ask, the best stars; Play
      (closes, makes it the live board and flies there), Share, Forget. From the row's 📋 My games tile or the menu's My games (N)….
    - The smoke test checks the starters climbing, a flat game refused and then kept with the note after three requests (the
      gateway mocked), and My games listing the two newest boards first, a real click on Play making the board the live one.
- **3D Tetris** (Oct 23: "any games that require 3d spatial rotation", then "2" of five offered: Blockout): `BLOCKOUT_APP`, id
  `blockout`, after Tetris. Blockout stood on its head: a pit of P × P cells on the board, the stack growing up out of it toward
  you, H layers high; pieces of cubes come down from the top, you slide them across the floor and turn them about any of the three
  axes, and a whole layer filled goes, everything above coming down one.
  - **Levels** 1–5 by ring plus the Difficulty (Easy 0, Normal 1, Hard 2; Lights Out's rule), `LV`: 3 × 3 and 4 × 4 of flat
    pieces (two to four cubes in a plane), then 5 × 5 with the I4 and the three tetracubes that are not flat (the tripod and the
    two mirror-image screws), then five pentacubes, faster; six layers (`SQ` 0.12 of the board a cube).
  - **Turns** are worked in the board's own frame (u, up, v), the one an item's `rot` is read in, so a turn's cells and the
    quaternion it is drawn with agree: a quarter turn about a takes w to a × w + a (a·w) (`turnVec`). Every orientation of every
    piece is found once (`ORI`: 24 for L4 and P5, 12 for T, S and the screws, 8 for the tripod), with where each of the six turns
    takes it. A turn keeps the middle of the piece's box and tries a cell aside or up (`KICKS`); drawn, it swings into place over
    `ANIM` (0.14 s), each cube turned with it. Which way is the screen's (`screenToBoardDirs`): Tip sends the top away up the screen
    (about Up × d), Roll to the screen's left or right, Spin about the upright (`opFor`). `g.turns` counts them (a long piece
    turned about its own length keeps its cells).
  - **Seen**: the stack coloured by layer (`LAYER`), the landing shown as pale cubes (`bkGhost`), corner posts ticked at every
    layer and a rim, the next piece small in the far left corner, a cleared layer flashing (`FLASH` 0.25 s).
  - **Controls**: arrows or WASD slide it (the screen's directions), Q / E spin, R / F tip, Z / X roll, Enter drops (Space pauses,
    as in every game on its own clock; these keys are heard before the field's camera keys and stopped). A drag slides it a cell
    for each cell the finger goes; a tap on the piece or its shadow drops it, elsewhere spins it; the bottom row: Spin ⟲ ⟳, Tip,
    Roll, Drop (`statsStay` while playing).
  - **Two field hooks** came with it: an app's `frameFit` (frameBoard frames from that much farther back: the page-load fit, the 0
    key, a double tap, the zoom steps; 1.9 here, with `pitchMin` 68, since six layers stand 0.72 of a board tall and the far rim
    was off the top of the screen) and `tapMargin` (a fraction past the board's edge whose taps the app is still asked about, u or
    v outside 0..1; it returns false for one it does not want). A cube high by the far rim is seen over the next board's ground, so
    a tap is followed from the eye through each cube of the piece and its shadow (`tapsPiece`).
  - **The tilt given back** (Oct 23, found by CI): an app's `pitchMin` lifts the tilt to meet it, and the tilt stayed there on
    every game opened after 3D Tetris (mini golf at 68° at its zoom ceiling, and its first-tap, drag and track checks failed).
    The field keeps the lift (`_pitchLift`: the tilt before and the floor it was lifted to), and `setFieldApp` puts the tilt back
    before framing an app with a lower floor, unless it was moved since. The smoke test opens mini golf, 3D Tetris, mini golf.
  - Scoring 100, 300, 600, 1000, 1500 for one to five layers at once, times the speed step (one every three layers); the best a
    board kept (localStorage `blockout.best`, by board and level).
  - **A board no one plays** shows a reel (Tetris's way: `bakeReel`, `REEL_N` 2 a level, 40 s, each board at its own frame), played
    by the bot (`plan`: every orientation at every place, dropped, the stack scored by layers, height, holes and bumps; then turned
    along the shortest way through the orientations, `pathTo`, and slid there). Over a reel it clears 64, 32, 19, 20 and 7 layers by
    level. Taking a board carries on from what it showed (`adopt`).
  - **Every board its own puzzle** (Oct 23: "whats next for 3d tetris", then "1,2"; the menu's Mode, puzzles by default,
    localStorage `blockout.mode`; Endless is the game above): a pit part-filled, and the pieces to clear it with.
    - Dealt backwards (`makePuzzle(idx, lv)`, seeded by the board's number, `puzzleOf` keeps 1,500): L full layers, then k pieces
      carved out one at a time, each open from above (nothing over its cubes but its own) and resting where it was (dropped from
      the top it stops there), every layer keeping a gap. The carved pieces in the other order each drop into their hole, the last
      filling the last layer; checked as the game plays (`playSeq`, layers clearing as they fill, `clearFull`).
    - `PZ` by level: 1 layer and 2 pieces, then 2 and 3, 2 and 4, 3 and 5, 3 and 7, with 2, 2, 1, 1 and 1 spare pieces drawn from
      the level's set after them. The pieces come in that order (the next one shown); they fall slowly (`PZ_FALL` 2.5 s a layer,
      `PZ_LOCK` 1.2 s).
    - Cleared (the L layers gone): stars by the pieces used against par k (`starsOf`: par 3, one more 2, else 1), the fewest kept
      (`blockout.best`, keys starting `p`); a tap goes on to the next board (golf's `nextBoard`). Out of pieces or overflowed, it is
      over; a tap tries again.
    - A board no one plays (`shownPuzzle`, from the clock alone) shows the dealt stack, each piece of the solution coming down into
      its hole already turned, the layers flashing, the empty pit, and round again.
    - Measured on 40 boards a level: every one dealt and cleared by its own pieces, 0.1–0.3 ms to deal (0.8 at most).
  - **See-through** (the same request's second: "in a 5×5 pit the higher layers hide the holes underneath"; the menu's
    See-through, V, the row's See tile, on by default, `blockout.glass`): on the board being played a cube at or above the bottom
    of where the piece will land, or over a hole in its column, is glass (`bkGlass`, a third opaque), and each hole (an empty cell
    with a cube above it) is marked by a small red cube (`bkHole`).
  - The smoke test checks the orientations, tip and roll moving a tripod's arms where the screen says, a layer cleared, the pit by
    ring, the bot clearing at every level, a turn drawn turned, and real input: a click starting, the real arrow, Q and Enter, a
    click on the floor spinning and on the piece dropping, a drag sliding, the row's Tip tile, a board no one plays moving (in Endless); and the puzzles: 100 dealt, each
    cleared by its own pieces and the same twice, par by level, out of pieces over, a board no one plays solving its own, glass and
    holes on and off, and real input: a click starting one, its own pieces by the real Enter clearing it in par with a best, the
    real V and See tile, a real click on a cleared board going on.
  **The tilt is free** (Nov 1: "i can't look around when i am down low next to the pieces."): `pitchMin: 68` became `pitchFloor: 3` and `pitchMax: 89`, as Soma's, with `fitView` opening it at 68° where `frameFit` was worked out.
  **The pit fills the board, no next piece, the buttons in the ring** (Nov 28: "3d tetris should fill the board.   Dont show next piece.    The game buttons should be moved into the 360 ring.   Didn't show the bottom browser or upper left button."): a cube is 0.98/P of the board (`SQ(P)`, was 0.12 at every size), so the pit is the whole board at 3 × 3, 4 × 4 and 5 × 5, and six layers stand H·0.98/P tall (nearly 2 boards at 3 × 3); `frameFit` is a getter, 1 + 2.2 × that height for the framed board (at 1.25 a piece coming in at the top was drawn under the rotation ring, and a click on it turned the view), and `tapMargin` grows with the height too (0.45 × height / 0.72). The next piece is no longer drawn (it still comes next, and a puzzle's title still counts it). Spin ⟲ ⟳, Tip ⤒ ⤓, Roll ◀ ▶, Drop ⤋ and See ◐ are chips in the games toolbar's fisheye ring at the foot of the screen while a piece falls (`toolTiles`, `onToolTap`); the row's tiles (`statTiles`, `statsStay`, `onStatTap`) and the play pad's three round buttons (`playActs`) are gone, since the row was not showing them. With no row the game has no dots; while it plays the upper-left button is the × that stops it (`running`, `stopGame`: the board back to waiting), as air hockey's. The smoke test's Tip and See clicks are on the ring's chips now, and its click to drop is on the piece's shadow (the piece fell a layer between being read and the click landing, cubes being twice as tall).
  **Fitted to the screen** (Nov 28: "Default board size for 3d tetris should be fitted to the screen.", then "continue center and fit boards"): `frameFit` is
  the least distance that puts the whole pit (floor, top rim and a layer over it, where a piece comes in) on the screen, clear of the rings and the × at the
  top (100 px) and the ring of buttons at the foot (72 px), and a new field hook, `frameLift` (rows an eighth of a board, read through `liftRows()` by
  `frameBoard`, `framedAsDefault` and `viewBoardCell` in place of `BOARD_LIFT_ROWS`), rides the board up or down until the pit is as far below the rings as
  above the buttons. Both are worked out together in `fitPit` (the pit's corners projected with a camera of the pose `frameBoard` will give, the lift and
  the factor each by halving) and kept until the window, the tilt, the heading or the pit changes. At 1280 × 800 on a 4 × 4 pit the pit spans 100 to 728
  px, edge to edge of that room; at 400 × 800 it fits the width and stands in the middle.
  **Extreme, a 10 × 10 pit** (Nov 28: "Add extreme difficulty level of 10 x 10"): the menu's Difficulty goes Easy, Normal, Hard, Extreme (a fourth step
  the shared `ARCADE.difficulty` gives a game that asks for it, its fourth argument; its flight goes to a board of level 6). Extreme puts every board at
  level 6, `LV[5]`: a 10 × 10 pit six layers deep with the pentacubes, falling at 0.6 s a layer; a puzzle there (`PZ[5]`) is two layers with eight pieces out
  of them and two spare. Measured: 40 of 40 puzzles dealt and cleared by their own pieces in 14 ms together; a board no one plays bakes its 40 s reel in
  0.4 s; framed, the pit fills the room between the rings and the buttons (`frameFit` 1.75 at 1280 × 800).
  **The time at the foot** (Nov 28: "The 3d game time on bottom", the meaning left to Claude): while a board is played, a line over the button ring says the
  game's time (m:ss, the game's own clock, paused with it) and, in Endless, the layers and the score, in a puzzle the layers of its total and the pieces used
  (`footStats`, a new field hook drawn by `footStatsTick` as `#footStats`, each name over its value; hidden while a ring's value is shown at the foot). The
  pit's fit leaves 130 px at the foot for the ring and the line (`fitPit`'s FOOT, was 72).
  **Pulled, twisted, and a tap for the board** (Nov 28: "Two fingers rotate should rotate the peice not tap.  Tap should toggle between rotating the board
  and rotating the peice.  The player must pull the peice up and down."): a piece you play no longer falls by itself (`step` lets only the bot's pieces fall);
  it stays where you put it and locks once it rests on the stack or the floor and you are not holding it, after the level's lock time. A tap switches what a
  finger moves (`HAND.piece`, the piece to start; the readout at the foot says Moving: Piece or Board). Moving the piece, a drag goes a layer up or down for
  each cube's height the finger goes (`lift`, never out of the pit's top) and a cell across for each cube's width left or right, along the board's side nearest
  the screen's across (`cubePx` measures a cube on the screen at the piece); two fingers twisted turn it about the upright (`twistTurns`, `onTwist`). Moving
  the board, a drag and a twist are the view's. Page Up and Page Down raise and lower it; Enter and the ring's ⤋ still drop it; a tap no longer spins or drops.
  The smoke test clicks to switch the hand and back, and drags the piece down.
- **Soma** (Oct 23: "any games that require 3d spatial rotation", then of the five offered "Soma or burr puzzles"): `SOMA_APP`, id
  `soma`, after 3D Tetris. Piet Hein's seven pieces (`PIECES`, `NAMES`: V, L, T, Z, the tripod P and the two screws A and B, 27
  cubes), turned about all three axes as 3D Tetris's are (its frame, `turnVec`, `opFor`; no gravity, no kicks), filling a figure
  of glass cells.
  - **Every board its own figure** (`makeFigure(idx, lv)`, seeded by the board's number; `figureOf` keeps 1,500): k of the seven
    laid one at a time in a box where each touches the ones before most and stands on something when it can, so it is solvable
    by construction. `LV`: 3 (flat ones only), 4, 5, 6 and 7 pieces in boxes 3 × 3 × 2 to 4 × 4 × 3, by ring plus the
    Difficulty (Lights Out's rule). The corner's first board is the 3 × 3 × 3 cube.
  - **The solver** (`solve(F, fixed, budget)`): an exact cover, the lowest empty cell first, each piece's placements indexed by
    the cells they cover; 5 million steps at most. The cube in about 30 ms, the others 0.2–2 ms; 100 figures, all filled.
  - **Playing**: the piece in hand hovers over the figure; where it fits in its column shows as glass in its colour (lowest
    first, `fitsAt`; Up and Down, [ ] or PageDown / PageUp step through the others); fitting nowhere it is red. Enter or a tap
    places it, the next piece in the tray coming to hand; a tap on a placed piece takes it back (`placedAt`, the ray from the eye
    through its cubes); 1–7 or the row's tiles take any piece. Keys: arrows / WASD slide, Q / E spin, R / F tip, Z / X roll, H
    hints. The row: the pieces, Spin, Tip, Roll, Down, Up, Place (`statsStay` while playing).
  - **Hint** (`hint`): the solver from the pieces placed as they are; its next piece goes into your hand where it belongs. With
    no way on from them, every piece goes back to the tray. Filled: stars by the hints (none 3, one 2, more 1), the best (most
    stars, then quickest) kept (localStorage `soma.best`); a tap goes on to the next board.
  - **A board no one plays** (`shownOf`, from the clock alone) builds its figure: the solution's pieces coming down into place one
    after another, held whole, and round again. `frameFit` 1.5, `tapMargin` 0.4, as 3D Tetris's. **The tilt is free** (Oct 29: "soma clamping of the tilt is to aggressive. I want to see all sides of the cube from the ground level and from above."): it opened at a floor of 60° (`pitchMin`) with the field's bottom stop at 75°, so the figure could not be seen from the side or from straight above. Now `pitchFloor` 3 (the field's altitude coupling raises it a little as the eye climbs, about 5° at the opening zoom) and `pitchMax` 89, a new app field: the field's `PITCH_MAX` is a `let`, set from the app by `setFieldApp` (75 for every other game). `fitView` opens it at 60°, where `frameFit` was worked out.
  - **The course** (Oct 23: "whats next for soma", then "1,2", the first the famous figures on the boards nearest the corner):
    the first sixteen boards (`boardIdx` 0–15, the 4 × 4 corner block) hold named figures of all seven pieces (`COURSE`, written
    as layers from the ground up, `courseFigure`): the cube, the pyramid, the steps, the bathtub, the sofa, the bed, the throne,
    the tower, the wall, the ziggurat, the castle, the well, the bench, the block, the arch and the stairs. Each was put to the
    solver first (a tunnel on pillars one cube wide and a dais could not be filled and were left out). The title names it.
  - **Count the ways** (the second: "the solver can count every way a figure can be filled (the cube has 240)"): `countGen`,
    the solver going on past the first filling, by hand so it can stop between slices (`countSoon`: 12 ms in 42, for the framed
    board, `WAYS` by figure; `COUNT_CAP` 3e8 steps, past which it says "more than n"). A filling is written as the piece type in
    every cell and brought to one form under the figure's own symmetries (`symsOf`: the 48 signed permutations of the axes that
    map it onto itself, a mirroring swapping the two screws, so it counts only with both or neither; `canon`). The cube: 11,520
    fillings, 240 ways, about a second. The course: from 9 ways (the bed) to 1,998 (the tower). The ways you have found are kept
    by board (localStorage `soma.found`); filled, the board says whether it was a new way and how many of how many, the title
    keeps the count, and the menu's Find another way empties the figure again.
  - **Your own figure** (Oct 23: "whats next for soma", then "1,2", the first "make your own figure"): the row becomes a figure
    editor (`ED`, `ed…`, as trick shots': the row is also the played figure's, so ✎ in the row or the menu's Make a figure for this
    board… opens it, on the framed board's figure). A tap puts a cube in the layer being made or takes it out, the cell found
    where the eye's line through the tap crosses that layer's middle (`cellAtTap`); the layer is framed in gold, the others glass.
    The row: the seven pieces (in or out), Layer ▼ ▲, Width, Depth, Height (stepping round, 2–6, 2–6, 1–5), Fill layer, Clear
    layer, Clear, Check (or "n of m" cubes), Play; quick buttons Check, Cancel, Done. Check and Done want as many cubes as the
    pieces and a filling the solver finds (`solve(…, info)`: `info.capped` when its 5 million steps ran out); Check counts the ways.
    Kept cropped to its cubes on the board (`MINE`, localStorage `soma.mine`, the latest 300, through `cleanFig`; `mineFigure`,
    which `figureOf` asks first), its key `m` + a hash (`figKey`: every figure has a `key`, the course and generated ones
    `idx@lv` as before), so a changed one starts its best and ways afresh. Escape or Cancel leaves the board as it was. The menu:
    Share this board's figure (`shareFig`, `SHARE`; any figure, yours or the board's own), Forget this board's figure; a shared
    one (`takeFig`) is checked by the solver.
  - **Your ways, and one you have not found** (the second): the menu's Your ways… (`GAL`) shows the ways you have found one at a
    time on the framed board, each piece pulled `EXPLODE` (0.28 cell) away from the figure's middle, since a kept way is its form
    under the symmetries (`canon`), the piece type in each of the figure's own cells; the row has Back, which of how many, Next,
    Not found yet, Close, and a tap or the arrow keys step. Show me a way I have not found (`showUnfound`) runs the counter until
    a filling's form is not among yours (`countGen(F, stopAt)`, a little at a time), then builds it piece by piece once (`DEMO`,
    `builtAt`, which `shownOf` now uses too); a tap, Enter or Escape gives the board back with every piece in the tray. A way
    shown is not kept: it counts when you build it.
  - **Piece sets** (Oct 23: "whats next for soma", then "1,3", the first "other piece sets"; offered as the Bedlam cube, the
    Diabolical cube or pentacube boxes, but those two puzzles' exact pieces could not be looked up from the sandbox, so the sets
    are ones exactly defined): the menu's Pieces steps through Soma (7), Tetracubes (8: I, O, T, L, S and Soma's tripod and
    screws), Pentominoes (the 12 as flat pieces) and Pentacubes (all 29: the 12 flat, then the 17 that are not, grown a cube at
    a time and kept one of each under turning, `polycubes`, named a–q), localStorage `soma.set`. `useSet` puts one in play:
    `PIECES`, `NAMES`, `COLS` (`palette` past Soma), `LV`, `COURSE`, `ORI` (`oriOf`), `FLAT` (what level 1 draws from) and
    `MIRROR` (each piece's mirror image: `symsOf` allows a mirroring only when every piece's mirror is in the figure, `canon`
    swaps them; a way is written a character a cell, '0' + type + 1). Every key of the other sets starts with the set's name
    (`pk`): their figures, bests, ways and editor figures (`soma.mine.<set>`) are their own, Soma's as before. Courses: the
    tetracubes' slab, bar, pyramid and staircase; the pentominoes' 3 × 4 × 5, 2 × 5 × 6 and 2 × 3 × 10 boxes and the 6 × 10, 5 × 12,
    4 × 15 and 3 × 20 rectangles; the pentacubes' six boxes, each with pieces the solver found fill it (`PENTACUBE_COURSE`; the 29
    together make no box). A figure wider than six is drawn with smaller cubes (`sqOf`: 0.84 of the board over its width, so the
    3 × 20 is 0.042 a cube). The solver and the counter fill cells across the box's shortest side first (`orderOf`): along its
    longest, the 3 × 4 × 5, 5 × 12 and 3 × 20 ran out of steps; now 11, 21 and 74 ms.
  - **Better hands** (the same request's third): a drag takes the piece to the nearest place within `SNAP` (2) cells of the
    finger where it fits at some height (`snapNear`), else follows the finger; two fingers twisted spin it a quarter turn for
    every `TWIST_STEP` (45°) past the field's dead stretch, clockwise with the fingers, and the view stays put (a field hook: an
    app's `twistTurns()` takes the twist, `onTwist(±1)`, + clockwise; `pinchSpin`); and every empty cell any place of the piece,
    turned as it is, would cover glows in its colour (`fitGlow`, `smFit`; the menu's Show where it fits, localStorage `soma.fits`).
  - **A twist on the piece, or the view** (Oct 24: "two finger rotate does not work for some applications, such as soma."):
    every twist went to the piece while one was in hand, so the view never turned in Soma. Now the field asks `twistTurns(pts)`
    once a gesture, with where the two fingers came down (`pinchAt0`, the answer kept in `pinchApp`), and Soma takes it only when
    one of them is on the piece in hand or its shadow (`handAt`: the eye's line through the touch against each cube's box, grown
    by `HAND_SLACK`, 0.6 of a cube); a twist begun anywhere else turns the view as in every other game. An app's `twistTurns()`
    called with no points answers as before. Measured across the apps, the view turned in every one but Soma and pinball, whose
    table takes each finger as a flipper (two fingers are both flippers, as meant).
  - **Difficulty from the count** (Oct 23: "whats next for soma", then "2,1", the first "a figure with few ways is hard"):
    measured, the ways grow with the pieces (Soma about 2, 9, 30, 200 and 300+ at levels 1–5) and spread widely within a level, so
    a level keeps its pieces and its figure is the one with the fewest ways of `PICK_K` made (1 at level 1 to 5 at level 5;
    `oneFigure` makes one), each counted for at most `PICK_CAP` slices (200,000 steps; `quickWays`: a count cut short counts as
    more than any finished, and of those the fewer found the harder). Soma's level 4 went from about 765 ways made alone to 369.
    The figure keeps `waysN`, `waysExact` and its par (`parFor`: 6 s a piece × (1 + 3 / log2(2 + ways)); the course and your own
    figures get theirs once counted, `parOf`), shown in the title; stars are the fewer of the hints' and the time's (`timeStars`:
    within par 3, twice par 2). Making a level-5 figure takes about 100 ms (up to half a second), so a board only looked at from
    level 3 gets its figure a few at a time (`figSoon`, `SOONF`, `soonPump`: the one asked for latest first, 10 ms a turn,
    dropped if not asked for in 2 s) and shows its bare floor till then; the framed or played board is made at once.
  - **Can it be built?** (the second): from level 3 a generated figure is, by its board's draw (`IMPOSSIBLE`: 15%, 20%, 25% at
    levels 3–5), one with no filling: a buildable one with one cube moved to an empty cell beside it (`makeImpossible`,
    `IMP_TRIES` 10), kept only when the solver tried every way and found none within `IMP_BUDGET` steps (not when it ran out;
    `moved` keeps the cube's two places). Its `sol` is the buildable one's less the piece that held the cube, last, so a board no
    one plays builds it as far as any: from level 3 every generated board's show stops a piece short (`shownSol`), and the
    title keeps the count of ways back until the board is through (`canSay`). ✗ Can't build in the row, the menu's It can't be
    built or N says so (`declare`): right, the board is through (stars by hints and time, `g.said`); wrong, it costs a hint. A
    hint or Show me a way on one says there is no way, and counts as a hint.
  - The smoke test checks the orientations (12, 24, 12, 12, 8, 12, 12), the cube on the corner, 60 figures filled by the solver,
    the levels by ring, a board no one plays building, and real input: the real arrow and E, the real H and Enter placing, a real
    click taking a piece back, the figure finished with a best kept, and a real click going on; and the course: all sixteen filled,
    the cube's 240 ways of 11,520 fillings, a figure with no symmetry counted filling by filling, and a course board filled by the
    real H and Enter as a new way, then again as one found before; and the editor (the real ✎, real clicks taking a cube out
    and putting it back, the real ✓ keeping it in storage, its share link taken onto another board) and the ways (two in the
    gallery stepped by the real ▶ tile, a way not found built and given back by a real click); and the sets (7, 8, 12 and 29
    pieces, 8 tetracubes and 29 pentacubes grown again, the mirrors paired, every course and generated figure filled, the keys
    apart) and the hands (a real drag to a column the piece does not fit ending where it does, a real two-finger twist turning the
    piece and not the view, the glow on and off); and the difficulty (level 4's ways fewer as the fewest of four than made alone,
    the pars, stars for time, a figure that cannot be built proved so, shown a piece short, its count kept back) with real input
    (the real N on one that cannot be built taking it, a real click on ✗ on one that can costing a hint).
- **Sokoban: every board its own level** (Oct 12: "what ideas from mini-golf can we extend to the other games." … "ok,
  proceed", on "every board its own puzzle, harder further out" and "rated by a simulated player, rebuilt until it fits"):
  - The corner block keeps the worked-out levels (`MAP`, one a board, as golf keeps its course there; their par is the pushes
    their known solution makes). Every other board deals its own (`boardLevel`, by `boardIdx`, golf's Szudzik pairing),
    at a level from 1 to 5: golf's ring level (`ringOf`, `ringLevel`) plus the Difficulty (Easy 0, Normal 1, Hard 2:
    `levelAt`). The Difficulty no longer picks the board's size; the level does (`LV_DIALS`: 6×6 with 2 or 3 crates, 8×8
    with 3, 10×10 with 3; walls, a band of pushes, a cap).
  - **Dealt backwards** (`dealBack`): the crates on their spots, then every position pulling can reach, breadth first (he
    may stand anywhere). A position first reached at depth d needs exactly d pushes, so the board takes one at a depth in
    its band, with the fewest crates home; that depth is its par, and the pulls back to it, reversed, are its solution
    (the board's demo, `framesOf`). Random pulls (the dealer before) made every level about 13–16 pushes. A new map is
    tried up to eight times (`makeLevel`); one that falls short keeps its level, its par a little under.
  - `solve` (the fewest pushes, forwards) checks it: the smoke test finds the same par.
  - Measured on 20 boards a level: pars 6.5, 11.5, 20, 23 and 29 pushes; 1 ms, 5 ms, 50 ms, 65 ms and 290 ms to deal. So
    boards only looked at are dealt one at a time, 50 ms apart, and show their bare floor until then (whole or not at all);
    a board played is dealt at once. `BOARDS` keeps 1,500.
  - A dealt board shows its level as a frame in golf's flag colours (`frameV`/`frameH`). Solved, it says your pushes
    against par as stars (`starsFor`: at par 3, within half again 2, else 1), and a tap goes on to the next board (golf's
    `nextBoard`).
  - **The row is a level editor** (Oct 13: "yes", on the Sokoban level editor): `ED`, `ed…`, `MINE` inside `SOKOBAN_APP`,
    with the hooks chess and tower defense have; taps reach `edTap` from `onCellTap` (a drag or a hold does nothing while
    editing, and the arrow keys don't walk him).
    - Opening the row (the dots, or the menu's Make a level for this board…) takes the framed board's level as it starts (its
      own, else the one it deals) into the editor (`framedCell`, not `LIVE`). Tiles: Wall, Crate, Spot, Keeper, Floor, then
      Clear, Size (6, 8, 10), Check, Play; quick buttons Floor, Check, Cancel, Done. The same tool again takes a wall, crate
      or spot off; the keeper is moved, never erased.
    - Check and Done run `solve` (cap `MINE_CAP`, 150,000 positions; `solve(L, cap, info)` sets `info.capped` when it gives up
      rather than finds no way). Done needs a crate or more, as many spots, and no proof it is hopeless: the fewest pushes are
      its par and its pushes what the board plays when no one is on it; one too big to finish is kept without a par.
    - Kept on the board (`MINE`, localStorage `sokoban.levels`, the latest 300, read back through `cleanMine`, made playable
      by `mineLevel`, which `boardLevel` asks first) and played at once. Escape or Cancel leaves the board as it was; the
      menu's Forget this board's level puts the dealt one back.
- **Puzzle makers: Unblock Me, Flow and Eight Queens** (Oct 13: "ok, proceed", on puzzle makers where the solver checks the
  puzzle): `PUZZLE_ED`, after `BOARD_ED`. `PUZZLE_ED.make(app, G)` gives an app the bottom row's hooks, the menu's Make a
  puzzle for this board…, Cancel, Share this board's puzzle and Forget this board's puzzle, Escape, the puzzles kept on their
  boards (localStorage `G.store`, read back through `G.clean`) and the share link (`SHARE`). The game gives `draftOf`,
  `tools`, `acts`, `tap`, `check` (its solver: `{why}` or `{data, note}`), `clean`, `fromData`, `play` and `forget`; it
  draws `P.draft(key)` while one is made and uses `P.mine(key)` for a board's own (its gameAt, Reset, Difficulty, and a tap
  on a solved board start that puzzle again). Drags pan while making. Check and Play are the last two tiles; quick buttons
  Check, Cancel, Done.
  - **Unblock Me** (`unblock.mine`): the red block (across, two long, in the gap's row), blocks across and down of 2 and 3,
    Erase, Clear, Size 6/8/10. `solveUB`: breadth first, a move one block sliding any distance (as the dealt ones count),
    300,000 positions; the fewest moves is the best to beat. A puzzle is the PUZZLES' own code (`h231…`, `encUB`/`decUB`).
  - **Flow** (`flow.mine`): a tile a colour (the game's nine) and Erase, Clear, Size 6/8/10; two dots a colour. `solveFlow`
    looks for pipes joining every pair that fill every square: one colour's pipe a square at a time, toward its goal first,
    a branch given up where an empty square has fewer than two ways through it, a pair's ends share no empty room, or a room
    touches no pair that could fill it; `FLOW_CAP` (400,000) steps, past which the puzzle is kept but said to be unchecked.
    The dealt puzzles solve in 0–21 ms at 6×6 and 8×8, up to 1.3 s at 10×10.
  - **Eight Queens** (`queens.mine`): this game is the classic eight queens, no regions, so a puzzle is clue queens (`GIVEN`,
    drawn white, a tap on one says it stays) and the rest to find. No clue may attack another; `waysOf` counts the ways to
    place the rest, and Done wants exactly one (else it says how many and asks for another clue).

**Block builder** (Nov 26: "How about a simple block building game", then "Build to a model", of four kinds offered: build to a model, free
building, a stacking tower, a bridge). `BLOCKS_APP`, id `blocks`, after Lights Out; the rules in the comment over it.
- The board is a plot of squares on its left (`P0`..`P1` across, a little lower down) and the model on a stand to its right, smaller. A tap on a
  square sets a block of the chosen colour on that square's stack; with the remove tool (⌫) it takes the top block off. The colours (the level's
  two to four) and ⌫ are the play pad (`playActs`), the chosen one ringed. Blocks only stack, so a model is a stack of colours a square.
- Every board its own model (`modelOf`): grown a block at a time from the plot's middle, on a stack begun or beside one, to a count from the
  level's band (`LV`: 4×4 two colours two high 5–8 blocks, up to 7×7 four colours five high 22–30); always one piece. Done when every stack is the
  model's, colour for colour; par the model's blocks; stars by moves (set or taken off): at par 3, within half again 2, else 1; the fewest kept
  (`blocks.best`). A board no one plays builds its model layer by layer, holds it and starts again. A plain board under it (`cellGrid`, one
  colour), so only the plot's own squares read as squares.
- Part 7: every level's models in their bands, one piece, no stack too tall; a model built by its own order done at par for 3 stars; the remove
  tool; a wrong colour not done; real clicks on the pad's second colour, on a plot square (a block of it set), on ⌫ and the square again (taken
  off); a board no one plays building. Looked at in a screenshot.
- Not done: a tap is read on the ground, so with the board tilted a tap on the top of a tall stack can land on the square behind it; free building
  apart from the model; undo.

**Block builder: the colours in the bottom row** (Nov 26: "Put the block color options on the bottom object  browser"). The colours and Remove are
the row's tiles now (`statTiles`, `onStatTap`: Red, Blue, … and ⌫ Remove, the chosen one lit), not the play pad's; the pad has none for this game.
The row opens by its dots as ever (the field's rule that games play with the row shut gives way here, as asked). Part 7's check reads the row's
tiles, the chosen one lit and none on the pad, chooses Blue and Remove from the row, and sets and takes off a block with real clicks; passing.
Looked at with the row open.

**Block builder: undo** (Nov 26: "Add undo to block builder."). Every block set or taken off is kept (`hist`); Undo (`undo`) takes the last back,
a block set taken off again and one taken off set again, and its move with it. The row's ↶ Undo tile (after Remove), Z or Ctrl+Z; nothing to undo
on a board built. Part 7's check: the row's Undo putting back the block taken off, a real Z taking the block set off, the moves back to 0; and no
"Start this board again" in the menu (taken out of every game the same day). Passing.

**Block builder: the tool bar** (Nov 26, the same day: "Block builder should use this second browser."). The colours, Remove and Undo are the new
tool bar's small icons (`toolTiles`, `onToolTap`; docs/field.md), always at the foot of the screen; the row of boards has nothing from this game
now (so no dots for it, as Lights Out). Undo is faded while there is nothing to undo.

**Block builder: in the games toolbar's ring** (Nov 26: "It should still use the fisheye wrap around."). The colours, ⌫ and ↶ are
chips in `#gameBar`, the fisheye ring Air raid's weapons stand in (docs/field.md): one row while they fit, the ring turning by a drag on a
narrow screen.

### Sudoku: no play pad, Undo in the menu, the notes by themselves (Dec 15)

"Remove the lower right buttons from sudoko. Add undo to the sudoku menu. The small numbers should be added automatically to the selected
cell." The play pad (Notes, Erase, Undo, Hint) is gone. The menu has Undo beside Hint (Z and H still do the same; a digit tapped again, or
Backspace, takes a digit out). Selecting an empty square with no notes gives it its candidates as notes (`autoNotes`, `candsOf`): the digits
not yet in its row, column or box as the board stands, a wrong digit among them too. As before, a digit put in a peer takes its note out,
and a digit taken out of the square gives the notes back. Filling the notes is not a move. The pencil (N) went with its button. Part 5's
real-input Sudoku check: no play pad, a real click on an empty square gives it its candidates, the menu's Undo takes the last digit back
and the notes return, H hints.
- Then (Dec 15: "Makes the notes update when digit is entered"): after every move, every empty square that shows notes has them worked out
  again from the digits as they stand (`autoNotes`). A digit put in takes its note out of its peers, as before. A digit taken out, a wrong
  one included, now puts the note back, which before only an undo did. Probed: a peer's notes 83 → 82 with the digit in, back to 83 with it out.
- Then (Dec 15: "Highlight the selected cells"): the selected square was a pale gold (0xf3cf6b), hardly apart from the squares holding
  its digit (0xf6dd9a), and what it sees a faint tint (30% blue). Now the selected square is amber (0xf0a030) and its row, column and
  box 50% blue (`colorsOf`).

### Rubber band: flowers in, thistles out, on as few pegs as you can (Dec 25)

"Build Rubber band", put forward as a band round the outermost of a board's pegs, pulled onto another peg or let go off one, till every flower is inside it and every thistle outside. `BAND_APP`, id `rubberband`, after Burning
glass. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Is it a puzzle?** was tried before it was built. On boards strewn at random a made-up hand that does whatever one thing helps most made the par on 70 to 78 in 100. So past level 1 `board` takes only a layout on which such hands
  (`hand`, two to five of them by level) miss it. Forty boards a level, sixteen looser hands a board that the choosing never saw: par on 37, 14, 9, 6 and 6 rounds in 100 at levels 1 to 5, within two pegs of it on 89, 63, 50, 42
  and 34, every flower in and thistle out on however many pegs on 100, 89, 69, 65 and 60. How a person does has not been measured.
- **The snap** (promised to be tried first): a band let go goes straight between its neighbours unless pegs stand in the corner it leaves, and then round those (`lift`), as a real one would. It does not touch the par: a tight band can
  be held on any ring that does not cross itself, so the fewest pegs are the same whatever a move does. It changes only how one ring is come to from another, so a board is taken only if `way` finds its answer from the first ring by
  the game's own moves: three to six of them for the middle boards, nine at most on the 1,549 looked at.
- **A stretch rests on any peg within `PEG` (0.032) of its line**, and that peg counts. The posts are 0.0145 across the half and the band 0.0076, so under that the drawn band ran into a post it was not on.
- **Refused**: a place that would have the band cross itself or be on a peg twice. It is grey while held there, and goes back when let go. A real band could be looped over itself; then inside and outside would mean nothing.
- **Par is proved** (`fewest`): every ring of three, of four, and so on, with the ways that cannot come home in time cut short. Middle boards take 4, 31, 128, 109 and 343 ms by level, the slowest of 1,549 took 2.4 s, and every one was made at the first asking. Par is 3 to 5 at
  level 1, 4 to 6, 5 to 7, 5 to 8, and 6 to 9 at level 5.
- **Bring the band back to the peg it was taken off** (within `KEEP`) and nothing is done; let go anywhere else in the open it is off that peg. The first try took any release for letting go.
- **Shared**: the pictures boards wear on the screen are `BOARD_KIT.slots` now (`docs/field.md`, the last note), with Bell pond, Rill and Burning glass on it too.
- **Cost.** 196 boards no one plays, asked for 60 times a second, took 152 ms a second (Burning glass 171, Rill 203); the one you play 0.1 ms of script a frame while the band is held, its painting apart, and nothing while it is not. A board
  under `ASK_PX` (40 px) is not made and is bare earth.
- **Checked** (part 7, "rubberband"): what the check's own comment lists; with the band let go slipping past pegs, the par looked for from five pegs up, a flower under the band counted, a band through a peg, the way back to a peg
  taken for letting go, no small picture where the large run out, or a finished round lost to a double click, it fails. By probes with a mouse, and with real touches at a phone's size upright and on its side in full page: whole
  rounds to three stars. Not played on a phone; its sounds (a peg, the snap, a flower) not listened to.

### Suds: all the gold into one bubble, no soot let in, in as few pops as you can (Dec 25)

"suggest another new game we could create", and to the one put forward, "Build Suds": a dish of bubbles, a few with gold in them and some with soot; pop a wall and its two bubbles become one, and the whole foam slides and settles, so
bubbles that did not touch now touch and others part. `SUDS_APP`, id `suds`, after Rubber band. The game's own comment, over the app, says how it goes; this is what was measured and what to mind. All of it that is not foam (the hold and its
preview, ↶, the boards that play themselves, the pictures) has been `PEEK_KIT`'s since Crackle, later the same day: `docs/field.md`.
- **The foam is a real one** (`CORE`, a map of half-walls): walls that all pull alike, three to a corner, each an arc bent by the pressures on its two sides. Measured on the lines as drawn, left to settle: corners within 1.7° of 120°, films within
  2.1° of square to the rim, each bubble's air within 3% of its own. A pop takes 1 ms to settle, 240 steps for the most part. Some 124,000 pops of any wall at all, down to the last film in the dish, never
  broke the map. Before that one in some 20,000 did: where a wall turned about right at the place the rim is measured from, its corner's place came out a hair under nothing and the corner was let off the rim. Four such foams are in the check, for
  random ones would hardly ever show it. The last film of all cannot be popped, nor now and then one of the last four.
- **The air of the smaller bubble gets out.** It is the one rule that is ours. With all the air kept, as in a closed dish, a pop changed who touched whom hardly more than one time in four, and a hand that planned by the walls it saw made the fewest
  pops on 35 in 100; with the smaller's air gone the rest swells into its room, about one pair newly meets a pop, and that hand makes 13. Letting small bubbles shrink and large ones grow, as an old foam does, went the other way: 75 to 83.
- **No corner has any speed of its own.** Foam with some settled no sooner and was shaken to pieces (the air's push comes a step late). What looks lively is only the clock: `run` takes the steps slowly at first, since most of the way is gone in the
  first of them, and the corners drawn run a little after the real ones, so a wall that turns about is seen to turn.
- **Is it a puzzle?** `hand` begins the shortest way there is by the walls as they stand, looks at what came of it and plans again. Fresh ones, which the choosing never saw, make par on 54, 20, 12, 4 and 7 rounds in 100 at levels 1 to 5, and are cut
  off by soot on none, 3, 26, 39 and 52. Does the preview give it away? A hand that looks at the preview of every wall before each pop, and takes what then looks shortest, makes par on 43, 30 and 6 at levels 3 to 5. How a person does has not been
  measured.
- **Par is found, not proved** (`best`: one number of pops after another, the ten most hopeful kept at each depth). A search six times wider that tries every pop found fewer on none of 114 boards at level 3, 1 of 51 at level 4 and 4 of 25 at level 5. So
  par can be beaten now and then far out; it is three stars all the same, and the best shown is the player's own. Par is 3 or 4 at level 1, 3 to 5, 4 to 6, 5 to 7, and 5 to 8 at level 5. Middle boards take 20, 62, 104, 273 and 397 ms by level, the
  slowest of some 500 took 2 s.
- **The preview is the pop**: the same foam always settles the same way, on a worker, for the preview (`onto`) or played out in frames of any length (`run`); the check holds them to it. So a press begun while the foam still slides first finishes
  the sliding (`rest`).
- **A hold is the game's here** (`keepsPress` while a wall is held), since looking is done by holding; a press in the middle of a bubble or off the dish is the field's as everywhere, its long press too. The nearest wall within `GRAB` is taken: on a level 5
  board at a phone's size all 66 walls are taken by a press on their middle, and 99 in 100 by one 7 px off it, the shortest being 11 px. A second finger, or a press the system takes away, pops nothing. The field says a press is over
  (`turn.active`) before it tells the game, so letting go is told from being cut short only in `onPanEnd`; the first try took every release for a cancel and popped nothing.
- **A double click on a wall** has popped by the time the field knows it is a double: `onDoubleTap` takes back what the last two presses popped (`PRESS`).
- **Soot with gold spoils the round** and is not the end of anything: ↶ in the tool bar (or Z) takes it back, uncounted, ↻ begins again, and so does a tap on a spoilt or finished board. The preview of such a pop is red.
- **The far field holds still** (Dec 26, asked for Marbling, then whether for these three too: "yes, hold still in those three too"). It is the kit's now (`PEEK_KIT`), one rule for Suds, Crackle, Crease and Marbling, and none has a word of its own for it: by how wide a board truly is
  on the screen, under 75 px (`FAR_PX`) it is not made, and wears one of a dozen still pictures they share; under 140 (`REST_PX`) it is its own board as its answer leaves it, and does not move; nearer it plays its answer over and over, as before, going on from there (Marbling's note has the rest).
  The dozen are the game's own boards 0 to 11 at level 3, finished, made by the workers as any other (`STILLS`). There had been one, made on the page as the game opened, and with the view drawn right back there were not pictures enough to go round: 110 to 137 of 323 boards wore that one.
- **The foam as its answer leaves it is kept with the board** (`last`, `ended`). Played through instead, it takes 4 to 8 ms a board to settle, more than the boards' share of time could give, and a far field stood empty for seconds. The search that makes a board ends on that very foam:
  24 of 24 the same to the last figure. Zoomed out till 130 boards were in view, half of them or so were there in half a second and all in 3 to 6 s (Crackle and Crease too). At rest, a board's squares had changed by 13 to 14 of 255 on the mean from one picture to the next; now by nothing.
- **Cost.** (Till Dec 26, when the far field came to rest: see above.) 196 boards no one plays, asked for 60 times a second, took 210 ms a second (Rill 203, Burning glass 171); the first try took 370, till a small board was worked out only as often as it is painted and given no preview of its own. The one you
  play: 1.2 ms a frame while a hand slides over the walls, 0.7 while it settles, its painting apart, nothing while it is still. A field of 196 boards far out took half a minute to make on three workers; till then they are a dish of suds
  like any other.
- **Checked** (part 7, "suds"; its far field by `farStill`, tests/harness.mjs, as Crackle's, Crease's and Marbling's are): what the check's own comment lists; with walls pulling the wrong way, no wall ever turning about, the seam's fault put back, all the air kept, frames that settle it otherwise, soot let in, a par that is only some way there, a hold given to the
  field, a slide off that pops all the same, a double click counted as two pops, or an undo that leaves the specks behind, it fails. By probes with a mouse and with real touches at a phone's size in full page: whole rounds to
  three stars at levels 2 and 5. Not played on a phone; its sounds (a pop, higher for a small bubble, the gold meeting, the soot getting in) not listened to.

### Crackle: crack the plate till no piece holds both colours, in as few cracks as you can (Dec 25)

"suggest another new game we could create like suds", and to the one put forward, "Build Crackle": a glazed plate with gold and blue spots; press by an edge, and a crack runs from there to the next edge and makes two pieces of one. `CRACKLE_APP`, id
`crackle`, after Suds and on the same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **How a crack runs** (`CORE.run`): square off its edge, then turned across the pull, which an edge near by has let go; so it meets the next edge near square (5° off in the middle of some 700, more where a spot stands close by) and bends less the farther
  from any. It is a rule after the way glaze cracks, not a reckoning of stresses, and the game's comment says so. In the first trial a crack started anywhere in a piece and ran both ways; near the middle, where no edge pulls more than another, it
  went in steps.
- **It goes round the spots.** Without that, two starts in three ran into one and gave no crack at all; with it, one in a thousand.
- **A piece has only so many cracks** (`CORE.cuts`): one for each way of parting its spots that has a stretch of edge as wide as `ROOM` (25 px on a board 360 px across), from the middle of the widest such stretch, six to ten or so for a whole plate. A
  press takes the one its place stands for. At first every last place on the edge gave a crack of its own, and a finer search beat the par on 28 of 57 plates at level 2 and 11 of 13 at level 4, by cracks from slivers of edge no finger would look
  for. Now what can be searched is what can be played.
- **So the par is the fewest there is** (`need`): every crack, and every one after it. The pieces do not touch each other's insides, so what two of them need adds up, and that makes it quick. A plain search breadth first, with no such adding, agreed on
  all 226 plates tried (and on 83 more after the last change), and the check has ten.
- **Is it a puzzle?** `hand` looks at every crack there is and takes the one that parts the most. On plates as they come it makes par on 78, 49, 39 and 27 in 100 with 6, 8, 10 and 12 spots. From level 2 up only plates it misses are kept, and fresh
  hands make par on 5, 1, 2 and 2 in 100 there (78 at level 1, where they are not picked). One that thinks two cracks ahead makes it on 97, 69, 52, 50 and 29 at levels 1 to 5: looking ahead is what it asks for. A quarter of the first cracks keep
  par in reach. How a person does has not been measured.
- **No dead ends.** A piece with no crack as wide as `ROOM` gives its widest. Till then one play in 40 at level 3 ran into a small piece with both colours that could not be cracked; since, none in a thousand. Should one turn up the round is spoilt and
  says so (`over`).
- **No tangles.** A crack is kept as a line with fewer points than it ran by, and one in some 30,000 cut across a corner it had gone round, so that its piece crossed itself. `clear` refuses those; since, none in 1.7 million cracks. Four plates where it
  happened are in the check.
- **Under a finger** (`find`): of the pieces with both colours, the one it is in, or by; the one it was in before for a little way past its edge, so that sliding along a crack does not waver between its two sides. At a phone's size on level 5 plates
  a press at a nick takes its crack always, one 7 px off it 97 times in 100, one 12 px off 94. A piece of one colour is cracked no more. The nicks are on the plate you play alone.
- **Gold is round and blue is cut to a point**, small boards' painted spots too, so the colours are not all there is to tell them by.
- **The far field holds still** (Dec 26: see Suds). Far off lie a dozen cracked plates, every piece of one colour. At rest, a board's squares had changed by 17 of 255 on the mean from one picture to the next; now by nothing.
- **Cost.** (Till Dec 26, when the far field came to rest: see above.) 196 plates no one plays at 60 px, asked for 60 times a second: 63 ms a second (Suds 210). The one you play: 0.3 ms a frame while a hand slides, as much while a crack runs, 6 to 10 ms once for the cracks of a whole plate, nothing while it
  is still. Middle plates take 14, 93, 108, 198 and 424 ms to make by level, the slowest of some 400 took 1.9 s; 196 boards at levels 3 and 4 took 35 s on three workers with all else going on, till when they wear a plate like any other.
- **Checked** (part 7, "crackle"): what the check's own comment lists; with cracks that start askew, turn to no edge, run at the spots or straight on through where they stand, a tangle let by, a par that is not the fewest, a press that means the crack
  next to its own, slivers let in, a crack that is not the one shown, ↶ that leaves the cracks drawn, a hold in the middle of a piece, a hold given to the field, a slide off that cracks all the same, a double click counted as two, or a board that
  never begins its round again, it fails. By probes: whole rounds with a mouse at level 2 and with touches at a phone's size in full page at level 5, three stars both. Not played on a phone; its sounds (a ticking along the crack, a ring as it comes
  through, a note for each piece now of one colour) not listened to.

### Crease: fold the paper till every gold spot lies in one stack, in as few folds as you can (Dec 25)

"suggest another new game we could create", and to the one put forward, "Build Crease": a sheet of thin paper with gold spots; drag one spot onto another and the sheet folds on the one line that brings them together, all that lies on that side of it going
over too. `CREASE_APP`, id `crease`, after Crackle and on the same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **To choose two spots is all there is to do.** Two spots have one line between them, so the fold is exact and no finger need be. On the way from one to the other the paper goes with the hand, faintly (`to`): a move only `begun`, which the kit shows
  and does not make. Which of the two goes to the other makes no difference to the puzzle, only a mirror's.
- **The par is the fewest there is** (`need`): every pair, and every pair after it. A plain search breadth first agrees on the twelve sheets in the check. Sheets are made backwards, from one stack unfolded so many times; of some 330,000 made that way for
  the first trial, none could be folded up in fewer.
- **Is it a puzzle?** Eight spots go into one stack in seven folds any way at all, and in four or five if the lines are found on which several pairs lie alike. `hand` always takes the fold that stacks the most at once; past level 1 only sheets it misses
  are kept, and fresh hands make par on 93, 11, 29, 8 and 3 in 100 at levels 1 to 5. One that thinks two folds ahead makes it on all, all, 87, 74 and 55. There are 7, 10, 14, 23 and 24 first folds on average, and one in five of them keeps par in reach at
  level 1, one in ten to twenty past it. How a person does has not been measured.
- **No two stacks all but touch.** What looks like one stack and is not would be no fair sheet, so none is kept where any first two folds bring two within 2 to 4 px of each other at a phone's size, nor any fold on a way of the fewest within 20 (`gap`).
  Three folds and more off the way are not looked at: at level 5 about one time in a hundred two lie within 6 px there, and hardly ever below it. Such are drawn small enough to be seen for two, and a finger that slides past the one is on the other.
- **All of what would come is on the board.** With the sheet left where it was, one fold in eleven put a spot off the board in the preview. Now the picture draws back about the spot under the finger, which stays where it is (`fitted`): not at all for two folds in
  three, by more than a tenth for one in four, to 0.45 at the least; and a hand is on another spot only when the finger itself has moved (`took`), for the others move under it. One fold in a hundred still leaves a spot off, big ends brought over small ones.
- **A folded sheet is smaller, so it is brought nearer** (`viewOf`), up to 1.8 times. The field's own view is not touched.
- **How many are in a stack** is the number of short arcs about it.
- **The far field holds still** (Dec 26: see Suds). Far off lie a dozen folded sheets with their pins in. At rest, a board's squares had changed by 31 of 255 on the mean from one picture to the next; now by nothing.
- **Cost.** (Till Dec 26, when the far field came to rest: see above.) 196 boards no one plays at 60 px, asked for 60 times a second: 78 and 94 ms a second in two runs; all of them made in 3 to 4 s. Middle sheets take from 0.1 to 23 ms to make by level, the slowest of some thousands 0.18 s. A sheet folded one spot at a time is some sixty layers
  thick at the end, a hundred at the most, and took 23 to 34 ms a picture; with a shadow for the topmost twelve only (`SHADES`), and the edges below drawn in one stroke, 8 to 12.
- **Z was the field's too.** Its own Z draws the boards closer together, and undoing by the key did both: the board moved a little at every ↶. So it was in Suds, Crackle and the block builder; the other games catch the key first, and now these do. The checks
  here and in the block builder hold it.
- **Checked** (part 7, "crease"): what the check's own comment lists; with a mirror a hair off, layers put down in the wrong order or the wrong side up, paper lost, sheets kept that the hand makes, or where stacks all but touch, an answer that is none, a par one
  too many, no drawing back, or not about the finger, a spot taken from anywhere on the board or reached from anywhere, a fold that is not the one shown, ↶ that leaves the sheet folded, a hold or Z given to the field, or a board that never begins its round
  again, it fails (or, for two of them, never comes to an end). By probes: whole rounds with a mouse at levels 3 and 5 and with touches at a phone's size in full page at level 5, three stars each; two folds with no pause; a second finger. Not played on a phone;
  its sounds (paper going over and pressed flat, a bell for every two stacks that meet, the pin) not listened to.

### Marbling: drops of ink on water float every gold fleck into its ring, in as few drops as you can (Dec 26)

"suggest another new game we could create", and to the one put forward, "Build Marbling": a tray of water with a few flecks on it and a ring for each. A drop of ink spreads and all about it makes way, what is near a good deal and what is far a little, the
ink that was there too, so a board played out is a marbled paper. `MARBLING_APP`, id `marbling`, after Crease and on the same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **The water is exact.** What was at a distance d from a drop is after it at sqrt(d² + R²), on the same line out: a drop takes up its own area and nothing is squeezed or torn. Every outline drawn is a circle taken through all the moves after it, so no
  picture of the water is kept, only the moves, and ↶ is to leave the last one out. The comb is as exact: what lies on its line is pulled along it, what lies beside less, and only slid past itself.
- **The difficulty was the part to get right**: any place at all may be pressed, so a board must want a plan and not the one right pixel. A fleck is in when it lies wholly in its ring (`ROOM`). The last drop can be let fall 0.024 to 0.078 of a board's
  width from the best place and still end the board, some 12 to 27 px on a phone; and no board is kept on which any one move of its answer, 0.012 off to any side, no longer does it (`fair`).
- **Is it a puzzle?** A hand that always takes the drop that is best at once makes par on nearly every board at level 1 and three in four at level 2; from level 3 only boards it misses are kept (`hand`), and in up to four drops more it ends about half of
  them. Of all first drops, one in a hundred keeps par in reach at level 1, one in fourteen at 2, one in ten at 3, one in fifty at 4 and 5. How a person does has not been measured.
- **The par is found, not proved** (`way`): a board is made from its answer, and none is kept if thousands of tries, each brought nearer step by step, find one a move shorter. A search several times longer found none shorter on any board looked at at levels 1,
  3 and 4 (100, 21 and 35 of them), and one on 2 of 19 at level 5. Three stars are for the par or better, so such a board is only a little kind.
- **A fleck is not pushed off the water**: a drop that would is shown in red with a cross on the fleck, and letting go does nothing.
- **The comb** (levels 4 and 5, once a board) lies on the rim. A press on the rim takes it, it goes in where the finger leaves the rim and lies along the way to the finger, and letting go on the rim lays it down. The rim is a handle only while there is a
  comb; else a drag from it is the field's. It is drawn from the press's own place (`rim`), told from the place of a drop held on the water, or a held drop would put the comb in the tray's corner, as at first it did.
- **A drop goes on from where it had spread.** It grows under the finger; let go, it does not begin again.
- **The colours are told by shape too**: round, diamond, triangle, on the flecks and in their rings.
- **Cost.** (At first; what it is now is the next line but one.) 196 boards no one plays at 60 px, asked for 60 times a second: 128 ms a second (Crease's: 78 to 94). The board you play takes 5 to 8 ms a picture under a held finger, at 720 and 1024 px. To make a board takes 17 ms at level 1 and 0.3 to 0.7 s from
  level 3 (the slowest seen 1.4), nearly all of it spent looking for a shorter answer: far out, 196 new boards take some 30 s to come, on three workers, where Crease's take 3 to 4. Close up, on Easy, the 33 about you were all there within 4 s; on Normal and Hard that was not timed.
- **The far field holds still** (the same day: "the far field in marbling is flashing.  turnoff motion in the far field."). What flashed: every real board played itself however small it was, blots of ink coming and going in steps; and the number the field gives a
  board for its size is none, for it goes by how far off the board is set against the nearest, so with the view drawn right back boards 86 to 96 px wide were given 317 to 894 and passed for near. Now Marbling goes by how wide a board truly is on the screen
  (`FIELD_WORLD.itemWide`). Under 75 px it is a paper; under 140 it is its own board as the answer leaves it, which is what the papers look like, and holds still; from there up it plays itself, by a clock of its own that goes only while it is near, so it
  goes on from what it showed, and one that goes off ends what it is about and stops there. A board waiting to be made keeps its paper (near by it had gone from paper to bare ink to board), and only the one you play wears bare ink meanwhile. The small pictures are
  painted at 192 px, not 96, with smaller copies for far off (mipmaps), for they shimmered as the view went over them. Measured on pictures taken one after another, zoomed
  out at 1280 × 800 and 390 × 844: at rest nothing in the far field changes any more; under a slow pan a board's squares change by 1.4 to 1.7 of 255 on the mean from one picture to the next, and by 2.2 to 2.7 before the smaller copies. (Later that day the rule went into the kit, for all four of its games: see Suds.)
- **Faster, and much simpler far off** (the same day: "yes, speed up the boards if you can, but you can keep it much simpler in the far horizon"). A board less than 110 px across (75 now, truly measured: see above) is no puzzle now: it wears one of twenty marbled papers, painted once and shared
  (`stills`, `stillOf` in `PEEK_KIT`), of its own water's colour, and is neither made nor played. That goes for the smallest too, which had all worn one picture. A nearer board still being made wore its own ink with nothing on it (`blank`; now only
  the one you play), where it was an empty tray. And a board is made four to six times as fast: more than eight tenths of the time went on `bettered`, which made its lists anew at every step of thousands of starts, and now works on flat rows of numbers. They are the very same boards, 40 of
  each level compared whole, so bests are kept. Middle and mean by level, before: 0/26, 372/311, 517/548, 262/284 and 590/598 ms; now 0/5, 46/39, 81/99, 53/59 and 147/152. 196 new boards at 120 px are all there in 9.4 s, half of them in 4.4 (it was 30); the
  same at 60 px cost 3 ms a second. Zoomed out at 1280 × 800 till 323 boards were in view, 101 of them were real, and all made within a second or so of getting there.
- **Checked** (part 7, "marbling"): what the check's own comment lists, with a real mouse at the end. With water squeezed a little, or slanted under the comb, ink that does not make way for the next move, a ring that takes any colour, answers that must be exact, no
  look for a shorter answer, boards kept that the hand makes, or with no ring of another colour nearer, a fleck let over the edge, the comb used twice, a drop that begins again when let go, ↶ that keeps the comb, the comb in the corner, a tick at every pixel, a
  press off the water that holds, a comb taken where there is none, or a preview that is not what comes, it fails. (The hand's filter it did not see at first: the check's own hand is too coarse for a board with a comb, so it now tries it at level 3, and
  the game's own hand at all.) By probes: whole rounds with a mouse at level 3 and with touches at a phone's size at levels 1, 4 and 5, three stars each; a second finger, which lets go of the drop and pinches; a tap on a finished board, which begins it
  again. Not played on a phone; its sounds not listened to.

### Panes: turn runs of glass over till the drawing goes all the way round again, in as few turns as you can (Dec 26)

"horizon session just created a great demo for k slots.    could we create a game with this is?", and to the one put forward, "Build Panes": the demo is wander's `all-round.html`, one drawing that goes all the way round and ends where it began, seen a third at a time. Here
it is painted on a ring of glass panes, and the panes have been mixed, some back to front. Drag along the ring and that run turns over where it lies, like a revolving door: first for last, and each pane from its other side. `PANES_APP`, id `panes`, after Marbling and on the
same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **The puzzle is an old hard one** (sorting by reversals, on a ring, with signs). The par is the fewest there is (`need`: every turn, and every one after it). It tries only runs from one broken seam to another: on every ring of 4 to 7 panes, seven sampled, a search of every run
  there is found none shorter, so no seam that meets need ever be parted, and a finger takes whole pieces.
- **Is it a puzzle?** `hand` always takes the turn that mends the most seams at once; past level 1 only rings it misses are kept, and fresh hands make par on 100, 45, 13, 6 and 2 in 100 at levels 1 to 5, and par and one more on nearly all. Of 5, 8, 15, 21 and 28 to 36 first
  turns some two or three keep par in reach. How a person does has not been measured.
- **The whole ring from behind is mended too.** Turning a run and turning all but that run come to the same ring, seen from its two sides; both count.
- **The drawings are the demo's own text** (`ROUND_DRAWINGS`), copied, not loaded: games.html is one file. If wander's change, these do not. A pane must show where it belongs: the viaduct has its hours and the street its seasons, but the planets' sky was one dark blue, and cut
  edges far apart in it were hard to tell from each other. It has a light of its own here that goes once through the colours (`GLOW`). No two edges that do not belong together are nearer than 17 of 255 on the mean now.
- **The ring is flat panes, each like a trapezium**, not a round disc: such a run, turned about the line through its middle, lies exactly in its own bed. The strip is bent into it so that shapes keep their angles (`ringRows`): what is far down the drawing is small, near the middle.
- **It swings over under the finger and stays there**, white round it, gold where an end would meet, and is laid down from where it hangs when let go; slid off, it swings back. At first letting go swung it over a second time. In the window the run fades from one side to the other:
  swung round there it left the window black for a moment.
- **The window comes after the finger**, by the short way round, and can be dragged to look about, which is no turn. When the ring you play is whole it goes once round by itself, some 7 s; no other board's does.
- **The far field holds still** by the kit's rule (see Suds): nothing changes at rest, and under a slow pan a board's squares change by 1.3 to 1.6 of 255 on the mean from one picture to the next.
- **Cost.** A board you play takes 1.6 to 2.5 ms a picture at 448 px and 6 to 8.5 at 1024. A drawing is painted once (45 to 78 ms), and its ring once for every number of panes: 5 to 16 ms for the small ones, and 40 to 60 for the largest, which is therefore made 7 ms at a time while the next
  smaller one is worn. To make a ring takes 2, 9 and 40 ms at levels 3 to 5 in the middle, 0.4 s at the most of 300.
- **Checked** (part 7, "panes"): what the check's own comment lists, with a real mouse at the end. With panes that keep their side when turned, a par one too many, rings kept that the hand makes, a pane that shows the
  wrong side in the ring or in the window, a run turned about a line beside its middle, the planets' sky dark again, a finger that goes round one way only or takes the whole ring, a run that jumps when it is let go, every ring going round when whole, the window going the long way, a large
  ring left blurred, a look round that turns, the middle of the ring taken for glass, or ↶ that swings the wrong run, it fails (three of these by coming to a stop). The par it did not see at first: too few of the boards it tried were of level 2 with four pieces, where alone it can be wrong
  with no hand to tell. By probes: whole rounds with a mouse at level 2 and with touches at a phone's size at level 3, three stars both. Not
  played on a phone; its sounds (glass swung round and laid down, a bell for every seam that meets) not listened to.

### Plait: take the ends of plaited ropes past one another till every rope hangs straight, in as few moves as you can (Dec 26)

"suggest another new game we could create", and to the one put forward, Plait, "yes": three to five coloured ropes hang plaited from a beam, a bead on the end of each. Drag a bead past its neighbours, in front of them or behind, and see the ropes pull tight. `PLAIT_APP`, id
`plait`, after Panes and on the same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Low is in front, high is behind.** This was the part to doubt. A finger along the beads or below them is in front, one some 17 px above them on a phone is behind, and it must come most of the way down again to be in front (so it does not flit between). The way the bead goes is
  drawn, over the ropes along the step below or under them in the dark gap above; the lane it is in lights up. Not tried by a person yet.
- **Which plaits are the same is told exactly** (`mark`, Dynnikov's coordinates: 2n whole numbers). 60,000 lists of crossings were told apart as Artin's action on a free group tells them, none wrong.
- **What is seen is what ropes can do** (`tight`): crossings that undo each other slip off, and a rope slides past where two others cross, one such thing a step. The crossings left at the end were the fewest there are in all but 7 of 18,000 pulls tried. A step is drawn by moving the crossings
  themselves to their new rows (`change`), not by going straight across from one picture to the next: that let ropes pass through each other half-way in one picture of sixteen. Now the plait is read back off its picture, and in 27,000 pictures of pulls it was the right one in every one.
- **The par is the fewest there is** (`can`): all that three moves can make of straight ropes is found once for each number of ropes (121, 1,233 and 7,233 plaits, 60 ms for all) and the search goes on from there.
- **Is it a puzzle?** Too little of one if boards are taken as they come: a hand that always takes away the most crossings makes par on 85 to 98 in 100. Only boards it misses are kept, and fresh hands make par on some 93, 70, 43, 25 and 15 in 100 at levels 1 to 5. Of 8, 14, 24, 25 and 30
  first moves two or three keep par in reach. How a person does has not been measured. Level 1 has few different boards, about a hundred.
- **Cost.** A board takes 8, 30 and 75 ms to make at levels 3 to 5 in the middle, 0.4 s at the most of some hundreds. To draw one takes 1 to 2 ms at 192 px, 4 to 7 at 448 and 9 to 12 at 1024. A player quite lost, thirty moves at random and forty crossings, still sees each pull within 50 ms.
- **A length of rope is painted twice where it lies over another**, so its colours are solid ones (`COLORS`: the rope, its edge, its bright side and its dark), and the second time it is cut out of a longer piece: see-through shine had shown twice, and the twist had broken off at the ends.
- **The colours are told by a sign too**, cut in hook and bead. A board's colours are its own (`inks`) and are kept on the board under way, not on the board as made: there they made it differ from the worker's.
- **Far off the ropes are tied** (Dec 26, "the board are not being tied into knots at the horizon"). On the first day every far board was straight: `PEEK_KIT` lets a board far off lie as its answer leaves it, which for ropes is with nothing left to see. A game that says `atFirst: true` has them lie as they
  are at first: the dozen still pictures under 75 px, a board of its own under 140, and one near by that has not begun to play itself. One that goes off with moves made is tied again, in one change. The other games of the kit are as they were.
- **The far field holds still** by the kit's rule (see Suds): nothing changes at rest. Under a slow pan a tied board's squares change by 1.6 of 255 on the mean from one picture to the next, as Marbling's do. (A run that gave 7.4 had read where the boards lay a moment before or after the picture was taken: each picture and its places must be
  of one moment, or every board seems to flicker.)
- **Checked** (part 7, "plait"): what the check's own comment lists, with a real mouse at the end. With a wrong sign in the marks, a bead that passes left on the wrong side, a par one too many, plaits kept that the hand undoes, a
  rope hanging free, a slide ropes cannot make, no slides at all, front and back taken from the first crossing only, a front rope not painted over the one behind, two ropes of one colour, a finger that flits between front and behind or never gets behind, a bead not at home when far off, a pull that begins again when let go or jumps from one move to another, ↶ that leaves the plait, a bead taken from anywhere, a rest that drops a preview, or a string that hums for ever, it fails (five of these by coming to a stop). By probes: whole rounds with a mouse at level 3 and with touches at a phone's size at level 4, three stars both. Not played on a phone; its sounds (rope drawn over rope, a string
  plucked for every crossing that comes free) not listened to.

### Mobile: hang the discs of a lopsided mobile elsewhere till every beam is level, in as few moves as you can (Dec 26)

"suggest another new game we could create", and to the one put forward, Mobile, "yes": discs hang on strings from a beam, and under it hang one or two smaller beams with discs of their own. Drag a disc to any free ring and see how the whole then comes to hang. `MOBILE_APP`, id `mobile`, after Plait and on the
same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **The rings are close together on a phone, and they move.** This was the part to doubt: with a board as wide as a phone the nearest two are some 24 px apart, and the preview swings them away from under the finger. So a disc goes to the nearest ring, the finger being on the ring, on where the disc would hang, or anywhere between; the ring it has is
  kept unless another is nearer by a good hair (`KEEP`) than this one is or was as the mobile hung when it was chosen; and a finger that has not moved (`STIR`) changes nothing. Of 3,600 drags with an unsteady finger 98 in 100 had the ring they went to at once, and all but one or two in 1,000 once they followed it to where it had swung; not one ring
  ever changed under a finger that was still. A first way, that held on to a ring for as long as the finger was within 0.05 of it, put three of the first seven moves played on the ring beside the one meant. Tried with touches sent to a page of a phone's size, not by a person yet.
- **The par is the fewest there is** (`goals`, `cost`): all level hangings are found beam by beam from the lowest, and to go from one hanging to another takes a move for each disc that is elsewhere and one more for each ring of discs that want one another's places. A plain search of moves agreed on 250 boards of ten kinds of mobile, and on 126 more of the five levels.
- **A beam with nothing on it tips right over** and is not level. When a bare beam counted as level, some half of the answers were to clear the small beams off, which is not balancing anything.
- **Is it a puzzle?** A hand that always makes the beams lean least, all told, solves par boards seldom and those it solves are not kept past level 1 (`hand`). Going at it as a careful person might, the lowest beams first, each in the fewest moves, and the top one last, makes par on 22, 30, 14 and 5 in 100 at levels 2 to 5, and one more
  than par on 44, 27, 37 and 24. Of the 16 to 36 first moves three or four keep par in reach. How a person does has not been measured.
- **Room.** Rings and strings were set by hanging discs anyhow on every kind of mobile the levels have, either way round (96,000 hangings): two of the heaviest side by side may lie over one another by 0.007 of the board, and nothing else touches. Strings are short on the outmost ring and long on the next, by turns, for that. A third storey of beams did not fit with rings a finger
  could hit, and was left out.
- **How far a beam leans is for the eye** (`leaning`): it goes up steeply from level, for a beam all but level could not be told from one that is. Which way it leans, and whether it is level, is reckoned in whole numbers.
- **What a disc weighs is told three ways**: by its holes, by its face, and by its colour. Nothing is written.
- **Cost.** A board takes about 1 ms to make at level 5 in the middle, 3 at the most of 300. To draw one takes 0.2 ms at 192 px, 1 to 1.5 at 448 and 3 at 1024.
- **The far field hangs askew and still** (`atFirst`, see Plait). Boards of 60 to 110 px did not change at all at rest, 510 pairs of pictures of them, and under a slow pan by 1.3 to 1.4 of 255 on the mean (Plait's by 1.6).
- **Checked** (part 7, "mobile"): what the check's own comment lists, with a real mouse at the end. It failed on each of 22 copies with one fault put in: the pull of a disc not growing with its distance, a lower beam's load not passed up, a bare beam taken for level, no extra move for discs that want one another's places, a par too low, boards kept that the hand solves, a beam level at first, discs as wide as they are heavy, a hole missing, gold
  for a beam that swings through level or is not there yet, all strings alike, beams too long, a ring that will not let go, one that changes under a still finger, a disc that never goes home, one taken from anywhere, a jump on letting go, a swing that never ends, ↶ that leaves the discs or does not swing back, and far boards hung level. Two of those had got through at first:
  a mobile level but for a bare beam hardly ever comes up by chance, and gold too soon is seen only in mid-swing, so the check now sets up both. The sounds (tin set down, a bell for each beam that comes level) not listened to.

### Catnap: stand the posts so that every cat sleeps in their shadows and every flower is in the light, in as few moves as you can (Dec 26)

"suggest another new game we could create", and to the one put forward, Catnap, "yes": a terrace with one lamp on it or two, posts in holes that throw shadows, cats and flowers. Drag a post to any free hole and the shadows sweep round with it. `CATNAP_APP`, id `catnap`, after Mobile and on the same `PEEK_KIT`. The game's own comment, over the
app, says how it goes; this is what was measured and what to mind.
- **Nothing is ever on the edge of a shadow** (`clearOf`). This was the part to doubt: a cat half in and half out would look unfair either way. Every spot is chosen for its board, a little off the middle of its square, so that a cat's face and a flower's heart are 0.022 of the board clear of every edge there can be, whatever post is in whatever hole; the heart is
  smaller than that. With all things in the very middles two lamps left some six squares of sixteen; let off the middle by up to 0.027, eleven to twelve. It is the face that counts: a cat's back may well lie in the light while it sleeps.
- **The shadows are what straight lines have them**: in 22,800 standings of posts, 380 boards, every cat and flower was as a line from each lamp had it that a post stood in or not.
- **The par is the fewest there is** (`ways`, `cost`): posts as stout as each other can take each other's places, so a move for each hole that is wanted and not yet filled, and one more where all of those are taken by posts of the other kind that want theirs. A plain search of moves found nothing shorter on any of those 380 boards.
- **Is it a puzzle?** Boards as they come were too easy with one lamp (a hand that always puts the most right made par on 60 to 80 in 100) and too rare with two. So: posts are stood where each is needed to keep the cats asleep (`snug`); each flower grows where it bars the most of the other ways, one to six being left in the middle; and two
  hands must fail past level 1. The first (`hand`) makes par with fresh luck on 56, 8, 10 and 8 in 100 at levels 2 to 5. The second (`careful`) puts one cat after another to sleep in the fewest moves, as a patient person might: before it was asked to fail that made par on 23, 87, 55 and 62 in 100 at levels 2 to 5, now on 20, 50, 43 and 35. How a person does has not been measured.
- **Cost.** A board takes 0.2, 5, 6, 13 and 48 ms to make at levels 1 to 5 in the middle, half a second at the most of 120. `Math.hypot` in the test of edges had taken more than half of it. To draw one takes 0.4 ms at 192 px, 2 to 2.5 at 448 and 6 to 7 at 1024.
- **All shadows of one lamp are one shape** (`shadows`), wound the same way: painted one by one, they would be darker where two lie over each other. Half dark is each lamp's shape once, dark is the one cut out by the other. A post on its way right past a lamp throws no wider a shadow than one next to it: the whole board would go dark for a moment.
- **Far off** the boards lie as at first (`atFirst`, see Plait), the floor plain: the paving was only noise there. Boards of 60 to 110 px did not change at all at rest, 510 pairs of pictures of them, and under a slow pan by 0.7 to 0.8 of 255 on the mean, the least of the kit's games.
- **Every game's pictures need names of their own** (`pre`). Mobile had been given `mb`, which Marbling has. Switching between the two showed nothing wrong, for the field lets go of one game's pictures when the next is chosen; but Mobile is `mo` now, and the check sees to it that no two are the same.
- **Checked** (part 7, "catnap"): what the check's own comment lists, with a real mouse at the end. It failed on each of 26 copies with one fault put in: shadows in front of the post too, dark where one lamp of two is hidden, all shadows as thin ones, things too near an edge, no extra move for posts that want each other's holes, a par too high, boards kept that either hand makes, ways left out, dark not cut out or half dark not painted, a post by a lamp darkening
  everything, a cat always awake, a flower always open, a finger that will not let go of a hole, a post put on another, one that never goes home, one taken from anywhere, a jump on letting go, a slow glide, a leap instead of one, cats that stop half-way, ↶ that leaves the posts or the picture, far boards solved, and two games with one name for their pictures. Three of those had got through at
  first: which boards are kept shows on one now and then, so the check now makes 120 at each of the first three levels. The sounds (a post set down, a purr for a cat that falls asleep, a small bell for a flower that opens) not listened to.

### Meadow: stand the flowerpots so that every butterfly has a flower of its own colour, in as few moves as you can (Dec 26)

"suggest another new game we could create", and to the one put forward, Meadow, "yes": a field of little flowers with three to five pots in it, every flower the colour of the pot nearest to it. Drag a pot to any free hole and the colours sweep over the field with it. `MEADOW_APP`, id `meadow`, after Catnap and on the same `PEEK_KIT`. The game's own
comment, over the app, says how it goes; this is what was measured and what to mind.
- **`PEG_KIT` is shared with Catnap** ("I want to reuse resources and code between games as much as possible"): the five by five holes, a piece taken from hole to hole by a finger, its glide, the marks and moods of what lies about, the holes as they are drawn; and in `PEG_CORE`, which goes to the workers too (`part` of `BOARD_KIT.maker`), the fewest moves from one
  standing to another, the moves of one such way, a board's first standing and the trial hand. Catnap had these to itself for a day. When it was put on the kit, 300 of its boards were the same as before, but for the order of an answer's moves. Meadow's and Catnap's debug carry the kit's names, so none of those may be one of PEEK_KIT's own: `consts` was, for an hour, and
  the test of the far field failed.
- **The fewest moves** (`cost`) now goes for any number of kinds: one for every hole that is wanted and not filled, and one more for every lot of kinds that want only each other's holes. A plain search of moves on up to seven holes agreed in all of 915,800 cases, 111,319 of them with one or two moves out of the way.
- **Nothing is half and half.** A flower is wholly one colour, so there is no edge for a butterfly to be on. The part to doubt was that a butterfly hides the very flower that counts; so that one is drawn at nearly twice the size, its petals seen all round, and no butterfly sits where a pot could cover it.
- **All the ways to stand the pots are found** (`ways`): once two colours stand it is settled which is the nearer to each butterfly of either, so what is left to the next pot is a few holes, reckoned with bits. On 232 boards they were just those that trying every standing gave (300,000 for four pots, three million for five), on 385 no shorter way was found, and in
  23,100 standings the butterflies were shut and open as the plain distances had them.
- **Is it a puzzle?** Sooner than Catnap: a hand that always does what opens the most makes par with fresh luck on 55, 24, 26, 9 and 7 in 100 at levels 1 to 5, and was made to fail once to four times past level 1; without that it is 69 of 120 at level 3 and not 26. Of the first moves 3 to 9 in 100 keep par in reach. How a person does has not been measured. A second trial hand, that opens one butterfly after another, made par on 22, 8, 7 and 3 in 100 at levels 1 to 4 without being asked to fail, so it was left out.
- **Not too hard to finish.** With ten butterflies and four moves a hand that goes on for as long as it takes, always to the best standing it has not had yet, was not done in 40 moves on one board in five. So most boards have two or three moves: with those it is done in 2 to 9 in the middle, and not in 40 on 2 to 13 boards in 100. Only one of the two kinds at level 5, five pots of which two are of one colour, has four (13, and 22 in 100).
- **Cost.** A board takes 0.5 to 2.4 ms to make in the middle, 40 at the most of 600. To draw one takes 1.4 ms at 192 px, 2 to 3 at 448 and 4 at 1024; the flowers are painted once for each size and laid down (`laid`).
- **Each pot's bed is painted as what it is** (`beds`), the field cut by the lines half-way to the other pots, in a tint of its colour under the flowers. It makes plain whose ground is whose.
- **A board must not blink as it goes from its small picture to its large one.** At first the small one was solid colour where the large one was flowers on grass, and there was a hard line across the field where the one went over to the other. Now what is under the dots of the small one (`UNDER`) is such that a bed of each kind is as light on the whole in both, to 4 of 255; the check sees to it.
- **Far off** the boards lie as at first (`atFirst`, see Plait). Boards of 60 to 110 px did not change at all at rest, 510 pairs of pictures of them, and under a slow pan by 1.5 to 1.7 of 255 on the mean (Plait's by 1.6).
- **Colours.** Red, yellow, blue and white stay well apart for eyes that lack any one of the three kinds of cone (simulated, not tried with a person); and each has a flower of its own shape, whose heart gives a butterfly its marks.
- **A path along the near side and the far one** is there for the stars and the beads: over flowers they could not be made out.
- **Checked** (part 7, "meadow"): what the check's own comment lists, with a real mouse at the end. It failed on each of 30 copies with one fault put in: flowers with the colour of the wrong pot, or changing before the pot is there; beds a little off their lines, or not following a pot; none or only one extra move for pots that want each other's holes; a par too high; boards kept that the hand makes; butterflies set down anyhow, too near a
  pot or each other; ways left out; no two pots of a colour; a small picture lighter than the large one; wings always spread or always shut; the flower hidden under its butterfly; workers not given the shared part; a finger that will not let go of a hole, a pot put on another, one that never goes home, one taken from anywhere; a jump on letting go, a slow glide, a leap
  instead of one, wings that stop half-way; ↶ that leaves the pots or the picture; and far boards solved. The hidden flower and the beds had got through at first. The sounds (a pot set down, a flutter for a butterfly that opens) not listened to.

### Sidings: get the wagons of each colour together, in as few moves as you can (Dec 27)

"what's next", and of what was put forward "try the railway"; then, with a picture and what the trial had shown, "yes, build Sidings": a railway yard with three or four sidings, and wagons of up to four colours on them, all mixed up. Take hold of a wagon and it comes with every wagon between it and the open end, as one train, to any siding with room for it; it goes round the bend and
in the other way round. `SIDINGS_APP`, id `sidings`, after Meadow and on the same `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **No siding to spare.** With one more siding than there are colours it is the old game of sorting coloured balls: 12 to 31 boards in 100 cannot be done in par but with a train of more than one colour, and with as many as there are colours it is 85 to 100. (Of boards with no colour together at first, by two ways of reckoning that never differed; of those that have one together already it is only 17 to 52, so there are none
  such.) Past level 1 a board must be one that needs such a train (`mixed`). Whoever adds a siding or a level should see to this first.
- **Is it a puzzle?** A hand that always leaves the fewest lots, and never comes to a standing twice, makes par on 78, 23, 8, 5 and 3 in 100 at levels 1 to 5. Asking that it fail, as Meadow does, took 3 in 100 off level 2 and nothing off the others, so it is not asked. Of the first moves 7 to 14 in 100 keep par in reach. How a person does has not been measured.
- **It can always be finished.** A train can go back where it came from, so nothing is ever lost. That same hand, let go on, is done in 2, 6, 9, 12 and 14 moves in the middle for pars of 2 to 6, and in 22 nine times in ten at level 5; one round of 600 there was not done in 40.
- **The fewest moves** (`fewest`) are looked for one move deep, two, and so on. A move parts two wagons and joins two others, so the lots get fewer by one a move at the most, and that gives most of it up at once. A plain search outwards, which knows nothing of that, found no shorter way on 102 boards.
- **Cost.** A board takes 0 to 1.4 ms to make in the middle, 25 at the most of 750: the least of these games. To draw one takes 0.2 ms at 192 px, 0.4 to 0.6 at 448 and 1.5 at 1024; the tracks are painted once for each size (`laid`).
- **A train is never the wrong way round, nor off the track** (`along`, `send`). What is seen is a train so far along the way from the siding it left to the one it is bound for. When the finger goes on to another siding it backs out as far as where the two ways part (`fork`), and on from there; let go of, it goes on from where it is; ↶ turns it round. A board no one plays runs its moves back before it begins again,
  which takes up to 3 s: that is what `LEAD` of PEEK_KIT is for (1 s for the others). `farStill`, tests/harness.mjs, reads it from `consts`.
- **One picture, small or large.** Meadow's boards had to be made to match, one size to the other; here nothing is left out of the small ones, so there is nothing to match, and it costs little.
- **Far off** the boards lie as at first (`atFirst`, see Plait). Boards of 60 to 200 px did not change at all at rest, 282 pairs of pictures of them; under a slow pan, those of 60 to 110 by 1.4 of 255 on the mean (Plait's by 1.6).
- **Colours** are Meadow's, and stay apart for eyes that lack any one of the three kinds of cone (simulated there, not tried with a person); and each carries a load of its own: barrels, planks, crates, diamonds.
- **A wagon is 42 px long** on a phone 390 px wide with four sidings, 49 on a board of 460. Sixteen moves anyhow by touch all did what was meant (each up to a quarter of a wagon out).
- **A double tap in a slow test browser is no double tap**: with each press waited for, the two were 0.7 s apart, and the field (`DOUBLE_TAP_MS`, 400) rightly took them for two. Sent without waiting (as `tapTouch`, tests/harness.mjs, does) it fills the page, and no move is made.
- **Checked** (part 7, "sidings"): what the check's own comment lists, with a real mouse at the end. It failed on each of 35 copies with one fault put in: a train that goes in the same way round; a par too high or too low, and standings given up too soon; boards that need no train of more than one colour, that have a siding to spare, or a colour together at first; a siding over full; a finger that will not let go of a siding, that takes one wagon only, takes them from afar, or is still
  heeded off the board; a train that jumps on letting go, leaps, is slow, changes from one way to another where they are not the same, or leaves the track; ↶ that jumps, leaves the picture, or begins from the end; lamps too soon, always or never; wagons of two colours made one car, or none ever; one load for two colours; room shown where there is none; no rim about the train in hand; too short a
  rest to run the moves back in, or none run back; far boards solved; workers that cannot make them; and a small picture darker than the large one. Three of those had got through at first. The sounds (the wagons as they knock together, a whistle for a colour that is all together) not listened to.

### Pinwheels: get every pinwheel to go the way its arrows point, in as few moves as you can (Dec 27)

"suggest another new game we could create", and to the one put forward, with a picture and what a trial had shown, "yes, build Pinwheels": pegs, a dark cog that never stops, one to four pinwheels that stay where they are, and four to seven loose brass cogs. Cogs side by side mesh and go opposite ways. A brass cog can be taken to any free peg. `PINWHEELS_APP`, id `pinwheels`, after Sidings, on `PEEK_KIT`
and `PEG_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **The pegs stand three-cornered.** On pegs in squares each has its colour of the chessboard, and so the one way it could ever go: joining a wheel up would be all there is. Three-cornered, one cog more or less in a train turns about all that follows, and three that all touch jam.
- **The turning has to count.** Of boards made without asking, joining the wheels up, whichever way they then went, took fewer moves than par on 15 to 37 in 100 at par 2, and on 75 to 100 at par 3 and 4. Past level 1 a board must be one of those (`plain`).
- **Is it a puzzle?** The hand to beat is one that gets one wheel more to go right after another, each time in the fewest moves there are, as a person might. Without a rule it makes par on 46, 37 and 29 boards in 100 at levels 3 to 5; from one to three such hands must fail there, and it is 17, 15 and 8. Let go on it is always done, one or two moves over in the middle. A hand that only makes the move that
  sets the most right (Meadow's) makes 38, 32, 9, 7 and 2 in 100 at levels 1 to 5. Of the first moves 14 in 100 keep par in reach at level 1 and 36 at level 5, for there is more to do and in any order. How a person does has not been measured.
- **Any board can be finished in as many moves as it has loose cogs**, for each can go straight to where it is wanted.
- **The par** is reckoned over every way the loose cogs could stand (4,845 to 50,388 of them), as bits: a cog can go to any free peg, so the moves from one standing to another are the pegs that are wanted and empty. A plain search of moves found no shorter way on 106 boards. A board takes 0.3 to 8 ms to make in the middle, 52 at the most of 750.
- **Which way a wheel wants to go** has to be plain while it stands still, far off too. Five ways of drawing it were tried at four sizes: sails like a real pinwheel's do not tell it, three arrows one after another do, down to 30 px across. Colour (red with the clock, blue against it) and the arrows say the same thing, so either is enough.
- **Teeth between teeth** (`turn`): twelve teeth, and pegs that lie a sixth of a round apart, so two that touch mesh when their turns come to half a tooth together. A cog set down is brought to that in a tenth of a second or so. A cog in the air meshes with nothing (`meshOf`), so what comes after it stops till it is down.
- **It never stops**, and that is new on this kit. A board near by is painted all the time, so each cog is laid down as one ready picture with its shadow in it: with the shadow apart, on the side away from the light, a board cost twice as much (now 0.5 ms at 192 px, 1.3 to 1.7 at 448, 5 to 6 at 1024, all without a graphics card). Under `REST_PX` (140) the kit says `w.still`, for one you have
  played as well, and nothing turns: boards of 60 to 110 px did not change at all at rest, 654 pairs of pictures of them, and under a slow pan by 1.1 of 255 on the mean (Sidings' by 1.4). What the painting costs a phone's battery has not been measured.
- **`PEG_CORE` has `on(HOLES)`** now, for a board whose holes are its own; without it, it is as it was. 300 boards of Meadow and Catnap came out the same as before. The driver and the wheels are pieces like the loose cogs, of a size below nought (`rad`), which no finger can take.
- **A phone 390 px wide** has the pegs 60 px apart in the middle of a board. Fourteen moves anyhow by touch, each a little out, all did what was meant.
- **Checked** (part 7, "pinwheels"): what the check's own comment lists, with a real mouse at the end. It failed on each of 36 copies with one fault put in: cogs that all go one way, never jam, or go where the arrows do not point; a par too high; boards that only want joining up, that one wheel after another settles, that are jammed at the very first level, or have wheels side by side; a driver or wheel that can be taken, cogs that hardly can; wheels half as fast, teeth that do not mesh, or
  leap into place; a jam that turns, is not shown, or is shown beside where it is, and the odd ring of nine that jams with no three together; a cog that meshes in the air; boards that turn or are painted for ever far off, played or not, and near ones that stop; wheels always lit or never, arrows backward, all one way, of one colour, or without heads; turns forgotten as a round begins again; far
  boards solved; workers that cannot make them; and a small picture darker than the large one. The sounds (a cog set down, a whirr for a wheel that starts to go its way, a grating when it jams) not listened to.

### Paint cube: print every frame's own colour in it, in as few rolls as you can (Dec 27)

"suggest another new game we could create", and to the one put forward, with a picture and what a trial had shown, "yes, build Paint cube": a wet cube in three colours on four or five squares a side, two to five of them framed in a colour. Drag it and it rolls, as far as you like in one line; a frame takes the colour that lands on it, whatever it had. `PAINTCUBE_APP`, id `paintcube`, after Pinwheels, on `PEEK_KIT`.
The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Opposite faces are alike.** With six colours a player has to remember what is under the cube and behind it. With three, two can always be seen (in the middle columns the side to the right or left is edge-on) and the one that cannot is the third; the puzzle is as hard: by the trial, seeing to one frame after another made par on 19 and 8 boards in 100 at par 4 and 5, against 38 to 13 with six.
- **The colours have to count.** Of boards made without asking, rolling over every frame, whatever that printed, took fewer rolls than par on 23 in 100 at par 3, 56 at par 4 and 89 to 100 from there up. Past level 1 a board must be one of those. (Three frames at par 3 never are: the first level 2 tried could not be made.)
- **Is it a puzzle?** The hand to beat sees to one frame more after another, each time in the fewest rolls there are. It makes par on 54, 57, 16, 12 and 6 boards in 100 at levels 1 to 5. From level 3 four such hands must fail (two on the smallest size, where with four one board in thirty could not be found); without that it is 33, 19 and 12, and with one to three of them, as Pinwheels has, 29, 13 and 9. Let go on it ends one or two rolls over in the middle. A hand that only makes the roll that sets the most right makes 53, 12, 1, 1 and 0. Of the first rolls 17 to 27 in 100 keep par in reach.
  How a person does has not been measured. In none of 900 boards did an answer print over a frame that was right already, which a player may find out.
- **Any board can be finished from anywhere**: rolled back the way it came the cube lies as it did at first, and an answer prints every frame anew.
- **The par** is over every way it could stand (`reach`: the square, how the cube lies, which frames are right: 4,800 at the most), and the same as by a plain search of whole boards on all of 900. A board takes 0.2 to 4.1 ms to make in the middle, 77 at the most.
- **The cube is a piece of the field**, the first on this kit to stand up, turned by `rot`; what is painted is only the squares and their prints, again only when there is another print to be seen (`chase` is always false). So it costs less than any of the others: 28 pictures painted in three seconds with 11 boards playing (Pinwheels 462), 0.2 to 0.8 ms each. Its faces are cut out in one plane, rim, colour and mark, so that no two parts lie over one another.
- **`userData.fill`** (the field's, for any piece): how much of its own colour a piece keeps in the shade. The side of a thing turned from the light is at a quarter of what the lit side is, and yellow was brown there and the white marks grey. 0.6 for the cube; a piece that does not ask is as it was.
- **`tall`** (the kit's): the beads and the stars go on the near edge, for in the far row the cube stands before the far one; and the shared pictures of the far field have the cube of their board with them. `farStill` in `tests/harness.mjs` allows for that and nothing else.
- **It hides some of the square behind it**, a half at most as a board is framed. The frames are drawn thick for that, and their colour could be made out in every picture looked at, at phone size too.
- **While it is in the hand** every square it can go to has a dot of the colour that would land there. What comes after that roll is left to the player.
- **The roll is the finger's**: how far it has gone from where it took hold, not where it is, so the cube can be taken anywhere, by its top as well, which lies over the square behind. It lies flat for a moment on each square (`FLAT`), and goes back when the finger does. Fourteen rolls anyhow by touch at 390 px wide, each up to a third of a square out, all came as they were meant.
- **Nothing jumps** (`path`): a move is the finger's own roll gone on with, ↶ the same roll the other way, and a new round of a board no one plays rolls all of them back, in a second or so. At first that went at over 40 squares a second, which was a blur.
  On its first day a board no one plays rolled each move, rolled it back, and jumped: there the kit makes the move and lets the hand go after it, and letting go sent the cube home. A roll that is made is now no longer the hand's (`make`). The check had only asked whether such a board came to its answer; it now asks where the cube is.
- **The far field**: boards of 33 to 39 px do not change at all at rest. Under a slow pan, with the pictures brought one over the other, 1.7 times what Pinwheels' do is left, and it has 1.8 times the contrast.
- **Checked** (part 7, "paintcube"): what the check's own comment lists, with the colours read off the screen and a real mouse at the end. It failed on each of 43 copies with one fault put in: a cube that tips the wrong way, lies wrong, has its colours on the wrong sides, goes over backwards, sinks into the board, leaps, or stops short of its square; prints only where it stops, only the first one kept, or prints that come before the cube is down or after it has gone; a par too high; boards that only want rolling over, that one frame after
  another settles, with too few colours, or with the cube on a frame; a roll off the board; a cube too dark, by its own word or the field's; a frame's colour lost under a print, a right one with no white line or a wrong one with it, a print with no mark; no dots, dots of another colour, or dots always; a small picture darker than the large one; a cube hard to take or taken from anywhere, a finger rounded
  down, heeded past the edge, or read from the middle of the cube; a move, a ↶ or a new round that jumps; a slow cube, one with no shadow; beads or stars where the cube hides them; far boards with no cube, that roll, or are solved; and workers that cannot make them. The one that goes over backwards (opposite faces are alike, so it shows only half-way) and the rule of the hands had got through at first. The sounds (a knock as it lands, a note for a frame that gets its colour, a dull one for one that loses it) not listened to.

### Quicksilver: lean the tray till each colour has run together into one drop, in as few leans as you can (Dec 27)

"Suggest another game", and to the one put forward, with a picture and what a trial had shown, "Build Quicksilver": four to twelve drops of liquid metal in two or three colours on a tray of five to seven squares a side, with posts in their way. Take hold of a drop and pull: the tray leans, all the drops slide till something stops them, and
those of a colour that touch are one from then on. `QUICKSILVER_APP`, id `quicksilver`, after Paint cube, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Why this one.** Curling had been the first thought, and was found to have been built, and taken out in November ("Remove curling game"); golf tanks went for being "very complicated, but not very easy to play". So: four things to do, and none that wants aiming.
- **Is it a puzzle?** Trays laid anyhow nearly all can be done, and their par is spread from 2 to 10 with nothing asked of them. The hand to beat always makes the lean that brings the most together: it makes par on 54, 25, 13, 7 and 1 boards in 100 at levels 1 to 5, and gets there at all on 99, 90, 89, 66 and 45. Leaning anyhow makes par on 18, 4, 2, 1
  and none. Of the four first leans about one in three keeps par in reach, at every level. The rule the kit's last games have, that such hands must fail, was tried and left out: with four of them it was 6 for 11 at level 3 and 3 for 5 at level 4, for the boards are hard enough as they come. How a person does has not been measured.
- **They run together the moment they touch**, not when all have come to rest. (Both were tried, and make boards as hard.) It is what a liquid does, and a drop at rest catches one of its colour that goes by.
- **A tray can be spoilt**, for what has run together never parts. After twelve leans made anyhow that was so on 0, 3, 2, 7 and 14 boards in 100 at levels 1 to 5. Levels 1 and 2 are boards where none of the first three leans does it (`safe`; without that 2 and 10), and later ones where not the first.
  - The game knows at once (`alive`: a way on is looked for from the trays with the fewest drops first: some 20 trays, 0.15 ms as a rule, 1 ms on 95 of 100; past 1,500 it is taken that there is one). Going through every way a tray can stand would have been surer, and is too much for the larger ones: 100 to 700 ways on the smallest, over 30,000 on most with nine drops.
  - It is shown, not said: the metal goes dull as it slides there, in the hand already, so that pulling back saves it. Let go all the same, the round is `spoilt`, as in Suds; ↶ gives it back.
- **The par** is over every way the tray could stand, and the same as by a plain search. A board takes 0.7 to 18 ms to make in the middle, 95 at the most, on the workers.
- **The finger**: a pull of 0.07 of the board tips the tray (`TIP`; 23 px on a phone), wherever it began and however far it goes on; back to two thirds of that and it is level. Drops are taken up to 0.6 of a square from their middle. **In full page any pull on the board leans the tray**: the view stands still there, so a drag beside the drops had nothing else to do.
  Fourteen pulls anyhow by touch at 390 px wide all came as they were meant.
- **A lean is a film** (`film`): its steps, worked out once, and `a`, how far along it is. So it can be run on, held, run back or let go at any moment, and what has run together parts again as it goes back. ↶ is that film backwards, and so is a new round of a board no one plays, three seconds at the most.
- **The metal is one outline laid over itself** (`outline`, `metal`): 5 times on a small picture, 10 to 22 on a large one by its size (at 12 the bands showed as rings close by), each smaller and nearer the light. Its parts, discs, necks and corners, lie over one another in one path, so all must be drawn round the same way, or one cuts a hole in another.
  A picture takes 0.3 to 0.5 ms at 192 px, 1.1 to 1.5 at 448 and 3 to 5 at 1024, drawn here without a graphics chip; the kit's other games take under 1 at the largest. A field of boards playing takes 1.3 ms of a frame at 148 px (Pinwheels 1.1).
- **The shade of a leaning tray** is fainter on small boards: a field of them would flicker.
- **A move that is made is no longer the hand's** (`make`): on a board no one plays the kit lets the hand go after the move, and in Paint cube that had sent the cube back.
- **The far field**: boards under 140 px stand as they are at first. Under a slow pan 1.7 times what Pinwheels' pictures do is left when they are brought one over the other; the drops have as much more contrast.
- **Checked** (part 7, "quicksilver"): what the check's own comment lists, with a real mouse at the end. 41 copies broken on purpose, each in one way, were all caught. The sounds (a drip as drops run together, a knock as they strike, a note for a colour that is all in one) not listened to.

### Fairy lights: untangle a net of light strings till every one is lit, in as few moves as you can (Dec 27)

"Suggest another new game", and to the one put forward, with a picture and what a trial had shown, "Build Fairy lights": six to fourteen strings of bulbs between five to nine pegs, in a tangle. A string that crosses another is dark, and so is that one; and one that lies over a peg. A gold peg can be taken to any free hole and its strings go with it; one to three silver ones are nailed down.
`FAIRY_APP`, id `fairylights`, after Quicksilver, on `PEEK_KIT` and `PEG_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **One rule went.** As it was put forward, a string that had to reach too far was dark as well. On these holes strings that short had one crossing in ten boards at the first level: it was a game of reaching, and no tangle. Holes scattered so that a string can go farther without running close by a third one were looked for and found (up to 20 holes and half the board), and there were still fewer than one crossing a
  board. Without the rule there are 3 to 14 to begin with, and only one thing to look for. "One that lies over a peg" came in its place: on holes in rows a long string runs right over some, and it has to count for something.
- **The holes are Pinwheels' pegs** (`corners`, in `PEG_CORE` now, used by both). On them a string runs right over a hole or passes it by 0.038 of the board at least, and a peg is 0.032 across its half: never a doubt which. A larger peg would undo that.
- **Is it a puzzle?** The hand to beat always makes the move that lights the most. It makes par on 86, 52, 18, 12 and 4 boards in 100 at levels 1 to 5, and is done within fifteen moves on 99, 91, 75, 64 and 43. From level 3 one to three such hands must fail (without it 44 in 100 at level 3). Moves made anyhow make par on 5 in 100 at level 1 and on none higher up. Of all first moves 30 to 53 in 100 keep par in reach. How a person does has not been measured.
- **There are many ways to lie untangled**: 130 to 720 nearest ones on the mean, and any will do. The game asks for the fewest moves, not for the one answer.
- **The par** (`fewest`): which pegs move, one more at a time; those that stay must have no dark string between them; the others are set down one after another, and a place is given up as soon as one of its strings would be dark. The check tries every other way to stand, without that, on 16 boards. A board takes 0.5 to 6 ms to make in the middle, 100 at the most of 750, on the workers.
  What crosses what is worked out once for all strings there can be (`look`, 16 ms).
- **It must not blink.** The lights are reckoned for the hole the peg has come to, never for where the finger is, and go up and down in 0.28 s. The bulbs of a string are always as many, spread over it, so none comes or goes as it is drawn out.
- **All the glows are painted first, then the bulbs** (`each`). With each bulb in one picture with its own glow, those on a short string washed over one another, and grey ones by a lit string took on its colour.
- **A string that lies over a peg is drawn over it**, so that it can be seen what is wrong. The empty holes are painted under the strings.
- **Cost** without a graphics chip: 0.4 ms at 192 px, 0.7 at 448, 1.5 at 1024. Nothing is painted while nothing moves.
- **The far field** stands, each board as it is at first: no change at all at rest. Under a slow pan at 50 px a board it changes by 2.2 of 255 on the mean, Pinwheels by 1.5: thin bright lines on dark blue.
- **Checked** (part 7, "fairylights"): what the check's own comment lists, with a real mouse at the end. It failed on each of 39 copies with one fault put in: strings that are not dark over a peg, or where they lie along each other, or only one of two that cross, or that cross where they only share a peg; a par too high or not the fewest; boards that lighting the most each time
  settles, with a peg on a single string, or a string short; nailed pegs that can be taken, gold ones that hardly can, pegs so large that a string runs into them; bulbs all lit, all grey, of one colour, too few, off the line or uneven; a string hidden under a peg, over its own, left behind by the peg in the hand or ahead of it; no glow, or one too soon; a small picture darker
  than the large one; a move not shown before it is made; a peg that trembles between two holes, has no way home, jumps, crawls, or jumps on ↶; lights that snap; a round that never ends; far boards solved or running; and workers that cannot make them. The sounds (a peg set down, a small bell for each string that lights, a dull tick when one goes out) not listened to.

### Stargazer: turn a cloud of stars till it is a picture (Dec 27)

"what's next", and to the one put forward, with a picture and what a trial had shown, "Build Stargazer": a cloud of 130 to 280 stars (190 in the middle) in a telescope, and only dust, till a finger has turned it to just the right side: a cat. From another side the same stars are a fish. Each board hides two pictures out of 34, and is done when both are found.
`STARGAZER_APP`, id `stargazer`, after Fairy lights, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Nothing is counted** (`free`, new in `PEEK_KIT`): no beads, no stars for the par, no best; the title says how many are found. Nothing can be spoilt either. ↶ gives back the last turn, and a picture found by it.
- **How two pictures share their stars.** Both are made as high as one another. A star's height and its place across are its place in the one picture; the same height and its depth, its place in the other. So the stars of each height are paired, anyhow, and where one picture has fewer it gets more between its own. Some heights are in one picture only; there the other gets a star on its nearest line, at most
  about one star's gap off. From all four sides (front and behind of each) the stars lie 0.3 of 100 of the height off their lines on the mean.
- **The levels** (`LV`): how many of the pictures there are to choose from (16 to all 34, those with fewest stars first), how far the pictures lie aslant (0 to 46 degrees), and strays that belong to neither (none, 10, 25, 45 and 70 to a hundred). At first a cloud stands 45 to 53 degrees from any picture, in the middle.
- **Is it to be found?** Only 3 in 100 of all sides lie within 10 degrees of a picture. A hand that always turns to whatever looks tidier, and starts again from elsewhere when that ends in nothing, finds one at its second or third look in the middle, within six on 90 of 100, and at the first look on 8 to 23 of 100. For that hand the levels hardly differ; strays and slanting pictures are meant to be harder for an eye, and whether they
  are has not been measured.
- **When it settles**: let go within 8 degrees of a picture (0.06 of the board's width under the finger, 17 px on a phone). At 14 the stars begin to brighten in the hand, which is the only help there is. A finger that crosses the lens turns the cloud by 121 degrees, so that the stars nearest you go with it.
- **The lens is there to show where a finger turns the stars**, and that beside it, it moves the view. In full page, where the view stands still, the frame turns them too.
- **A board no one plays shows one of its two pictures**, never the other, and its second small lens stays empty. Showing both, the board next door would have been told you before you got there. Which one it shows goes by where it lies, so that no two side by side or corner to corner are the same; drawn anyhow, a board stood between two that both showed cherries.
- **The picture lights only once it is there** (`left < 0.12`). With the light coming on in the last quarter of the turn its lines were drawn while it was still 24 degrees off.
- **Taken hold of while it settles**, the cloud goes on from where it has got to (`g.at`), not from where it stood at the press.
- **The stars are painted ready** in five hues and six sizes and laid one over another as light. They fade at the rim: cut off by a round clip, a picture took twice as long. Cost without a graphics chip: 1.3 ms at 192 px, 1.6 at 448, 3.2 at 1024. A board takes 0.3 ms to make in the middle, 9 at the most of 300.
- **The far field** stands, each cloud as it is at first: no change at all at rest. Small pictures have their stars larger and at 0.62 of the light; under a slow pan at 50 px a board it then changes by 2.4 of 255 on the mean (Quicksilver 2.5, Fairy lights 2.2). At full light it was 2.8.
- **Checked** (part 7, "stargazer"): what the check's own comment lists, with a real mouse at the end. It failed on each of 54 copies with one fault put in: no strays, pictures from the wrong end of the list, clouds that lie level or begin next to a picture, lines without stars, a picture too wide, upside down or crooked; the same picture next door, the other one shown, or both; a cloud
  that turns against the finger, too slowly or over the top; a lens that takes hold beside itself, only in its middle, or not from the frame in full page; a touch that turns; settling from too far off, only from close by, or only from in front; the wrong picture found, one that will do for two, one forgotten; something counted; ↶ that keeps the picture or leaps; a turn that leaps, crawls or goes
  the long way round; a light too soon, never, or in the hand; no way home; a jump when taken hold of on its way; no lines, or the other picture's; strays that stay bright; no help close by; stars over the rim, beside their places or twice; small lenses that stay empty, tell too much or go dark; small pictures too dark; a cloud that drifts; far boards solved or running; and workers that cannot make them.
  The sounds (three notes when a picture is found) not listened to.

### Fair share: cut a cheese so that every mouse gets as much (Dec 27)

"suggest another new game we could create", and to the one put forward, with a picture and what a trial had shown, "yes": an odd-shaped cheese full of holes on a round wooden board and two to six mice about it, to be shared out by one to three straight cuts, by eye.
`SHARE_APP`, id `fairshare`, after Stargazer, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **What counts is how often it was shared out** (`used`, new in `PEEK_KIT`), not the lines laid or moved: three stars for the first time, two for the second. ↶ does not lower it, or one could look and take it back.
- **Nothing is cut until the knife is pulled through.** A stroke lays a line; its ends slide along the rim of the wood, slowly at first (`slow`: a finger that goes 3 degrees round moves an end by 1, one that goes 23 by 16), after "it should move slowly so player can be precise". Let go half way and the knife goes home.
- **The faces are the only readout.** Content is within the level's share (`fair`); weeping, too little; round cheeks, too much. They stay when the cheese closes again, so that one can see which way to move a line. An unfair cheese closes by itself after 2.6 seconds, or at a touch, with every line where it was; so the game does not need ↶, whose bar is off by default.
- **The levels** (`LV`): mice, cuts, holes, and how far from its share a piece may be: 2 mice, 1 cut, 2 to 3 holes, 5 in 100; 3, 2, 3 to 4, 6; 4, 2, 4 to 6, 8; 4, 2, 7 to 9, 6; 6, 3, 4 to 7, 12. The holes lie more to one side the higher the level.
- **An answer is always there**, and found by the maker: two mice, the line that halves it; three, two lines each with a third beyond it; four, a halving line and the other one that halves both halves, which there must be for every direction of the first; six, three lines through a point, by Gauss and Newton from the middle. Of 300 boards the worst was 1.9 in 100 off (level 5), all others 0.0. A board takes 0.7
  to 6.3 ms to make in the middle, 46 at the most.
- **A plain cut will not do.** Straight through the middle of its frame, a cheese comes out fair for 18 in 100 of directions with two mice and for 1 or none with more; cheeses for which it does more often are thrown away. For six mice a plain star was fair on 1 of 24.
- **How exact must a hand be?** With each end set wrong by 0.01, 0.02 and 0.03 of a radian (1, 2 and 3 px on a phone) it is still fair on 100, 93 and 75 of 100 at level 1; 98, 68, 37 at level 2; 100, 73, 48; 97, 55, 30; 100, 77, 42 at level 5. What an eye can judge has not been measured. If it proves too strict, it is `fair` in `LV` that wants raising.
- **A crumb is no piece** (`CRUMB`, 2 in 100 of the cheese): three lines never meet in one point, and what lies between them would else be a seventh piece.
- **A piece is what lies on the same side of every line**, though a hole may have it in two.
- **`tall`** puts the beads and the stars in the near corners here too: in the middle of the edges they lay on the heads of the mice there.
- **On the wood a finger has the knife, on the cloth it moves the view**; in full page, where the view stands still, a stroke may begin on the cloth as well.
- **The far field** stands, each cheese whole and its mice waiting: no change at all at rest, 0.9 of 255 on the mean under a slow pan at 50 px a board (Paint cube 2.2). A picture takes 0.4 ms at 192 px, 0.9 at 448 and 2.6 at 1024, without a graphics chip.
- **Checked** (part 7, "fair share"): what the check's own comment lists, with a real mouse at the end; whether a share is fair it finds by a reckoning of its own, counting the points of a grid that lie on cheese. It failed on each of 63 copies with one fault put in: holes that count as cheese, an answer that is rough or missing, cheeses that come out fair by luck, the level's numbers from the one below, a cheese too big; a line laid the wrong way round, beside the cheese, by a short stroke, too many or the wrong one; ends that go too fast, too slowly, both together or off the cheese; hold taken from the cloth, only in the middle of
  the wood, or not from the cloth in full page; a knife that cuts half way, never gets through, cuts from the wrong end or will not slide; shared out too early; faces swapped, all content, for one without a piece, or by the wrong mouse; always fair, or too kindly; a crumb counted as a piece, or a piece as a crumb; mice on top of each other or of the marks; a cheese that stays open, or will not close at a touch, or
  closes without its lines or the faces; the moves counted, or ↶ lowering the count or leaving cuts; anything that leaps or crawls; holes painted full, no gap, pieces that all go one way or lie beside their places; a line that is missing or not dashed; no knife, knob, mouse or tear; something on the board that does not belong there; one's own board still moving far off, far boards solved, running or drifting; a knife that does not
  move on a board no one plays; and workers that cannot make the boards.
  The sounds (the knife, and a sigh when somebody went short) not listened to.

### True north: put the magnets where every needle points to its mark (Dec 27)

"suggest another new game we could create", and to the one put forward, with a picture and what a trial had shown, "yes, build True north": compasses on a board, each with a mark on its rim, and two to four bar magnets in a tray, one for each of so many of the holes.
`NORTH_APP`, id `truenorth`, after Fair share, on `PEEK_KIT` and `PEG_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **`PEG_KIT` has three new words**, none of which changes the games that do not use them: `open(X, h)`, which places are holes on this board; `loose`, how near a hole a piece must come to be in it, where between the holes it goes with the finger (`drift`), as no piece did before; and `bells`, a small bell for each thing put right, which was Fairy lights' own and is the same there, note for note.
- **What a hole would do is seen before letting go**: the needles swing and the filings turn as a magnet is carried by. A compass does not light for one that only goes by, though, only for a magnet in a hole.
- **Magnets cannot be turned.** Which goes where is all there is to find; so there is one gesture, and nothing to tell apart from a tap.
- **The pull** is that of two poles 0.11 apart, by the square of the distance, and the earth's (`EARTH`), as strong as a magnet's at 0.53 (half the board) along its length. A needle lies along the sum. It swings on a damped spring, past its place once by a sixth of the way, and is at rest within 1.2 seconds.
- **True is within 10 degrees** (`NEAR`), and in no other way the magnets can stand, with some left in the tray or none, does every needle come within 26 of its mark (`FAR`): what looks nearly right is right. No needle lies where the pulls all but cancel (`LEAST`).
- **The levels** (`LV`): magnets, holes, compasses: 2, 5, 3; 3, 6, 4; 3, 7, 5; 4, 8, 5; 4, 9, 6. Past level 2, a hand that always puts down what brings most needles right must fail (it gets 88 in 100 of level 1 and 74 of level 2, and would get 79, 49 and 51 of the rest), and at levels 4 and 5 so must some that take the magnets in any order. Of the boards as they are such a one
  gets 85, 55, 32, 14 and 7 in 100. A board takes 0.1 to 3.3 ms to make in the
  middle, 41 at the most; of 600 none had to be let through easy.
- **The filings** are 1200 or so strokes, laid by the pull where they are. All of one shade in one stroke, with round ends, took 9 ms at 1024 px; each a stroke of its own with square ends 3.4, and a third fewer of them did as well to look at. A picture takes 0.6 ms at 192 px, 3.3 at 448 and 5.6 at 1024 with a magnet in the hand, without a graphics chip.
- **The far field** stands, every magnet in its tray and every needle to the north, without filings: no change at all at rest, 0.8 of 255 on the mean under a slow pan at 50 px a board (Stargazer 1.5).
- **Checked** (part 7, "true north"): what the check's own comment lists, with a real mouse at the end; where the needles point it finds by a reckoning of its own, and it tries every way to stand itself. It failed on each of 64 copies with one fault put in: an earth or poles or a distance that pull otherwise than they should; boards of another level, with a second answer or one
  nearly right, one with a magnet left over, too easy, right from the start, with a hole by no compass, a needle where the pulls cancel, places too close, half an answer or marks put roughly; a compass lit the wrong way round, too soon, or for a magnet only carried by; holes that are none, a tray that takes nothing back, a magnet that cannot be carried, leaps to the finger,
  lags, will not follow, leaves the board, snaps from too far or too near, drops out of a hole or sticks in it, leaps home or stays out; needles that begin to the south, begin again from the north, never rest, crawl or are there at once; magnets that pull from the tray; far off, anything that swings, flies, or is painted for ever; filings that are missing, lie across the pull,
  stay as they were or are there on a small picture; a needle or a magnet the wrong way round, a mark beside its place or not gold, a face that does not light, too thin a needle, holes without rims or where there are none, a magnet in the hand that cannot be seen or told, no ring at home; a wrong par or title; something on the cloth; far boards that lie finished; and workers
  that cannot make the boards.
  The sounds (a magnet set down on wood, and the bells) not listened to.

### Pancakes: turn parts of a pile over till it is neat (Dec 27)

"suggest another new game we could create", and to the one put forward, with a picture and what a trial had shown, "yes, build Pancakes": three to six pancakes on a plate, each golden on one side and burnt on the other, in a muddle. The one under the finger goes over with all that lie on it; the biggest is to be on the plate, the smallest on top, and all golden side up.
`CAKES_APP`, id `pancakes`, after True north, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **What a flip would make of the pile is not shown**, unlike in most games on the kit: the spatula only lifts what would go over. To see that in one's head is the whole of the puzzle.
- **Nobody can get stuck.** The biggest to the top, over, and down to its place, then the next: that always ends (`plain`). It is as short as can be on 68 in 100 boards of level 1 and 45 of level 2; from level 3 on a board where it is so is thrown away, and it takes 2.5, 2.3 and 3.6 flips too many in the middle. A hand that always joins what fits together gets 55, 45, 33, 13 and 13 in 100.
- **The par is exact.** `least` goes one flip deeper at a time and drops whatever has more places where two that touch do not belong so (`gaps`) than flips left, for a flip mends one at the most. It agrees with a table of all 50352 piles there are of three to six. A board takes 0.01 to 0.06 ms to make in the middle, 2.6 at the most.
- **The levels** (`LV`): pancakes, and flips from and to: 3, 3 to 4; 4, 4 to 5; 5, 5 to 6; 5, 7 to 8; 6, 7 to 9. There are only 30 piles for level 1 (Easy alone has it) and 214 for level 2; how wide each size is and the plate vary besides.
- **A flip is a turn of half a round about the middle of what goes over**, which rises just as high as it must to clear the rest whatever way it is turned; the broadest from the top of a tall pile would leave the board so, and passes a little before the pile instead. Pancakes lie golden side up or half a turn round, so nothing changes in the picture when they are down.
- **No trigonometry** ("are you using the trig free math of the pool engine other non pool games", asked while this was being made, and Nov 29: "let's keep pushing non-trig"). A turn is a pair, as in the pool and the swarm engines, and the shared kit has the three words for it now, `BOARD_KIT.turn`: `half` (from a half-slope), `over` (from a part of half a round, which a
  half-slope cannot reach) and `by` (one turn or point turned by another). The pile's give as they land is a damped spring worked out a step at a time. Making a board, playing it and painting it call none of `Math`'s trigonometric functions, nor `exp`; the check counts them. (The first draft had ten places, and looked the same.)
- **The moves are ahead of the picture** (`S` and `shown`): one can flip again before the last are down, and what is under way then goes faster; the spatula waits till they are.
- **A finger has 29 px a pancake** on a phone 390 wide with five of them, 24 with six; and it stays with one till another is plainly nearer.
- **The far field** stands, every pile in its muddle: no change at all at rest, 0.6 of 255 on the mean under a slow pan at 50 px a board (True north 0.8). A picture takes 0.4 ms at 192 px, 0.9 at 448 and 1.9 at 1024 as a pile goes over, without a graphics chip.
- **Checked** (part 7, "pancakes"): what the check's own comment lists, with a real mouse at the end; where every pancake must be it finds by a reckoning of its own. It fails on each of 63 copies of the page with one fault put in (the 63rd, butter that came while the last were still in the air, got by at first: the check now looks then too).
  The sounds (a whoosh, and a pat as they land) not listened to.

### Clay: pull the leaves of a curve till it is the pot (Dec 28)

"let's create a game that brings this all together with tvf.", and to the one put forward, "yes". All this: the puzzle games with no trigonometry, the comparison's second reading ("to me, I want a mental image of what is going on.   that's why we developed the tvf format."; "your mixed results comparison I think needs to consider the tower and tvf."), and draw's curve as the games carry it. A lump of clay on a wheel and a faint line round it; the clay's outline is a TVF curve, and a move is a leaf pulled out or pressed in.
`CLAY_APP`, id `clay`, after Pancakes, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **The curve is draw's.** The leaves stand at the middles of equal parts of a round, as `leafPositions` has them, and what lies between is draw's kernel in the slope (`TVF_CURVE.core.kernelSlope`, in the copied block, called and not changed). The check reckons every leaf and 96 places of the outline in angles with the kernel as a sine over a tangent: they agree within 2e-15 and 8e-15 of a board.
- **A leaf is a count and how far out it is a ratio.** A rung is as much again as the last, by 1.15 on the first floor and 1.085 above; a pull of `m` takes the leaf out 2m rungs and each neighbour in by m, so the rungs add up to what they did. A leaf may be four rungs out or in, and a pull three at the most.
- **The tower.** Levels 3 and 5 have two floors (4 then 8 leaves, 8 then 16). When the first is on its marks the leaves double, each new leaf said as rungs out from the curve the floor below gives. With none the clay does not move as they come (within 4e-15): the kernel gives back what a coarser floor had.
- **The finger is a relation**: how much of where it is lies along the leaf's ray, against where each rung would have the leaf. Across the ray counts for nothing. The clay goes there under the finger before anything is made.
- **It is not got by going nearer every pull.** A hand that only ever takes the pull that leaves the leaves least off their marks is stopped short on 55 to 60 in 100 floors of levels 1 to 3 and 93 in 100 of level 4: one pull must first make it worse. Where that hand does get through, it does so in par on all but 2 in 100.
- **The par is exact.** How much each leaf must be pulled is known but for one number added to all (pulling every leaf alike changes nothing); `least` takes the number that leaves most leaves alone. The check searches every way with one pull fewer on 127 floors and finds none. A board takes 0.02 to 0.04 ms to make; 52 different boards at level 1, 1324 in 2000 at level 2, nearly all different from there.
- **The levels** (`LV`): 4 leaves, 2 pulls; 8, 3; 4 then 8, 2 and 2 to 3; 8, 4 to 5; 8 then 16, 3 to 4 each.
- **Save as .tvf** (the menu): the clay as it lies and the line it is to meet, two curves by their leaves, a thousand to the board's side. The check gives the text to draw's reader (`TVF_CURVE.parse`, its first use by a game) and draws it with `reconstruct`: the game's outline within 6e-4 of a thousand, which is the three places written.
- **No trigonometry**: the leaves' ways are the kit's `part` of a round, the kernel is draw's in the slope, and the check that counts `Math`'s calls counts none in Clay (17 games now).
- **Checked** (part 7, "clay"): what the check's own comment lists, with a real mouse at the end. It fails on each of 11 copies of the page with one fault put in (a neighbour not pressed in; not the fewest; leaves at the parts' beginnings; the kernel given the whole of what lies between and not half; upper leaves off their rays; across the ray counting; the floor above worked too soon; a rung where two; the file's rows changed over; no glaze; a sine).
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself, only by draw's reader as the games carry it. Whether a rung of 1.15 is plain enough to the eye at a phone's size is not measured.

### Stencils: turn the holes till the light is the shape (Dec 28)

"Suggest a new game", and to the one put forward, "Yes": paper stencils one on another over a lamp, each with a hole. The light comes through only where every hole is open; turn the stencils till it is the shape of the dashed line.
`STENCIL_APP`, id `stencils`, after Clay, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Two things said before it was made are not so**, and the game's comment says it too. *The order of the turns does not matter*: they may be made in any order. And *the holes are not from draw's library of shapes*: the workers that make the boards cannot reach it, so a hole is 24 leaves on a ladder of ratios (1.135 a rung), with draw's kernel between them, as Clay's outline is.
- **Geared**: a stencil turned takes the next one in the other way by as much; the innermost turns alone. So any board is done in a turn a stencil, from the outside in. To do it in fewer one must see which of a hole's look-alike places (one that looks the same three times in a round is right in three) spares a turn: 18 in 100 boards of level 1 are so, 71 of level 2, 90 and more from level 3.
- **Whole numbers**: a turn is so many of twelve notches, two leaves to a notch, so the light at each leaf is the lowest rung of all the holes there. Done is when those are the ones wanted. The maker goes through every way the stencils can lie (1728 with three, 20736 with four): the light wanted must come just where the look-alikes make it, so that no stencil is idle, and no other light may be within three rungs of it. That takes 0.5 to 30 ms a board in the middle, 185 at the most seen, on a worker.
- **The par is exact**: each stencil once at the most, and by how much follows from the outermost in. The check finds the same by its own going through of every way, a turn farther at a time, on 129 boards.
- **The levels** (`LV`): 2 stencils, 1 to 2 turns; 3, 2 to 3; 3 with more look-alikes; 4, 3 to 4; 4 with only look-alikes.
- **The finger is a relation**: where it is about the middle against where it took the rim; the notch most along that. How far from the middle it is counts for nothing. The rims are 0.085, 0.057 or 0.043 of the board broad with two, three or four stencils: 17 px on a phone 390 wide with four, which is not much.
- **The light under the finger** is 96 places round, each the nearest in of up to four edges read between two places: nothing to wait for.
- **`LEAF_KIT`**: Clay's leaves' ways and kernel weights, moved out so that both games share one copy. Clay's check passes as before.
- **Save as .tvf** (the menu): every hole as it lies, 48 leaves each. Twice the game's 24, for the way out as a curve of 24 makes, as places across and down, a curve a wave finer; with 48 draw's reader and `reconstruct` give the game's edge within 7e-4 of a thousand.
- **No trigonometry**: 18 games now ask `Math` for none.
- **Checked** (part 7, "stencils"): what the check's own comment lists, with a real mouse at the end; the edges it reckons in angles (within 2e-15).  It fails on each of 12 copies of the page with one fault put in (no gear; geared the same way; not the fewest; an idle stencil let by; a leaf a notch; the light the farthest out; turned the wrong way in the picture; the finger not against where it took the rim; the rims in the wrong order; the file not turned; no glow; a sine).
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself.

### Halfway: find the shares that make the blend (Dec 28)

"TVf is good for morphing", and to the game put forward on that, "yes": two to four shapes at the corners and in the middle a blend of them, so many parts of each. A dashed line shows the blend wanted; pull the middle towards a corner and it takes on more of that shape.
`HALFWAY_APP`, id `halfway`, after Stencils, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **A blend is the leaves' blend**, leaf with leaf, by the shares: 24 leaves a shape, each so far out, a whole number of the shapes' own measure, and draw's kernel between them (`LEAF_KIT`). The check reckons the corners' edges, the blend's and the blend wanted in angles, with the kernel as a sine over a tangent: within 2e-15 of a board.
- **Shares are whole parts** (4, 5, 6, 6 and 8 by level). A move gives one shape so many more, a part at a time from whichever of the others has the most then, the first round from it of two with as much: a pull towards one corner is paid for by the richest.
- **Two puzzles in one.** *Reading the recipe*: the wanted shares are not shown, only the dashed line. And *paying for it*: a hand that knows the shares and gives each shape what it lacks takes more than par on 116 of 205 boards (none at level 1, nearly all with four shapes), for what it gives one it takes from another that was right.
- **Never more moves than shapes but one.** A move can set one share right and no more; going through every sharing shows nothing is farther than that (two shapes: 1; three: 2; four: 3). The levels ask for just so many, so a guess that is wrong costs a move and a star. (The first draft asked for three and four moves with three shapes, which no board has, and its maker never came back.)
- **Can a near miss be told?** This was to be looked into before it was made. The maker goes through every sharing and throws a board away if any other blend is within 9 of the shapes' measure of the one wanted, summed over the 24 leaves: at the least 0.003 of the board a leaf in the mean, about a pixel on a phone, and more where the shapes differ. The shapes themselves must be 74 to 90 apart. That is the maker's promise; no eye has judged it.
- **The finger is a relation**: from where it took the middle to where it is, how much lies along the way to each corner; a part for each 0.05 of the board.
- **The colour is a hint**: the blend is painted in the corners' colours blended by the shares. The dashed line has no colour.
- **Save as .tvf** (the menu): the corners where they lie, the blend as it is and the blend wanted, 48 leaves each; draw's reader and `reconstruct` give the game's edges within 8e-4 of a thousand.
- **No trigonometry**: 19 games now ask `Math` for none. A board takes 0.1 to 4 ms to make, 20 at the most seen.
- **Checked** (part 7, "halfway"): what the check's own comment lists, with a real mouse at the end. It fails on each of 11 copies of the page with one fault put in (parts from the poorest; the last of two with as much; a near blend let by; a blend not by the shares; the corners the other way round; across the way counting, which got by at first: the check now pulls to the side as well; a part for half a step; more than the others have; the saved blend small; never setting; a sine).
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself.

### Snowflake: snip the folded paper till it opens as the flake (Dec 28)

"suggest another new game we could create", and to the one put forward, "yes, build Snowflake": a round of paper folded to a wedge, and beside it the paper opened. A dashed line shows the flake wanted; snip the wedge at its marks, at the rim or on a fold or at the tip, in as few snips as par.
`FLAKE_APP`, id `snowflake`, after Halfway, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **A fold is a count of a round.** The flake is the same 6, 4, 3 or 2 times round, and turned over in every other part, so the wedge is one part in 12, 8, 6 or 4: 4, 6, 8 or 12 leaves of the rim's 48. Fewer folds are the harder boards: a longer rim to read.
- **A snip at the rim is a V**: so many rungs in at its leaf (1 to 3) and one less a leaf to either side. The check reckons the opened paper itself: every snip set down in every part of the whole round, turned over in every other, and the wedge read off it. (A first draft had a snip by a fold take more for its copy beyond the fold. It cannot: the copy is always farther from every leaf of the wedge than the snip. Two faults put into that code got by the check, which is how it was found, and the code is gone.)
- **Fewer snips than notches.** On 178 of 205 boards a snip for each leaf that is in would be more than par: a deep snip takes its neighbours with it. Par is the fewest, found by trying; the check tries every set of one fewer on 181 boards itself.
- **A hole is on a fold or at the tip**: two places on each fold and the tip, none, small or big. On a fold it opens as a diamond in every part; at the tip as one shape of twice as many corners as the paper has parts.
- **Paper cannot be put back**: a snip too deep or a hole too big spoils the board, and ↶ mends it. The order of the snips does not matter.
- **Do the copies meet without gaps or seams?** This was to be looked into before it was made. The rim is not sewn of copies: it is one curve of 48 leaves through draw's kernel, and the copying is of the leaves' rungs, so there is nowhere for a seam to be; the check finds every part the same. A hole is a whole shape lying across its fold, not two halves. At the least 0.0064 of the board lies between any hole and the next, the tip's or the rim.
- **Where it differs from what was put forward**: "small or deep" is three depths at the rim and two sizes of hole; the wedge "by its leaves" is the rim alone, the folds being straight; a snip's two sides are always alike.
- **Save as .tvf** (the menu): the rim by 96 leaves, and the holes as draw's reader now takes them: each shape once (`#meta original`) and where it is drawn (`#meta copies`, a middle and a pair each). `TVF_CURVE.parse` gives the rim back within 7e-4 of a thousand and each hole within 4e-4.
- **The lit rim alone**: when the flake is made its rim lights, not its holes: so broad a line closed the small ones (the check's picture found it).
- **No trigonometry**: 20 games now ask `Math` for none. A board takes under a millisecond to make.
- **Checked** (part 7, "snowflake"): what the check's own comment lists, with a real mouse at the end. It fails on each of 12 copies of the page with one fault put in (a snip that takes no neighbours; a par that is not the fewest; parts not turned over; holes on one fold only; holes in one part only, on which the check stops at an error; a finger no deeper for sliding; never sliding off; never spoilt; holes not asked for; holes written out in the file; the lit line over the holes; a snip not kept).
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself. The marks are 0.06 of the board apart at the least, which may be close for a thumb on a phone.

### Broad strokes: at which scale does the shape lie (Dec 28)

"suggest another new game we could create", and to the one put forward, "yes": a shape with three rings of handles round it, 4 big, 8 middle and 16 small, and a dashed line for the shape wanted. A big handle moves a quarter of the shape, a small one its own bit of the edge; make the shape in as few pulls as par.
`STROKES_APP`, id `strokes`, after Snowflake, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **It is the tower of a TVF curve**: a curve of 4 leaves, one of 8 and one of 16, each read by draw's kernel at the 16 fine places and added there. The check reckons what every handle weighs in angles (within 6e-16 of the game's), and finds a coarse leaf to be its own curve refined twice (within 5e-16): pulling a big handle is what refining makes of pulling a coarse leaf.
- **A coarse swell rings**: it is not a plain bump. A big handle pulled out lifts its quarter and dips the edge a little farther round on either side (a tenth as much at the most), as the kernel does. That is part of what is to be read.
- **A pull is one move however far**, two steps either way at the most. Nothing spoils; a pull back costs a move, ↶ nothing.
- **The boards**: two pulls of two rings at level 1 to five of three rings at level 5 (the first two levels have the big and middle rings only). The handles of an answer are of two rungs at the least, and from level 2 one lies over another, so that one place is to be read at two scales.
- **Par is the fewest**: the check tries every setting of fewer handles of all the rings itself on 167 boards (every one to par 4, three of par 5). The maker's own test for fewer (`fewer`) threw no board away in what was tried: with so few pulls and whole steps, a shape seems to be said one way only. It stays as the proof, and the check holds it to small cases.
- **Where the handles stand is how they are set**: a handle rides its track out and in as it is pulled, and the arc at its ring shows the part of the round it holds. No numbers.
- **Save as .tvf** (the menu). *This was to be looked into before it was made*: a file holds a curve's leaves and not its handles (its rows' "rung" is a scale of the numbers, not a level of detail). So the tower is saved as the shape so far at each rung: 8 leaves for the first, 16 for the first two, 32 for all three. `TVF_CURVE.parse` and `reconstruct` give each back within 7e-4 of a thousand.
- **No trigonometry**: 21 games now ask `Math` for none. The maker is given the kit's pairs (as `PEG_CORE`'s games are) and makes the kernel of them. A board takes under 7 ms to make.
- **Checked** (part 7, "strokes"): what the check's own comment lists, with a real mouse at the end. It fails on each of 11 copies of the page with one fault put in (a coarse handle weighing as a narrower one; leaves not at the middles of their parts; the maker's test for fewer blind; answers of one rung; none over another; a finger across the way counting; no limit to a pull; a handle that stays where it was; a ring that is not there taking a pull; the saved rungs not added up; never done), and the no-trigonometry check on a twelfth, with a sine.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself. Whether an eye can tell a middle pull from two small ones side by side by the dashed line alone is not known; the held finger shows it.

### Potato print: one stamp, pressed till the picture is made (Dec 28)

"suggest another new game we could create", and to the one put forward, "yes, build Potato print": a stamp shown in the corner and a sheet with a dashed line, the picture wanted: the stamp pressed a few times, the presses over one another. Press it at a dot, turned the way the finger slides; make the picture in as few presses as par.
`PRINT_APP`, id `print`, after Broad strokes, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Can "the picture is made" be decided exactly?** This was to be looked into before it was made. It can: what a press inks is kept as squares of the board, 96 a side, a square being inked when its middle lies within the stamp; the picture is made when the squares inked are the squares wanted. So another set of presses to the same ink counts, and a press a dot off does not. The check reckons the squares another way, in angles (a square's middle nearer the stamp's middle than its side on that bearing): none wrong of 110,377 clear of an edge.
- **Par is the fewest**, found by trying every set of the presses that lie within the picture; the check tries them itself on all 60 of its boards.
- **Few presses fit.** Of the 100 to 200 a board has (25 dots, 4 to 8 turns), 2 to 9 lie within the line, the answer's among them: the levels ask for 0, 1, 2, 2 and 3 more than par. So the puzzle is less which of many coverings is the cheapest than finding the presses that fit at all: seeing the stamp in the picture.
- **Each press of an answer** lies over another and inks 40 squares at the least that no other does (44 the least seen), and none is at the dot by the corner where the stamp is shown.
- **The turn is the one most along the slide**: of the stamp's turns, the pair with the most of the slide along it. A slide of less than 0.03 of the board presses nothing.
- **Drawn rounded, reckoned sharp**: the stamp is drawn from draw's reader, which rounds its corners; the squares are reckoned from the corners as they are. A corner's tip is so inked a hair beyond what is drawn. The check's picture test keeps 0.03 of the board clear of every edge for that.
- **Save as .tvf** (the menu): the stamp once (`#meta original`, its corners) and the presses (`#meta copies`, a place and a pair each). `TVF_CURVE.parse` gives every press back within 2e-4 of a thousand of where the game draws it.
- **Where it differs from what was put forward**: the stamp is "one curve by its leaves" only by way of draw's reader: it is said by its corners, as a shape said once must be in a file. "Rounder stamps first" is not so: the early stamps have fewer corners and fewer turns.
- **No trigonometry**: 22 games now ask `Math` for none. A board takes 10 to 90 ms to make (250 the most seen), on a worker.
- **Checked** (part 7, "print"): what the check's own comment lists, with a real mouse at the end. It fails on each of 11 copies of the page with one fault put in (turns the other way round; squares asked at their corners; presses with nothing of their own; presses outside the picture counted as fitting; never spoilt; done only by the answer's own presses in order; a press of nothing new counting; any slide turning; the turn one on; the stamp drawn unturned; the file with every press written out). A twelfth got by: the maker not asking whether fewer presses would do. Of the boards tried none then had a fewer way, since every press of an answer must ink squares of its own; so on those 60 it is the check's own trying that shows par to be the fewest, and the maker's test is a guard not seen to act.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself. Whether sliding to turn is easy for a thumb is not known.

### Folding rule: bend the joints till the rule lies over every pin (Dec 28)

"suggest another new game we could create", and to the one put forward, "yes, build Folding rule": a carpenter's folding rule of six to ten sticks, lying straight from its fixed end, and a few pins. Bend a joint and all the rule beyond it swings round; lay the rule over every pin in as few bends as par.
`RULE_APP`, id `rule`, after Potato print, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **Can "over a pin" be decided exactly?** This was to be looked into before it was made. It can: a joint is bent by quarters of a round (level 1) or sixths, so every joint lies on a point of a lattice, counted in two whole numbers, and a pin is such a point; the rule is over it when a joint or the far end is that very point. The check reckons the rule in angles and a pin as under it within a thousandth of a stick: the two agree on 8,200 rules bent every which way.
- **A stick's middle does not count**: only joints and the far end touch a pin. (Sticks pass between lattice points, so there is nothing for a middle to graze.)
- **A move acts on all that follows it**, and a bend is one move however far: a quarter either way, or a sixth or two sixths. Bent straight again is a move; ↶ is not.
- **Off the board is spoilt**, and ↶ mends it: a bend near the fixed end can swing the rule out. An answer's bends are kept in an order that stays on the board after each (the far joints first where that will do), since a board that plays itself bends them so; a board with no such order is thrown away.
- **Par is the fewest**, by trying every setting of fewer joints; the check tries them itself on all 205 of its boards. There are 2 to 8 settings of par bends on a board in the mean, and any of them is done.
- **Sliding picks the bend**: of the ways the next stick can point, the one most along the slide from where the finger took the joint; at a joint that has swung, the ways are counted from the stick before it.
- **Save as .tvf** (the menu): the stick once (`#meta original`) and every stick a copy at its joint, with the pair that sizes and turns it, each pair the one before multiplied by its joint's. `TVF_CURVE.parse` gives each back within 4e-4 of a thousand, lying from joint to joint.
- **Where it differs from what was put forward**: the angles are few (a quarter; one or two sixths), not "a few set angles" of any size, so that the lattice holds; the rule may not lie over itself in an answer, though a player's may.
- **No trigonometry**: 23 games now ask `Math` for none. A board takes under 10 ms to make.
- **Checked** (part 7, "rule"): what the check's own comment lists, with a real mouse at the end. It fails on each of 12 copies of the page with one fault put in (the rule beyond a joint not swung; the sixths' ways wrong; a par that is not the fewest; the fewest counted off the board; an answer in any order; a pin under the rule at first; never spoilt; done only by the answer's own bends; the slide read from the first stick, which got by at first: the check now bends the last joint but one and tries the last; any slide bending; the ends taken as joints; the sticks drawn each by its own joint's pair alone), and the no-trigonometry check on a thirteenth, with a cosine.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to; the saved file not opened in draw itself. With ten sticks the joints are 0.076 of the board apart, which may be close for a thumb.

### Baker's fold: fold the dough till every raisin is home (Dec 28)

"suggest games from the read write claims paper such as bakers fold", and to the one put forward, "yes, build Baker's fold": a slab of dough seen from the side with two or three raisins in it, each of its own colour, and a ring of that colour where each is to come. A fold stretches the slab to twice as long and half as high and lays the far half on the near one. Bring every raisin to its ring in as few folds as par.
`FOLD_APP`, id `bakersfold`, after Folding rule, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **From the paper** (wander's `papers/reads-and-writes.md` §5, "The handover": "This is the baker's fold: stretch, fold, and the slab is a slab again, even, ready for the next"; and "the step is the baker's map, spreading one number and drawing in the other"). The game is that map and no more of the paper: nothing of the ratio's own chart (s to 2s/(1 − s²)), the nexus or the density is in it. The slab is even, as the weight is.
- **Can a fold be done in whole numbers?** This was to be looked into before it was made. It can: the slab is 8 squares by 8, and a fold takes which half a square is in (the first bit of how far along) to the head of how far up, and the last bit of how far up (the upper or the lower of two rows that come to lie in one) to the tail of how far along. Six bits round a ring, moved one on; no bit is lost. The check does the fold on the real slab, a square's middle stretched and laid over, and reads off the square: the same for all 64 squares and all four folds.
- **Four folds**: along the slab or up it; the far half cut and laid on as it is, or folded over (turned end for end, upside down: both numbers taken from 7). A fold up the slab undoes the fold along it of the same kind. Cut and laid on six times is as before; folded over, seven.
- **Not as many layings as rows of folds**: rows of 1 to 5 folds make 4, 11, 27, 63 and 145 different layings of the slab, since a fold and its undoing cancel. A board has 1.6 to 3.3 answers of par folds in the mean.
- **The pads**: a fold is made at a pad under the slab, a small picture of how the halves will lie, the far half marked at a corner. A finger held on a pad shows the fold going, and taken off the pad it goes back. This is the first of these games played at pads and not on the thing itself: a slide on the slab could not say cut or folded over.
- **Where it differs from what was put forward**: a move was to "keep one half, the near half or the far half". The baker's map keeps both, and which half a raisin is in is the bit that moves; the choices are the fold's direction and whether the far half is turned. Each raisin has a ring of its own, not one line for a marked raisin.
- **No .tvf**: there is no curve in it to save.
- **No trigonometry**: 24 games now ask `Math` for none. The turn of the half that is folded over is drawn with a pair. A board takes under a tenth of a millisecond to make.
- **Checked** (part 7, "bakersfold"): what the check's own comment lists, with a real mouse at the end. It fails on each of 12 copies of the page with one fault put in (the bit that comes back lost; the half not carried; folded over but not upside down; folded over but not end for end; a fold up the slab the same as along it; a par that is not the fewest; a raisin home at first; the fold over drawn as cut and laid on; a held pad making the fold; a fold let go that never goes back; pads everywhere; never done), and the no-trigonometry check on a thirteenth, with a sine.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to. Whether the pads' small pictures say enough is not known; the held fold is what shows it.

### Odometer: turn the rings till every hand is on its mark (Dec 28)

"suggest games from the read write claims paper such as bakers fold", and of the third put forward, "build Odometer next": a row of two to four rings, each a dial with three to six places and a hand, and on each a place ringed where its hand is to stand. A turn moves one ring on by one or back by one; a ring that crosses its notch moves the ring after it one the same way, and so down the row. Bring every hand to its mark in as few turns as par.
`ODO_APP`, id `odometer`, after Baker's fold, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **From the paper** (wander's `papers/reads-and-writes.md` §5: "A row of rings, each moved on by one when the one before it crosses, is one bigger ring, whose own crossings none in the row holds; so there is no last keeper"). The game is that row and no more of the paper: the last ring's crossings move nothing, so the row is one ring of as many places as the rings' counts multiplied (12 to 360), and a turn of ring i is a step of the counts before it multiplied.
- **Whole numbers**: the game carries ring by ring; the check reckons the row as one number and a turn as an addition round the whole count, and the two agree on all 5,496 turns of every row of every level.
- **Carrying is the puzzle**: past the first level a board is only kept if its par beats turning each ring by itself the shorter way round, by 1 turn at levels 2 and 3 and by 2 at levels 4 and 5. On the 105 boards the check tries, carrying saves 131 turns in all.
- **The rings' counts differ** (3 and 4; 4, 3, 4; 4, 5, 3; 5, 4, 3, 4; 5, 6, 4, 3), so a ring's worth is not a power of one number and has to be seen on the dials.
- **How far apart rows can be**: the farthest two rows of a level are 3, 4, 5, 6 and 7 turns apart; pars are 2, 3, 3, 4, 5.
- **Boards are slow to find at levels 4 and 5**: about 70 tries and 11 to 14 ms each, since most pairs of rows are not exactly par apart or save too little. Level 1 has only some 50 different boards.
- **The pads**, as in Baker's fold: two under each ring, the right one on and the left one back. A finger held on a pad leans the hand; let go on it and the turn is made. A carry is drawn going down the row a ring at a time, each hand the way it was turned.
- **Where it differs from what was put forward**: nothing but the pads; "you may turn any ring but its carries still fall on the ones after it" is as built.
- **No .tvf**: there is no curve in it to save.
- **No trigonometry**: 25 games now ask `Math` for none. The hands and dots are placed with the kit's pairs; the check places them by an angle and finds them there.
- **Checked** (part 7, "odometer"): what the check's own comment lists, with a real mouse at the end. It fails on each of 11 copies of the page with one fault put in (a carry that stops after one ring; a ring turned back through its notch left at 0; the carry going the other way; a par that is not the fewest; boards where carrying saves nothing; a held pad making the turn; a held pad not leaning the hand; hands coming back round the long way; every carried ring drawn moving at once; pads everywhere; never done), and the no-trigonometry check on a twelfth, with a cosine. A thirteenth copy, with no carrying at all, makes no board, since none then beats turning ring by ring: its page hangs and the check does not finish.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to.

### Balances: carry the piles till the path ends at the marked slot (Dec 28)

"suggest games from the read write claims paper such as bakers fold", and of the second put forward, "build Balances next": a row of four or eight slots with piles of blocks in some, and over it a tree of balances, the top one weighing half the row against the other half, down to pairs of slots. All tip at once, and a gold path runs down the side each tips to. Carry piles, one at a time, each to an empty slot, till the path ends at the marked slot, in as few carries as par.
`BAL_APP`, id `balances`, after Odometer, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **From the paper** (wander's `papers/reads-and-writes.md` §5, "One write, two routes": "K − 1 balances in a tree. With the paint in the slots, all of them tip at once, and the write is the path down them"). The tree and the path are the paper's. The paper's paint is one place and its balances weigh spans of equal weight; the piles, the carrying and the one-pile-a-slot rule are the game's. Nothing of the other route (the read at K = 2 handed over) is in it, so it does not show the two routes agreeing.
- **Where it differs from what was put forward**: "pour so the path ends at the marked slot". Pouring was dropped: pouring into the marked slot alone always does it, which is no puzzle. A slot holds one pile, and a pile is carried whole to an empty slot, so the marked slot has to out-weigh its neighbour, its pair the next pair and its half the other half with the piles there are.
- **A level balance ends the path** at no slot; an empty marked slot can never be the path's end, since its pair would tip away or be level.
- **How many carries**: no row tried is more than 3 carries from its mark, at any level, so pars are 1, 2, 2, 3, 3; the levels differ by the slots (4, then 8) and the piles (3 to 7, with a single empty slot at level 5, where a pile often has to be moved out of the way first).
- **Level 1 has only 24 different boards**.
- **Played on the thing itself**: down on a pile, slid over an empty slot, let go. Held, the pile stands lifted over the slot it would go to and no balance tips; let go, it flies over and the balances tip after it lands.
- **No .tvf**: there is no curve in it to save.
- **No trigonometry**: 26 games now ask `Math` for none. A beam's tilt is a rise over a run.
- **Checked** (part 7, "balances"): what the check's own comment lists, with a real mouse at the end. It fails on each of 12 copies of the page with one fault put in (a balance tipping to the lighter side; a level balance going on to the left; a balance leaving a slot out of what it weighs; the path going down the lighter side; a pile carried onto a pile; a par that is not the fewest, two ways; a held pile making the carry; the balances tipping before the pile lands; beams drawn with the heavy end up; a full slot taking a pile; never done), and the no-trigonometry check on a thirteenth, with a sine. A fourteenth copy, where a carried pile is left behind as well, does not finish: its page hangs making boards.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to. Whether counting blocks by eye across half a row is pleasant at level 5 is not known.

### Sieve: roll rings along the row till every hollow is written on (Dec 28)

"suggest games from the read write claims paper such as bakers fold", and of the fourth put forward, "build Sieve next": a row of ten to eighteen places, a gem on those to be kept clear and a hollow on the others. A ring is begun at a place and rolled to the end of the row, and writes on every place it comes round to. Write on every hollow and on no gem, with as few rings as par.
`SIEVE_APP`, id `sieve`, after Balances, on `PEEK_KIT`. The game's own comment, over the app, says how it goes; this is what was measured and what to mind.
- **From the paper** (wander's `papers/reads-and-writes.md` §5, "What the rings write" and "The tie"): a ring rolled along the row, writing on the place under it each time it is at its join. The check runs the paper's own sieve through the game's rings: rings of 2, 3, 5 and 7 places, each begun at twice its size, leave clear just the primes under 50.
- **Where it differs from what was put forward, and from the paper**: "A move begins a ring at the first place nothing is written on". Built so, nothing is chosen: the first hollow not yet written on is always the next ring, and the game plays itself. So a ring may begin anywhere and be of any size from two places up (down at the place it begins, slid to the place it first comes round to). The clear places are then whatever the board says, not the primes, and a ring writes on the place it begins at, which the paper's does not.
- **A ring comes round once at least**: the place after its first is on the row. Otherwise one-place rings would mop up what is left.
- **A gem written on spoils the board** till the ring is taken back with ↶.
- **How the fewest are found**: the first hollow still to be written has to be written by some ring, and of the rings of one size through it the one begun farthest back that keeps clear writes the most, so only those are tried. The check tries every set of fewer rings that keep clear, on 40 boards, and a node test did the same on 125.
- **Boards**: 10, 12, 14, 16 and 18 places; pars 2, 3, 3, 4, 4; at least 3, 3, 4, 4, 5 places kept clear. Under a fifth of a millisecond to make.
- **Ink**: each ring has its own colour; a place written on twice shows the second ring's dab under it, which is the paper's "a place's arithmetic is its list of ties" as a picture.
- **No .tvf**: there is no curve in it to save.
- **No trigonometry**: 27 games now ask `Math` for none. The rolling ring's own mark is placed with the kit's pairs.
- **Checked** (part 7, "sieve"): what the check's own comment lists, with a real mouse at the end. It fails on each of 12 copies of the page with one fault put in (a stride one place too long; a ring stopping short of the row's end; rings that never come round; rings of one place; a par that is not the fewest; too few places kept clear; a gem written on not spoiling; a held ring made; places inked before the ring comes to them; a ring begun by sliding back along the row; the rolling ring's mark up where it should be down; never done), and the no-trigonometry check on a thirteenth, with a tangent. A fourteenth copy, where a ring does not write on the place it begins at, does not finish: its page hangs making boards.
- **Not done**: nobody played it by hand, on a phone or otherwise; the sounds not listened to. A place is a twentieth of the board wide at level 5, which may be small for a finger.

### A firework when a puzzle is solved (Dec 30)
"add a firework when a puzzle is solved".
- **One for every puzzle**: `BOARD_KIT.firework(wait)`, called where a game finds itself solved by the player. Three shells go up from that board and
  burst over it, red, blue and gold, in 2.9 s. `wait` puts it off (Rill's, till the water has come to the last garden).
- **The pieces are laid for the game**: `firework.on(app)` puts them after whatever the app's `cellItems` gives, on the one board, while they last (the
  kind `fwBit`). It is given in one place, below `FIELD_APPS`: every game on `PEEK_KIT` (by its `_puzzle`), and by name 3D Tetris' puzzles, Soma,
  Minesweeper, Pipes, Infinity loop, Flow, Netslide, Roll the ball, Unblock me, Sokoban, the tilt maze, Lights Out, the block builder, Nonograms, Sudoku,
  Hashi, marble run, Bell pond, Rill, Burning glass and Rubber band (each time a board there is done on fewer pegs). Fifty games. A new puzzle on
  `PEEK_KIT` has it; another is added to that list and calls it at its end.
- **None on boards no one plays**: they solve themselves over and over.
- It is the look alone, and nothing is stepped: each grain is worked out from the time since, slowed by the air and falling, a smaller one behind it. No
  trigonometry (a point in a ball, made one long).
- The first was too faint and too high, and was seen over the next board; so the grains are larger and the shells low, over the near half.
- Probed: Crackle and Stargazer solved through their own `play`, and the firework called by hand in seven others; 313 pieces at most, 0.03 ms to work out,
  none left after 2.9 s; looked at on 1280 and 390 px. The other games' own endings were not played, nor the smoke test run.
- **Its sound** (Dec 31: "yes", to "Shall I give the firework a sound that follows each game's Sound setting?"; `fireSound`): a whistle as each shell climbs, a thump and a rush as it
  bursts and a crackle after, laid on the audio clock at the times the shells are drawn at. It asks the game's own menu, which says `Sound: on` or `Sound: off` whichever way the game keeps
  its switch (`soundOn`), so a new game with a firework needs that menu line to be heard. Probed: all 91 games that have it, sounding with the switch on and silent with it off.

## No trigonometry in the games on boards (Dec 27 2026)

Tom, to "Shall I make the other puzzle games trig-free too, starting with True north?": "yes.   use this as an opportunity to do a fair comparison.
write an essay on what you learned.      Im particularly interested if it easier to conceptualize about."

- **Sixteen games ask `Math` for no trigonometric function now**: Crackle, Crease, Marbling, Panes, Plait, Mobile, Catnap, Meadow, Sidings, Pinwheels, Paint
  cube, Quicksilver, Stargazer, True north, Fair share, and Suds but for its foam's own arithmetic (3 places). 178 places became 3. Fairy lights and Pancakes had
  none. Panes' drawings are wander's and stay.
- **Fair share was the last, done by itself**: a cut is its two ends now, each a pair one long (it was their two angles); how far round the table a mouse
  sits, how the knife lies and how far the finger has gone round stay numbers, in parts of a round. Its cheeses and its answers are the same (100 of 100
  boards), it is no faster and no slower, and 1.1% longer. Its check keeps reckoning in angles and turns what it gives and takes at the door (24 places);
  it now also looks at where the first mouse sits and which way each piece goes, which two of twelve copies with a fault put in had got past.
- **Fair share's geared end reads the finger as a relation** ("yes, put the relational drag into Fair share"): where the finger is now against where
  it was at the grab is a pair, and its half-slope is what `slow` gears. A small turn moves the end as it did (within 0.4° up to 30° round); a large one
  moves it a little farther (7° more at 90°). `no-trig-comparison.md`, "Read again through the tower and TVF".
- **What a game keeps**: a way something points is a pair one long, and how two of them lie to each other is how much of the one goes along the other
  and how much across (`BOARD_KIT.turn`: `unit`, `along`, `across`, `within`, `by`, `back`, `lay`). How far something has turned, where that is the thing
  itself (Pinwheels' cogs, Stargazer's turntable, Paint cube's roll, Panes' look), stays a number and is made a pair where it is drawn (`part`, and
  `round` for the way back). A round shared out evenly is `ring(n)`; a shiver is `sway`.
- **Boards that are other boards now**: all of Crease's (a fold's direction is drawn from the disc) and all of Crackle's (the plate's rim is a square's
  pushed out); and a few of True north's (2 of 12 tried: the trial hand adds up chords, where it added angles), Catnap's (1: how far inside a shadow is a
  distance from its edge now) and Marbling's (2: a comb's way is rounded as a pair). The other ten games make the same boards to the letter.
- **Measured** (`no-trig-comparison.md`, with what was expected beforehand): pictures the same to under 0.06 of 255 on the mean and as quick; makers 35%
  faster (Catnap), 23% (Crease), 10% (Marbling), and 25% slower in True north (the other measure tries more boards: 0.4 ms a board), 22% in Crackle (other
  boards), 65% in Stargazer (`part`: 0.07 ms a board); the code 0.3% longer.
- **Checked** (part 7, "No trigonometry"): each game on `PEEK_KIT` makes three boards, plays their answers, paints, and has a finger put down and dragged
  98 times, with `Math`'s seven counted: none in sixteen games; Suds and Panes are named, and counted to show that the counting counts.
  Nothing that is no number is given to the canvas: a pair handed to `ctx.rotate` makes no error, and Marbling's comb lay level in the picture for an hour
  with every check passing. The kit's turns are set against `Math`'s. It fails on each of 16 copies with one fault put in. Each changed game's own check
  passes; those of True north, Panes and Marbling had reached in for angles in 21 places and were changed.
- **Not done**: Suds' foam; the games that are not on `PEEK_KIT` (Bell pond 23 places, Rill 16, Rubber band 13, Burning glass 2, and the older ones);
  `Math.hypot`, powers and `Math.exp` in eleven makers, which are no more the same in every browser than a sine is. Nobody played the two forms by hand.
- **The essay**: `essay-no-trig.md`.
