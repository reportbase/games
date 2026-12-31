# The field and what every game shares

Home, taps, holds and double taps, the bottom row, the rails, levels by ring, the kits, fonts, drawing and resting, speed.

Moved here from `CLAUDE.md` (12 Nov 2026), unchanged and in the order they stood there: the dated notes of what was built, with the owner's words, the names to search for in `games.html` and the numbers measured. `CLAUDE.md` keeps the rules; read this before working on this part, and add to it when you change it. A later note overrides an earlier one where they differ (several say so).

- **Pong and air hockey move freely, the board lock, the difficulty flight** (Oct 31: "pong - dont use rackets in tennis. use a paddle", "pong
  - let the user move anywhere on his side of the board", "airhockey - let the user move anywhere on his side", "double clicking a board
  should lock the board in position and set the board so it does not pan", "difficulty setting in the menu should move to a board with
  that difficulty setting"):
  - Pong's tennis theme draws the same paddle as the others (the racket went). A person's paddle goes anywhere on its half (`ROOM` 0.4
    forward of its end line, `REACH` 0.07 kept for the tests' stepping face): the finger takes it to the finger's own place along the
    table as well as across (`handAt`), ↑ ↓ move it, and let go it stays where it was left (it used to step back). Air hockey's mallet
    already went anywhere on its half; its `HAND_V` went from 5 to 9 so it keeps up with a quick finger.
  - **The board lock** (`BOARD_LOCK`, `setBoardLock`): a double tap frames the board as before and locks it there; `applyPan` then moves
    nothing for a drag that starts on that board (one finger, two, the trackpad; an app's own drag, aim or steering is still its own, asked
    first); a drag that starts on any other board or the ground pans as ever and lets the lock go (Nov 1: "don't block panning of
    non-selected boards.": `applyPan`'s `at` is the gesture's place, read through `_framedUV`; the tilt, which has none, is held). A double tap on the framed,
    square, locked board, the menu's Unlock the board (`#bBoardLock`, shown only while locked), any flight (`gotoCell`) or another app lets
    it go. Zoom, tilt, turn, the keys and the rails still work.
  - **The difficulty flight** (`flyToLevel`): the Difficulty menu item (the arcade kit's, and mini golf's) flies to the nearest board of
    its colour after each step: Easy level 1, Normal 3, Hard 5 (mini golf's four: 1, 3, 4, 5), found along the first row, which has every
    ring; no flight if the board in view is one. The smoke test (part 7, "board lock and difficulty flight") checks both with real input.
- **Rotation on a trackpad** (Oct 31: "the two finger rotation works on touch devices, not on touch pads on portable computers"): a pad's two
  fingers are wheel events, not touches, so the glass twist never reached them. WebKit's `gesturechange` carries a `rotation` (degrees,
  clockwise rising), now turned into the view's yaw about the screen's middle as the glass twist is, after the same `TWIST_DEAD`; Chrome and
  Firefox send a pad no rotation gesture at all, so Alt (Option) with a two-finger sideways scroll turns the view there (`WHEEL`'s pad
  branch, 0.25° a pixel). The smoke test (part 7, "trackpad rotation") sends the Alt scroll; WebKit's gesture events cannot be made by a test.
- **Difficulty reads Easy, Normal, Hard** (Nov 6: "The menu options for difficult should say Easy Normal  Hard.  for all applications."): every
  game's Difficulty item says `Difficulty: Easy | Normal | Hard` (`ARCADE.levelName`), as mini golf's does; "at the corner" left the label
  (the item's title still says the rings step harder, `ARCADE.FARTHER`). The smoke test's per-game level check reads the label that way.
- **No double-tap reset** (Nov 6: "remove the double click reset game option"): a double tap no longer asks "Start this game over?" or begins a
  finished board again (`gameDone` is no longer read by the field); on the board you are on in its default view it is the lock/reframe
  it was before Nov 1. The menu's Reset starts a game over. The notes of Nov 1 on a double resetting a completed board and on the
  confirmation are out of date, and so are their smoke checks, which are gone.
- **Sound starts on the first gesture** (Nov 6: "sound is broken everywhere"): the kit's audio woke only on `pointerdown`, which a phone's browser does not
  count as a gesture for sound, and the ring/silent switch muted a page that had not said it plays sound. After `ARCADE`, the first
  `pointerdown`, `pointerup`, `touchend`, `click` or `keydown` anywhere wakes `ARCADE.audio()` and plays a silent sample inside it, and
  `navigator.audioSession.type` is 'playback' (Safari 17+). Not heard here (no speakers); checked only that the context runs. Games with an
  audio engine of their own (pinball, the tanks, trick shots, air raid, Simon, Asteroids) start theirs as before.
- **A long press does not move the row; the row has an ×** (Nov 22: "Long press should not show hide the bottom browser.   Add an x to the upper left of
  the bottom browser to close."): from Oct 23 a press held and let go toggled the bottom row in every game. Both toggles are out of `turnEnd` (the plain
  hold and the hold in an app that keeps its presses); an app with `holdKeeps` (Minesweeper's flag) is still asked. The dots open the row as before, and
  `#bbClose`, a chip in the row's top band at its left, shown while the row is open, shuts it (`toggleBoardBrowser(false)`, so an app's
  `onBrowserToggle` is asked as for the dots). The notes below that say a long press toggles the row are out of date. Part 6's first check is rewritten
  for it with real input (the × at the row's upper left shuts it, a hold leaves it shut, the dots open it, a hold leaves it open; Simon; Minesweeper's
  hold on an open square does nothing) and passes.
- **No Home, and a click selects** (Nov 21: "1) remove the home page with all the applications and the home button. 2) single click should select a board
  but not move to that board.   clicking a selected board sets it as the default board in the center.    remove the double click hander to change the default
  board."):
  - **Home is gone**: `HOME_APP` (Nov 7 to Nov 21), its place in `FIELD_APPS`, `isHome`, `iconMosaic` and the empty `syncHomeButton` are out. The page reopens
    the game you were last in (`restoreLastApp`, as before Nov 7; `FIELD_APP_KEY`), and the application picker lists the games by title. Every Home note
    below is history. The `home.view` key in localStorage is left behind unread. `openApp` and the `onEnter(prev)` hook stay (the picker, any app).
  - **A click selects, a click on the selected board brings it in** (`PICKED`, `setPicked`, `window.__picked`, in `handleGroundTap`): a tap on a board you
    are not on selects it where it stands: a gold ring round it (`PICK_MARGIN`, drawn beside the framed board's red one, so only where the gutter has room:
    none in the gallery, whose prints meet), the view unmoved, its game untouched. A tap on another board moves the selection. A tap on the selected
    board frames it as the double tap used to (the heading forward, `gotoCell`, the page-load fit, the board lock, an app's `startOnDouble`). A quick tap
    after that on the board just brought in is eaten (`_broughtAt`, within `DOUBLE_TAP_MS`), so a hand that double-clicks makes no move in the game it
    arrives at. Any flight (`gotoCell`) or another app lets the selection go. A tap anywhere but on the selected board lets it go too, the board you are on included (Nov 28: "When selecting a board, reset the first click if any other board is clicked."; until then a tap the game took, on its margin or on the framed board, left it armed, and a later single click on it brought it in).
  - **A double tap goes to no other board**: the field's double is only for the board you are on (off its default position it puts it back; it takes and
    lets go the lock; chess's hint). Two quick clicks on another board are a select and a bring-in, so they still arrive, by clicks and not by the pair's
    timing. The notes below that say only a double tap goes to another board, or that a single tap does nothing, are out of date.
  - The smoke test (part 1, "no home, a click selects") checks no Home app or chip, the picker a row an app, the last game reopened, and real clicks:
    one selecting a neighbour with the view unmoved, one moving the selection, one on the selected board bringing it in.
- **Home: every game a board, and the page opens on it** (Nov 7: "how about a home page, that shows all games as a board"): `HOME_APP`, id `home`,
  before the gallery in `FIELD_APPS`. Each game is one board: its own little board drawn big (the picture the application picker and the bottom row
  draw, `drawIcon`; chess's the opening position as the picker draws it) on a mat in a hue of its own (the golden angle round the list, so neighbours
  never match), its name along the foot, fitted to the width (`paint`, the photo tier as Missile Command's sky: 512 px from a board `HI_PX` 300 across,
  else 256, `PIC` keeps 160). The games are sorted by title (`order`: plain alphabetical, 2048 before 3D Tetris, `NAMES` fixing the four the picker's
  rule leaves run together or wrongly cased: Air hockey, Whack-a-mole, Pac-Man, 3D Tetris), eight across (`COLS`), row after row from the corner
  (`slotAt`: a column and row through the field's wrap); **read left to right and top to bottom, as the photo gallery's pages are, and the block
  repeats over the whole field so no board is bare** (see the Nov 7 note below: the first game is the corner board, top left of its block). A new
  game appears by being in `FIELD_APPS`; nothing is registered with Home. Nothing here plays, so the field rests; a board too small for its picture
  is its game's hue (`cellGrid`).
  - **Opening a game**: a tap on the framed board (`onCellTap`), a double tap on any board (`startOnDouble`, after the field has framed it) or the
    menu's Open the game on this board open it on its FIRST board, the corner (`openGame`, `openApp(a, [0, 0])`), where its levels begin. `openApp` is
    now the one way in for the application picker too (it was the picker's click handler: `setFieldApp`, `syncAppSelect`, the gallery asking for something
    to show); an `at` takes the view to a board after, settled at once.
  - **The page opens on Home**, framed on the game you were last in: `restoreLastApp` used to reopen that game; it now opens Home
    (`rememberLast(name)`), and `setFieldApp` calls the arriving app's new `onEnter(prev)` hook, which takes Home's view to the board of the game just
    left (from the picker or the menu) or of the remembered one (the page's start; none at a first visit, the corner board). `FIELD_APP_KEY` still holds the
    last GAME (Home, `isHome`, never overwrites it). Home is first in the picker (`_appsByTitle`), with a thumbnail of its own (`iconMosaic`, since the
    picker asks every app's `drawIcon` for the board at (3, 5)). A page that names its game (`?app=`, a share link, a file or bucket) opens that, as ever.
    To go back to opening the last game itself, `restoreLastApp` is the one place.
  - The tilt maze, pinball and Levels had no `drawIcon` (their picker thumbnails and bottom-row tiles were flat or blank, and their boards here would
    have been): each has a small one now (a maze with its holes, ring and marble; a table with bumpers, flippers and ball; the corner's rings round a body).
  - The smoke test (end of part 1) checks every game on one board each in the picker's order and nothing past the block or the wrap, the names, a picture
    for each of eight games (both sizes, painted: colours on the board and a name at the foot) and none past the block, `restoreLastApp` (named: nothing;
    else Home, framed on the golf slot, the last game still mini golf), the application picker (Home first, one row an app, Home from chess framed on
    chess's board), a real click on the framed Tetris board opening Tetris on (0, 0), and a double tap opening Sudoku there. The test harness opens
    `games.html?app=chess` (the page's old opening, so every check begins where it did), and the My holes reload check names `?app=minigolf` (a plain reload
    used to reopen the last game).
- **Home sorted by title, read like the gallery, and steady** (Nov 7: "the home page should be sorted by game title.    the home page should be
  arranged like photo gallary, where the pages are arranged left to right and top to bottom.    the home page has draw problems sometimes if flashes."):
  - **Sorted by title** (`order`): `localeCompare` with `numeric: true` put 3D Tetris (3) before 2048; it is plain alphabetical now (`sensitivity: 'base'`,
    the id breaking a tie), so the block starts 2048, 3D Tetris, Air hockey, Air raid, Asteroids, Ataxx, Bejeweled, Bomberman.
  - **Left to right, top to bottom** (`slotAt`, `slotOf`): the field numbers a board's column and row UP the screen's left and far side (the gallery's
    pages go right and down by FALLING numbers, `pick`: −(row + col)), so Home read right to left and bottom to top, Chess's neighbour Checkers on its
    right. A game's place across is now minus its column's distance from the corner (`fold`) and its place down minus its row's: the first game is the corner
    board (0, 0), the block runs right and down through the field's wrap (the second game is board 9,999, the ninth 0, 9,999), and `slotOf` gives the
    board's own wrapped, never negative column and row (`onEnter` flies there). Tab steps right, so it steps to the next game by title.
  - **Every board has a game** (Nov 7: "your screen shot for home shows the games on the bottom browser.     keep them in the main viewer.    all boards
    should have  a game, don't leave empty boards.  see photo gallary."): I had left the field past the 8 × 8 block bare, so a zoomed-out view showed the block's
    far row along the bottom edge of the screen like a strip, and the user took it for the bottom row (Home's bottom row is empty: the games are boards,
    not tiles in it). The block now repeats over the whole field, as the gallery's prints do: a board's game is its place in the block (`slotAt`: minus
    its column and minus its row, modulo the block's side `cols`), the 64 cells holding the 58 games in order and the last six taking the first six again
    (game number modulo the count). The side is the smallest of 8, 10, 16, 20, 25, 40, 50, 80, 100 that holds every game, always a divisor of the
    field's side (10,000), so a board's wrapped number and its raw one give the same game and the repeat has no seam at the field's wrap. The far field's
    texture is the same block (`fabricRepeat` the side, `fabricCellAt` each cell its game's mat colour, which is what a board too small for its picture is),
    so a board keeps its colour from its picture to the horizon (the texture's cell is the world's column and row modulo the block). `slotOf` is a game's
    first block's board, where `onEnter` flies. Looked at in screenshots at three zooms: every board a picture with its name, rows reading left to right,
    no hole counted and none declined (82 pictures, 52 MB of textures).
  - **Why it flashed** (found by reading the photo tier and tracing frames): (1) the field counted every board that wanted a picture and drew none as a
    HOLE in the ground (`_photoHoles`), which makes the fabric draw all the way in (`uNear`) and stops the field resting; Home's boards past its block
    (and any whose picture was past the frame's budget) counted, 587 frames of 618 while panning, and the fabric's edge switched with the boards in view.
    An app that says `photoHolesOk` fills such a board itself (`cellGrid`, real geometry), so it is no hole: Home says it (0 hole frames of 586 now).
    (2) A picture waiting on the frame's build budget showed its flat hue for a frame or more, then jumped: an app's `photoUrgentPx` (default 120
    with `photoFullAtOnce`) is the size from which a board never waits; Home says 0, so none does, and `photoFullAtOnce` too, so no small copy is
    sharpened later. (3) A picture was made again whenever its texture was (a mesh let go after 600 unused frames, a board crossing 300 px taking the
    other key), and some games' `drawIcon` shows what is happening now (a table's reel, a board's live game), so a board could come back as another
    picture: the icon is drawn once, about 400 px, and kept (`iconOf`), the small picture is kept too (`lowOf`), and both are made ahead in the browser's
    idle time from the page's start, a game a turn (`warm`), so the first sight of the whole field is only texture uploads. Not seen in the sandbox's software
    renderer as one flash in isolation (a trace of 875 frames over a pan showed one board missing for a frame and five key swaps), so these are the
    causes found and closed, not one reproduced and fixed.
  - The smoke test (end of part 1, "home") now also wants the list sorted with 2048 first and 3D Tetris second, the block read as reading order through
    the wrap (the corner the first game, the next on 9,999, a row down on 0 and 9,999) and repeating every `cols` boards each way and at the wrap, every
    game on a board in 29 × 29 boards round the corner, a picture asked for anywhere and a colour of its own for each board, the far texture's cells the
    colour of the boards they stand for, the screen positions of
    the games before and after Chess on its left and right and the rows above and below it above and below, the same pixels each time a picture is
    painted for six games and the kept small picture the same canvas, the three flags, and no hole and no declined board counted with the corner framed and
    the view moving.
- **Home runs through the games both ways, as the gallery does** (Nov 8: "home page is not correct. all boards should go across both horizontally and vertically. photo
  gallery gets this correct."): the 8 × 8 block (a row of eight, the next row eight on) put a game every eighth board down a column. `slotAt` is now the gallery's rule: the
  game whose number is −(row + col) mod N, the column and row first folded to a signed distance from the corner (`side`, as the gallery's `pick`), so every row and every
  column runs through all N games in title order, the next game one board right and one board down, with no block. `cols` is N (the far texture's `fabricRepeat`, as the
  gallery's `blockN`), `slotOf(id)` the board on the corner's row that holds a game. The one seam is half the field away, as the gallery's. The notes below about the block
  of eight, `SIDES`, the repeat dividing the field's side and the reading of the block are older. The smoke test (end of part 1, "home") checks the rule on boards far each way,
  a whole row and a whole column each holding every game once, the wrap at the corner and the neighbours as the gallery's.
- **Draw's buttons, and no Home chip** (Nov 16: "A.   Restlye only.   Also get rid of the home button on the games upper left.", of bringing games in
  line with draw and 3d, which share a toolbar and a footer now). Nothing moved and nothing does anything new: the rails, the compass, the row that
  opens only when asked and the play pad are where they were. What changed is the look, under DRAW'S BUTTONS in the styles: a chip is draw's solid
  plate (`#1a1a21`, hairline `rgba(255,255,255,.18)`), not the see-through one with a blur behind it, and a pressed one (`aria-pressed`) is gold;
  the play pad's buttons are draw's tiles, rounded squares (16px) lit by a gold ring; a board in the bottom row has a 12px corner, the hairline and
  the chip's shadow, and the board you are on is ringed in draw's gold (`#d4a052`; the amber was `#e8c86a`). `#homeBtn` is gone from the page
  (`syncHomeButton` is empty, kept because `setFieldApp` calls it): Home is the first line of the application picker. Part 1's check now asks that
  there is no chip on any app, that the picker's first line is Home, and that pressing it brings Home back where it was left.
- **A Home chip, and no dots where there is no row** (Nov 7: "if an applicaiton does not have a bottom browser, remove the bottom button.   Add a button for home in the
  upper left."): `#homeBtn`, a chip in the upper left (the menu's is upper right), shown on every app but Home (`syncHomeButton`, from `setFieldApp`), opens Home with
  `openApp`, whose `onEnter` takes the view to the board of the game just left. The three dots (`#bbHandle`) were on every game since Oct 9; `bbHasRow` now says whether
  the app has a bottom browser at all (something already in the row, or `nativePieces`, `_record`, `statTiles`, `statsFirst`, `quickActs`, or the gallery's prints) and
  the dots go where it has none: Home, Tetris, Sudoku, Hashi and the other games that play on the board alone. The smoke test (end of part 1, "home chip") checks both.
- **Home returns to where it was left** (Nov 7: "save the position, title and rotation of home so it returns in the same position.": "title" read as tilt): `HOME_APP` keeps the eye's
  place, turn, tilt and zoom and the board framed (`keepView`: `st.camX`, `camZ`, `yaw`, `pitch`, `zoom`, `target.cellX/cellZ`) when Home is left (`onLeave`), twice a second while it is up
  and on `pagehide`, in localStorage `home.view`; `onEnter` puts it back (`savedView`, the camera settled at once, the arrival's default fit given up with `_defFitArmed++`), so the Home
  chip, the picker and a reload all come back to it. Only a first visit, with nothing kept, frames the game just left (or the last one). `forgetView` clears it (the smoke test's earlier
  Home checks, which want that first-visit framing). The dots follow the app at the switch too (`syncBrowserDots`), not only on the next row refresh. The smoke test ("home chip") flies
  Home somewhere, turns and tilts it, opens a game and clicks the chip, wanting the same position, turn, tilt and zoom and the store written.
- **One sans for every word** (Nov 7: "the fonts look very nice on the home page.  can you use that font in all applications?"): Home's board
  names are set in the system's own face (`-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`), the stack the page's text
  was already in (`field-styles.css`'s `html, body`: menus, notices, boxes, so none of that moved). Words drawn elsewhere were in other sans faces:
  the flash cards and the JSON viewer's page chrome in Helvetica Neue, the bottom row's tiles and a dozen inline styles in the same stack without
  Segoe UI, five icon and board paints in the bare `sans-serif`, one in Arial, the trick shots' pull strip in `system-ui`. `UI_SANS` (next to
  `UI_MONO`) is the one stack now, and each of those says it (`F` in the tile painters, `SANS` in the cards and the viewer, the book reader's Sans
  face, the inline `font:` strings). Left alone on purpose: monospace for notation and readouts (`UI_MONO`: chess's file letters, the review
  panel and coach button, the margin numbers; "Courier New" in the diagnostic boxes), the pinball reels' serif figures, the book reader's own
  Serif, Book and Mono faces (its default is Serif), and the dot-matrix lettering some boards are built of (Pong's, air hockey's and squash's
  scores and calls, pinball's panel, the game lab's words: pieces, not a font; the seven-segment numbers went the same day, next note). Measured: with each of the 59 apps shown in turn for a moment, the only canvas font set was this stack (15 of them draw any). New text
  uses `UI_SANS`. The smoke test (end of part 1, "one sans") fails on a stray generic sans in the source and reads every canvas font Home, the
  flash cards, Sudoku and Hashi set.
- **Numbers and words on boards in the page's own font** (Nov 7: "why cant you use the same font from home page on mini-golf and elsewhere?"): the
  numbers on a board were seven-segment pieces (`BOARD_KIT.flat.digit`, mini golf's `segH` and `segV`), which no font can be, and mini golf's plate
  read "1 oF 5" for want of an "of". `BOARD_KIT.type` (before `flat`) lays letters instead: a letter is a flat unlit quad, `geo(T, ch)`, wearing its
  glyph drawn once on a canvas in `UI_SANS` (bold, white, so the item's colour tints it; `userData.map` the picture, `userData.glyph` which the
  field's item materials read as see-through and depth-write-free), its kind `tg` + the code point (`kind`, `kinds(str)` for an app's
  `itemGeometries`), laid by `put(out, str, { u, v, h, color, align, lift })` (u across, v the middle of the capitals, h the height of a digit's box
  as the old digits were laid) with `width(str, h)` and `inkHalf(ch)`. In a piece's units a digit's slot is 0.62 wide (the old pitch) with its ink
  centred in it, and the capitals 0.8 tall (smaller by what a fallback face's wider digits overshoot, `fit`, so numbers never touch); any other
  letter has the face's own advance. Used by: the kit's digit kinds (`flat.digit` now gives the glyph, so Nonograms' clues, Sudoku's squares, keys,
  clock and strikes, Hashi's islands and Missile Command's lit score changed with it and their layouts did not), 2048's figures (a 1 gets a
  slot of 0.48, `figures`) and mini golf's scoreboard and hole numbers (`scoreboardItems`, `numberItems`: gold on the dark green plate, now "1 of 5"
  and the digits at 0.0875 of a board). A lone 1 stands in the middle of its square by itself, so `ONE_AT` and the shifts of the lone-1 note
  above are gone. The notes of Oct–Nov that call these numbers seven-segment, or mini golf's scoreboard segments with `LETTER` and `DIGIT`, are out
  of date. Left as they were: the dot-matrix lettering (`DOT_FONT`: Pong, air hockey and squash scores and calls, pinball's panel, the game lab's
  words) and the pinball reels, which are the look of those games. The smoke test: part 1's "letters" (every digit's ink read back from its picture is
  centred and 0.6–0.9 of a digit tall, 0.62 apart in a line), Sudoku's and Hashi's ink checks without any shift, and mini golf's plate read back as its
  text (a dash with no game, 1 on the tee, 8 with seven strokes, then "of" and the par).
- **Harder farther out** (Oct 15: "games that have a difficulty setting should switch to being more difficult as the boards
  move away from the center."): mini golf, Sokoban and the tilt maze already had levels by ring; every other game with a
  Difficulty (the board games' computer players, the arcade games, the puzzles) now plays each board at its own level.
  - The rule is the ARCADE kit's (`HARDER FARTHER OUT`): the setting is the corner block's (rings 0–6, golf's `ringOf`: the
    distance from the corner the short way round the wrapped field), a step harder from ring 7 and another from ring 31
    (`RING_STEPS`), as far as Hard. Easy: easy, normal, hard going out; Normal: normal, then hard; Hard everywhere hard.
  - `ARCADE.levelOn(setting, c, r)`; a kit switch's `DL.at(c, r)`. A game takes its board's level when it is made, dealt or
    started and keeps it on the game, so speeds, sizes and the computer's strength are the board's own; boards of
    different sizes sit side by side in the size games, each showing a recording of its own size.
  - The menu says "Difficulty: normal at the corner", its title the rule (`ARCADE.FARTHER`). Each app's `_debug.levelOf(c, r)`
    gives the level a board plays at; the smoke test checks it on every app with a Difficulty.
- **A stalled frame is not a fast hand** (Nov 1: "panning is broken, you broke it. all of a sudden it moves 100's of boards, and it does not pan, it moves between images."): `applyPan`'s velocity is a distance a sample, quoted against a 60 fps frame, so when the page stalls (a big print decoded and sent to the card) the one move the browser hands back covers everything since the last; a slow drag read as a flick, passed `SWIPE_LAUNCH` and launched the endless drift at release, boards streaming past one image after another. A sample more than two frames after the last is scaled to two frames' worth (`_sc`); quicker ones are as before. A probe of a drag with 150 ms between moves set the drift to 0.12 before, 0 after. The panning code itself has not changed since Oct 3: the cause was the page being slow, not the pan.
- **Two fingers and the wheel are never locked; a board set active can be played** (Nov 4: "1) two finger panning and wheel should always work, don't lock them down. 2) when settinga board to active, you should be able to interact with it.  for example, in mini-golf, after a refresh, the board is selected but it is still locked, You make me click the board to unlock it."): (1) `applyPan` held a locked board against every gesture that started on it; the lock now holds only against the one-pointer drags (`'one'`, pan mode's mouse `'pan'`, the phone's tilt steering `'tilt'`), so two fingers on glass and a trackpad's or wheel's scroll always fly the camera and leave the lock as it was. (Probe: locked, a pad scroll moved the camera 0.69 and the lock stayed; a one-finger drag on the board moved nothing.) (2) After a refresh the corner board was framed with no game on it, so a drag on it only panned until a tap began the hole. Mini golf's `onFramed` now begins the hole of a framed board that has no game (`startOnDouble`, what the double tap and the next tap did), so the first drag aims; a game there already, the editor, and a hole waiting from My holes (played, as before) are respected. Other apps already have their game ready on a framed board. The smoke tests (part 7, "board lock and difficulty flight": a pad scroll over the locked board; "first tap tees off": a board framed with no game begins its hole) check both.
- **The tilt nub is grabbed, not chased** (Nov 4: "I can't grab the tilt nub on the left scroll bar for tilt."): the rail's hit test was fine (the zone is on top at the nub in every app tried, 1280 and 390 px wide), but the finger set a target the tilt then travelled to on the tangent ramp (16° a second from rest, `updateStripMarkers`), so on the packed 240 px rail the nub trailed the finger by seconds and could not be held. While the finger is down (`__tiltLever.on`) the tilt now goes to the finger's place at once; the ramp is kept for a lever left travelling. Probe: a 100 px drag left the nub 59 px along after 1.5 s before, under the finger after. The smoke test (part 6, "tilt nub grab") presses the real nub and drags 80 px.
- **A swipe always sets the auto move, at its own speed** (Nov 2: "Always auto move on swipe.   Tap stops the auto move.   Panning controls the auto move speed."): a swipe used to start the drift only when none was running (`startDriftIfIdle`: a swipe while drifting was steering, the speed the lever's or the gentle 0.12 screens a second whatever the hand did). `launchDriftIfSwipe` now calls `setDriftFromSwipe` on every swipe: the way is the swipe's (`noteDrift`, as before) and the speed its release speed in screens a second (`worldPerScreenHeight`) times `DRIFT_FROM_SWIPE` (⅐), kept between `DRIFT_MIN` 0.06 and `DRIFT_MAX` 0.9, so a harder swipe is a faster drift, a gentler one a slower, standing or already moving; `LAST_SPEED` takes it so the lever resumes at it. A tap on the ground stops it as before (`handleGroundTap`: the braking tap is eaten, Escape too). The floor for a swipe is unchanged (`SWIPE_LAUNCH`). The smoke test (part 6, "swipe auto move") calls the launch through `tvf.swipeDrift(worldPerFrame)` (a hand's timing cannot be scripted: a probe's mouse drags arrived 120 ms apart in the software renderer) and wants a faster swipe faster, a swipe while it runs setting the speed again, and a real click stopping it.
- **The field is not shown while a load sets up** (Nov 2: "the background still moves on load.  I see the empty grid moving before any images are loaded."): a load re-laid the ground in a quarter of a second over an empty grid: the view from the overview to the fit (zoom 300 → 65 → 48), the board's shape (1.00 × 1.00 → 1.05 × 0.79) and the grid under them, all of it a visible move. `window.__loadVeil(true)` hides the canvas (`visibility: hidden`) from the moment a load is asked for (`clearAll`) or a refresh will reopen the last drop or bucket (the startup restore), and `_emitAppPhoto` lifts it when the first print of the load is drawn (a seed's colour prints do not count, `app._seeded`), or after 15 s at the latest, or when the restore finds nothing kept. Measured on a reload of eight pictures: hidden from page open, every camera and shape change inside it, shown at 4.7 s with the camera still ever after. The rails, compass, readouts and menu are not hidden; a hidden canvas takes no presses, which only matters for the seconds of a load.
- **The compass's angles are packed in the middle** (Nov 2: "the top rotation angles should be show just in the center, not spread over the complete screen.   I want the angles to be tighly packed in the center."): the heading marks every 20° along the top edge (`#compass`, `updateCompass`) were placed where each heading falls on the screen, so "20°", "N 0°", "340°" stood across the whole width. Their order and sliding with the yaw are the same, but each mark's x is now `COMPASS_SPREAD` (0.28) of the way out from the middle of where it falls, so the tape is a short strip in the centre of the top. (The turn rail, `#yawZone`, is unchanged.) The smoke test (part 1, "rails") wants every mark on show in the middle third.
- **The turn rail is packed in the middle too** (Nov 2: "the scroll bar should be similarly compressed."): `#yawZone`, the rail across the top, is a strip centred on the top edge, `min(240px, 60vw)` wide, instead of the whole top between the side rails. Still one full turn from end to end (−180° to +180°, the middle forward), so a drag turns the view faster per pixel; its height is still the side rails' width. The side rails are unchanged. The smoke test (part 1, "rails") checks it is short and centred.
- **The tilt rail is packed in the middle too, with a readout** (Nov 2: "the left scroll bar for tilt should be similary compressed, add a tilt readout."): `#tiltZone` is a strip centred on the left edge, `min(240px, 60vh)` tall, as the turn rail is across the top; the tilt still runs from the floor at its top to `PITCH_MAX` at its bottom, so a drag tips the view faster per pixel. `#tiltRead`, beside the rail and riding with the nub (`updateStripMarkers`), says the angle in degrees. The right rail is unchanged. The smoke test (part 1, "rails") checks the strip and that the readout equals the tilt.
- **The swipe starts the auto motion a little more easily** (Nov 2: "make the swipe slightly easier to start the auto motion."): a lift is a swipe when the release speed is `SWIPE_LAUNCH` (0.06 grid cells a frame, now 0.045) and the last move was within `SWIPE_LIFT_MS` (80 ms, now 100) of the lift; a slow creep and a pan that stopped before lifting still do not launch. Not measured with a probe (a scripted drag's timing is not a hand's), so the numbers are a step, not a fit.
- **A tap on the main display shuts the bottom row** (Nov 2: "tapping the main display should close the bottom browser"): `bbStatsAway(true)`, called by `handleGroundTap`, now shuts the row whatever it holds (a game's moves, the gallery's prints, a book's settings), not only a numbers row; a row an app holds up (`statsStay`: an editor, a game in play whose controls it is) stays. A drag that moves the view still shuts only the numbers (`bbStatsAway()`), so panning with the prints in view leaves them. The smoke test (part 6, "tap closes the row") clicks the field with the gallery's row open.
- **A double tap brings a board in** (Oct 16: "double click should select the board and move it into the default position,
  unless the game has a good reason not to."): a double tap (two taps on one spot within `DOUBLE_TAP_MS`, 400) selects the
  board and frames it as the 0 key does (`gotoCell`, `zoomBoardToFit`, the heading back to forward) in every game.
  - An app's `noDoubleTap()` (mini golf's editor; Simon, Lights Out, Whack-a-mole and Nonograms while a board is in play) is
    heard only when the pair's first tap was on the board already framed (`_lastTapSelected`): two quick taps there are two
    moves. A pair that began by selecting another board is always the field's, since that first tap made the new board the
    framed one and the game was being asked about it (Lights Out and Nonograms say yes on any board not solved, so a double
    on another board never came in).
  - The pair is timed by the taps' own event times (`ev.timeStamp`, `tapIsDouble(hit, at)`), not when they were handled: a
    heavy frame held the second back past the window (tower defense after snake, in the sandbox).
  - **A touch is timed by its own event** (Oct 17): the touchend went to `turnEnd` without its event, so a touch's double was
    timed by when it was handled; selecting a board in tower defense builds its game, and on CI (or a slow phone) the second
    tap came a second late and the pair was two taps. `turnEnd(e)` now passes it on. The smoke test makes both taps' events
    before sending either, since a synthetic event's time is when it is made.
  - **Off its default position, a double tap always puts it back** (Oct 28: "If a board is not in the default position than let
    double click put it in the default position."): `noDoubleTap()` is heard only while the framed board stands where a double
    tap would put it (`framedAsDefault`: settled at the page-load fit, heading forward, the same sums as `frameBoard`; a flight
    under way counts as there). An editor's answer is `'always'` (mini golf's, the tilt maze's, pinball's, bowling's, Soma's, trick
    shots'): it is worked zoomed in, and its quick second taps are its own wherever the view is. The games that take every press before the field (`MATCH_KIT.hands`: Pong, air hockey, squash,
    curling's sweep; pinball's own) ask `pressReframes(e, x, y)` of each press: the second of a double, by the events' own times
    within 40 px, with the board off its default position, puts it back (`reframeDefault`) and is not the game's. The smoke test
    (part 7) zooms Lights Out, Pong and pinball off with the real wheel, a game under way, and a real double tap brings each back.
  - **A single tap never selects a board** (Oct 29: "double click selects a centers board, not a single click. don't select a board
    with only one tap."): a tap on a board you are not on did nothing but select it in place (Sep 23: the view stays) and join it
    to the strip, and in an app with `firstTapPlays` (mini golf) tee off on it. Now it does nothing at all (`handleGroundTap`
    returns after the framed-board guard; `selectCellInPlace` went). Only a double tap goes to another board, selecting it and
    framing it as the 0 key does (Oct 29: "double clicking a board does not center the board properly": the heading is set before the framing, which is worked out for the heading it arrives at; after, a board double-tapped at an angle ended 215 px off the middle), with Tab, Enter, the game index and a strip tile; a tap on the board you are on is the game's
    as ever. So every note above that says a tap on another board selects it, or tees off on it, or moves the editor there, now
    means a double tap, and then a tap. The smoke test's "first tap tees off" checks a single click leaving the view and the hole
    alone, a double click bringing it in, and the first click then teeing off.
  - Air raid keeps its taps while its plane flies (`worldTap`: they drop bombs). The smoke test double-taps a neighbour in ten
    games with a game under way and wants the view where the 0 key puts it.
- **The dots, full screen, Tab from the board in view** (Oct 17: "1) the three dots on the bottom for the bottom panel should be
  2px larger and have a shadow. 2) add full screen option to the menu. 3) tab and enter should move to next board, from the
  current visible board that is in the default position."):
  - The bottom row's dots (`#bbHandle`) are 6px across (viewBox 30 × 8, r 3), with a drop shadow.
  - **A ring round them** (Oct 28: "the three dots on the bottom should be surrouned by a larger circle that eccompasses them to
    make them easier to see."): a dark translucent disc 44px across behind the dots (`#bbHandle::before`, under them, so a press
    anywhere in it is still the button's), its rim white while the row is shut and gold while it is open or hovered, as the dots are.
  - The menu's Full screen (`#bFullScreen`, after Application…) puts the whole page in full screen and back; its label follows
    the state (Escape leaves too); hidden where the browser can't (an iPhone's Safari).
  - Tab and Enter (`stepRight`) step right from the board in view (`viewBoardCell`: `frameSelectedBoardAt` and `frameBoard`'s
    sums run backwards from where the eye stands), not from the board selected before a pan; while the view is where its framing
    put it, or still flying there, from the selected board as before. Games that use Enter themselves (the arcade games, golf's
    putt, Simon's start) keep it; Tab always steps. The smoke test slides the view two boards along in the gallery and checkers.
- **The dots shut the row, and a hold toggles it** (Oct 23: "I can't close the bottom panel by tapping the dots.     long press the
  display should toggle the visiblibility of the bottom panel."):
  - A row an app holds up while you play (`statsStay`: trick shots, the tanks) was put straight back after the dots
    shut it (`bbStatTick`). A row shut by hand (`bbOverride` false) now stays shut; every opening, an editor's too, sets it true.
  - A long press and let go toggles the row in every game. An app's own hold (`onCellHold`) is asked only where it is a move in
    play (`holdIsMove`: Minesweeper's flag, Pipes' and Loops' turn back, Nonograms' cross, Sokoban's undo, Air raid's bomb), and
    so is a right click. Elsewhere a hold used to start the board again, and the notes above that say "a hold starts it again"
    are out of date: the menu's Reset does that.
  - The smoke test clicks the real dots in trick shots and wants the row to stay shut, long-presses the table twice and wants it
    open, then shut, wants a hold in Simon to flip the field's switch (`window.tvf.bottomRow.visible`), and in Minesweeper a hold
    on a covered square to flag it with the switch left alone, and one off the board to flip it.
  - **Always** (Oct 25: "Long press is always toggle of bottom browser"): no app's hold is asked any more, not even a move's. A right
    click still reaches `onCellHold` where `holdIsMove` says it is a move. What a phone lost has a way of its own: Sokoban's menu
    Undo a step (Z on the keys); the pipe games turn by taps, Nonograms has its cross mode and Air raid drops a bomb on a tap on
    yourself. Minesweeper keeps its hold (Oct 25, later: "minesweeper should restore the long press, its fundemental to its game
    play."): an app with `holdKeeps` is asked first, and a hold it takes (a covered square in a game under way) flags it; a hold
    anywhere else is the row's. Its menu's Taps: dig / flag (F on the keys, localStorage `minesweeper.taps`) stays too.
- **A hold is decided a frame late** (Oct 29, found by the smoke test's bejeweled drag): the browser holds a finger's moves until
  just before the next frame, so on a slow page the 600 ms long-press timer (`LONG_PRESS_MS`) ran out with the first move still
  waiting, the press was taken back from the game as a hold and the drag went nowhere (3 page loads in 6 here). When the time is
  up the hold now waits one frame (`_holdTok`, a `requestAnimationFrame`): a hand that has started moving clears the timer first
  (`turnMove`), as it would have before the time was up.
- **…or when the hand lets go, if that comes first** (12 Nov 2026: "1,2", the first "fix the long press in games"): waiting for
  the frame cost a real hold on a slow page. A frame that came seconds after the 600 ms came after a hold of a second and a half
  had let go; the release found the hold still waiting, cleared it, and the hold did nothing (no row, no Minesweeper flag). The
  decision is now `turn.holdDecide`, run by the frame or by `turnEnd` when the hand lets go first (`turn.holdTok` says one is
  waiting): the browser hands over a finger's waiting moves before the lifting of it, so a hand that moved has said so by then.
  Measured with every frame made 4 s late: a real 1.4 s mouse hold toggled the row with this and did nothing without it. The
  smoke test's `held()` (which holds until a frame has come) still holds as long; it is no longer the only reason a hold works.
  The same day the flights the smoke test's pass had left followed by a fixed wait (parts 2 and 3: back to a home board, the
  sokoban and tower defense share links, the par menu's board) wait for `__settle` on the board flown to instead.
- **The smoke test waits on frames and the game's clock, not the wall's** (12 Nov 2026: "1,2,3,4,5,6", the first "Games: fix
  the flaky checks and move to the newer browser", the sixth "Games: split its smoke test like draw's"). With Playwright 1.63.0's
  Chromium the software renderer's first frames of a field, and the first that show a new thing (a shot), take seconds each while
  the page's own thread sits idle (in a sandbox: 11, 6 and 4 s for the first three frames of a tank's shot, then under a second;
  a second shot's all under two; 36 s for one frame as the tanks' field was first drawn). Nothing in the page was wrong; three
  checks counted seconds where the page counts frames, and one did not wait for a flight:
  - **The tanks** (part 5): a game steps a quarter of a second a frame at most (`stepGame`), so 20 s on the wall after a real
    tap fired the game's clock stood at half a second and the turn had not ended, every time on CI. Its waits (`until`,
    `waitAim`, the drive, the row's shell, the win) are given seconds of `g.t`, with five minutes of the wall as the end.
  - **The hold** (part 6, the part's first check): the 600 ms timer fired on time, the frame it waits for (`_holdTok`, above) came
    10.9 s later, 10 s after the 1.4 s press had let go, so there was no hold. And once the press was held long enough, the
    switch flipped but the page's class, which the check reads, follows on the next frame (`syncBrowserVisibility`), 13.6 s on,
    past the 8 s it waited. The press is now held until a frame has come after the hold's time (`held`) and the row read
    after frames (`frame`). A person's hold of 1.4 s on a page that slow would not be one either: the page was left as it is.
  - **The game lab** (part 5): "a real click did not move the block", once on CI on the older browser. The clicks were made 1.2 s
    after the lab called board (2, 0) its own, with the camera still gliding (x 6.37, 6.45, 7.40, 7.72 at the pixel's working
    out and the three clicks), so each landed a square further off. It waits for `__settle(2, 0)` now, as Snake's real arrow
    key waits for `__settle(1, 0)` (run alone, the flight had not begun 2.5 s on and the key went to the board before).
  - **Part 4, found by CI's first run on that browser** (the same day; parts 1, 2, 3, 5, 6 and 7 and the course passed). The
    browser hands a touch to the page as a frame begins and answers the test only then, so a lift sent after its press's answer
    is stamped a frame after the press and handled a frame after that (in a sandbox: a press handled at 35.1 s, its lift at
    61.6 s; sent without waiting between, 2 ms apart with frames 6 s apart). **Pinball's** new game by a real touch was a tap
    longer than a touch may rest and never began: a tap's two touches go out together (`tapTouch`), and its waits for the
    launched ball and the tapped game are counted in frames. **Squash's** lift reached the page frames after the rally was set
    and its swing starts at the game's next step (`SWING`), which 250 ms did not always hold (it did here, by 70 ms: this one did
    not fail in a sandbox): the lift follows the press without waiting for its answer and the swing is looked for a frame at a
    time. **3D Tetris's** Tip tile was clicked 700 ms after the row was opened, its middle still at y 851 in a window 800 high,
    the row rising as frames are drawn, 2.8 s apart: it is waited for until it is inside the window and still. Part 4 then
    passed whole twice in a row.
  - **Part 7's curling, and one pass over every part** (the same day: the next CI run passed part 4 and failed part 7 once, the
    computer's stone not yet thrown when 30 s on the wall were up; from the sweep to the answer is 8.2 s of the game's time, a
    quarter of a second of it a frame at most, so frames slower than a second use the 30 s up). It waits a minute of `G.t`. Then,
    rather than one CI run a check, the helpers went into `tests/harness.mjs` for every part: `drawn(page, ms)` (ms, and two
    frames drawn since), `frame(page, ms)` (the step of a loop that looks again), `held(page)` (a press until a frame past the
    hold's time), `tapTouch(cdp, p, id)` (a tap's press and lift together) and `onClock(page, read, ok, secs, clock)` (seconds
    of a game's own clock). Every fixed `page.waitForTimeout` after real input or a switch that is followed by a look at the
    page became `drawn` (318 of them), every loop that looks again steps by `frame` (71, and six more inside the page), and a
    flight that only waited so many seconds also waits for `__settle` (20). With frames quicker than the wait each is the wait
    it was. Left as they were, because they are the gesture itself: waits while a press is held, the steps of a drag or of a
    wheel, the gap between two taps or keys, anything under a tenth of a second. No check asserts less and none calls the page
    where it sent input. Every part then ran whole once in a sandbox on that browser and passed, but for one wait this
    pass had not touched: part 3 gave mini golf's windmill 20 s to load, which is asked for as the field is first drawn; it
    has two minutes, and part 3 passed.
  Parts 5 and 6 then passed whole twice in a row on that browser in a sandbox, so `package.json` asks for Playwright 1.63.0 and
  the smoke jobs run on `ubuntu-latest`. The parts are files since the same day (`tests/part1.mjs` … `part7.mjs`,
  `tests/harness.mjs`; `CLAUDE.md`, Testing).
- **Nine parts, and a check that read a turn too soon** (Dec 31, the full smoke test after the effects and the fireworks): part 7 had taken on the thirty
  puzzles of the last week of December and was stopped by CI at twenty minutes, 13 of them not reached; it is parts 7, 8 (Suds to Fairy lights) and
  9 (Stargazer to Sieve, and no trigonometry), the checks unchanged. And pool golf failed on the drag across the minimap: the view goes to where it is turned
  a share of the way a frame, and the check read it 0.3 s after, 19° of 30 in a sandbox, with the firework going or without, and 1.4° on CI. It reads it once it stands. The next run showed three more checks that pass or fail by
  the moment they look: a place worked out while a double click's glide into the full page was still going (Marbling; the harness's `calm(page)` waits till the
  camera stands, after each such double click), a board looked at for two seconds in the three it rests between games (Twang; now looked at until it moves), and
  a bowling game of the computer's, never the same twice, that ended in two balls where three were asked (three, or to its end). And two more in the run after: a drag to move
  the view that rested past the 600 ms of a hold before it set off, so it turned the view as a hold and pull does (Fair share; the harness's `panBy` sets off
  as it presses), and a colour read half a pixel off, on the soft edge of True north's needle in its small picture (43 from its red on CI where 40 is let by).
- **Games play with the row shut** (Oct 28: "you should not need to have the bottom browser open to play games. that is only
  for advanced users.", then "Mostly getstures, but some buttons if needed."):
  - **The row never opens by itself.** `bbStatTick` opened it when a game's numbers first appeared (Sep 30), and put back a row a
    game held up (`statsStay`) after anything but a hand shut it. Both went. Only the dots, the menu and an editor's own opening
    (EDIT_KIT's `pane`, chess's, golf's `paneTo`) open it; the tilt maze's, Sokoban's and tower defense's menu items now open
    their pane themselves. `statsStay` still keeps an open row up.
  - **Gestures** where a game needed the row: bowling (a press on the ball dragged along the foul line is where you stand; swiped
    up the lane and let go it bowls, the swipe's speed the ball's, its bow the hook: `swipeOf`), curling (a drag of your stone up
    the sheet sets the weight to come to rest about there, `weightAt`; a tap on a stone aims at it with a hit's weight; a
    two-finger twist turns the curl, `onTwist`) and marble run (until a piece is picked in the row, `g.chosen`, a tap lays the
    stock's piece that fits best, `bestFits`, a tap again steps through the other ways and pieces that join, then takes it back,
    `tapAuto`; a tap on the chute or the cup runs it).
  - **The play pad** (`#playPad`, `playPadTick`): an app's `playActs(c, r)` gives round buttons ([{ key, glyph, label, title, on
    }]) shown on the right above the bottom band while it is played, whether or not the row is open; a press reaches
    `onPlayAct(c, r, key)`. Used only where no gesture would do: 3D Tetris (spin the other way, tip, roll), Soma (spin, tip, roll,
    the next piece from the tray), the tanks (the shell in hand, a tap for the next; drive either way) and curling (the curl, beside the twist).
  - The smoke test (part 7, "played with the row shut") checks the row staying shut through a game and each of these by real
    input; the checks that click row tiles in 3D Tetris and Soma open the row first, as an advanced user would.
- **Boards coloured by difficulty** (Oct 29: "boards should be colored by difficulty. so when I'm panning board of an application, I can
  know how difficult the board is by color. the background of the board should show the difficulty of the board, so when I'm panning
  the horizen, I can pan towards colors that match my desired difficulty."): the field paints a board's level, green, blue, yellow,
  orange, red for 1 to 5 (`DIFF_COL`, light pastels since "the difficulty colors are to strong, make them lighter shades"), in every game that has levels (48 of 56 apps: not chess, Go, 2048, Queens, Air raid, flash
  cards, Levels, the gallery). A level is a function of the ring (the larger of the board's two wrapped distances from the corner),
  so the field asks the app (`difficultyAt(c, r)`, mini golf's; else `_debug.levelOf(c, r)`; else `_debug.levelAt(boardIdx)`: the tilt
  maze, pinball, Sokoban, the game lab; a 'easy' / 'normal' / 'hard' game counts as 1, 3, 5) along row 0 and finds where it steps
  (`diffRefresh`: 27 rings probed, the steps found by halving, redone when the setting changes, every 20 frames at most), so
  `window.__diff` has `thr` (the rings at which the level steps) and `val` (the levels). Near, each board has a mat the colour of its
  level (`DIFF_GAP` 50% toward it from the ground's) under the whole cell, showing in the gutters, and where the app paints squares (`cellGrid`)
  they are mixed `DIFF_K` (0.18) toward it; a game that hangs a picture (the photo tier) has the mat alone. Far, the fabric's shader
  does the same from the ring of the cell it is over (`uSnapCell`, `uDiffThr`, `uDiffCol`, `vCell`), the gutter fully and the board
  `DIFF_K`, so a board does not change colour at the handoff. The smoke test (part 7) checks the steps for Lights Out and mini golf,
  none for chess, and the fabric given them.
- **Only you move to another board** (Oct 29: "Often times boards auto move to another board. They should never do that. Only
  the user can move to a new board."): no game flies the view anywhere by itself any more.
  - A tap on a finished board plays it again where it is (the app's own `onReset`, as the menu's Reset), in the seventeen games
    whose tap went on to the board beside: 3D Tetris and Soma (puzzles), Bejeweled, Sokoban, the tilt maze, pinball, Lights Out,
    Whack-a-mole, Nonograms, the tanks, the tank maze, Pong, air hockey, squash, curling, bowling and marble run; trick shots too
    (its menu's Next trick shot still goes on, being asked for). Their messages say "Tap to play it again." Every note above that
    says a tap on a finished board "goes on to the next" is out of date.
  - **Mini golf's round** goes on board after board, but the view stays: when the ball drops, the next hole is laid on the board
    beside (`nextHole`) and the board just played is `'holed'`; the message says the round goes on on the next board along (Tab).
    A tap on the holed board says so once, and a tap again there starts a new round.
  - **Flash cards**: graded, the view stays on the card's board; N or the menu's Next card due flies to the next card.
  - What still moves the view is yours: Tab and Enter, a pan or swipe, a tap or double tap on a board, auto motion (Space), the
    menus' Next items, the game index and My games' Play, Asteroids' ship flown off an edge, the page of a book or JSON file kept
    when you change its settings.
  - The smoke test's checks that wanted a click on a finished board to land on another (Sokoban, the tilt maze, pinball, 3D Tetris,
    Soma, Nonograms, trick shots, Bejeweled) now want the view where it was and the board's game begun again; the flash cards'
    want the view still after grading and the real N to fly to the next card.
- **A double tap resets a completed board** (Nov 1: "double clicking a completed board should reset it."): an app that can say a board's game
  is over has `gameDone(c, r)` (set after the id list from a table of each game's own finished state: 3D Tetris and Soma 'done', Bejeweled
  and marble run 'won', Sokoban `solved`, the tilt maze 'done', Lights Out `done`, Nonograms 'solved', trick shots `ch && solvedIn`, and
  'over' for pinball, Simon, Whack-a-mole, the tanks, Pong, air hockey, squash, curling and bowling; each reads its `_debug.GAMES`, which
  3D Tetris, Soma, Bejeweled and Sokoban now expose). `handleGroundTap` asks it on every tap (`_lastTapDone`): a double on a finished board
  calls the app's `onReset` for it before the field's reframe, and when the pair's first tap landed on a finished board (a tap there
  already plays it again, so by the second the board is new) the second is the field's double and not a first move on the new game.
  Boards in play are untouched by a double, which only reframes as before. The smoke test (part 7, "double tap resets a completed
  board") checks the apps answer, a real double on a board in play leaving its game and on a finished Lights Out board beginning it again.
  **Every game with an end** (Nov 1: "double click is still not reseting the board."): the first cut named seventeen games; every other
  app with its boards' games in `_debug.GAMES` or `_debug.games` and an `onReset` is read by the words its state uses for an end (`ENDS`,
  `ANY`: state over / won / done / solved / lost, or a truthy over / won / done / solved), so Snake, Tetris, 2048, Minesweeper, the
  board games and the rest reset on a double tap too. Chess, Go, Air raid, flash cards, the game lab, Levels and the gallery have none.
  **No notice for a double tap** (Nov 1: "stop showing stupid message boxes. they are rarely needed, telling me I just double clicked is stupid."): the field no longer says "Board locked in place" or "Board unlocked"; the lock shows in the view and the menu item.
  **No game says anything in the notice** (Nov 1: "You add message all over the place. mostly they are stupid and not needed."): `BOARD_KIT.say` returns a function that does nothing, so the games' routine messages ("Tap to play it again", tee and result lines, and the rest of the 45) never show; every note above that says a game "says" something in the notice is out of date. The field's own notices (errors, sign-in, chess, files) are `engineNotice` and stay.
  **A double tap asks to start over** (Nov 1: "double click still not reseting games when the board is in default view. Add a confirmation dialog to confirm reset."): a double tap on the board you are on, with the view already in its default position (`framedAsDefault`), asks "Start this game over?" (`window.confirm`) and calls the app's `onReset` on yes, in every app that has `gameDone`; the double no longer locks the board there. The board lock is taken by a double from any other view (zoomed or turned away) and let go by the menu's Unlock the board or a flight. A finished board's own tap has begun it again by the second tap, so then nothing is asked. A game that keeps both taps (`noDoubleTap`: Lights Out in play, Simon, …) never sees it. The smoke test (part 7, "double tap asks to start over", on 2048) declines and accepts a real double; the lock test zooms off the default view first.
  **2048 shows its numbers** (Nov 1: "2048 game should use standard numbers, not chess pieces."): each tile wears its value as seven-segment digits lying on its top (`digitGeo`, kinds `t8D0`…`t8D9`, nonograms' way; dark on a light tile, white on a dark one, sized to fit up to six digits); the chess letters (`pieceOf`) are not drawn. (Nov 1: "center 2048 numbers, they are currently right aligned.": a 1 is two strokes at its glyph's right, so "16" sat off the middle; `digitGeo` centres a 1's stroke and `figures` gives it a narrow slot and centres the ink's own ends on the tile; the smoke test checks 2, 16, 128 and 1024.)
- **The bottom row coasts on physics** (Oct 17: "swipe is broken in bottom browser of the photo gallary, it should use
  physics."): a swipe let go is a body at the finger's speed, slowed in proportion to its speed, read off the clock:
  v(t) = v0·e^(−t/τ), gone v0·τ·(1 − e^(−t/τ)) (`bbMomentum`: `TAU` 325 ms, starts above `START_V` 0.2 px/ms, stops under
  `MIN_V`, at most `MAX_V` 8). A thousand pixels a second carries the row about three tiles. Speeds are pixels, turned into
  the row's angle a frame at a time by `bbDragAngle`. The finger's speed (`bbVelTracker`) is the distance over its last
  100 ms of moves, by the events' own times; a finger still for 80 ms when it lifts has none. Until then the coast was per
  frame (a third of the release speed, 10% off a frame): a hard flick went half a tile and stalled on heavy frames. And a
  rebuild of the same kind of row (pictures or pages arriving) keeps the item in the middle and the coast running
  (`rebuildBoardBrowser`); it used to stop the coast and let the row creep as the count grew. `window.tvf.bottomRow` reads
  the row for the smoke test, which swipes it with timed mouse events.
- **A game opens framed** (Oct 9): `_defaultFitSoon` settles the camera at the default fit at once
  (`settleCameraNow`), so a game no longer glides down from the overview when it opens.
- **Quick buttons** (Oct 9): an app's `quickActs(c, r)` gives small icon buttons (glyph and
  title, no text) in the band at the top right of the bottom pane (`#bbQuick`, `bbQuickTick`);
  a click reaches `onQuickAct(c, r, key)`. Mini golf: Select, Box, Undo, Redo, Erase, Done while editing
  (none while playing: the row is the editor's, Oct 10). The row stops short of the middle and its buttons narrow to fit. They show only while the pane is open; the three dots
  (`#bbHandle`) show on every game, whether or not its row has anything in it.
- **Every board in view, in full, every frame** (Oct 12: "restore full drawing functionaility. no special handeling. only
  thing is dont draw non-visible boards and no animation when panning or resizing."). From Oct 11 ("only the selected board
  needs to be presented perfectly …") boards other than the selected one were asked for their pieces every 3, 6 or 12
  frames by size, at a degraded size, and not at all while half off the screen; all of that went. `buildInstances` walks the
  boards in the view's reach, and `_boardItems` asks every one of them on the screen (`_boardVisible`: its box, from the ground to a
  board's width up and a tenth wider each way, meets the camera's frustum; the camera is the last frame's) every frame at its own size; one off the screen gets nothing. The lists are kept (`_itemCache`) only for
  telling whether a board's pieces changed (the rest), and asked again after another app, a click, a drop, a change or
  `window.fieldItemsChanged()`.
- **Every board plays on while the view moves** (Oct 14: "turn animation back on for chess when the chess board is in
  motion.", then "turn it back on for all games except mini-golf.", whose movers already ran on, and "5", taking the
  machinery out). From Oct 12 ("when panning, no object motion anywhere, turn it off.") to Oct 14 a pan hold (`PANHOLD`,
  `_panCheck`) held every board's pieces and the animation clock (`animTime`) while the camera moved, mini golf and Levels
  let off by `panMoves`. It is gone: `animTime` is the page's clock less pauses and time dilation, and `_boardItems` asks
  every board on the screen every frame, panning or not. The smoke test drags the view in chess and in mini golf and wants
  their clocks running throughout.
- **The field rests when nothing changes** (Oct 11, "proceed" on "Rest when still": the page built and drew every frame with
  the view still). `_restDecide` runs first in `frame`; a frame it skips is not built or drawn (the last one stays on the
  screen), only the light watchers run.
  - Never skipped: while the camera's numbers (and the dial's) differ from the last frame's, a finger or key is down, the
    view glides, or within 0.8 s of any input, an app switch, `bbRefreshNow` or `fieldItemsChanged` (`REST.wakeAt`,
    `window.fieldWake`); and never for an app without pieces of its own (chess), one with `onWorld` or `alwaysAnimate`,
    or while a board still waits for its picture (`_photoHoles`).
  - The framed board is asked for its pieces every frame even so (its game steps there; `_framedPre` passes the list on to
    the build) and any change in it (`_itemsHash`, to a ten-thousandth of the board) means every frame is drawn.
  - Otherwise every frame is drawn while any board's list changed in the last 2.5 s (`REST.change`, set by `_boardItems`;
    a third of them until Oct 12, "no special handeling"), and one in half a second when nothing has. `window.fieldRest`
    counts frames drawn and skipped for the tests.
  - Every game's boards play themselves, so with every board drawn something is nearly always moving and the field rests
    only when nothing is (the smoke test holds each board's pieces to check it: Sokoban, 3 of 108 frames drawn).
- **Pools that grow** (Oct 11, "proceed" on "Smaller piece pools"): every instanced pool was made at the most it could hold
  (chess's 42 piece pools of 33,334 even in mini golf, 48,000 for every kind of piece, 400,000 board tiles, 600,000 whole
  boards: 4.2 million instances). Now each starts at `POOL_START` (256; the tiles at 4,096) and doubles when full up to
  that size (`growInstanced`: same geometry and material, contents copied, put in the old one's place in the scene, the old
  one disposed). Rung ladder slots (`slot.cap`), app item kinds (`rec.cap`, `rec.max`), `boardMesh` (`_tileRoom`) and
  `wholeMesh` (now `let`). Measured: mini golf framed 307 MB of instance buffers before, 3 MB after (18 MB zoomed out);
  chess 183 MB before, 3–6 MB after.
- **The rails** (Oct 10): the turn rail across the top (`#yawZone`) is as tall as the side rails (`#tiltZone`,
  `#thrustZone`) are wide, `min(32px, 5.25vw)`; the smoke test checks it.
  **The right rail is a scroll bar for where you are** (Oct 25: "the right scroll bar for speed lever should be more like a normal
  scroll bar to move the current position. it should follow the auto motion for the direction of movement.", then "A window
  round you" and "Remove it"): it was the speed lever (the dial's θ unrolled, half as fast since Oct 17; `EdgeGauge.THRUST_SCALE` and the
  rail's speed functions went on Oct 27). Now `#thrustZone` is a scroll bar along the direction of motion (`railDir`: `LAST_DRIFT`, snapped
  to cells as `stepBoard` snaps it while auto motion runs, its fallback viewer-right then; else ahead) over a window `RAIL_WIN`
  (50) boards long centred where you were (`RAIL`, `window.__posRail`): top ahead, bottom behind. The thumb (`#railThumb`) is
  where you are in it (`railFrac`), as tall as the screen's share of it (`railThumb`, 5%–40%), and moves as you move: auto
  motion's steps, the drift, a pan. A drag of the thumb moves the view with it (`railMoveTo`; the glide in `stepThrust` and
  `autoTick` wait while it is held), a press on the track takes it where it is and moves it by the finger's travel (Oct 31: "scroll bars - don't support taps, only support panning": no rail goes anywhere on a press that never moves, the tilt and turn rails' press-to-choose included); let go, or travel off either end, or the way
  of motion turns, and the window centres on you again (`railCentre`). Speed stays with the keys, a swipe's drift, the dial and
  auto motion. The smoke test drags the real thumb a quarter up (12.5 boards ahead), presses low on the track (nothing moves: a tap, Oct 31), and runs Space's
  auto motion, wanting the thumb to climb.
- **Screen diagnostics** (Oct 29: the default framing sits about a fifth left of centre, and the buttons and text are very small, on one
  of the owner's Google phones only): `?diag=1` shows a box at the top left (the last script in the page) with `innerWidth` and
  `innerHeight`, the layout viewport (`documentElement.clientWidth`), the visual viewport (size, scale, offset), the screen, the pixel
  ratio and root font size, the canvas's rectangle and where the framed board's middle falls; a tap copies it. The page sizes its
  canvas and aims its camera by `innerWidth`/`innerHeight`, a fixed canvas follows the layout viewport and a finger's `clientX` is
  in it too, so a phone where those differ would put a board off its middle. Not yet fixed: the phone's numbers are wanted first.
- **Bigger on a touch screen** (Oct 17: "why is the button and menu so small in mobile, but not desktop.", then "yes"): nothing
  shrank on a phone (the menu button 40 px and the menu's words 11 px everywhere), but a phone's pixel is about 0.17 mm against a
  monitor's 0.26. Under `@media (pointer: coarse)` (a finger, never a mouse) the menu button is 48 px (`--menu-chip`), the menu's
  rows at least 44 px with 15 px words and 300 px wide, and the application picker (`.ap-row`), game index and bucket picker
  follow; fields are 16 px, below which iOS zooms the page when one is touched. `--chip-size` stays 40, since the strip's band
  and tiles are sums on it. A desktop is unchanged. The smoke test measures both, the phone in an iPhone 14 context.
- **The system's text size** (Oct 24: "font size is way to small. its not respecting system font size."): every size given to
  text (CSS `font-size` and `font:`, in the style sheets, `FIELD_STYLES` and the styles set from script) is in rem, a sixteenth
  of the root for each pixel it was, so at the usual 16 px nothing moved. The root follows the system: a desktop browser's
  default font size (`html { font-size: 100% }`), iOS's Dynamic Type (`font: -apple-system-body`, 17 px at the usual setting),
  and Android Chrome's font size (`<meta name="text-scale" content="scale">`). Write new text sizes in rem. Pictures drawn on
  canvases (the bottom row's tiles, the boards' lettering) are sized to their tiles and boards and stay as they were. The
  smoke test sets the root to 150% and wants the menu's words and the button's glyph half again as big, and no text left in px.
  **The page's own text size, taken out** (Oct 24, then Oct 31: "remove text size option from the menu"): the menu's A−, Text N% and A+
  (`#textSizeRow`, kept in `ui.textScale`) went, with its smoke check. The page follows the system's size only; a scale saved before is
  ignored.
- **Libraries** come from CDNs: three.js r128 (cdnjs), chess.js (jsdelivr),
  pdf.js, unzipit and libarchive (unpkg).
- **The walk over the boards in view** (Oct 27: "mini-golf and golf tanks are to slow to be usable. they are pretty, the best
  looking applications, but no one will play them because of the performance problems."): `buildInstances` walked every
  board in the rows' reach, out to the horizon, and kept the few `inFOV` passes: 1.5 million boards a frame to keep 43 in
  mini golf (its long boards fit more rows), 0.94 million in checkers, the most time any game spent in a frame. `inFOV`'s
  tests are lines in a board's place (`_fovLines`), so each row of the walk is cut to the interval they allow, a board wider
  each way, and `inFOV` still decides: 53 boards walked, the same boards kept (checked frame by frame over pans, zooms and
  turns). Then the most left was a sum over every board of every row out to the horizon (`demand`, `clarityAt`), made every
  frame and read nowhere: gone. Golf tanks' boards no one plays (`recSoon`) ask the clock after every step of the round, not
  every twentieth, and take 4 ms in 40 (6 in 30 before). Measured with the CPU slowed four times (a phone), JS a frame: mini
  golf framed 245 → 68 ms, checkers 121 → 33 ms (before the `demand` sum went).
  **Measured again** (Oct 28: "1,3", the second being speed on phones; CPU slowed four times): mini golf framed 22 ms of script
  a frame (checkers 8.7), and the page's thread idle most of the time zoomed out, so what is drawn costs more than what is
  worked out. Two things came of it:
  - `BOARD_KIT.budget` fills as time passes (ms/every for each ms) and carries a slice's overrun as debt, so the boards' share
    is the share whatever the frames do. A window refilled whole forgave a step that ran 50–70 ms (golf tanks' two computer
    tanks thinking), and with frames of 140 ms every frame got a fresh one: golf tanks framed went from 38 ms a frame to resting.
  - The windmill is built at K = 12, not 24 (34,500 triangles a windmill to about 10,000); zoomed out, mini golf 849k → 756k
    triangles. Screenshots enlarged show the same windmill.
  Tried and left: bumpers and boulders at their coarse build (the bumper lost its red rim, the boulder its lumps), and the ground a
  grain coarser (`GROUND_PX` 16: the rails' colour smeared into the grass along the far boards). `window.fieldLOD.itemTris` gives
  each kind's instances and triangles, for measuring.
- **Dead code taken out** (Oct 27: "what other needlessly complicated things could be removed?", then "remove dead code and
  the shared kits"): functions and constants nothing reached, found by counting every name in the page (a name written once
  is its own declaration): `LOD_APP` and `HELLO_APP` (apps off the list since Sep 25), mini golf's `softAmount`, `cladGeo`,
  `railPV`/`railPH` and its always-on `PIECES` switches, the right rail's old speed functions, chess's `switchSides`,
  `askCoachHere`, `renderEvalBar_LEGACY_HTML`, the field-lib's `buildExtrudedSlab`, `rungToN`, `bondiK`, and a few more.
  To look again: a name that appears once in `games.html` is never used (an IIFE's own name aside).
- **One match kit** (Oct 27, the same request): Pong, air hockey and squash had their recordings, their hands and their bests
  written out three times, line for line. `MATCH_KIT` (before Pong) has them once: `recordings(o)` (`recOf`, `recWork`,
  `recSoon`, `at` for where a board's loop is, `trail`; each game gives its key, how to make and step a match, a frame, when it
  is over and its par), `hands(o)` (every press on the canvas offered to the game's `pressAt`, `handAt`, `handUp` before the
  field, a touch's mouse echo known by its time) and `best(key)`. A new game of their kind uses it.
- **One edit kit** (Oct 27, the same request): the six games that make their own boards in the bottom row (the tilt maze,
  Sokoban, tower defense, pinball, trick shots, Soma) wrote out the same plumbing each. `EDIT_KIT` (before Soma) has it once:
  `make(o)` gives `pane(open)` (the row opened or shut as the editor's own, `ED.busy`), Escape cancelling, and the row's hooks
  (`hooks`, spread into the app: `onBrowserToggle`, `statTiles`, `statsStay`, `onStatTap`, `quickActs`, `onQuickAct`; the game's
  own quick buttons, then ✕ Cancel and ✓ Done, or ✎ when the row is the game's), each game giving its `open`, `done`, `cancel`,
  `tiles` and `tile`; `store(key, keep, clean)` keeps the boards' own in localStorage. Chess's, the board games' (`BOARD_ED`),
  the puzzle makers' (`PUZZLE_ED`) and mini golf's editors have their own, older ways.
- **One board kit** (Oct 27: "I want to reuse resources and code between games as much as possible. how are we doing on that
  regard?", then "Yes"): seventeen games wrote out the same lines for a board's number, its ring and level, a seeded generator,
  the board beside and a best a board. `BOARD_KIT` (before ARCADE) has them once: `gs()` (the field's side), `boardIdx(c, r)`,
  `cellOfIdx`, `ringOf`, `ringLevel`, `levelAt(idx, DL)` (the ring level plus Easy 0, Normal 1, Hard 2), `rng(seed)` (mulberry32),
  `nextBoard(c, r)` and `best(key)` ({ BEST, saveBest }, the latest 500; `MATCH_KIT.best` is it). A game says
  `const boardIdx = BOARD_KIT.boardIdx;` and the rest reads as before; every app's levels and board numbers were checked the same
  before and after. Mini golf (its levels follow its own setting), Levels (a level is a distance), trick shots' bests and the game
  lab's sandbox Worker keep their own. A new game with levels by ring uses it.
  **The boards' share of time** (Oct 27: "do the recording schedule next"): seven games made or recorded the boards no one plays
  a little at a time with the same window, a few ms of work in every 30 (the tilt maze's mazes 8, pinball's tables 10, the
  nonograms 8, the tanks' duels 8, the tank maze's rounds 6, golf tanks' rounds 4 in 40, and MATCH_KIT's recordings 8, which
  serve Pong, air hockey and squash). `BOARD_KIT.budget(ms, every)` keeps it once: `left()`, `spend(t0)`, `take(fn)`. Each
  game's own queue and order stay its own (mini golf's idle-time `SOON`, Soma's `soonPump`, trick shots' workers, the game
  lab's sandbox), being different in kind. Checked: the same boards' caches fill as fast before and after.
  **One dot font** (Oct 27: "do the dot font next"): `DOT_FONT` (after `BOARD_KIT`) holds the page's two dot fonts, which five
  games wrote out each: `five`, a 5 × 7 (55 glyphs as seven rows of five bits: capitals, digits, signs, ♥ ★; the game lab's words
  and pinball's dot-matrix panel, which keeps only the 37 it always drew, `pick`), and `three`, a 3 × 5 (digits and the letters
  squash's calls need) with `text3` and `digits3` (Pong's, air hockey's and squash's scores, squash's calls). Checked: every glyph
  and every dot laid the same as the copies before. A new game's lettering uses it.
  **One way to say a thing** (Oct 27: "do the message helpers next"): 45 games each wrote `say(message, ms)` out, the notice at
  the top for so long (1.8 to 3.5 s by game), some held back while the game is quiet (`QUIET`, `SILENT`: a demo, muted). Now
  `const say = BOARD_KIT.say(ms, () => QUIET);` (the second argument only where the game had one). The four that do more (the
  board editors' and puzzle makers', which keep the message on the draft too, and chess's early one) keep their own. Checked: every
  app loads, and the games' own messages say the same.
  **A game a board, and the small things** (Oct 27: "what else could be shared between games?", then "do 1 and 2"): `BOARD_KIT`
  also has `gkey` (50 games), `gameAt(GAMES, fresh)` (a board's game made on first want; 11), `liveGame(() => app, () => LIVE,
  gameAt)` (the board being played while this game is up; 10), `clamp` (12), `now` (the paused-aware clock in ms; 17), `yawOf`
  (never a yaw of exactly 0; 5), `hash` (FNV-1a in base 36: the keys of your own tables, figures and trick shots; 4, the same
  keys as before), `LV_COL` (the levels' flag colours; 5) and `stars(n)` (★★☆; 15 places), and since Nov 7 `flat` (flat unlit pieces and seven-segment digits: Nonograms' and Sudoku's). Trick shots' worker is made from its
  own text up to "IN THE FIELD", so nothing of the kit may go above that line; the game lab's starters and sandbox keep their
  own. Checked: every app loads with the same levels, every hash the same, a tap starts the same game.
  **Boards no one plays, played back** (Oct 27: "do the idle-board playback"): `BOARD_KIT.phase(idx)` (a board's own place in its
  loop, its number × 0.618, so neighbours never move together; 12 games), `loopT(ph, T, s)` (where in a loop of T seconds the
  board is at s seconds, the page's clock if not given; Simon, Lights Out, Whack-a-mole, Nonograms, the tank maze, golf tanks)
  and `frameAt(n, hz, rest, ph, s)` (the two frames of a recording to blend and how far between, with `rest` s held at its end;
  the tilt maze, pinball and MATCH_KIT's recordings for Pong, air hockey and squash). Soma and 3D Tetris keep their own phase
  (0.6180339887, a different number: their boards would all move to another place in their loops). Checked: the same frames
  chosen over 200,000 random boards and moments (times within 2e-13 s), and every one of the twelve games' idle boards moving.
  **A board painted as a picture** (Oct 28: "do the painted board helper next"): six games (pinball, the flash cards, the tanks,
  Pong, air hockey, squash) kept, each in its own words, what the photo tier's key stands for, since the field asks for the
  picture by the key alone. `BOARD_KIT.painted(cap, paint)` does it once: `key(base, hi, make)` is `base` + ':h' or ':l' and keeps
  `make()` for it the first time (the oldest let go past `cap`), `canvas(key)` calls `paint(spec, hi)`, `SPECS` the store. Each game
  says `const PIC = BOARD_KIT.painted(…)`, and `cellPhoto`/`photoCanvas` are `photoKey(c, r, bp)` and `PIC.canvas(key)`. The flash
  cards' sizes are now ':h'/':l' too (':H'/':L' before; a front's hint is ':hint'). Checked: the same keys and the same pixels
  in all six. Trick shots (one picture for every board) and the board games' and gallery's prints keep their own.
  **One way of sounding** (Oct 28: "1,3", the first): eleven arcade games (Defender, Breakout, the crossing, Snake, Tetris, 3D
  Tetris, Soma, Bomber, Pac-Man, tower defense, Space Invaders) wrote out their own sound switch, its menu item and the head of
  their `beep` (off or quiet, no audio, a kind again within its gap). `ARCADE.sounds(key, title, own)` (the puzzles' switch since
  Sep 28) takes `own` = { gaps, quiet } and gives `gate(kind)`: the audio context if that kind may sound now, else null. A game
  says `const SND = ARCADE.sounds('snake.sound', '…', { gaps: { turn: 0.05, … }, quiet: () => QUIET })`, its menu `SND.item`, and
  its `beep` begins `const A = SND.gate(kind); if (!A) return;`; its tones stay its own. Pinball, the tanks, trick shots, air raid,
  Simon and Asteroids keep their own sounds (an engine of their own, or no gate). Checked: every game sounds, the items the same.

**The menu and the whole-table button wear the dots' ring** (Nov 22: "The menu button and full board button should have same style as bottom option
browser button."). The dots that open the bottom row are a dark see-through disc 44px across with a pale rim and a shadow; the menu's button and the
pool games' low play pad (`#playPad.low`) are that disc now (white on it, the rim gold under the pointer and while lit), and the low pad stands level
with the dots. An exception to "the buttons wear draw's look" (Nov 16), asked for: every other chip and pad keeps draw's plate. Measured in the
page: the three are 44 × 44, round, the same fill, rim and width.
The low pad in the corner (Nov 22, later: "Put the full board button in lower left corner with the same margins as the upper right button."): 16px
from the left and the bottom, as the menu's button is from the right and the top (measured at 1280 × 800 and 390 × 844).

**The boards at the screen's sides, from high up** (Nov 22: "When I zoom out to maximum height, the boards at the edge of the screen are hidden.").
Seen in nine-ball at its greatest height: a dozen columns of tables up the middle of the screen and nothing either side. The walk that finds the
boards in view (THE WALK ON BOARDS THAT ARE NOT SQUARE, TURNED, in the frame's draw) reads each cell's place ahead (`fwdF`, rows SPZ deep) and
across (`lat`, columns SPX wide), and it turned the cell's numbers (ox, oz) by the yaw as though a cell were square. That is right at a yaw of 0
or 180 and for square spacings, which is every game until the pool tables (1.6 times as wide as deep) were stood up-down by default (a yaw of 90,
Nov 22): across the screen then ran the tables' short way, each column was counted 1.6 times as wide as it was, and the rows were built that much
too narrow. Now the cell's place is turned in the ground's own lengths (`_cfx`, `_cfz`, `_crx`, `_crz`: ox·SPX and oz·SPZ turned, then put in
rows and columns), and the walk's reach (`R`) is in cells either way. At a yaw of 0, and for square spacings at any yaw, the numbers are the ones
they were. It shows wherever boards are not square and the view is turned: the pool games most, and mini golf's long boards turned by hand.

**The whole-table button is a toggle with a colour** (Nov 23: "The button in the lower left should toggle like the button in the upper right and have
a toggle color."). It switched views already, but changed its glyph (▦, then 🎱) and its pressed state was only the hover's gold ring. It keeps the
one glyph now, and while the whole table is up the disc is draw's gold with a dark glyph (`#playPad.low button.on`, a pressed chip's colours). The
menu button is as it was. Checked by a probe: the real click turns the button's class and colour on and off again.

**The whole-table button's fill is the menu's** (Nov 23: "Lowe's right button should be the same style as the upper right button.   The fill color is
different", read as the lower-left button, the only one down there). Off, the two measured the same (fill, ring, glyph, shadow); on, the
whole-table button was a gold disc, a fill the menu's button never has. On, it is now the menu's own pressed look: the dark disc with the ring
gold. It keeps its one glyph. Checked by a probe of the computed fill, off and on, against the menu button's.

**No "Start this board again" in the menus** (Nov 26: "Remove menu option to start this board over again in all applications."). The item was
in the menus of 19 games (3D Tetris, Soma, Bejeweled, the tilt maze, pinball, Simon, Lights Out, the block builder, Whack-a-mole, Nonograms,
Sudoku, Hashi, the tanks, trick shots, Pong, air hockey, squash, marble run, the game lab) and of every pool match game (`matchApp`'s `o.again`,
"Rack this board again" in 9-ball and 8-ball); all taken out. The menu's first item, Reset (`_resetItemFor`, the same for every game with
`onReset`), stays: it asks, then starts the board over. A hold on a board still starts it again where a game had that. A probe opened every one
of the 67 apps' menus: each built, none with the item; chess, the flash cards, Levels and the gallery have no Reset (chess its own button), as
before. `matchApp`'s `again` and `againTip` are no longer read.

**The tool bar, a second row on the bottom** (Nov 26: "Let's make a second type of object browser on the bottom.  Block builder should use this
second browser.   It should always be visible  for small icons with no text."). A game that gives `toolTiles(c, r)` for the framed board,
[{ glyph, title, on, dim }], has a strip of small square buttons (38px, an icon each, no words: the title is the tooltip and the name read aloud)
in the middle at the foot of the screen (`#toolBar`, `toolBarTick`, beside `playPadTick` in `bbStatTick`), always up while the game gives them:
above the row's peek with it shut, above the row with it open (`bottom: --bb-h + --bb-bottom + 6px`). `on` is ringed in gold, `dim` faded; a
press reaches `onToolTap(c, r, index)`. Drawn as draw's buttons are. It is not the row of boards (opened by its dots; a game with nothing in the
row has no dots, as before) nor the play pad. The block builder is the first to use it: its colours, ⌫ Remove and ↶ Undo (it had them in the
row for a few hours, and on the play pad before that). Part 7's block builder check clicks the bar's buttons for real: up with the row shut,
above the dots (or the dots away), four buttons, no words, the chosen one ringed. Looked at in a screenshot.

**The tool bar at the bottom, wrapping** (Nov 26: "It should still be on the bottom and wrap around if the buttons extend beyond the screen
width."). With the row shut the bar stands at the very foot of the screen (`--bb-bottom`, 8px), not above the row's peek; with the row open it
stands above the row, as before. It is as wide as its buttons up to the screen less 16px a side (`width: max-content`: centred by `left: 50%`
alone it wrapped at half the screen), and past that it wraps onto more lines, growing upward. A game with both the row's dots and the bar would
have the bar over the dots; none has both yet (the block builder has no dots). Part 7: the bar within 12px of the bottom with the row shut, and
on a screen 150px wide on more than one line, inside the screen, at the bottom; passing. Looked at in a screenshot.

**The tool bar is the games toolbar's ring** (Nov 26: "It should still use the fisheye wrap around.  Air raid should use this to."). The strip
of its own is gone (`#toolBar` and its styles): `toolBarTick` puts the game's tool icons into `#gameBar` as chips (`.panel.chip.tchip`, an icon
each, no words, `aria-pressed` gold for `on`, `.dim` faded), the ring Air raid's weapon chips have always stood in, and asks it to lay out
again (`__gameRing.layout()`). So both games share one bar at the foot of the screen: an even row while the chips fit, the wrap-around fisheye
that turns by a drag or the wheel when they do not. `toolBarTick` touches only its own `.tchip`s (it rebuilds them when their count changes,
else only their faces), so Air raid's static chips are left as they are; Air raid still shows its own (it has no `toolTiles`). Part 7's block
builder check reads and clicks `#gameBar > .tchip` for real: four chips on one row at the bottom, no words, the chosen one pressed, and on a
screen 150px wide the ring in fisheye (the strip taking the drag, fewer chips shown, one row, inside the screen); passing.

**The games toolbar's ring, read from one vantage** (Nov 27: "Use this in the games bar", of wander's `ring.html`, after "This is k not n in
action", "This uses arctan, so it's not fully shv" and "Let's see if we can create a true shv version of the ring."). `makeRing`'s maths was
boma's: N chips at equal turns, `tan` of each, a window kept by `atan`, the ring closing on itself, the Cauchy's flat middle in the dual
vantage's terms (wander essays 17 §2, 27 §5). `RING_BOMA` is gone. The ring holds a focus `f`, a place among the chips counted in chips; chip k
is read by the slope s = d/H, d its count from the focus the nearer way round (the wrap a count mod n, not a turn), and lies at
x = s/(1 + |s|) of the half bar (`RING_LINE`): fractions only, no angle, no π, no square root. H is set so the focus's neighbours are a pitch
apart (half/(H + 1) = the pitch). Past the focus the chips bunch toward the ends, the horizon, and shrink with the room they have (CSS `scale`,
the nearer neighbour's gap over a chip and 4px; hidden under 0.15). That supersedes Sep 27's "the lens spaces; it does not scale": a chip with a
pixel of room cannot keep its size. A drag keeps the chip under the finger under it (f = i₀ − H·s(x)), a throw glides in chips a frame, the
wheel moves the focus by its pixels over the pitch. When every chip fits, the even row as before. `__gameRing` gives `focus` and `geo` (the
`angle` it gave is gone; nothing read it). Probed in headless Chromium: Air raid's nine weapons in an even row at 1200px; at 360px the focus
full size, its neighbours 0.61, the far ones 0.17, the item under a real drag staying under the pointer to 10⁻⁷; at 240px and the block
builder at 150px some chips hidden at the ends, no page errors. Part 7's block builder check read "one row" from the chips' tops; with chips of
several sizes it now reads their centres, and asks that they are not all one size; passing. Looked at in a screenshot.

**Where the ring is written up** (Nov 27: "Update demos and games and merge"). The ring read from one vantage is wander's `ring.html`
turned into the games bar; wander records it as a working case of K, not N (*Reads and Writes* §6, "K and N"; essay 16 §10, "A bar
of tools"), the bar's first form as the dual vantage's way of placing the same chips (essay 27 §5), and the Cauchy no line of the
code named (essay 17 §2). The demo: https://reportbase.github.io/wander/ring.html.

**The site stopped publishing, Nov 26–27** (Nov 27: "Does games have the new ring?"). A `node_modules` symlink, made in the cloud sandbox
to run the tests, was committed with #274: `.gitignore`'s `node_modules/` (with the slash) matches a folder, not a symlink. GitHub Pages'
Jekyll build then failed on every push ("No such file or directory … /github/workspace/node_modules"), so the live page stayed at the
version before #274 (no tool chips in the ring, no single-vantage ring). The symlink is removed and the rule is `node_modules`, which
matches both.

**The ring only when the buttons do not fit** (Nov 27: "use the ring in air raid and block builder, if the button widths are greater
than the screen width."). `makeRing`'s `layout()` now measures the chips' own widths: if their sum, with a gap of 4 px between and at
each end, fits the bar, they stand in one centred row at their own widths (the gap growing to 16 px where there is room, each chip
centred by `marginLeft = −w/2`, so chips of any width line up); only past that is the bar the ring. Before, the test was the widest
chip plus 16 px times the count, so the ring came on while the row would still have fitted. Drag and wheel spin only while it is
the ring (`flat()`). Measured: Air raid's nine chips (40 px) a row down to 392 px of bar and the ring at 300 and 200; the block
builder's four a row at 400 and the ring at 150 (part 7's wrap check, unchanged).

**The turn rail is a ring** (Nov 28: "The rotation bar on top should is the ring instead of a scroll bar"). `#yawZone` along the top was a line
with a nub, one full turn from end to end. Its line and nubs are put away, and the headings every `YAW_STEP` (15°) stand on it as the games bar's
chips do, laid by the same single-vantage ring (`RING_LINE`, `yawRingGeo`: mark k at d = its heading less the view's in marks, the nearer way
round, at x = −s/(1 + |s|) of the half bar, s = d/H, H set so the marks beside the middle are 30 px apart). The heading the view faces is gold in
the middle (N, E, S, W at the cardinals), the rest shrink toward the ends; a larger heading stands to the left, as the compass tape had it. A drag
keeps the heading under the finger under it (`_turnViewTo`, f = i₀ + H·s(x)), round and round with no end. The bar is wider, `min(320px, 70vw)`.
The compass tape (`#compass`), which said the same headings in the same place, is off by default (`COMPASS.on`), its toggle kept. Checked by a
probe at 1280 px: 11 marks shown, N gold at the start; a real 60 px drag to the right turned the view 38° and put 45 in the middle; no page error.
Not run: the smoke test's part 1 "rails" check, which looks for the compass marks and the old rail's shape and will want changing.

**The tilt is a ring under the turn ring, and both speak up** (Nov 28: "Increase the font size.   Move the tilt underneath the rotation and convert
it to you", read as "to a ring"). The tilt rail on the left edge (`#tiltZone`) now stands across the top under the turn ring, the same width
(`min(320px, 70vw)`), its line, nubs and readout put away; its tilts every `TILT_STEP` (5°) are laid as the turn's headings are (`yawRingGeo`,
`RING_LINE`), a larger tilt to the right, the one the view is at gold in the middle, only the tilts the view can take shown (the floor,
`_pitchFloor`, to `PITCH_MAX`), no wrap. A drag keeps the tilt under the finger under it, through the tilt lever as before (`__tiltLever`, at once
while held, saved on arrival), within the floor and `PITCH_MAX`. Both rings' marks are 0.875rem (were 0.6875), `item` 40 px (was 30), each ring
34 px tall. Checked by a probe at 1280 px: 40° to 70° shown about 55° gold; a real 40 px drag to the left took the tilt to 59.2°, 60° gold; a
screenshot shows the two rings, one under the other; no page error. The smoke test's tilt checks (part 1 "rails", part 6 "tilt nub grab") look
for the old rail and were not run.

**The rings larger, and gray while held** (Nov 28: "Increase font size, when panning the ring, set the background to transparent gray"). The turn
and tilt rings' marks are 1.125rem (were 0.875), each mark given 50 px (`yawRingGeo`'s `item`, was 40), the rings `min(360px, 80vw)` wide and
42 px tall, the tilt ring under the turn ring at 42 px. A ring held by a finger or the mouse (`.dragging`, set on the press and taken off on the
release) is backed in a see-through gray, rgba(96, 96, 100, .62), with rounded corners. Checked by a probe: the class on and off with the press and
the release; screenshots with it on show the gray band behind the ring (a first gray, .38 of a middle gray, darkened the light boards under it by
only 7%, too faint to see, so it was made deeper); no page error.

**The rings 6 px lower, and no right rail** (Nov 28: "Move the rings down 6  px.    Remove the right scroll bar."). The turn ring's top is 6 px
(was 0) and the tilt ring's 48 px (was 42). The position rail on the right edge (`#thrustZone`, "the right rail is a scroll bar for where you
are", Oct 25) is put away by its style (`display: none`); its code stays, and the keys, a swipe's drift, the dial and auto motion still move you.
Checked by a probe: the rings at 6 and 48 px, the right rail not shown, no page error.

**No gray; the ring's value at the foot while it is held** (Nov 28: "Remove the background color.    When panning the rings, show the value on
bottom in place of the bottom boards."). The see-through gray behind a held ring is gone. While a ring is held (`.dragging` on `#yawZone` or
`#tiltZone`, read each frame in `updateStripMarkers`) the page wears `body.ring-held`: the bottom row of boards (`#boardBrowser`) is hidden and
`#ringValue` stands at the foot in its place, 2rem gold, saying "Heading 45°" (the heading 0–359 the turn ring's middle shows) or "Tilt 57°"
(pictures since Dec 25: The heading and the tilt are pictures that move).
Let go, the row is back. Checked by a probe: a real drag on each ring showed "Tilt 57°" and "Heading 353°" with the row hidden, the row back and
the value gone after the release, no background on either ring, no page error; a screenshot shows the value at the foot.

**The row's dots in the upper left** (Nov 28: "Move the bottom button to  show bottom browser to the upper left"). The dots that open the bottom
row (`#bbHandle`, in their ring) are taken out of the row to the page (`bbMountDots` moves the element to `body`) and pinned 16px in from the top
left, 44px across, as the menu's button is from the top right. Everything else is as it was: a press opens the row, the dots go while it is open
and its × shuts it, an app with no row has none (`syncBrowserDots`). Checked by a probe in 9-ball: the dots at (16, 16), 44px; a real click there
opened the row and the dots went; no page error.

**The ring's value in two rows** (Nov 28: "When panning the rings show the text and value on separate rows."): `#ringValue` at the foot says the
name (Heading, Tilt) in 1rem over the value in 2rem, centred. Checked by a probe: "Tilt" over "57°", "Heading" over "353°", 22 px apart.

**The foot's readout for a long press pulled and for a pinch** (Nov 28: "Long press pan should show the values on bottom, the same as panning the
rings.    Pinch should show the zoom height value on bottom as well"). `#ringValue` (the rows of the rings' readout) now comes up for two more
gestures, hiding the bottom row as it does for the rings: a long press pulled (`turn.active && turn.longPressed`), which turns and tilts the view,
shows Heading and Tilt side by side (`.rvPair`, each its name over its value; pictures since Dec 25); a pinch shows Height, the camera's height in board widths (the number alone since Nov 28: "Remove boards text on second line when pinching"); and the heading beside it, since two fingers twist the view as they pinch (Nov 28: "Two finger also rotates, add it to the bottom readout."; a trackpad's twist in Safari shows it too)
(`camGeom().h` over the board's width), while two fingers are down (`pinchD`) and for 1.2 s after a pinch step (`_zoomShownAt`, set by
`pinchZoom` and by the trackpad's ctrl+wheel). Checked by a probe: a real mouse hold then pull showed "Heading 19° | Tilt 64°", gone on the
release; a ctrl+wheel showed "Height 0.37 boards", gone after; no page error. Not checked: two real fingers (the touch pinch, `pinchD`).

- **The games toolbar is always a ring, and steps aside while the view moves** (Nov 28: "When pinching or tap panning, hide the bottom toolbar.    Always show
  bottom toolbar as a ring."): `makeRing`'s even row for chips that fit is gone, so a few chips turn and shrink toward the ends as many do (the band takes the
  pointer whenever it has chips). While two fingers pinch, a long press steers or a press pans the view (`turn.panned`), `body.view-moving` hides `#gameBar`
  and the ring's name label; they come back when the hand lets go. The block builder's smoke check compares the chips' centres, not their tops.
- **The rings, unless turned off; bigger ring buttons** (Nov 28: "Show the rings unless turned off by the player.  Ring buttons should be bigger."): the menu's
  **Rings: on / off** (`#bRings`, after Full screen; localStorage `field.rings`, on unless set to `off`) shows or hides the heading and tilt rings at the top
  and the button ring at the foot (`body.rings-off`). The ring's chips are 56 px (from every chip's 40), their icons 1.6rem, the bar 60 px tall.
- **The ring stays** (Nov 28: "Rings still disappearing"): the heading and tilt rings never went, but the button ring emptied whenever a game gave no buttons
  (3D Tetris gave them only while a piece fell). `toolBarTick` now keeps a game's last buttons (`_toolBarLast`), dimmed and doing nothing when pressed
  (`data-idle`), until the game gives them again or another app is up; only the menu's Rings: off puts the ring away. 3D Tetris gives its buttons whenever
  its board is framed, dimmed until a piece falls (See-through works either way).
- **The rings' type the readout's size** (Nov 28: "The font size of the rotate and tllt rings should match the readout on the bottom"): the heading and tilt
  marks (`.ym`) are 1.375rem bold, the size of the values in the readout at the foot (`#footStats`), from 1.125rem; a mark's room in the ring
  (`yawRingGeo`'s item) 60px from 50, so they do not crowd (none overlapping at 1280 wide).
- **The row of boards is a ring, its middle tile larger** (Nov 28: "The bottom browser icons should use the same fish eye effect as the ring, with the center
  icon larger than the other icons"): `layoutBoardBrowser` lays the tiles as the games toolbar's ring is (x = s/(1 + |s|) of the half row, s = d/H, d an item's
  count from the focus the nearer way round, the focus read from the angle as a count), the focus's neighbours `BB_RING_PITCH` (1.2) items apart, so the drag
  (`bbDragAngle`) still moves one item a pitch; a tile shrinks as the square root of its room toward the ends (the ring's own rate left three tiles a side, the
  outer ones specks), gone below 0.3, and the one at the focus is `BB_RING_MAG` (1.3) times as large, easing back to one size a step either side. The VCP
  placement (one size, a tangent's spread) and Oct 8's even row for a row that fits are gone. A row of 19 tiles at 1280 wide shows 11, from 43 to 174 px.
- **The second click starts the game, in every game that waits to be started** (Nov 29: "When I tap a board a second time, the game should start, don't
  require a third tap.", of Defender, then "Yes, add it to the other games"): the click that brings a board in (the second on it, the first selecting it)
  calls the app's `startOnDouble`, and nineteen more games have one now: Breakout, the crossing, Snake, Tron, Missile Command, Asteroids, Tetris, 3D
  Tetris, Bomber, Pac-Man, tower defense, Invaders, Mania, pinball, Simon, Whack-a-mole, Pong, air hockey and squash (with Defender and mini golf before).
  Each passes to the game's own tap on the framed board while no game is in play there (Simon, Whack-a-mole and Mania only from ready or over), so a
  game under way is never touched. Left out: games whose first tap is already a move or that have no start (the board games, the puzzles, the tilt maze,
  the tanks, Air raid, the pool games). Checked with real clicks on Breakout, Pong, Simon, Tetris and 3D Tetris: each board brought in playing.

## The tilt's cosine asked once (Nov 29)
Tom: "People lean on trig to much, let's keep pushing non-trig." Counting `Math`'s trigonometric calls on the zero-g pool field: about 1,616 a
frame, and some 1,500 of them were `buildInstances` asking for `Math.cos(cg.p)` and `Math.sin(cg.p)` on every row of its walk, the same two
numbers each time. They are asked once before the rows now (`_cosP`, `_sinP`): 66 a frame, the same values, nothing on the screen changed. The
rest is the camera's own angles turned into directions (`dynamicFovDeg`, `tabletopZoom`, `camGeom`, the rails). `docs/notes-no-trig.md` has the
counts.

## The camera's angles turned once (Nov 29)
Tom: "Yes, try the camera without trig." The view stays a heading and a tilt in degrees and a field of view: that is how a person turns it and
how every game sets it (the field, the gestures and many games read and write `st.yaw`, `st.pitch`), so it was not made a direction. What
changed is how often those angles are turned into sines, cosines and tangents. A dozen of the camera's functions (`dynamicFovDeg`, `camGeom`,
`panWorldPerPixel`, `boardFillFrac`, `frameBoard`, `tabletopZoom`, `frameSelectedBoardAt`, `buildInstances`, `applyCamera`, `railDir`, the
frame's time dilation, `_resetAppPhotos`) asked for the same few values over and over; they ask `mSin`, `mCos`, `mTan`, `mAtan`, `mAsin` now
(`ANGLE_MEMO`, by the module's import), which keep each angle's value the first time it is asked for (up to 512, then begin again; −0 always
worked out, so a value is the same to the bit as `Math`'s). And the gallery's turn quaternion (`_pq`) is turned only when the turn has moved.
Counted on the zero-g field (the page's `Math` wrapped): about 80 trig calls a frame before (66 after the tilt's hoist of the same day, more in
other frames), 0 of the page's own with the view still and one new angle's worth while it turns; what is left is three.js's own, 5 a frame
(`camera.lookAt` keeping an angle copy of the camera's turn, 3; a texture's matrix, 2). Smoke part 1 (every app, the phone, the field at rest,
the view moving) run with it.
Part 1 run with it and on `main` alike: 76 passed; the same four checks failed on both (the rails' sizes and the position rail, the menu
button's touch size, one stray `system-ui,sans-serif`), so they were failing before this change.

## Part 1's checks brought up to the rings (Nov 29)
Four of smoke part 1's checks had been failing since the Nov 28 changes, on `main` too: they looked for what those changes took away. Now:
- **rails**: the turn and tilt rings across the top, both `min(360px, 80vw)` wide and the same height, centred, the turn ring 6 px down and the
  tilt ring at 48 px (was: a turn rail as tall as the side rails were wide, and short strips in the middle of the top and the left edge).
- **position rail**: `#thrustZone` not shown, and Space's auto motion still carrying the view along (was: a real drag of the rail's thumb).
- **touch sizes**: the menu button 44 px with a mouse and on a phone, as the row's dots are (was 40 and 48); the menu's rows unchanged.
- **one sans**: a real stray, trick shots' spin button named `system-ui,sans-serif` for itself; it takes `var(--ui-sans)` now.
- **Far boards, asked as often as they can show it** (Nov 29: "Seems like the boards on the horizon of far away could reduce or eliminate data draw
  cycles", then "Refresh by pixel" of three choices put). Zoomed all the way out in 9-ball 907 boards were on the screen and asking each for its pieces
  took 43 ms a frame, 78% of it boards under 200 px across, where a ball's step in a frame is a small part of a pixel. `_boardItems` now keeps a board
  under `FAR_PX` (200 px; not the one framed, not an app with `itemsEveryFrame`) on its last list until its pieces could have moved about a pixel
  (`_farWait`: the most a piece moved between its last two asks, in pixels a millisecond at the board's size now; pieces come, gone or recoloured,
  the next frame; a still board `FAR_HOLD_MS` 200 ms at most, less the larger it is). A 5% change of its size, the epoch or another app asks it at once.
  Every piece is still drawn in full every frame; only how often the game is asked for them changed. (Oct 11's every 3, 6 or 12 frames by size, drawn
  degraded, went on Oct 12, "no special handeling"; this one asks by what could be seen to move.) Counted in time, not frames: first written in frames,
  a still board would have been held for many seconds on a slow device's frames.
  Measured headless with the page's clock moved 16.7 ms a frame (a probe's, as at 60 fps): boards under 200 px asked a frame 866 → 108 in 9-ball, 424
  → 225 in checkers. Pieces' error against a fresh ask: 9-ball none; checkers median 0.23 px, p99 3.1 px (1.1 every frame), a move on a far board
  begun up to 200 ms late. `window.fieldFar` counts boards asked and kept and why (`new`, `epoch`, `due`, `size`), `fieldFar.drift()` gives each
  board kept now against a fresh ask in pixels. Part 1's "far boards" check: zoomed out in checkers, boards kept, kept ones within 2 px (0.56 median).
- **Part 3's bottom-row check is the ring's** (29 Nov 2026, "Fix the bottom row and trick shot"): "bottom row centred" wanted Oct 8's even row
  for a row that fits, which Nov 28's ring ("The bottom browser icons should use the same fish eye effect as the ring, with the center icon larger")
  replaced, so it failed on `main` (tiles at 484, 550, 640, 730 in 1280). Now "bottom row a ring": the largest tile at the row's middle, its two
  neighbours as far either side, the tiles shrinking away from it. Tested: part 3, passing.
- **The smallest boards hold still** (Nov 30: "Seems to me, really small boards don't need to show motion, just a reasonable cached image", then
  "Freeze the pieces" and "Under 50 px" of the choices put; the other was a real picture, each board drawn once into a texture). A board under
  `FREEZE_PX` (50 px) across keeps the pieces it was last given and is not asked again, whatever its motion, until its size changes by 5%, the epoch
  (`fieldItemsChanged`) or another app asks it, or it grows past 50 px and is asked by the pixel rule above. Every piece is still drawn every frame:
  it is a picture of its game as it last was. A ball on a 40 px board is under a pixel across. Measured headless, 9-ball zoomed all the way out:
  the 495 boards of 12–50 px took 23.5 ms a frame of asks before and none now; all the boards' asks 43 ms a frame before the pixel rule, 27 now (two
  frames: rough). `fieldFar.frozen` counts the asks saved, `fieldFar.small()` lists the small boards kept. Part 1's "far boards" check: zoomed out in
  9-ball, 495 of 495 boards under 50 px not asked again in 3 s (checkers' boards meet the far field before they are 50 px across).
  Neither the freeze nor the pixel rule applies to an app with `afterItems`, which gathers every board asked into one batch: Levels lays all its
  bodies as one mesh from those asks, and frozen boards fell out of it (part 1's levels check: 265 boards climbed against 1,398).

- **One board, alone, full screen** (1 Dec 2026: "Double click a labs board to show it alone wth full screen."; ONE BOARD, ALONE, FULL SCREEN,
  `soloOpen`, `soloClose`, `window.fieldSolo`). An app with `soloOnDouble` (Gas lab, Gravity lab, Charge lab) has a double click open the board
  by itself over the whole page: on the board you are on (before `onDoubleTap`, the margin excepted), or on a board a quick pair of clicks
  brought in (the bring-in path, `_isDbl`). It is its own view (a second WebGL renderer in `#soloView`), drawn each frame from the board's
  `cellItems` at the screen's size (so a lab's far-board merging never applies) with the app's `itemGeometries`, placed as `_emitInto` places
  them, the title over it a few times a second; the browser's full screen is asked for too (refused quietly where it is not allowed). It
  keeps playing as the framed board, which it is on the field behind. A drag turns the view about the board, the wheel or two fingers bring it
  nearer or farther; a double click, Escape (or leaving the browser's full screen) or its × (the menu button's ring) shuts it. While it is
  open the field is not built or drawn under it (the frame loop skips as when resting) and its movement keys go nowhere. Part 5 checks each lab
  with real double clicks: opened over the whole page with its pieces and title, turned by a drag, shut by a double click.

- **The board you are on, full screen** (1 Dec 2026: "Could we add double click to full screen to the games to?", and of three ways put,
  "Playable focus"; THE BOARD YOU ARE ON, FULL SCREEN, `FOCUS`, `focusOpen`, `focusClose`, `focusTick`, `window.fieldFocus`). A double click on
  the board you are on (the field's own double: `noDoubleTap` and `onDoubleTap` apps keep theirs, and the labs' `soloOnDouble` comes first)
  frames it as before (forward, square, locked) and shows it full screen and alone: the browser's full screen, the board centred
  (`liftRows` 0) at `FOCUS_FIT`, the menu's button, the bottom row's handle, the rings, the compass and the side strips hidden (`body.focus`),
  no other board built (`buildInstances` skips every cell but the framed one) and the far field's fabric not shown. A clear sheet
  (`#focusCover`) with the board's shape cut out (its corners at the foot and a piece's height above, projected each frame, their hull) takes
  the taps that land off the board, so no unseen board is selected; on the board, taps, drags and keys go to the game as ever, and the play
  pad and tool bar stay. A double click on the board, Escape, or leaving the browser's full screen goes back and frames the board as usual.
  It took the double click on a framed, square, locked board, which let the lock go (Oct 31); the menu's Board lock does that. First tried
  with a dark sheet over the other boards: drawn, they showed through the hole behind the far edge (where the back row's pieces stand and the
  hole must rise), so they are not drawn instead. Part 5 checks checkers, mini golf and Tetris by real clicks (in full screen, the menu hidden,
  the fabric off, a tap on the board reaching the game, back by a double click or Escape); part 7's board lock check leaves the full screen
  after each locking double.
  Then (1 Dec 2026, the full smoke test): a double click on a board moved off its place (zoomed, panned) still puts it back first, as it did
  (`framedAsDefault`, Oct 28; part 7's "double tap off default" caught it going full screen instead, and the full screen it left on then failed
  the board lock check); the next double click, on the board square and in place, shows it full screen. The board lock check is as it was.
  The same run's failures in part 4 (blockout's drag, Lights Out's clicks, Soma's tilt, a different one each run) came with other parts
  running beside it; part 4 alone passed all 49.
- **A full screen chip where the double click is the game's** (1 Dec 2026, "1 3": "A full-screen button … for games that keep the double click
  for themselves"; A FULL SCREEN CHIP, in `toolBarTick`). While a game takes the double click for its own play (`noDoubleTap()` saying so now:
  Sudoku, Simon, Lights Out, Whack-a-mole with a board in play, an editor open; or an `onDoubleTap`, which none has today), the field adds one
  chip of its own at the end of the game's ring, ⛶, which shows the board you are on full screen (THE BOARD YOU ARE ON, FULL SCREEN, turned
  forward first, as the double does) and is pressed (draw's gold) while it is; a press again comes back. It stays up while full screen is on,
  whatever the game, so there is always a way back; the labs (their own view) and games whose double click is the field's have none. The chip
  is marked `field`, so the game's own chips keep their numbers for `onToolTap`. Part 5 checks it in Sudoku by real clicks (in, pressed, a tap
  still Sudoku's, back) and that checkers has none.
  Also measured the same day (part 4 failing under load after the full screen's change, passing alone): blockout's and Soma's frames over 20 s,
  today's page against the one before the day's changes, two rounds each: blockout 2.4 against 3.0–3.6 s a frame in the software renderer,
  Soma 73–75 against 119–147 ms. No frame is slower; the failures under load were the load's.
- **The double click is full screen in every game** (1 Dec 2026, the same evening: "remove the full screen icons from all games. every game
  should do handle double click the same by going to full screen. if there is a good reason a game needs to take control of double click,it
  needs to be a very good reason."). The ⛶ chip is gone. Of the 22 games that kept the double click (`noDoubleTap`), the nine played at their
  own pace gave it up, since a second tap a moment later is still a tap there: Lights Out, Sudoku, Nonograms, Hashi, Bejeweled, the block
  builder, the flash cards, the tanks, and Soma's play. Those keeping it, each for a very good reason: real-time play where two quick taps on one
  spot are two moves (Blockout's spins, Simon's pad pressed twice running in its timed sequence, Whack-a-mole's whacks, pinball's flippers,
  Pong's, air hockey's and squash's paddles, Board War's two shots, marble run's tiles turned as the marble rolls); trick shots, whose view stands
  behind the white and is never the board's own place; the game lab; and the editors (Soma's editor and gallery, the tiles', the tilt maze's,
  pinball's). Part 5's check: Sudoku with a puzzle under way, a real double click full screen and no ⛶ anywhere, Escape back; Simon keeps its.
  The checks that tapped those games quickly on one square (Lights Out's five presses, Nonograms', Sudoku's and Hashi's four) now tap at a
  player's pace, past a double's 400 ms, and check the board did not go full screen; Sudoku's and Hashi's also wait past the check before's last
  click, which landed on the same square 160 ms earlier and made a true double. Part 7's "double tap off default" now has Lights Out giving the
  double click up. Each touch tap reaches the field once (checked: no tap is read twice by its pointer and touch events).

**The foot, as draw's and 3d's are now** (Dec 1: "do the same for games", after draw's "Show button in upper left to show hide", "Only show text on
the icons tooltip popup", "Remove the background from the footer", "The footer should use the full width, it is being clipped", and 3d's "also the
footer background should be transparent"). Four things, each where games already had half of it.
*The plate.* The row open had a tint, a blur and a rule along its top (shut, it had none since Sep 25). It has none open either (`#boardBrowser`):
the tiles are chips with their own fill and stand on the field.
*The words.* A tile of the row with a glyph (the chess editor's King and Queen, Play, FEN…; any `statTiles` entry with a `glyph`) carried its name
under the glyph and a label over it. `bbPaintStat` draws the glyph alone now, in the middle and larger; a tile with no glyph is its number or its
word and keeps it. The name is said in the one label the ring already had (`#ringName`), over the tile or the toolbar's chip, while the mouse is on
it or a finger is held on it, and for 1.2 s after the finger lifts (`namesOnAsk`; `window.__tileName()` for a check). A chip said its name only
while the ring turned, or in a title a finger never sees.
*The width.* The games toolbar's ring (`makeRing`) and the row's (`layoutBoardBrowser`) stopped a third short of each end: the chip farthest round
stood (n/2)/(H + n/2) of the way out and chips went out at 0.15 of their size. The horizon is moved out past the ends until the far side lands on
them, the focus's neighbours still a pitch apart (E(H + m)/(m(H + 1)) = pitch, m = n/2), and a chip is drawn down to 0.06 of its size (`RING_GONE`;
the row's own measure, a square root, 0.22 where it was 0.3). A ring of too few chips to reach (the block builder's five) stands as it did.
*The button.* The dots in the upper left open and shut the row. An app with no row but chips in the toolbar (the block builder, Air raid) had only the menu's Rings to put them away; the same dots, there, put the toolbar away and bring it back
(`body.bar-off`, `barHasChips`, `#bbHandle.bar`; gold while it shows, as they are while the row is open). With a row the dots are the row's, as before.
Probed in the block builder and chess at 1100 and 390 wide: the dots at (16, 16) toggled the toolbar; a chip pointed at said "Set red blocks"; the
row open had no plate, its tiles ran from edge to edge, the King's tile was the king alone and said "King". Part 1's dots check now allows the
dots where there is no row but a chip.
- **The open row is clear, the height of its tiles, and lets presses through** (1 Dec 2026: "I can still see the footer background.  it should
  be transparent.   also remove the small icons on top of the footer.   the height of the footer should be sized to fit the buttons.  pass the
  events of the footer to the main canvas if the user is not interacting with the buttons."; THE OPEN ROW IS CLEAR AND THE HEIGHT OF ITS TILES).
  Open, the row has no tint, blur or top rule, as it had none shut. The band over the tiles (--bb-peek, 56 px, which once held the dots, the
  lock, the × and the quick buttons) is cut off: the row is `--bb-full − --bb-peek` tall (108 px, its tiles 112 with the fisheye's largest),
  the tiles where they were on the screen, and the overlays that reckon by `--bb-h − --bb-peek` unmoved (the tool ring rides 8 px higher, clear
  of the largest tile). The loaded file's name sits just above it (`overflow-y: visible`). The row takes no press itself (`pointer-events:
  none`): one between its tiles reaches the field, one on a tile is the row's, and a drag begun on a tile still turns the row. The quick
  buttons (`quickActs`: the chess position editor's ✕ ✓ 🧽 ⌫, the hole editor's six, the editors' check, cancel and done) are chips at the end
  of the tool ring while the row is open (`data-quick`, a press to `onQuickAct`, a dim one nothing); `#bbQuick` is not shown. The checks that
  pressed them (parts 3, 4, 5) find them in the ring; part 6 checks the open row (clear, its tiles' height, a press between tiles reaching the
  field's canvas, one on a tile the row, chess's four quick buttons in the ring).

### Dec 1: a press between the tool ring's chips is the field's

**Dec 6: a drag beside the buttons turns the bar** ("paning the header and footer should work when a button is not hit. currently, the pan event is going to main view."). Dec 1's change sent the drag between the chips to the field with the press. Now a ring that turns takes the press on its own ground again (`makeRing`'s `layout()` sets `pointer-events: auto` while there is a ring), and so does the row of boards while it is open (`body.has-browser:not(.bb-collapsed) #boardBrowser`): a drag begun there turns it. A press there that never travels is handed to what lies beneath as a press, a release and a click (`passTapBelow`, pointer and mouse events; a synthetic touch is not sent). A flat row has nothing to turn and still takes nothing. Probed at 400 px wide: the row and the tool ring each turned under a 90 px drag begun between their tiles, and a tap between the chips reached the canvas. No smoke part run. The same day ("make it work on touch."): the tap handed down is a mouse's, and after a finger's touch on the field the field took it for that touch's echo (`mouseIsTouchEcho`) and dropped it; `passTapBelow` now marks its events (`window.__passTap`) and the echo test lets them by. Probed with touch events at 400 px: a finger's drag begun between the tiles turned the row and one between the chips turned the tool ring; a finger's tap between the chips straight after a tap on the field reached the canvas's mousedown with the mark set.

"the mouse events are not being passed to the main canvas if not interacting with the buttons", said of draw, then "do the
same for 3d and games". The board row already let a press between its tiles through (the row takes none, a tile its own).
The tool ring (`#gameBar`) did not: since Nov 28 it is always a ring, and `makeRing`'s `layout()` set the band to take the
pointer whenever it had chips, so the 60px band across the foot swallowed every touch between them. That line is gone; the
band keeps the `pointer-events: none` of its style, a chip has `auto`, and a drag begun on a chip still turns the ring.
Probed in Air raid on a 1280 window: the canvas is what is under the band at a tenth and nine tenths of the width, a chip
under its own middle. No smoke part run.

**The rings, again (Dec 5).** "there is an extra 0.00 that moves across the screen when I pan the rotation / move the tilt UI so it is
vertical on the left side of the scree / Show degrees in rotation / Hide tooltip, long press shows description / Don't pass the events to
the main view from the sliders / Remove double click". The 0.00 was trick shots' and the pool games' cut slope beside the target ball
(`cutSync`, `#tsCut`, Nov 28), which slid across the screen as the view turned; it is no longer shown (`CTL.cutSlope`, `CTL.cutDeg` are
still worked out for the checks). The tilt ring (`#tiltZone`) stands up the left edge, centred, `min(360px, 60vh)` tall: its marks laid down
it on the line chart as the turn ring's are across (`yawRingGeo(z, true)` measures its height), a larger tilt below, a drag up or down
(`sy`, the tilt under the finger staying under it). The turn ring's marks are degrees, 0° … 345° (N, E, S, W gone). Neither ring has a
`title`: each has a `data-desc`, said in the names' popup (#ringName) when a press is held still on it half a second (`ringDesc`: `arm` on
press, `cancel` once a drag engages, `lift` hides it 1.5 s after). Every pointer, mouse, touch, click, double click, context menu and wheel
event on a ring stops there (`ringDesc`'s set-up), so nothing reaches the field: a drag never pans and two quick presses are never the
field's double click to full screen. Checked with a probe on a phone viewport: a held press says the description, a drag up from 55° tilts
to 67.7° with the camera unmoved, a double tap and a double click on the turn ring leave full screen off; no page errors. The smoke test
was not run.

**Dec 6: the names' popup is draw's** ("the games footer's tooltip does not work like draw.html. make the tool tip in games work like draw.html"). What differed: the games ring said the name of the chip at its focus all the while it turned (Nov 27, THE RING SAYS WHAT IS AT ITS FOCUS), following it; a finger's press kept the name up through a drag and for 1.2 s after; and the label was a darker, larger plate that rose into place. Now `#ringName` wears draw's `.btn-name` (the chip's fill, hairline and shadow, 12px, dropping into place), `makeRing`'s `announce` says nothing, and `namesOnAsk` follows draw's rules: the mouse on a chip or tile says its name; a finger's press says it, a press that travels 4px takes it away, a tap leaves it 0.9 s, a press elsewhere takes it away at once; it stands 6px over the chip's full-size box. `__gameRing.said` is null now, so a check that read the focus's name while turning would fail. Probed at 400 px: the mouse on a chip said its name and leaving took it away; a finger's press said it and a 30 px drag took it away, the ring saying nothing as it turned. No smoke part run.

**Dec 6, later: the name follows the ring's focus again** ("games footer's tooltip is not like the draw footer. the tooltip should follow the current icen, like draw.html does."). The note above stopped `makeRing`'s `announce` on a misreading of draw: draw's ring says the name of the chip at its focus every frame it moves (`ring-focus`, THE RING SAYS WHAT IS AT ITS FOCUS there) and lets it go 0.9 s after it rests. `announce` runs again, standing the name 6px over the chip's full-size box as `namesOnAsk` does, and resting after 0.9 s (it was 1.2). The rest of that note stands: draw's look, and a finger's press that travels lets its own name go, after which the ring says its focus. `__gameRing.said` answers again. A second fault was found with it: `announce` made its own `#ringName` when `namesOnAsk` had already made one (a chip pointed at before the ring first turned), so there were two popups of one id, and the name said for the focus was written to the one nothing else hid or moved; `announce` takes the one that is there now. Probed at 400 px in the position editor: a drag begun between the chips turned the ring and the one popup said each chip at the focus in turn, centred on it (242, 206, 218, 176 px against the chip's own), and was gone 1.5 s after the release. No smoke part run.

**Dec 6, later still: the row says what is at its focus** ("the footer tooltip is still not working like draw.html. in games.html"). The two notes above were about the toolbar's ring; the foot Tom meant has the row of tiles in it too, and that said a tile's name only under the pointer or a finger, where draw's foot, turned, says the tile at its middle and the name follows it. `bbNoteSpin`, which every path that moves the row calls, now says the tile at the focus (`bbFocusIdx`) through `window.__nameSay` (namesOnAsk's own `say`, then gone 0.9 s after the last move). A tile with no name (a board, a move, a picture) still says nothing: BOARD_KIT's rule that pointing at such a tile is answered by the board stands. Probed at 400 px in the position editor: a drag begun between the tiles turned the row and the one popup said King, then FEN…, centred on the tile at the middle each time (226, 245, 261, then 151, 169 px), and was gone after the release. No smoke part run.

**Dec 7: the toolbar ring is on the Cauchy again** ("Switch to use cauchy in the toolbars in all applications, create an array of buttons.      The array of buttons is the physics."). Nov 27 took the ring off boma's tan of equal turns and laid it on the line chart x = s/(1 + |s|) (RING_LINE, wander's R1266); that was the wrong turn, and Tom had asked for the Cauchy. `makeRing` (THE CAUCHY IS THE STAGE) now gives the n chips one turn, chip k at (k − f)·π/n from the focus, laid by its slope x = P·s, so the chips spread by 1/(1 + s²). The slopes take one tangent a layout, tan(π/n), and the focus's own, then step out by tangent addition to the horizon (`RING_CAUCHY.slopes`); a drag reads a pixel back with one arctangent (`RING_CAUCHY.chips`). P puts the focus's neighbours a pitch apart; nothing is shrunk (Sep 27's "the lens spaces; it does not scale" again), and a chip past the bar's ends is off until the ring is turned to it, so a phone shows a window of the chips, not all of them small. The ring keeps the chips as an array, `__gameRing.buttons`: the play laid on the Cauchy's stage. The row of boards (`layoutBoardBrowser`) still lies on RING_LINE; it was not asked about. Probed at 390 px in Air raid: nine chips, the focus and a neighbour either side shown (123, 195, 267 px), a drag of 80 px turned it two chips; no page errors. No smoke part run.

**Dec 8: the rest of the rings on the Cauchy** ("Replace the remaining toolbars that are not cauchy"). Dec 7 left three bars on Nov 28's line chart
(x = s/(1 + |s|) of the half bar, each tile or mark shrunk with its room): the row of boards (`layoutBoardBrowser`), the heading ring (`#yawZone`)
and the tilt ring (`#tiltZone`). All three now lay item k at the turn (k − f)·π/n from the focus, by its slope at P·s, P = pitch/tan(π/n), the
slopes by tangent addition from one tan(π/n) a layout (RING_CAUCHY; `open` for the tilt, whose two ends are not joined), nothing shrunk, an item
wholly past the end not drawn. The board row's focus tile keeps its larger size (`BB_RING_MAG`, Nov 28's "the center icon larger"); a row whose
tiles all fit side by side stands as one even row, centred, as draw's and 3d's bars do (on a turn of four the fourth stands at the quarter turn,
with no slope, so mini golf's four numbers would lose one round the back). A drag reads its pixel back by one arctangent, so the board, heading
or tilt under the finger stays under it (`bbDragAt`, `yawRingGeo(z, down, n).cAt`); the coast keeps `bbDragAngle`, which agrees at the focus.
`RING_LINE` is gone. Measured in headless Chromium: at 1280 px thirty tiles stand 130, 132, 139, 148 px apart outward from the focus, four stand
in one even row centred at 640; on a phone the heading's marks are 60 to 62 px apart at the middle and a 60 px drag moved the heading a mark; no
page errors. The smoke check "bottom row a ring" is now "bottom row, even when it fits" (part 3).

**A few chips stand in a row** (Dec 8 2026: "proceed with your recommendations", after part 7's block builder check found its Remove chip gone,
on main as well). On the Cauchy a ring of n chips lays chip k at the turn (k − f)·π/n, so the chip opposite the focus stands at the horizon with
no slope and is not drawn: block builder's four tools showed three, Remove round the back. The row of boards had been given the rule for this the
same day (its tiles stand in one even row when they fit); `makeRing` had not. Now it does: while the chips fit side by side (n × the item's
extent within the bar) they stand in one even row, centred, the band taking no press, nothing to turn; past that the Cauchy's ring as before.
Measured in a probe: block builder's four chips at 504, 576, 648, 720 px, all shown, at 1280 px.

**The tilt and turn rings are gone** (Dec 8 2026: "Remove the tilt and rotation bars in games.html"). `#yawZone`, the ring of headings across
the top, and `#tiltZone`, the ring of tilts up the left edge, are taken out of the page with everything that was theirs: their handlers and
levers (`__yawLever`, `__tiltLever`), their measures (`YAW_STEP`, `TILT_STEP`, `yawRingGeo`), the marks `updateStripMarkers` laid on them
each frame, the long press that said what each did (`ringDesc`), and their styles. What moved the view by other ways stays: a long press
pulled turns and tilts it, two fingers twist and raise it, the keys still do, and `#ringValue` still stands at the foot saying the heading,
the tilt or the height while they do (`body.ring-held`, kept under its old name). `_turnViewTo` stays, the view's own turns use it. The
smoke test's rails check (part 1) now wants both rings gone; part 6's real drag of the tilt ring went with it. Measured in a probe: no page
error, no ring in the page, and a long press pulled 150 px turned the view from 0° to 45° and tilted it from 55° to 66°, the readout saying both.

**The heading and the tilt are pictures that move** (Dec 25 2026: "could you convert the readout on the  bottom for tilt and rotation to an
animation"). `#ringValue` at the foot said "Heading 33°" and "Tilt 62°" while a press pulled turned the view; it now shows two pictures 92 px
across and no word or number (`VIEW_PICS`, two inline SVGs, drawn again by `updateStripMarkers` in any frame the view has moved a tenth of a degree):
- **the turn**: the board from straight above, turning in a ring of marks (every 15°, longer every 45°) the way the real ones turn on the screen, a
  white mark at the top where it began, and a gold arc from there to a dot at the board's head: how far it has turned, the short way round;
- **the tilt**: the board from the side and an eye riding round it at the view's own height, looking at the board, with what it sees. The bright part of
  its way is as far as this view goes, from the floor right now (`_pitchFloor`, which rises with the height) to `PITCH_MAX`, so you see when it is at a stop.

They move because the view does: nothing plays on a clock, so they never lag behind the hand or go on after it. Every line lies on a dark one, for behind
them is whatever board is there. They come up with a short growth (0.16 s, none with reduced motion). A pinch, which twists as well, shows the turn beside
the height (a picture too since later the same day, below). The numbers are still there for a screen reader (`aria-label`).
Checked in part 1 (view pictures): a real press held and pulled in four steps, over 60° of turn and 13° of tilt, the drawn board turned as `st.yaw` and the same
way as the real one on the screen, the drawn eye at `st.pitch` and inside the bright part, no words, gone after; it fails on nine broken copies (the
turn mirrored or halved, the eye's place wrong or still, the whole way bright, the words back, the label or the height missing, never put away). By a probe:
two fingers pinched and twisted, a turn past half way round (the arc changes sides), 320×568, 844×390 and 390×844. Not checked: a real phone.

**The height is a picture that moves too** (Dec 25 2026: "replace the height readout on bottom for an animation"). While two fingers pinch (or a trackpad
does) "Height 1.09" stood beside the turn; there is now an eye on an upright pole over a row of boards seen from the side (`VIEW_PICS.high`):
- **the eye** climbs the pole as the view rises. The pole's foot is as low as the camera may come over the pieces (`camGeom`'s own floor) and its top as high
  as this game lets it go (`zoomMaxH`, or the field's 46.55), so you see when it is at a stop: in Crease the top is near, in 9-ball far. It goes by the
  height's logarithm, so that a pinch of the same size is a step of the same size anywhere on the pole, as it is on the boards;
- **the row** is your board, red, among its neighbours, as many as lie across the screen right now (`gridSpacingX` or `Z`, by the turn), so your board shrinks
  and more come in from both sides as you rise. Past some thirty they are fine teeth.

No word and no number on the screen; "height 1.32" is in the `aria-label`. Checked in part 1 (view pictures): pinched at five heights, the eye at the pole's
foot and at its top where the view can go no farther, higher at each step between, and the red board as wide in its row as a board in the middle of the
screen is on the screen (to 15%); it fails on seven broken copies (the pole by plain height, the row always the same, the eye still or upside down, the pole's
ends wrong, the word back, the label missing). By a probe: 390×844, 1280×800 and 1600×700; Crease, mini golf, 9-ball and Suds. Not checked: a real phone.

**The board you are on has a bright red border** (Dec 8 2026: "The selected board uses dark maroon and does not contrast the background color
of black"). `SELECT_MARGIN`, the border round the framed board, was 0x7a1a14, a maroon that sank into the black ground; it is 0xff3b30 now, a clear
red, still apart from the picked board's gold (`PICK_MARGIN`). Seen in a probe on checkers: the border reads plainly against the ground.

**An app may hold the camera** (Dec 14 2026, for the pool tables' first person view: "add a first person view to the menu. pick a random ball").
The field's camera circles a point on the ground, no lower than about a fifth of a board's width (`viewTo`'s `hFloor`) and tilted no less than
the app's floor (35° or more), so no view could stand at a piece. `applyCamera` now asks the app, every frame after placing its own camera, for
`cameraOverride()`: null leaves the field's view; `{ eye, look, fov, near }` in the world stands the camera at `eye` looking at `look`, with that
field of view and near plane (70° and 0.02 by default). The field's own view (its pan, turn and zoom, `st`) is untouched underneath and is back
the frame the app gives null; the near plane goes back to 0.1. Picking (`raycastGround`) uses the camera as drawn, so a tap lands where it is seen.

### The names' popup in rem (Dec 22)

The full smoke test ("Run the full suite") found the buttons' names (`#ringName`, Dec 6, as draw's) set in 12px/16px, so a larger system text size did not carry
them as it does all other text (Oct 24: "font size is way to small. its not respecting system font size."). .75rem/1rem now, the same at the usual size.

### A double click opens full screen without the browser's notice, and does not close it (Dec 25)

"double click should not show text readout", then "it says "drag from top" (Chrome's own notice on Android, "Drag from top and touch the back button to exit full screen", which no page can
hide or change), then "double click should not cancel full screen". This takes the place of what the two notes of Dec 1 say of the browser's full screen and of a double click going back.
- **The browser's full screen is not asked for** by a double click, on a board (`focusOpen`) or a lab's (`soloOpen`): the board fills the page, and the browser's own bars stay. The menu's
  Full screen still asks for it, notice and all; a double click with it on brings no notice, and closing a board shown alone leaves it on (a lab's had ended it).
- **In full screen a double click is two taps**, the game's, on a board in its place; on one panned or zoomed off it, it puts it back, as everywhere. `framedAsDefault` knows full screen's own
  place (`FOCUS_FIT`). A hint doubled in chess is still played. In the labs' view it does nothing.
- **The ways back**: an × where the menu's button was (`#focusShut`, the labs' own ring, theirs moved to the same place), since a phone has no Escape; Escape; and the browser's Back
  (`aloneStep`: a step laid in the history as the view opens, taken by `popstate`), which had worked through the browser's full screen and would now have left the page. Shut
  by the × or Escape, the step stays and is used by the next opening, so one Back after that does nothing seen.
- **Checked** (part 5, the labs alone and the board full screen): the browser's full screen asked for 0 times, a second double click leaving it open with both taps the game's, shut by the ×,
  Back and Escape; on the page before this it fails. By a probe with real touches at a phone's size in Bell pond, chess, Simon and 8-ball. Not tried on a phone.

### Full page: a drag let go past the board's edge ends (Dec 25)

Found while building Burning glass. `#focusCover`, the clear sheet round a board that fills the page, stops every press on it, and it stopped the release of a press begun on the board as well: a mouse let go past the edge
left its drag on, and the next press went on with it (a handle left 6 notches back slid to 2). In every game with a drag, by mouse only: a finger's release goes to where it was put down. The sheet now lets `pointerup` and
`mouseup` by while the field has a press under way (`turn.active`); a press on the sheet itself never starts one, so it is kept as before. **Checked** in part 7 (Burning glass, full page), and part 5's checks of the full page
run by themselves.
- **`BOARD_KIT.maker(CORE, C, { still, ask })`** (the same day): boards made on workers, the board played first and then the largest, asks not made again dropped. Bell pond and Rill carried it word for word; they and Burning
  glass use the one copy.
- **`BOARD_KIT.slots(names, many, make, { fine, still })`** (the same day, for Rubber band): the meshes and pictures lent to the boards on the screen, which Bell pond, Rill and Burning glass each carried word for word. All four use
  the one copy. It showed a fault in them: a board 200 px across or more took only a large picture, and with more of those in view than there were (16, or 24 for Bell pond) the rest held still: a dark floor, a calm
  pond, a hill as it began. Now such a board wears a small one, the one being played always has a large one, and there are 28.
- **`PEEK_KIT(G)`** (the same day, for Crackle; Suds' own lines, moved out whole): a game of a few moves, each looked at before it is made. Press and what would come of a move is shown, slide to another, let go and it is made, slide off and
  nothing is. The kit has the hold, the claim on the press, ↶ ↻ and Z, par, stars and best, the levels and the sounds' settings, the boards that play their answer, the pictures and when they are painted, the title; the game brings what a
  board is, what a finger means, what a move does and how it all looks (the list is over the kit, in `games.html`). What to mind: `keepsPress` while something is held, or the long press takes it; the field says a press is over
  (`turn.active`) before it tells the game, so letting go is told from being cut short only in `onPanEnd`; a double click has made its moves by the time it is known for one, so `onDoubleTap` takes them back (`PRESS`); a board
  is never written on, for the checks hold it against what a worker makes. It stands just before Suds. Crease, the third game on it, needed one thing more: a move only `begun`, a hand on the way from one spot to another, which is shown but which letting go does not make. And a key that is the game's and the field's both (Z undoes, and draws the boards closer together) is caught first, on the way down (`true`), and stopped, whether or not there was anything to undo. Suds' check was run again on it, with five faults put in the kit: it fails on each, and so does Crackle's on those that touch it. Marbling, the fourth (Dec 26), needed nothing new in it, but it is the first whose move is any place at all and not one of a few: there `hold` says "another" only when a ring has gained or lost its fleck, or the tick would be heard at every pixel the finger goes.

### Full page: Escape goes back to the board, not out to the field (Dec 25)

Found while building Twang, in every game. Escape shuts the full page (`focusClose`), and the same press went on to the field's own Escape, which flies out till the whole field is in view: the board you had filled the page with was left a speck.
The field's now leaves alone an Escape that something else has answered (`defaultPrevented`). The × and the browser's Back never did it. **Checked** in part 5 (Twang): the view as near after Escape as before the page was filled; on the page before this it fails.

### The bottom toolbar is away till it is asked for (Dec 26)

"also turn off the bottom toolbar by default". The ring of small buttons at the foot (`#gameBar`: ↶ ↻ in Suds, Crackle, Crease and Marbling, the block builder's colours, 3D Tetris's turns, Air raid's weapons) had been up in every game that has one, and the dots in
the upper left put it away till the page was next loaded. Now the page begins with `body.bar-off`, and the bar shows only in a game whose player has turned it on, by the dots or by the menu's new item, Bottom toolbar (`syncBar`, `turnBar`).
- **Kept, and game by game** (`field.bar`, { id: whether it is up }; for its first hour a list of ids, which is still read): one who wants the ↶ up in Suds has not asked for it everywhere.
- **Up at first in three games** (the same day; the owner, asked whether the block builder, 3D Tetris and Air raid should start with it on: "yes. those are ok"): the block builder's colours are nowhere else, and on a phone, with no keys, neither are 3D Tetris's turns
  and Air raid's weapons. Such a game says `barOn: true`; it can be put away there as in the others.
- **Why the menu has it too**: in 3D Tetris the dots are the × while a piece falls, and there are no dots before the first game, for there are no chips. The item is hidden where a game has no bar of its own.
- **An app with a row of boards is left as it was.** The bar there holds only the row's own buttons (an editor's Done, Cancel, Undo; `quickActs`), up while the row is open, and its dots open the row; put away, they could not have been got at.
- **The dots say what they do.** Going from a game with the bar to one with a row, they had gone on being called "Show the bottom toolbar".
- In full page the dots and the menu are away, so the bar is as it was when the page was filled.
- **What only the bar can do** in the other four: nothing. ↶ is Z and the menu's Undo, ↻ the menu's Reset.
- **Checked**: part 7's block builder (up at first, the dots, kept, the menu), its Marbling (away, though other games' are up), and the checks that press a chip ask for the bar first (`barUp`, tests/harness.mjs).

**Dec 27: a piece may keep some of its own colour in the shade** (`geometry.userData.fill`, 0 to 1; for Paint cube, `docs/puzzles.md`). Beside `unlit` (all of it) there was nothing between: a side turned from the light is at a quarter of what the lit side is, and where the colours are what a game is about that is too dark. It is one line in the shader of a
piece that asks (`mix(outgoingLight, diffuseColor.rgb, fill)`); every other piece has the material it had. Checked on the screen by part 7's "paintcube".

**Dec 31: the smoke test on a slow runner** ("yes", to a full smoke test after the fireworks). The page had no fault; four things in the test did:
- **Pinwheels took 245 s of part 8 on one run and 514 s on the next**, and the part was stopped at its twenty minutes. Its look at the painted board read 1,600,000 dots one at a time, 210 to 280 s of it on CI's machines and 5 s here. The picture is
  read once a painting now, the same dots, 0.3 s here. A check that looks at a picture reads it whole.
- **Part 5 ran out of time too** (19½ minutes of checks), so its pool games from Twang on, and what follows them, are part 10.
- **View pictures**: its press was held for 900 ms and not till the page had taken it for a hold (`held`), so on a slow runner the pull panned the view; and what a pinch shows, for 1.2 s, was looked at after it had gone. It is looked at in the frame it comes.
- **Twang failed once and its reason was lost**: a part stopped at its time limit never prints its list of failures. Each is said as it happens now (`failures.push` in tests/harness.mjs). The likeliest cause, the way back from full page measured while still
  gliding, waits for the view to stand (`calm`); it was not seen to fail again, alone on CI three times or here on a quarter of the machine.
