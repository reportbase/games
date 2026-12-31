// Smoke test, part 10 of 10: the pool games from Twang to zero-g pool, the labs, and the double click that shows a board alone.
//
//   node tests/part10.mjs            this part alone (LIBS_DIR, BASE_URL, SETTLE_MS and CHROMIUM_PATH as for npm test)
//   SHARD=10/10 node tests/smoke.mjs  the same, by the runner
//
// Cut from part 5 (Dec 31), its checks unchanged: on a slow runner that part ran past CI's twenty minutes.
// What every part needs is tests/harness.mjs.

import { begin, onClock, drawn, frame, held, calm } from './harness.mjs';

let current = 'page load';
const T = await begin(10, () => current);
const { page, failures, cdp } = T;

try {
  // (a finger's drag of a ball, as part 5 has it and says why)
  const dragOff = async at => { const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await Promise.all([send('touchStart', at(0)), send('touchMove', at(0.2)), send('touchMove', at(0.4))]); for (const f of [0.6, 0.8, 1]) await send('touchMove', at(f)); await send('touchEnd', []); };
  // TWANG (Dec 25: "This rubberband idea would be great with the pool engine", "Build Twang"): a board is the same made twice, here and on a worker, its careful hand's five pulls fly again as they did and
  // never move the band more than one peg; a random pull leaves no ball in a peg or on the band, nor do eight that did, and six that drove one through the band do not, and the engine's own cushions and hook as they were; the ways seen ahead are the start of the flight. A real
  // finger then plays that hand's game: taps on pegs (the same peg again puts the band back, unspent), pulls at half the finger's pace, a pull over a peg not counted, the count, stars and title right; a double
  // click on the finished board fills the page and leaves it finished, Escape shows it as large as it was (it had gone on out to the whole field), a tap plays it again; a board no one plays shows its hand's game.
  {
    current = 'twang';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'twang')));
    await drawn(page, 1200); await page.evaluate(() => window.__settle && window.__settle());
    for (let k = 0; k < 200; k++){ if (await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.gameAt(L.c, L.r); return !!(g && g.nine.X); })) break; await drawn(page, 150); }
    const tw = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Twang' }, L = D.LIVE, g = D.gameAt(L.c, L.r), X = g.nine.X, S = JSON.stringify, run = G => { let r; do r = G.next(); while (!r.done); return r.value; };
      const all = [X, run(D.twMake(7, 1)), run(D.twMake(11, 5))]; out.same = S(run(D.twMake(X.idx, X.lv))) === S(X) || 'not the same board twice'; const was = S([D.CUSH_ALL.length, D.CUSH_BOX, D.TRAP]), R = X.B[0].r, P = 0.24;
      out.hand = all.every(x => x.par === Math.max(1, x.go.reduce((a, q) => a + D.twDown(q.s), 0)) && x.go.length <= D.TW_N && x.go.every((q, i) => { const w = i ? x.go[i - 1].R : x.ring, more = q.R.filter(p => !w.includes(p)).length + w.filter(p => !q.R.includes(p)).length, s = D.simTw(q.B, x.P, q.R, q.K); return more <= 1 && q.K.ok && s.flung && D.twDown(s) === D.twDown(q.s); })) || all.map(x => [x.par, x.go.map(q => D.twDown(q.s))]);
      const clear = (x, ring, B, slack) => B.every((b, i) => b.sunk || Math.abs(b.x) < 11 && Math.abs(b.z) < 6 && x.P.every(p => Math.hypot(p[0] - b.x, p[1] - b.z) > P + R - slack) && D.twSpans(x.P, ring).every(s => D.twNear(s.p, s.q, [b.x, b.z]).d > R - slack) && B.every((a, j) => j >= i || a.sunk || Math.hypot(a.x - b.x, a.z - b.z) > 2 * R - slack));
      out.laid = all.every(x => clear(x, x.ring, x.B, 0)); let seed = 5, flew = 0, moved = 0, bad = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let n = 0; n < 150; n++){ const x = all[n % 3]; let ring = x.ring, B = x.B; const p = n % x.P.length, r = D.twWith(x.P, ring, p), b = r && D.twClear(B, x.P, r); if (b){ ring = r; B = b; moved++; if (!clear(x, ring, B, 0.001)) bad++; }
        const Z = D.twSpans(x.P, ring), i = n % Z.length, s = Z[i], f = 0.2 + 0.6 * rnd(), a = 6.283 * rnd(), l = 0.8 + 2.6 * rnd(), K = D.twPull(x.P, ring, i, [s.p[0] + (s.q[0] - s.p[0]) * f + l * Math.cos(a), s.p[1] + (s.q[1] - s.p[1]) * f + l * Math.sin(a)]); if (!K.ok) continue;
        const q = D.simTw(B, x.P, ring, K), v = D.simTw(B, x.P, ring, K, 0.7); if (!q.flung) continue; flew++; if (q.part || !clear(x, ring, q.final, 0.06)) bad++; if (!v.frames.every((fr, k) => fr.every((c, j) => Object.is(c, q.frames[k][j])))) bad++; }
      // (eight pulls that left a ball lying across the band while it was driven through another stretch or squeezed at a peg, Dec 25)
      out.crushed = [[6065, 1, [5, 1, 2, 6, 0], 2, [4.99, 2.68]], [3203, 4, [9, 0, 3, 4, 5, 6, 7], 4, [3.19, -1.63]], [6350, 1, [0, 5, 4, 3, 6, 1, 2], 0, [0.51, -2.42]], [3412, 3, [6, 5, 3, 1, 2, 8], 3, [5.9, 0.21]], [3821, 2, [0, 5, 1, 4], 0, [-0.07, -3.45]], [7784, 5, [8, 0, 10, 6, 1, 5, 9], 3, [5.3, 1.99]], [5083, 4, [5, 4, 7, 0, 8, 2, 9, 6, 1], 6, [-6.34, -1.38]], [7763, 4, [4, 7, 6, 8, 3], 4, [-1.93, 2.02]]].filter(([idx, lv, ring, i, q]) => { const x = D.twLay(idx, lv, 0), s = D.simTw(D.twClear(x.B, x.P, ring), x.P, ring, D.twPull(x.P, ring, i, q)); return !s.flung || !clear(x, ring, s.final, 0.06); }).length || true;
      // (and six that drove one clean through another stretch: in the quarter second the band takes home, no ball's way crosses a stretch but the one let go)
      out.through = [[3007, 3, [8, 0, 2, 1, 5, 4, 3, 7], 5, [6.92, 0.22]], [6011, 2, [1, 0, 5], 0, [-2.84, 1.15]], [3070, 1, [4, 3, 2], 0, [5.28, 0.34]], [3134, 5, [8, 1, 0, 4, 9, 2], 2, [5.41, 1.72]], [6155, 1, [5, 1, 3, 4, 6], 3, [-2.12, 2.27]], [6176, 2, [4, 2, 7, 0, 5, 6], 5, [-3.57, -5.41]]].filter(([idx, lv, ring, i, q]) => { const x = D.twLay(idx, lv, 0), s = D.simTw(D.twClear(x.B, x.P, ring), x.P, ring, D.twPull(x.P, ring, i, q)), side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        return x.B.some((b, j) => s.frames.slice(1, 17).some((g, k) => { const a = [s.frames[k][2 * j], s.frames[k][2 * j + 1]], c = [g[2 * j], g[2 * j + 1]]; return !isNaN(c[0]) && D.twSpans(x.P, ring).some((e, n) => n !== i && side(e.p, e.q, a) * side(e.p, e.q, c) < 0 && side(a, c, e.p) * side(a, c, e.q) < 0); })); }).length || true;
      out.flights = flew > 8 && moved > 40 && !bad || [flew, moved, bad]; out.left = S([D.CUSH_ALL.length, D.CUSH_BOX, D.TRAP]) === was; out.title = /^Twang — level 2 · five pulls · draw the band back/.test(D.twTitle(g)) || D.twTitle(g);
      const c = (L.c + 1) % 9, V = []; for (let k = 0; k < 400 && (V.length < 40 || new Set(V).size < 4); k++){ await new Promise(q => setTimeout(q, 50)); const it = A.cellItems(c, L.r, 60) || []; if (it.some(x => x.kind === 'tsPeg')) V.push(S(it.filter(x => x.kind === 'tsBandBit').map(x => [x.u, x.v, x.color]))); } /* (two seconds of it at the least, and on past the three it rests at the end of a game, Dec 31) */ out.idle = V.length >= 40 && new Set(V).size > 3 && A.cellItems(c, L.r, 60).filter(x => x.kind === 'tsPeg').length >= 7 || [V.length, new Set(V).size]; return out;
    });
    const gT = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.gameAt(L.c, L.r), N = g.nine, W = window.FIELD_WORLD, T = W.target, Q = window.LAB || {}, bW = W.boardW();
      const px = (x, z) => { const v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (Q.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (Q.cellH || 1)).project(W.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, H = N.grip, P = N.X ? N.X.P : [], on = N.ring || [];
      return { anim: !!g.anim, pulls: N.pulls, sank: N.sank, last: N.last, over: N.over, stars: N.stars, ring: on.join(), base: (N.base || []).join(), balls: S(g.balls), par: N.X && N.X.par, best: D.BEST[D.twKey(g)], title: D.twTitle(g), held: H && H.K && { i: H.i, q: H.K.q, ok: H.K.ok, sim: !!H.sim }, zoom: W.st.zoom, full: window.fieldFocus.on, still: !W.target.active,
        pegs: P.map(p => px(...p)), edge: px(9.4, 0), go: N.X ? N.X.go.map(q => { const f = [2 * q.K.q[0] - q.K.m[0], 2 * q.K.q[1] - q.K.m[1]]; return { ring: q.R.join(), R: q.R, i: q.K.i, q: q.K.q, from: px(...q.K.m), to: px(...f) }; }) : [] }; function S(B){ return B.map(b => [b.x.toFixed(4), b.z.toFixed(4), b.sunk ? 1 : 0]).join('|'); } });
    const until = async f => { let q = await gT(); for (let k = 0; k < 150 && !f(q); k++){ await drawn(page, 120); q = await gT(); } return q; }, send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }), pt = p => [{ x: p[0], y: p[1], id: 1 }];
    const tap = async (p, ms = 450) => { await Promise.all([send('touchStart', pt(p)), send('touchEnd', [])]); await drawn(page, ms); };
    const pull = async (a, b) => { const at = f => pt([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); await Promise.all([send('touchStart', at(0)), send('touchMove', at(0.2)), send('touchMove', at(0.4))]); for (const f of [0.6, 0.8, 1]) await send('touchMove', at(f)); await until(q => q.held); await drawn(page, 150); const h = (await gT()).held; await send('touchEnd', []); await drawn(page, 60); return h; };
    const T0 = await gT(), wrong = []; let q = T0;
    { const p = T0.go[0].ring !== T0.ring ? T0.go[0].R.find(k => !T0.ring.split(',').includes(String(k))) ?? T0.ring.split(',').map(Number).find(k => !T0.go[0].R.includes(k)) : +T0.ring.split(',')[0];   // (a peg on or off, and the same again)
      await tap(T0.pegs[p]); const a = await gT(); await tap(T0.pegs[p]); const b = await gT(); if (T0.go[0].ring !== T0.ring && a.ring !== T0.go[0].ring) wrong.push(['peg', p, a.ring]); if (b.ring !== T0.ring || b.balls !== T0.balls || b.pulls) wrong.push(['peg again', b.ring, b.pulls]); }
    { const s = await page.evaluate(() => { const D = window.getFieldApp()._debug, g = D.gameAt(D.LIVE.c, D.LIVE.r), N = g.nine, P = N.X.P; for (const [i, s] of D.twSpans(P, N.ring).entries()) for (let k = 0; k < P.length; k++){ if (N.ring.includes(k)) continue; const m = [(s.p[0] + s.q[0]) / 2, (s.p[1] + s.q[1]) / 2], d = Math.hypot(P[k][0] - m[0], P[k][1] - m[1]); if (d > 3.2 || d < 0.6) continue; const f = (d + 1) / d, q = [m[0] + (P[k][0] - m[0]) * f, m[1] + (P[k][1] - m[1]) * f]; if (!D.twPull(P, N.ring, i, q).ok) return [m, [2 * q[0] - m[0], 2 * q[1] - m[1]]]; } return null; });   // (over a peg: back as it was)
      if (s){ const [a, b] = await page.evaluate(s => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, Q = window.LAB || {}, bW = W.boardW(); return s.map(([x, z]) => { const v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (Q.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (Q.cellH || 1)).project(W.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }); }, s); const h = await pull(a, b), z = await gT(); if (!h || h.ok || h.sim || z.pulls || z.anim || z.ring !== T0.ring || z.balls !== T0.balls) wrong.push(['over a peg', h, z.pulls, z.ring]); } }
    let sum = 0; const got = []; for (let k = 0; k < T0.go.length; k++){ const s = T0.go[k], was = await gT(), w = was.base.split(',').map(Number), p = s.R.find(x => !w.includes(x)) ?? w.find(x => !s.R.includes(x)); if (p != null) await tap(was.pegs[p]); const r = await gT(); if (r.ring !== s.ring) wrong.push(['band', k, r.ring, s.ring]);
      const h = await pull(s.from, s.to); if (!h || h.i !== s.i || Math.hypot(h.q[0] - s.q[0], h.q[1] - s.q[1]) > 0.12) wrong.push(['pull', k, h, s.i, s.q]); q = await until(x => !x.anim); const flung = q.pulls === was.pulls + 1; if (!flung && q.pulls !== was.pulls) wrong.push(['count', k, was.pulls, q.pulls]); if (flung) sum += q.last; got.push(flung ? q.last : '–'); if (q.sank !== sum || q.base !== q.ring) wrong.push(['sank', k, q.sank, sum]); if (q.over) break; }
    // (a pull whose balls had come to rest a little elsewhere may have flung none and not been counted: the last ones, any that fling)
    for (let n = 0; n < 12 && !q.over; n++){ const s = await page.evaluate(n => { const D = window.getFieldApp()._debug, g = D.gameAt(D.LIVE.c, D.LIVE.r), N = g.nine, P = N.X.P, W = window.FIELD_WORLD, T = W.target, Q = window.LAB || {}, bW = W.boardW(), px = ([x, z]) => { const v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (Q.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (Q.cellH || 1)).project(W.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
        for (const b of g.balls) if (!b.sunk) for (const [i, s] of D.twSpans(P, N.ring).entries()){ const h = D.twNear(s.p, s.q, [b.x, b.z]); if (h.d > 2.6 || h.f < 0.15 || h.f > 0.85) continue; const k = 1 + 0.9 / h.d, q = [h.at[0] + (b.x - h.at[0]) * k, h.at[1] + (b.z - h.at[1]) * k], K = D.twPull(P, N.ring, i, q); if (K.ok && D.simTw(g.balls, P, N.ring, K, 0.5).flung) return [px(h.at), px([2 * K.q[0] - h.at[0], 2 * K.q[1] - h.at[1]])]; }
        return null; }, n); if (!s){ await tap(q.pegs[n % q.pegs.length]); continue; } const was = q; await pull(...s); q = await until(x => !x.anim); if (q.pulls === was.pulls + 1) sum += q.last; }
    const done = q; await page.evaluate(() => window.__settle && window.__settle()); q = await gT(); const z0 = q.zoom; await page.mouse.dblclick(...q.edge); await until(x => x.full); await drawn(page, 600); const f2 = await gT();
    await page.keyboard.press('Escape'); await drawn(page, 1500); await calm(page); const back = await gT(); await page.evaluate(() => window.__settle && window.__settle()); await tap((await gT()).edge, 600); const again = await until(x => x.pulls === 0 && x.still);
    const ok = tw && ['app', 'same', 'hand', 'laid', 'crushed', 'through', 'flights', 'left', 'title', 'idle'].every(k => tw[k] === true) && !wrong.length && done.over === 1 && done.sank === sum && done.stars === (sum >= done.par ? 3 : sum && sum === done.par - 1 ? 2 : sum ? 1 : 0) && (done.stars ? done.best >= done.stars : true) && /tap to play again · par \d/.test(done.title)
      && f2.full && f2.over === 1 && f2.sank === sum && !back.full && Math.abs(back.zoom - z0) < 0.1 * z0 + 3 && again.pulls === 0 && !again.over && again.balls === T0.balls && again.ring === T0.ring;
    if (!ok) failures.push('[twang] ' + JSON.stringify({ tw, wrong, got, sum, done, z0, f2: [f2.full, f2.over, f2.sank], back: [back.full, back.zoom], again: [again.pulls, again.over, again.ring, T0.ring] }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} twang: the board and its careful hand's game are the same made twice, no ball of 150 random pulls stops in a peg or on the band, the ways seen ahead are the flight's own; a real finger's five pulls sank ${got.join(', ')} (par ${T0.par}, ${done.stars} stars), a peg tapped twice and a pull over a peg cost nothing; a double click on the finished board fills the page, Escape shows it as large as it was, a tap plays it again; a board no one plays plays its hand's game`);
  }

  // THE POWER IS THE PLAYER'S (Dec 22: "The power bar resets when I move to a new board.  Only the player should be able to change it.   The default power
  // bar setting should be 50%."): half the bar the first time; a real tap on the bar sets it for the board, the next board, another game and the next
  // visit; the computer strikes at its own power and the player's is back for the player's shot; a solution asked for lends its power for one shot.
  // And the bar is slow (Dec 25: "the power bar is not  sensitive enough, it should move slowly so player can be precise"): a real drag moves the power from where it
  // is, wherever on the bar it began, half a unit to 8 px; past the end the way back answers at once; a slow press that hardly moves changes nothing; none of them shoots.
  {
    current = 'the power';
    const app = id => page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id);
    await app('nineball'); await drawn(page, 1500);
    await page.evaluate(() => { const A = window.getFieldApp(), L = A._debug.LIVE; A.onReset(L.c, L.r); }); await drawn(page, 600); await page.evaluate(() => window.__settle && window.__settle());   // (a fresh rack: the replay's check leaves it the computer's turn, when the bar is away)
    const pg = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.gameAt(L.c, L.r); return { p: g.power, v: D.POWER.v, half: D.POWER_0, kept: localStorage.getItem('trickshots.power'), next: D.gameAt(L.c + 1, L.r + 1).power, fill: parseFloat(document.querySelector('#tsPull div').style.height) }; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), D.POWER_0); }); await drawn(page, 500); const p0 = await pg();
    const bar = await page.evaluate(() => { const e = document.getElementById('tsPull'), r = e.getBoundingClientRect(); return e.style.display !== 'none' ? [r.left + r.width / 2, r.top + r.height * 0.75] : null; });
    const holdMs = ms => page.evaluate(ms => window.getFieldApp()._debug.holdMs(ms), ms);   // (a tap is a press shorter than the hold: told outright, for the renderer here is slow)
    await holdMs(1e7); if (bar) await page.mouse.click(...bar); await drawn(page, 500); const p1 = await pg();
    const slow = []; if (bar){ const [x, y] = bar, shots = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.gameAt(L.c, L.r); return g.shots + (g.anim ? 1 : 0); }), s0 = await shots();
      const drag = async (y0, ...ys) => { await page.mouse.move(x, y0); await page.mouse.down(); const at = []; for (const q of ys){ await page.mouse.move(x, y0 + q, { steps: 4 }); await drawn(page, 200); at.push((await pg()).p); } await page.mouse.up(); await drawn(page, 200); at.push((await pg()).p); return at; };
      await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), 40); }); await drawn(page, 200);
      slow.push(await drag(y - 120, -86));                                    // (80 px up past the slop, begun high on the bar: 5 down from 40, not to the finger)
      slow.push(await drag(y, 14, 6 + 24));                                   // (8 px a half, 24 px one and a half)
      await holdMs(0); slow.push(await drag(y - 60, 3)); await holdMs(1e7);   // (a slow press that hardly moves)
      await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), 58); }); await drawn(page, 200);
      slow.push(await drag(y, 150, 134));                                     // (to the end and well past, then 16 px back)
      slow.push(await shots() - s0); await page.evaluate(p => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), p); }, p1.p); await drawn(page, 300); }
    await holdMs(450);
    const comp = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.gameAt(L.c, L.r), mine = D.POWER.v, t = g.nine.turn; g.nine.turn = 1; g.power = 13; D.ownPower(g); const a = g.power; g.nine.turn = 0; D.ownPower(g); const b = g.power; g.power = 9; g.lent = true; D.ownPower(g); const c = g.power; g.lent = false; D.ownPower(g); g.nine.turn = t; return [a === 13, b === mine, c === 9, g.power === mine, D.POWER.v === mine].join(); });
    await app('stackpool'); await drawn(page, 1000); const p2 = await pg();
    const ok = p0.half === 31 && p0.p === 31 && Math.abs(p0.fill - 50) < 1 && !!bar && p1.p > 40 && p1.p === p1.v && p1.kept === String(p1.v) && p1.next === p1.v && Math.abs(p1.fill - (p1.v - 2) / 58 * 100) < 1 && comp === 'true,true,true,true,true' && p2.p === p1.v && p2.next === p1.v && JSON.stringify(slow) === '[[35,35],[35.5,36.5,36.5],[36.5,36.5],[60,59,59],0]';
    if (!ok) failures.push('[the power] ' + JSON.stringify({ p0, bar, p1, slow, comp, p2 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} the power is the player's: half the bar at first, a real tap on the bar sets it (${p1.p}) for the next board and another game and keeps it, a drag moves it from where it is, half a unit to 8 px, and shoots nothing, the computer's shot and a solution's leave it as it was`);
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), D.POWER_0); });
  }

  // A BALL FALLS INTO ITS POCKET (Dec 22: "The animation for balls falling in pockets is unnatural.  Its like they are falling in a drain and the balls get
  // tiny."): from any side and speed it is wholly under the cloth within a quarter of a second, never thrown about, never through the cloth beside the
  // hole; on the table it is drawn at its own size, lower and darker; a shot that ends with the ball going down waits for it.
  {
    current = 'pocket drop';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'eightball'))); await drawn(page, 1000); await page.evaluate(() => window.__settle && window.__settle());
    const pd = await page.evaluate(() => {
      const S = window.FIELD_APPS.find(a => a.id === 'stackpool')._debug, D = window.getFieldApp()._debug, out = { n: 0, bad: 0, most: 0 }, q = 0.85;
      for (const rad of [0.28, 0.45]) for (let a = 0; a < 12; a++) for (const v of [0.5, 4, 12, 30, 55]) for (const off of [-0.6, 0, 0.6]){ const A = a * Math.PI / 6, w = S.dropOf(-0.8 * Math.cos(A), 0, -0.8 * Math.sin(A), v * Math.cos(A + off), 0, v * Math.sin(A + off), rad, 0, 0, q); out.n++; out.most = Math.max(out.most, w.length / S.DROP_HZ);
        let ok = w[w.length - 1][2] <= -2 * rad; for (let k = 1; k < w.length; k++){ const [x, z, y] = w[k], c = y + rad, d = Math.hypot(x, z); if (Math.hypot(x - w[k - 1][0], z - w[k - 1][1], y - w[k - 1][2]) * S.DROP_HZ > 75 || (y < -0.001 && Math.abs(c) < rad && d + Math.sqrt(rad * rad - c * c) > q + 0.03)) ok = false; } if (!ok) out.bad++; }
      // (the white and the 3 alone on the table: it is the game the 8-ball check left, and in one the computer had put the 3 down already, Dec 24)
      const L = D.LIVE, g = D.gameAt(L.c, L.r), was = g.balls, o = g.balls.find(b => b.n === 3); g.balls = g.balls.map(b => ({ ...b, sunk: !b.cue && b.n !== 3 })); const w = g.balls.find(b => b.cue), b3 = g.balls.find(b => b.n === 3); Object.assign(b3, { x: 9, z: 4 }); Object.assign(w, { x: 7, z: 2 });
      const s = S.strikeOf(Math.PI / 4, 0, 0, 14, 0.6, 0), F = S.simulate(g.balls, s.u, s.speed, s.w, s.vy), sk = F.sunk.find(p => p.n === 3), at = dt => { g.anim = { s: F, id: {}, wait: true, t0: performance.now() - (sk.t + dt) * 1000, speed: 1, heard: 1e9, rk: 1e9, rot0: g.rot.slice() }; return D.itemsOf(D.liveView(g)).filter(i => i.kind === 'tsB3')[0]; };
      const up = at(-0.05), dn = at(0.1), gone = at(0.4); out.seen = [!!up && !!dn && dn.scale === up.scale, !!dn && dn.lift < up.lift, !!dn && dn.color < up.color, !gone].join();
      const F1 = { ...F, frames: F.frames.slice(0, Math.floor(sk.t * 60) + 2), heights: F.heights.slice(0, Math.floor(sk.t * 60) + 2) }, shots = g.shots; g.anim = { s: F1, id: {}, wait: false, t0: performance.now() - (sk.t + 0.1) * 1000, speed: 1, heard: 1e9, rk: 1e9, rot0: g.rot.slice() }; D.liveView(g); out.waits = !!g.anim;
      g.anim = null; g.balls = was; g.dirty = true; return out; });
    const ok = pd.n === 360 && pd.bad === 0 && pd.most <= 0.27 && pd.seen === 'true,true,true,true' && pd.waits;
    if (!ok) failures.push('[pocket drop] ' + JSON.stringify(pd));
    console.log(`${ok ? 'ok  ' : 'FAIL'} a ball falls into its pocket: ${pd.n} ways in, all under the cloth within ${pd.most.toFixed(2)} s, none thrown about; drawn at its own size, lower and darker, then gone; the shot waits for it`);
  }

  // DOMINO CHAINS (Dec 5: built in wander as play-chain.html, then "I never want games in wander" and "Yes" to building it here): a board made
  // from its pocket backwards with a solution the engine plays; the tray's balls on the rail, a drag puts one on the cloth and back; a shot with
  // the tray not emptied fails and puts the balls back as set; the board's own solution sinks the gold with every ball moved, three stars at the
  // second try; a board no one plays shows its solution.
  {
    current = 'dominochains';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'dominochains')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const made = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = [];
      for (let lv = 1; lv <= 5; lv++){ const it = D.chnMake(3000 + lv, lv); let r; do { r = it.next(); } while (!r.done); const L = r.value;
        out.push(L ? [L.B.filter(b => b.n < 16).length - 2, L.tray.length, L.B.filter(b => b.n >= 16).length].join('/') : 'none'); }
      return out.join(' '); });
    const ch = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Domino chains' && A.id === 'dominochains' };
      const L = D.LIVE; if (!L) return { ...out, none: true };
      let g = null; for (let k = 0; k < 600 && !g; k++){ g = D.gameAt(L.c, L.r); if (!g) await new Promise(r => setTimeout(r, 50)); }
      if (!g) return { ...out, none: 'never made' };
      const b = g.balls.find(q => q.tray), o = D.chnSoon(g.idx, g.lv).B.find(q => q.n === b.n);
      out.tray = !!b && b.sunk && b.z > 5;
      A.claimsPan(D.Ub(b.x), D.Vb(b.z), null); A.onPan(0, 0, { u: D.Ub(o.x), v: D.Vb(o.z) }); A.onPanEnd();
      out.placed = !b.sunk && !b.tray && Math.hypot(b.x - o.x, b.z - o.z) < 1e-9;
      A.claimsPan(D.Ub(b.x), D.Vb(b.z), null); A.onPan(0, 0, { u: D.Ub(0), v: D.Vb(D.chnTrayAt(0)[1]) }); A.onPanEnd();
      out.back = b.sunk && b.tray && b.x === D.chnTrayAt(b.slot)[0];
      const fly = async () => { D.shoot(g); for (let k = 0; k < 400 && g.anim; k++){ await new Promise(r => setTimeout(r, 50)); D.viewOf(L.c, L.r); } };
      g.ang = Math.atan2(-g.balls[0].z, -g.balls[0].x); await fly();
      out.miss = [g.nine.tries, g.nine.over, /^missed: /.test(g.nine.said), g.balls.filter(q => q.tray).length > 0].join();
      D.chnSolved(g); await fly();
      out.solve = [g.nine.tries, g.nine.over, g.nine.stars].join();
      out.title = /^Domino chains — level \d · ★★★ solved in 2 tries/.test(A.cellTitle(L.c, L.r));
      return out; });
    const bg = await page.evaluate(async () => { const D = window.getFieldApp()._debug, m = D.MATCH.chain, wake = () => {}; let t = performance.now(), V = null;
      for (let k = 0; k < 600 && !(V && V.trail); k++){ V = D.crowdView(905, m, t, wake); await new Promise(r => setTimeout(r, 50)); t += 60; }
      return { ran: !!(V && V.trail), n: V ? V.B.length : 0 }; });
    const ok = !/none/.test(made) && ch && !ch.none && ch.app && ch.tray && ch.placed && ch.back && /^1,0,true,true$/.test(ch.miss) && ch.solve === '2,1,3' && ch.title && bg.ran && bg.n > 3;
    if (!ok) failures.push('[dominochains] ' + JSON.stringify({ made, ch, bg }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} domino chains: boards made at every level (chain/tray/reds ${made}), a tray ball dragged on and back, a try with the tray full missed and put back, the board's solution three stars at the second try, a board no one plays shows its solution`);
  }

  // THE TILT TABLE (Dec 6: of bagatelle, "Remove this game.   What I want is a tilt game with lots of balls rolling around and holes to fall in."):
  // the holes and the balls by level, apart and on the cloth; the tilt pulls the balls downhill and a level table lets them stop; a ball over a
  // hole drops and lies in it; the steady hand clears a board; all down is over with stars by the clock; a real drag on the board tilts it toward
  // the finger and starts the clock; a board no one plays is the steady hand's recording.
  {
    current = 'tilttable';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'tilttable')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const tt = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Tilt table' && A.id === 'tilttable' };
      out.lays = [1, 2, 3, 4, 5].map(lv => { const B = D.rackTilt(80 + lv, lv), L = D.ttLayoutOf(B); let md = 99, bd = 99;
        for (let i = 0; i < L.holes.length; i++) for (let j = i + 1; j < L.holes.length; j++) md = Math.min(md, Math.hypot(L.holes[i][0] - L.holes[j][0], L.holes[i][1] - L.holes[j][1]));
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) bd = Math.min(bd, Math.hypot(B[i].x - B[j].x, B[i].z - B[j].z));
        return L.holes.length + ':' + B.length + ':' + (md >= 2.6 && bd >= 2 * B[0].r); }).join(' ');
      const B = D.rackTilt(81, 1), L = D.ttLayoutOf(B), x0 = B.map(b => b.x);
      for (let f = 0; f < 30; f++) D.ttFrame(B, L, [D.TT_MAX, 0], null, null);
      out.downhill = B.filter((b, i) => !b.sunk && b.x > x0[i] + 0.05).length >= B.filter(b => !b.sunk).length - 2;
      for (let f = 0; f < 600; f++) D.ttFrame(B, L, [0, 0], null, null);
      const xs = B.map(b => b.x); D.ttFrame(B, L, [0, 0], null, null); out.rest = B.every((b, i) => b.sunk || Math.abs(b.x - xs[i]) < 1e-9);
      const one = [{ ...B[0], sunk: false, cup: null, x: L.holes[0][0] - 1.5, z: L.holes[0][1], vx: 3, vz: 0, wx: 0, wy: 0, wz: -3 / B[0].r }], dn = [];
      for (let f = 0; f < 60 && !one[0].fixed; f++) D.ttFrame(one, L, [0, 0], null, b => dn.push(b.cup));
      out.drop = [one[0].fixed && !one[0].sunk, dn[0] === 0, one[0].x === L.holes[0][0]].join();
      // (Dec 6: "Once a ball falls in a hole,  no more balls can fall in that hole."): a second ball rolled at the filled hole meets the ball in it
      // and does not drop; the one in it stays put
      const two = [one[0], { ...one[0], n: 99, fixed: false, cup: null, x: L.holes[0][0] + 2, z: L.holes[0][1] + 0.3, vx: -3, vz: 0, wx: 0, wy: 0, wz: 3 / one[0].r }];
      for (let f = 0; f < 90; f++) D.ttFrame(two, L, [0, 0], null, null);
      out.full = [two[1].cup == null && !two[1].fixed && !two[1].sunk, two[0].x === L.holes[0][0] && two[0].z === L.holes[0][1]].join();
      out.auto = [1, 3, 5].map(lv => { const a = D.ttAuto(90 + lv, lv); return a.t != null && a.filled === a.holes; }).join();
      const g = { idx: 1, lv: 2, auto: false, balls: D.rackTilt(1, 2), nine: D.ttNew() }; g.nine.t = 12; g.balls.forEach(b => { b.sunk = true; });
      D.ttDone(g); out.done = [g.nine.over, g.nine.stars].join();
      // (Dec 7: "Tilt table should  continue to let the player move the balls around when the game is over": over, it still tilts and rolls)
      { const g2 = { idx: 1, lv: 2, auto: false, balls: D.rackTilt(1, 2), rot: D.rackTilt(1, 2).map(() => [0, 0, 0, 1]), nine: D.ttNew() }; g2.nine.kind = 'tilt';
        g2.nine.over = 1; g2.nine.started = true; D.ttAim(g2, D.Ub(8), D.Vb(0)); const x0 = g2.balls.map(b => b.x);
        for (let k = 0; k < 20; k++){ g2.nine.last = performance.now() - 100; D.ttLive(g2); }
        out.playOn = [g2.nine.tilt[0] > 0.02, g2.balls.filter((b, i) => b.x > x0[i] + 0.05).length >= 3, !!D.MATCH.tilt.playOn && !!D.MATCH.wells.playOn].join(); }
      // (Dec 6: "Can you change the table itself to show the tilt?"): tipped toward +x, the far end's pieces stand lower than the near end's and
      // a flat piece is turned, a ball only raised
      const its = [{ kind: 'tsDot', u: D.Ub(-8), v: D.Vb(0), scale: 0.01 }, { kind: 'tsDot', u: D.Ub(8), v: D.Vb(0), scale: 0.01 }, { kind: 'tsB3', u: D.Ub(0), v: D.Vb(0), scale: 0.01, lift: 0.02 }];
      D.tiltItems(its, [D.TT_MAX, 0]); out.tipped = [its[0].lift > its[1].lift + 0.01, its[1].lift >= -1e-9, !!its[0].rot && its[0].rot[2] < 0, !its[2].rot, its[2].lift > 0.02].join();
      // (Dec 6: "Add the option to use the devices tilt if available."): the device's tilt, leave given, level where it is held when turned on, then
      // its right edge down tilts the table toward the screen's right
      const T = D.TTD, wasOn = T.on, L2 = D.LIVE, g2 = L2 && D.gameAt(L2.c, L2.r);
      if (g2){ DeviceOrientationEvent.requestPermission = async () => 'granted'; const ev = (beta, gamma) => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma, alpha: 0 }));
        ev(40, 0); await D.ttdSet(true); ev(40, 0); const lv0 = g2.nine.tilt.join(); ev(40, 15); const tl = g2.nine.tilt.slice();
        const me = window.FIELD_WORLD.camera.matrixWorld.elements, want = [-me[0], -me[2]];   // (the screen's right on the table: the world's right turned to the table's axes)
        out.device = [lv0 === '0,0', (tl[0] * want[0] + tl[1] * want[1]) > 0.03, g2.nine.started].join();
        await D.ttdSet(wasOn); g2.nine.tilt = [0, 0]; g2.nine.started = false; }
      return out; });
    const gT = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { started: g.nine.started, t: g.nine.t, tilt: g.nine.tilt.slice(), title: window.getFieldApp().cellTitle(L.c, L.r) } : null; });
    const tp = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(2, 0), b: P(8, 0) }; });
    const t0 = await gT();
    await page.mouse.move(tp.a[0], tp.a[1]); await page.mouse.down(); await page.mouse.move(tp.b[0], tp.b[1], { steps: 6 });
    let t1 = null; for (let k = 0; k < 40; k++){ t1 = await gT(); if (t1 && t1.started && t1.t > 0.5) break; await frame(page, 250); }
    await page.mouse.up();
    const rec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(9, true), V = R && D.shownOf(R); return [!!R, R && R.S.kind, !!V && V.pos.length > 9].join(); });
    const ok = tt && tt.app && /^6:16:true 8:22:true 10:30:true 12:38:true 14:48:true$/.test(tt.lays)   /* (the counts of Dec 12, #424: "more balls, rising with the level") */ && tt.downhill && tt.rest && tt.drop === 'true,true,true' && tt.full === 'true,true' && tt.auto === 'true,true,true'
      && tt.done === '1,3' && tt.playOn === 'true,true,true' && tt.tipped === 'true,true,true,true,true' && tt.device === 'true,true,true' && t0 && !t0.started && t1 && t1.started && t1.t > 0.5 && t1.tilt[0] > 0.02 && Math.abs(t1.tilt[1]) < t1.tilt[0] && /^Tilt table — level \d · \d+ of \d+ holes filled/.test(t1.title) && /^true,tilt,true$/.test(rec);
    if (!ok) failures.push('[tilttable] ' + JSON.stringify({ tt, t0, t1, rec }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} tilt table: holes and balls by level (holes:balls:apart ${tt && tt.lays}), the tilt rolls the balls downhill and a level table lets them stop, a ball over a hole drops into it and fills it, a second ball meets it and stays up, the steady hand fills every hole at levels 1, 3, 5, all down three stars inside par and the table still tilting and rolling after, the table drawn tipped, the device's tilt read, a real drag tilts the board toward the finger and starts the clock, a board no one plays is a recording`);
  }

  // GRAVITY WELLS (Dec 6: "build gravity wells as its own game"): the tilt table with masses denting the cloth. The wells and holes by level, the
  // holes clear of the wells; the steepest pull under the steepest tilt; a ball let go beside a well with a little speed swings through it; the
  // full tilt carries a ball out of a well's middle; the steady hand fills every hole; a real drag starts the clock; a board no one plays is a recording.
  {
    current = 'gravitywells';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gravitywells')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const gw = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Gravity wells' && A.id === 'gravitywells' };
      out.lays = [1, 2, 3, 4, 5].map(lv => { const L = D.ttLayout(60 + lv, lv, 'wells');
        return L.wells.length + ':' + L.holes.length + ':' + L.holes.every(h => L.wells.every(w => Math.hypot(h[0] - w[0], h[1] - w[1]) >= 2.4)); }).join(' ');
      const L = D.ttLayout(65, 5, 'wells'), w = L.wells[0]; let mx = 0; for (let x = 0; x < 4; x += 0.01){ const p = D.gwPull({ wells: [w] }, w[0] + x, w[1]); mx = Math.max(mx, Math.hypot(p[0], p[1])); }
      out.steep = mx < D.TT_MAX && mx > 0.85 * D.TT_MAX;
      const B = D.rackTilt(65, 5, 'wells'), open = { ...L, holes: [] }, one = [{ ...B[0], x: w[0] + 3, z: w[1], vx: 0, vz: 1.5, wx: 1.5 / B[0].r, wz: 0, cup: null, fixed: false }], ds = [];
      for (let f = 0; f < 600; f++){ D.ttFrame(one, open, [0, 0], null, null); ds.push(Math.hypot(one[0].x - w[0], one[0].z - w[1])); }
      const near = ds.findIndex(d => d < 1.5); out.swing = near > 0 && ds.slice(near).some(d => d > 1.8);
      const two = [{ ...B[0], x: w[0], z: w[1], vx: 0, vz: 0, wx: 0, wz: 0, cup: null, fixed: false }];
      for (let f = 0; f < 300; f++) D.ttFrame(two, open, [D.TT_MAX, 0], null, null); out.out = two[0].x - w[0] > 3;
      out.auto = [1, 3, 5].map(lv => { const a = D.ttAuto(70 + lv, lv, 240, 'wells'); return a.t != null && a.filled === a.holes; }).join();
      return out; });
    const gG = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { started: g.nine.started, t: g.nine.t, title: window.getFieldApp().cellTitle(L.c, L.r) } : null; });
    const gp = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(2, 0), b: P(8, 0) }; });
    await page.mouse.move(gp.a[0], gp.a[1]); await page.mouse.down(); await page.mouse.move(gp.b[0], gp.b[1], { steps: 6 });
    let g1 = null; for (let k = 0; k < 40; k++){ g1 = await gG(); if (g1 && g1.started && g1.t > 0.5) break; await frame(page, 250); }
    await page.mouse.up();
    const grec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(9, true); return [!!R, R && R.S.kind].join(); });
    const ok = gw && gw.app && /^1:5:true 2:6:true 2:7:true 3:8:true 3:9:true$/.test(gw.lays) && gw.steep && gw.swing && gw.out && gw.auto === 'true,true,true'
      && g1 && g1.started && g1.t > 0.5 && /^Gravity wells — level \d · \d+ of \d+ holes filled/.test(g1.title) && grec === 'true,wells';
    if (!ok) failures.push('[gravitywells] ' + JSON.stringify({ gw, g1, grec }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity wells: wells and holes by level (wells:holes:clear ${gw && gw.lays}), the steepest pull under the steepest tilt, a ball swings through a well, the full tilt carries one out, the steady hand fills every hole at levels 1, 3, 5, a real drag starts the clock, a board no one plays is a recording`);
  }

  // THE SLINGSHOT (Dec 6: "Slingshot mode for Gravity wells"): gravity wells' board, the table level, the balls thrown. The rack a ball on the tee and
  // the rest in the tray; a throw past a well is bent and a slower one caught and carried round it; the steady hand fills every hole; a real drag
  // back and let go throws the tee's ball the other way (its way dotted ahead while aimed), a press let go where it was throws nothing; a ball
  // that stops off a hole is gone and the next comes onto the tee; each game's menu offers the other; a board no one plays is a recording.
  {
    current = 'slingshot';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'slingshot')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const sl = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Slingshot' && A.id === 'slingshot' };
      const B = D.rackSling(65, 5), L = D.ttLayoutOf(B), tee = D.slTee(L);
      out.rack = [B.length === D.slSupply(L), B[0].x === tee[0] && B[0].z === tee[1] && !B[0].sunk, B.slice(1).every(b => b.sunk && b.tray), L.wells.length === 3].join();
      // (past a well: a throw aimed to miss it by 2 comes out turned toward it; one let go slowly beside it goes round it, the angle about it past a whole turn)
      const w = L.wells[0], none = { ...L, holes: [] }, mk = (x, z, vx, vz) => [{ ...B[0], x, z, vx, vz, vy: 0, wx: vz / B[0].r, wy: 0, wz: -vx / B[0].r, sunk: false, tray: false, fixed: false, cup: null }];
      const by = mk(w[0] - 5, w[1] + 2, 10, 0); for (let f = 0; f < 70; f++) D.ttFrame(by, none, [0, 0], null, null, true);
      out.bend = Math.atan2(by[0].vz, by[0].vx) < -0.1;
      const lp = mk(w[0] + 2, w[1], 0, 4); let turn = 0, a0 = 0; for (let f = 0; f < 600; f++){ D.ttFrame(lp, none, [0, 0], null, null, true); const a = Math.atan2(lp[0].z - w[1], lp[0].x - w[0]); if (f){ let d = a - a0; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); turn += d; } a0 = a; }
      out.orbit = Math.abs(turn) > 2 * Math.PI;
      out.auto = [1, 3, 5].map(lv => { const a = D.slAuto(70 + lv, lv); return a.ok && a.throws <= a.holes + 2; }).join();
      out.menu = [A.menu && JSON.stringify(A.menu.length), !!window.FIELD_APPS.find(a => a.id === 'gravitywells')].join();
      // (Dec 6, "2 3": the true orbit beside the throw: a point mass started at the circle's speed about one mass stays on its circle, and the
      //  ball on the dented felt thrown the same way spirals in)
      const one = { ...L, holes: [], wells: [w] }, r0 = 3, gm = 5 / 7 * D.SL_K * 154 * w[2], v0 = Math.sqrt(gm / r0) / (5 / 7);
      const tp = D.slTrue(one, w[0] + r0, w[1], 0, v0, 3, 1), rs = tp.map(([x, z]) => Math.hypot(x - w[0], z - w[1]));
      const bp = D.slFly([{ ...B[0], x: w[0] + r0, z: w[1], sunk: false, tray: false, fixed: false }], one, 0, 0, v0, 6, 4).pts, rb = bp.map(([x, z]) => Math.hypot(x - w[0], z - w[1]));
      out.trueOrbit = [tp.length > 30, Math.max(...rs) < 3.15 && Math.min(...rs) > 2.85, rb[rb.length - 1] < 2.6].join();
      // (the puzzles: each one's kept solution drops a ball a throw on a fresh rack, and with the wells taken away its first throw does not)
      out.puz = D.SL_PUZ.map((P, k) => { const play = off => { const B2 = D.rackPuz(k), L2 = { ...D.ttLayoutOf(B2), ...(off ? { wells: [] } : {}) }; let n = 0;
        for (const sv of P.sol || []){ const t = B2.findIndex(b => !b.sunk && !b.fixed), r = D.slFly(B2, L2, t, sv[0], sv[1], D.SL_T, 0); if (r.cup == null) break; n++; const hl = L2.holes[r.cup];
          Object.assign(B2[t], { fixed: true, cup: r.cup, x: hl[0], z: hl[1], hx: hl[0], hz: hl[1] }); const nx = B2.findIndex(b => b.tray); if (nx >= 0) Object.assign(B2[nx], { sunk: false, tray: false, x: L2.tee[0], z: L2.tee[1] }); if (off) break; }
        return n; };
        return (play(false) === P.holes.length) + ':' + (k === 0 || play(true) === 0); }).join(' ');   // (the first, the warm-up, can be done straight)
      // (Dec 6: "rotating the cue stick is to fast.": the finger taken a quarter turn round the ball on the tee turns the cue a third of that)
      { const gt = { balls: D.rackSling(65, 5), nine: D.slNew() }, b = gt.balls[0], a0 = b.x > 0 ? Math.PI : 0, rr = 3;
        for (let k = 0; k <= 9; k++){ const a = k * Math.PI / 18; D.slAim1(gt, D.Ub(b.x + rr * Math.cos(a)), D.Vb(b.z + rr * Math.sin(a))); }
        const got = Math.atan2(gt.nine.aimV[1], gt.nine.aimV[0]) - a0; out.gain = Math.abs(got - Math.PI / 6) < 0.02; }
      return out; });
    const gS = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); if (!g) return null; const N = g.nine;
      return { throws: N.throws, fly: N.fly, tee: N.tee, rolling: !!N.rolling, onBoard: g.balls.filter(b => !b.sunk && !b.tray && !b.fixed).length, aim: N.aimV && N.aimV.slice(), path: (D.slPreview(g) || []).length, cue: D.slCueOf(g), title: window.getFieldApp().cellTitle(L.c, L.r) }; });
    const sp = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(0, 0), b: P(-3, 0) }; });
    // (the board played here is whichever the checks before left in front: the first is a puzzle since Dec 6, others a level's)
    const s0 = await gS();
    await page.mouse.move(sp.a[0], sp.a[1]); await page.mouse.down(); await page.mouse.up(); await drawn(page, 600);   // (a press let go where it was)
    const sTap = await gS();
    await page.mouse.move(sp.a[0], sp.a[1]); await page.mouse.down(); await page.mouse.move(sp.b[0], sp.b[1], { steps: 6 }); await drawn(page, 400);
    const sAim = await gS();
    await page.mouse.up();
    const sThr = await gS();
    let sNext = null; for (let k = 0; k < 80; k++){ sNext = await gS(); if (sNext && sNext.tee >= 0 && sNext.tee !== s0.tee) break; await frame(page, 250); }
    const srec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(9, true), V = R && D.shownOf(R);
      // (Dec 6: "show the path the ball will take on all boards, not just the selected board.": the recording knows its throws, and each throw's
      //  way, read from its frames, is the ball's own)
      const TH = R && R.S.slThrows, th = TH && TH[0], fr = R && R.s.frames, way = th ? fr.slice(Math.ceil(th.f0 * R.s.hz / 60), Math.floor(th.f1 * R.s.hz / 60)).filter(f => !isNaN(f[2 * th.i])).length : 0;
      const tw = th && th.vx != null ? D.slTrue(D.ttLayoutOf(R.S.B), th.x0, th.z0, th.vx, th.vz, 3, 4) : [];   // (Dec 6, "2 3": the true orbit beside each board's throw)
      return [!!R, R && R.S.kind, !!V && V.pos.filter(Boolean).length > 3, !!TH && TH.length >= 1 && way > 5, !V || V.slPath == null || Array.isArray(V.slPath), tw.length > 5].join(); });
    const ok = sl && sl.app && sl.rack === 'true,true,true,true' && sl.bend && sl.orbit && sl.auto === 'true,true,true' && sl.gain && sl.trueOrbit === 'true,true,true' && /^(true:true ?)+$/.test(sl.puz) && s0 && s0.throws === 0 && sTap && sTap.throws === 0
      && sAim && sAim.aim && sAim.aim[0] > 3 && Math.abs(sAim.aim[1]) < 0.5 * sAim.aim[0] && sAim.path > 5 && sAim.cue && Math.abs(sAim.cue.ang - Math.atan2(sAim.aim[1], sAim.aim[0])) < 1e-9 && sAim.cue.power > 10 && sThr && sThr.throws === 1
      && sNext && sNext.tee >= 0 && sNext.tee !== s0.tee && sNext.rolling && sNext.onBoard >= 1 && /^Slingshot (puzzle \d of 9: [^·]+|— level \d) · \d+ of \d+ holes filled · 1 throws/.test(sNext.title) && srec === 'true,sling,true,true,true,true';
    if (!ok) failures.push('[slingshot] ' + JSON.stringify({ sl, s0, sTap, sAim, sThr, sNext, srec }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} slingshot: the rack on the tee and in the tray, a throw past a well bent and a slow one carried round it, the steady hand fills every hole at levels 1, 3, 5, a press let go throws nothing, a real drag aims along the cue (turned by a third of the finger's turn about the ball, as the pool games') with its way dotted and the cue behind the ball along it, and letting go throws, the next ball onto the tee while the first still rolls (quick shots), a board no one plays is a recording showing each throw's way and its true orbit; the true orbit on its circle while the ball spirals in; every puzzle solved by its kept throws, and not with the wells taken away (${sl && sl.puz})`);
  }

  // AVALANCHE (Dec 7: of crowd pool's games, "3", the avalanche, "Tilt to steer"): crowd pool's small balls packed against one end, gold holes that
  // score and black that cost; the holes and the crowd by level; a ball over a gold hole drops and scores, over a black one costs, a hole takes
  // many; the steady hand scores; all down is over with stars, the table playing on; a real drag tilts it and starts the clock; a board no one
  // plays is a recording.
  {
    current = 'avalanche';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'avalanche')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const av = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Avalanche' && A.id === 'avalanche' };
      out.lays = [1, 3, 5].map(lv => { const B = D.rackAv(70 + lv, lv), L = D.ttLayoutOf(B); let bd = 99;
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) bd = Math.min(bd, Math.hypot(B[i].x - B[j].x, B[i].z - B[j].z));
        return L.gold.filter(Boolean).length + ':' + L.gold.filter(q => !q).length + ':' + B.length + ':' + (bd >= 2 * B[0].r - 1e-9) + ':' + B.every(b => b.x < -5 && Math.abs(b.z) < 5) + ':' + L.holes[0][2]; }).join(' ');
      // three balls rolled at a gold hole, one at a black: three gold, one black, the gold hole taking all three
      const L = D.avLayout(73, 3), gi = L.gold.indexOf(true), bi = L.gold.indexOf(false), G = L.holes[gi], K = L.holes[bi], r = D.rackAv(73, 3)[0].r, N = D.avNew();
      const mk = (x, z, vx) => ({ ...D.rackAv(73, 3)[0], x, z, vx, vz: 0, wx: 0, wy: 0, wz: -vx / r, sunk: false });
      const B = [mk(G[0] - 1.2, G[1], 3.5), mk(G[0] - 2.4, G[1], 3.5), mk(G[0] - 3.6, G[1], 3.5), mk(K[0] - 1.2, K[1], 3.5)]   // (3.5 a second: at 2 the felt stopped a ball 1.7 short).map(b => ({ ...b, av: 73, tlv: 3, lay: 73 }));
      for (let f = 0; f < 240; f++) D.avFrame(B, L, [0, 0], null, (b, k) => { if (L.gold[k]) N.gold++; else N.black++; });
      out.drop = [N.gold, N.black, B.filter(b => b.hole === gi).length].join();
      const a = D.avAuto(73, 1); out.auto = a.gold > 0 && a.gold + a.black > 0;
      const g = { idx: 73, lv: 1, auto: false, balls: D.rackAv(73, 1), nine: D.avNew() }; g.nine.gold = 50; g.nine.black = 2; g.nine.t = 20; g.balls.forEach(b => { b.sunk = true; });
      D.avDone(g); out.done = [g.nine.over, g.nine.stars, D.avPar(g) >= 12].join();
      // (Dec 7: "make the avalance holes smaller and add an animation when they fall in the hole. add a timer"): holes 0.36, a sunk ball sinks
      // toward its hole's centre over AV_FALL and is gone after, the clock m:ss.t, the end says how long all took
      out.said = /^all down in 0:20\.0, /.test(g.nine.said || ''); out.clock = D.avClock(83.47) + ' ' + D.avClock(5);
      { const b = { ...D.rackAv(73, 1)[0], x: 1, z: 0, sunk: true, fallT: 10, fx: 2, fz: 0 }, p0 = D.avFallPos(b, 10 + D.AV_FALL / 2), p1 = D.avFallPos(b, 10 + D.AV_FALL + 0.01);
        out.fall = D.AV_HRS.join() === '0.5,0.43,0.36,0.31,0.26' && !!p0 && p0[0] > 1 && p0[0] < 2 && p0[2] < 0 && p1 === null; }
      return out; });
    const gA = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { started: g.nine.started, t: g.nine.t, tilt: g.nine.tilt.slice(), title: window.getFieldApp().cellTitle(L.c, L.r) } : null; });
    const ap = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(2, 0), b: P(8, 0) }; });
    await page.mouse.move(ap.a[0], ap.a[1]); await page.mouse.down(); await page.mouse.move(ap.b[0], ap.b[1], { steps: 6 });
    const a1 = await onClock(page, gA, s => s && s.started && s.t > 0.5, 3); await page.mouse.up();
    // (Dec 8: "replace the existing buttons in the footer with buttons that are specific to the game", "standard width and height to fit the icon"):
    // the row is avalanche's own (start again, level, pause, the next board), square tiles; pause holds the clock, level stops the tilt
    const atl = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r), T = A.statTiles(L.c, L.r);
      const gl = T.map(s => s.glyph).filter(x => x !== '📱').join(' '); A.onStatTap(L.c, L.r, 2); const t0 = g.nine.t; await new Promise(o => setTimeout(o, 600)); const held = g.nine.paused && g.nine.t === t0;
      A.onStatTap(L.c, L.r, 1); A.onStatTap(L.c, L.r, 2); return [gl, held, g.nine.tilt.join(), g.nine.paused, window.tvf.fn.bbStatWidth(T), D.avClockX({ holes: [] })].join('|'); });
    const arec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(9, true); return [!!R, R && R.S.kind].join(); });
    const ok = av && av.app && /^3:1:40:true:true:0\.5 3:3:100:true:true:0\.36 2:4:160:true:true:0\.26$/.test(av.lays) && av.drop === '3,1,3' && av.auto && av.done === '1,3,true' && av.said && av.clock === '1:23.4 0:05.0' && av.fall
      && a1 && a1.started && a1.t > 0.5 && a1.tilt[0] > 0.02 && /^Avalanche — level \d · gold \d+ · black \d+/.test(a1.title) && arec === 'true,avalanche' && atl === '↻ ⊙ ⏸ ⏭|true|0,0|false|86|0';
    if (!ok) failures.push('[avalanche] ' + JSON.stringify({ av, a1, arec, atl }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} avalanche: gold and black holes and the crowd by level (gold:black:balls:apart:at the end ${av && av.lays}), three balls at a gold hole all score in it and one at a black costs, the steady hand scores, all down is over with stars, a real drag tilts the table and starts the clock, a board no one plays is a recording`);
  }

  // POOL GOLF (Dec 12: "the pool engine is so good, let's use to redo the golf hole application.", then "New golf on the engine"): a hole a board on
  // the pool table, more bumpers and fences farther out, every gap wider than a ball; the steady player finishes each hole and par is its strokes;
  // the board's own row; a stroke played from the row goes where the engine takes it and the next is from there; the steady player's strokes hole
  // it, over with stars; a board no one plays shows its first stroke
  {
    current = 'pool golf';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'poolgolf')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const pg = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Pool golf' && A.id === 'poolgolf' };
      out.lays = [1, 3, 5].map(lv => { const L = D.pgLayout(70 + lv, lv, 0); let gap = 99;
        for (let i = 0; i < L.posts.length; i++){ const p = L.posts[i]; gap = Math.min(gap, Math.hypot(p[0] - L.tee[0], p[1] - L.tee[1]) - p[2], Math.hypot(p[0] - L.cup[0], p[1] - L.cup[1]) - p[2]);
          for (let j = i + 1; j < L.posts.length; j++){ if (L.group[i] === L.group[j]) continue; const q = L.posts[j]; gap = Math.min(gap, Math.hypot(p[0] - q[0], p[1] - q[1]) - p[2] - q[2]); } }   // (a fence's own pegs touch: only things apart)
        return L.bumpers + ':' + (L.posts.length - L.bumpers > 0) + ':' + (gap > 2 * D.R) + ':' + (Math.hypot(...L.slope) > 0 && 5 / 7 * Math.hypot(...L.slope) < 1.2 / 154 || lv === 1 && !L.slope[0] && !L.slope[1]); }).join(' ');
      // (Dec 12: "add a slope to pool golf": a putt that comes to rest on the slope, against a rail too, ends its flight)
      { const ball = { n: 0, x: -8, z: 0, y: 0, vx: 0, vz: 0, vy: 0, wx: 0, wy: 0, wz: 0, r: D.R, m: 1, cue: true, sunk: false }; let most = 0;
        for (const sl of [[0.005, 0], [0, 0.005], [-0.0035, 0.0035]]) for (const a of [-0.6, 0.3, 2.5]) for (const p of [6, 20]){
          const st = D.strikeOf(a, 0, 0, p, 0.6, 0), sm = D.simPgOn([{ ...ball }], st.u, st.speed, st.w, st.vy, { posts: [[0, 0, 0.5]], cup: [9, 4.4], cupR: 0.45, slope: sl }); most = Math.max(most, sm.frames.length); }
        out.settles = most < 2701; }
      out.made = [1, 5].map(lv => { const it = D.pgMake(90 + lv, lv); let st; do { st = it.next(); } while (!st.done); const L = st.value; return !!L && L.par >= 2 && L.par === Math.max(2, L.steady) && L.sol.length === L.steady; }).join();
      return out; });
    const gs = () => page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, L = D.LIVE; if (!L) return null; const g = D.GAMES.get(L.c + '_' + L.r);
      return g ? { t: performance.now() / 1000, title: A.cellTitle(L.c, L.r), strokes: g.nine.strokes, anim: !!g.anim, over: g.nine.over, stars: g.nine.stars, at: g.balls[0] && g.balls[0].x, tiles: (A.statTiles(L.c, L.r) || []).map(s => s.glyph).join(' ') } : null; });
    const p0 = await onClock(page, gs, s => s && /stroke 1/.test(s.title), 30);
    // (Dec 12: "the power bar should not launch the ball": a real tap two thirds down the bar sets the power there and strikes nothing)
    const bp = await page.evaluate(() => { const e = document.getElementById('tsPull'), r = e && e.getBoundingClientRect(); return r && e.style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + 0.6 * r.height } : null; });
    let barSet = null; if (bp){ await page.evaluate(() => window.getFieldApp()._debug.holdMs(1e7)); await page.mouse.click(bp.x, bp.y); await drawn(page, 300); barSet = await gs(); await page.evaluate(() => window.getFieldApp()._debug.holdMs(450)); }   // (a tap is a press shorter than the hold, Dec 25)
    const barOk = !!barSet && barSet.strokes === 0 && !barSet.anim && /power (3[5-9]|4[0-5])\b/.test(barSet.title);
    // (Dec 14: "add a first person view to the menu. pick a random ball", then "just watch the games", "follow the cue ball if possible": the menu's
    //  item makes the board you are on play itself, the camera on the white just above the cloth, the table taking no press; off again, yours)
    const fpvOn = await page.evaluate(() => { const A = window.getFieldApp(), it = A.menu[0].items.find(i => typeof i.label === 'function' && /^First person/.test(i.label())); if (!it) return null; const before = it.label(); it.on(); return { before, after: it.label() }; });
    const fpvAt = await onClock(page, () => page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, o = A.cameraOverride();
      return { t: performance.now() / 1000, white: D.FPV.n === 0, low: !!o && o.eye[1] > 0.02 && o.eye[1] < 0.6 && o.look[1] < o.eye[1] && o.eye[1] - o.look[1] < 0.6, quiet: A.claimsPan(0.5, 0.5, [innerWidth / 2, innerHeight / 2]) === false, eye: o && o.eye }; }), q => q.white && q.low, 20);
    const fpvOff = await page.evaluate(() => { const A = window.getFieldApp(), it = A.menu[0].items.find(i => typeof i.label === 'function' && /^First person/.test(i.label())); it.on(); return A.cameraOverride() === null && it.label() === 'First person: off'; });
    await onClock(page, gs, s => s && /stroke 1/.test(s.title), 30);   // (the board yours again, afresh)
    const fpv = { ...fpvOn, ...fpvAt, off: fpvOff };
    const fpvOk = !!fpv && fpv.before === 'First person: off' && fpv.after === 'First person: on' && fpv.white && fpv.low && fpv.quiet && fpv.off;
    await page.evaluate(() => { const A = window.getFieldApp(), L = A._debug.LIVE; A.onStatTap(L.c, L.r, 0); });
    const p1 = await onClock(page, gs, s => s && !s.anim && s.strokes >= 1, 30);
    for (let k = 0; k < 10; k++){
      const done = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r); if (g.nine.over) return true;
        const it = D.MATCH.pgolf.planGen(g); let st; do { st = it.next(); } while (!st.done); g.ang = st.value.a; g.power = Math.round(st.value.p * 2) / 2; g.dirty = true; A.onStatTap(L.c, L.r, 0); return false; });
      if (done) break; await onClock(page, gs, s => s && !s.anim, 30);
    }
    const p2 = await gs();
    // (Dec 12: "it's hard to rotate the board with the minimap": a real drag across its middle turns the board evenly, a jiggle there hardly at all;
    //  the turn was the angle swept round the middle, 105° the wrong way for 30 px across it and 300° for a jiggle)
    const mapTurn = await (async () => { const box = await page.evaluate(() => { const e = document.getElementById('tsMap'), r = e && e.getBoundingClientRect(); return r && e.style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
      if (!box) return null; const yaw = () => page.evaluate(() => window.FIELD_WORLD.st.yaw);
      const turn = async pts => { const y0 = await yaw(); await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p[0], p[1], { steps: 8 }); await page.mouse.up();
        // (the view glides to where it is turned, a share of the way a frame: read 0.3 s on it was still on its way, 19° of 30 here and 1.4 on a slow CI, Dec 31; so until it stands)
        for (let k = 0, a = null; k < 60; k++){ await drawn(page, 250); const b = await yaw(); if (a != null && Math.abs(b - a) < 0.05) break; a = b; } return (((await yaw()) - y0 + 540) % 360) - 180; };   // (the short way round: a turn of 14.6° past 360 had read as −345.4, Dec 25)
      return [await turn([[box.x - 15, box.y + 2], [box.x + 15, box.y + 2]]), await turn([[box.x - 2, box.y], [box.x + 2, box.y + 2], [box.x - 2, box.y + 1]])]; })();
    const mapOk = !!mapTurn && mapTurn[0] > 5 && mapTurn[0] < 45 && Math.abs(mapTurn[1]) < 10;
    // (a board no one plays is made in the boards' share of time: asked again until it is)
    const shown = (await onClock(page, () => page.evaluate(() => { const D = window.getFieldApp()._debug, S = D.MATCH.pgolf.show(3); return { t: performance.now() / 1000, ok: !!S && S.B.length === 1 && isFinite(S.ang) && S.p > 0 }; }), s => s.ok, 30)).ok;
    const ok = pg && pg.app && /^1:false:true:true \d:true:true:true \d:true:true:true$/.test(pg.lays) && pg.settles && pg.made === 'true,true'
      && p0 && p0.tiles === '⛳ ◀ ▶ − + ◉ ↻ ⏭' && barOk && mapOk && fpvOk && p1 && p1.strokes === 1 && Math.abs(p1.at - p0.at) > 0.5 && p2 && p2.over === 1 && p2.stars >= 1 && /in the cup in \d+ stroke/.test(p2.title) && shown;
    if (!ok) failures.push('[pool golf] ' + JSON.stringify({ pg, p0, barSet, mapTurn, fpv, p1, p2, shown }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} pool golf: a hole a board, bumpers, fences and slope by level (bumpers:fences:gaps wider than a ball:slope the drag holds ${pg && pg.lays}), a putt at rest on the slope ends its flight, the steady player finishes each and sets par, the board's own row, a real press on the power bar sets the power and strikes nothing, a stroke from the row goes where the engine takes it, the steady player's strokes hole it with stars, a board no one plays shows its first stroke, the menu's First person watches the board play itself from the white, the table taking no press, and gives the view back, a real drag on the minimap turns the board evenly (${mapTurn && mapTurn.map(v => v.toFixed(1)).join('°, ')}°)`);
  }

  // ZERO-G POOL (Nov 29: "What about a 3d situation", then "Zero-g cube"; the same day: "Do this 3d game as a  computer simulation , just let the
  // player watch the games."): pool in a glass cube, no gravity, the eight corners the pockets, every board played by the computer. The racks by
  // level (a pyramid, no two balls overlapping, inside the cube); a head-on hit hands on the white's speed, a glancing one meets the ball first, a
  // ball sent at a corner drops; the white down comes back and costs two shots; the cube cleared under par three stars, out of shots none; the
  // steady player clears a board; the next game's rack is another; the board brought in shows its aim, shoots and is heard, and a real click on it
  // changes nothing.
  {
    current = 'zerogpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'zerogpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const zg = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = {}, H = D.ZG_H;
      out.racks = [1, 2, 3, 4, 5].map(lv => { const B = D.rackOf(7, lv); let md = 9; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) md = Math.min(md, Math.hypot(B[i].x - B[j].x, B[i].y - B[j].y, B[i].z - B[j].z));
        return (B.length - 1) + (md >= 2 * D.ZG_R && B.every(b => Math.max(Math.abs(b.x), Math.abs(b.y), Math.abs(b.z)) < H - b.r) ? '' : '!'); }).join();
      const x0 = B => B.map(b => b.x.toFixed(3)).join(); out.nextGame = x0(D.rackOf(7, 3, 0)) !== x0(D.rackOf(7, 3, 1)) && x0(D.rackOf(7, 3, 1)) === x0(D.rackOf(7, 3, 1));
      const ball = (n, x, y, z) => ({ n, x, y, z, vx: 0, vy: 0, vz: 0, r: D.ZG_R, m: 1, sunk: false });
      let s = D.zgSim([ball(0, -2, 0, 0), ball(1, 0, 0, 0)], [1, 0, 0], 10), c = s.contacts[0];
      out.headOn = !!c && c.a === 0 && c.b === 1 && s.first === 1 && c.v > 9;
      s = D.zgSim([ball(0, -2, 0.3, 0.1), ball(1, 0, 0, 0)], [1, 0.15, 0.05], 6); out.meet = s.contacts.length >= 1 && s.first === 1;
      s = D.zgSim([ball(0, 0, 0, 0)], [1, 1, 1], 14, 1.1); out.corner = s.sunk.length === 1 && s.sunk[0].corner === 7;
      const fresh = () => { const g = D.newGame(9, 2); g.state = 'play'; g.bot = true; return g; };
      const fake = (g, sunk) => ({ sunk: sunk.map(n => ({ n, t: 1, corner: 0 })), contacts: [], first: null, final: g.balls.map(b => ({ ...b, sunk: b.sunk || sunk.includes(b.n) })) });
      let g = fresh(); const st0 = { ...g.start };
      D.finish(g, fake(g, [0, 2])); out.scratch = [g.shots, D.left(g), g.balls[0].sunk, Math.abs(g.balls[0].x - st0.x) < 1e-9].join();
      g = fresh(); D.finish(g, fake(g, g.balls.filter(b => b.n).map(b => b.n))); out.clear = [g.state, g.stars].join();
      g = fresh(); g.shots = 3 * D.parOf(g) - 1; D.finish(g, fake(g, [3])); out.outOf = [g.state, g.stars].join();
      // a potted ball flies out through its corner (Dec 22: "Its like they are falling in a drain and the balls get tiny."): from where its flight left it,
      // at its own speed (never hurried past it, but for the slowest), its own size to the end, fading outside, and the shot waits for it
      { const E = { n: 0, bad: 0, most: 0 };
        for (const p of [3, 6, 14, 30]) for (let c = 0; c < 8; c++) for (const off of [-0.12, 0, 0.12]){ const C = D.ZG_CORNERS[c], S = D.zgSim([ball(0, C[0] / 2, C[1] / 2, C[2] / 2)], [C[0] + 4 * off, C[1] - 4 * off, C[2]], p, 1.15), q = S.sunk[0]; if (!q) continue; E.n++;
          const X = D.exitOf(S, q), top = Math.max(3, Math.hypot(...X.v)) * 1.6; E.most = Math.max(E.most, X.T); let last = X.p, ok = X.p.every(Number.isFinite) && D.animEnd(S) >= (X.t0 + X.T) * 60 - 1e-6;
          for (let k = 1; k <= 200; k++){ const P = D.exitAt(X, X.T * k / 200); if (!(Math.hypot(P.p[0] - last[0], P.p[1] - last[1], P.p[2] - last[2]) / (X.T / 200) <= top)) ok = false; last = P.p; }
          if (!last.some((x, a) => Math.abs(x) > H + D.ZG_R)) ok = false; if (!ok) E.bad++; }
        const g = D.newGame(9, 2), b = g.balls[2]; Object.assign(b, { x: 2.5, y: 2.5, z: 2.5 }); g.state = 'play'; const S = D.zgSim([ball(b.n, 2.5, 2.5, 2.5)], [1, 1, 1], 8, 1.15), X = D.exitOf(S, S.sunk[0]);
        const fr = S.frames.map(f => { const o = new Float32Array(3 * g.balls.length).fill(NaN); o.set(f, 6); return o; }), A2 = { s: { ...S, frames: fr, final: g.balls.map(x => ({ ...x })) }, sp: 1 }; A2.s.sunk = S.sunk.map(q => ({ n: q.n, t: q.t, corner: q.corner }));
        const at = e => { g.anim = { ...A2, t0: performance.now() - (X.t0 + e) * 1000 }; return D.itemsOf(g, false).filter(i => i.kind === 'zgBall' || /^zgOut/.test(i.kind)); };
        const inn = at(-0.05), mid = at(X.tc * 0.7), end = at(X.T * 0.9), gone = at(X.T + 0.05);
        E.seen = [inn.length === 1 && inn[0].kind === 'zgBall', mid.length === 1 && mid[0].scale === inn[0].scale, end.length === 1 && /^zgOut/.test(end[0].kind) && end[0].scale === inn[0].scale, gone.length === 0].join(); out.exit = E; }
      const r = D.autoGame(11, 1, 200, 5); out.auto = r.left === 0 && r.shots > 5;
      out.noPlay = !A.toolTiles && !A.startOnDouble && !A.footStats;
      // the look of training (Nov 29: "Add the glow and the flash, and various speeds."): red, amber, green by the share of par; a game's end a
      // flash and a mark on the glow; the boards' speeds spread
      out.glow = [D.glowColor(null) === 0x9fb4cc, D.glowColor(0.3) === 0xd03e34, D.glowColor(0.75) === 0xe8a82e, D.glowColor(1.2) === 0x3cd06a].join();
      const G = { g: D.newGame(9, 2), hist: [], flashAt: -1e9, flashCol: 0 }; G.g.shots = 13; G.g.balls.forEach(b => { if (b.n) b.sunk = true; });
      D.endGame(G, 1000); out.flash = [G.flashAt === 1000, G.flashCol === 0x8dffb0, G.hist.length === 1 && G.hist[0] === 1].join();
      const sp = new Set(); for (let i = 0; i < 200; i++) sp.add(D.speedOf(i)); out.speeds = sp.size;
      // the boards played on the other cores (Nov 29: "How can we draw boards on there own core?"): workers made, and a worker's plan and flight the
      // page's own to the bit, full and lite
      out.workers = D.zgWorkers();
      if (out.workers){ const B = D.rackOf(12, 3, 0), pk = D.LV[2].pk; out.sameOnWorker = true;
        for (const lite of [false, true]){ const rn = (() => { let a = 4242 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
          const it = D.zgPlanGen(B, pk, lite, rn); let x; do { x = it.next(); } while (!x.done); const s0 = D.zgSim(B, x.value.d, x.value.p, pk);
          const res = await new Promise(ok => { const W = D.ZW.list[0], id = 1e6 + (lite ? 1 : 0); D.ZW.jobs.set(id, ok); W.busy++; W.w.postMessage({ balls: B, pk, lite, seed: 4242, id }); });
          out.sameOnWorker = out.sameOnWorker && !!res.s && res.s.frames.length === s0.frames.length && res.s.frames.every((f, k) => f.every((v, i) => Object.is(v, s0.frames[k][i]))) && res.plan.p === x.value.p; } }
      return out;
    });
    // the board brought in, watched: its aim shown, its shot flown and heard; a real click on it changes nothing
    const look = () => page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, L = D.LIVE; if (!L) return null; const G = D.BG.get(L.c + '_' + L.r); if (!G) return null;
      const items = A.cellItems(L.c, L.r); return { phase: G.phase, shots: G.g.shots, dots: items.filter(i => i.kind === 'zgDot').length, heard: { ...D.heard }, title: A.cellTitle(L.c, L.r) }; });
    let W = null, sawAim = false, sawRun = false;
    for (let k = 0; k < 80; k++){ W = await look(); if (W && W.phase === 'aim' && W.dots > 5) sawAim = true; if (W && W.phase === 'run') sawRun = true; if (W && W.shots >= 1 && sawAim) break; await frame(page, 300); }
    const watched = !!W && sawAim && sawRun && W.shots >= 1 && W.heard.cue >= 1 && W.heard.ball + W.heard.wall >= 1 && /^Zero-g pool — level \d, \d+ balls, game 1 · the computer: /.test(W.title);
    const before = await look(); await page.mouse.click(640, 420); await drawn(page, 600); const after = await look();
    const clickNothing = !!before && !!after && after.shots >= before.shots && !(await page.evaluate(() => !!(window.getFieldApp()._debug.GAMES)));
    const ok = zg && zg.racks === '10,10,20,20,35' && zg.nextGame && zg.headOn && zg.meet && zg.corner && zg.scratch === '2,9,false,true' && zg.clear === 'done,3'
      && zg.outOf === 'done,0' && zg.exit.n >= 60 && zg.exit.bad === 0 && zg.exit.seen === 'true,true,true,true' && zg.auto && zg.noPlay && watched && clickNothing
      && zg.glow === 'true,true,true,true' && zg.flash === 'true,true,true' && zg.speeds >= 5 && zg.workers >= 1 && zg.sameOnWorker;
    if (!ok) failures.push('[zerogpool] ' + JSON.stringify({ zg, W, sawAim, sawRun, clickNothing }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} zero-g pool: the racks (${zg && zg.racks}), another rack each game, a head-on hit, a corner pocket, ${zg && zg.exit && zg.exit.n} balls out through the corners at their own size, the white down two shots, the cube cleared three stars, out of shots none, the steady player clearing a board, the board brought in aiming, shooting and heard (${W && [W.heard.cue, W.heard.ball, W.heard.wall].join('/')}), a click on it nothing, the glow, the flash, ${zg && zg.speeds} speeds, ${zg && zg.workers} workers flying as the page does`);
  }

  // THE POOL GAMES' BOARDS ON THE OTHER CORES (Nov 29: "Yes, do the other pool games next"): a 9-ball board no one plays flies the shot it shows on a
  // worker, and a worker's flight is the page's own to the bit (a 9-ball break and crowd pool's 67-ball break).
  {
    current = 'nineball';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'nineball')));
    const pw = await page.evaluate(async () => { const D = window.getFieldApp()._debug, out = { workers: D.workers() }; if (!out.workers) return out;
      const same = (a, b) => !!a && !!b && a.frames.length === b.frames.length && a.frames.every((f, k) => f.every((v, i) => Object.is(v, b.frames[k][i]))) && a.sunk.length === b.sunk.length;
      out.same = true;
      for (const [B, a] of [[D.MATCH.nine.rack(5), 0.02], [D.MATCH.crowd.rack(40), 0]]){ const st = D.strikeOf(a, 0.1, -0.1, 52, 0.6, 0), s0 = D.simulate(B, st.dir, st.speed, st.w, st.vy);
        const s1 = await new Promise(ok => D.simAsk([B, st.dir, st.speed, st.w, st.vy], ok)); out.same = out.same && same(s0, s1); }
      // (three-cushion, bowling and bumper pool, whose flights wrap the engine below IN THE FIELD: the same on a worker, Nov 29)
      out.kinds = {};
      for (const k of ['carom', 'bowl', 'bumper']){ const m = D.MATCH[k], B = m.rack(7 + k.length), c = m.cue(B), st = D.strikeOf(c.ang, 0, 0, c.power, 0.6, 0), W = m.wsim(B);
        const s0 = m.sim(B, st.dir, st.speed, st.w, st.vy), s1 = await new Promise(ok => D.simAsk([B, st.dir, st.speed, st.w, st.vy, ...W.more], ok, W.fn));
        out.kinds[k] = same(s0, s1) && s0.frames.length; out.same = out.same && !!out.kinds[k]; }
      return out; });
    let n = null; for (let k = 0; k < 40; k++){ await frame(page, 400); n = await page.evaluate(() => ({ ...window.getFieldApp()._debug.SIM_N })); if (n.back >= 4) break; }
    const ok = pw.workers >= 1 && pw.same && n && n.back >= 4;
    if (!ok) failures.push('[pool on workers] ' + JSON.stringify({ pw, n }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} the pool games' boards on the other cores: ${pw.workers} workers, a flight the page's own to the bit (${JSON.stringify(pw.kinds)}), ${n && n.back} of the boards' shots flown there`);
  }

  // ZOOMED FAR OUT, THE BOARDS TAKE TURNS (Dec 25: "yes, fix the 9-ball zoom-out problem"; docs/tables.md): with more boards in view than were kept, each asked for pushed out another, was made afresh every frame and asked the
  // workers for its shot again: some 400 a frame in 9-ball, till the page ran out of memory. In a game of each kind (one that plays written games, one that loops its own break, one whose shot is chosen on a worker), 130 boards are
  // asked for every frame as the field asks: too small to be seen to move, not one asks for a shot; at 100 px every one is the same board from first to last, is flown and plays; the workers never hold more than the turns allow;
  // and once those boards are left behind they are let go, down to the few that are kept.
  {
    const far = {};
    for (const id of ['nineball', 'crowdpool', 'opposites']){
      current = id; await page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id); await drawn(page, 900);
      far[id] = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, m = Object.values(D.MATCH).find(q => q.app === A), out = {}, C = [], key = (c, r) => m.pre + D.boardIdx(c, r) + (m.loop ? '@' + D.levelAt(D.boardIdx(c, r)) : ''), K = m.loop ? D.CR_VIEW : D.BG;
        for (let k = 0; k < 130; k++) C.push([300 + k % 13, 300 + Math.floor(k / 13)]); const tick = () => new Promise(ok => setTimeout(ok, 16)), all = bp => { for (const [c, r] of C) A.cellItems(c, r, bp); };
        for (let k = 0; k < 6; k++){ all(40); await tick(); } out.small = C.filter(([c, r]) => { const G = K.get(key(c, r)), S = m.picker && D.PICKED.get(key(c, r)); return (G && (G.ask || G.s)) || (S && S.ask); }).length;
        D.SIM_N.most = 0; const first = new Map(), played = new Set(), t0 = performance.now(); let made = 0;
        while (performance.now() - t0 < 60000 && played.size < C.length){ all(100); for (const [c, r] of C){ const k = key(c, r), G = K.get(k); if (!G) continue; if (!first.has(k)) first.set(k, G); else if (first.get(k) !== G){ made++; first.set(k, G); } if (G.phase === 'run') played.add(k); } await tick(); }
        out.played = played.size; out.made = made; out.most = D.SIM_N.most; out.may = 2 * D.ASK_EACH * D.WK_N; out.failed = D.WK.failed; out.s = +((performance.now() - t0) / 1000).toFixed(1); out.kept = K.size;
        await new Promise(ok => setTimeout(ok, 2500)); for (let k = 0; k < 5; k++){ A.cellItems(290, 290 + k, 100); await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); } out.left = K.size; return out; }).catch(e => ({ error: e.message.slice(0, 200) })); }
    const ok = Object.values(far).every(o => o.small === 0 && o.played === 130 && o.made === 0 && o.most > 0 && o.most <= o.may && !o.failed && o.kept >= 130 && o.left <= 60);
    if (!ok) failures.push('[far boards take turns] ' + JSON.stringify(far));
    console.log(`${ok ? 'ok  ' : 'FAIL'} far boards take turns: 130 at 40 px ask for nothing; at 100 px all play, none made twice, ${Object.entries(far).map(([k, o]) => `${k} in ${o.s} s with ${o.most} of ${o.may} in hand at most and ${o.left} kept after`).join('; ')}`);
  }

  // GAS LAB (Nov 30: "Seems to me that this demo could be a playground to visualize many 3d phenomenon", then "New app, start with the gas and
  // mixing"): even boards a gas, odd boards mixing, more balls farther out; a gas keeps its energy and every ball inside the glass, and its speeds
  // settle into Maxwell's law (the share slower than the rms speed 0.608); mixing starts at 0 and passes 80% within a minute; the title says it
  {
    current = 'gaslab';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gaslab')));
    await drawn(page, 1500);
    const gl = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, out = {};
      const E = S => { let e = 0; for (let i = 0; i < S.n; i++) e += S.vx[i] ** 2 + S.vy[i] ** 2 + S.vz[i] ** 2; return e; };
      out.kinds = [0, 1, 2, 3, 4].map(i => D.glNew(i, 1).kind).join(); out.ns = [D.glNew(0, 1).n, D.glNew(0, 5).n].join();
      const G = D.glNew(10, 3), e0 = E(G); for (let k = 0; k < 120 * 20; k++) D.glStep(G, 1 / 120);
      const vr = Math.sqrt(E(G) / G.n); let slow = 0; for (let i = 0; i < G.n; i++) if (Math.hypot(G.vx[i], G.vy[i], G.vz[i]) < vr) slow++;
      out.energy = Math.abs(E(G) / e0 - 1) < 1e-9; out.slow = +(slow / G.n).toFixed(3);
      out.inside = [...G.x, ...G.y, ...G.z].every(v => Math.abs(v) <= D.GL_H - D.GL_R + 1e-9);
      const M = D.glNew(11, 3); out.mix0 = D.glMixed(M); while (M.t < 60) D.glStep(M, 1 / 120); out.mix60 = +D.glMixed(M).toFixed(2);
      // (Nov 30, "1 2": Brownian motion, its energy kept and its way longer than how far it got; a granular gas cooling and clumping)
      const B = D.glNew(2, 3), b0 = D.glEnergy(B); while (B.t < 40) D.glStep(B, 1 / 120);
      out.brown = { energy: Math.abs(D.glEnergy(B) / b0 - 1) < 1e-9, walked: +B.walked.toFixed(1), far: +Math.hypot(B.x[0], B.y[0], B.z[0]).toFixed(1), trail: B.trail.length };
      const C = D.glNew(3, 5), c0 = D.glClumped(C); while (C.t < 10) D.glStep(C, 1 / 120);
      out.cool = { left: +(D.glEnergy(C) / C.e0).toFixed(3), clump0: +c0.toFixed(2), clump10: +D.glClumped(C).toFixed(2) };
      // (Nov 30, "1 2" again: the wall that moves warms the gas near Poisson's law, 1.92 for the centres' room at 40% of the box (2.04 to 2.16 measured), and back near
      // the start when it is out again, every ball before it; heard: the glass ticks, mixing chimes, the heavy ball thuds)
      const P = D.glNew(4, 3), Tof = S => D.glEnergy(S) / S.n / 1.5;
      while (P.t < D.GL_PIST_T - 1e-9) D.glStep(P, 1 / 120);
      let before = true; for (let i = 0; i < P.n; i++) if (P.x[i] > P.wall - P.rad[i] + 1e-9) before = false;
      out.piston = { vol: +((P.wall + D.GL_H) / (2 * D.GL_H)).toFixed(2), warm: +(Tof(P) / P.T0).toFixed(2), before };
      while (P.t < 2 * D.GL_PIST_T - 1e-9) D.glStep(P, 1 / 120); out.piston.back = +(Tof(P) / P.T0).toFixed(2);
      const h0 = { ...D.glHeard }; D.glSound(G, 1 / 60); D.glSound(G, 1 / 60); D.glSound(M, 3); B.bigHit = 1; D.glSound(B, 1 / 60);
      out.heard = ['tick', 'chime', 'thud'].map(k => D.glHeard[k] - h0[k]).join(); out.sound = A.menu[0].items.some(it => /Sound/.test(typeof it.label === 'function' ? it.label() : it.label));
      const L = window.FIELD_WORLD.cellAt(window.FIELD_WORLD.target.boardX, window.FIELD_WORLD.target.boardZ); out.title = A.cellTitle(L.c, L.r);
      return out; });
    const ok = gl.kinds === 'gas,mix,brown,cool,piston' && gl.piston.vol === 0.4 && gl.piston.before && gl.piston.warm > 1.75 && gl.piston.warm < 2.3 && gl.piston.back > 0.95 && gl.piston.back < 1.2
      && /^[1-9]\d*,1,1$/.test(gl.heard) && gl.sound && gl.brown.energy && gl.brown.walked > gl.brown.far && gl.brown.trail > 100 && gl.cool.left < 0.1 && gl.cool.clump10 > gl.cool.clump0 + 0.05 && gl.ns === '60,260' && gl.energy && gl.inside && Math.abs(gl.slow - 0.608) < 0.08 && gl.mix0 === 0 && gl.mix60 > 0.8 && /^Gas lab — /.test(gl.title);
    if (!ok) failures.push('[gaslab] ' + JSON.stringify(gl));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gas lab: a wall that moves, at ${gl.piston.vol} of the volume ${gl.piston.warm}× as warm (Poisson 1.92), out again ${gl.piston.back}×; heard (ticks, chime, thud) ${gl.heard};`);
    console.log(`${ok ? 'ok  ' : 'FAIL'} gas lab: a gas and mixing (${gl.kinds}), ${gl.ns} balls by level, the energy kept, every ball inside, ${gl.slow} of the speeds below the rms (Maxwell 0.608), mixing 0 to ${gl.mix60} in a minute; Brownian: walked ${gl.brown.walked}, ${gl.brown.far} from the start; cooling: ${gl.cool.left} of the energy left in 10 s, clumped ${gl.cool.clump0} to ${gl.cool.clump10}`);
  }

  // GRAVITY LAB (Nov 30: "Create a new application for gravity"): five experiments by the board's number; Kepler's third law for every planet,
  // a double star stirring its ring near the pair and not far out, the periodic three-body orbits back at their start after a period with
  // their energy kept, Burrau's three throwing one out, a cold collapse settling near virial balance, two galaxies pulling out tails
  {
    current = 'gravity';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gravity')));
    await drawn(page, 1500);
    const gv = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, out = {};
      const run = (S, t) => { while (S.t < t) D.gvStep(S, D.gvH(S)); };
      out.kinds = [0, 1, 2, 3, 4].map(i => D.gvNew(i, 1).kind).join();
      const K = D.gvNew(0, 5); run(K, 40); out.kepler = K.pl.map(P => P.T > 0 ? +(P.T * P.T * K.GM / (4 * Math.PI ** 2 * P.a ** 3)).toFixed(3) : 0);
      const B = D.gvNew(1, 5); run(B, 30); out.binary = D.gvStir(B); out.binaryOut = 0; for (let i = 2; i < B.n; i++) if (B.r0[i] > 3 && Math.abs(Math.hypot(B.x[i], B.z[i]) / B.r0[i] - 1) > 0.25) out.binaryOut++;
      out.three = [1, 2, 3, 4].map(lv => { const S = D.gvNew(2, lv), st = S.start; run(S, S.period);
        return { name: S.name, back: +Math.max(...[0, 1, 2].map(i => Math.hypot(S.x[i] - st[i][0], S.z[i] - st[i][1]))).toFixed(3), dE: Math.abs(D.gvEnergy(S).E / S.E0 - 1) }; });
      const P = D.gvNew(2, 5); run(P, 30); const p30 = Math.max(...[0, 1, 2].map(i => Math.hypot(P.x[i], P.z[i]))); run(P, 60);
      out.pyth = { at30: +p30.toFixed(1), at60: +Math.max(...[0, 1, 2].map(i => Math.hypot(P.x[i], P.z[i]))).toFixed(1), dE: +Math.abs(D.gvEnergy(P).E / P.E0 - 1).toExponential(1) };
      const C = D.gvNew(3, 3); run(C, 20); const E = D.gvEnergy(C); out.virial = +(2 * E.K / Math.abs(E.W)).toFixed(2);
      const G = D.gvNew(4, 3); run(G, 1); out.gal0 = D.gvPulled(G); run(G, 8); out.gal8 = +D.gvPulled(G).toFixed(2);
      const L = window.FIELD_WORLD.cellAt(window.FIELD_WORLD.target.boardX, window.FIELD_WORLD.target.boardZ); out.title = A.cellTitle(L.c, L.r);
      out.items = A.cellItems(L.c, L.r).length;
      return out; });
    const ok = gv.kinds === 'kepler,binary,three,collapse,galaxies' && gv.kepler.length === 6 && gv.kepler.every(k => Math.abs(k - 1) < 0.02)
      && gv.binary.share > 0.05 && gv.binary.edge > 1.3 && gv.binary.edge < 3 && gv.binaryOut < 0.05 * 350 && gv.three.every(o => o.back < 0.05 && o.dE < 0.01)
      && gv.pyth.at30 < 6 && gv.pyth.at60 > 8 && gv.pyth.dE < 1e-3 && gv.virial > 0.8 && gv.virial < 1.4 && gv.gal0 === 0 && gv.gal8 > 0.2
      && /^Gravity lab — /.test(gv.title) && gv.items > 20;
    if (!ok) failures.push('[gravity] ' + JSON.stringify(gv));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab: Kepler's T²GM/4π²a³ ${gv.kepler.join(', ')}; a double star's ring ${Math.round(100 * gv.binary.share)}% stirred, from within ${gv.binary.edge.toFixed(1)} separations; three bodies back after a period ${gv.three.map(o => o.name + ' ' + o.back).join(', ')}; Burrau's ${gv.pyth.at30} then ${gv.pyth.at60} out (energy to ${gv.pyth.dE}); collapse's virial ratio ${gv.virial}; galaxies ${gv.gal8} pulled out`);
  }

  // (Nov 30: "Add the column and lens ideas to Gravity lab"): the pull summed from each direction's column against Newton's, mass by mass,
  // for every body, nothing inside the shell; the lens's ring where it should be, the same for a cluster inside it, two images off the line
  {
    const gc = await page.evaluate(() => { const D = window.getFieldApp()._debug, m = g => Math.hypot(...g), out = { kinds: D.GV_KINDS.join() };
      out.col = [1, 2, 3, 4, 5].map(lv => { const S = D.gvNew(5, lv); let worst = 0, inner = 0;
        for (const t of [0, 2, 4, 5, 6, 8, 10, 12]){ S.t = t; D.gcProbe(S); const a = m(S.gCol), b = m(S.gNew); worst = Math.max(worst, Math.abs(a - b) / Math.max(b, 0.05));
          if (lv === 2 && Math.hypot(...S.probe) < 1.2) inner = Math.max(inner, a, b); }
        return { name: S.body.name, worst: +worst.toFixed(3), inner: +inner.toFixed(4) }; });
      const ring = lv => { const L = D.gvNew(6, lv); L.src = [0, 0]; D.glzTrace(L); const n = D.GLZ_N, st = 2 * D.GLZ_W / (n - 1); let s = 0, c = 0;
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (L.lit[a * n + b]){ s += Math.hypot(-D.GLZ_W + a * st, -D.GLZ_W + b * st); c++; } return { r: +(s / c).toFixed(2), arcs: L.arcs }; };
      out.ring1 = ring(1); out.ring2 = ring(2);
      const L = D.gvNew(6, 1); L.src = [1.2, 0.18]; D.glzTrace(L); out.off = L.arcs;
      return out; });
    const ok = gc.kinds.includes('column,lens') && gc.col.every(c => c.worst < (c.name === 'a rod' ? 0.06 : 0.015)) && gc.col[1].inner < 0.01
      && Math.abs(gc.ring1.r - 1.3) < 0.06 && gc.ring1.arcs === 1 && Math.abs(gc.ring2.r - gc.ring1.r) < 0.05 && gc.off === 2;
    if (!ok) failures.push('[gravity column/lens] ' + JSON.stringify(gc));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, the column and the lens: columns against Newton ${gc.col.map(c => c.name + ' ' + c.worst).join(', ')}; inside the shell ${gc.col[1].inner}; the ring at ${gc.ring1.r} (a cluster inside it ${gc.ring2.r}), ${gc.off} images off the line`);
  }

  // (Nov 30: "Add the Jeans clumping experiment"): an even warm gas in a wrapping box breaks into clumps and warms as they bind, its energy
  // kept; the same gas three times as warm (its Jeans length longer than the box) stays even
  {
    const gj = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = { kind: D.GV_KINDS[7] };
      const S = D.gvNew(7, 3); out.c0 = D.gjClumped(S); while (S.t < 30) D.gvStep(S, D.gvH(S));
      out.c30 = +D.gjClumped(S).toFixed(2); out.warm = +(D.gvEnergy(S).K / S.K0).toFixed(1); out.dE = +Math.abs(D.gvEnergy(S).E / S.E0 - 1).toFixed(4); out.dEK = +Math.abs((D.gvEnergy(S).E - S.E0) / D.gvEnergy(S).K).toFixed(4);
      const W = D.gvNew(7, 3); for (let i = 0; i < W.n; i++){ W.vx[i] *= 3; W.vy[i] *= 3; W.vz[i] *= 3; } while (W.t < 30) D.gvStep(W, D.gvH(W)); out.warm30 = +D.gjClumped(W).toFixed(2);
      return out; });
    const ok = gj.kind === 'jeans' && gj.c0 < 0.05 && gj.c30 > 0.2 && gj.warm > 3 && gj.dE < 0.1 && gj.dEK < 0.01 && gj.warm30 < 0.1;   // (the gas starts with next to no energy of position, so the drift is also read against the warmed gas's motion: Dec 1)
    if (!ok) failures.push('[gravity jeans] ' + JSON.stringify(gj));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, clumping: ${gj.c0} in clumps at the start, ${gj.c30} after 30 s, ${gj.warm}× as warm, energy kept to ${gj.dE} of the start's, ${gj.dEK} of the motion's at 30 s; three times as warm (Jeans length past the box) ${gj.warm30}`);
  }

  // (Nov 30: "Real work presets"): each real system's bodies, given only the outermost one's period, go round in their real periods (to 1%),
  // their energy kept; Jupiter's moons keep their Laplace resonance (Io − 3·Europa + 2·Ganymede at 180°)
  {
    const gr = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = { kind: D.GV_KINDS[8], sys: [] };
      for (const lv of [1, 2, 3, 4, 5]){ const S = D.gvNew(8, lv); while (S.t < 26) D.gvStep(S, D.gvH(S));
        const worst = Math.max(...S.pl.map(P => P.T ? Math.abs(P.T * S.k / P.P - 1) : 1));
        let lap = null; if (lv === 3){ const L = i => Math.atan2(-(S.z[i] - S.z[0]), S.x[i] - S.x[0]) * 180 / Math.PI; lap = ((L(1) - 3 * L(2) + 2 * L(3)) % 360 + 360) % 360; }
        out.sys.push({ name: S.sys.name, worst: +worst.toFixed(4), dE: Math.abs(D.gvEnergy(S).E / S.E0 - 1), lap }); }
      return out; });
    const ok = gr.kind === 'real' && gr.sys.every(y => y.worst < 0.01 && y.dE < 1e-4) && Math.abs(gr.sys[2].lap - 180) < 5;
    if (!ok) failures.push('[gravity real] ' + JSON.stringify(gr));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, the real sky: periods against the real ones, worst ${gr.sys.map(y => y.name + ' ' + y.worst).join(', ')}; Laplace's angle ${gr.sys[2].lap && gr.sys[2].lap.toFixed(1)}°`);
  }

  // (Nov 30, "2 3 4": resonances, tides and a slingshot): Jupiter's Trojans stay in their camps; Pluto keeps away from Neptune though their
  // orbits cross; bodies locked 3:2 keep away and those not locked do not; a rubble moon holds outside its limit and comes apart inside it;
  // a probe passing behind a planet leaves faster against the Sun, ahead of it slower, against the planet nearly the same
  {
    const rs = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = { kinds: D.GV_KINDS.slice(9, 12).join() }; const run = (S, t) => { while (S.t < t) D.gvStep(S, D.gvH(S)); };
      const Tr = D.gvNew(9, 1); run(Tr, 60); const c = D.rsCount(Tr); out.troj = c.a / c.ta;
      const Pl = D.gvNew(9, 3); run(Pl, 60); out.pluto = +Pl.near.toFixed(1);
      const Pn = D.gvNew(9, 4); run(Pn, 60); const p = D.rsCount(Pn); out.lock = [p.a, p.ta, p.b, p.tb];
      const t1 = D.gvNew(10, 1), t5 = D.gvNew(10, 5); run(t1, 20); run(t5, 20); out.tides = [+D.rcTogether(t1).toFixed(2), +D.rcTogether(t5).toFixed(2)];
      out.sling = [1, 2].map(lv => { const S = D.gvNew(11, lv); run(S, 1.3); const L = S.sl; return L.in && L.out ? [+(L.out.sun - L.in.sun).toFixed(2), +(Math.abs(L.out.pl / L.in.pl - 1)).toFixed(3)] : null; });
      return out; });
    const ok = rs.kinds === 'resonance,tides,sling' && rs.troj > 0.9 && rs.pluto > 15 && rs.lock[0] === 0 && rs.lock[2] >= rs.lock[3] / 3
      && rs.tides[0] > 0.6 && rs.tides[1] < 0.2 && rs.sling[0] && rs.sling[0][0] > 1 && rs.sling[1] && rs.sling[1][0] < -1 && rs.sling.every(v => v[1] < 0.1);
    if (!ok) failures.push('[gravity reso/tides/sling] ' + JSON.stringify(rs));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, resonances, tides and a slingshot: Trojans in camp ${rs.troj}; Pluto's nearest to Neptune ${rs.pluto} AU; near Neptune ${rs.lock[0]} of ${rs.lock[1]} locked, ${rs.lock[2]} of ${rs.lock[3]} not; a moon outside its limit ${rs.tides[0]} together, inside ${rs.tides[1]}; a slingshot behind ${rs.sling[0]}, ahead ${rs.sling[1]} (against the Sun, the planet's change)`);
  }

  // (Dec 1: "1 2", the second a way to pick an experiment): the menu's Experiment, pressed, puts one experiment on every board on the
  // screen and back to "all" each board its own; in Gas lab the same
  {
    const pk = await page.evaluate(async () => { const out = {}, kindsOn = (A, of) => { const W = window.FIELD_WORLD, L = W.cellAt(W.target.boardX, W.target.boardZ), ks = new Set();
        for (let dc = -2; dc <= 2; dc++) for (let dr = -2; dr <= 2; dr++) ks.add(of(L.c + dc, L.r + dr).kind); return [...ks].sort().join(); };
      for (const [id, of, PK] of [['gravity', D => D.gvOf, 'GVPICK'], ['gaslab', D => D.glOf, 'GPICK']]){
        const A = window.FIELD_APPS.find(a => a.id === id); window.setFieldApp(A); await new Promise(r => setTimeout(r, 400));
        const D = A._debug, item = A.menu[0].items.find(it => /Experiment/.test(typeof it.label === 'function' ? it.label() : it.label));
        const r = { before: kindsOn(A, of(D)) }; item.on(); item.on(); r.label = item.label(); r.one = kindsOn(A, of(D));
        D[PK].set('all'); r.after = kindsOn(A, of(D)); out[id] = r; }
      return out; });
    const ok = pk.gravity.one.split(',').length === 1 && pk.gravity.before.split(',').length > 3 && pk.gravity.after === pk.gravity.before && /^Experiment: a double star$/.test(pk.gravity.label)
      && pk.gaslab.one === 'mix' && pk.gaslab.after === pk.gaslab.before && /mixing/.test(pk.gaslab.label);
    if (!ok) failures.push('[lab experiment] ' + JSON.stringify(pk));
    console.log(`${ok ? 'ok  ' : 'FAIL'} labs' Experiment: Gravity lab "${pk.gravity.label}", the boards near ${pk.gravity.one} (all: ${pk.gravity.before}); Gas lab ${pk.gaslab.one} (all: ${pk.gaslab.before})`);
  }

  // CHARGE LAB (Dec 1: "A third lab"): ions setting with opposites touching and likes apart; field lines from + to −, none between likes;
  // the cyclotron period; the E × B drift alike for + and −; a magnetic bottle holding its loss cone's share; a conductor's charges at its
  // surface, the field nothing inside, twelve on a sphere at Thomson's least; a cube's crowding its corners; Rutherford's share thrown back;
  // the Earth's belts drifting + west and − east
  {
    current = 'charge';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'charge')));
    await drawn(page, 1500);
    const ch = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, out = { kinds: D.CH_KINDS.join() }; const run = (S, t) => { let k = 0; while (S.t < t && k++ < 3e6) D.chStep(S, D.chH(S)); };
      const Cr = D.chNew(0, 1); run(Cr, 40); const O = D.chOrder(Cr); out.crystal = [+O.op.toFixed(2), +O.li.toFixed(2)];
      out.lines = [D.chNew(1, 1).toCharge, D.chNew(1, 2).toCharge];
      const M1 = D.chNew(2, 1); run(M1, 6); const Ts = M1.cyc.filter(c => c.T).map(c => c.T); out.cyc = +(Ts.reduce((a, b) => a + b, 0) / Ts.length / (2 * Math.PI / M1.B0)).toFixed(4);
      const M3 = D.chNew(2, 3); run(M3, 10.5); out.drift = [0, 1].map(s => { let a = 0, c = 0; for (let i = s; i < M3.n; i += 2){ a += M3.z[i] + M3.m[i] / (M3.q[i] * M3.B0) * M3.vx[i] - M3.drift0[i]; c++; } return +(a / c / M3.t / (M3.E0[0] / M3.B0)).toFixed(3); });
      const Bt = D.chNew(2, 5); run(Bt, 25); out.bottle = [+(Bt.cyc.filter((c, i) => !Bt.gone[i]).length / Bt.n).toFixed(3), +Math.sqrt(1 - Bt.B0 / Bt.Bmax).toFixed(3)];
      const C1 = D.chNew(3, 1); run(C1, 60); const K1 = D.chConductor(C1); out.thomson = +K1.thomson.toFixed(3); out.surface = K1.at; out.inside = +K1.inside.toFixed(4);
      const C3 = D.chNew(3, 3); run(C3, 30); const K3 = D.chConductor(C3); out.corner = [+K3.corner.toFixed(2), +K3.cornerArea.toFixed(2)];
      const Ru = D.chNew(4, 3); run(Ru, 60); out.ruth = [+(Ru.back / Ru.out).toFixed(3), +D.chRuthPast(Ru, Math.PI / 2).toFixed(3), Ru.out];
      const Be = D.chNew(5, 1); run(Be, 20); let pw = 0, ne = 0, np = 0, nn = 0; for (let i = 0; i < Be.n; i++){ if (Be.gone[i]) continue; if (Be.q[i] > 0){ np++; if (Be.az0[i].sum < 0) pw++; } else { nn++; if (Be.az0[i].sum > 0) ne++; } }
      out.belts = [pw, np, ne, nn];
      const W = window.FIELD_WORLD, L = W.cellAt(W.target.boardX, W.target.boardZ); out.title = A.cellTitle(L.c, L.r); out.items = A.cellItems(L.c, L.r).length;
      return out; });
    const ok = ch.kinds === 'crystal,lines,magnet,conductor,rutherford,belts' && ch.crystal[0] > 2 && ch.crystal[1] < 0.2 && ch.lines[0] >= 12 && ch.lines[1] === 0
      && Math.abs(ch.cyc - 1) < 0.01 && ch.drift.every(v => Math.abs(v - 1) < 0.02) && Math.abs(ch.bottle[0] - ch.bottle[1]) < 0.08
      && Math.abs(ch.thomson - 49.165) < 0.05 && ch.surface === 1 && ch.inside < 0.02 && ch.corner[0] > ch.corner[1] && Math.abs(ch.ruth[0] - ch.ruth[1]) < 0.04
      && ch.belts[0] === ch.belts[1] && ch.belts[2] === ch.belts[3] && /^Charge lab — /.test(ch.title) && ch.items > 20;
    if (!ok) failures.push('[charge] ' + JSON.stringify(ch));
    console.log(`${ok ? 'ok  ' : 'FAIL'} charge lab: a crystal ${ch.crystal[0]} opposite and ${ch.crystal[1]} like neighbours; lines charge to charge ${ch.lines}; the cyclotron period ${ch.cyc} of 2πm/qB; E × B ${ch.drift} of E/B; a bottle holding ${ch.bottle[0]} (loss cone ${ch.bottle[1]}); twelve on a sphere ${ch.thomson} (Thomson 49.165), field inside ${ch.inside}; a cube's corners ${ch.corner[0]} of the charge on ${ch.corner[1]} of the surface; Rutherford ${ch.ruth[0]} past 90° (his ${ch.ruth[1]}, ${ch.ruth[2]} counted); belts + west ${ch.belts[0]}/${ch.belts[1]}, − east ${ch.belts[2]}/${ch.belts[3]}`);
  }

  // (Dec 1, "2": the labs on their own core): each lab's boards are stepped in the worker, the page given their pieces and titles; Gas lab's
  // board brought in is heard from what the worker reports
  {
    const lw = {};
    for (const id of ['gaslab', 'gravity', 'charge']){
      current = id;
      await page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id);
      await drawn(page, 2500);
      await page.evaluate(() => { const A = window.getFieldApp(), F = window.FIELD_WORLD, L = F.cellAt(F.target.boardX, F.target.boardZ); A._debug.LIVE = { c: L.c, r: L.r }; A.cellTitle(L.c, L.r); window.__h0 = A._debug.glHeard ? A._debug.glHeard.tick : 0; });   // (the board in view brought in, as a tap would: only it is heard)
      // (waited on what the worker sends, not on seconds: the software renderer's frames can take a second, and Gas lab is heard only from the
      // second answer on, the first setting where its hits start)
      for (let k = 0; k < 10; k++){ await drawn(page, 1500); if (await page.evaluate(() => { const D = window.getFieldApp()._debug; return D.LABW.W.replies > 3 && (!D.glHeard || D.glHeard.tick > window.__h0); })) break; }
      lw[id] = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, W = D.LABW.W, F = window.FIELD_WORLD, L = F.cellAt(F.target.boardX, F.target.boardZ);
        return { mode: D.LABW.mode, replies: W.replies, boards: W.items.size, items: A.cellItems(L.c, L.r).length, title: A.cellTitle(L.c, L.r).slice(0, 60), heard: D.glHeard ? D.glHeard.tick - window.__h0 : null }; });
    }
    const ok = Object.values(lw).every(o => o.mode === 'worker' && o.replies > 0 && o.boards > 0 && o.items > 14 && !/…$/.test(o.title)) && lw.gaslab.heard > 0;
    if (!ok) failures.push('[lab workers] ' + JSON.stringify(lw));
    console.log(`${ok ? 'ok  ' : 'FAIL'} the labs on their own core: ${Object.entries(lw).map(([k, o]) => k + ' ' + o.mode + ', ' + o.replies + ' answers, ' + o.boards + ' boards, ' + o.items + ' pieces').join('; ')}; Gas lab heard ${lw.gaslab.heard} ticks`);
  }

  // (Dec 1, "5": more bodies): Barnes and Hut's tree against every pair summed, for a collapsing ball's 750 bodies; the mesh's pull of one mass
  // in the wrapping box against 1/r² near it; the labs' workers a pool
  {
    current = 'gravity';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gravity')));
    await drawn(page, 1000);
    const bh = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = {};
      const S = D.gvNew(3, 4); while (S.t < 4) D.gvStep(S, D.gvH(S)); D.gvAccel(S); const A = [Array.from(S.ax), Array.from(S.ay), Array.from(S.az)];
      S.fine = true; D.gvAccel(S); let e = 0, m = 0; for (let i = 0; i < S.n; i++){ e += (A[0][i] - S.ax[i]) ** 2 + (A[1][i] - S.ay[i]) ** 2 + (A[2][i] - S.az[i]) ** 2; m += S.ax[i] ** 2 + S.ay[i] ** 2 + S.az[i] ** 2; }
      out.n = S.n; out.tree = +Math.sqrt(e / m).toFixed(4);
      const P = D.gvNew(7, 1), n = P.n; for (let i = 0; i < n; i++){ P.m[i] = 0; P.x[i] = 0.13 + [0.15, 0.4, 1, 1.5, 2][i % 5]; P.y[i] = 0.07; P.z[i] = -0.05; } P.m[0] = 1; P.x[0] = 0.13; D.gvAccel(P);
      out.mesh = [0, 1, 2, 3, 4].map(k => { const r = P.x[k + 5] - 0.13; return +(-P.ax[k + 5] * (r * r + P.eps * P.eps) ** 1.5 / r).toFixed(3); });
      out.pool = D.LABW.W.n;
      // (A PIXEL'S WORTH, Dec 1: a far board's bodies sharing a pixel drawn as one, as large as their areas added; above 200 px every body its own)
      { const C = D.gvNew(3, 5); while (C.t < 8) D.gvStep(C, D.gvH(C)); const L = D.gvItems(C), a60 = D.labThin(L, 60), a300 = D.labThin(L, 300);
        const area = A => A.filter(i => i.kind === 'gvDot').reduce((s, i) => s + i.scale * i.scale, 0);
        out.thin = { all: L.length, at60: a60.length, at300: a300.length, area: +(area(a60) / area(L)).toFixed(4), cap: window.getFieldApp().itemCaps('gvDot') }; }
      return out; });
    const ok = bh.n === 750 && bh.tree < 0.03 && bh.mesh.slice(0, 3).every(v => Math.abs(v - 1) < 0.07) && bh.mesh.every(v => Math.abs(v - 1) < 0.1)   /* (under a cell, 0.25, as well as past it; the wrapping box's copies pull back more the farther out) */ && bh.pool >= 1 && bh.thin.at60 < 0.8 * bh.thin.all && bh.thin.at300 === bh.thin.all && Math.abs(bh.thin.area - 1) < 1e-6 && bh.thin.cap > 48000;
    if (!ok) failures.push('[gravity tree/mesh] ' + JSON.stringify(bh));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, more bodies: the tree's pulls against every pair's for ${bh.n} bodies, ${bh.tree} apart; the wrapping box's pull (tree and mesh) of one mass against Newton's at 0.15, 0.4, 1, 1.5 and 2: ${bh.mesh}; ${bh.pool} lab worker(s); a far board's ${bh.thin.all} pieces ${bh.thin.at60} at 60 px (area kept ${bh.thin.area}), ${bh.thin.at300} at 300`);
  }

  // (Dec 1, "1": a spiral galaxy): a disc of stars pulling on each other in a fixed halo, smooth at the start; by its first turn the heaviest
  // (75% of the pull its own) throws a bar and two arms, the lightest (25%) many thin ones and no bar; its title counts them
  {
    current = 'gravity';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gravity')));
    const sp = await page.evaluate(() => { const D = window.getFieldApp()._debug, out = { kind: D.GV_KINDS.includes('spiral'), runs: [] };
      for (const idx of [1, 2, 3]) for (const lv of [1, 5]){ const S = D.gvNew(idx, lv, 0, 'spiral'), a0 = D.spArms(S).amp; while (S.t < 6) D.gvStep(S, D.gvH(S)); const A = D.spArms(S);
        out.runs.push({ idx, lv, n: S.n, a0: +a0.toFixed(2), m: A.m, amp: +A.amp.toFixed(2), bar: +A.bar.toFixed(2) }); if (idx === 1 && lv === 5) out.title = D.gvTitle(S); }
      return out; });
    const H = sp.runs.filter(r => r.lv === 5), L = sp.runs.filter(r => r.lv === 1);
    const ok = sp.kind && sp.runs.every(r => r.a0 < 0.08) && H.every(r => r.m === 2 && r.amp > 0.2 && r.bar > 0.2) && L.every(r => r.bar < 0.1) && L.filter(r => r.m >= 4).length >= 2
      && /^Gravity lab — a spiral galaxy: a disc of 2000 stars/.test(sp.title || '');
    if (!ok) failures.push('[gravity spiral] ' + JSON.stringify(sp));
    console.log(`${ok ? 'ok  ' : 'FAIL'} gravity lab, a spiral galaxy: smooth at the start (${sp.runs.map(r => r.a0).join(',')}); by 6 s the heavy disc ${H.map(r => r.m + '-fold ' + r.amp + ', bar ' + r.bar).join('; ')}; the light disc ${L.map(r => r.m + '-fold ' + r.amp + ', bar ' + r.bar).join('; ')}; "${(sp.title || '').slice(0, 120)}"`);
  }

  // (Dec 1: "Double click a labs board to show it alone wth full screen."): a real double click on the board you are on opens it alone over the
  // whole page, drawn from its own pieces, its title over it; a drag turns it; its × shuts it and the field is back
  // (Dec 25: "double click should not show text readout", "it says "drag from top", the browser's own notice, so the browser's full screen is never asked for by a double
  // click; and "double click should not cancel full screen": another double click leaves it open, and the browser's full screen, on from the menu, stays on when it shuts)
  await page.evaluate(() => { window.__fsAsked = 0; window.__fsOrig = Element.prototype.requestFullscreen; Element.prototype.requestFullscreen = function(...a){ window.__fsAsked++; return window.__fsOrig.apply(this, a); }; });
  for (const id of ['gaslab', 'gravity', 'charge']){
    current = id;
    await page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id);
    await drawn(page, 2000); await page.evaluate(() => window.__settle());
    const p = await page.evaluate(() => window.__aim(1, 0, 0));
    await page.mouse.dblclick(p.x, p.y); await drawn(page, 1500);
    const on = await page.evaluate(() => { const s = window.fieldSolo.state, el = document.getElementById('soloView'), r = el && el.getBoundingClientRect();
      return s && { pieces: s.kinds.reduce((a, [, n]) => a + n, 0), box: s.kinds.some(([k, n]) => k === 'zgBar' && n > 0), title: s.title.slice(0, 40), full: !!r && r.width >= innerWidth - 1 && r.height >= innerHeight - 1 }; });
    await page.mouse.move(400, 300); await page.mouse.down(); await page.mouse.move(520, 340, { steps: 5 }); await page.mouse.up(); await drawn(page, 400);
    const fs = id === 'charge' ? await page.evaluate(() => window.__fsOrig.call(document.documentElement).then(() => !!document.fullscreenElement, () => null)) : null; if (fs) await drawn(page, 600);
    await page.mouse.dblclick(600, 420); await drawn(page, 800); const stays = await page.evaluate(() => !!window.fieldSolo.state);
    if (id === 'gravity') await page.evaluate(() => history.back()); else await page.click('#soloView .solo-close'); await drawn(page, 800);
    const off = await page.evaluate(() => !window.fieldSolo.state && !document.getElementById('soloView')), asked = await page.evaluate(() => window.__fsAsked);
    const kept = fs ? await page.evaluate(() => { const on = !!document.fullscreenElement; return on ? document.exitFullscreen().then(() => true, () => true) : false; }) : fs; if (fs) await drawn(page, 800);
    const ok = p.ok && on && on.pieces > 10 && on.full && /lab — /.test(on.title) && stays && off && asked === 0 && (id !== 'charge' || (fs === true && kept === true)) && on.box === (id === 'gaslab');   // (Gas lab keeps its box alone, the others not: Dec 1)
    if (!ok) failures.push('[lab alone] ' + id + ' ' + JSON.stringify({ p, on, stays, off, asked, fs, kept }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}, a double click shows the board alone, full screen: ${on ? on.pieces + ' pieces' + (on.box ? ', in its box' : ', no box') + ', "' + on.title + '…"' : 'not opened'}; another leaves it open ${stays}; shut by ${id === 'gravity' ? 'Back' : 'its ×'} ${off}; the browser's full screen asked for ${asked} times`);
  }

  // (Dec 1: "Could we add double click to full screen to the games to?", "Playable focus"): a real double click on the board you are on shows it
  // alone and large, the page's controls away and no other board built; a real tap on it still reaches the game; a tap off it selects nothing;
  // a double click on it again leaves it so, both taps the game's; its ×, the browser's Back or Escape brings the field back (Dec 25, above)
  for (const id of ['checkers', 'minigolf', 'tetris']){
    current = id;
    await page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id);
    await drawn(page, 2500); await page.evaluate(() => window.__settle());
    const p = await page.evaluate(() => window.__aim(8, 3, 3));
    await page.mouse.dblclick(p.x, p.y); await drawn(page, 2500); await page.evaluate(() => window.__settle());
    const on = await page.evaluate(() => ({ on: window.fieldFocus.on, menu: getComputedStyle(document.getElementById('menuBtn')).display, fabric: window.__fieldFabric ? window.__fieldFabric.visible : null }));
    // (a tap on the board reaches the game; one in a corner of the screen, off the board, reaches nothing)
    await page.evaluate(() => { const A = window.getFieldApp(); window.__taps = 0; window.__tapOrig = A.onCellTap; A.onCellTap = function(...a){ window.__taps++; return window.__tapOrig ? window.__tapOrig.apply(this, a) : false; }; });
    const q = await page.evaluate(() => window.__aim(8, 4, 5));
    await page.mouse.click(q.x, q.y); await drawn(page, 900);
    await page.mouse.click(8, 8); await drawn(page, 600);
    const taps = await page.evaluate(() => window.__taps); await page.evaluate(() => window.__settle());
    const r = await page.evaluate(() => window.__aim(8, 3, 3)); await page.mouse.dblclick(r.x, r.y); await drawn(page, 1500);
    const twice = await page.evaluate(() => { const A = window.getFieldApp(), n = window.__taps; A.onCellTap = window.__tapOrig; return { on: window.fieldFocus.on, n, shut: getComputedStyle(document.getElementById('focusShut')).display, asked: window.__fsAsked }; });
    if (id === 'tetris') await page.keyboard.press('Escape'); else if (id === 'minigolf') await page.evaluate(() => history.back()); else await page.click('#focusShut');
    await drawn(page, 2000);
    const off = await page.evaluate(() => ({ on: window.fieldFocus.on, shut: getComputedStyle(document.getElementById('focusShut')).display, menu: getComputedStyle(document.getElementById('menuBtn')).display, fabric: window.__fieldFabric ? window.__fieldFabric.visible : null }));
    const ok = p.ok && on.on && on.menu === 'none' && on.fabric === false && taps >= 1 && twice.on && twice.n === taps + 2 && twice.shut !== 'none' && twice.asked === 0 && !off.on && off.shut === 'none' && off.menu !== 'none' && off.fabric !== false;
    if (!ok) failures.push('[focus] ' + id + ' ' + JSON.stringify({ p, on, taps, twice, off }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}, a double click on the board you are on shows it full screen: ${on.on ? 'on' : 'off'}, the menu ${on.menu}; taps reaching the game ${taps}; another double click leaves it ${twice.on ? 'on' : 'OFF'}, both taps the game's (${twice.n - taps}); ${id === 'tetris' ? 'Escape' : id === 'minigolf' ? 'Back' : 'the ×'} back: ${off.on ? 'still on' : 'off'}`);
  }

  // (Dec 1: "remove the full screen icons from all games. every game should do handle double click the same by going to full screen."): Sudoku with
  // a puzzle under way no longer keeps the double click, so a real double click shows the board full screen, and no game's ring has a ⛶; Simon,
  // whose pads are pressed twice running in its timed sequence, keeps it (a very good reason)
  {
    current = 'sudoku';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'sudoku')));
    await drawn(page, 2500); await page.evaluate(() => window.__settle());
    let p = await page.evaluate(() => window.__aim(9, 4, 4)); await page.mouse.click(p.x, p.y); await drawn(page, 1200);
    const out = { live: await page.evaluate(() => !!(window.getFieldApp().running && window.getFieldApp().running())), keeps: await page.evaluate(() => !!(window.getFieldApp().noDoubleTap && window.getFieldApp().noDoubleTap())) };
    await page.evaluate(() => window.__settle());
    p = await page.evaluate(() => window.__aim(9, 2, 2)); await page.mouse.dblclick(p.x, p.y); await drawn(page, 2000);
    out.full = await page.evaluate(() => window.fieldFocus.on);
    out.chip = await page.evaluate(() => [...document.querySelectorAll('#gameBar > .tchip')].some(b => b.textContent === '⛶'));
    await page.keyboard.press('Escape'); await drawn(page, 1200); out.back = await page.evaluate(() => !window.fieldFocus.on);
    current = 'simon';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'simon'))); await drawn(page, 1500);
    out.simonKeeps = await page.evaluate(() => typeof window.getFieldApp().noDoubleTap === 'function');
    const ok = !out.keeps && out.full && !out.chip && out.back && out.simonKeeps;
    if (!ok) failures.push('[double click full screen] ' + JSON.stringify(out));
    console.log(`${ok ? 'ok  ' : 'FAIL'} Sudoku with a puzzle under way: a real double click shows it full screen (${out.full}), no ⛶ chip (${!out.chip}), Escape back (${out.back}); Simon keeps its double clicks (${out.simonKeeps})`);
  }
  {
    // (Dec 14: "turn off first person when switching to a new game. the first person should follow an auto play board": on 8-ball the board
    //  watched plays itself, its white moving, the other boards asked nothing; another game brought up, First person is off)
    current = 'first person';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'eightball'))); await drawn(page, 2500);
    await page.evaluate(() => { const A = window.getFieldApp(); A.menu[0].items.find(i => typeof i.label === 'function' && /^First person/.test(i.label())).on(); });
    const at0 = await onClock(page, () => page.evaluate(() => { const F = window.getFieldApp()._debug.FPV, V = F.V, i = V && V.B ? V.B.findIndex(b => b.cue) : -1;
      return { t: performance.now() / 1000, w: i >= 0 && V.pos[i] ? V.pos[i].slice(0, 2) : null }; }), q => !!q.w, 20);
    const moved = await onClock(page, () => page.evaluate(w0 => { const F = window.getFieldApp()._debug.FPV, V = F.V, i = V && V.B ? V.B.findIndex(b => b.cue) : -1, w = i >= 0 && V.pos[i] ? V.pos[i] : null;
      return { t: performance.now() / 1000, d: w ? Math.hypot(w[0] - w0[0], w[1] - w0[1]) : 1 }; }, at0.w || [0, 0]), q => q.d > 0.5, 40);
    // (what it rides, said when it never shows: in the full run it had no view of its board, alone it always has, Dec 22)
    const rides = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, F = D.FPV, W = window.FIELD_WORLD; return { app: A.id, on: F.on, seen: !!F.V, cell: F.cell, vkey: F.Vkey, live: D.LIVE, games: [...D.GAMES.keys()], at: [W.target.boardX, W.target.boardZ], spacing: W.spacing(), view: [W.st.yaw, W.st.pitch, W.st.zoom], full: !!(window.fieldFocus && window.fieldFocus.on) }; });
    // (and the menu's Cauchy steps off → fan → heat → rings, each laying its pieces before the ball watched: 24 lines in the fan)
    const cz = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, it = A.menu[0].items.find(i => typeof i.label === 'function' && /^Cauchy/.test(i.label())), n = {};
      for (let k = 0; k < 4; k++){ it.on(); const out = []; if (D.FPV.V) D.fpvCauchy(out, D.FPV.V); n[D.FPV.cz] = out.length; } return n; });
    const czOk = cz.off === 0 && cz.fan >= 2 && cz.fan <= 48 && cz.heat > 0 && cz.rings > 20;   // (the heat as little as a few pieces when the ball faces a cushion close by: 4 seen on 8-ball)
    // (it rides a board in sight, dragged boards away from the one brought in, or close behind the white at any heading: until Dec 22 it took the one
    //  to the right of the board brought in, and off the screen that never began; the field itself draws it, `asks`)
    await page.keyboard.press('Shift');   // (a key, so the opening view is no longer put back over the ones below)
    const away = await page.evaluate(async () => { const A = window.getFieldApp(), F = A._debug.FPV, W = window.FIELD_WORLD, it = A.menu[0].items.find(i => typeof i.label === 'function' && /^First person/.test(i.label())), [SX, SZ] = W.spacing(), T = W.target;
      const own = Object.getOwnPropertyDescriptor(A, 'cellItems'), was = A.cellItems, bad = []; let asks = 0;
      F.on && it.on(); A._debug.behind(false);   // (the game's own view behind the white, at its opening and as the computer shoots, would take the place of the ones asked for here)
      A.cellItems = function(c, r, bp){ if (F.cell && F.cell.c === c && F.cell.r === r) asks++; return was.call(this, c, r, bp); };
      for (const [dx, dz, yaw, pitch, z] of [[4, 3, 0, 58, 1.6], [0, 0, -90, 40, 0.5], [0, 0, 90, 40, 0.5], [0, 0, 180, 40, 0.5], [0, 0, 0, 40, 0.5], [0, 0, -135, 85, 0.5]]){
        if (F.on) it.on(); const x = T.boardX + dx * SX, zz = T.boardZ + dz * SZ; W.viewTo({ x, z: zz, yaw, pitch, zoom: W.zoomFor(z * W.boardW()) });
        for (let k = 0; k < 2000 && T.active; k++) await new Promise(r => requestAnimationFrame(r));   // (the field's own word that the glide is over)
        it.on(); asks = 0;
        for (let k = 0; k < 12; k++) await new Promise(r => requestAnimationFrame(r));
        if (!F.V || !A.cameraOverride() || asks < 3 || !(Math.max(Math.abs(F.cell.gx - x / SX), Math.abs(F.cell.gz - zz / SZ)) <= 2)) bad.push([dx, dz, yaw, pitch, !!F.V, asks, F.cell, W.st.yaw]); }
      if (own) Object.defineProperty(A, 'cellItems', own); else delete A.cellItems; A._debug.behind(true); return { seen: !bad.length, bad }; });
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bumperpool'))); await drawn(page, 1500);
    const after = await page.evaluate(() => { const A = window.getFieldApp(), it = A.menu[0].items.find(i => typeof i.label === 'function' && /^First person/.test(i.label())); return { label: it.label(), cam: A.cameraOverride() }; });
    const ok = !!at0.w && moved.d > 0.5 && czOk && away.seen && after.label === 'First person: off' && after.cam === null;
    if (!ok) failures.push('[first person] ' + JSON.stringify({ at0, moved, cz, away, after, rides }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} First person on 8-ball watches the board play itself (the white moved ${moved.d.toFixed(2)}), the menu's Cauchy shows the fan, the heat and the rings (${JSON.stringify(cz)}), dragged boards away or close at any heading it rides one in sight (${away.seen}), and another game brought up turns it off (${after.label})`);
  }
  {
    // (Dec 16: "should the user be able to move the cue ball when breaking …", "yes": on your break the white drags anywhere behind the head string,
    //  held at it if dragged past; after the first shot it no longer moves)
    current = 'break placement';
    // (Dec 24: "also on break all pool games should let the player move the cue ball.   some games already do this.": every game that has a break, by the app's own
    //  hooks, and flock pool by a real finger; bumper pool, pool golf and domino chains have none, and bowling's slides along the string only; Encore's moves before every shot, and has its own check)
    const r = {};
    for (const id of ['nineball', 'eightball', 'onepocket', 'bankpool', 'straightpool', 'threecushion', 'crowdpool', 'stackpool', 'weakspot', 'burstpool', 'flockpool', 'opposites', 'darktable']){
      await page.evaluate(id => window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)), id); await drawn(page, id === 'nineball' ? 2500 : 800);
      r[id] = await page.evaluate(() => {
        const A = window.getFieldApp(), D = A._debug, W = window.FIELD_WORLD, f = W.cellAt(W.target.boardX, W.target.boardZ);
        D.LIVE = { c: f.c, r: f.r }; A.onReset(f.c, f.r);   // (a fresh rack: the checks before it have played on this board)
        const g = D.gameAt(f.c, f.r), w = g.balls.find(b => b.cue), LX = D.LX, out = { said: /your break: drag the white/.test(A.cellTitle(f.c, f.r)) };
        const drag = (x, z) => { A.claimsPan(D.Ub(w.x), D.Vb(w.z), [10, 10]); A.onPan(0, 0, { u: D.Ub(x), v: D.Vb(z) }, [20, 20]); A.onPanEnd && A.onPanEnd(); };
        drag(-LX * 0.4, 1.0); out.behind = Math.abs(w.x + LX * 0.4) < 1e-6 && Math.abs(w.z - 1) < 1e-6;
        drag(LX * 0.1, 1.0); out.held = Math.abs(w.x + LX / 4) < 1e-6;
        g.shots = 1; const x0 = w.x; drag(-LX * 0.45, -1); out.after = w.x === x0 && !/your break/.test(A.cellTitle(f.c, f.r)); g.shots = 0; A.onReset(f.c, f.r);
        return out; });
    }
    await page.evaluate(() => window.__settle && window.__settle());
    const wh = () => page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, L = window.LAB || {}, bW = W.boardW(), g = D.gameAt(D.LIVE.c, D.LIVE.r), w = g.balls.find(b => b.cue);
      const px = (x, z) => { const v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
      return { z: w.z, ang: g.ang, shots: g.shots, from: px(w.x, w.z), to: px(w.x, w.z + (w.z > 0 ? -2 : 2)) }; });
    const w0 = await wh(), pt = (a, k) => [{ x: a.from.x + (a.to.x - a.from.x) * k, y: a.from.y + (a.to.y - a.from.y) * k, id: 1 }];
    await dragOff(k => pt(w0, k)); await drawn(page, 400);
    const w1 = await wh(), finger = Math.abs(w1.z - w0.z) > 1 && w1.ang === w0.ang && w1.shots === 0;
    // (and each game's stars under a name of its own: burst pool's were under bumper pool's until this day, Dec 24)
    const names = await page.evaluate(() => { const L = Object.values(window.getFieldApp()._debug.MATCH).map(m => m.best); return L.length > 15 && new Set(L).size === L.length; });
    const bad = Object.keys(r).filter(k => !(r[k].said && r[k].behind && r[k].held && r[k].after)), ok = !bad.length && finger && names;
    if (!ok) failures.push('[break placement] ' + JSON.stringify({ bad: bad.map(k => [k, r[k]]), w0, w1, names }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} the break: in ${Object.keys(r).length} pool games the white drags anywhere behind the head string and is held at it, the title says so, and after the first shot it stays; a real finger moves flock pool's by ${Math.abs(w1.z - w0.z).toFixed(1)} and shoots nothing; every pool game keeps its stars under its own name`);
  }
} catch (e){
  failures.push(`[${current}] ${e.message}`);
}

await T.finish();
