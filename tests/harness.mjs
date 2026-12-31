// What every part of the smoke test needs: the repo served on a free port, headless Chromium, the page loaded and
// its apps ready, the two helpers the page is given (__settle, __aim), the list of failures and how a run ends.
//
// tests/smoke.mjs was one file of 8,562 lines (12 Nov 2026: "1,2,3,4,5,6", to a list whose sixth was "Games: split
// its smoke test like draw's"). Its checks were already cut into seven parts that shared nothing but what stood
// above the first, so each part is now a file (tests/part1.mjs … part7.mjs) that runs on its own or side by side,
// and this file is what stood above and below them. A part begins `const T = await begin(k, () => current)` and
// ends `await T.finish()`. The waits every part uses are here too (`drawn`, `frame`, `held`, `tapTouch`, `onClock`).
//
//   BASE_URL=http://host/        test an already-running server instead of serving the repo
//   LIBS_DIR=path/node_modules   serve three.js, chess.js and unzipit from local npm copies (three@0.128.0,
//                                chess.js@1.4.0, unzipit@2.0.1), for a sandbox where the CDNs are blocked
//   SETTLE_MS=1500               the time each app gets to run
//   CHROMIUM_PATH=…              another Chromium
//
// Console errors (a CDN hiccup, the coach's sign-in check) are printed but do not fail the run; uncaught exceptions do.

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SETTLE_MS = Number(process.env.SETTLE_MS || 1500);   // time each app gets to run
export const PARTS = 10;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
                '.wasm': 'application/wasm', '.json': 'application/json' };

function serve(){
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    try {
      const body = await readFile(join(ROOT, path || 'index.html'));
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* A REQUEST TO ANOTHER SERVER IS GIVEN 20 SECONDS (Oct 28): a library from a CDN that never answered held a part's page past two
   minutes, even waiting for the page's own content alone (a script in the head holds the parsing). Every request off the test's own
   server is fetched here with a time limit and dropped past it, as if the network had refused it, which the page already copes
   with. Registered first, so the LIBS_DIR routes below (registered later, asked first) still serve their files.
   Every page the test opens gets it (`timeLimit`): the share links' and puzzle makers' pages of their own timed out without it. */
export const timeLimit = pg => pg.route(u => !/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u.href) && !/^(data|blob):/.test(u.href), async r => {
  try { const res = await r.fetch({ timeout: 20000 }); await r.fulfill({ response: res }); }
  catch { try { await r.abort(); } catch {} }
});

/* WAITS THAT COUNT WHAT THE PAGE COUNTS (12 Nov 2026: "1,2,3,4,5,6", the first "Games: fix the flaky checks and move to the newer
   browser"). The page does most things as a frame is drawn: a game's clock steps (a quarter of a second a frame at most), a hold
   is decided, a touch is handed over, the row's class follows its switch, the camera glides. In the software renderer a frame
   can take seconds (with Playwright 1.63.0's Chromium the first frames of a field took 5 to 36 s in a sandbox, the page's own
   thread idle), so a wait of so many seconds on the wall says nothing of how far the page has got. The checks were found one
   CI run at a time, each with its own copy of a helper; these are the helpers, for every part.

   drawn(page, ms, n)   waits ms and until n frames (two unless said) have been drawn since it was called: what a fixed wait
                        after real input should have been. With frames quicker than ms it is the wait it replaced; two
                        minutes at most should no frame come.
   frame(page, ms)      one frame and ms (a fifth of a second unless said) at least: the step of a loop that looks again.
   held(page, ms)       for a press held: until a frame has come after the hold's 600 ms are up (the page decides a hold a
                        frame late, `_holdTok`), and ms (1.4 s unless said) at least; a minute at most.
   tapTouch(cdp, p, id) a finger's tap at p: the press and the lift sent without waiting between. The browser hands a touch to
                        the page as a frame begins and answers only then, so a lift sent after the press's answer is handled a
                        frame or two after the press (26 s apart, measured), longer than a touch may rest and still be a tap.
   onClock(page, read, ok, secs, clock)
                        looks with read() every quarter of a second until ok(state), giving it secs of the game's own clock
                        (clock(state), `state.t` unless said) and five minutes of the wall's at most. */
export const drawn = (page, ms = 0, n = 2) => page.evaluate(([ms, n]) => new Promise(ok => { const t0 = performance.now(); let k = 0; setTimeout(ok, 60000 * n);
  const f = () => { if (++k >= n) setTimeout(ok, Math.max(0, ms - (performance.now() - t0))); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), [ms, n]).catch(() => page.waitForTimeout(ms));   // (a page that went elsewhere meanwhile: the plain wait)
export const frame = (page, ms = 200) => drawn(page, ms, 1);
// A DRAG THAT MOVES THE VIEW (Dec 31): it sets off as it is pressed, both places known beforehand. A press that rests 600 ms and is then pulled turns and tilts the
// view, as it should (Sep 23), and a drag that waited two frames after the press rested that long on a slow machine (Fair share, on CI).
export const panBy = async (page, a, b) => { const M = page.mouse; await M.move(...a); await Promise.all([M.down(), M.move(...b, { steps: 6 })]); await drawn(page, 100); await M.up(); await drawn(page, 400); };
// THE VIEW AT REST (Dec 31): a double click brings a board into the full page by a glide, a share of the way a frame, so on a slow machine it was still going two
// seconds after and a place worked out then was not the one the mouse came to (Marbling's first drop, on CI). This waits until the camera stands: three looks alike.
export const calm = page => page.evaluate(async () => { const W = window.FIELD_WORLD, t0 = performance.now(); let a = '', n = 0;
  while (n < 3 && performance.now() - t0 < 30000){ await new Promise(ok => setTimeout(() => requestAnimationFrame(ok), 150)); const b = [...W.camera.position.toArray(), ...W.camera.quaternion.toArray(), ...W.camera.projectionMatrix.elements, W.target.boardX, W.target.boardZ].map(v => v.toFixed(5)).join(); n = b === a ? n + 1 : 0; a = b; } });
// the buttons at the foot are away till they are asked for (Dec 26: "turn off the bottom toolbar by default"): asked for, as the menu's Bottom toolbar does
export const barUp = async page => { if (await page.evaluate(() => { const off = document.body.classList.contains('bar-off'); if (off) document.getElementById('bBar').click(); return off; })) await drawn(page, 400); };
// THE FAR FIELD OF A GAME ON PEEK_KIT (Dec 26, "turnoff motion in the far field"): what a board wears by how wide it is on the screen, which this sets by putting it as far off as that wants (`window.__lookAt([c, r], px)`: its pieces there; the field's own number is always 200, and
// says nothing). `wide`: that width is the true one; under 75 px no board is asked for, and they wear a good many different pictures between them, each a finished board (or, in a game that says `atFirst`, one as it is at first), painted once, and nothing with it but that picture's own pieces (`tall`: Paint cube's cube); one waiting to be made wears one too and is asked for, but the one being played is empty till it comes; a small
// one lies as its answer leaves it and is not painted again; a larger one goes on from there, by its own clock, and one that goes off stops where it is (`atFirst`: with moves made it is as at first again, painted once). All true, or what was not
export const farStill = page => page.evaluate(async () => {
  const A = window.getFieldApp(), D = A._debug, W = window.FIELD_WORLD, V = W.THREE.Vector3, cam = W.camera.position, way = new V(), out = {}, rest = ms => { const t = performance.now(); while (performance.now() - t < ms); };
  const off = px => { W.camera.getWorldDirection(way); way.y = 0; way.normalize(); let a = 0, b = 1e4; for (let i = 0; i < 60; i++){ const d = (a + b) / 2; W.itemAt.x = cam.x + way.x * d; W.itemAt.z = cam.z + way.z * d; if (W.itemWide() > px) a = d; else b = d; } }, look = window.__lookAt = ([c, r], px) => { off(px); return A.cellItems(c, r, 200); };
  const key = q => D.pkey(D.boardIdx(...q), D.levelOf(...q)), lies = w => D.atFirst ? !w.made && D.over(w) === '' : w.made === w.X.par && D.over(w) === 'done', asked = q => D.JOBS.has(key(q)) || D.BOARDS.has(key(q)), slot = L => [...D.SLOTS.f, ...D.SLOTS.c].find(s => s.kind === L[0].kind), still = L => { if (!/^..S\d*$/.test(L[0].kind)) return false; const on = D.STILLS[+L[0].kind.slice(3)].on || []; return L.length === 1 + on.length && on.every((p, i) => p === L[i + 1]); }, leave = ([c, r]) => { for (const [k, g] of D.GAMES) if (g.c === c && g.r === r) D.GAMES.delete(k); };
  out.wide = [40, 100, 300].every(px => { off(px); const h = W.boardW() / 2, at = k => { const q = new V(W.itemAt.x - way.z * h * k, 0, W.itemAt.z + way.x * h * k).project(W.camera); return [q.x * innerWidth / 2, q.y * innerHeight / 2]; }, a = at(-1), b = at(1); return Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - px) < px * 0.02; });
  const cells = Array.from({ length: 80 }, (_, i) => [90 + i % 10, 90 + Math.floor(i / 10)]).filter(q => !asked(q)), kinds = new Set(); out.shared = cells.length > 70 && cells.every(q => [30, 73].every(px => { const L = look(q, px); kinds.add(L[0].kind); return still(L); })) && kinds.size > 9; out.unasked = !cells.some(asked);
  for (const t = performance.now(); performance.now() - t < 20000 && D.STILLS.some(P => !P.done);){ cells.forEach(q => look(q, 60)); await new Promise(ok => setTimeout(ok, 60)); }
  const pics = D.STILLS.map(P => P.S && P.S.w && P.S.w.X ? lies(P.S.w) : P.done), once = D.STILLS.map(P => P.S && P.S.last); cells.forEach(q => look(q, 60)); out.pictures = pics.every(Boolean) && D.STILLS.every((P, i) => (P.S && P.S.last) === once[i]);
  const six = cells.slice(0, 6); out.waits = six.every((q, i) => { const L = look(q, i % 2 ? 90 : 300); return still(L) && L[0].kind === look(q, 60)[0].kind; }) && six.every(asked);
  { const q = cells[7], was = D.LIVE; D.LIVE = { c: q[0], r: q[1] }; const L = look(q, 300), s = slot(L); out.empty = L.length === 1 && !!s && !!s.w.blank && !s.w.held; D.LIVE = was; leave(q); }
  const q = [1, 0], k = key(q); D.BOARDS.set(k, D.C.board(D.boardIdx(...q), D.levelOf(...q))); D.IDLE.delete(k); leave(q);
  // (`see` looks at it for so long, and says how often it was painted, and what is on it)
  const X = D.BOARDS.get(k), see = (px, ms) => { let n = 0, last = null, kind = ''; const t = performance.now(); do { const L = look(q, px), s = slot(L); kind = L[0].kind[2]; if (s && s.last !== last){ n++; last = s.last; } rest(12); } while (performance.now() - t < ms); const o = D.IDLE.get(k); return { n, kind, made: o && o.w.made, held: !!o && o.w.held != null, o }; };
  see(100, 300); const a = see(100, 400), t0 = a.o.t, b = see(200, 60); out.finished = lies(a.o.w); out.stands = a.n === 1 && a.kind === 'C'; out.goesOn = b.kind === 'F' && lies(b.o.w) && t0 < 0 && b.o.t > t0;
  a.o.t = D.consts.LEAD + 0.02; const d = see(200, 400), e = see(100, 1500), t1 = e.o.t, f = see(100, 400); out.plays = d.held && d.n > 2 && d.made === 0; out.stops = !e.held && e.made === 0 && f.n === 1 && f.made === 0 && f.o.t === t1;
  // (and one with a move made: left there, or as at first again)
  f.o.t = D.consts.LEAD + 0.02 + D.consts.MOVE_T; const g = see(200, 300), h = see(100, 700), i = see(100, 400); out.moved = g.made === 1 && h.made === (D.atFirst ? 0 : 1) && !h.held && i.made === h.made && (!D.atFirst || lies(i.o.w) && i.o.t < 0 && h.n <= 2 && i.n === 1);   // (without `atFirst` a move under way ends as it would, which may take longer than this looks)
  const bad = Object.keys(out).filter(k => !out[k]); return bad.length ? bad.join() + ' ' + JSON.stringify({ kinds: kinds.size, pics, a: [a.n, a.kind, a.made], b: [b.n, b.kind, b.made], d: [d.n, d.held, d.made], e: [e.n, e.held, e.made], f: [f.n, f.held, f.made], g: [g.n, g.held, g.made], h: [h.n, h.held, h.made], i: [i.n, i.made] }) : '';
});
export const held = (page, ms = 1400) => page.evaluate(ms => new Promise(ok => { const t0 = performance.now(); setTimeout(ok, 60000);
  setTimeout(() => requestAnimationFrame(() => setTimeout(ok, Math.max(0, ms - (performance.now() - t0)))), 700); }), ms);
export const tapTouch = async (cdp, p, id = 1) => {
  const a = cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id }] }), b = cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await a; await b; };
export const onClock = async (page, read, ok, secs, clock = s => s.t) => { let s = await read(); const t0 = clock(s);
  for (let w = 0; w < 1200 && !ok(s) && clock(s) - t0 < secs; w++){ await page.waitForTimeout(250); s = await read(); } return s; };

/* begin(k, current): part k's server, browser and page, the page loaded on chess with its apps ready. `current` is a function
   that returns the part's own `current`, the check under way, which names an uncaught error: the checks set it as a plain
   variable, as they did in the one file, so the part hands over a way to read it rather than the checks being rewritten.
   What comes back is what the checks use by name: base, browser, page, failures, ids (every app's id) and cdp. */
export async function begin(k, current){
  const server = process.env.BASE_URL ? null : await serve();
  const base = process.env.BASE_URL || `http://127.0.0.1:${server.address().port}/`;

  const launch = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
  if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
  const browser = await chromium.launch(launch);
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await timeLimit(page);
  if (process.env.LIBS_DIR){
    const lib = f => readFile(join(process.env.LIBS_DIR, f));
    await page.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.module\.min\.js/, async r =>
      r.fulfill({ contentType: 'text/javascript', body: await lib('three/build/three.module.js') }));
    await page.route(/cdn\.jsdelivr\.net\/npm\/chess\.js@1\.4\.0\/\+esm/, async r =>
      r.fulfill({ contentType: 'text/javascript', body: await lib('chess.js/dist/esm/chess.js') }));
    // unzipit too, if it is there (unzipit@2.0.1): the EPUB check needs it.
    if (await access(join(process.env.LIBS_DIR, 'unzipit/dist/unzipit.min.js')).then(() => true, () => false))
      await page.route(/unpkg\.com\/unzipit@2\.0\.1\/dist\/unzipit\.min\.js/, async r =>
        r.fulfill({ contentType: 'text/javascript', body: await lib('unzipit/dist/unzipit.min.js') }));
  }

  console.log(`part ${k} of ${PARTS}`);

  const failures = [];
  // (each said as it happens as well as at the end, Dec 31: a part CI stopped at its time limit had a failure whose reason went with the list it never came to print)
  failures.push = (...L) => { for (const f of L) console.log(`  FAILED ${f}`); return Array.prototype.push.apply(failures, L); };
  page.on('pageerror', e => failures.push(`[${current()}] ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') console.log(`  console (${current()}): ${m.text().slice(0, 200)}`); });

  const T = { part: k, base, browser, page, failures, ids: [], cdp: null };

  T.finish = async function finish(){
    let code = 0;
    if (failures.length){
      console.error(`\n${failures.length} failure(s):\n` + failures.map(f => '  ' + f).join('\n'));
      code = 1;
    } else {
      console.log('\nall apps loaded without errors');
    }
    await browser.close();
    server?.close();
    process.exit(code);
  };

  try {
    // (not 'load': that waits on every request the page makes, and one from a CDN that never answered held a part's page load
    //  past two minutes on CI, Oct 28; the page is ready when its apps are, which the next line waits for)
    // (?app=chess: the page reopens the game last in, and these checks begin on chess)
    await page.goto(new URL('games.html?app=chess', base).href, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => Array.isArray(window.FIELD_APPS) && window.FIELD_APPS.length > 0
                                     && typeof window.setFieldApp === 'function', null, { timeout: 120000 });
    await page.waitForTimeout(SETTLE_MS);
    /* WHERE TO CLICK FOR A SQUARE (Oct 13): projected from the square's middle, then, if the field would read that pixel as
       another square (a click once landed a row off), the nearest pixel it reads as this one. Returns { x, y, ok }. */
    // (and after a flight to a board, until a board is framed and the camera has stopped: a check that pressed the dots
    //  1.5 s after flying, mid-flight, opened its editor on the board left before, Oct 13)
    /* (12 Nov 2026) The helpers below are put in every document the page loads, not only the first: a check that loads
       the page again (part 3's mini golf share link and reloads) found window.__settle gone ("__settle is not a function")
       once a flight there waited on it. `both` adds a function to every new document and runs it in this one. */
    const both = async fn => { await page.addInitScript(fn); await page.evaluate(fn); };
    await both(() => {
      // (still means unchanged at full precision over four looks a quarter second apart; with a board asked for, that board
      //  framed: a glide not yet begun, or creeping, passed a looser test and the click landed a row off, Oct 13)
      window.__settle = async (c, r) => {
        const W = window.FIELD_WORLD, t0 = performance.now(); let a = null, same = 0, there = false;
        for (let k = 0; k < (c == null ? 80 : 240) && same < 4; k++){       // (a flight across boards being recorded can take long on CI)
          await new Promise(ok => setTimeout(ok, 250));
          const p = W.camera.position, T = W.target, f = T.shown ? W.cellAt(T.boardX, T.boardZ) : null;
          there = !!f && (c == null || (f.c === c && f.r === r)); const q = p.x + ',' + p.y + ',' + p.z;
          same = (q === a && there) ? same + 1 : 0; a = q;
        }
        window.__lastSettle = { asked: c == null ? null : [c, r], there, ms: Math.round(performance.now() - t0) };
      };
      window.__still = () => window.__settle();
    });
    await both(() => {
      window.__aim = (n, col, row, nh) => {
        nh = nh || n;
        const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {};
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - (col + 0.5) / n) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - (row + 0.5) / nh) * bW * (L.cellH || 1)).project(W.camera);
        const x0 = (pv.x + 1) / 2 * innerWidth, y0 = (1 - pv.y) / 2 * innerHeight;
        // (on the screen and on the canvas too: a square's projection off the screen still reads as that square, and a click
        //  there reached nothing, Oct 13)
        const hit = (x, y) => { if (!(x >= 0 && y >= 0 && x < innerWidth && y < innerHeight)) return false; const el = document.elementFromPoint(x, y); if (!el || el.tagName !== 'CANVAS') return false;
          const q = W.uvAt(x, y); return !!q && Math.floor(q.u * n) === col && Math.floor(q.v * nh) === row; };
        if (hit(x0, y0)) return { x: x0, y: y0, ok: true };
        for (let R = 3; R <= 90; R += 3) for (let a = 0; a < 16; a++){ const x = x0 + R * Math.cos(a * Math.PI / 8), y = y0 + R * Math.sin(a * Math.PI / 8); if (hit(x, y)) return { x, y, ok: true }; }
        return { x: x0, y: y0, ok: false };
      };
    });
    T.ids = await page.evaluate(() => window.FIELD_APPS.map(a => a.id || a.name));
    console.log(`page loaded, ${T.ids.length} apps`);
    T.cdp = await page.context().newCDPSession(page);
  } catch (e){
    // (the page did not load: in the one file the same catch that ends a part's checks took this, and the run ended the same way)
    failures.push(`[${current()}] ${e.message}`);
    await T.finish();
  }
  return T;
}
