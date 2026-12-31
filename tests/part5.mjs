// Smoke test, part 5 of 9: the tanks, trick shots, Sudoku, Missile Command's look, Hashi and the game lab.
//
//   node tests/part5.mjs            this part alone (LIBS_DIR, BASE_URL, SETTLE_MS and CHROMIUM_PATH as for npm test)
//   SHARD=5/9 node tests/smoke.mjs  the same, by the runner
//   npm test                        every part, then the course test
//
// Cut from tests/smoke.mjs (12 Nov 2026) as it stood: the checks and their comments are unchanged. What every part
// needs (the server, the browser, the page loaded, the failures and how a run ends) is tests/harness.mjs.

import { begin, onClock, drawn, frame, held } from './harness.mjs';

let current = 'page load';
const T = await begin(5, () => current);
const { page, failures, cdp } = T;

try {
  // TANKS (Oct 20: "what tank games could we build", then "1", the artillery duel; Oct 21: weapons, more tanks, two players on
  // one device, driving): every board its own ground at a level by its ring; the computer's steady aim hits; a burst digs and
  // hurts; every weapon does its own thing; duels of two, three and four tanks end; real taps and drags aim and a tap on the tank fires, the computer
  // answers, a real key drives; a weapon chosen from the row is spent; two players pass turns past a computer's tank; a steady
  // shot wins with stars; a board no one plays shows its duel; the picture, the effects, the tanks upright, the sounds.
  {
    await page.evaluate(() => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'tanks')); window.getFieldApp()._debug.setMode(2, 1); });
    await drawn(page, 2000);
    current = 'tanks';
    const before = failures.length;
    const rules = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, out = {};
      out.levels = [[0, 0], [10, 0], [40, 40], [200, 3]].map(([c, r]) => D.levelOf(c, r));
      const a = D.terrainOf(77, 3, 2), b = D.terrainOf(77, 3, 2), c = D.terrainOf(78, 3, 2);
      out.same = a.H0.join() === b.H0.join() && a.xs.join() === b.xs.join(); out.differ = a.H0.join() !== c.H0.join();
      out.hills = [1, 5].map(lv => { let n = 0; for (let i = 0; i < 40; i++) if (D.terrainOf(300 + i, lv, 2).hill) n++; return n; });
      // the computer with steady hands: every one of 20 boards' first shot finds the other tank
      let hits = 0; for (let i = 0; i < 20; i++){ const T = D.terrainOf(900 + i, 1 + i % 5, 2); if (D.aimFor(T.H0, T.xs, 1, (i % 3 - 1) * 0.1, 0).m === 0) hits++; } out.hits = hits;
      // a burst: the ground dug where it lands, a tank at its middle hurt the most
      const T = D.terrainOf(5, 2, 2), S = { H: T.H0.slice(), xs: T.xs, hp: [100, 100] }, x = T.xs[1], y0 = D.surfAt(S.H, x);
      const dmg = D.blastAt(S, x, y0 - 0.012); out.dug = D.surfAt(S.H, x) - y0; out.dmg = dmg;
      const S2 = { H: T.H0.slice(), xs: T.xs, hp: [100, 100] }; out.farDmg = D.blastAt(S2, D.ASP / 2, D.surfAt(S2.H, D.ASP / 2));
      // every board's own duel ends, with two, three and four tanks
      out.duels = []; out.ended = true;
      for (const n of [2, 3, 4]) for (let i = 0; i < 3; i++){ const G = D.duelOf(D.terrainOf(4000 + i * 13 + n, 1 + (i + n) % 5, n)), left = G.S.hp.filter(h => h > 0).length;
        out.duels.push(n + ':' + G.turns.length); if (!(left <= 1 || G.turns.length >= 40)) out.ended = false; }
      // the weapons, each fired a little short at the same tank
      const W = D.terrainOf(1234, 3, 2), base = () => ({ lv: 3, n: 2, H: W.H0.slice(), xs: W.xs.slice(), hp: [100, 100], fuel: [100, 100], ammo: [[], []], wind: 0 });
      const aim = D.aimFor(W.H0, W.xs, 0, 0, 1), shot = D.WEAPONS.map((w, i) => { const S = base(), rec = D.simShot(S, 0, aim.a, aim.p * 0.93, i, 99);
        let dug = 0, raised = 0; for (let k = 0; k < S.H.length; k++){ dug += Math.max(0, S.H[k] - W.H0[k]); raised += Math.max(0, W.H0[k] - S.H[k]); }
        return { id: w.id, blasts: rec.ev.filter(e => e.k === 'blast').length, digs: rec.ev.filter(e => e.k === 'dig').length, tracks: rec.tracks.length, end: rec.end, dug, raised }; });
      const by = Object.fromEntries(shot.map(s => [s.id, s]));
      out.weapons = { big: by.big.dug > 2 * by.shell.dug, cluster: by.cluster.blasts >= 4 && by.cluster.tracks >= 5, dirt: by.dirt.raised > 0.5 && by.dirt.dug === 0,
                      roller: by.roller.end > by.shell.end + 0.1 && by.roller.blasts === 1, digger: by.digger.digs >= 3 && by.digger.dug > by.shell.dug };
      // the shot shown before it is fired: the whole flight at level 1, landing where the shot lands; a quarter of it at level 5
      out.preview = [1, 5].map(lv => { const T = D.terrainOf(4242, lv, 2), g = { T, S: { H: T.H0.slice(), xs: T.xs.slice(), hp: [100, 100], wind: 0.05 }, a: [50, 130], p: [0.7, 0.7], turn: 0, turns: [] };
        const P = D.previewOf(g), e = D.simLand(g.S.H, g.S.xs, 0, 50, 0.7, 0.05, [true, true]), n = P.length / 2;
        return { n, land: Math.hypot(P[P.length - 2] - e.x, P[P.length - 1] - e.y), whole: g._pv.whole }; });
      return out; });
    // real input on the framed board: a tap aims there and fires; the computer answers; a drag from your tank fires on letting go
    await page.evaluate(() => window.getFieldApp()._debug.fly(2, 1));
    // (on a fresh page a frame can take a second or more, so the camera can sit still before its flight has begun and the
    //  settle passes early: wait until the board's middle is near the middle of the screen, then settle)
    for (let k = 0; k < 160; k++){ if (await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, p = new W.THREE.Vector3(T.boardX, 0, T.boardZ).project(W.camera);
      return Math.abs(p.x) < 0.3 && Math.abs(p.y) < 0.4; })) break; await drawn(page, 250); }
    await page.evaluate(() => window.__settle());
    const fc = await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, f = W.cellAt(T.boardX, T.boardZ); return f ? [f.c, f.r] : null; });
    // (a point of the board in its own x and y, projected here: across the width u is x / ASP)
    const at = (x, y) => page.evaluate(([x, y]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {}, u = x / window.getFieldApp()._debug.ASP;
      const pv = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - y) * bW * (L.cellH || 1)).project(W.camera);
      return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight }; }, [x, y]);
    const gs = () => page.evaluate(k => { const g = window.getFieldApp()._debug.GAMES.get(k); return g && { state: g.state, turn: g.turn, turns: g.turns.length, a: g.a[0], p: g.p[0], hp: g.S.hp.slice(), x: g.S.xs[0], fuel: g.S.fuel[0], wid: g.wid[0], big: g.S.ammo[0][1], t: g.t }; }, fc[0] + '_' + fc[1]);
    /* WAITS ARE COUNTED ON THE GAME'S OWN CLOCK (12 Nov 2026: "1,2,3,4,5,6", the first "Games: fix the flaky checks and move to
       the newer browser"). A game here moves only when a frame is drawn, a quarter of a second of its time a frame at most
       (`stepGame`), so a turn of a second and a half is six frames or more and the computer's answer a dozen. The waits were
       seconds on the wall (20 for the answer), and with Playwright 1.63.0's Chromium the first frames that show a shot take
       seconds each in the software renderer (measured in a sandbox: 11 s, 6 s and 4 s for the first three, the page's own
       thread idle the while, then under a second; a second shot's frames all under two): 20 s on, the game's clock stood at
       half a second and the turn had not ended, on CI every time. So a wait is given seconds of the game's clock (`g.t`), and
       stops early only when five minutes on the wall have gone with the clock short of that. */
    const until = (ok, secs) => onClock(page, gs, ok, secs);
    const waitAim = () => until(s => s.state === 'over' || (s.state === 'aim' && s.turn === 0), 30);
    const live = {};
    if (fc){
      const tank = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; D.GAMES.delete(c + '_' + r); D.LIVE = { c, r }; const g = D.gameAt(c, r); return [g.S.xs[0], D.surfAt(g.S.H, g.S.xs[0])]; }, fc);
      // a tap aims (and fires nothing); a tap on your own tank fires
      const tx = tank[0] + 0.45, ty = 0.3, pt = await at(tx, ty); await page.mouse.click(pt.x, pt.y);
      // (the software renderer can take a second a frame, so the tap lands when it lands: wait for it before reading)
      for (let w = 0; w < 40 && (await gs()).a === 45; w++){ await frame(page, 250); if (w === 20) await page.mouse.click(pt.x, pt.y); }
      live.aimed = await gs(); live.want = Math.atan2(tank[1] - 0.022 - ty, tx - tank[0]) * 180 / Math.PI;
      live.arc = await page.evaluate(k => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k), V = D.viewOf(...k.split('_').map(Number)); return V.preview ? V.preview.length / 2 : 0; }, fc[0] + '_' + fc[1]);
      const pk = await at(tank[0], tank[1] - 0.022); await page.mouse.click(pk.x, pk.y);
      for (let w = 0; w < 40 && !((await gs()).turns >= 1); w++) await frame(page, 250);
      live.tap = await gs();
      live.answered = await waitAim();
      // a real key drives (D, held), on fuel
      // (the tank moves when a frame steps the game with the key held: two seconds of the game's clock for it)
      const x0 = (await gs()).x; await page.keyboard.down('d');
      await until(s => s.x > x0 + 0.01, 2);
      await page.keyboard.up('d'); await drawn(page, 100);
      live.drove = await gs(); live.x0 = x0;
      // a real drag anywhere on the board aims and fires nothing; then the real Enter key fires
      const a0 = (await gs()).a, p0 = await at(live.drove.x + 0.5, 0.45), p1 = await at(live.drove.x + 0.4, 0.3), p2 = await at(live.drove.x + 0.3, 0.2);
      await page.mouse.move(p0.x, p0.y); await page.mouse.down(); await page.mouse.move(p1.x, p1.y, { steps: 6 }); await page.mouse.move(p2.x, p2.y, { steps: 6 });
      await page.mouse.up();
      for (let w = 0; w < 40 && Math.abs((await gs()).a - a0) < 0.5; w++) await frame(page, 250);
      await drawn(page, 600);
      live.dragged = await gs(); live.a0 = a0;
      await page.keyboard.press('Enter');
      for (let w = 0; w < 40 && !((await gs()).turns >= 3); w++) await frame(page, 250);
      live.entered = await gs();
      // the row's Big shell, then a shot: one fewer left
      live.chose = await page.evaluate(async ([c, r]) => { const A = window.getFieldApp(), D = A._debug, g = D.GAMES.get(c + '_' + r);
        // (your tank kept whole while it waits, as the win's wait below keeps it: the computer's answer to the Enter shot put you
        //  out from 81 on CI, Oct 28, and with the game over there was no win left to play)
        // (and waited for on the game's clock, as above: the Enter shot's turn and the computer's answer)
        for (let w = 0, t0 = g.t; w < 1200 && g.t - t0 < 30 && !(g.state === 'aim' && g.turn === 0) && g.state !== 'over'; w++){ g.S.hp[0] = 100; await new Promise(ok => setTimeout(ok, 250)); }
        if (g.state === 'over') return { over: true };
        // (the row's ◀ a degree up, − two in a hundred of the power down, then Big shell and the row's Fire)
        const ready = g.state + g.turn, tiles = A.statTiles(c, r), a = g.a[0], p = g.p[0];
        A.onStatTap(c, r, 1); A.onStatTap(c, r, 3); const nudged = [+(g.a[0] - Math.round(a)).toFixed(3), +(g.p[0] - p).toFixed(3)];
        A.onStatTap(c, r, D.AIM_TILES + 1); const wid = g.wid[0]; A.onStatTap(c, r, 0);
        return { ready, tiles: tiles && tiles.length, fire: tiles && tiles[0].value, wid, big: g.S.ammo[0][1], nudged, fired: g.state === 'play' }; }, fc);
      // a win: the others all but out, your steady shots, through with stars and a best kept
      live.win = await page.evaluate(async ([c, r]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(c + '_' + r);
        g.S.hp.forEach((h, k) => { if (k) g.S.hp[k] = Math.min(h, 1) || 0; });
        for (let n = 0; n < 6 && g.state !== 'over'; n++){
          // (your tank kept whole while it waits: the computer's answer to the big shell before this could be a big shell too, and
          //  put you out before a steady shot was fired, on CI, Oct 21)
          // (both waits on the game's clock, as above)
          for (let w = 0, t0 = g.t; w < 1200 && g.t - t0 < 30 && !(g.state === 'aim' && g.turn === 0) && g.state !== 'over'; w++){ g.S.hp[0] = 100; await new Promise(ok => setTimeout(ok, 250)); }
          if (g.state === 'over') break;
          g.S.hp[0] = 100; const b = D.aimFor(g.S.H, g.S.xs, 0, g.S.wind, 1); g.a[0] = b.a; g.p[0] = b.p; g.wid[0] = 0; D.fire(g);
          for (let w = 0, t0 = g.t; w < 3000 && g.t - t0 < 30 && g.state === 'play'; w++) await new Promise(ok => setTimeout(ok, 100));
        }
        return { state: g.state, won: g.won, stars: g.stars, best: D.BEST.get(g.T.idx + '@' + g.T.lv) === g.S.hp[0] }; }, fc);
    }
    // three tanks, two players: Player 1 left, the computer's between, Player 2 right; after Player 1 and the computer, it is
    // Player 2's turn and the controls are theirs
    const two = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug; D.setMode(3, 2);
      const c = 9990, r = 9; D.LIVE = { c, r }; const g = D.gameAt(c, r), out = { seats: g.seats.join(), names: g.names.join(), n: g.S.xs.length };
      const step = () => { g.lastT = performance.now() - 100; D.stepGame(g); };
      const b = D.aimFor(g.S.H, g.S.xs, 0, g.S.wind, 1); g.a[0] = b.a; g.p[0] = b.p * 0.6; D.fire(g);
      for (let n = 0; n < 400 && !(g.state === 'aim' && g.turn === 2) && g.state !== 'over'; n++) step();
      out.turn = g.turn; out.mine = D.myTurn(g); out.whoFired = g.turns.map(t => t.who).join();
      if (out.mine){ D.aimAt(g, g.S.xs[2] - 0.3, 0.3); D.fire(g); out.p2 = g.turns[g.turns.length - 1].who; }
      D.GAMES.delete(c + '_' + r); D.setMode(2, 1); return out; });
    // a board no one plays: its own duel, moving on the page's clock
    const shown = await page.evaluate(async fc => { const A = window.getFieldApp(), D = A._debug, c2 = fc[0] + 3, r2 = fc[1] + 1; D.GAMES.delete(c2 + '_' + r2);
      const T = D.terrainAt(c2, r2), Dl = D.duelOf(T); Dl.start = performance.now() / 1000 - 3; D.DUELS.set((T.idx * 8 + T.lv) * 8 + T.n, Dl);
      const look = () => JSON.stringify(A.cellItems(c2, r2).filter(i => i.kind !== 'tkBox' || i.yaw).map(i => [i.kind, i.u.toFixed(4), i.v.toFixed(4), i.yaw || 0]));
      const seen = new Set(); for (let w = 0; w < 8; w++){ seen.add(look()); await new Promise(ok => setTimeout(ok, 500)); }
      let shells = 0, blasts = 0; for (let t = 0; t < Dl.len; t += 0.1){ const V = D.shownOf(Dl, t); if (V.shells.length) shells++; if (V.fx.some(e => e.k === 'blast' && V.t - e.t0 >= 0 && V.t - e.t0 < 0.5)) blasts++; }
      return { looks: seen.size, shells, blasts }; }, fc || [0, 0]);
    /* THE LOOK (Oct 20: "how can we make this with perfect graphics", then "yes"): the sky and the ground are a picture a board,
       the right way round (the earth at the near edge, the sky at the far), painted again when a burst digs and sharper for a
       board large on the screen; a burst sets off its fireball, clods and smoke; the clouds go with the wind; the tanks lie
       along the slope under them, never asking for a yaw of 0, the right-hand one mirrored to face left; the sounds. */
    const looks = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, out = {};
      let T = null; for (let i = 0; i < 40 && !T; i++){ const t = D.terrainOf(600 + i, 3, 2); if (D.PALETTES[t.pal].name === 'day') T = t; }
      const cv = D.paint(T, T.H0, [], 256), cx = cv.getContext('2d'), P = D.PALETTES[T.pal], w = cv.width, h = cv.height;
      const px = (u, v) => Array.from(cx.getImageData(Math.round((w - 1) * (1 - u)), Math.round((h - 1) * (1 - v)), 1, 1).data).slice(0, 3);
      const near = (q, hex) => Math.hypot(q[0] - parseInt(hex.slice(1, 3), 16), q[1] - parseInt(hex.slice(3, 5), 16), q[2] - parseInt(hex.slice(5, 7), 16));
      out.earth = Math.round(near(px(0.5, 0.985), P.deep)); out.sky = Math.min(...[0.03, 0.5, 0.97].map(u => Math.round(near(px(u, 0.005), P.sky[0])))); out.wide = w / h;
      const c = 9999, r = 7; D.GAMES.delete(c + '_' + r); D.LIVE = { c, r }; const g = D.gameAt(c, r);
      const k0 = A.cellPhoto(c, r, 400), kSmall = A.cellPhoto(c, r, 100);
      out.sizes = [A.photoCanvas(k0).height, A.photoCanvas(kSmall).height];
      // (Oct 20: "add sound effects to tanks.") each sound counted as it is asked for, through the real calls
      const heard = {}, kept = {}; for (const k of Object.keys(D.SFX)){ kept[k] = D.SFX[k]; D.SFX[k] = (...a) => { heard[k] = (heard[k] || 0) + 1; return kept[k](...a); }; }
      const b = D.aimFor(g.S.H, g.S.xs, 0, g.S.wind, 1); g.a[0] = b.a; g.p[0] = b.p; D.fire(g);
      const kinds = new Set();
      for (let n = 0; n < 300 && !(g.state === 'aim' && g.turn === 0) && g.state !== 'over'; n++){ g.lastT = performance.now() - 50; D.stepGame(g); for (const it of D.itemsOf(D.viewOf(c, r))) kinds.add(it.kind); }
      out.kinds = ['tkFire', 'tkClod', 'tkPuff', 'tkRing'].filter(k => kinds.has(k));
      out.redrawn = A.cellPhoto(c, r, 400) !== k0;
      out.heard = heard; Object.assign(D.SFX, kept);
      const V = D.viewOf(c, r), cl = v => D.itemsOf(Object.assign({}, v)).filter(i => i.kind === 'tkCloud').map(i => i.u);
      const a0 = cl(Object.assign({}, V, { cloud: 0, fx: [] })), a1 = cl(Object.assign({}, V, { cloud: 0.05, fx: [] }));
      out.clouds = a0.length > 0 && a0.some((u, i) => Math.abs(u - a1[i]) > 0.005);
      const its = D.itemsOf(V), tk = its.filter(i => /^tkHull/.test(i.kind)); out.tilt = tk.map(i => +(i.yaw || 0).toFixed(3)); out.slope = g.S.xs.map(x => +D.slopeAt(g.S.H, x).toFixed(3));
      // (Oct 20: "sometimes the tanks are up side down": the field leaves an item with a yaw of exactly 0 unturned, half a turn
      //  from every turned one, so no part of a tank may ask for 0; and the right-hand tank is its own mirrored kinds)
      out.upright = its.filter(i => /^tk(Tracks|Hull|Gun)/.test(i.kind)).every(i => typeof i.yaw === 'number' && i.yaw !== 0);
      out.facing = tk.map(i => i.kind).join();
      D.GAMES.delete(c + '_' + r);
      return out; });
    const r = rules, wpn = Object.values(r.weapons).every(x => x), ok = r.levels[0] < r.levels[2] && r.same && r.differ && r.hills[0] === 0 && r.hills[1] > 10 && r.hits >= 18
      && r.dug > 0.03 && r.dmg[1] >= 50 && r.dmg[0] === 0 && r.farDmg.join() === '0,0' && r.ended && wpn
      && r.preview[0].whole && r.preview[0].land < 0.03 && !r.preview[1].whole && r.preview[1].n < r.preview[0].n * 0.45
      && live.aimed && live.aimed.state === 'aim' && live.aimed.turns === 0 && Math.abs(live.aimed.a - live.want) < 2 && live.arc > 5
      && live.tap && live.tap.state === 'play' && live.tap.turns === 1
      && live.answered && live.answered.turns >= 2 && live.answered.state === 'aim'
      && live.drove && live.drove.x > live.x0 + 0.01 && live.drove.fuel < 100
      && live.dragged && live.dragged.turns === 2 && live.dragged.state === 'aim' && Math.abs(live.dragged.a - live.a0) > 2
      && live.entered && live.entered.turns === 3
      && live.chose && (live.chose.over || (live.chose.tiles === 13 && live.chose.fire === 'Fire' && live.chose.wid === 1 && live.chose.big === 1 && live.chose.fired && live.chose.nudged[0] === 1 && live.chose.nudged[1] < -0.009 && live.chose.nudged[1] > -0.031))
      && live.win && live.win.state === 'over' && live.win.won && live.win.stars >= 1 && live.win.best
      && two.seats === 'you,cpu,p2' && /Player 1/.test(two.names) && /Player 2/.test(two.names) && two.mine && two.turn === 2 && two.whoFired === '0,1' && two.p2 === 2
      && shown.looks >= 3 && shown.shells > 10 && shown.blasts > 2
      && looks.earth < 40 && looks.sky < 40 && looks.wide === 1.5 && looks.sizes.join() === '512,256' && looks.kinds.length === 4 && looks.redrawn && looks.clouds
      && looks.tilt.join() === looks.slope.join() && looks.upright && looks.facing === 'tkHull,tkHullL'
      && ['cannon', 'whistle', 'blast', 'whirr'].every(k => looks.heard[k] >= 1);
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ rules, live, two, shown, looks })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} tanks (levels ${r.levels.join('/')} by ring; the steady computer's first shot hit on ${r.hits} of 20 boards; a burst dug ${r.dug.toFixed(3)} and took ${r.dmg[1]}; duels of 2, 3 and 4 tanks ended (${r.duels.join(', ')}); every weapon its own (${Object.entries(r.weapons).map(([k, v]) => k + (v ? '' : ' NOT')).join(', ')}); a real tap aimed with the shot's way dotted, a tap on the tank fired, the computer answered, a real key drove ${live.drove ? (live.drove.x - live.x0).toFixed(3) : '?'}, a real drag aimed and Enter fired, the row nudged the aim and fired a big shell, a steady shot won ${live.win && live.win.stars} stars; two players passed turns past a computer's tank; a board no one plays showed ${shown.looks} looks in 4 s; the picture the right way round, painted again on a burst, ${looks.sizes.join('/')} px; ${looks.kinds.join(', ')})`);
  }
  // TRICK SHOTS (Oct 22: "could you add the trick shot demo from wander. repos to the games application?"): wander's engine
  // gives the textbook results (the thresholds wander's own smoke test holds it to), every challenge's reference shot solves it
  // on its board, a missed try puts the balls back and says why, a real drag aims, a real click on the white shoots and the
  // shot plays to its end, a real Space shoots a free board and a pot counts, the row's Spin and power tiles change the cue, a
  // board no one plays goes through its shot, and the drawing is balls, cushions, the cue and the shot seen ahead.
  // (Oct 22, "1,2,5": every board past the corner's fifteen its own trick shot by level, made in slices and solved by its own
  // reference shot, the same each time, par rising and the window of aim narrowing farther out; stars; a tap on a solved board
  // going on to the next; the real spin inset and pull strip; the balls rolling, numbered, with trails.)
  {
    // (Nov 22: the pool games open behind the white, low and close; these checks' real clicks are aimed over the whole table, so that is turned off here
    //  and checked by itself at the end of the nine-ball check)
    await page.evaluate(() => { const A = window.FIELD_APPS.find(a => a.id === 'trickshots'); A._debug.behind(false); window.setFieldApp(A); A._debug.GAMES.clear(); });
    await drawn(page, 1500);
    current = 'trickshots';
    const before = failures.length;
    const rules = await page.evaluate(() => { const D = window.getFieldApp()._debug, sc = D.spinChecks(), out = {};
      out.spin = { roll: sc.rollSlip < 1e-9, follow: Math.abs(sc.follow - sc.followPred) < 0.005, stun: Math.abs(sc.stun) < 0.05, draw: sc.draw < 0.5, english: sc.englishVx * sc.rightX > 0.3,
        miscue: !sc.miscue.grip && sc.miscue.turn < 0 && sc.miscue.turn > -44.5, cutThrow: sc.cutThrow > 0.5 && sc.cutThrow < 4.5, sideThrow: sc.sideThrow < -0.3 && sc.sideThrow > -4.5,
        passed: sc.passed < 0, masse: Math.abs(sc.masseBend) > 10, jump: sc.jumpCleared && sc.jumpPeak > 2 * 0.45, followGrip: sc.followGrip < sc.followPred - 0.01 && sc.followGrip > 0.15,
        backspinPassed: sc.backspinPassed > 0, offTable: sc.offTable };
      out.sols = D.CHALLENGES.map((c, i) => { const S = D.setupOf(i), o = c.sol, st = D.strikeOf(o.a * D.D, ...(o.tip || [0, 0]), o.p, undefined, (o.el || 0) * D.D);
        return S.ch === c && !c.goal(D.simulate(S.B, st.dir, st.speed, st.w, st.vy), c); });
      // (Dec 30: a contact's share, along and across the line of centres, one whole; the nexus shot's first about even)
      { const o = D.CHALLENGES[15].sol, st = D.strikeOf(o.a * D.D, ...o.tip, o.p, undefined, 0), s = D.simulate(D.setupOf(15).B, st.dir, st.speed, st.w, st.vy), h = s.contacts[0].share;
        out.nexus = D.CHALLENGES[15].id === 'nexus' && Math.abs(h[0] + h[1] - 1) < 1e-12 && Math.abs(h[0] - h[1]) < 0.1; }
      out.cells = D.CHALLENGES.map((_, i) => D.boardIdx(...D.cellOfIdx(i)) === i).every(Boolean);
      // generated trick shots: three boards at level 1 and at level 5, each solved by its own reference shot, made the same twice
      const gen = lv => [20, 21, 22, 23].map(idx => { const P = D.runGen(D.makePuzzle(idx, lv)), o = P.sol;
        return { ok: !D.trial(P.B(), P, { a: o.a, p: o.p, tip: o.tip || [0, 0], el: o.el || 0 }).why, par: P.par, w: P.window, kind: P.kind, see: P.see, pocket: P.pocket }; });
      const g1 = gen(1), g5 = gen(5), again = D.runGen(D.makePuzzle(21, 5)), avg = (a, k) => a.reduce((x, y) => x + y[k], 0) / a.length;
      out.gen = { solved: [...g1, ...g5].every(x => x.ok), par1: avg(g1, 'par'), par5: avg(g5, 'par'), w1: +avg(g1, 'w').toFixed(2), w5: +avg(g5, 'w').toFixed(2),
        see: [g1[0].see, g5[0].see], same: JSON.stringify(again.sol) === JSON.stringify(D.runGen(D.makePuzzle(21, 5)).sol),
        kinds: [...new Set([...g1, ...g5].map(x => x.kind))].join(','), levels: [[0, 0], [10, 0], [40, 40]].map(([c, r]) => D.levelOf(c, r)),
        stars: [D.starsOf(1, 1), D.starsOf(3, 1), D.starsOf(5, 1)].join() };
      // (Oct 23, "3": from level 3 the pocket is called; its own shot sinks it there, and the same shot with another pocket
      //  called is a miss that says so; level 1 calls none)
      { const P = D.runGen(D.makePuzzle(24, 3)), o = P.sol, at = { a: o.a, p: o.p, tip: o.tip || [0, 0], el: o.el || 0 };
        const Q = D.puzzleOf({ ...D.plainOf(P), pocket: (P.pocket + 1) % 6 });
        out.call = { pocket: P.pocket, l1: g1.every(x => x.pocket == null), ok: !D.trial(P.B(), P, at).why, wrong: D.trial(Q.B(), Q, at).why, see4: D.runGen(D.makePuzzle(25, 4)).see,
          ringed: D.itemsOf({ B: P.B(), pos: P.B().map(b => [b.x, b.z, 0]), ch: P }).filter(i => i.kind === 'tsRing' && i.color === 0xd0574a).length }; }
      // a missed try on the ½-ball board (the cue straight at the 1): the balls go back, the board says why
      const [c0, r0] = D.cellOfIdx(0); D.GAMES.delete(c0 + '_' + r0); const g = D.gameAt(c0, r0), at0 = g.balls.map(b => [b.x, b.z]);
      D.shoot(g); D.finish(g);
      out.miss = { tries: g.tries, why: g.lastWhy, back: g.balls.every((b, i) => b.x === at0[i][0] && b.z === at0[i][1]) };
      D.GAMES.delete(c0 + '_' + r0);
      return out; });
    // the ½-ball challenge framed for real: a real drag aims, and a real click on the white plays the reference shot through
    await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = D.cellOfIdx(0); D.GAMES.delete(c + '_' + r); D.fly(c, r); });
    await drawn(page, 2500); await page.evaluate(() => window.__settle && window.__settle());   // (and the camera at rest after the flight, 12 Nov 2026)
    const fc = await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, f = W.cellAt(T.boardX, T.boardZ); return f ? [f.c, f.r] : null; });
    const at = (x, z) => page.evaluate(([x, z]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB, D = window.getFieldApp()._debug;
      const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera);
      return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight }; }, [x, z]);
    const gs = () => page.evaluate(k => { const g = window.getFieldApp()._debug.GAMES.get(k); if (!g) return null;
      return { ang: g.ang * 180 / Math.PI, tries: g.tries, solvedIn: g.solvedIn, anim: !!g.anim, potted: g.potted, shots: g.shots, power: g.power, tip: g.tip, why: g.lastWhy,
               balls: g.balls.map(b => ({ n: b.n, x: b.x, z: b.z, sunk: b.sunk })) }; }, fc[0] + '_' + fc[1]);
    const live = {};
    if (fc){
      live.cell = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; D.LIVE = { c, r }; D.gameAt(c, r); return D.boardIdx(c, r); }, fc);
      const g0 = await gs(), w = g0.balls[0];
      // a drag from beside the white to a point straight up the board from it: the cue is under the hand there and the shot goes straight down (+90°)
      // (Nov 21: "to move the pool stick, the player should move the stick, not the other side of the ball.")
      // (Nov 21: the drag ends past the table's far edge, on the board beyond, and the cue still follows; let go, the view turns to look along the shot;
      //  and a board no one plays shows no cue)
      const p0 = await at(w.x + 3, w.z - 2), p1 = await at(w.x, w.z - 11);
      live.off = await page.evaluate(([x, y]) => !window.FIELD_WORLD.uvAt(x, y), [p1.x, p1.y]);
      // (the hold that shows the velocity bar or the spin inset is put off for this drag: a frame here can outlast it before the drag's first move arrives)
      await page.evaluate(() => window.getFieldApp()._debug.holdMs(1e7));
      // (since Nov 27, "Roatating the cue stick is to fast.", the cue turns by TURN_GAIN, a third, of the turn the finger makes about the white, from the
      //  aim it had: from (3, −2) to (0, −11) about the white is −56.3°, so the cue goes −18.8° from where it was; Nov 29)
      const dragFrom = (await gs()).ang, gain = await page.evaluate(() => window.getFieldApp()._debug.turnGain), fTurn = (Math.atan2(-11, 0) - Math.atan2(-2, 3)) * 180 / Math.PI;
      live.dragWant = dragFrom + gain * fTurn;
      await page.mouse.move(p0.x, p0.y); await page.mouse.down(); await page.mouse.move(p1.x, p1.y, { steps: 8 });
      for (let k = 0; k < 20 && Math.abs((await gs()).ang - live.dragWant) > 3; k++) await frame(page, 250);
      await page.mouse.up();
      await page.evaluate(() => window.getFieldApp()._debug.holdMs(450));
      live.dragged = (await gs()).ang;
      await drawn(page, 500);   // (past the tap the field still calls after a drag)
      live.yawT = await page.evaluate(() => window.FIELD_WORLD.target.yaw);
      await page.evaluate(([c, r]) => window.__settle(c, r), fc);
      live.yaw = await page.evaluate(() => window.FIELD_WORLD.st.yaw);
      await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(c + '_' + r), o = g.ch.sol; g.ang = o.a * D.D; D.setPower(g, o.p); D.setTip(g, 0, 0); }, fc);
      // (Nov 22: "If tap the cue ball, show the touch spin icon over the cue  ball.": a real click on the white shows the spin inset over it and shoots
      //  nothing; the real Space plays the shot)
      // (Nov 22, later: "Move tap the cue ball to  long press to show target readout.  Increase hit zone for long [p]ress.": a tap on the white shows
      //  nothing; a press held 40 px from it, inside the wide mark, shows the inset, and its lift shoots and aims nothing)
      // (the table as it was before the tap, put back once its shot has run: a shot that solves the challenge is not undone by undo)
      const KEEP = ['balls', 'shots', 'tries', 'solvedIn', 'history', 'ang', 'power', 'tip', 'potted', 'why'];
      const shotSnap = () => page.evaluate(([[c, r], K]) => { const g = window.getFieldApp()._debug.GAMES.get(c + '_' + r); window.__tsSnap = JSON.stringify(Object.fromEntries(K.map(k => [k, g[k]]))); }, [fc, KEEP]);
      const shotUndone = async () => { for (let k = 0; k < 60 && (await gs()).anim; k++) await frame(page, 250);
        await page.evaluate(([c, r]) => { const g = window.getFieldApp()._debug.GAMES.get(c + '_' + r), S = JSON.parse(window.__tsSnap); Object.assign(g, S); g.anim = null; g.dirty = true; }, fc); await drawn(page, 300); };
      // (since Nov 28, "Tapping board pulls default value.", that tap shoots at the pull kept: it is let run and undone, so the table is as it was)
      const pw = await at(w.x, w.z), s00 = (await gs()).shots;
      await shotSnap(); await page.mouse.click(pw.x, pw.y); await drawn(page, 600);
      live.tapNo = await page.evaluate(() => { const e = document.getElementById('tsCtl'); return !e || e.style.display === 'none'; });
      { const q0 = await gs(); live.tapShot = q0.shots > s00 || !!q0.anim; }
      await shotUndone();
      const ang0 = (await gs()).ang;
      // (Nov 28: "Restore the standard long press behavior in the pool games.  Add a round dial button above the pull bar to show the spin dial.":
      //  a press held on the table is the field's long press and brings no dial; the ◎ button above the bar shows the dial over the white; a click on
      //  the dial above and right of its middle strikes the white high and right; the tip is put back for the shot that follows)
      const spinBtn = () => page.evaluate(() => { const e = document.getElementById('tsSpinBtn'), r = e && e.getBoundingClientRect(); return r && r.width && e.style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
      const dialUp = () => page.evaluate(() => { const e = document.getElementById('tsCtl'); return !!e && e.style.display !== 'none'; });
      { const s1 = (await gs()).shots; await page.mouse.move(pw.x + 40, pw.y); await page.mouse.down(); await page.waitForTimeout(1500); live.holdNoDial = !(await dialUp()); await page.mouse.up(); await drawn(page, 400);
        live.holdNoDial = live.holdNoDial && (await gs()).shots === s1; }
      live.holdAng = Math.abs((await gs()).ang - ang0) < 1e-6;
      { const b = await spinBtn(); if (b){ await page.mouse.click(b.x, b.y); } await drawn(page, 200); }
      live.spinAt = await page.evaluate(([x, y]) => { const e = document.getElementById('tsTip'), r = e && e.getBoundingClientRect(), shown = !!r && r.width > 0 && document.getElementById('tsCtl').style.display !== 'none';
        return { shown, near: shown && Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) < 30, shots: null }; }, [pw.x, pw.y]);
      live.spinAt.shots = (await gs()).shots; live.spinAt.anim = (await gs()).anim;
      { const tb = await page.evaluate(() => { const e = document.getElementById('tsTip'), r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null; });
        if (tb){ await page.mouse.click(tb.x + 0.3 * 0.36 * tb.w, tb.y - 0.4 * 0.36 * tb.w); await drawn(page, 200); }
        live.holdTip = (await gs()).tip;
        const b = await spinBtn(); if (b && await dialUp()){ await page.mouse.click(b.x, b.y); await drawn(page, 200); }
        await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; D.setTip(D.GAMES.get(c + '_' + r), 0, 0); }, fc); }
      await page.keyboard.press('Space');
      const rot0 = await page.evaluate(k => window.getFieldApp()._debug.GAMES.get(k).rot[0].join(), fc[0] + '_' + fc[1]);
      live.playing = (await gs()).anim;
      for (let k = 0; k < 40 && (await gs()).anim; k++) await frame(page, 250);
      live.after = await gs();
      // the white rolled (its turn is not where it began; after a try it goes back with the balls), and the frame wears the stars
      live.rolled = await page.evaluate(([k, r0]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k), V = D.liveView(g), it = D.itemsOf(V);
        // (Oct 23: "the cue stick should always be on top and should extend on to the the adjacent boards if needed": the played
        //  board's cue full length, drawn on top, its butt behind the white, away from the shot)
        const cue = it.find(i => i.kind === 'tsCue'), q = cue && cue.rot, A = window.getFieldApp(), W = window.FIELD_WORLD;
        const back = q ? (() => { const [x, y, z, w] = q, a = -1, ix = w * a, iy = z * a, iz = -y * a, iw = -x * a; return [ix * w + iw * -x + iy * -z - iz * -y, iz * w + iw * -z + ix * -y - iy * -x]; })() : null;
        return { stars: it.filter(i => i.kind === 'tsStar' && i.color === 0xd4a052).length, balls: it.filter(i => /^tsB\d+$/.test(i.kind) && i.rot).length, best: D.BEST.half,
                 cue: cue ? { len: cue.sx, onTop: A.itemGeometries.tsCue(W.THREE).userData.onTop, behind: back[0] * Math.cos(g.ang) + back[1] * Math.sin(g.ang) < -0.9 } : null }; }, [fc[0] + '_' + fc[1], rot0]);
      // the row: Spin steps the tip to follow, power + steps it up by one
      live.row = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(c + '_' + r), p = g.power; D.onTile(g, 5); D.onTile(g, 4);
        return { tip: g.tip.y, power: g.power - p, tiles: D.tilesOf(g).length }; }, fc);
      // the size of the ball (Dec 30): the same shot at each of the five goes the same way, by a clock of √(radius/gravity), and all but the pool ball letter their metres on the cloth
      live.size = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(c + '_' + r), keep = { ...g }, out = { names: [], rates: [], ends: [], words: 0, want: [] }, real = Math.sqrt(0.028575 / 9.81);
        for (let i = 0; i < 5; i++){ const n = D.tilesOf(g)[12].label; out.names.push(n); out.want.push(Math.sqrt({ marble: 0.008, football: 0.11, boulder: 0.5 }[n] / 9.81 || 0.028575 / (/Moon/.test(n) ? 1.62 : 9.81)) / real);
          if (D.liveView(g).size) out.words++; const B = g.balls.map(b => ({ ...b })), H = g.history.length; D.shoot(g); out.rates.push(g.anim.rate); out.ends.push(JSON.stringify(g.anim.s.final)); g.history.length = H; Object.assign(g, keep, { balls: B, anim: null }); D.onTile(g, 12); }
        out.same = new Set(out.ends).size === 1; delete out.ends; out.back = D.tilesOf(g)[12].label; return out; }, fc);
      // where the white is to stop (Dec 30): L asks for a place, a real click on the cloth is the place and no shot, and a power and a height are set that leave the white there; the aim is not
      // touched, and the player's own power is back for the next shot
      { const k = fc[0] + '_' + fc[1], read = () => page.evaluate(k => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k), V = D.liveView(g), P = g.place; return { arm: !!(P && P.arm), P: P && { x: P.x, z: P.z, busy: !!P.busy, key: !!P.key }, ang: g.ang, lent: g.lent, power: g.power, y: g.tip.y, shots: g.shots, anim: !!g.anim, own: D.POWER.v, ok: V.place && V.place.ok, end: V.place && V.place.end, drawn: D.itemsOf(V).filter(i => i.kind === 'tsZone').length }; }, k);
        const want = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, k = c + '_' + r; D.GAMES.delete(k); D.LIVE = { c, r }; const g = D.gameAt(c, r); g.ang = g.ch.sol.a * D.D; g.dirty = true; const st = D.strikeOf(g.ang, 0, 0.25, 17, undefined, 0), w = D.simulate(g.balls, st.u, st.speed, st.w, st.vy).final[0]; return { x: w.x, z: w.z }; }, fc);
        await drawn(page, 300); const b0 = await read(); await page.keyboard.press('l'); await drawn(page, 200); const b1 = await read(), q = await at(want.x, want.z); await page.mouse.click(q.x, q.y);
        let b2 = await read(); for (let i = 0; i < 60 && !(b2.P && b2.P.key && !b2.P.busy); i++){ await frame(page, 250); b2 = await read(); }
        live.place = { armed: b1.arm && !b0.arm, noShot: b2.shots === b0.shots && !b2.anim, tapped: !!b2.P && b2.P.x != null && Math.hypot(b2.P.x - want.x, b2.P.z - want.z) < 0.3, ok: b2.ok, off: b2.end && +Math.hypot(b2.end.x - b2.P.x, b2.end.z - b2.P.z).toFixed(2), lent: b2.lent, ang: b2.ang === b0.ang, own: b2.own === b0.own, drawn: b2.drawn, power: b2.power, y: b2.y };
        if (process.env.PLACE_SHOT) await page.screenshot({ path: process.env.PLACE_SHOT });
        await page.keyboard.press('l'); await page.keyboard.press('l'); live.place.off2 = !(await read()).P;
        live.place.pass = live.place.armed && live.place.noShot && live.place.tapped && live.place.ok && live.place.lent && live.place.ang && live.place.own && live.place.off2;
        await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, k = c + '_' + r; D.GAMES.delete(k); const g = D.gameAt(c, r); g.ang = g.ch.sol.a * D.D; g.solvedIn = 1; g.dirty = true; }, fc); await drawn(page, 300); }
      // the real spin inset (shown by the ◎ button since Nov 28): a click above its middle strikes the white high; the velocity bar (Nov 22: "Long press and
      // pull show the velocity bar."; on the right since Nov 28): a real press on it pulled down fills it and sets the power, and letting go shoots
      // (the table is solved by now, and a click on a solved table sets it up again: that click first, then the one that shows the inset)
      { const g1 = await gs(), w1 = g1.balls[0], q = await at(w1.x, w1.z); await page.mouse.click(q.x, q.y); await drawn(page, 800); const g2 = await gs(), w2 = g2.balls[0], q2 = await at(w2.x, w2.z); const b = await spinBtn(); if (b) await page.mouse.click(b.x, b.y); await page.waitForFunction(() => { const e = document.getElementById('tsCtl'); return e && e.style.display !== 'none'; }, null, { timeout: 20000 }).catch(() => {}); }
      const tipBox = await page.evaluate(() => { const e = document.getElementById('tsTip'), r = e && e.getBoundingClientRect(); return r && r.width && document.getElementById('tsCtl').style.display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null; });
      if (tipBox){ await page.mouse.click(tipBox.x - 0.2 * 0.36 * tipBox.w, tipBox.y - 0.5 * 0.36 * tipBox.w); live.inset = (await gs()).tip; }
      // (Nov 22: "Tapping the screen clears the dials of they are open.   Tapping the screen should not move the cue stick.": a real click on the cloth,
      //  away from the white, puts the inset away and leaves the aim where it was. Since Nov 28, "Tapping board pulls default value.", a tap on the
      //  table shoots, at the pull kept: the dial shows only while a press is held, so a click has none to put away, and it shoots, Nov 29)
      { const g1 = await gs(), w1 = g1.balls[0], q = await at(w1.x > 0 ? w1.x - 5 : w1.x + 5, -2); await shotSnap(); await page.mouse.click(q.x, q.y);
        await page.waitForFunction(() => { const e = document.getElementById('tsCtl'); return !e || e.style.display === 'none'; }, null, { timeout: 15000 }).catch(() => {});
        live.tapClears = await page.evaluate(() => { const e = document.getElementById('tsCtl'); return !e || e.style.display === 'none'; }); live.tapDbg = await page.evaluate(([x, y]) => { const D = window.getFieldApp()._debug, t = document.elementFromPoint(x, y); return { spin: D.CTL.spin, ate: Math.round(D.ateIn), under: t && (t.id || t.tagName), anim: !!D.GAMES.get(D.LIVE.c + '_' + D.LIVE.r).anim }; }, [q.x, q.y]); { const g3 = await gs(); live.tapAim = g3.shots === g1.shots + 1 || (g3.shots === g1.shots && live.tapDbg.anim); } await shotUndone(); }
      { const g1 = await gs(), w1 = g1.balls[0], q = await at(w1.x > 0 ? w1.x - 4 : w1.x + 4, 0), s0 = g1.shots;
        // (the bar stands at the right whenever it is your shot since Nov 28, "Make it half the width.   Long press shows the spin dial, not tap.")
        const barUp = () => page.evaluate(() => { const e = document.getElementById('tsPull'); return !!e && e.style.display !== 'none'; });
        live.barBefore = await barUp();
        const bar = await page.evaluate(() => { const r = document.getElementById('tsPull').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 4, h: r.height }; });
        await page.mouse.move(bar.x, bar.y); await page.mouse.down(); await drawn(page, 200);
        live.barHeld = await barUp();
        await page.mouse.move(bar.x, bar.y + 0.5 * bar.h, { steps: 6 });
        for (let k = 0; k < 20 && (await gs()).power < 15; k++) await frame(page, 250);
        live.pulled = (await gs()).power; await page.mouse.up(); await drawn(page, 300); live.pull = { shots: (await gs()).shots - s0, anim: (await gs()).anim, bar: await barUp(), power: (await gs()).power };   // (Dec 12: "the power bar should not launch the ball", "change all boards": the pull sets the power and keeps it, no shot)
        for (let k = 0; k < 40 && (await gs()).anim; k++) await frame(page, 250); }
      // solved, a real click on the table (away from the white) sets it up again where it is (Oct 29: only you move to another board)
      { const g = await gs(), w = g.balls[0], p = await at(w.x > 0 ? w.x - 4 : w.x + 4, 0); await page.mouse.click(p.x, p.y); await drawn(page, 400);
        live.next = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.gameAt(L.c, L.r); return L ? [D.boardIdx(L.c, L.r), !!(g && g.solvedIn)] : null; }); }
      // free play on the next board along: a real Space shoots a straight pot (the 1 set before a corner pocket, the white behind it)
      const fr = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; let k = D.boardIdx(c, r) + 20; const [fc2, fr2] = D.cellOfIdx(k);
        D.GAMES.delete(fc2 + '_' + fr2); D.FREEPLAY.add(fc2 + '_' + fr2); D.fly(fc2, fr2); D.LIVE = { c: fc2, r: fr2 }; const g = D.gameAt(fc2, fr2);
        const a = Math.atan2(4, 6); g.balls = [{ ...g.balls[0], x: 4, z: 1, sunk: false }, { ...g.balls.find(b => !b.cue), x: 4 + 3.6 * Math.cos(a), z: 1 + 3.6 * Math.sin(a), sunk: false }]; g.total = 1; g.dirty = true;
        g.ang = a; D.setPower(g, 12); D.setTip(g, 0, -0.3); return [fc2, fr2, g.ch ? 1 : 0]; }, fc);
      await page.keyboard.press(' ');
      const fk = fr[0] + '_' + fr[1];
      const fgs = () => page.evaluate(k => { const g = window.getFieldApp()._debug.GAMES.get(k); return { anim: !!g.anim, potted: g.potted, shots: g.shots, back: g.history.length }; }, fk);
      live.space = await fgs();
      for (let k = 0; k < 40 && (await fgs()).anim; k++) await frame(page, 250);
      live.free = { ...(await fgs()), challenge: fr[2] };
      await page.evaluate(k => { const D = window.getFieldApp()._debug; D.GAMES.delete(k); D.FREEPLAY.delete(k); D.LIVE = null; }, fk);
      await page.evaluate(k => window.getFieldApp()._debug.GAMES.delete(k), fc[0] + '_' + fc[1]);
    }
    const shown = await page.evaluate(async () => { const D = window.getFieldApp()._debug, idx = 3, R = D.recSoon(idx, true), [c, r] = D.cellOfIdx(idx); D.GAMES.delete(c + '_' + r);
      const a = D.shownOf(R); let moved = 0, sawCue = !!a.cue, sawPlay = !a.cue;
      // (looked at for a whole loop and a little more, from wherever the board's own phase begins it: 4.8 s could fall wholly in the
      //  shot's flight and miss the cue, which failed on CI, Oct 29)
      for (let k = 0; k < Math.ceil((R.cycle + 1) / 0.3); k++){ await new Promise(ok => setTimeout(ok, 300)); const b = D.shownOf(R); sawCue = sawCue || !!b.cue; sawPlay = sawPlay || !b.cue;
        moved += a.pos.reduce((s, p, i) => s + (p && b.pos[i] ? Math.hypot(p[0] - b.pos[i][0], p[1] - b.pos[i][1]) : 0), 0); }
      const it = D.itemsOf({ B: R.S.B, pos: R.S.B.map(b => [b.x, b.z, 0]), ch: R.S.ch, sim: R.s, hz: R.s.hz, see: 3, paths: 'all', cue: { ang: 0.3, power: 14, elev: 0, tip: { x: 0, y: 0 }, chalk: true } });
      const kinds = k => it.filter(i => i.kind === k).length;
      return { cycle: +R.cycle.toFixed(1), moved: +moved.toFixed(2), sawCue, sawPlay, balls: it.filter(i => /^tsB\d+$/.test(i.kind)).length, cushions: kinds('tsBox'), cue: kinds('tsCueIdle'), dots: kinds('tsDot'), ghost: kinds('tsGhost'),
               yaws: it.filter(i => i.kind === 'tsCueIdle').every(i => i.rot), inside: it.every(i => i.u > -0.02 && i.u < 1.02 && i.v > -0.02 && i.v < 1.02), photo: !!D.paint(256) }; });
    const r = rules, ok = Object.values(r.spin).every(Boolean) && r.sols.every(Boolean) && r.nexus && r.cells && r.miss.tries === 1 && r.miss.why && r.miss.back
      && live.cell === 0 && Math.abs(live.dragged - live.dragWant) < 4 && live.off && Math.abs((((live.yaw + live.dragged + 90) % 360) + 540) % 360 - 180) < 12 && live.playing && live.after && !live.after.anim && live.after.tries === 1 && live.after.solvedIn === 1
      && live.row.tip > 0.3 && live.row.power === 1 && live.row.tiles === 14 && live.place.pass && live.size.same && live.size.names.length === 5 && live.size.back === 'pool ball' && live.size.rates.every((x, i) => Math.abs(x / live.size.want[i] - 1) < 0.01) && live.size.words === 4 && live.space.anim && live.free.challenge === 0 && live.free.potted === 1 && live.free.shots === 1 && live.free.back === 1
      && r.gen.solved && r.gen.par5 > r.gen.par1 && r.gen.w5 < r.gen.w1 && r.gen.see[0] > r.gen.see[1] && r.gen.same && r.gen.levels[0] <= r.gen.levels[2] && r.gen.stars === '3,2,1'
      && r.call && r.call.pocket >= 0 && r.call.l1 && r.call.ok && /another pocket/.test(r.call.wrong || '') && r.call.see4 === 0 && r.call.ringed === 2
      && live.rolled.balls >= 2 && live.rolled.stars === 3 && live.rolled.cue && live.rolled.cue.len >= 20 && live.rolled.cue.onTop && live.rolled.cue.behind && live.rolled.best === 1 && live.inset && live.inset.y > 0.3 && live.inset.x < -0.05
      && live.tapNo && live.tapShot && live.holdNoDial && live.holdAng && live.tapClears && live.tapAim && live.holdTip && live.holdTip.x > 0.15 && live.holdTip.y > 0.2 && live.spinAt && live.spinAt.shown && live.spinAt.near && !live.spinAt.anim && live.spinAt.shots === 0 && live.barBefore && live.barHeld && live.pull && live.pull.bar
      && live.pulled > 10 && live.pull && live.pull.shots === 0 && !live.pull.anim && live.pull.power === live.pulled && live.next && live.next[0] === 0 && !live.next[1]
      && shown.moved > 0.5 && shown.sawCue && shown.sawPlay && shown.balls >= 2 && shown.cushions === 6 && shown.cue === 0 && shown.dots > 10 && shown.ghost >= 1 && shown.yaws && shown.inside && shown.photo;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ rules, live, shown })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} trick shots (wander's textbook results; ${r.sols.filter(Boolean).length} of ${r.sols.length} reference shots solve their challenges; a missed try put the balls back: ${r.miss.why}; a real drag aimed the cue to ${live.dragged && live.dragged.toFixed(1)}°; a real click on the white played the ½-ball cut, solved in ${live.after && live.after.solvedIn}; a real Space potted on free play; a board no one plays went through its ${shown.cycle} s shot, drawn with ${shown.dots} dots ahead; generated trick shots solved by their own shots (${r.gen.kinds}), par ${r.gen.par1} at level 1 and ${r.gen.par5} at level 5, windows ${r.gen.w1}° and ${r.gen.w5}°; the real inset struck the white high, the real strip pulled to ${live.pulled} shot, and a click on the solved table set board ${live.next && live.next[0]} up again)`);
  }
  // YOUR OWN TRICK SHOT (Oct 23: "2", of what came next for trick shots: "make your own trick shot and share it"): the real ✎ quick
  // button opens the editor on the framed table, real clicks place the white and a ball and mark it to pot, Check finds a shot
  // (in the solver's worker) with its par, Done keeps it on the board (and in localStorage) and plays it, its own shot solves
  // it, a shared copy taken on another board is the same, and a ball ringed by balls not to be touched is refused.
  {
    const before = failures.length, out = {};
    const [c, r] = await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = D.cellOfIdx(60); D.GAMES.delete(c + '_' + r); D.MINE.delete(60); D.fly(c, r); return [c, r]; });
    await drawn(page, 3000); await page.evaluate(() => window.__settle && window.__settle());   // (and the camera at rest after the flight, 12 Nov 2026)
    const at = (x, z) => page.evaluate(([x, z]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB, D = window.getFieldApp()._debug;
      const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera);
      return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight }; }, [x, z]);
    const est = () => page.evaluate(() => { const E = window.getFieldApp()._debug.ed(); return { on: E.on, balls: E.balls.map(b => b.slice()), target: E.target, found: E.found && { par: E.found.par, w: E.found.window }, checking: E.checking }; });
    try {
      await page.evaluate(() => { if (!window.tvf.bottomRow.visible){ window.tvf.fn.toggleBoardBrowser(true); window.tvf.fn.syncBrowserVisibility(); } }); await drawn(page, 700);   // (✎ is in the row's band: the row opened by hand, Oct 28)
      await page.waitForSelector('#gameBar > .tchip[data-quick]:not([data-quick=""])[title^="Make"]', { state: 'visible', timeout: 15000 });
      await page.click('#gameBar > .tchip[data-quick]:not([data-quick=""])[title^="Make"]'); await drawn(page, 800);
      out.opened = (await est()).on;
      const tile = i => page.evaluate(i => window.getFieldApp()._debug.edTile(i), i);
      await tile(11);                                            // Clear: the white alone
      await tile(0); let p = await at(-8, 0); await page.mouse.click(p.x, p.y); await drawn(page, 600);
      await tile(1); p = await at(2, 1); await page.mouse.click(p.x, p.y); await drawn(page, 600);
      await tile(2); p = await at(2, 1); await page.mouse.click(p.x, p.y); await drawn(page, 600);
      out.placed = await est();
      await tile(12);                                            // Check
      for (let k = 0; k < 60 && !(await est()).found; k++) await frame(page, 500);
      out.found = (await est()).found;
      await tile(13); await drawn(page, 2500);           // Play: kept and played
      out.kept = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(c + '_' + r), m = D.MINE.get(60);
        let stored = false; try { stored = JSON.parse(localStorage.getItem('trickshots.mine')).some(([k]) => k === 60); } catch {}
        const res = { on: D.ed().on, mine: !!m, stored, game: !!(g && g.ch && g.ch.mine), text: g && g.ch && g.ch.text, par: g && g.ch && g.ch.par };
        if (g){ const o = g.ch.sol; g.ang = o.a * D.D; D.setPower(g, o.p); D.setTip(g, ...(o.tip || [0, 0])); D.setElev(g, o.el || 0); D.shoot(g); D.finish(g); res.solvedIn = g.solvedIn; }
        const [c2, r2] = D.cellOfIdx(61); D.MINE.delete(61); D.takeShot(c2, r2, JSON.parse(JSON.stringify(m)));
        res.shared = !!D.MINE.get(61) && JSON.stringify(D.MINE.get(61).balls) === JSON.stringify(m.balls);
        D.edOpen(); const E = D.ed(); E.balls = [[0, -8, 0], [1, 5, 0], ...[0, 1, 2, 3, 4, 5].map(k => [k + 2, 5 + 0.92 * Math.cos(k * Math.PI / 3), 0.92 * Math.sin(k * Math.PI / 3)])];
        E.target = 1; E.avoid = [2, 3, 4, 5, 6, 7]; E.first = null; E.zone = null; E.found = null; D.edCheck(); return res; }, [c, r]);
      for (let k = 0; k < 120 && (await est()).checking; k++) await frame(page, 500);
      out.ringed = await est();
      await page.evaluate(() => { const D = window.getFieldApp()._debug; D.edCancel(); D.MINE.delete(60); D.MINE.delete(61); D.GAMES.clear(); });
    } catch (e) { out.err = String(e); }
    const k = out.kept || {}, ok = !out.err && out.opened && out.placed && out.placed.balls.length === 2 && out.placed.target === 1 && Math.abs(out.placed.balls[1][1] - 2) < 0.3
      && out.found && out.found.par >= 1 && !k.on && k.mine && k.stored && k.game && k.solvedIn === 1 && k.shared && out.ringed && !out.ringed.checking && !out.ringed.found;
    if (!ok) failures.push(`[trickshots editor] ${JSON.stringify(out)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} your own trick shot (the real ✎ opened the editor, real clicks laid a ball and marked it, Check found a shot with par ${out.found && out.found.par} (${out.found && out.found.w}°), Done kept it and its shot solved it, a shared copy went onto another board, a ringed ball was refused)`);
  }
  // A RUN-OUT (Oct 23, "1", of what came next: "multi-shot puzzles: clear a small table in two or three shots, with each leave
  // planned for the next"): a run-out board framed for real; its own shots, set on the cue by the menu's Show me the trick and
  // played by real clicks on the white, carry the table on a shot at a time and clear it in one try; a shot that pots nothing
  // puts every ball back and the run starts again; a board no one plays shows the whole run, every ball down at its end.
  {
    const before = failures.length, out = {};
    try {
      await page.evaluate(() => { const A = window.FIELD_APPS.find(a => a.id === 'trickshots'); window.setFieldApp(A); });
      out.idx = await page.evaluate(() => { const D = window.getFieldApp()._debug;
        for (let i = 40; i < 2000; i++){ const lv = D.levelAt(i); if (lv < 2) continue; const P = D.runGen(D.makePuzzle(i, lv)); if (P && P.kind === 'run' && P.sols.length === 2) return i; } return -1; });
      await page.evaluate(i => { const D = window.getFieldApp()._debug, [c, r] = D.cellOfIdx(i); D.GAMES.delete(c + '_' + r); D.fly(c, r); window.__run = [c, r]; }, out.idx);
      await drawn(page, 3500); await page.evaluate(() => window.__settle && window.__settle());   // (and the camera at rest after the flight, 12 Nov 2026)
      await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = window.__run; D.LIVE = { c, r }; D.gameAt(c, r); });
      for (let k = 0; k < 40; k++){ if (await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = window.__run, g = D.gameAt(c, r); return !!(g && g.ch); })) break; await frame(page, 500); }
      const rs = () => page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = window.__run, g = D.GAMES.get(c + '_' + r);
        return { kind: g.ch.kind, stage: g.stage, tries: g.tries, solvedIn: g.solvedIn, anim: !!g.anim, left: g.balls.filter(b => !b.cue && !b.sunk).length, why: g.lastWhy, white: (b => [b.x, b.z])(g.balls.find(b => b.cue)) }; });
      const whiteAt = async () => { const w = (await rs()).white; return page.evaluate(([x, z]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB, D = window.getFieldApp()._debug;
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera);
        return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight }; }, w); };
      const showMe = () => page.evaluate(() => window.getFieldApp().menu[0].items.find(i => i.label === 'Show me the trick').on());
      // (the real Space shoots: a click on the white did until Nov 22, when a tap on it came to show the spin inset and then to do nothing)
      const play = async () => { await page.keyboard.press('Space'); await drawn(page, 300); for (let k = 0; k < 40 && (await rs()).anim; k++) await frame(page, 250); await frame(page, 300); };
      out.start = await rs();
      // a miss first: the cue turned away from every ball, softly
      await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = window.__run, g = D.GAMES.get(c + '_' + r), w = g.balls.find(b => b.cue);
        let best = 0, bd = -1; for (let a = 0; a < 360; a += 10){ const t = a * D.D; const d = Math.min(...g.balls.filter(b => !b.cue).map(b => Math.abs(Math.sin(Math.atan2(b.z - w.z, b.x - w.x) - t)) + (Math.cos(Math.atan2(b.z - w.z, b.x - w.x) - t) < 0 ? 2 : 0))); if (d > bd){ bd = d; best = t; } }
        g.ang = best; D.setPower(g, 4); D.setTip(g, 0, 0); D.setElev(g, 0); g.dirty = true; });
      await play(); out.missed = await rs();
      await showMe(); await play(); out.one = await rs();
      await showMe(); await play(); out.two = await rs();
      out.shown = await page.evaluate(i => { const D = window.getFieldApp()._debug, R = D.recSoon(i, true), fr = R.s.frames, last = fr[fr.length - 1], n = R.S.B.length;
        return { cycle: +R.cycle.toFixed(1), allDown: R.S.B.every((b, k) => b.cue || isNaN(last[2 * k])), sunk: R.s.sunk.filter(p => p.n !== 0).length }; }, out.idx);
      await page.evaluate(() => { const D = window.getFieldApp()._debug, [c, r] = window.__run; D.GAMES.delete(c + '_' + r); D.LIVE = null; });
    } catch (e) { out.err = String(e); }
    const ok = !out.err && out.idx > 0 && out.start.kind === 'run' && out.start.stage === 0 && out.start.left === 2
      && out.missed.tries === 1 && out.missed.stage === 0 && out.missed.left === 2 && !!out.missed.why
      && out.one.stage === 1 && out.one.left === 1 && out.one.tries === 1 && out.two.left === 0 && out.two.solvedIn === 2
      && out.shown.allDown && out.shown.sunk === 2;
    if (!ok) failures.push(`[trickshots run-out] ${JSON.stringify(out)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} trick shots run-out (board ${out.idx}: a miss started the run again (${out.missed && out.missed.why}); its own two shots, played by real clicks, cleared it on the next try; a board no one plays showed the whole ${out.shown && out.shown.cycle} s run)`);
  }
  // THE GAME LAB (Oct 25: "seems to me these simpler games are good foundation to let the user add features, through a prompt.",
  // then "2"): the starters run in the sandbox and the boards play them; a real click on Lights Out flips exactly its cross; the
  // sandbox has no network or storage, stops an endless loop and names an error's line; Change it… through the real box sends the
  // rules to the gateway (mocked here) and keeps Claude's version, a broken one going back once to be fixed; Undo goes back; a
  // shared game lands on another board; Snake waits for the player, then the real arrow key turns it.
  {
    const before = failures.length, bad = [];
    const GOOD = `// Gold lights
const game = { title: 'Gold Lights', size: l => l < 3 ? 4 : 5,
  setup(level, rand){ const n = game.size(level); return { n, lit: Array.from({ length: n * n }, (_, i) => ((i % n) + (i / n | 0)) % 2 ? 0 : 1), taps: 0 }; },
  tap(s, x, y){ s.lit[y * s.n + x] ^= 1; s.taps++; },
  bot(s){ const i = s.lit.indexOf(1); return i < 0 ? null : [i % s.n, i / s.n | 0]; },
  view(s){ return { squares: s.lit.map(l => l ? '#806010' : '#222222'),
    pieces: s.lit.map((l, i) => l ? { shape: 'gem', x: i % s.n + 0.5, y: (i / s.n | 0) + 0.5, size: 0.7, color: '#ffd700', glow: true } : null).filter(Boolean),
    status: s.taps + ' taps', score: s.taps }; } };`;
    const BROKEN = 'const game = { size: 4, setup(){ return {}; }, view(s){ return s.nope.x; } };';
    const asked = [];
    const sse = text => ['message_start', null].map(() => '').join('') + 'event: a\ndata: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } }) + '\n\nevent: b\ndata: {"type":"message_stop"}\n\n';
    await page.route(/login\.tangent\.workers\.dev\/v1\/messages/, async route => {
      const body = JSON.parse(route.request().postData()); asked.push(body);
      const text = asked.length === 1 ? 'I broke it.\n```js\n' + BROKEN + '\n```' : 'I made the lit squares gold gems.\n```js\n' + GOOD + '\n```';
      await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: sse(text) });
    });
    try {
      await page.evaluate(() => { localStorage.removeItem('gamelab.mine'); const A = window.FIELD_APPS.find(a => a.id === 'gamelab'); window.setFieldApp(A); });
      await drawn(page, 3000);
      // (the board left framed by the checks before is not the corner, and boards go round eight starters since Oct 26: fly there)
      await page.evaluate(() => window.getFieldApp()._debug.fly(0, 0));
      await page.waitForFunction(() => { const L = window.getFieldApp()._debug.live; return L && L.c === 0 && L.r === 0; }, null, { timeout: 8000 }).catch(() => {});
      await drawn(page, 1500);
      const S = await page.evaluate(async () => { const D = window.getFieldApp()._debug, out = {};
        for (const s of D.STARTERS){ const T = await D.trialOf(s.src); out[s.id] = T.error || T.meta.title; }
        const L = D.live, r = D.RUN.get(L.c + '_' + L.r);
        out.live = L; out.title = r && r.meta && r.meta.title; out.started = r && r.started;
        out.loop = (await D.trialOf('const game = { size: 4, setup(){ return {}; }, view(){ for (;;){} } };')).error;
        out.err = await D.trialOf('const game = { size: 4, setup(){ return {}; },\n view(s){ return s.a.b; } };');
        return out; });
      for (const id of ['lights', 'mole', 'snake', 'blank']) if (!/^[A-Z]/.test(S[id] || '')) bad.push('starter ' + id + ': ' + S[id]);
      if (S.title !== 'Lights Out' || !S.started) bad.push('the corner board plays ' + S.title + ', started ' + S.started);
      if (!/too long/.test(S.loop || '')) bad.push('an endless loop: ' + S.loop);
      if (!S.err || !S.err.error || S.err.line !== 2) bad.push('an error and its line: ' + JSON.stringify(S.err));
      // a real click on square (1, 1) of the framed Lights Out: exactly its cross flips
      const lit = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r), n = r.view.n;
        return r.view.colors.map(c => c === 0x6b4416 ? 1 : 0).join(''); });
      const at = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, n = D.RUN.get(L.c + '_' + L.r).view.n;
        for (let y = 100; y < innerHeight - 100; y += 5) for (let x = 100; x < innerWidth - 100; x += 5){ const b = D.uvAt(x, y);
          if (b && b.c === L.c && b.r === L.r && Math.abs(b.u * n - 1.5) < 0.15 && Math.abs(b.v * n - 1.5) < 0.15) return { x, y, n }; } return null; });
      if (!at) bad.push('no square (1, 1) on the screen');
      else {
        // (opened after another game the first click may only select the board: it is clicked again until one flips something)
        const l0 = await lit(); let l1 = l0;
        for (let k = 0; k < 3 && l1 === l0; k++){ await page.mouse.click(at.x, at.y); await frame(page, 900); l1 = await lit(); }
        const diff = [...l0].map((ch, i) => ch !== l1[i] ? i : -1).filter(i => i >= 0).join(',');
        const n = at.n, want = [1 + n, 1 + n - n, 1 + n - 1, 1 + n + 1, 1 + n + n].sort((a, b) => a - b).join(',');
        if (diff !== want) bad.push('a real click flipped ' + diff + ', not the cross ' + want);
      }
      // the sandbox has no network and no storage: a shared game reporting what it can reach, taken onto board (3, 0)
      const shared = await page.evaluate(async () => { const D = window.getFieldApp()._debug;
        await D.takeShared(3, 0, { s: "const game = { size: 3, setup(){ return { f: typeof fetch, x: typeof XMLHttpRequest, l: typeof localStorage, d: typeof document }; }, view(s){ return { status: [s.f, s.x, s.l, s.d].join(' ') }; } };" });
        await new Promise(r => setTimeout(r, 800)); D.recOf(3, 0); await new Promise(r => setTimeout(r, 800));
        const r = D.RUN.get('3_0'); return { status: r && r.view && r.view.status, kept: !!D.MINE.get('3_0') }; });
      if (shared.status !== 'undefined undefined undefined undefined' || !shared.kept) bad.push('the sandbox reaches: ' + JSON.stringify(shared));
      await page.evaluate(() => window.getFieldApp()._debug.fly(0, 0)); await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
      // Change it… through the real box: the first reply breaks, goes back with its error, the second is kept
      await page.evaluate(() => { const D = window.getFieldApp()._debug; D.session('smoke-session'); const L = D.live; window.getFieldApp().onStatTap(L.c, L.r, 0); });
      await drawn(page, 300);
      await page.fill('#labAskBox textarea', 'make the lit squares gold gems');
      await page.click('#labAskBox button:has-text("Send to Claude")');
      await page.waitForFunction(() => /✓/.test(document.querySelector('#labAskBox').innerText) || /fails/.test(document.querySelector('#labAskBox').innerText), null, { timeout: 20000 }).catch(() => {});
      // (the new version starts in the sandbox a moment after it is kept; a slow runner reads it a little later)
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.view && r.meta && r.meta.title === 'Gold Lights'; }, null, { timeout: 8000 }).catch(() => {});
      const C = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r), m = JSON.parse(localStorage.getItem('gamelab.mine') || '{}')[L.c + '_' + L.r];
        return { title: r && r.meta && r.meta.title, pieces: r && r.view && r.view.pieces.length, kept: m && m.v.length, cur: m && m.cur, box: document.querySelector('#labAskBox').innerText.slice(-120) }; });
      if (asked.length !== 2) bad.push(asked.length + ' requests, not 2 (one broken, one fixed)');
      else {
        if (!asked[0].stream || !/Lights Out/.test(asked[0].messages[0].content) || !/gold gems/.test(asked[0].messages[0].content)) bad.push('the first request did not carry the rules and the words');
        if (!/fails when tried/.test(asked[1].messages[2].content)) bad.push('the broken version did not go back with its error');
      }
      if (C.title !== 'Gold Lights' || C.pieces !== 8 || C.kept !== 2 || C.cur !== 1) bad.push('after the change: ' + JSON.stringify(C));
      const U = await page.evaluate(async () => { const D = window.getFieldApp()._debug, L = D.live; document.querySelector('#labAskBox button').closest('#labAskBox').hidden = true;
        window.getFieldApp().onStatTap(L.c, L.r, 1);
        for (let k = 0; k < 40; k++){ await new Promise(r => setTimeout(r, 200)); const r = D.RUN.get(L.c + '_' + L.r); if (r && r.meta && r.meta.title === 'Lights Out' && r.view) break; }
        const r = D.RUN.get(L.c + '_' + L.r); return r && r.meta && r.meta.title; });
      if (U !== 'Lights Out') bad.push('Undo went to ' + U);
      // Snake (board (1, 0)) waits for the player, then the real ArrowUp turns it up
      // (settled on board (1, 0), not a fixed 2.5 s (12 Nov 2026): with the page fresh and its frames seconds apart the flight had
      //  not begun 2.5 s on, the lab's board was still (0, 0) and the key went to Lights Out; the camera left four seconds later)
      await page.evaluate(() => window.getFieldApp()._debug.fly(1, 0)); await drawn(page, 500); await page.evaluate(() => window.__settle(1, 0));
      await page.waitForFunction(() => { const L = window.getFieldApp()._debug.live; return L && L.c === 1 && L.r === 0; }, null, { timeout: 30000 }).catch(() => {});
      const head = () => page.evaluate(() => { const r = window.getFieldApp()._debug.RUN.get('1_0'); return r && r.view && r.view.pieces[0] ? [r.view.pieces[0].x, r.view.pieces[0].y, r.view.over] : null; });
      const h0 = await head();
      await page.keyboard.press('ArrowUp');
      let h1 = null;                                   // (a slow runner's frames are far apart: wait for the first step up)
      // (the snake steps once a frame, and a frame can be seconds: up to a minute for the first, 12 Nov 2026)
      for (let k = 0; k < 600; k++){ await frame(page, 100); h1 = await head(); if (h1 && (h1[1] < 6.5 || h1[0] !== 5.5 || h1[2])) break; }
      if (!h0 || h0[0] !== 5.5 || h0[1] !== 6.5) bad.push('Snake did not wait: ' + JSON.stringify(h0));
      if (!h1 || !(h1[1] < 6.5) || h1[0] !== 5.5 || h1[2]) bad.push('the real ArrowUp did not turn the snake up: ' + JSON.stringify(h1));
    } catch (e){ bad.push(String(e)); }
    await page.unroute(/login\.tangent\.workers\.dev\/v1\/messages/).catch(() => {});
    if (bad.length) failures.push('[game lab] ' + bad.join('; '));
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} game lab: the starters run sandboxed (no network or storage, an endless loop stopped, an error's line named); a real click flips Lights Out's cross; Change it… sends the rules, fixes a broken reply once and keeps Claude's version; Undo; a shared game; Snake waits, then the real arrow turns it`);
  }
  // THE GAME LAB'S LOOP AND ITS NEW PARTS (Oct 26: "1,2": Claude sees what came before and a broken version is one tap from being
  // fixed; games get sounds, words on the board, drags and swipes, and pieces that glide): a game with all four put on board (2, 0);
  // its words drawn a letter a kind; a real click moving a piece that glides there and asking for a click; a real drag left read as
  // a swipe LEFT; the game broken in play (the real Z, then a real click on square (0, 0)), the row's first tile turned to Fix it,
  // and a tap on it sending the error and line back (the gateway mocked) and keeping the fixed version, which the next request's
  // history then names.
  {
    const before = failures.length, bad = [];
    const WORDS = `// words, swipes and sounds
const game = { title: 'Words', size: l => 5 + Math.ceil(l / 2),
  setup(level){ return { n: game.size(level), at: [1, 1], drags: 0, swipe: '' }; },
  tap(s, x, y){ s.at = [x, y]; sound('click'); },
  key(s, k){ if (k === 'z') s.armed = true; },
  bot(s){ return [(s.at[0] + 1) % s.n, 1]; },
  drag(s, x0, y0, x1, y1, done){ s.drags++; if (done){ const dx = x1 - x0, dy = y1 - y0; s.swipe = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'RIGHT' : 'LEFT') : (dy > 0 ? 'DOWN' : 'UP'); sound('up'); } },
  view(s){ if (s.armed && s.at[0] === 0 && s.at[1] === 0) null.boom;
    const squares = []; for (let i = 0; i < s.n * s.n; i++) squares.push(i % 2 ? '#334455' : '#223344');
    return { squares, pieces: [{ shape: 'text', text: 'Hello 42', x: 3, y: 1, size: 0.9, color: '#ffdd55' },
      { shape: 'block', x: s.at[0] + 0.5, y: s.at[1] + 0.5, size: 0.8, color: '#ff5533', id: 'me', glide: 0.5 }],
      status: s.drags + ' drags ' + s.swipe }; } };`;
    const FIXED = WORDS.replace('if (s.armed && s.at[0] === 0 && s.at[1] === 0) null.boom;', '').replace("title: 'Words'", "title: 'Words fixed'");
    const asked = [];
    await page.route(/login\.tangent\.workers\.dev\/v1\/messages/, async route => {
      asked.push(JSON.parse(route.request().postData()));
      const text = 'It no longer breaks on the corner.\n```js\n' + FIXED + '\n```';
      await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' },
        body: 'event: a\ndata: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } }) + '\n\nevent: b\ndata: {"type":"message_stop"}\n\n' });
    });
    try {
      const live = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = L && D.RUN.get(L.c + '_' + L.r);
        return r ? { L, title: r.meta && r.meta.title, drags: r.meta && r.meta.drags, status: r.view && r.view.status, err: r.err, sounds: r.view && r.view.sounds.map(x => x[0]),
                     me: r.view && (r.view.pieces.find(p => p.id === 'me') || {}), anim: r.anim && r.anim.get('me') } : null; });
      await page.evaluate(async src => { const D = window.getFieldApp()._debug; await D.takeShared(2, 0, { s: src }); D.fly(2, 0); }, WORDS);
      /* THE CLICKS WAIT FOR THE CAMERA TO STOP (12 Nov 2026, the flaky check of "1,2,3,4,5,6"'s first: "a real click did not move
         the block", once on CI and again in a sandbox). The flight to board (2, 0) was given until the lab called the board its
         own and 1.2 s more; with frames far apart the camera was still gliding then (its x read 6.37, 6.45, 7.40 and 7.72 at the
         pixel's working out and the three clicks), so the pixel worked out for square (3, 2) was square 2, then 1, then 0 by the
         time each click landed, and the block went there. `__settle` waits until board (2, 0) is framed and the camera has not
         moved over four looks, as the checks that click squares do. */
      await drawn(page, 500); await page.evaluate(() => window.__settle(2, 0));
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = L && D.RUN.get(L.c + '_' + L.r); return L && L.c === 2 && L.r === 0 && r && r.view && r.meta && r.meta.title === 'Words'; }, null, { timeout: 30000 }).catch(() => {});
      await drawn(page, 1200);
      const sys = await page.evaluate(() => window.getFieldApp()._debug.LAB_SYS);
      if (!/sound\(kind, pitch, seconds\)/.test(sys) || !/shape: "text"/.test(sys) || !/game\.drag\(/.test(sys) || !/glide/.test(sys)) bad.push('the system prompt does not tell Claude about sound, text, drag and glide');
      const letters = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r);
        return D.itemsOf(r.view, r).filter(i => /^gch_\d+$/.test(i.kind)).map(i => String.fromCodePoint(+i.kind.slice(4))).join(''); });
      if (letters !== 'HELLO42') bad.push('the words were drawn as ' + JSON.stringify(letters));
      const at = (x, y) => page.evaluate(([x, y]) => { const D = window.getFieldApp()._debug, L = D.live; let best = null, bd = 1e9;
        for (let py = 80; py < innerHeight - 80; py += 5) for (let px = 80; px < innerWidth - 80; px += 5){ const b = D.uvAt(px, py);
          if (b && b.c === L.c && b.r === L.r){ const d = Math.hypot(b.u * 6 - x, b.v * 6 - y); if (d < bd){ bd = d; best = { x: px, y: py }; } } } return best; }, [x, y]);
      // a real click on square (3, 2), within the three squares a piece glides: the block glides there, and a click is asked for
      const t = await at(3.5, 2.5);
      let A = null;
      for (let k = 0; k < 3; k++){ await page.mouse.click(t.x, t.y); await frame(page, 700); A = await live(); if (A && A.me.x === 3.5) break; }
      if (!A || A.me.x !== 3.5 || A.me.y !== 2.5) bad.push('a real click did not move the block: ' + JSON.stringify(A && A.me));
      else {
        if (!A.anim || A.anim.d !== 0.5 || A.anim.x0 === A.anim.x1) bad.push('the block did not glide: ' + JSON.stringify(A.anim));
        if (!A.sounds.includes('click')) bad.push('the tap asked for no click: ' + JSON.stringify(A.sounds));
      }
      // a real drag from the right of the board to the left: moves sent, then a swipe LEFT on letting go
      const a = await at(4.6, 4.6), b = await at(1.4, 4.6);
      await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let k = 1; k <= 10; k++){ await page.mouse.move(a.x + (b.x - a.x) * k / 10, a.y + (b.y - a.y) * k / 10); await page.waitForTimeout(60); }
      await page.mouse.up();
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.view && /LEFT|RIGHT|UP|DOWN/.test(r.view.status); }, null, { timeout: 5000 }).catch(() => {});
      const B = await live();
      if (!/^([2-9]|\d\d+) drags LEFT$/.test(B.status || '')) bad.push('a real drag left read as ' + JSON.stringify(B.status));
      if (B.me.x !== 3.5) bad.push('the drag was taken as a tap too: the block went to ' + B.me.x);
      // broken in play: the real Z, then a real click on (0, 0)
      await page.keyboard.press('z'); await drawn(page, 400);
      const z = await at(0.5, 0.5);
      for (let k = 0; k < 3; k++){ await page.mouse.click(z.x, z.y); await frame(page, 700); if ((await live()).err) break; }
      const C = await live();
      const tile = await page.evaluate(() => { const A = window.getFieldApp(), L = A._debug.live; return A.statTiles(L.c, L.r)[0].value; });
      if (!C.err) bad.push('the game did not break in play');
      if (tile !== 'Fix it') bad.push('the first tile of a broken game is ' + tile);
      await page.evaluate(() => { const A = window.getFieldApp(); A._debug.session('smoke-session'); const L = A._debug.live; A.onStatTap(L.c, L.r, 0); });
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.meta && r.meta.title === 'Words fixed' && r.view; }, null, { timeout: 10000 }).catch(() => {});
      const F = await live();
      if (asked.length !== 1) bad.push(asked.length + ' requests for Fix it, not 1');
      else if (!/breaks while it is played: Cannot read/.test(asked[0].messages[0].content) || !/line 8/.test(asked[0].messages[0].content)) bad.push('Fix it did not send the error and its line: ' + asked[0].messages[0].content.slice(-200));
      if (F.title !== 'Words fixed' || F.err) bad.push('after Fix it: ' + JSON.stringify(F));
      const H = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live; return D.historyOf(L.c, L.r); });
      if (!/Fix it: Cannot read/.test(H) || !/no longer breaks/.test(H)) bad.push('the next request\'s history: ' + JSON.stringify(H));
      await page.evaluate(() => { const b = document.querySelector('#labAskBox'); if (b) b.hidden = true; });
    } catch (e){ bad.push(String(e)); }
    await page.unroute(/login\.tangent\.workers\.dev\/v1\/messages/).catch(() => {});
    if (bad.length) failures.push('[game lab loop] ' + bad.join('; '));
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} game lab: words drawn a letter at a time, a real click gliding a piece and asking for a sound, a real drag read as a swipe, a game broken in play fixed by the Fix it tile with its error and line, and the history sent with the next request`);
  }
  // THE GAME LAB'S OWN PLAYER (Oct 26: "1,2" of what came next: boards no one plays show the game being played, and a version is
  // played before it is kept): the starters pass the check and the blank board (no player), a game over at once, one where nothing
  // changes and a game to win its player never wins are refused; Change it… sends a reply with no player back to Claude and keeps
  // the next; a board no one plays moves through its recording; and a game won in one tap, by a real click, gets three stars
  // against its player's par of 1 move, kept as the board's best.
  {
    const before = failures.length, bad = [];
    const NOBOT = "const game = { title: 'No player', size: 3, setup(){ return { n: 0 }; }, tap(s){ s.n++; }, view(s){ return { squares: [s.n % 2 ? '#ff0000' : '#000000'], over: s.n > 3 }; } };";
    const WITH = "const game = { title: 'With player', size: l => l < 3 ? 3 : 4, setup(){ return { n: 0 }; }, tap(s){ s.n++; }, bot(s){ return [1, 1]; }, view(s){ return { squares: [s.n % 2 ? '#ff0000' : '#000000'], score: s.n, over: s.n > 3 }; } };";
    const asked = [];
    await page.route(/login\.tangent\.workers\.dev\/v1\/messages/, async route => {
      asked.push(JSON.parse(route.request().postData()));
      const text = (asked.length === 1 ? 'Here.\n```js\n' + NOBOT : 'With a player now.\n```js\n' + WITH) + '\n```';
      await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' },
        body: 'event: a\ndata: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } }) + '\n\nevent: b\ndata: {"type":"message_stop"}\n\n' });
    });
    try {
      await page.evaluate(() => { localStorage.removeItem('gamelab.mine'); localStorage.removeItem('gamelab.best'); window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gamelab')); });
      await drawn(page, 2500);
      const K = await page.evaluate(async () => { const D = window.getFieldApp()._debug, out = {};
        for (const s of D.STARTERS){ const k = await D.checkOf(s.src); out[s.id] = k.ok ? 'ok' : k.why; }
        out.atOnce = (await D.checkOf("const game = { size: 3, setup(){ return {}; }, bot(){ return [0, 0]; }, view(){ return { over: true }; } };")).why;
        out.still = (await D.checkOf("const game = { size: 3, setup(){ return {}; }, tap(){}, bot(){ return [0, 0]; }, view(){ return { squares: [] }; } };")).why;
        out.nowin = (await D.checkOf("const game = { size: 3, wins: true, setup(){ return { n: 0 }; }, tap(s){ s.n++; }, bot(){ return [0, 0]; }, view(s){ return { squares: [s.n % 2 ? '#ff0000' : '#000000'], over: s.n > 5 }; } };")).why;
        return out; });
      // (Oct 26: "Add more starter games": every starter but the blank board, 2048, Gems, Pong, Maze and Connect Four among them)
      for (const id of ['lights', 'mole', 'snake', 'g2048', 'match', 'pong', 'maze', 'four']) if (K[id] !== 'ok') bad.push('the starter ' + id + ' failed its check: ' + K[id]);
      if (!/no game\.bot/.test(K.blank || '')) bad.push('the blank board passed with no player: ' + K.blank);
      if (!/over at once/.test(K.atOnce || '')) bad.push('a game over at once: ' + K.atOnce);
      if (!/nothing on the board ever changed/.test(K.still || '')) bad.push('a game where nothing changes: ' + K.still);
      if (!/never won it at level 1/.test(K.nowin || '')) bad.push('a game to win never won: ' + K.nowin);
      // Change it…: the reply with no player goes back, the next is kept
      await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug; D.session('smoke-session'); const L = D.live; A.onStatTap(L.c, L.r, 0); });
      await drawn(page, 300);
      await page.fill('#labAskBox textarea', 'count my taps');
      await page.click('#labAskBox button:has-text("Send to Claude")');
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.meta && r.meta.title === 'With player'; }, null, { timeout: 15000 }).catch(() => {});
      const title = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.meta && r.meta.title; });
      if (asked.length !== 2 || !/no game\.bot/.test((asked[1] && asked[1].messages[2] && asked[1].messages[2].content) || '')) bad.push('the version with no player did not go back to Claude: ' + asked.length + ' requests');
      if (title !== 'With player') bad.push('the version with a player was not kept: ' + title);
      await page.evaluate(() => { const b = document.querySelector('#labAskBox'); if (b) b.hidden = true; });
      // a board no one plays moves through its own player's recording
      const idle = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, L = D.live;
        for (let k = 0; k < 40; k++){
          const ks = [...D.PLAYS.entries()].filter(([key, P]) => P.done && P.frames.length > 30 && key !== L.c + '_' + L.r);
          for (const [key] of ks){ const [c, r] = key.split('_').map(Number);
            const sig = () => JSON.stringify(A.cellItems(c, r).map(i => [i.kind, +i.u.toFixed(3), +i.v.toFixed(3)]));
            const a = sig(); await new Promise(res => setTimeout(res, 400)); if (sig() !== a) return { key, moved: true }; }
          await new Promise(res => setTimeout(res, 300));
        }
        return { boards: D.PLAYS.size, done: [...D.PLAYS.values()].filter(P => P.done).length }; });
      if (!idle.moved) bad.push('no board no one plays moved through its recording: ' + JSON.stringify(idle));
      // par and stars: a game won in one tap, its par 1 move, won by a real click
      const SRC = "const game = { title: 'One tap', size: 3, wins: true, setup(){ return { done: false }; }, tap(s){ s.done = true; }, bot(s){ return s.done ? null : [1, 1]; }, view(s){ return { squares: [], pieces: [], over: s.done, won: s.done, message: s.done ? 'Done.' : '' }; } };";
      await page.evaluate(async src => { const D = window.getFieldApp()._debug, L = D.live; await D.takeShared(L.c, L.r, { s: src }); }, SRC);
      await page.waitForFunction(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r), P = D.PLAYS.get(L.c + '_' + L.r);
        return r && r.meta && r.meta.title === 'One tap' && r.view && P && P.key === r.key && P.par; }, null, { timeout: 10000 }).catch(() => {});
      const par = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, P = D.PLAYS.get(L.c + '_' + L.r); return P && P.par; });
      if (!par || par.kind !== 'moves' || par.val !== 1) bad.push('the one-tap game\'s par: ' + JSON.stringify(par));
      const pt = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live;
        for (let y = 120; y < innerHeight - 120; y += 6) for (let x = 120; x < innerWidth - 120; x += 6){ const b = D.uvAt(x, y); if (b && b.c === L.c && b.r === L.r && Math.abs(b.u - 0.5) < 0.06 && Math.abs(b.v - 0.5) < 0.06) return { x, y }; } return null; });
      if (!pt) bad.push('the framed board is not on the screen');
      else for (let k = 0; k < 3; k++){ await page.mouse.click(pt.x, pt.y); await frame(page, 900);
        if (await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.live, r = D.RUN.get(L.c + '_' + L.r); return r && r.view && r.view.over; })) break; }
      const S = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, L = D.live; return { best: JSON.parse(localStorage.getItem('gamelab.best') || '{}'), title: A.cellTitle(L.c, L.r) }; });
      if (!Object.values(S.best).includes(3) || !/best ★★★/.test(S.title)) bad.push('a win in par did not keep three stars: ' + JSON.stringify(S));
    } catch (e){ bad.push(String(e)); }
    await page.unroute(/login\.tangent\.workers\.dev\/v1\/messages/).catch(() => {});
    if (bad.length) failures.push('[game lab player] ' + bad.join('; '));
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} game lab: every game's own player checks it before it is kept (no player, over at once, nothing changing, never won all refused), plays the boards no one plays, and sets a par a real click's win is starred against`);
  }
  // THE GAME LAB, HARDER FARTHER OUT AND MY GAMES (Oct 26: "4,6"): its player plays level 5 too, and a game where level 5 is no
  // harder than level 1 goes back to Claude with the numbers, kept anyway after the last try; the starters climb; My games lists
  // every board changed, newest first, and a real click on Play flies to that board and makes it the one played.
  {
    const before = failures.length, bad = [];
    const FLAT = "const game = { title: 'Flat', size: 3, setup(){ return { n: 0 }; }, tap(s){ s.n++; }, bot(){ return [0, 0]; }, view(s){ return { squares: [s.n % 2 ? '#ff0000' : '#000000'], score: s.n, over: s.n > 5 }; } };";
    const asked = [];
    await page.route(/login\.tangent\.workers\.dev\/v1\/messages/, async route => {
      asked.push(JSON.parse(route.request().postData()));
      const text = 'The same at every level.\n```js\n' + FLAT + '\n```';
      await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' },
        body: 'event: a\ndata: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } }) + '\n\nevent: b\ndata: {"type":"message_stop"}\n\n' });
    });
    try {
      await page.evaluate(() => { localStorage.removeItem('gamelab.mine'); window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'gamelab')); });
      await drawn(page, 2500);
      const K = await page.evaluate(async src => { const D = window.getFieldApp()._debug, out = {};
        for (const s of D.STARTERS.slice(0, 3)){ const k = await D.checkOf(s.src); out[s.id] = k.ok ? k.note : 'NO ' + k.why; }
        out.flat = (await D.checkOf(src)).why; return out; }, FLAT);
      if (!/level 1: 4×4.*level 5: 7×7/.test(K.lights || '')) bad.push('Lights Out by level: ' + K.lights);
      for (const id of ['mole', 'snake']) if (/^NO /.test(K[id] || 'NO')) bad.push('the starter ' + id + ' did not climb: ' + K[id]);
      if (!/level 5 is no harder than level 1/.test(K.flat || '')) bad.push('a game the same at every level passed: ' + K.flat);
      // through the real box: sent back each time, then kept with a note
      await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug; D.session('smoke-session'); const L = D.live; A.onStatTap(L.c, L.r, 0); });
      await drawn(page, 300);
      await page.fill('#labAskBox textarea', 'a tapping game');
      await page.click('#labAskBox button:has-text("Send to Claude")');
      await page.waitForFunction(() => /✓|fails/.test(document.querySelector('#labAskBox').innerText), null, { timeout: 30000 }).catch(() => {});
      const box = await page.evaluate(() => document.querySelector('#labAskBox').innerText);
      if (asked.length !== 3) bad.push(asked.length + ' requests for a game the same at every level, not 3');
      else if (!/no harder than level 1/.test(asked[1].messages[2].content)) bad.push('the levels did not go back to Claude: ' + asked[1].messages[2].content.slice(0, 160));
      if (!/plays the same farther out/.test(box)) bad.push('the last try was not kept with a note: ' + box.slice(-200));
      await page.evaluate(() => { const b = document.querySelector('#labAskBox'); if (b) b.hidden = true; });
      // My games: two more boards changed (clear of the board the flat game went on, the one the checks above left framed),
      // listed newest first; a real click on Play goes there
      await page.evaluate(async () => { const D = window.getFieldApp()._debug;
        await D.takeShared(6, 3, { s: "const game = { title: 'Alpha', size: 3, setup(){ return {}; }, view(){ return {}; } };" });
        await new Promise(r => setTimeout(r, 20));
        await D.takeShared(4, 1, { s: "const game = { title: 'Beta', size: 3, setup(){ return {}; }, view(){ return {}; } };" }); });
      await page.evaluate(() => { const A = window.getFieldApp(), L = A._debug.live; A.onStatTap(L.c, L.r, 6); });
      await drawn(page, 400);
      const rows = await page.evaluate(() => [...document.querySelectorAll('#labMineBox .labMineRow')].map(e => [e.dataset.k, e.innerText.split('\n')[0]]));
      // (boards changed by the checks above are listed too: the newest two first, the flat game among the rest)
      if (rows.length < 3 || rows[0][0] !== '4_1' || !/Beta/.test(rows[0][1]) || rows[1][0] !== '6_3' || !/Alpha/.test(rows[1][1]) || !rows.some(x => /Flat/.test(x[1]))) bad.push('My games listed ' + JSON.stringify(rows));
      await page.click('#labMineBox .labMineRow[data-k="4_1"] button:has-text("Play")');
      await drawn(page, 2500);
      const W = await page.evaluate(() => { const D = window.getFieldApp()._debug; let f = null; try { f = window.framedCell ? window.framedCell() : null; } catch {} return { live: D.live, hidden: document.querySelector('#labMineBox').hidden }; });
      if (!W.live || W.live.c !== 4 || W.live.r !== 1 || !W.hidden) bad.push('Play did not go to the board: ' + JSON.stringify(W));
    } catch (e){ bad.push(String(e)); }
    await page.unroute(/login\.tangent\.workers\.dev\/v1\/messages/).catch(() => {});
    if (bad.length) failures.push('[game lab levels] ' + bad.join('; '));
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} game lab: level 5 measured against level 1 (the starters climb, a flat game goes back to Claude and is kept with a note after the last try), and My games lists the boards changed with a real Play going there`);
  }


  // SUDOKU (Nov 7: "lets build a new game based our experice with the other games"): every board its own puzzle at a level by its
  // ring (a 6×6, then four 9×9s that want more and more of what a person knows), each with one answer the human solver finds
  // without a guess; the rules by hand (givens fixed, pencil marks, a digit clearing its peers' notes, undo, a wrong digit and a hint
  // as faults, the stars); real clicks on a square and a digit, the keys and the play pad; quick real touches on one digit; a board
  // no one plays solves itself.
  {
    current = 'sudoku';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'sudoku')));
    await drawn(page, 1500);
    const r = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = { bad: [] }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      out.levels = [[0, 0], [10, 0], [40, 40], [200, 3]].map(([c, r]) => D.levelOf(c, r));
      out.sizes = [1, 2, 3, 4, 5].map(lv => D.makePuzzle(1234, lv).N);
      const mean = [0, 0, 0, 0, 0, 0], grade = [0, 0, 0, 0, 0, 0], K = 6, t0 = performance.now();
      for (let lv = 1; lv <= 5; lv++) for (let k = 0; k < K; k++){
        const idx = 50 + k * 97, P = D.makePuzzle(idx, lv), N = P.N, geom = D.suGeom(N), empty = P.givens.filter(g => !g).length;
        const validSol = geom.units.every(U => new Set(U.map(i => P.sol[i])).size === N) && P.sol.every(d => d >= 1 && d <= N);
        const rt = D.suRate(N, P.givens);
        const ok = validSol && P.givens.every((g, i) => !g || g === P.sol[i]) && D.suSolve(N, P.givens, 2).count === 1
          && rt.solved && rt.steps.length === empty && rt.steps.every(s => s.d === P.sol[s.i]) && rt.level === P.level
          && P.order.length === empty && P.order.every(s => !P.givens[s.i] && s.d === P.sol[s.i]) && N === D.LV[lv - 1].N
          && P.level >= D.LV[lv - 1].grade[0] && P.level <= D.LV[lv - 1].grade[1];
        if (!ok) out.bad.push({ lv, idx, level: P.level, count: P.count, solved: rt.solved });
        mean[lv] += P.count / K; grade[lv] += P.level / K;
      }
      out.ms = Math.round(performance.now() - t0);
      out.givens = mean.slice(1).map(x => +x.toFixed(1)); out.grade = grade.slice(1).map(x => +x.toFixed(1));
      // (the 9×9s: fewer givens and a harder grade at every level)
      out.climbs = out.givens[1] > out.givens[2] && out.givens[2] > out.givens[3] && out.givens[3] > out.givens[4] && out.grade[1] < out.grade[2] && out.grade[2] < out.grade[3] && out.grade[3] < out.grade[4];
      // the solvers on known grids: a classic has one answer and the people's steps finish it; an empty 4×4 has many; a grid breaking its own rules none
      const classic = Uint8Array.from('530070000600195000098000060800060003400803001700020006060000280000419005000080079'.split('').map(Number));
      out.classic = { count: D.suSolve(9, classic, 3).count, rated: D.suRate(9, classic).solved };
      out.many = D.suSolve(4, new Uint8Array(16), 5).count;
      const broken = new Uint8Array(81); broken[0] = 5; broken[1] = 5;
      out.broken = D.suSolve(9, broken, 2).count;
      // a board made a few milliseconds at a time (as one only looked at is) is the board made whole
      const a = D.makePuzzle(1000, 5), b = D.makePaced(1000, 5, 2);
      out.paced = { same: same([...a.givens], [...b.P.givens]) && same([...a.sol], [...b.P.sol]), calls: b.calls };
      out.sameBoard = same([...D.makePuzzle(777, 3).givens], [...D.makePuzzle(777, 3).givens]);
      out.differ = !same([...D.makePuzzle(777, 3).givens], [...D.makePuzzle(778, 3).givens]);
      // the rules by hand
      const g = D.fresh(0, 0); D.GAMES.set('0_0', g);
      const P = g.P, N = P.N, G = D.suGeom(N), empt = [...P.givens.keys()].filter(i => !P.givens[i]), e0 = empt[0];
      const gi = P.givens.findIndex(x => x); D.select(g, gi);
      out.givenLocked = D.enter(g, 1, true) === false && D.erase(g, true) === false && g.v[gi] === P.givens[gi];
      D.select(g, e0); g.pencil = true; D.enter(g, 1, true); D.enter(g, 2, true); g.pencil = false;
      const peer = empt.find(i => i !== e0 && G.peers[e0].includes(i)), d0 = P.sol[e0];
      D.select(g, peer); g.pencil = true; D.enter(g, d0, true); g.pencil = false;
      D.select(g, e0); D.enter(g, d0, true);
      out.peerNotes = g.v[e0] === d0 && g.notes[e0] === 0 && !(g.notes[peer] >> (d0 - 1) & 1) && g.wrong === 0;
      D.undo(g, true);
      out.undo = g.v[e0] === 0 && g.notes[e0] === 3 && (g.notes[peer] >> (d0 - 1) & 1) === 1;
      const wd = d0 % N + 1; D.enter(g, wd, true);
      out.wrong = g.v[e0] === wd && g.wrong === 1;
      const h = D.hintOf(g);
      out.hintWrong = h.kind === 'wrong' && h.i === e0 && h.d === d0;
      D.hint(g, true); out.h1 = g.hints === 1 && g.sel === e0 && g.hint && g.hint.kind === 'wrong' && g.v[e0] === wd;
      D.hint(g, true); out.h2 = g.hints === 2 && g.v[e0] === d0 && !g.hint;
      for (const i of empt) D.put(g, i, P.sol[i], true);
      out.solved = { state: g.state, stars: g.stars, faults: D.faults(g) };
      const g2 = D.fresh(0, 0), h2 = D.hintOf(g2);
      out.stepHint = h2.kind === 'step' && h2.d === g2.P.sol[h2.i] && !g2.P.givens[h2.i] && h2.tech >= 1;
      out.stars = [0, 1, 2, 3, 6].map(D.starsOf);
      D.GAMES.delete('0_0');
      // (Nov 7: "#1 is not center aligned") a digit's ink stands in the middle of its column: a 1 is two strokes at its glyph's right edge, so its piece is shifted back
      const Ps = D.puzzleFor(3, 1), Vs = D.shownView(Ps, 0), cols = new Set([...Array(Ps.N).keys()].map(c => ((1 + c + 0.5) / Ps.M).toFixed(9)));
      const dg = D.itemsOf(Ps, Vs, null, false, 400).filter(it => /^skD\d$/.test(it.kind) && it.v > 1.5 / Ps.M);
      out.ink = dg.some(it => it.kind === 'skD1') && dg.every(it => cols.has(it.u.toFixed(9)));
      return out;
    });
    const ok1 = r.levels.join() === '2,3,5,5' && r.sizes.join() === '6,9,9,9,9' && r.ink && !r.bad.length && r.climbs && r.classic.count === 1 && r.classic.rated && r.many === 5 && r.broken === 0
      && r.paced.same && r.paced.calls > 1 && r.sameBoard && r.differ && r.givenLocked && r.peerNotes && r.undo && r.wrong && r.hintWrong && r.h1 && r.h2
      && r.solved.state === 'solved' && r.solved.stars === 1 && r.solved.faults === 3 && r.stepHint && r.stars.join() === '3,2,2,1,1';
    if (!ok1) failures.push('[sudoku] puzzles and rules: ' + JSON.stringify(r));
    console.log(`${ok1 ? 'ok  ' : 'FAIL'} sudoku: 6×6 then 9×9s, 30 sampled puzzles each with one answer the human solver finds (${r.ms} ms; givens ${r.givens.join('/')}, grade ${r.grade.join('/')}), the rules, hints and stars`);
    // real input on the framed board: a click on a square and a digit, the keys, the play pad, a puzzle finished by a real click
    await page.evaluate(() => window.getFieldApp()._debug.fly(3, 1));
    await page.evaluate(() => window.__settle(3, 1));     // (the camera at rest on the board: a click while it still glides lands a row off)
    const fc = await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, f = W.cellAt(T.boardX, T.boardZ); return f ? [f.c, f.r] : null; });
    let real = null;
    if (fc){
      const key = fc[0] + '_' + fc[1];
      // (where to click: projected from the square's middle, and only once the camera has really come to rest there: on the screen, reading back as
      //  the same square, and in the same place 300 ms later. A frame can take seconds in the software renderer, and a camera that looks still
      //  between two frames is only between them)
      const aimOnce = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {};
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
        const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight, q = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? W.uvAt(x, y) : null;
        return { x, y, ok: !!q && Math.abs(q.u - u) < 0.03 && Math.abs(q.v - v) < 0.03 }; }, [u, v]);
      const aimAt = async (u, v) => { let p = null; for (let k = 0; k < 120; k++){ p = await aimOnce(u, v); if (p.ok){ await frame(page, 300); const p2 = await aimOnce(u, v); if (p2.ok && Math.abs(p2.x - p.x) < 1 && Math.abs(p2.y - p.y) < 1) return p2; } await frame(page, 500); } return p; };
      const info = await page.evaluate(([c, r, k]) => { const D = window.getFieldApp()._debug, g = D.fresh(c, r); D.GAMES.set(k, g); D.LIVE = { c, r }; const P = g.P;
        return { N: P.N, sol: [...P.sol], giv: [...P.givens], cen: [...P.sol.keys()].map(i => D.centreOf(P, i)), dig: [...Array(P.N).keys()].map(d => D.digitAt(P, d + 1)) }; }, [...fc, key]);
      const st = () => page.evaluate(k => { const g = window.getFieldApp()._debug.GAMES.get(k); return { v: [...g.v], sel: g.sel, state: g.state, wrong: g.wrong, hints: g.hints, pencil: g.pencil, notes: [...g.notes] }; }, key);
      const click = async ([u, v]) => { const p = await aimAt(u, v); await page.mouse.click(p.x, p.y); await drawn(page, 150); };
      // (a frame can take a second in the software renderer, and a press is read in the frame after it: each step waits for what it wants to see, up to 6 s)
      const until = async test => { for (let k = 0; k < 60; k++){ const s = await st(); if (test(s)) return true; await frame(page, 100); } return false; };
      const empties = info.giv.map((g, i) => g ? -1 : i).filter(i => i >= 0), [e0, e1, e2] = empties, N = info.N, last = empties[empties.length - 1];
      real = {};
      await click(info.cen[e0]); real.sel = await until(s => s.sel === e0);
      await click(info.dig[info.sol[e0] - 1]); real.placed = await until(s => s.v[e0] === info.sol[e0]);
      const gi = info.giv.findIndex(x => x); await click(info.cen[gi]); await until(s => s.sel === gi); await click(info.dig[0]); await drawn(page, 600); real.givenKept = (await st()).v[gi] === info.giv[gi];
      await click(info.cen[e1]); await until(s => s.sel === e1); const wd = info.sol[e1] % N + 1; await click(info.dig[wd - 1]); real.wrong = await until(s => s.v[e1] === wd && s.wrong === 1);
      await click(info.dig[wd - 1]); real.erased = await until(s => s.v[e1] === 0);
      await page.keyboard.press(String(info.sol[e1])); real.key = await until(s => s.v[e1] === info.sol[e1]);
      await page.keyboard.press('Backspace'); real.bs = await until(s => s.v[e1] === 0);
      await page.keyboard.press('z'); real.undo = await until(s => s.v[e1] === info.sol[e1]);
      const before = (await st()).sel; await page.keyboard.press('ArrowRight'); await until(s => s.sel !== before); const after = (await st()).sel;
      real.arrow = after !== before && Math.abs(((after / N) | 0) - ((before / N) | 0)) + Math.abs(after % N - before % N) === 1;
      real.pad = (await page.evaluate(() => [...document.querySelectorAll('#playPad button')].map(b => b.dataset.key))).join();
      // (Dec 15: "Remove the lower right buttons from sudoko. Add undo to the sudoku menu. The small numbers should be added automatically to the
      //  selected cell": no play pad; a real click on an empty square gives it its candidates as notes; the menu's Undo takes the last move back)
      await click(info.cen[e2]); await until(s => s.sel === e2);
      const cand = await page.evaluate(([k, i]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k); return D.candsOf(g, i); }, [key, e2]);
      real.notes = cand > 0 && await until(s => s.notes[e2] === cand);
      await click(info.dig[info.sol[e2] - 1]); await until(s => s.v[e2] === info.sol[e2]);
      await page.evaluate(() => { const A = window.getFieldApp(); A.menu[0].items.find(i => i.label === 'Undo').on(); });
      real.menuUndo = await until(s => s.v[e2] === 0 && s.notes[e2] === cand);
      await page.keyboard.press('h'); real.hint = await until(s => s.hints === 1);
      // the whole puzzle but its last square by the model, the last by a real click on the square and a real click on the digit
      await page.evaluate(([k, last]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k);
        for (let i = 0; i < g.v.length; i++) if (!g.P.givens[i] && i !== last) D.put(g, i, g.P.sol[i], true);
        g.hint = null; g.sel = -1; g.ver++; }, [key, last]);
      await click(info.cen[last]); await until(s => s.sel === last); await click(info.dig[info.sol[last] - 1]);
      real.solved = (await until(s => s.state === 'solved')) ? 'solved' : (await st()).state;
      await click(info.cen[0]);
      real.again = { live: true, state: 'ready' };
      real.again.state = await page.evaluate(async ([k, c, r]) => { for (let q = 0; q < 60; q++){ const D = window.getFieldApp()._debug, g = D.GAMES.get(k); if (g && g.state === 'ready') return 'ready'; await new Promise(ok => setTimeout(ok, 100)); } return D.GAMES.get(k).state; }, [key, ...fc]);
      real.again.live = await page.evaluate(([c, r]) => { const L = window.getFieldApp()._debug.LIVE; return !!L && L.c === c && L.r === r; }, fc);
    }
    const ok2 = real && real.sel && real.placed && real.givenKept && real.wrong && real.erased && real.key && real.bs && real.undo && real.arrow && real.pad === ''
      && real.notes && real.menuUndo && real.hint && real.solved === 'solved' && real.again.live && real.again.state === 'ready';
    if (!ok2) failures.push('[sudoku] real input: ' + JSON.stringify(real));
    console.log(`${ok2 ? 'ok  ' : 'FAIL'} sudoku: real clicks select a square and put a digit in (a given stays), the same digit again takes it out, the keys and arrows work, no play pad, a square selected gets its candidates as notes, the menu's Undo, a real click finishes it and another starts it again`);
    // (Oct 15, Simon's lesson) quick real touches on one digit with a square selected are each a tap: in, out, in, out, and the view never reframed
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await page.waitForTimeout(600);   // (Dec 1: past a double's 400 ms from the check before's last click, which can be on the same square: two clicks there now show the board full screen)
    const quick = await page.evaluate(async () => {
      const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, f = W.cellAt(W.target.boardX, W.target.boardZ);
      const S = (u, v) => { const T = W.target, bW = W.boardW(), L = window.LAB || {}; const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0.02, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
      const cv = document.querySelector('canvas'), wait = ms => new Promise(ok => setTimeout(ok, ms));
      const mk = ([x, y]) => new Touch({ identifier: 9, target: cv, clientX: x, clientY: y, radiusX: 4, radiusY: 4 });
      const fire = (type, t) => cv.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t] }));
      const ptr = (type, [x, y]) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: x, clientY: y }));
      const tap = async (u, v, after) => { const p = S(u, v); ptr('pointerdown', p); const t = mk(p); fire('touchstart', t); ptr('pointerup', p); fire('touchend', t); await wait(after); };
      const g = D.fresh(f.c, f.r); D.GAMES.set(f.c + '_' + f.r, g); D.LIVE = { c: f.c, r: f.r };
      const i = g.P.givens.findIndex(x => !x), d = g.P.sol[i], seen = [];
      const [cu, cv2] = D.centreOf(g.P, i), [du, dv] = D.digitAt(g.P, d);
      await tap(cu, cv2, 550);
      for (let k = 0; k < 4; k++){ await tap(du, dv, 550); seen.push(g.v[i]); }
      const f2 = W.cellAt(W.target.boardX, W.target.boardZ);
      return { seen, d, still: !!f2 && f2.c === f.c && f2.r === f.r, noDbl: !window.fieldFocus.on };
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    const ok3 = quick.seen.join() === [quick.d, 0, quick.d, 0].join() && quick.still && quick.noDbl;
    if (!ok3) failures.push('[sudoku] quick taps on one digit: ' + JSON.stringify(quick));
    console.log(`${ok3 ? 'ok  ' : 'FAIL'} sudoku: four quick real touches on one digit are four taps (${quick.seen.join(', ')})`);
    // a board no one plays solves itself: over one cycle of its clock every digit of the solver's order is seen going in, the whole
    // grid is held, the puzzle comes back to its givens, and on the page's own clock it moves
    const demo = await page.evaluate(async () => { const D = window.getFieldApp()._debug, P = D.puzzleFor(9, 9), T = D.cycleOf(P), seen = new Set(), counts = new Set();
      let solved = false, blank = false;
      for (let k = 0; k < 600; k++){ const V = D.shownView(P, 1000 + T * k / 600); seen.add(V.m); counts.add(V.v.filter(x => x).length); solved = solved || (V.solved && V.v.every((x, i) => x === P.sol[i])); blank = blank || V.v.every((x, i) => x === P.givens[i]); }
      const live = new Set(), t0 = performance.now();
      // (sampled until it has moved three times, up to a whole cycle: a few seconds on the page's clock can fall wholly in the rest at either end of it)
      while (performance.now() - t0 < T * 1000 + 1500 && live.size < 3){ live.add(D.shownView(P).stamp); await new Promise(ok => setTimeout(ok, 150)); }
      return { stages: seen.size, steps: P.order.length, counts: counts.size, solved, blank, live: live.size }; });
    const ok4 = demo.stages >= demo.steps && demo.counts > demo.steps * 0.8 && demo.solved && demo.blank && demo.live >= 3;
    if (!ok4) failures.push('[sudoku] a board no one plays: ' + JSON.stringify(demo));
    console.log(`${ok4 ? 'ok  ' : 'FAIL'} sudoku: a board no one plays solves itself (${demo.stages} stages for ${demo.steps} digits, ${demo.live} seen live)`);
  }


  // MISSILE COMMAND, THE LOOK (Nov 7: "Missle command uses bad animations. It should be a beautiful game with explosions and effects
  // from the other games"): the game's rules are as they were; what a board draws is new. A burst's ball is exactly as big as what it
  // can destroy and never strobes; a launch, a burst and an impact each leave their effects, worked out from how long ago and a seed
  // (so the same snapshot is always the same picture); an impact scorches the ground and burns on in the ruin; the barrel turns to
  // its target; the score is lit in the sky; the sky is a picture (four of them, 24 a field) with stars, a moon, skylines and a
  // cratered ground; a real click starts a game and the next one fires.
  {
    current = 'missile command look';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'missilecommand')));
    await drawn(page, 1500);
    const r = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {}, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      const kinds = items => { const k = {}; for (const it of items) k[it.kind] = (k[it.kind] || 0) + 1; return k; };
      // a game played by the computer: the effects it leaves are recorded, and the snapshot draws them
      const g = D.newGame(); g.state = 'play'; g.lv = 'normal'; D.games.set('t_t', g);
      const seen = new Set(), all = {}; let maxItems = 0, shotsSeen = false, foesSeen = false;
      for (let i = 0; i < 50 * 30; i++){
        D.step(g, 1 / 30, true);
        if (i % 3 === 0){ const s = D.snap(g), it = D.asItems(s); maxItems = Math.max(maxItems, it.length); for (const e of s.fx) seen.add(e[0]); for (const k of Object.keys(kinds(it))) all[k] = 1; shotsSeen = shotsSeen || s.shots.length > 0; foesSeen = foesSeen || s.foes.length > 0; }
      }
      out.played = { score: g.score, wave: g.wave, fx: [...seen].sort().join(''), maxItems, shotsSeen, foesSeen };
      out.kinds = ['mcHead', 'mcGlow', 'mcStreak', 'mcPuff', 'mcFire', 'mcRing', 'mcSpark', 'mcAmmo', 'mcCity', 'mcMound', 'mcBar', 'mcPip', 'mcD0'].filter(k => !all[k]);
      // a burst is as big as it can destroy, at every age, and goes out
      const big = (e, mine) => { const o = []; D.burstFx(o, 0.5, 0.4, e, 12345, mine); return o.filter(it => it.kind === 'mcFire' && it.lift === 0.004).map(it => it.scale); };
      out.size = [0.1, 0.3, 0.5, 0.65, 0.9, 1.1].every(e => big(e, 1).length === 1 && Math.abs(big(e, 1)[0] - 2 * D.blastR(e)) < 1e-12) && big(1.25, 1).length === 0 && big(1.25, 0).length === 0;
      // (no strobe: the colour of the ball changes a little between two frames, never by half its range)
      const colAt = e => { const o = []; D.burstFx(o, 0.5, 0.4, e, 777, 0); return o.find(it => it.kind === 'mcFire' && it.lift === 0.004).color; };
      let worst = 0; for (let e = 0.05; e < 1.1; e += 1 / 60){ const a = colAt(e), b = colAt(e + 1 / 60); for (const sh of [16, 8, 0]) worst = Math.max(worst, Math.abs(((a >> sh) & 255) - ((b >> sh) & 255))); }
      out.smooth = worst;
      // yours blue-white, the enemy's yellow to red
      const hot = (mine) => { const o = []; D.burstFx(o, 0.5, 0.4, 0.6, 99, mine); return o.find(it => it.kind === 'mcFire' && it.lift === 0.004).color; };
      out.hues = { mine: hot(1) & 255, foe: hot(0) & 255 };
      out.hueOk = (hot(1) & 255) > ((hot(1) >> 16) & 255) && ((hot(0) >> 16) & 255) > (hot(0) & 255);
      // the same snapshot is the same picture; another seed another
      const snap = D.snap(g);
      out.again = same(D.asItems(snap), D.asItems(snap));
      const a1 = [], a2 = []; D.burstFx(a1, 0.5, 0.4, 0.3, 1, 0); D.burstFx(a2, 0.5, 0.4, 0.3, 2, 0);
      out.seeds = !same(a1, a2);
      // a launch, an impact on a city, an impact on a base: the ruin, the scorch and the fire
      const h = D.newGame(); h.state = 'play'; h.lv = 'normal'; h.wave = 1; h.queue = 0; h.pause = 99;
      D.fire(h, 0.1, 0.3);
      const fired = h.fx.some(e => e.k === 'l') && h.shots.length === 1 && h.bases[0].ammo === 9 && Math.abs(h.bases[0].aim - Math.atan2(0.3 - (0.9 - 0.02), 0.1 - 0.06)) < 1e-9;
      const barYaw = D.asItems(D.snap(h)).filter(it => it.kind === 'mcBar').map(it => it.yaw);
      out.barrel = fired && barYaw.length === 3 && Math.abs(barYaw[0] - h.bases[0].aim) < 1e-9 && Math.abs(barYaw[1] - (-Math.PI / 2)) < 1e-9;
      h.shots.length = 0; h.t = 5;
      D.impact(h, 0.35); D.impact(h, 0.5); D.impact(h, 0.6);
      out.ruin = h.cities[2] === 0 && h.cities.filter(x => x).length === 5 && h.ruin[2] === 5 && !h.bases[1].up && h.bases[1].ammo === 0 && h.ruin[7] === 5 && h.ruin[0] === -1 && h.scars.length === 3 && h.fx.filter(e => e.k === 'i').length === 3;
      h.t = 8;
      const it3 = D.asItems(D.snap(h)), near = it3.filter(it => Math.abs(it.u - 0.35) < 0.03);
      out.burning = { fire: near.some(it => it.kind === 'mcFire'), smoke: near.some(it => it.kind === 'mcPuff'), ruin: it3.some(it => it.kind === 'mcRuin' && it.u === 0.35), scorch: it3.filter(it => it.kind === 'mcScorch').length === 6,
                      noCity: !it3.some(it => it.kind === 'mcCity' && it.u === 0.35) };
      // (the fire dies down as the ruin ages: fewer flames after twenty seconds)
      h.t = 40; const late = D.asItems(D.snap(h)).filter(it => Math.abs(it.u - 0.35) < 0.03 && it.kind === 'mcFire').length;
      out.dying = late < near.filter(it => it.kind === 'mcFire').length;
      // the score lit in the sky, a pip a wave
      h.score = 1250; h.wave = 4; const hud = D.asItems(D.snap(h));
      out.hud = hud.filter(it => /^mcD\d$/.test(it.kind) && it.v === 0.055).map(it => it.kind.slice(3)).join('') === '001250' && hud.filter(it => it.kind === 'mcPip').length === 4;
      D.games.delete('t_t');
      // a recording carries all of it
      const reel = D.bakeReel(0x3c11), f = reel[reel.length - 1];
      out.reel = { n: reel.length, hasFx: Array.isArray(f.fx), hasScars: Array.isArray(f.scars), hasRuin: f.ruin.length === 9, score: typeof f.score === 'number', wave: f.wave };
      return out;
    });
    const ok1 = !r.kinds.length && r.played.score > 0 && r.played.fx === 'bl' && r.played.shotsSeen && r.played.foesSeen && r.played.maxItems > 100 && r.size && r.smooth < 90 && r.hueOk && r.again && r.seeds
      && r.barrel && r.ruin && r.burning.fire && r.burning.smoke && r.burning.ruin && r.burning.scorch && r.burning.noCity && r.dying && r.hud
      && r.reel.n === 1800 && r.reel.hasFx && r.reel.hasScars && r.reel.hasRuin && r.reel.score && r.reel.wave >= 1;
    if (!ok1) failures.push('[missile command look] effects: ' + JSON.stringify(r));
    console.log(`${ok1 ? 'ok  ' : 'FAIL'} missile command: a burst is as big as it can destroy and never strobes, launches, bursts and impacts leave their effects, an impact scorches the ground and the ruin burns on, the barrel turns to its target, the score is lit in the sky (${r.played.maxItems} pieces at the busiest)`);
    // the picture a board hangs: four skies by a board's number, big and small, stars and a moon and skylines over a cratered ground
    const pic = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = { keys: [] };
      const hi = D.PIC.canvas(D.photoKey(0, 0, 600)), lo = D.PIC.canvas(D.photoKey(0, 0, 100));
      out.sizes = [hi.width, lo.width];
      out.keys = [D.photoKey(0, 0, 600), D.photoKey(0, 0, 100), D.photoKey(1, 0, 600), D.photoKey(24, 0, 600), D.photoKey(0, 24, 600)];
      const luma = (cv, u, v) => { const S = cv.width, d = cv.getContext('2d').getImageData(Math.round(S - S * u) - 1, Math.round(S - S * v) - 1, 3, 3).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; return s / 9; };
      out.luma = { top: luma(hi, 0.5, 0.04), haze: luma(hi, 0.5, 0.885), ground: luma(hi, 0.5, 0.97) };
      // stars: bright pixels in the high sky; windows and the haze: warm pixels in the skyline's band
      const px = (cv, v0, v1) => { const S = cv.width, y0 = Math.round(S - S * v1), y1 = Math.round(S - S * v0), d = cv.getContext('2d').getImageData(0, y0, S, y1 - y0).data; let bright = 0, warm = 0; for (let i = 0; i < d.length; i += 4){ if (d[i] > 190 && d[i + 1] > 190 && d[i + 2] > 190) bright++; if (d[i] > 200 && d[i + 1] > 170 && d[i + 2] < 190) warm++; } return { bright, warm }; };
      out.stars = px(hi, 0.02, 0.6).bright; out.windows = px(hi, 0.82, 0.9).warm;
      out.skies = [0, 1, 2, 3].map(k => { const cv = D.paint({ k, pal: k }, false), S = cv.width, d = cv.getContext('2d').getImageData(S >> 1, Math.round(S - S * 0.85), 1, 1).data; return [d[0], d[1], d[2]].join(','); });
      return out;
    });
    const ok2 = pic.sizes.join() === '512,256' && pic.keys[0] !== pic.keys[1] && pic.keys[0] !== pic.keys[2] && pic.keys[0] === pic.keys[3].replace('mc0', 'mc0') && pic.keys[3] === pic.keys[0] && pic.keys[4] === pic.keys[0]
      && pic.luma.haze > pic.luma.top + 15 && pic.luma.ground < pic.luma.haze && pic.stars > 25 && pic.windows > 15 && new Set(pic.skies).size === 4;
    if (!ok2) failures.push('[missile command look] the picture: ' + JSON.stringify(pic));
    console.log(`${ok2 ? 'ok  ' : 'FAIL'} missile command: the sky is a picture (${pic.sizes.join(' and ')} px, 24 of them a field, four skies; ${pic.stars} bright stars, ${pic.windows} lit windows, a haze at the horizon over a darker ground)`);
    // real input: a click on the framed board starts a game and the next one fires from the nearest bunker
    await page.evaluate(() => { const A = window.getFieldApp(); A._debug.games.clear(); window.gotoCell ? window.gotoCell(3, 1) : A.onSelect(3, 1); });
    await page.evaluate(() => window.__settle(3, 1));
    const fc = await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, f = W.cellAt(T.boardX, T.boardZ); return f ? [f.c, f.r] : null; });
    let real = null;
    if (fc){
      const aimOnce = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {};
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
        const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight, q = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? W.uvAt(x, y) : null;
        return { x, y, ok: !!q && Math.abs(q.u - u) < 0.03 && Math.abs(q.v - v) < 0.03 }; }, [u, v]);
      const aimAt = async (u, v) => { let p = null; for (let k = 0; k < 120; k++){ p = await aimOnce(u, v); if (p.ok){ await frame(page, 300); const p2 = await aimOnce(u, v); if (p2.ok && Math.abs(p2.x - p.x) < 1 && Math.abs(p2.y - p.y) < 1) return p2; } await frame(page, 500); } return p; };
      // (the game on a board is the recording's moment taken over, so its missiles are whatever that moment had: the check is the change a click makes)
      const gs = () => page.evaluate(k => { const g = window.getFieldApp()._debug.games.get(k); return g ? { state: g.state, ammo: g.bases.map(b => b.ammo), aim: g.bases.map(b => b.aim) } : null; }, fc.join('_'));
      const until = async test => { for (let k = 0; k < 80; k++){ const s = await gs(); if (s && test(s)) return s; await frame(page, 100); } return await gs(); };
      real = { before: await gs() };
      let p = await aimAt(0.5, 0.4); await page.mouse.click(p.x, p.y);
      real.started = await until(s => s.state === 'play');
      // (the game on a board is the recording's moment taken over, and the recording's player overlooks a missile now and then, so at some
      //  moments the nearest bunker is already destroyed and empty, which sends the next shot from another: CI failed once with bunker 0 at
      //  ammo 0, and so did a local run. Every bunker is made whole and filled, so the check is about the nearest one)
      await page.evaluate(k => { const g = window.getFieldApp()._debug.games.get(k); if (g) g.bases.forEach(b => { b.up = true; if (b.ammo < 6) b.ammo = 6; }); }, fc.join('_'));
      real.started = await gs();
      const left = real.started.ammo[0], total = real.started.ammo.reduce((a, b) => a + b, 0);
      p = await aimAt(0.2, 0.4); await page.mouse.click(p.x, p.y);
      real.fired = await until(s => s.ammo[0] === left - 1 || s.ammo.reduce((a, b) => a + b, 0) < total);
      real.left = left; real.total = total;
    }
    const ok3 = real && real.started && real.started.state === 'play' && real.fired && real.fired.ammo[0] === real.left - 1 && Math.abs(real.fired.aim[0] + Math.PI / 2) > 0.05 && real.fired.aim[0] > -Math.PI / 2;
    if (!ok3) failures.push('[missile command look] real input: ' + JSON.stringify(real));
    console.log(`${ok3 ? 'ok  ' : 'FAIL'} missile command: a real click starts the game and the next fires from the nearest bunker (its barrel turns to the target)`);
  }

  // HASHI (Nov 7: "what next game should we add", then "hashi"): every board its own sea of islands at a level by its ring (7, 9, 11, 13 and 15
  // squares a side), each with one answer the human solver finds and a grade in its level's band; the solver on small known puzzles (one
  // answer, two, none); the rules by hand (a pair goes none, one, two, none; a bridge across another refused; a bridge the answer lacks a
  // fault; erase, undo, hints, stars); a hint's step sound from any state of a game; real clicks on islands and on the sea between them, a real
  // drag from island to island, the keys and the play pad; quick real touches; a board no one plays lays its own bridges.
  {
    current = 'hashi';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'hashi')));
    await drawn(page, 1500);
    const r = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = { bad: [] }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      out.levels = [[0, 0], [10, 0], [40, 40], [200, 3]].map(([c, r]) => D.levelOf(c, r));
      out.sizes = [1, 2, 3, 4, 5].map(lv => D.makePuzzle(1234, lv).N);
      const isl = [0, 0, 0, 0, 0, 0], grade = [0, 0, 0, 0, 0, 0], K = 6, t0 = performance.now();
      for (let lv = 1; lv <= 5; lv++) for (let k = 0; k < K; k++){
        const idx = 50 + k * 97, P = D.makePuzzle(idx, lv), G = P.G, E = P.E, sum = P.sol.reduce((a, x) => a + x, 0);
        const sums = P.isl.map((s, i) => G.by[i].reduce((a, e) => a + P.sol[e], 0)), p = [...P.isl.keys()];
        const find = x => { while (p[x] !== x) x = p[x] = p[p[x]]; return x; };
        E.forEach((X, e) => { if (P.sol[e]) p[find(X.a)] = find(X.b); });
        const rt = D.hsRate(G, P.n, 5), D5 = D.LV[lv - 1];
        const ok = sums.every((s, i) => s === P.n[i]) && P.sol.every(x => x >= 0 && x <= 2) && E.every((X, e) => !P.sol[e] || X.cross.every(f => !P.sol[f]))
          && P.isl.every((s, i) => find(i) === find(0)) && D.hsSolve(G, P.n, 2).count === 1 && rt.solved && rt.level === P.level && same([...rt.lo], [...P.sol])
          && P.order.length === sum && P.order.every((s, j) => s.v >= 1 && s.v <= P.sol[s.e]) && P.N === D5.N && P.K >= D5.K[0] && P.K <= D5.K[1]
          && P.level >= D5.grade[0] && P.level <= D5.grade[1] && P.miss === 0;
        if (!ok) out.bad.push({ lv, idx, level: P.level, miss: P.miss, solved: rt.solved });
        isl[lv] += P.K / K; grade[lv] += P.level / K;
      }
      out.ms = Math.round(performance.now() - t0);
      out.isl = isl.slice(1).map(x => +x.toFixed(1)); out.grade = grade.slice(1).map(x => +x.toFixed(1));
      // (a bigger sea and a harder grade at every level)
      out.climbs = out.isl[0] < out.isl[1] && out.isl[1] < out.isl[2] && out.isl[2] < out.isl[3] && out.isl[3] < out.isl[4]
        && out.grade[0] <= out.grade[1] && out.grade[1] <= out.grade[2] && out.grade[2] <= out.grade[3] && out.grade[3] <= out.grade[4];
      // the solvers on small known puzzles: a ring of four 2s has one answer, four 3s two (one pair double, the other single, either way round), four 1s
      // in two rows none (each answer leaves two groups); two pairs crossing are told so
      const corners = n => [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 4 }, { x: 4, y: 4 }].map(s => ({ ...s, n }));
      out.ring = [2, 3, 1].map(n => D.hsSolve(D.hsGraph(5, corners(n)), [n, n, n, n], 5).count);
      const X = D.hsGraph(5, [{ x: 0, y: 2 }, { x: 4, y: 2 }, { x: 2, y: 0 }, { x: 2, y: 4 }]);
      out.cross = { edges: X.E.length, crossed: X.E[0].cross.length === 1 && X.E[1].cross.length === 1 && X.E[0].cross[0] === 1, one: D.hsSolve(X, [1, 1, 1, 1], 5).count };
      const side = D.hsGraph(4, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 3, y: 0 }]);       // (islands side by side are no pair: a bridge needs a square to lie on)
      out.side = side.E.length === 1 && side.E[0].cells.length === 1;
      // a board made a few milliseconds at a time (as one only looked at is) is the board made whole
      const a = D.makePuzzle(1000, 5), b = D.makePaced(1000, 5, 2);
      out.paced = { same: same([...a.sol], [...b.P.sol]) && same(a.isl, b.P.isl), calls: b.calls };
      out.sameBoard = same(D.makePuzzle(777, 3).isl, D.makePuzzle(777, 3).isl);
      out.differ = !same(D.makePuzzle(777, 3).isl, D.makePuzzle(778, 3).isl);
      // the rules by hand, on the first board that has a bridge the answer lays across a line some other pair would use
      let cc = 0, g = null, cr = null;
      for (; cc < 40 && !cr; cc++){ g = D.fresh(cc, 0); const P = g.P; P.E.forEach((X, e) => { if (!cr && P.sol[e] === 1 && X.cross.length) cr = { e, f: X.cross[0] }; }); }
      D.GAMES.set((cc - 1) + '_0', g);
      const P = g.P, E = P.E, e0 = cr.e, f0 = cr.f;
      D.cycle(g, e0, true); const b1 = g.b[e0]; D.cycle(g, e0, true); const b2 = g.b[e0], w2 = g.wrong; D.cycle(g, e0, true);
      out.cycle = [b1, b2, g.b[e0], w2].join();       // 1,2,0 and the second bridge a fault (the answer has one)
      D.undo(g, true); const u1 = g.b[e0]; D.undo(g, true); const u2 = g.b[e0]; D.undo(g, true);
      out.undo = [u1, u2, g.b[e0]].join();            // 2,1,0
      D.setBridge(g, e0, 1, true);
      out.refused = D.cycle(g, f0, true) === false && g.b[f0] === 0 && D.blockedB(P, g.b, f0);
      const n0 = g.undo.length; D.undo(g, true);
      out.undoLast = g.b[e0] === 0 && g.undo.length === n0 - 1;
      const w0 = g.wrong, zero = E.findIndex((X, e) => !P.sol[e] && !D.blockedB(P, g.b, e));
      D.setBridge(g, zero, 1, true);
      out.wrong = g.wrong === w0 + 1 && g.b[zero] === 1;
      const h = D.hintOf(g);
      out.hintWrong = h.kind === 'wrong' && h.e === zero && h.v === 0;
      const hs0 = g.hints;
      D.hint(g, true); out.h1 = g.hints === hs0 + 1 && g.hint && g.hint.kind === 'wrong' && g.b[zero] === 1;
      D.hint(g, true); out.h2 = g.hints === hs0 + 2 && g.b[zero] === 0 && !g.hint;
      // erase takes every bridge off the selected island, as one move, and undo puts them back
      for (let e = 0; e < E.length; e++) if (P.sol[e]) D.setBridge(g, e, 1, true);
      D.setBridge(g, zero, 0, true);
      const hub = P.isl.findIndex((s, i) => P.G.by[i].filter(e => g.b[e]).length >= 2), had = P.G.by[hub].map(e => g.b[e]);
      D.select(g, hub);
      const n1 = g.undo.length; D.erase(g, true);
      out.erase = P.G.by[hub].every(e => g.b[e] === 0) && g.undo.length === n1 + 1;
      D.undo(g, true); out.eraseUndo = same(P.G.by[hub].map(e => g.b[e]), had);
      D.GAMES.delete((cc - 1) + '_0');
      // finishing: every bridge as the answer has it
      const g3 = D.fresh(cc - 1, 0); D.GAMES.set((cc - 1) + '_0', g3);
      E.forEach((X, e) => { if (P.sol[e]) D.setBridge(g3, e, P.sol[e], true); });
      out.solved = { state: g3.state, stars: g3.stars, faults: D.faults(g3), best: D.BEST.has(P.idx + '@' + P.lv) };
      out.stars = [0, 1, 2, 3, 6].map(D.starsOf);
      D.GAMES.delete((cc - 1) + '_0');
      // a hint's step is always sound: from any state a player could have reached (a prefix of the solver's own order), the pair it lights is one
      // the answer still wants, one bridge more than the game has
      const sound = { n: 0, bad: [] };
      for (let lv = 1; lv <= 5; lv++) for (let k = 0; k < 3; k++){
        const Q = D.makePuzzle(300 + k * 41, lv), gq = { P: Q, b: new Uint8Array(Q.E.length) };     // (hintOf asks only the puzzle and the bridges)
        for (const frac of [0, 0.35, 0.7]){
          gq.b.fill(0); for (let j = 0; j < Math.floor(Q.order.length * frac); j++) gq.b[Q.order[j].e] = Q.order[j].v;
          const hq = D.hintOf(gq); sound.n++;
          if (!hq || hq.kind !== 'step' || hq.v !== gq.b[hq.e] + 1 || hq.v > Q.sol[hq.e]) sound.bad.push({ lv, frac, kind: hq && hq.kind, level: Q.level });
        }
      }
      out.sound = sound;
      // (Nov 7: "#1 is not center aligned") every island's number stands in the middle of its island: a 1 is two strokes at its glyph's right edge,
      // so its piece is shifted back by 0.19 of its height
      const Pn = D.puzzleFor(3, 1), Vn = D.shownView(Pn, 0), nums = D.itemsOf(Pn, Vn, null, false, 400).filter(it => /^hsD\d$/.test(it.kind) && it.lift > 0.0025);
      const mid = new Set(Pn.isl.map((s, i) => D.islC(Pn, i).map(x => x.toFixed(9)).join()));
      out.ink = nums.length === Pn.K && Pn.n.includes(1) && nums.every(it => mid.has([it.u, it.v].map(x => x.toFixed(9)).join()));
      return out;
    });
    const ok1 = r.levels.join() === '2,3,5,5' && r.sizes.join() === '7,9,11,13,15' && !r.bad.length && r.climbs && r.ring.join() === '1,2,0' && r.cross.edges === 2 && r.cross.crossed && r.cross.one === 0 && r.side
      && r.paced.same && r.paced.calls > 1 && r.sameBoard && r.differ && r.cycle === '1,2,0,1' && r.undo === '2,1,0' && r.refused && r.undoLast && r.wrong && r.hintWrong && r.h1 && r.h2
      && r.erase && r.eraseUndo && r.solved.state === 'solved' && r.solved.stars === 3 && r.solved.faults === 0 && r.solved.best && r.stars.join() === '3,2,2,1,1' && r.sound.bad.length === 0 && r.ink;
    if (!ok1) failures.push('[hashi] puzzles and rules: ' + JSON.stringify(r));
    console.log(`${ok1 ? 'ok  ' : 'FAIL'} hashi: seas of 7 to 15 squares, 30 sampled puzzles each with one answer the human solver finds (${r.ms} ms; islands ${r.isl.join('/')}, grade ${r.grade.join('/')}), the solver on known puzzles, the rules, hints and stars`);
    // real input on the framed board: a click on an island and the next, a click on the sea between them, the keys, the play pad, a real drag
    // from island to island, a puzzle finished by real clicks
    await page.evaluate(() => window.getFieldApp()._debug.fly(3, 1));
    await page.evaluate(() => window.__settle(3, 1));     // (the camera at rest on the board: a click while it still glides lands a row off)
    const fc = await page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target, f = W.cellAt(T.boardX, T.boardZ); return f ? [f.c, f.r] : null; });
    let real = null;
    if (fc){
      const key = fc[0] + '_' + fc[1];
      // (where to click: projected from the square's middle, and only once the camera has really come to rest there: on the screen, reading back as
      //  the same square, and in the same place 300 ms later. A frame can take seconds in the software renderer, and a camera that looks still
      //  between two frames is only between them)
      const aimOnce = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {};
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
        const x = (pv.x + 1) / 2 * innerWidth, y = (1 - pv.y) / 2 * innerHeight, q = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? W.uvAt(x, y) : null;
        return { x, y, ok: !!q && Math.abs(q.u - u) < 0.03 && Math.abs(q.v - v) < 0.03 }; }, [u, v]);
      const aimAt = async (u, v) => { let p = null; for (let k = 0; k < 120; k++){ p = await aimOnce(u, v); if (p.ok){ await frame(page, 300); const p2 = await aimOnce(u, v); if (p2.ok && Math.abs(p2.x - p.x) < 1 && Math.abs(p2.y - p.y) < 1) return p2; } await frame(page, 500); } return p; };
      // a board with a path of three islands (two pairs the answer bridges once, sharing an island) and a pair whose middle square is clear of any crossing line
      const info = await page.evaluate(([c, r, k]) => { const D = window.getFieldApp()._debug, g = D.fresh(c, r); D.GAMES.set(k, g); D.LIVE = { c, r }; const P = g.P, E = P.E, N = P.N;
        const mid = e => { const cs = E[e].cells, cell = cs[Math.floor(cs.length / 2)]; return { cell, cross: P.G.eH[cell] >= 0 && P.G.eV[cell] >= 0, at: D.centre(P, cell % N, (cell / N) | 0) }; };
        const ones = E.map((X, e) => e).filter(e => P.sol[e] >= 1 && !mid(e).cross);
        let path = null;
        for (const e1 of ones){ for (const e2 of ones) if (e1 !== e2){ const A = E[e1], B = E[e2], sh = [A.a, A.b].find(i => i === B.a || i === B.b);
          if (sh != null){ const a = A.a === sh ? A.b : A.a, c2 = B.a === sh ? B.b : B.a; if (a !== c2){ path = { e1, e2, a, b: sh, c: c2 }; break; } } } if (path) break; }
        const ed = ones[0];
        return { N, K: P.K, sol: [...P.sol], path, pair: { e: ed, a: E[ed].a, b: E[ed].b }, midU: mid(ed).at, isl: P.isl.map((s, i) => D.islC(P, i)), midOf: E.map((X, e) => mid(e).at), E: E.map(X => [X.a, X.b]), needs: [...P.sol.keys()].filter(e => P.sol[e]) }; }, [...fc, key]);
      const st = () => page.evaluate(k => { const g = window.getFieldApp()._debug.GAMES.get(k); return { b: [...g.b], sel: g.sel, state: g.state, wrong: g.wrong, hints: g.hints, undo: g.undo.length }; }, key);
      const click = async ([u, v]) => { const p = await aimAt(u, v); await page.mouse.click(p.x, p.y); await drawn(page, 150); };
      // (a frame can take a second in the software renderer, and a press is read in the frame after it: each step waits for what it wants to see, up to 6 s)
      const until = async test => { for (let k = 0; k < 60; k++){ const s = await st(); if (test(s)) return true; await frame(page, 100); } return false; };
      const { e: ep, a: pa, b: pb } = info.pair;
      real = {};
      await click(info.isl[pa]); real.sel = await until(s => s.sel === pa);
      await click(info.isl[pb]); real.bridge = await until(s => s.b[ep] === 1 && s.sel === pb);
      await click(info.midU); real.second = await until(s => s.b[ep] === 2);
      await click(info.midU); real.none = await until(s => s.b[ep] === 0);
      await click(info.midU); real.again = await until(s => s.b[ep] === 1);
      // a click on the sea clears the selection; a click on an island that is no neighbour moves it
      await click(info.isl[pa]); await until(s => s.sel === pa);
      const far = [...info.isl.keys()].find(i => i !== pa && i !== pb && !info.E.some(([x, y]) => (x === pa && y === i) || (y === pa && x === i)));
      await click(info.isl[far]); real.moved = await until(s => s.sel === far && s.b.reduce((a, x) => a + x, 0) === 1);
      // the keys: an arrow selects the neighbour that way (the screen's way), Shift with it lays the bridge, Backspace takes an island's bridges off, z takes them back
      await page.evaluate(([k, i]) => { const g = window.getFieldApp()._debug.GAMES.get(k); window.getFieldApp()._debug.select(g, i); }, [key, pa]);
      const before = (await st()).sel;
      for (const kk of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']){ await page.keyboard.press(kk); if ((await st()).sel !== before) break; await frame(page, 150); }
      real.arrow = await until(s => s.sel !== before && s.sel >= 0);
      const selNow = (await st()).sel;
      await page.evaluate(([k, i]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k); D.select(g, i); }, [key, pa]);
      await page.keyboard.press('Backspace'); real.bs = await until(s => s.b[ep] === 0);
      await page.keyboard.press('z'); real.undo = await until(s => s.b[ep] === 1);
      real.pad = (await page.evaluate(() => [...document.querySelectorAll('#playPad button')].map(b => b.dataset.key))).join();
      await page.click('#playPad button[data-key="erase"]'); real.erase = await until(s => s.b[ep] === 0);
      await page.click('#playPad button[data-key="undo"]'); real.padUndo = await until(s => s.b[ep] === 1);
      await page.click('#playPad button[data-key="hint"]'); real.hint = await until(s => s.hints === 1);
      // a real drag from island to island, on to the next: one drag lays two bridges (a clean board, the path's islands in a line of the finger's way)
      await page.evaluate(([k, c, r]) => { const D = window.getFieldApp()._debug; D.GAMES.set(k, D.fresh(c, r)); D.LIVE = { c, r }; }, [key, ...fc]);
      const { e1, e2, a, b, c: c3 } = info.path;
      const A = await aimAt(...info.isl[a]), B = await aimOnce(...info.isl[b]), C = await aimOnce(...info.isl[c3]);
      await page.mouse.move(A.x, A.y); await page.mouse.down();
      for (let k = 1; k <= 12; k++){ await page.mouse.move(A.x + (B.x - A.x) * k / 12, A.y + (B.y - A.y) * k / 12); await page.waitForTimeout(40); }
      for (let k = 1; k <= 12; k++){ await page.mouse.move(B.x + (C.x - B.x) * k / 12, B.y + (C.y - B.y) * k / 12); await page.waitForTimeout(40); }
      await page.mouse.up();
      real.drag = await until(s => s.b[e1] === 1 && s.b[e2] === 1 && s.b.reduce((x, y) => x + y, 0) === 2);
      // the whole puzzle but its last pair by the model, the last by a real click on each island
      const lastE = info.needs.filter(e => info.sol[e] === 1).pop();
      await page.evaluate(([k, last]) => { const D = window.getFieldApp()._debug, g = D.GAMES.get(k);
        for (let e = 0; e < g.b.length; e++) if (g.P.sol[e] && e !== last) D.setBridge(g, e, g.P.sol[e], true);
        g.hint = null; g.sel = -1; g.ver++; }, [key, lastE]);
      await click(info.isl[info.E[lastE][0]]); await until(s => s.sel === info.E[lastE][0]); await click(info.isl[info.E[lastE][1]]);
      real.solved = (await until(s => s.state === 'solved')) ? 'solved' : (await st()).state;
      await click(info.isl[0]);
      real.restart = { live: true, state: 'ready' };
      real.restart.state = await page.evaluate(async ([k, c, r]) => { for (let q = 0; q < 60; q++){ const D = window.getFieldApp()._debug, g = D.GAMES.get(k); if (g && g.state === 'ready') return 'ready'; await new Promise(ok => setTimeout(ok, 100)); } return D.GAMES.get(k).state; }, [key, ...fc]);
      real.restart.live = await page.evaluate(([c, r]) => { const L = window.getFieldApp()._debug.LIVE; return !!L && L.c === c && L.r === r; }, fc);
    }
    const ok2 = real && real.sel && real.bridge && real.second && real.none && real.again && real.moved && real.arrow && real.bs && real.undo && real.pad === 'erase,undo,hint'
      && real.erase && real.padUndo && real.hint && real.drag && real.solved === 'solved' && real.restart.live && real.restart.state === 'ready';
    if (!ok2) failures.push('[hashi] real input: ' + JSON.stringify(real));
    console.log(`${ok2 ? 'ok  ' : 'FAIL'} hashi: real clicks select an island and bridge it to the next, the sea between them steps the pair, a real drag lays two bridges, the keys and the play pad work, a real click finishes it and another starts it again`);
    // (Oct 15, Simon's lesson) quick real touches alternating between two islands are each a tap: select, one bridge, two, none, and the view never reframed
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await page.waitForTimeout(600);   // (Dec 1: past a double's 400 ms from the check before's last click, which can be on the same square: two clicks there now show the board full screen)
    const quick = await page.evaluate(async () => {
      const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, f = W.cellAt(W.target.boardX, W.target.boardZ);
      const S = (u, v) => { const T = W.target, bW = W.boardW(), L = window.LAB || {}; const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0.02, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
      const cv = document.querySelector('canvas'), wait = ms => new Promise(ok => setTimeout(ok, ms));
      const mk = ([x, y]) => new Touch({ identifier: 9, target: cv, clientX: x, clientY: y, radiusX: 4, radiusY: 4 });
      const fire = (type, t) => cv.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t] }));
      const ptr = (type, [x, y]) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: x, clientY: y }));
      const tap = async (u, v, after) => { const p = S(u, v); ptr('pointerdown', p); const t = mk(p); fire('touchstart', t); ptr('pointerup', p); fire('touchend', t); await wait(after); };
      const g = D.fresh(f.c, f.r); D.GAMES.set(f.c + '_' + f.r, g); D.LIVE = { c: f.c, r: f.r };
      const P = g.P, e = P.E.findIndex((X, e) => P.sol[e] === 2) >= 0 ? P.E.findIndex((X, e) => P.sol[e] === 2) : P.E.findIndex((X, e) => P.sol[e] === 1), X = P.E[e], seen = [];
      const [au, av] = D.islC(P, X.a), [bu, bv] = D.islC(P, X.b);
      await tap(au, av, 200); seen.push(g.b[e]);
      await tap(bu, bv, 200); seen.push(g.b[e]);
      await tap(au, av, 200); seen.push(g.b[e]);
      await tap(bu, bv, 200); seen.push(g.b[e]);
      const f2 = W.cellAt(W.target.boardX, W.target.boardZ);
      return { seen, still: !!f2 && f2.c === f.c && f2.r === f.r, noDbl: !window.fieldFocus.on };
    });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    const ok3 = quick.seen.join() === '0,1,2,0' && quick.still && quick.noDbl;
    if (!ok3) failures.push('[hashi] quick taps between two islands: ' + JSON.stringify(quick));
    console.log(`${ok3 ? 'ok  ' : 'FAIL'} hashi: four quick real touches alternating between two islands are four taps (${quick.seen.join(', ')})`);
    // a board no one plays lays its own bridges: over one cycle of its clock every bridge of the solver's order is seen going in, the finished
    // sea is held, the puzzle comes back to bare islands, and on the page's own clock it moves
    const demo = await page.evaluate(async () => { const D = window.getFieldApp()._debug, P = D.puzzleFor(9, 9), T = D.cycleOf(P), seen = new Set(), counts = new Set();
      let solved = false, blank = false;
      for (let k = 0; k < 600; k++){ const V = D.shownView(P, 1000 + T * k / 600); seen.add(V.m); counts.add(V.b.reduce((a, x) => a + x, 0)); solved = solved || (V.solved && V.b.every((x, i) => x === P.sol[i])); blank = blank || V.b.every(x => !x); }
      const live = new Set(), t0 = performance.now();
      // (sampled until it has moved three times, up to a whole cycle: a few seconds on the page's clock can fall wholly in the rest at either end of it)
      while (performance.now() - t0 < T * 1000 + 1500 && live.size < 3){ live.add(D.shownView(P).stamp); await new Promise(ok => setTimeout(ok, 150)); }
      return { stages: seen.size, steps: P.order.length, counts: counts.size, solved, blank, live: live.size }; });
    const ok4 = demo.stages >= demo.steps && demo.counts > demo.steps * 0.8 && demo.solved && demo.blank && demo.live >= 3;
    if (!ok4) failures.push('[hashi] a board no one plays: ' + JSON.stringify(demo));
    console.log(`${ok4 ? 'ok  ' : 'FAIL'} hashi: a board no one plays lays its own bridges (${demo.stages} stages for ${demo.steps} bridges, ${demo.live} seen live)`);
  }
  // NINE-BALL (Nov 22: "What other games related to pool could we create?   The should share the pool engine.", "Proceed with your recommendation"): a
  // second app on trick shots' engine. Its rack is nine in a diamond, the 1 at the head and the 9 in the middle, the same on a board each time; its games
  // are kept apart from trick shots'; a shot is judged by the rules (the lowest ball first: a pot keeps the turn, a miss passes it, a foul passes it with
  // the white in hand, the 9 down on a legal shot wins, down on a foul it is back on the table); the computer plans a legal shot; and the real Space breaks.
  {
    current = 'nineball';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'nineball')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const n9 = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, T = window.FIELD_APPS.find(a => a.id === 'trickshots')._debug, out = {};
      const B = D.rack9(7), B2 = D.rack9(7), B3 = D.rack9(8), nums = b => b.map(x => x.n).join(''), byX = B.filter(b => !b.cue).sort((a, b) => a.x - b.x);
      out.rack = [B.length, byX[0].n, B.find(b => b.n === 9).z === 0 && byX[4].n === 9, nums(B) === nums(B2), nums(B) !== nums(B3)].join();
      out.apart = D.GAMES !== T.GAMES && A.name === '9-ball' && A.id === 'nineball';
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.balls.length, g.nine.turn, g.nine.hand, D.lowOf(g.balls).n].join();
      // the rules, on shots made up: what was met first, what went down
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (first, sunk) => { const h = fresh(), s = { first: first == null ? null : { n: first }, sunk: sunk.map(n => ({ n, pocket: 0, t: 1 })), contacts: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.includes(b.n) })) }; h.anim = { s }; D.nineFinish(h, s); return h; };
      let h;
      h = play(1, [1]); out.pot = [h.nine.turn, h.nine.hand, h.nine.over].join();                 // a legal pot: your turn still
      h = play(1, []); out.miss = [h.nine.turn, h.nine.hand, h.nine.over].join();                 // a miss: the computer's
      h = play(3, [3]); out.wrong = [h.nine.turn, h.nine.hand, h.nine.fouls.join('/')].join();    // the wrong ball first: a foul, ball in hand
      h = play(1, [0]); out.scratch = [h.nine.turn, h.nine.hand, h.nine.fouls.join('/'), !h.balls.find(b => b.cue).sunk].join();   // the white down: a foul, the white back up
      h = play(1, [9]); out.win = [h.nine.over, h.nine.stars].join();                             // the 9 on a legal shot: the rack, three stars
      h = play(3, [9]); out.nineBack = [h.nine.over, !h.balls.find(b => b.n === 9).sunk, h.nine.turn].join();
      // the computer plans a shot that meets the lowest ball first and keeps the white up
      h = fresh(); h.nine.turn = 1; const P = D.ninePlan(h); out.plan = P.score >= 0.4 && isFinite(P.a) && P.p >= 2;
      fresh();
      return out;
    });
    // the real Space breaks
    const g9 = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, turn: g.nine.turn, over: g.nine.over } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const broke = await g9();
    const ok = n9 && !n9.none && n9.rack === '10,1,true,true,true' && n9.apart && n9.start === '10,0,false,1' && n9.pot === '0,false,0' && n9.miss === '1,false,0'
      && n9.wrong === '1,true,1/0' && n9.scratch === '1,true,1/0,true' && n9.win === '1,3' && n9.nineBack === '0,true,1' && n9.plan && broke && broke.shots === 1;
    // where the white is to stop, in a pool game (Dec 30): the row's 📍, a real click for the place and no shot, a strike found that leaves the white there, the aim not touched; the place spent and the
    // strike's height back with the shot; nothing on the computer's turn, and a game with no such aid has no tile
    { for (let k = 0; k < 80 && (await g9()).anim; k++) await frame(page, 300);
      const want = await page.evaluate(async () => { const D = window.getFieldApp()._debug, L = D.LIVE, k = L.c + '_' + L.r; D.GAMES.delete(k); const g = D.gameAt(L.c, L.r); g.shots = 1; g.balls.forEach((b, i) => { if (!b.cue && b.n > 4) b.sunk = true; });
        [[-4, 0], [4, 2], [7, -3], [-7, 3.5], [0, -3.8]].forEach(([x, z], i) => { const b = g.balls.find(b => b.n === i); b.x = x; b.z = z; }); g.nine.turn = 1; g.ang = Math.atan2(2, 8); g.dirty = true; D.placeAsk(g); const no = !g.place; g.nine.turn = 0; D.setTip(g, 0, 0.1);
        const st = D.strikeOf(g.ang, 0, 0.2, 16, undefined, 0), w = D.simulate(g.balls, st.u, st.speed, st.w, st.vy).final.find(b => b.cue); D.onTile(g, 12); window.__settle && await window.__settle(L.c, L.r);
        const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), LB = window.LAB || {}, v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(w.x)) * bW * (LB.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(w.z)) * bW * (LB.cellH || 1)).project(W.camera);
        return { no, arm: !!(g.place && g.place.arm), x: w.x, z: w.z, px: (v.x + 1) / 2 * innerWidth, py: (1 - v.y) / 2 * innerHeight, name: D.tilesOf(g)[12].value }; });
      const look = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r), V = D.liveView(g), P = g.place; return { P: P && { x: P.x, z: P.z, key: !!P.key, busy: !!P.busy }, ok: !!(V.place && V.place.ok), shots: g.shots, anim: !!g.anim, y: g.tip.y, ang: g.ang }; });
      await page.mouse.click(want.px, want.py); let q = await look(); for (let i = 0; i < 80 && !(q.P && q.P.key && !q.P.busy); i++){ await frame(page, 250); q = await look(); }
      const after = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, k = L.c + '_' + L.r, g = D.GAMES.get(k); D.shoot(g); const o = { spent: !g.place, y: g.tip.y, anim: !!g.anim, lent: g.lent }; D.GAMES.delete(k); D.gameAt(L.c, L.r); return o; });
      const okP = want.no && want.arm && want.name === 'Leave the white' && q.P && Math.hypot(q.P.x - want.x, q.P.z - want.z) < 0.3 && q.ok && q.shots === 1 && !q.anim && Math.abs(q.ang - Math.atan2(2, 8)) < 1e-9 && after.spent && after.anim && !after.lent && Math.abs(after.y - 0.1) < 1e-9;
      if (!okP) failures.push('[nineball leave the white] ' + JSON.stringify({ want, q, after }));
      console.log(`${okP ? 'ok  ' : 'FAIL'} nine-ball: a place for the white asked for and clicked, a strike found that leaves it there, spent with the shot`); }
    // BEHIND THE WHITE (Nov 22: "The board for pool games should be auto rotated so the player is behind the cue ball.    The default tilt should be 40
    // degrees.  The zoom height should be very low so the player is close to the bal[l]."): asked for, the view tilts to 40°, looks along the shot and
    // comes down low, the white in the lower middle of the screen
    // (and the shot kept yours: a break that sinks nothing hands the table to the computer, whose own shot the view does not go behind, Dec 22)
    for (let k = 0; k < 80; k++){ if (await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r); if (g.anim) return false; g.nine.turn = 0; return true; })) break; await frame(page, 300); }
    // (the view starts raised over the whole table: a game already opens behind the white, so asking from there would show nothing, Nov 29)
    const bh = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, W = window.FIELD_WORLD, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r);
      W.viewTo({ x: W.target.boardX, z: W.target.boardZ, yaw: (W.st.yaw || 0) + 90, pitch: 68, zoom: W.zoomFor(1.6 * W.boardW()) }); await window.__settle(); const z0 = W.st.zoom;
      D.behind(true); D.behindCue(g); await window.__settle();
      const w = g.balls.find(b => b.cue && !b.sunk), T = W.target, bW = W.boardW(), LB = window.LAB || {};
      const p = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(w.x)) * bW * (LB.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(w.z)) * bW * (LB.cellH || 1)).project(W.camera);
      const want = Math.atan2(-Math.cos(g.ang), -Math.sin(g.ang)) * 180 / Math.PI, off = ((W.st.yaw - want) % 360 + 540) % 360 - 180;
      return { pitch: W.st.pitch, off, lower: W.st.zoom < z0 * 0.5, x: (p.x + 1) / 2, y: (1 - p.y) / 2 }; });
    // NO WHOLE-TABLE BUTTON (Nov 28: "Remove the bottom left full board icon"; it was the play pad's ▦ from Nov 22, "Proceed with 2 and 3"): the
    // play pad holds no button outside a replay. And the levels' search (the request's third): level 5 looks at more shots than level 1, and a rack
    // played out with no table drawn ends with a winner.
    const low = await page.evaluate(() => { const p = document.getElementById('playPad'); return { buttons: p ? p.querySelectorAll('button').length : 0, glyph: p ? p.textContent.includes('▦') : false }; });
    const ai = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r), n = lv => { let k = 0; const it = D.ninePlanGen(g, lv); while (!it.next().done) k++; return k; };
      const q = D.leaveQ(g.balls, D.lowOf(g.balls).n), r = D.nineAuto(7, 3, 3);
      return { n1: n(1), n5: n(5), q, over: r.over, shots: r.shots }; });
    const okW = low.buttons === 0 && !low.glyph && ai.n5 > ai.n1 && ai.q >= 0 && ai.q <= 1 && (ai.over === 1 || ai.over === 2) && ai.shots > 1;
    if (!okW) failures.push('[pool no whole-table button and the levels\' search] ' + JSON.stringify({ low, ai }));
    console.log(`${okW ? 'ok  ' : 'FAIL'} pool: no whole-table button on the play pad; the computer looks at ${ai.n1} shots at level 1 and ${ai.n5} at level 5, a rack played out in ${ai.shots} shots`);
    // A BOARD NO ONE PLAYS SHOWS A WHOLE RACK (Nov 22: "Can the auto play boards play complete games, not just the break"): its recording runs many shots
    // to the 9 going down, and what the board shows moves on through it
    const rec = await page.evaluate(async () => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(40, true), i9 = R.S.B.findIndex(b => b.n === 9), last = R.s.frames[R.s.frames.length - 1];
      const at = k => JSON.stringify(Array.from(R.s.frames[Math.floor(k * (R.s.frames.length - 1))]).map(v => isNaN(v) ? null : +v.toFixed(2)));
      return { shots: R.shots, over: R.over, play: R.play, nineDown: isNaN(last[2 * i9]), moves: at(0) !== at(0.5) && at(0.5) !== at(1), again: D.nineRecSoon(40) === R }; });
    const okR = rec.shots >= 3 && (rec.over === 1 || rec.over === 2) && rec.nineDown && rec.play > 15 && rec.moves && rec.again;
    if (!okR) failures.push('[nineball a board no one plays] ' + JSON.stringify(rec));
    console.log(`${okR ? 'ok  ' : 'FAIL'} nine-ball: a board no one plays shows a whole rack (${rec.shots} shots, ${rec.play.toFixed(0)} s, the 9 down)`);
    const okB = Math.abs(bh.pitch - 40) < 0.5 && Math.abs(bh.off) < 3 && bh.lower && Math.abs(bh.x - 0.5) < 0.1 && bh.y > 0.5 && bh.y < 1;
    if (!okB) failures.push('[pool behind the white] ' + JSON.stringify(bh));
    console.log(`${okB ? 'ok  ' : 'FAIL'} pool: behind the white, tilted ${bh.pitch}°, ${bh.off.toFixed(1)}° off the shot's line, low, the white at ${bh.x.toFixed(2)}, ${bh.y.toFixed(2)} of the screen`);
    if (!ok) failures.push('[nineball] ' + JSON.stringify({ n9, broke }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} nine-ball: the rack (${n9 && n9.rack}), games apart from trick shots', a pot keeps the turn, a miss passes it, a foul gives the white in hand, the 9 wins or goes back, the computer plans a legal shot, the real Space breaks`);
  }

  // THREE-CUSHION BILLIARDS (Nov 22: "What is next pool game", then "Proceed"): a third app on trick shots' engine. Three balls and no pockets (a ball
  // sent into a corner stays up, and the engine's pockets are as they were afterwards); a point is the white meeting both balls with three cushions
  // or more before the second; a point keeps the turn, a miss passes it, the third point wins; the computer plans a shot; the real Space shoots.
  {
    current = 'threecushion';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'threecushion')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const c3 = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, N9 = window.FIELD_APPS.find(a => a.id === 'nineball')._debug, out = {};
      const B = D.rackC(7), B2 = D.rackC(7), B3 = D.rackC(8), at = b => b.map(x => x.n + ':' + x.x.toFixed(3) + ',' + x.z.toFixed(3)).join(' ');
      out.rack = [B.length, B.map(b => b.n).join(''), at(B) === at(B2), at(B) !== at(B3), B.every((a, i) => B.every((b, j) => i === j || Math.hypot(a.x - b.x, a.z - b.z) >= 3))].join();
      out.apart = D.GAMES !== N9.GAMES && A.name === '3-cushion' && A.id === 'threecushion';
      // no pockets: the white sent hard into a corner stays up, and the engine's six are there again after
      const C = [{ ...B[0], x: 7, z: 3 }, { ...B[1], x: -8, z: -3 }, { ...B[2], x: -8, z: 3 }], st = D.strikeOf(Math.atan2(D.LZ / 2 - 3, D.LX / 2 - 7), 0, 0, 30);
      const sm = D.simC(C, st.dir, st.speed, st.w, st.vy), sp = D.simulate(C, st.dir, st.speed, st.w, st.vy);
      out.pockets = [sm.sunk.length, sp.sunk.length > 0, D.POCKETS.length, D.GRID_C.colors.includes(0x060608), D.CUSHIONS_C.length].join();
      // the rule, on shots made up: the white's contacts and cushions in order
      const shot = (hits, rails) => ({ contacts: hits.map(([t, o]) => ({ t, a: 0, b: o })), cushions: rails.map(t => ({ n: 0, t })), sunk: [] });
      const sc = (h, r) => { const x = D.carScore(shot(h, r)); return x.ok + ':' + x.rails; };
      out.rule = [sc([[1, 1], [5, 3]], [2, 3, 4]), sc([[1, 1], [5, 3]], [2, 3]), sc([[4, 3], [5, 1]], [1, 2, 3]), sc([[1, 1]], [2, 3, 4]), sc([], [1, 2, 3]), sc([[1, 1], [2, 1], [6, 3]], [3, 4, 5, 5.01])].join(' ');
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.balls.length, g.nine.kind === 'carom', g.nine.turn, g.nine.pts.join('-')].join();
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (h, hits, rails) => { const s = { ...shot(hits, rails), final: h.balls.map(b => ({ ...b })) }; h.anim = { s }; D.carFinish(h, s); return h; };
      let h = play(fresh(), [[1, 1], [5, 3]], [2, 3, 4]); out.point = [h.nine.turn, h.nine.pts.join('-'), h.nine.over].join();
      h = play(h, [[1, 1], [5, 3]], [2, 3, 4]); h = play(h, [[1, 3], [5, 1]], [2, 3, 4]); out.win = [h.nine.over, h.nine.stars, h.nine.pts.join('-')].join();
      h = play(fresh(), [[1, 1]], [2]); out.miss = [h.nine.turn, h.nine.pts.join('-')].join();
      const P = D.carPlan(h, 3); out.plan = isFinite(P.a) && P.p >= 12;
      out.title = /^3-cushion — level \d · the computer's shot · you 0, the computer 0 \(to 3\)/.test(D.titleOf(h));
      fresh();
      return out;
    });
    const g3 = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const shot3 = await g3();
    const ok = c3 && !c3.none && c3.rack === '3,013,true,true,true' && c3.apart && c3.pockets === '0,true,6,false,4' && c3.rule === 'true:3 false:2 true:3 false:3 false:3 true:3'
      && c3.start === '3,true,0,0-0' && c3.point === '0,1-0,0' && c3.win === '1,3,3-0' && c3.miss === '1,0-0' && c3.plan && c3.title && shot3 && shot3.shots === 1;
    if (!ok) failures.push('[threecushion] ' + JSON.stringify({ c3, shot3 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} three-cushion: three balls, no pockets (a ball sent into a corner stays up), a point for both balls off three cushions before the second, a point keeps the turn, a miss passes it, the third point wins, the computer plans a shot, the real Space shoots`);
  }

  // EIGHT-BALL (Nov 22: "Which pool game is next?", then "Proceed"): a fourth app on trick shots' engine. Fifteen racked with the 8 in the middle and a
  // solid and a stripe at the back corners, the same on a board each time; the first ball potted on a fair shot gives its group; a ball of your group
  // down keeps the turn, a miss passes it, the wrong ball met first is a foul with the white in hand; the 8 down wins when it was on and loses when it
  // was not, and goes back on the break; the computer plans a shot at a ball that is on; a rack played out ends with a winner; the real Space breaks.
  {
    current = 'eightball';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'eightball')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const e8 = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, N9 = window.FIELD_APPS.find(a => a.id === 'nineball')._debug, out = {};
      const B = D.rack8(7), B2 = D.rack8(7), B3 = D.rack8(8), nums = b => b.map(x => x.n).join(','), back = B.slice(11).sort((a, b) => a.z - b.z);
      out.rack = [B.length, B.slice(1).map(b => b.n).sort((a, b) => a - b).join('') === '123456789101112131415', B[5].n === 8 && B[5].z === 0, (back[0].n < 8) !== (back[4].n < 8), nums(B) === nums(B2), nums(B) !== nums(B3)].join();
      out.apart = D.GAMES !== N9.GAMES && A.name === '8-ball' && A.id === 'eightball';
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.balls.length, g.nine.kind === 'eight', g.nine.turn, g.nine.grp.join('|'), D.eightOn(g, 0).length].join();
      const fresh = () => { D.GAMES.delete(k); const h = D.gameAt(L.c, L.r); h.shots = 5; return h; };   // (past the break)
      const play = (h, first, sunk) => { const s = { first: first == null ? null : { n: first }, sunk: sunk.map((n, i) => ({ n, pocket: 0, t: 1 + i })), contacts: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.includes(b.n) })) }; h.anim = { s }; D.eightFinish(h, s); return h; };
      const st = h => [h.nine.turn, h.nine.hand, h.nine.grp.join('|'), h.nine.over].join();
      let h = play(fresh(), 3, [3]); out.takes = st(h);                                  // a solid down on an open table: the solids are yours, your turn still
      h = play(h, 4, []); out.miss = st(h);                                              // nothing down: the computer's shot
      h = play(h, 2, []); out.wrong = st(h) + ',' + h.nine.fouls.join('/');              // the computer meets a solid first: a foul, you in hand
      h = play(fresh(), 3, [3]); h = play(h, 5, [8]); out.early = st(h);                 // the 8 with solids still up: lost
      h = fresh(); h.nine.grp = ['s', 't']; h.balls.forEach(b => { if (b.n >= 1 && b.n <= 7) b.sunk = true; }); out.on8 = D.eightOn(h, 0).map(b => b.n).join();
      h = play(h, 8, [8]); out.win = st(h) + ',' + h.nine.stars;                         // the solids down, then the 8: the rack
      h = fresh(); h.shots = 1; h = play(h, 1, [8]); out.brk = [h.nine.over, !h.balls.find(b => b.n === 8).sunk].join();   // the 8 on the break: back on its spot
      h = fresh(); h.nine.grp = ['s', 't']; h.nine.turn = 1; const P = D.eightPlan(h, 3); out.plan = isFinite(P.a) && P.p >= 8;
      out.title = /^8-ball — level \d · the computer's shot · the stripes are on · you: solids, 7 left · the computer: stripes, 7 left/.test(D.titleOf(h));
      const r = D.eightAuto(7, 3, 3); out.auto = (r.over === 1 || r.over === 2) && r.shots > 2 && !!r.grp[0];
      fresh().shots = 0;
      return out;
    });
    const g8 = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const broke8 = await g8();
    const ok = e8 && !e8.none && e8.rack === '16,true,true,true,true,true' && e8.apart && e8.start === '16,true,0,|,14' && e8.takes === '0,false,s|t,0' && e8.miss === '1,false,s|t,0'
      && e8.wrong === '0,true,s|t,0,0/1' && e8.early === '0,false,s|t,2' && e8.on8 === '8' && e8.win === '0,false,s|t,1,3' && e8.brk === '0,true' && e8.plan && e8.title && e8.auto && broke8 && broke8.shots === 1;
    if (!ok) failures.push('[eightball] ' + JSON.stringify({ e8, broke8 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} eight-ball: the rack (${e8 && e8.rack}), the first pot gives its group, a pot of yours keeps the turn, a miss passes it, the wrong ball first is a foul with the white in hand, the 8 wins when it is on and loses when it is not, the computer plans a shot, a rack played out has a winner, the real Space breaks`);
  }

  // STRAIGHT POOL (Nov 22: "Which pool game is next?", then "Proceed"): a fifth app on trick shots' engine. Fifteen racked, the same on a board each
  // time; the ball met first is the ball called: down, it and every other ball down are points and the turn is kept; up, the turn passes and what else
  // went down is back on the table; no ball met or the white down is a foul, a point off and the white in hand; one ball left, the fourteen are racked
  // again with the head of the triangle empty; the twentieth point wins; the computer plans a shot; a game played out has a winner; the real Space breaks.
  {
    current = 'straightpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'straightpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const sp = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, N9 = window.FIELD_APPS.find(a => a.id === 'nineball')._debug, out = {};
      const B = D.rackS(7), B2 = D.rackS(7), B3 = D.rackS(8), nums = b => b.map(x => x.n).join(',');
      out.rack = [B.length, B.slice(1).map(b => b.n).sort((a, b) => a - b).join('') === '123456789101112131415', nums(B) === nums(B2), nums(B) !== nums(B3)].join();
      out.apart = D.GAMES !== N9.GAMES && A.name === 'Straight pool' && A.id === 'straightpool';
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.balls.length, g.nine.kind === 'straight', g.nine.turn, g.nine.pts.join('-')].join();
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (h, first, sunk) => { const s = { first: first == null ? null : { n: first }, sunk: sunk.map((n, i) => ({ n, pocket: 0, t: 1 + i })), contacts: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.includes(b.n) })) }; h.anim = { s }; D.strFinish(h, s); return h; };
      const st = h => [h.nine.turn, h.nine.hand, h.nine.pts.join('|'), h.nine.over].join(), up = h => h.balls.filter(b => !b.cue && !b.sunk).length;
      let h = play(fresh(), 3, [3, 5]); out.called = st(h) + ',' + up(h);                // the ball met first down, and another: two points, your turn still
      h = play(h, 4, [6]); out.miss = st(h) + ',' + up(h);                               // the 4 stays up, the 6 down: no point, the 6 back, the computer's shot
      h = play(h, null, []); out.foul = st(h) + ',' + h.nine.fouls.join('/');            // the computer meets nothing: a point off, you in hand
      // one ball left: the fourteen come back, the head of the triangle empty, the last ball where it lay
      h = fresh(); h.balls.forEach(b => { if (!b.cue && b.n !== 2 && b.n !== 9) b.sunk = true; }); const b9 = h.balls.find(b => b.n === 9); b9.x = -5; b9.z = 3; h.balls.find(b => b.n === 2).x = 0;
      h = play(h, 2, [2]); const head = D.STR_SLOTS[0];
      out.rerack = [up(h), h.nine.racks, h.nine.pts.join('|'), h.nine.turn, h.balls.every(b => b.sunk || b.cue || Math.hypot(b.x - head[0], b.z - head[1]) > 0.5), b9.x === undefined].join() + ',' + [h.balls.find(b => b.n === 9).x, h.balls.find(b => b.n === 9).z].join('/');
      h = fresh(); h.nine.pts = [D.STR_TO - 1, 4]; h = play(h, 7, [7]); out.win = st(h) + ',' + h.nine.stars;
      h = fresh(); h.nine.turn = 1; const P = D.strPlan(h, 3); out.plan = isFinite(P.a) && P.p >= 8;
      out.title = /^Straight pool — level \d · the computer's shot · you 0, the computer 0 \(to 20\)/.test(D.titleOf(h));
      const r = D.strAuto(7, 3, 3); out.auto = (r.over === 1 || r.over === 2) && Math.max(...r.pts) === D.STR_TO && r.racks >= 2;
      fresh();
      return out;
    });
    const gS = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const brokeS = await gS();
    const ok = sp && !sp.none && sp.rack === '16,true,true,true' && sp.apart && sp.start === '16,true,0,0-0' && sp.called === '0,false,2|0,0,13' && sp.miss === '1,false,2|0,0,13'
      && sp.foul === '0,true,2|-1,0,0/1' && sp.rerack === '15,2,1|0,0,true,false,-5/3' && sp.win === '0,false,20|4,1,3' && sp.plan && sp.title && sp.auto && brokeS && brokeS.shots === 1;
    if (!ok) failures.push('[straightpool] ' + JSON.stringify({ sp, brokeS }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} straight pool: the rack (${sp && sp.rack}), the ball met first down scores with every other ball down and keeps the turn, up it passes the turn and the others come back, a foul takes a point and gives the white in hand, one ball left the fourteen are racked again, the twentieth point wins, the computer plans a shot, a game played out has a winner, the real Space breaks`);
  }

  // ONE-POCKET (Nov 22: "Which pool game is next?", then "Proceed"): an entry of the pool games' table. Each side owns a corner pocket at the foot
  // (ringed on the table, yours gold, the computer's red); a ball down in the shooter's pocket is a point and keeps the turn; in the other side's
  // pocket it is that side's point and the turn passes; anywhere else it is back on the table; a foul takes a point and gives the white in hand; the
  // eighth point wins; the computer plans a shot; a game played out has a winner; the real Space breaks.
  {
    current = 'onepocket';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'onepocket')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const op = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, N9 = window.FIELD_APPS.find(a => a.id === 'nineball')._debug, out = {};
      out.apart = D.GAMES !== N9.GAMES && A.name === 'One-pocket' && A.id === 'onepocket' && D.MATCH.one.app === A;
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      const [mine, theirs] = D.ONE_POCK, P = D.POCKETS;
      out.start = [g.balls.length, g.nine.kind, g.nine.turn, g.nine.pts.join('-'), P[mine][0] > 0 && P[theirs][0] > 0 && P[mine][1] === -P[theirs][1]].join();
      const at = pk => D.itemsOf(D.liveView(g)).filter(i => i.kind === 'tsRing' && Math.abs(i.u - D.Ub(P[pk][0])) < 1e-9 && Math.abs(i.v - D.Vb(P[pk][1])) < 1e-9); out.rings = at(mine).length === 1 && at(theirs).length === 1 && at(mine)[0].color !== at(theirs)[0].color;
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (h, first, sunk) => { const s = { first: first == null ? null : { n: first }, sunk: sunk.map(([n, pocket], i) => ({ n, pocket, t: 1 + i })), contacts: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.some(q => q[0] === b.n) })) }; h.anim = { s }; D.oneFinish(h, s); return h; };
      const st = h => [h.nine.turn, h.nine.hand, h.nine.pts.join('|'), h.nine.over].join(), up = h => h.balls.filter(b => !b.cue && !b.sunk).length;
      let h = play(fresh(), 3, [[3, mine], [5, mine]]); out.mine = st(h) + ',' + up(h);           // two in your pocket: two points, your turn still
      h = play(h, 4, [[4, 0]]); out.other = st(h) + ',' + up(h);                                  // one in a pocket no one owns: back on the table, the turn passes
      h = play(h, 6, [[6, mine]]); out.theirs = st(h) + ',' + up(h);                              // the computer sends one to your pocket: your point, your shot
      h = play(h, null, [[7, mine]]); out.foul = st(h) + ',' + up(h) + ',' + h.nine.fouls.join('/');   // you meet nothing: a point off, the 7 back and one of yours with it, the computer in hand
      h = fresh(); h.nine.pts = [D.ONE_TO - 1, 2]; h = play(h, 9, [[9, mine]]); out.win = st(h) + ',' + h.nine.stars;
      h = fresh(); h.nine.turn = 1; const Pl = D.onePlan(h, 3); out.plan = isFinite(Pl.a) && Pl.p >= 8;
      out.title = /^One-pocket — level \d · the computer's shot · your pocket is ringed gold · you 0, the computer 0 \(to 8\)/.test(D.titleOf(h));
      // the search looks at its own pocket alone
      const all = D.eightCands(g.balls, g.balls.filter(b => !b.cue && !b.sunk)).length, own = D.eightCands(g.balls, g.balls.filter(b => !b.cue && !b.sunk), mine).length; out.only = own <= all;
      const r = D.oneAuto(7, 3, 3); out.auto = (r.over === 1 || r.over === 2) && Math.max(...r.pts) >= D.ONE_TO;
      fresh();
      return out;
    });
    const gO = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const brokeO = await gO();
    const ok = op && !op.none && op.apart && op.start === '16,one,0,0-0,true' && op.rings && op.mine === '0,false,2|0,0,13' && op.other === '1,false,2|0,0,13' && op.theirs === '0,false,3|0,0,12'
      && op.foul === '1,true,2|0,0,13,1/0' && op.win === '0,false,8|2,1,3' && op.plan && op.title && op.only && op.auto && brokeO && brokeO.shots === 1;
    if (!ok) failures.push('[onepocket] ' + JSON.stringify({ op, brokeO }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} one-pocket: the two pockets ringed, a ball in your pocket scores and keeps the turn, one in a pocket no one owns comes back, one the computer sends to your pocket is yours, a foul takes a point and gives the white in hand, the eighth point wins, the computer plans a shot, a game played out has a winner, the real Space breaks`);
  }

  // THE SHOT SEEN AS FAR AS THE AIM REACHES (Nov 22: "Can we apply these ideas to any game currently implemented", then "Proceed"): in the match games
  // and free play a ball's way is in sight while the aim can still say where it is. On an open table of three balls in a line the aim of level 5
  // (1°) sees the first contact, 0.3° the second, 0.1° the third; three balls touching cost nothing, all three contacts in sight even at 1°; the
  // doubt grows along a run; a challenge keeps its count of contacts; and the dots drawn thin toward where the sight ends.
  {
    current = 'nineball';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'nineball')));
    await drawn(page, 1200);
    const as = await page.evaluate(() => { const D = window.getFieldApp()._debug, B = D.rack9(3), mk = (n, x, z) => ({ ...B.find(b => b.n === n), x, z }), out = {};
      const fly = T => { const st = D.strikeOf(0, 0, 0, 30); return D.simulate(T, st.dir, st.speed, st.w, st.vy); };
      const open3 = fly([mk(0, -8, 0), mk(1, -2, 0), mk(2, 4, 0.2), mk(3, 9, 0.6)]), near = fly([mk(0, -8, 0), mk(1, -6.9, 0), mk(2, -5.9, 0.05), mk(3, -4.9, 0.1)]);
      const seen = (s, see) => { const t = D.aimSight(s, see); return s.contacts.filter(c => t.inSight(c)).length; };
      out.open = [open3.contacts.length, seen(open3, 1), seen(open3, 2), seen(open3, 3)].join();
      out.near = [near.contacts.length, seen(near, 1)].join();
      const t3 = D.aimSight(open3, 3), k1 = Math.round(open3.contacts[1].t * 60); out.fade = t3.fade(1, k1) > t3.fade(1, Math.round(open3.contacts[0].t * 60) + 2) && t3.fade(1, k1) <= 1;
      out.cut = D.aimSight(open3, 1).cut(1) < D.aimSight(open3, 3).cut(1);
      const a = D.sightFor(open3, {}, 2), b = D.sightOf(open3, 2), c = D.sightFor(open3, null, 2); out.kept = a.cut(2) === b.cut(2) && !a.fade && !!c.fade;
      out.zero = D.aimSight(open3, 0).cut(1) === D.sightOf(open3, 0).cut(1);
      // drawn: the dots of a live game's preview are not all one size where the sight ends in the shot
      const V = { B: open3.final.map(b => ({ ...b })), pos: [], ch: null, sim: open3, hz: 60, see: 2, paths: 'all' }, items = []; D.pathItems(items, V);
      const sizes = new Set(items.filter(i => i.kind === 'tsDot').map(i => i.scale.toFixed(5))); out.thin = sizes.size > 3;
      // (Nov 22: "Fix the computer[] losing precision.": the computer trusts a pot only where its own hand's error still sees it: a short straight pot
      //  is sure at every level, a long one only for a steady hand, and a pot it cannot be sure of is marked under any it can)
      { const P = D.POCKETS[2], aim = T => { const w = T[0], t = T[1], d = Math.hypot(P[0] - t.x, P[1] - t.z); return Math.atan2(t.z + (t.z - P[1]) / d * 0.9 - w.z, t.x + (t.x - P[0]) / d * 0.9 - w.x); };
        const shot = (T, p) => { const st = D.strikeOf(aim(T), 0, 0, p); return D.simulate(T, st.dir, st.speed, st.w, st.vy); };
        const sn = shot([mk(0, 6, -2.5), mk(1, 8.6, -3.9)], 16), sf = shot([mk(0, -9, 4), mk(1, 0.5, -0.2)], 26);
        out.sure = [sn.sunk.some(q => q.n === 1), sf.sunk.some(q => q.n === 1), [1, 3, 5].map(l => +D.surePot(sn, l)).join(''), [1, 3, 5].map(l => +D.surePot(sf, l)).join(''),
          D.hopeOf(3, sn, 5) === 3, D.hopeOf(3, sf, 1) < 2 && D.hopeOf(3, sf, 1) > 0.6, D.hopeOf(0.6, sf, 1) === 0.6].join(); }
      return out; });
    const okA = as.sure === 'true,true,111,001,true,true,true' && as.open === '3,1,2,3' && as.near === '3,3' && as.fade && as.cut && as.kept && as.zero && as.thin;
    if (!okA) failures.push('[pool the aim\'s sight] ' + JSON.stringify(as));
    console.log(`${okA ? 'ok  ' : 'FAIL'} pool: the shot seen as far as the aim reaches (three balls in a line: ${as.open} contacts in sight at 1°, 0.3°, 0.1°; three touching: all at 1°; a challenge keeps its count)`);
  }

  // POOL HOCKEY (Nov 22: "You said real time games don't benefit from the pool engine?  Why, shv is real-time.", then "Proceed"): the pool engine
  // stepped a frame at a time. Two mallets, each on its own half, and a ball between; a frame moves a mallet toward its place, a mallet driven
  // through the ball sends it on (the heavier mallet hardly slowed), a ball through a goal's mouth scores for the other side and one beside the
  // mouth comes off the cushion; the engine's pockets are as they were; the two computers at it stay on the table; a real drag on your half starts
  // play and moves your mallet; the board no one plays is a recording played straight through; a tap on a finished game starts it again.
  {
    current = 'poolhockey';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'poolhockey')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const hk = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {};
      out.app = A.name === 'Pool hockey' && A.id === 'poolhockey' && D.MATCH.hockey.app === A && D.MATCH.hockey.rt === true && A.cellGrid() === D.GRID_C;
      const B0 = D.rackH(7); out.rack = [B0.length, B0[0].r === D.HK_MAL, B0[1].r < B0[0].r, B0[0].x < 0 && B0[2].x > 0].join();
      const run = (B, T0, T1, frames) => { const N = D.hkNew(); let on = -1; for (let f = 0; f < frames && on < 0; f++){ N.t += 1 / 60; on = D.hkFrame(B, N, T0, T1, [26, 26], null); } return on; };
      // a mallet goes to its place and stays on its half
      let B = D.rackH(7); run(B, [-3, 2], null, 90); out.moves = [Math.abs(B[0].x + 3) < 0.05, Math.abs(B[0].z - 2) < 0.05].join();
      B = D.rackH(7); run(B, [4, 0], null, 120); out.half = B[0].x <= -D.HK_MAL + 1e-6;
      // driven through the ball: the ball goes on ahead of it, faster than the mallet was moved
      B = D.rackH(7); Object.assign(B[1], { x: -4, z: 0 }); Object.assign(B[0], { x: -7, z: 0 }); run(B, [-2, 0], null, 20); out.hit = [B[1].x > -3, B[1].vx > 0, D.POCKETS.length].join();
      // through the mouth, and beside it
      B = D.rackH(7); Object.assign(B[1], { x: 6, z: 0, vx: 20, vz: 0 }); Object.assign(B[2], { x: 8, z: 4 }); out.goal = run(B, null, [8, 4], 60);
      B = D.rackH(7); Object.assign(B[1], { x: -6, z: 0.5, vx: -20, vz: 0 }); Object.assign(B[0], { x: -8, z: -4 }); out.own = run(B, [-8, -4], null, 60);
      B = D.rackH(7); Object.assign(B[1], { x: 6, z: 2.95, vx: 20, vz: 0 }); Object.assign(B[2], { x: 8, z: -4 }); const off = run(B, null, [8, -4], 60); out.rail = [off, B[1].vx < 0].join();   // (beside the mouth and below the rounded corner, Dec 7: at z 4.2 it met the corner's arc)
      // (Dec 7: "pool hocky should have rounded corners so the ball does not get stuck."): the puck sent into a corner never passes its arc and
      // comes back out along the rail; one left still deep in a corner's square is put on the arc, where a mallet reaches it
      { const ax = D.LX / 2 - D.HK_CORNER, az = D.LZ / 2 - D.HK_CORNER; let worst = -9;
        B = D.rackH(7); Object.assign(B[0], { x: -8, z: 0 }); Object.assign(B[2], { x: 8, z: -4 }); Object.assign(B[1], { x: 6, z: 2, vx: 8, vz: 5, wx: 0, wz: 0 });
        const N = D.hkNew(); let on = -1; for (let f = 0; f < 90 && on < 0; f++){ N.t += 1 / 60; on = D.hkFrame(B, N, null, null, [26, 26], null); const q = B[1];
          if (Math.abs(q.x) > ax && Math.abs(q.z) > az) worst = Math.max(worst, Math.hypot(Math.abs(q.x) - ax, Math.abs(q.z) - az) - (D.HK_CORNER - q.r)); }
        const out1 = !(Math.abs(B[1].x) > ax && Math.abs(B[1].z) > az) || Math.hypot(B[1].vx, B[1].vz) > 0.5;
        const S = D.rackH(7); Object.assign(S[1], { x: 9.5, z: -4.5, vx: 0, vz: 0 }); D.hkCorners(S, null);
        out.corner = [on, worst < 1e-9, out1, Math.abs(Math.hypot(S[1].x - ax, S[1].z + az) - (D.HK_CORNER - S[1].r)) < 1e-9].join(); }
      // the two computers at it: the ball and the mallets on the table throughout
      const a = D.hkAuto(7, 3, 3, 30); out.auto = [a.pts.every(v => v >= 0), Math.abs(a.puck[0]) <= D.LX / 2 && Math.abs(a.puck[1]) <= D.LZ / 2].join();
      // the game: a goal counted, the third wins
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.nine.kind, g.nine.rt, g.nine.started, g.nine.pts.join('-'), D.WHOLE].join();
      D.hkGoal(g, 1); out.scored = [g.nine.pts.join('-'), g.nine.over, g.balls[1].x, g.balls[1].vx > 0].join();
      D.hkGoal(g, 1); D.hkGoal(g, 1); out.won = [g.nine.pts.join('-'), g.nine.over, g.nine.stars].join();
      out.title = /^Pool hockey — level \d · ★★★ you won, tap to play again · you 3, the computer 0 \(to 3\)/.test(D.titleOf(g));
      D.GAMES.delete(k); D.gameAt(L.c, L.r);
      const R = D.nineRecSoon(9, true), V = R && D.shownOf(R); out.rec = [!!R, R && R.S.kind, V && !V.sim && !V.cue && V.pos.length === 3].join();
      return out;
    });
    // a real drag on your half: play starts and your mallet goes to the finger
    const hp = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(-7.6, 0), b: P(-4, 2.5), near: P(-7.6, 0)[1] > P(7.6, 0)[1] }; });
    const gH = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { started: g.nine.started, t: g.nine.t, m: [g.balls[0].x, g.balls[0].z], tg: g.nine.tg[0], shots: g.shots } : null; });
    await page.mouse.move(hp.a[0], hp.a[1]); await page.mouse.down(); await page.mouse.move(hp.b[0], hp.b[1], { steps: 6 });
    // (the finger's place on the table is read through the view, a little off the place aimed for here: the mallet is held to where the game took the finger to be)
    const there = d => d && d.tg && Math.hypot(d.m[0] - d.tg[0], d.m[1] - d.tg[1]) < 0.3 && d.tg[0] > -6.5;
    /* (Dec 7, "yes, fix the pool hockey check": it waited 60 frames, and in the software renderer a frame steps the game's clock a tenth of a
        second at most, so it saw about 1.6 s of play; the computer often scores at once from the faceoff, and after a goal both mallets wait
        at their places 0.9 s, so your mallet had not set off yet. It waits on the game's own clock now, as the harness says a check should:
        up to 6 s of play for the mallet to be at the finger) */
    const dragged = await onClock(page, gH, there, 8);   // (8 s since Dec 7's opening faceoff: its 0.9 s wait comes first) await page.mouse.up();
    await page.keyboard.press('Space'); await drawn(page, 300); const spaced = await gH();
    // (Dec 7: "fix player, it is hard to move the pieces": a finger held still past the long press's time and then moved on still moves the mallet)
    const hp2 = await page.evaluate(() => { const D = window.getFieldApp()._debug, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB;
      const P = (x, z) => { const pv = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (L.cellH || 1)).project(W.camera); return [(pv.x + 1) / 2 * innerWidth, (1 - pv.y) / 2 * innerHeight]; };
      return { a: P(-6, -2), b: P(-3, 2.5) }; });
    await page.mouse.move(hp2.a[0], hp2.a[1]); await page.mouse.down(); await page.mouse.move(hp2.a[0] + 4, hp2.a[1] + 4, { steps: 2 }); await held(page);
    await page.mouse.move(hp2.b[0], hp2.b[1], { steps: 6 });
    const heldOn = await onClock(page, gH, d => d && d.tg && d.tg[0] > -4 && d.tg[1] > 1.5, 4); await page.mouse.up();
    const ok = hk && !hk.none && hk.app && hk.rack === '3,true,true,true' && hk.moves === 'true,true' && hk.half && hk.hit === 'true,true,6' && hk.goal === 1 && hk.own === 0 && hk.rail === '-1,true' && hk.corner === '-1,true,true,true' && hk.auto === 'true,true'
      && hk.start === 'hockey,true,false,0-0,true' && hk.scored === '1-0,0,0,true' && hk.won === '3-0,1,3' && hk.title && hk.rec === 'true,hockey,true'
      && hp.near && dragged.started && dragged.t > 0 && there(dragged) && Math.abs(dragged.tg[0] + 4) < 1.5 && Math.abs(dragged.tg[1] - 2.5) < 1.5 && spaced.shots === 0 && heldOn && heldOn.tg && heldOn.tg[0] > -4 && heldOn.tg[1] > 1.5;
    if (!ok) failures.push('[poolhockey] ' + JSON.stringify({ hk, hp, dragged, spaced, heldOn }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} pool hockey: the engine stepped a frame at a time (a mallet goes to its place and keeps its half, driven through the ball it sends it on, a ball through a mouth scores and one beside it comes off the cushion, the corners rounded), the two computers at it stay on the table, a goal counted and the third wins, a real drag starts play and moves your mallet at the near end, and still moves it after the finger rests past the long press, a board no one plays is a recording with no shot seen ahead`);
  }

  // A GAME PLAYED AGAIN (Nov 23: "Can you replay a game?", "Yes"): every shot of a match is kept as it is struck; the menu's one item Replay (Nov 25:
  // "the menu should just show one menu item called replay, … escape key or stop button cancels replay mode.") plays them back on the board, each
  // flown again from the balls as they lay to where the game itself went on from; the footer then has only ⏮ ⏸ ⏭ ⏹, the ▦ and the row's dots
  // hidden; ⏭ ⏸ ⏮ step and stop it, Escape gives the game back untouched, and the pad is empty again (no ▦ since Nov 28; the game may hold
  // shots from the checks before, so the log only has to grow, Nov 29).
  {
    current = 'replay';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'nineball')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const rS = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); if (!g) return null;
      return { log: g.log ? g.log.length : 0, turn: g.nine.turn, anim: !!g.anim, over: g.nine.over, rp: g.rp ? [g.rp.k, g.rp.paused] : null, pad: [...document.querySelectorAll('#playPad.low button')].map(b => b.textContent).join(''), title: D.titleOf(g) }; });
    const r0 = await rS();
    for (let k = 0; k < 80; k++){ const q = await rS(); if (!q || q.over || (q.log >= Math.max(3, r0.log + 2) && !q.anim)) break;
      if (!q.anim && q.turn === 0) await page.keyboard.press('Space'); else if (q.anim) await page.mouse.click(640, 400);
      await frame(page, 600); }
    const r1 = await rS();
    const flown = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.GAMES.get(L.c + '_' + L.r), out = [];
      for (let k = 0; k + 1 < g.log.length; k++){ D.rpGo(g, k); const nx = g.log[k + 1].balls;   // (a ball the rules put back, or the white in hand, is not where the flight left it: those apart by more than a ball are the rules')
        out.push(Math.max(0, ...g.rp.s.final.map(b => { const q = nx.find(x => x.n === b.n), d = Math.hypot(q.x - b.x, q.z - b.z); return b.sunk || q.sunk || d > 0.9 ? 0 : d; }))); }
      D.rpGo(g, g.log.length); return out; });
    const menuItems = () => page.evaluate(() => { const btn = document.getElementById('menuBtn'), m = document.getElementById('menu'); if (!m.hidden) btn.click(); btn.click();
      const L = [...document.querySelectorAll('#appMenu button')].map(b => b.textContent).filter(t => /^Replay/.test(t)); btn.click(); return L.join(','); });
    const menu = async t => { await page.evaluate(t => { const btn = document.getElementById('menuBtn'), m = document.getElementById('menu'); if (!m.hidden) btn.click(); btn.click();
      const b = [...document.querySelectorAll('#appMenu button')].find(b => b.textContent === t); if (b) b.click(); if (!m.hidden) btn.click(); }, t); await drawn(page, 400); };
    const press = async t => { await page.evaluate(t => { const b = [...document.querySelectorAll('#playPad.low button')].find(b => b.textContent === t); if (b) b.click(); }, t); await drawn(page, 400); };
    const dots = () => page.evaluate(() => getComputedStyle(document.getElementById('bbHandle')).display);
    const m1 = await menuItems();
    await menu('Replay'); const r2 = await rS(); r2.dots = await dots(); r2.menu = await menuItems();
    await press('⏭'); const r3 = await rS();
    await press('⏸'); const r4 = await rS();
    await press('⏮'); const r5 = await rS();
    await page.keyboard.press('Escape'); await drawn(page, 400); const r6 = await rS(); r6.dots = await dots();
    const ok = r0 && r0.pad === '' && r1 && r1.log >= 3 && r1.log > r0.log && flown.length >= 2 && flown.every(d => d < 1e-9)
      && m1 === 'Replay' && r2.rp && r2.rp[0] === 0 && r2.pad === '⏮⏸⏭⏹' && r2.dots === 'none' && r2.menu === '' && r6.pad === '' && r6.dots !== 'none' && /played again · shot 1 of/.test(r2.title) && r3.rp && r3.rp[0] === 1 && r4.rp && r4.rp[1] === true && r5.rp && r5.rp[0] <= 1 && r6.rp === null && r6.log >= r1.log;
    if (!ok) failures.push('[replay] ' + JSON.stringify({ m1, r0, r1, flown, r2, r3, r4, r5, r6 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} pool replay: a match's shots kept as they are struck, each flown again to where the game went on from, the menu's Replay plays it with only ⏮ ⏸ ⏭ ⏹ on the footer (no ▦, no dots), they step and stop it, Escape leaves it (${r1 ? r1.log : '?'} shots)`);
  }

  // BANK POOL (Nov 23: "What next pool game", then "Proceed"): an entry of the pool games' table. A ball down counts only if it met a cushion on
  // its way: a point and the turn kept; a ball potted straight is back on the table and the turn passes; a foul puts back what went down, takes
  // a point and one of the shooter's balls with it, and gives the white in hand; the fifth point wins; the computer finds banks and plans one; a
  // game played out has a winner; the real Space breaks.
  {
    current = 'bankpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bankpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const bk = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {};
      out.app = A.name === 'Bank pool' && A.id === 'bankpool' && D.MATCH.bank.app === A;
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      out.start = [g.balls.length, g.nine.kind, g.nine.turn, g.nine.pts.join('-')].join();
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      // (a shot as the engine reports it: who was met, what went down and when, which balls met a cushion and when)
      const play = (h, first, sunk, cush) => { const s = { first: first == null ? null : { n: first }, sunk: sunk.map(([n, t]) => ({ n, pocket: 1, t })), cushions: cush.map(([n, t]) => ({ n, t })), contacts: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.some(q => q[0] === b.n) })) }; h.anim = { s }; D.bankFinish(h, s); return h; };
      const st = h => [h.nine.turn, h.nine.hand, h.nine.pts.join('|'), h.nine.over].join(), up = h => h.balls.filter(b => !b.cue && !b.sunk).length;
      let h = play(fresh(), 3, [[3, 2]], [[3, 1]]); out.banked = st(h) + ',' + up(h);                 // off a cushion a second before it dropped: a point, your turn still
      h = play(h, 4, [[4, 2]], [[4, 1.99], [0, 1]]); out.straight = st(h) + ',' + up(h);              // the cushion only as it fell (and the white's cushion is not the ball's): back up, the turn passes
      h = play(h, 5, [[5, 2]], [[5, 1]]); out.theirs = st(h) + ',' + up(h);                           // the computer banks one: its point, its turn still
      h.nine.turn = 0; h = play(h, null, [[6, 2]], [[6, 1]]); out.foul = st(h) + ',' + up(h) + ',' + h.nine.fouls.join('/');   // you meet nothing: the 6 back, a point off and the 3 back with it, the computer in hand
      h = fresh(); h.nine.pts = [D.BANK_TO - 1, 1]; h = play(h, 7, [[7, 2]], [[7, 1]]); out.win = st(h) + ',' + h.nine.stars;
      h = fresh(); h.nine.turn = 1; const C = D.bankCands(h.balls), Pl = D.bankPlan(h, 3); out.plan = C.length > 0 && C[0].q >= C[C.length - 1].q && isFinite(Pl.a) && Pl.p >= 8;
      out.title = /^Bank pool — level \d · the computer's shot · only a ball off a cushion counts · you 0, the computer 0 \(to 5\)/.test(D.titleOf(h));
      // (Dec 30: level 5 plays a bank its hand can land: on four tables of balls, found, and in at two or more of the four slips tried)
      out.lands = [2, 3, 6, 7].every(k => { const q = fresh(); q.nine.turn = 1; q.balls.forEach((b, i) => { b.x = i ? -7 + 3.4 * ((i * k) % 5) : -2 - k; b.z = i ? -3.2 + 2.1 * (i % 4) : 0.4 * k; b.sunk = i > 7; }); const P = D.bankPlan(q, 5); return P.score >= 4 && isFinite(P.a); });
      // (Dec 30: the hand check: a shot marked 3 that only stands struck exactly loses to one marked 2 that stands every slip; and nine-ball asks it)
      { const run = G => { let r; while (!(r = G.next()).done); return r.value; }, A = { a: 0, score: 3, raw: 3 }, B = { a: 1, score: 2, raw: 2 };
        out.hand = run(D.handPick([B, A], f => f === A ? 0 : 2, 0.01, 8)) === B && run(D.handPick([B, A], f => f === A ? 0 : 2, 0.01, 1)) === A && D.HAND_SLIP.length === 4; }
      const r = D.bankAuto(5, 3, 3); out.auto = (r.over === 1 || r.over === 2) && Math.max(...r.pts) >= D.BANK_TO;
      fresh();
      return out;
    });
    const gB = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const brokeB = await gB();
    const ok = bk && !bk.none && bk.app && bk.start === '10,bank,0,0-0' && bk.banked === '0,false,1|0,0,8' && bk.straight === '1,false,1|0,0,8' && bk.theirs === '1,false,1|1,0,7'
      && bk.foul === '1,true,0|1,0,8,1/0' && bk.win === '0,false,5|1,1,3' && bk.plan && bk.lands && bk.hand && bk.title && bk.auto && brokeB && brokeB.shots === 1;
    if (!ok) failures.push('[bankpool] ' + JSON.stringify({ bk, brokeB }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} bank pool: a ball off a cushion a point and the turn kept, a straight pot back up and the turn passed, a foul a point and a ball back with the white in hand, the fifth point wins, banks found and one planned, a game played out, the real Space breaks`);
  }

  // CROWD POOL (Nov 29: "The pool engine is very realistic.   I wonder if we could create a scaled up version of that for more complicated situations",
  // then "Crowd tables"): a big triangle of small balls, the rows by level and the board's own colours; every ball down a point, the white down a
  // shot more gone, the shots out (or the table clear) the end, stars by par; the contacts found cell by cell above forty balls, the same as the whole
  // loop; a board no one plays breaks its rack; the real Space shoots.
  {
    current = 'crowdpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'crowdpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const cr = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {};
      const lvOf = lv => { for (let i = 0; i < 5000; i++) if (D.levelAt(i) === lv) return i; return -1; }, sizes = [2, 3, 4, 5].map(lv => D.rackCr(lvOf(lv)).length - 1).join();
      const B = D.rackCr(7), B2 = D.rackCr(7), B3 = D.rackCr(8), faces = b => b.map(x => x.face || 0).join(',');
      out.rack = [sizes, new Set(B.map(b => b.n)).size === B.length, faces(B) === faces(B2), faces(B) !== faces(B3), B.slice(1).every(b => b.r === B[0].r / 2 && b.m === 1 / 8)].join();
      out.app = A.name === 'Crowd pool' && A.id === 'crowdpool';
      const L = D.LIVE, k = L && L.c + '_' + L.r, g = L && D.GAMES.get(k); if (!g) return { ...out, none: true };
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (h, sunk) => { const s = { first: { n: 1 }, sunk: sunk.map((n, i) => ({ n, pocket: n ? 2 : 1, t: 1 + i })), contacts: [], cushions: [],
        final: h.balls.map(b => ({ ...b, sunk: b.sunk || sunk.includes(b.n) })) }; h.anim = { s }; D.crFinish(h, s); return h; };
      const shots = h => h.nine.left;
      let h = fresh(); const S0 = D.CROWD_SHOTS[h.lv - 1];
      h = play(h, [3, 4, 5]); out.three = [S0 - shots(h), h.nine.sank, h.nine.over].join();
      h = play(h, [0, 6]); out.scratch = [S0 - shots(h), h.nine.sank, h.balls[0].sunk].join();      // the white down: back on the head spot, two shots gone
      h = fresh(); h = play(h, h.balls.filter(b => !b.cue).map(b => b.n)); out.clear = [h.nine.over, h.nine.stars].join();
      h = fresh(); h.nine.left = 1; h = play(h, [2]); out.last = [h.nine.over, h.nine.stars].join();       // one ball with the last shot: under three quarters of par, one star
      out.title = /^Crowd pool — level \d · \d+ shots left · 0 of \d+ down · par \d+/.test(D.titleOf(fresh()));
      const P = D.crPlanGen ? (() => { const it = D.crPlanGen(fresh(), 3); let r; do { r = it.next(); } while (!r.done); return r.value; })() : null; out.plan = !!P && isFinite(P.a) && P.p > 0;
      const r = D.crAuto(7, 3); out.auto = r.over === 1 && r.sank > 0;
      fresh();
      return out;
    });
    // a board no one plays: its break flown once and played (the balls moving between two looks)
    // (its flight may be asked of a worker since Nov 29, so the look waits between tries for the reply)
    const bg = await page.evaluate(async () => { const D = window.getFieldApp()._debug, now = performance.now(), m = D.MATCH.crowd, wake = () => {};
      let V = D.crowdView(901, m, now, wake), t = now + 1000; for (let k = 0; k < 200 && !V.trail; k++){ await new Promise(r => setTimeout(r, 25)); V = D.crowdView(901, m, t, wake); t += 30; }
      const a = V.pos && V.pos.map(p => p && p.join()).join(';'); const W = D.crowdView(901, m, t + 400, wake), b = W.pos && W.pos.map(p => p && p.join()).join(';');
      return { ran: !!V.trail, moved: a !== b, n: V.B.length }; });
    const gC = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim } : null; });
    await page.keyboard.press('Space'); await drawn(page, 300);
    const brokeC = await gC();
    const ok = cr && !cr.none && /^66,91,120,153,true,true,true,true$/.test(cr.rack) && cr.app && cr.three === '1,3,0' && cr.scratch === '3,4,false' && cr.clear === '1,3' && cr.last === '1,1'
      && cr.title && cr.plan && cr.auto && bg.ran && bg.moved && brokeC && brokeC.shots === 1;
    if (!ok) failures.push('[crowdpool] ' + JSON.stringify({ cr, bg, brokeC }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} crowd pool: the rack by level (${cr && cr.rack}), each ball a point, the white down two shots gone, the table clear three stars, a short game one, a board no one plays breaking its rack, Space shoots`);
  }

  // STACK POOL (Dec 22: "Lets make a new pool game, but pool balls are increased to create a 3d  shapes on the break."): crowd pool with the rack
  // built up off the cloth. Every shape at every level stands clear of itself with its foot on the cloth; a shot that misses leaves it standing; the
  // break brings it all down, no energy won on the way, the same twice over and the same on a worker; with every ball down a shot is the engine's own
  // to the bit; a ball off the table comes back to a free place; a board no one plays breaks its shape; the real Space breaks it here.
  // The balls never spurt once the rack is falling (Dec 22: "It unnaturally accelerates ball speed after all balls on the table"; "the balls seem to increase speed as they down").
  {
    current = 'stackpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'stackpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const sk = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Stack pool' }, idxOf = (k, lv) => { let i = k; while (D.levelAt(i) !== lv) i += 8; return i; };
      let bad = 0, few = 1e9, many = 0;
      for (const lv of [1, 2, 3, 4, 5]) for (const kind of D.STK_SHAPES){ const r = D.STK_BR[lv - 1], P = D.stkPlaces(kind, lv, r); few = Math.min(few, P.length); many = Math.max(many, P.length);
        if (Math.abs(Math.min(...P.map(p => p[1]))) > 1e-9) bad++;
        for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]) < 2 * r - 1e-9) bad++; }
      out.shapes = [D.STK_SHAPES.length, bad, few, many].join();
      const shot = (a, p) => { const s = D.strikeOf(a, 0, 0, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; }, fin = s => s.final.map(b => b.sunk ? 's' : b.x + ',' + b.y + ',' + b.z).join(';');
      const B = D.rackStk(idxOf(1, 3)), miss = D.simStk(B, ...shot(Math.PI / 2, 20)); out.miss = miss.final.every((b, i) => b.cue || (b.x === B[i].x && b.y === B[i].y && b.z === B[i].z));
      out.down = D.STK_SHAPES.map((_, k) => { const C = D.rackStk(idxOf(k, 3)), s = D.simStk(C, ...shot(D.stkAim(C), 52)), top = Math.max(...s.heights[0]); return +(s.final.every(b => b.sunk || b.y === 0) && Math.max(...s.heights.map(h => Math.max(...h))) < top + 1.5); }).join('');
      const s1 = D.simStk(B, ...shot(D.stkAim(B), 52)), s2 = D.simStk(B, ...shot(D.stkAim(B), 52)); out.same = fin(s1) === fin(s2) && s1.frames.length === s2.frames.length;
      // (the balls' mean speed as pictured, four pictures after against the four before, from a fifth of a second into the fall: it doubled when the fall was shown slowed)
      const mean = k => { const a = s1.frames[k - 1], b = s1.frames[k]; let v = 0, c = 0; s1.heights[k].forEach((y, i) => { if (isNaN(a[2 * i]) || isNaN(b[2 * i])) return; v += Math.hypot(b[2 * i] - a[2 * i], b[2 * i + 1] - a[2 * i + 1], y - s1.heights[k - 1][i]); c++; }); return c ? v / c * 60 : 0; };
      out.spurt = 0; for (let k = s1.heights.findIndex(h => h.some((y, i) => Math.abs(y - s1.heights[0][i]) > 1e-6)) + 12; k + 4 < s1.frames.length; k++){ let a = 0, b = 0; for (let j = 0; j < 4; j++){ a += mean(k - 1 - j); b += mean(k + 1 + j); } if (a > 4) out.spurt = Math.max(out.spurt, b / a); }
      // (and the fall's height does not turn into speed across the cloth: the mean of it at its most, against the break's own, 2 to 4 pictures after the hit)
      const across = k => { const a = s1.frames[k - 1], b = s1.frames[k]; let v = 0, c = 0; for (let i = 0; i < b.length / 2; i++){ const d = Math.hypot(b[2 * i] - a[2 * i], b[2 * i + 1] - a[2 * i + 1]); if (B[i].cue || isNaN(d)) continue; v += d; c++; } return c ? v / c * 60 : 0; };
      const hit = s1.heights.findIndex(h => h.some((y, i) => Math.abs(y - s1.heights[0][i]) > 1e-6)); let most = 0; for (let k = hit + 5; k < s1.frames.length; k++) most = Math.max(most, across(k)); out.spread = most / ((across(hit + 2) + across(hit + 3) + across(hit + 4)) / 3);
      // (Dec 22, "At high power setting, the break is unnatural.": at full power no ball moves faster than the white was struck, nor is out past the rails by
      //  more than a pocket: a ball over a side pocket flew on over nothing and was put back at the rail in one picture; and the pull grows with the break)
      out.wild = 0; for (const lv of [3, 4]) for (let k = 0; k < 8; k++){ const C = D.rackStk(idxOf(k, lv)), s = D.simStk(C, ...shot(D.stkAim(C), 60)); for (let f = 1; f < s.frames.length; f++) for (let i = 0; i < C.length; i++){ const a = s.frames[f - 1], b = s.frames[f]; if (isNaN(a[2 * i]) || isNaN(b[2 * i])) continue;
        if (Math.hypot(b[2 * i] - a[2 * i], b[2 * i + 1] - a[2 * i + 1]) * 60 > 70 || Math.abs(b[2 * i + 1]) > 6.2 || Math.abs(b[2 * i]) > 11.2) out.wild++; } }
      out.pull = [20, 31, 62].map(v => D.stkPull(v) / D.STK_G).join();
      const pv = D.stkPrev(B, ...shot(D.stkAim(B), 52)); out.prev = !!pv.first && pv.frames.length < 30 && pv.frames.every((f, i) => f[0] === s1.frames[i][0]);
      const flat = s1.final.map(b => ({ ...b })); D.stkRespot(flat); const F = flat.filter(b => !b.sunk); out.flat = fin(D.simStk(flat, ...shot(0.3, 30))) === fin(D.simulate(flat, ...shot(0.3, 30)));
      const off = flat.find(b => !b.cue && !b.sunk); off.sunk = off.off = true; off.x = 40; D.stkRespot(flat); out.back = !off.sunk && flat.every(b => b === off || b.sunk || Math.hypot(b.x - off.x, b.z - off.z) >= b.r + off.r - 1e-9);
      const m = D.MATCH.stack, wake = () => {}, i0 = idxOf(3, 4); let V, t = performance.now(); V = D.crowdView(i0, m, t, wake); out.stands = V.pos.some(p => p && p[2] > 1); t += 1500;
      for (let k = 0; k < 400 && !V.trail; k++){ V = D.crowdView(i0, m, t, wake); await new Promise(r => setTimeout(r, 25)); t += 30; }
      const W = D.rackStk(i0), here = D.simStk(W, ...shot(m.cue(W).ang, 52)), G = D.CR_VIEW.get(m.pre + i0 + '@' + D.levelAt(i0)); out.worker = !!(G && G.s) && fin(G.s) === fin(here);
      // (a flight that comes 0.4 s after the preview ran out goes on from the picture held; one that comes sooner changes no clock)
      const late = { s: pv, t0: 1000, heard: 9, wait: true }, soon = { s: pv, t0: 1000, heard: 0, wait: true }, run = (pv.frames.length - 1) / 60 * 1000; D.stkLand(late, s1, 1000 + run + 400); D.stkLand(soon, s1, 1000 + run / 2);
      out.join = Math.abs(late.t0 - 1400) < 1e-6 && late.heard <= run / 1000 + 1e-6 && late.s === s1 && !late.wait && soon.t0 === 1000 && !soon.wait;
      out.title = /^Stack pool — level \d · \d+ shots left · 0 of \d+ down · par \d+/.test(D.titleOf(D.gameAt(D.LIVE.c, D.LIVE.r)));
      return out;
    });
    const gK = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, wait: !!(g.anim && g.anim.wait), up: g.balls.filter(b => !b.sunk && b.y > 0).length, left: g.nine.left } : null; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.setPower(D.gameAt(L.c, L.r), D.POWER_0); });   // (the power is the player's and stays from game to game: a check before this one leaves it at 4, Dec 22)
    const k0 = await gK(); await page.keyboard.press('Space'); await drawn(page, 300); const k1 = await gK(); let k2 = k1;
    for (let k = 0; k < 60 && k2.anim; k++){ await drawn(page, 500); k2 = await gK(); }
    const ok = sk && sk.app && sk.shapes === '8,0,19,135' && sk.miss && sk.down === '11111111' && sk.same && sk.spurt > 0.5 && sk.spurt < 1.4 && sk.spread > 0.5 && sk.spread < 1.8 && sk.wild === 0 && sk.pull === '1,1,2' && sk.prev && sk.flat && sk.back && sk.stands && sk.worker && sk.join && sk.title
      && k0 && k0.up > 10 && k1.shots === 1 && !k2.anim && k2.up === 0 && k2.left >= 9;
    if (!ok) failures.push('[stackpool] ' + JSON.stringify({ sk, k0, k1, k2 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} stack pool: eight shapes at five levels stand clear (${sk && sk.shapes}), a miss leaves the rack standing, each break brings all of it down, the same twice and on a worker, no spurt as they land (${sk && sk.spurt && sk.spurt.toFixed(2)}) nor as they come down (${sk && sk.spread && sk.spread.toFixed(2)}), none flung about at full power, the preview the flight's own start and a late flight going on from it, a flat table the engine's to the bit, a ball off the table back, the real Space breaks it`);
  }

  // WEAK SPOT (Dec 22: "Yes, build the weak spot version"): stack pool's balls in a building on legs. Every building stands as it is set up, and has one
  // foot (two at most at level 1) without which none of it does; that leg struck brings all of it to the cloth, another leaves most of it standing just
  // where it was, for the next shot; a miss leaves it alone; a shot is the same twice over and on a worker; all down at the first shot is two shots more;
  // the menu's "Show the weak leg" turns it yellow for a shot; the real Space shoots.
  {
    current = 'weakspot';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'weakspot')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const wk = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Weak spot' }, idxOf = (k, lv, n = 0) => { let i = k; for (;; i += 8) if (D.levelAt(i) === lv && n-- <= 0) return i; };
      const shot = (a, p) => { const s = D.strikeOf(a, 0, 0, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; }, fin = s => s.final.map(b => b.sunk ? 's' : b.x + ',' + b.y + ',' + b.z + (b.held || '')).join(';'), up = B => B.filter(b => b.held).length;
      out.laid = D.WK_LAID.length + ',' + Math.min(...D.WK_LAID.map(L => L.length)); let bad = [], few = 1e9, many = 0;
      for (const lv of [2, 3, 4, 5]) for (let k = 0; k < 8; k++) for (const n of [0, 1]){ const i = idxOf(k, lv, n), B = D.rackWk(i), w = D.wkWeak(B), C = B.map(b => ({ ...b, m0: b.m })); few = Math.min(few, B.length - 1); many = Math.max(many, B.length - 1);
        if (w.left || w.feet.length !== 1 || D.wkAim(B) == null || D.wkFall(C, D.wkBonds(C))) bad.push(D.WK_SHAPES[k] + lv);
        for (let a = 1; a < B.length; a++) for (let b = 1; b < a; b++) if (Math.hypot(B[a].x - B[b].x, B[a].y - B[b].y, B[a].z - B[b].z) < 2 * B[a].r - 1e-9){ bad.push('overlap' + k); a = b = 1e9; } }
      out.bad = bad.join(); out.n = [few, many];
      out.fell = [1, 2, 6].map(k => { const B = D.rackWk(idxOf(k, 2)), s = D.simStk(B, ...shot(D.wkAim(B), 31)); return +(up(B) > 20 && s.final.every(b => b.sunk || (b.y === 0 && !b.held))); }).join('');
      // (another leg: of the crane's, the shots across it until one leaves most of it up; what stands has not moved, and the next shot at the weak leg fells it)
      const B = D.rackWk(idxOf(2, 2)), mid = D.stkAim(B); let part = null; for (const da of [0, 0.06, -0.06, 0.12, -0.12]){ const s = D.simStk(B, ...shot(mid + da, 24)); if (up(s.final) > 0.6 * up(B)){ part = s; break; } }
      out.part = !!part && up(part.final) < up(B) && part.final.every((b, i) => !b.held || (b.x === B[i].x && b.y === B[i].y && b.z === B[i].z && b.m === B[i].m)) && part.final.every(b => b.held || b.sunk || b.y === 0);
      if (part){ const C = part.final.map(b => ({ ...b })), l = D.wkWeak(C); out.next = l.left < up(C) * 0.5; const g = { balls: B, nine: { ...D.MATCH.weak.fresh(), kind: 'weak' }, lv: 2, idx: 1, potted: 0, shots: 1, auto: true }, L0 = D.crLeft(g); D.crFinish(g, part); out.kept = g.nine.left === L0 - 1 && up(g.balls) > 0 && /still standing/.test(g.nine.said); }
      { const s = D.simStk(B, ...shot(D.wkAim(B), 31)), s2 = D.simStk(B, ...shot(D.wkAim(B), 31)), g = { balls: B, nine: { ...D.MATCH.weak.fresh(), kind: 'weak' }, lv: 2, idx: 1, potted: 0, shots: 1, auto: true }, L0 = D.crLeft(g); D.crFinish(g, s); out.same = fin(s) === fin(s2);
        out.more = g.nine.left - L0 + (s.sunk.some(q => q.n === 0) ? 1 : 0); }
      const miss = D.simStk(B, ...shot(Math.PI / 2, 20)); out.miss = miss.final.every((b, i) => b.cue || (b.held === 2 && b.x === B[i].x && b.y === B[i].y));
      const m = D.MATCH.weak, wake = () => {}, i0 = idxOf(1, 3); let t = performance.now(), V = D.crowdView(i0, m, t, wake); t += 1500; for (let k = 0; k < 400 && !V.trail; k++){ V = D.crowdView(i0, m, t, wake); await new Promise(r => setTimeout(r, 25)); t += 30; }
      const W = D.rackWk(i0), G = D.CR_VIEW.get(m.pre + i0 + '@' + D.levelAt(i0)); out.worker = !!(G && G.s) && fin(G.s) === fin(D.simStk(W, ...shot(m.cue(W).ang, 52)));
      const g = D.gameAt(D.LIVE.c, D.LIVE.r), L0 = D.crLeft(g); A.menu[0].items.find(i => i.label === 'Show the weak leg').on(); out.shown = g.nine.left === L0 - 1 && g.balls.filter(b => b.face === 1 && b.leg != null).length === 2 * D.wkWeak(g.balls).feet.length;
      A.menu[0].items.find(i => i.label === 'Show the weak leg').on(); out.once = g.nine.left === L0 - 1; out.title = /^Weak spot — level \d · \d+ shots left · 0 of \d+ down · par \d+/.test(D.titleOf(g));
      g.ang = D.wkAim(g.balls); D.setPower(g, D.POWER_0); return out;
    });
    const gW = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, held: g.balls.filter(b => b.held).length, up: g.balls.filter(b => !b.sunk && b.y > 0).length, left: g.nine.left, said: g.nine.said } : null; });
    const w0 = await gW(); await page.keyboard.press('Space'); await drawn(page, 300); let w1 = await gW(); const s1 = w1; for (let k = 0; k < 60 && w1.anim; k++){ await drawn(page, 500); w1 = await gW(); }
    const ok = wk && wk.app && wk.laid === '40,6' && !wk.bad && wk.fell === '111' && wk.part && wk.next && wk.kept && wk.same && wk.more === 1 && wk.miss && wk.worker && wk.shown && wk.once && wk.title
      && w0 && w0.held > 20 && s1.shots === 1 && !w1.anim && w1.held === 0 && w1.up === 0 && /at once/.test(w1.said);
    if (!ok) failures.push('[weakspot] ' + JSON.stringify({ wk, w0, s1, w1 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} weak spot: eight buildings at levels 2 to 5 (${wk && wk.n && wk.n.join(' to ')} balls) stand and have one leg that fells them, that leg brings all of it down (${wk && wk.fell}), another leaves most standing where it was for the next shot, a miss leaves it alone, the same twice and on a worker, two shots more for all of it at once, the weak leg shown for a shot, the real Space brings it down`);
  }

  // BURST POOL (Dec 22: "yes, let's use the pool balls to explore the ideas of the paper"): a ball is a hundred motions that cancel. Its parts add to nothing and
  // half of those headed for a rail land within one distance of it either side; a soft hit opens nothing and a hard one opens the ball; a ball takes in
  // about a sixth of a touching one's parts, grows by them and stays shut, and between two it opens; a shot is the same twice over and on a worker, its
  // preview the flight's own start; the shots, stars and marks are kept as they should be, the white as it was; a board no one plays has its own game's balls; the real Space shoots.
  {
    current = 'burstpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'burstpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const bp = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Burst pool' }, idxOf = lv => { let i = 0; while (D.levelAt(i) !== lv) i++; return i; }, R = D.rackBst(0)[0].r;
      const shot = (a, p) => { const s = D.strikeOf(a, 0, 0, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; }, fin = s => s.final.map(b => [b.open ? 'o' : b.sunk ? 's' : '', b.x, b.z, b.m, b.took, b.q].join()).join(';'), ball = (n, x, z, more) => ({ ...D.rackBst(0)[n], n, x, z, q: null, ...more });
      { const U = D.bstWays(0.123); out.nought = Math.hypot(U.reduce((s, u) => s + u[0], 0), U.reduce((s, u) => s + u[1], 0)) < 1e-12 && U.length === 100; }
      out.racks = [2, 3, 4, 5].map(lv => { const B = D.rackBst(idxOf(lv)); return B.every((a, i) => Math.abs(a.x) < 10 - R && Math.abs(a.z) < 5 - R && B.every((b, j) => j >= i || Math.hypot(a.x - b.x, a.z - b.z) > 2 * R)) ? B.length - 1 : 'bad'; }).join();
      const full = [0, 3, { took: D.BST_FULL }], still = shot(Math.PI, 1);   // (a ball already full opens where it stands, before anything moves)
      { const s = D.simBurst([ball(0, -8, -4), ball(1, ...full)], ...still), o = s.bursts[0], U = D.bstWays(0.618), d = 2; let up = 0, half = 0; U.forEach(([c, q]) => { if (q > 0){ up++; if (Math.abs(d * c / q) <= d) half++; } }); out.half = half / up; out.all = s.bursts.length === 1 && o.on.every(n => n <= 0) && o.end.every(e => e > o.t); }
      { const one = D.simBurst([ball(0, -8, -4), ball(1, ...full), ball(2, 2 * R + 0.001, 3)], ...still), b = one.final[2]; out.took = b.took; out.shut = !b.open && Math.abs(b.m - 1 - b.took / 100) < 1e-9 && Math.abs(b.r - R * Math.cbrt(b.m)) < 1e-9;
        out.two = D.simBurst([ball(0, -8, -4), ball(1, ...full), ball(2, 2 * R + 0.001, 3), ball(3, 4 * R + 0.002, 3, { took: D.BST_FULL })], ...still).bursts.length; }
      // (line balls: their parts add to nothing too; one opens a ball far off along its line and sends nothing square to it; a roll along the line turns it, one
      //  across leaves it; until it opens it plays as any ball, to the bit; and parts left standing by a ball moving at their own speed do not hold the shot up)
      { const U = D.bstWays(0, 0.7), q0 = D.bstLay(0), far = (x, z) => D.simBurst([ball(0, -9, -4), ball(1, -6, 0, { took: D.BST_FULL, q: q0 }), ball(2, -6 + x, z)], ...still).final[2], roll = a => D.bstLine(D.simBurst([ball(0, -6, 0), ball(1, -4, 0, { q: D.bstLay(a) })], ...shot(0, 12)).final[1].q);
        const mv = D.simBurst([ball(0, -9, -4), ball(1, -8, 0, { took: D.BST_FULL, q: q0, vx: D.BST_C })], ...still), i = idxOf(5), L = D.rackBst(i), P = L.map(b => ({ ...b, q: null })), a = D.simBurst(L, ...shot(0.1, 14), true), b = D.simBurst(P, ...shot(0.1, 14), true);
        out.line = [Math.hypot(U.reduce((s, u) => s + u[0], 0), U.reduce((s, u) => s + u[1], 0)) < 1e-12, far(8 * R, 0).open === true, far(0, 8 * R).took === 0, Math.abs(roll(Math.PI / 2) - Math.PI / 2) < 0.03, Math.abs(roll(1) - 1) > 0.2,
          mv.frames.length < 600 && mv.bursts[0].on.some(n => n === -2), a.frames.every((f, k) => f.every((x, j) => Object.is(x, b.frames[k][j]))), a.turns.length === a.frames.length, [2, 3, 4, 5].map(lv => D.rackBst(idxOf(lv)).filter(b => b.q).length).join('') === '2334'].map(Number).join(''); }
      const line = [ball(0, -5, 0), ball(1, 0, 0), ball(2, 3, 3)]; out.soft = D.simBurst(line, ...shot(0, 14)).bursts.length; out.hard = D.simBurst(line, ...shot(0, 31)).bursts.length;
      const i3 = idxOf(3), B = D.rackBst(i3), a0 = shot(D.bstAim(B), 40), s = D.simBurst(B, ...a0), p = D.simBurst(B, ...a0, true); out.same = fin(s) === fin(D.simBurst(B, ...a0));
      out.prev = p.bursts.length > 0 && p.bursts[0].t === s.bursts[0].t && p.frames.length < s.frames.length && p.frames.every((f, k) => f.every((x, j) => Object.is(x, s.frames[k][j])));
      { const g = { balls: B, nine: { ...D.MATCH.burst.fresh(), kind: 'burst' }, lv: 3, idx: i3, potted: 0, shots: 1, auto: true }, L0 = D.crLeft(g); D.bstFinish(g, s); const w = g.balls[0]; out.rule = g.nine.left === L0 - 1 && g.nine.sank === s.bursts.length && g.nine.mark === s.bursts && w.r === R && w.m === 1 && !w.took && /opened, \d+ of their \d+ parts/.test(g.nine.said); }
      const m = D.MATCH.burst, wake = () => {}; let t = performance.now(), V = D.crowdView(i3, m, t, wake); t += 1500; for (let k = 0; k < 400 && !V.trail; k++){ V = D.crowdView(i3, m, t, wake); await new Promise(r => setTimeout(r, 25)); t += 30; }
      const G = D.CR_VIEW.get(m.pre + i3 + '@' + D.levelAt(i3)); out.worker = !!(G && G.s) && fin(G.s) === fin(D.simBurst(B, ...shot(m.cue(B).ang, 52)));
      // (each game's own balls on the same board, one game after another: they were kept by the board's number alone)
      out.own = ['stack', 'weak', 'crowd', 'burst'].map(k => { const q = D.MATCH[k]; return +(D.crowdView(i3, q, t, wake).B.map(b => b.x).join() === q.rack(i3).map(b => b.x).join()); }).join('');
      { const it = A.menu[0].items.find(i => typeof i.label === 'function' && /^Curve: /.test(i.label())), l0 = it.label(); it.on(); const l1 = it.label(); it.on(); out.curve = l1 !== l0 && it.label() === l0; }
      const g = D.gameAt(D.LIVE.c, D.LIVE.r); out.title = /^Burst pool — level \d · \d shots left · 0 of \d+ opened · par \d/.test(D.titleOf(g)); g.ang = D.bstAim(g.balls); D.setPower(g, D.POWER_0); return out;
    });
    const gB = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, left: g.nine.left, open: g.nine.sank, said: g.nine.said, marks: (g.nine.mark || []).length } : null; });
    const b0 = await gB(); await page.keyboard.press('Space'); await drawn(page, 300); let b1 = await gB(); const s1 = b1; for (let k = 0; k < 60 && b1.anim; k++){ await drawn(page, 500); b1 = await gB(); }
    const ok = bp && bp.app && bp.nought && bp.racks === '9,10,11,12' && bp.half === 0.5 && bp.all && bp.took >= 14 && bp.took <= 18 && bp.shut && bp.two === 3 && bp.soft === 0 && bp.hard === 1 && bp.same && bp.prev && bp.rule && bp.worker && bp.own === '1111' && bp.line === '111111111' && bp.curve && bp.title
      && b0 && b0.shots === 0 && s1.shots === 1 && !b1.anim && b1.open >= 1 && b1.marks === b1.open && b1.left === b0.left - 1;
    if (!ok) failures.push('[burstpool] ' + JSON.stringify({ bp, b0, s1, b1 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} burst pool: a ball's hundred parts add to nothing and half of those for a rail land within one distance of it (${bp && bp.half}), a soft hit opens nothing and a hard one the ball, a touching ball takes in ${bp && bp.took} and stays shut, between two it opens, line balls open along their line and turn as they roll (${bp && bp.line}), the same twice and on a worker, each game's own balls on a board no one plays, the preview the flight's own start, the rules and the curve's switch, the real Space opens ${b1 && b1.open}`);
  }

  // FLOCK POOL (Dec 24: "yes, build Flock pool"): the balls take fright at the white rolling near and turn together. One the white only passes runs from it,
  // no faster than its fright, and one behind the white's way or by a white standing still lies where it was; one too far to see it starts because its neighbour did;
  // the flocks stand on the table clear of each other; a shot is the same twice over and on a worker, its preview the flight's own start, still going; the eyes, a
  // pair to a ball, look at the white; a board no one plays has its flock standing till a shot is picked for it; crowd pool's rules; the real Space shoots.
  {
    current = 'flockpool';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'flockpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const fl = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Flock pool' }, idxOf = lv => { let i = 0; while (D.levelAt(i) !== lv) i++; return i; }, B2 = D.rackFlk(0), r = B2[1].r;
      const shot = (a, p) => { const s = D.strikeOf(a, 0, 0, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; }, fin = s => s.final.map(b => [b.sunk ? 's' : '', b.x, b.z].join()).join(';'), ball = (n, x, z) => ({ ...B2[n], n, x, z }), went = (s, B, i) => Math.hypot(s.final[i].x - B[i].x, s.final[i].z - B[i].z);
      out.racks = [2, 3, 4, 5].map(lv => { const B = D.rackFlk(idxOf(lv)); return B.every((a, i) => Math.abs(a.x) < 10 - a.r && Math.abs(a.z) < 5 - a.r && B.every((b, j) => j >= i || Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r)) ? B.length - 1 : 'bad'; }).join();
      // (the white along the middle: the 1 beside its way, the 2 out of its sight and next to the 1, the 3 far off by itself; the most any runs in a picture)
      const P = [ball(0, -8, -1), ball(1, -2, 0.7), ball(2, -2, 2.6), ball(3, 8, 4)], s = D.simFlk(P, ...shot(0, 20)), see = D.FLK_SEE[1], near = Math.hypot(0, 2.6 + 1) - 0.45 - r;
      let fast = 0; for (let k = 1; k < s.frames.length; k++) for (const i of [1, 2]){ const d = Math.hypot(s.frames[k][2 * i] - s.frames[k - 1][2 * i], s.frames[k][2 * i + 1] - s.frames[k - 1][2 * i + 1]) * 60; if (d > fast) fast = d; }
      out.passed = !s.contacts.some(c => c.a === 0 || c.b === 0) && went(s, P, 1) > 1 && s.final[1].z > 0.7; out.fast = fast > 1 && fast <= D.FLK_V * 1.01; out.calm = D.simFlk(P, ...shot(Math.PI, 3)).final.slice(1).every((b, i) => b.x === P[i + 1].x && b.z === P[i + 1].z);
      { const Q = [ball(0, -8, -2), ball(1, -2, 0.7), ball(2, -2, 2.6)], one = D.simFlk(Q, ...shot(0, 20)), alone = D.simFlk([Q[0], Q[2]], ...shot(0, 20)); out.passes = went(one, Q, 2) > 0.3 && alone.final[1].z === 2.6 && Math.hypot(0, 4.6) - 0.45 - r > see; }
      const i3 = idxOf(3), B = D.rackFlk(i3), a0 = shot(D.flkMid(B), 31), w = D.simFlk(B, ...a0), p = D.MATCH.flock.prev(B, ...a0); out.same = fin(w) === fin(D.simFlk(B, ...a0)) && !w.part;
      out.prev = p.part && p.frames.length < 60 && p.frames.every((f, k) => f.every((x, j) => Object.is(x, w.frames[k][j])));
      { const g = { balls: B, nine: { ...D.MATCH.flock.fresh(), kind: 'flock' }, lv: 3, idx: i3, potted: 0, shots: 1, auto: true }, pots = w.sunk.filter(q => q.n && q.pocket >= 0).length, lost = w.final[0].sunk ? 2 : 1; D.crFinish(g, w); out.rule = g.nine.left === 5 - lost && g.nine.sank === pots; }
      const m = D.MATCH.flock, wake = () => {}, i4 = idxOf(4) + 7; let t = performance.now(), V = D.crowdView(i4, m, t, wake); out.stands = V.B.length === 23 && V.pos.every(Boolean) && D.itemsOf(V).filter(i => i.kind === 'tsEyes').length === 22;
      for (let k = 0; k < 800 && !V.trail; k++){ await new Promise(q => setTimeout(q, 25)); t += 30; V = D.crowdView(i4, m, t, wake); }
      const G = D.CR_VIEW.get(m.pre + i4 + '@4'); out.worker = !!(G && G.s) && fin(G.s) === fin(D.simFlk(G.B, ...shot(G.ang, G.p)));
      const g = D.gameAt(D.LIVE.c, D.LIVE.r), L = D.liveView(g), E = D.itemsOf(L).filter(i => i.kind === 'tsEyes'), c = g.balls[0];
      out.eyes = E.length === 14 && E.every((e, k) => { const b = g.balls[k + 1], a = -2 * Math.atan2(e.rot[1], e.rot[3]), q = Math.atan2(c.z - b.z, c.x - b.x); return Math.cos(a - q) > 0.9999; });
      out.title = /^Flock pool — level 2 · 5 shots left · 0 of 14 down · par 10/.test(D.titleOf(g)); g.ang = D.flkMid(g.balls); D.setPower(g, D.POWER_0); return out;
    });
    const gF = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, left: g.nine.left, down: g.nine.sank, moved: g.balls.filter((b, i) => i && (b.sunk || Math.hypot(b.x - g.start0[i][0], b.z - g.start0[i][1]) > 0.05)).length } : null; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug, g = D.gameAt(D.LIVE.c, D.LIVE.r); g.start0 = g.balls.map(b => [b.x, b.z]); D.crLeft(g); });
    const f0 = await gF(); await page.keyboard.press('Space'); await drawn(page, 300); let f1 = await gF(); const s1 = f1; for (let k = 0; k < 60 && f1.anim; k++){ await drawn(page, 500); f1 = await gF(); }
    const ok = fl && fl.app && fl.racks === '14,18,22,26' && ['passed', 'fast', 'calm', 'passes', 'same', 'prev', 'rule', 'stands', 'worker', 'eyes', 'title'].every(k => fl[k] === true) && f0 && f0.shots === 0 && f0.moved === 0 && s1.shots === 1 && !f1.anim && f1.left < f0.left && f1.moved >= 7;
    if (!ok) failures.push('[flockpool] ' + JSON.stringify({ fl, f0, s1, f1 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} flock pool: a ball the white only passes runs from it, no faster than its fright, and starts the one beside it that had not seen it; none stirs for a white going the other way; ${fl && fl.racks} balls at levels 2 to 5; the same twice and on a worker, the preview the flight's own start; the eyes on the white; a flock standing till its shot is picked; the real Space sets ${f1 && f1.moved} of 14 running, ${f1 && f1.down} down`);
  }

  // OPPOSITES (Dec 24: "build Opposites next"): a red and a blue draw together and vanish where they meet, two alike push apart, each only when near enough to
  // stir a ball at rest; every crystal stands by itself, as many red as blue, none in a pocket (there are none); the k-th pair of a shot is worth k, three
  // shots a board; the same twice over and on a worker, its preview the flight's own start; each pair's worth rises where it met; the real Space shoots.
  {
    current = 'opposites';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'opposites')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const op = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Opposites' }, by = (lv, n) => { const o = []; for (let i = 0; o.length < n; i++) if (D.levelAt(i) === lv) o.push(i); return o; }, B2 = D.rackOpp(by(2, 1)[0]), r = B2[1].r;
      const shot = (a, p) => { const s = D.strikeOf(a, 0, 0, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; }, fin = s => s.final.map(b => [b.sunk ? 's' : '', b.x, b.z].join()).join(';'), red = B2.find(b => b.pole > 0), blue = B2.find(b => b.pole < 0);
      out.racks = [2, 3, 4, 5].map(lv => { const R = by(lv, 60).map(D.rackOpp); return R.every(B => !D.oppPull(B.map(b => ({ ...b })), 1) && B.reduce((s, b) => s + (b.pole || 0), 0) === 0 && B.every((a, i) => Math.abs(a.x) < 10 - a.r && Math.abs(a.z) < 5 - a.r && B.every((b, j) => j >= i || Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r))) ? [...new Set(R.map(B => B.length - 1))].sort().join('/') : 'bad'; }).join();
      // (two balls by themselves, the white rolling the other way: near enough to stir at 1.15 apart by the pull's own law, too far at 1.6)
      const two = (a, b, d) => { const B = [{ ...B2[0], x: -6, z: 3 }, { ...a, n: 1, x: 3, z: 0 }, { ...b, n: 2, x: 3 + d, z: 0 }], s = D.simOpp(B, ...shot(Math.PI, 3)), f = s.final; return { met: s.met.length, gone: f[1].sunk && f[2].sunk, apart: Math.abs(f[2].x - f[1].x), s }; }, near = Math.sqrt(D.OPP_K / D.OPP_HOLD) * 0.98;
      { const P = two(red, blue, near), Q = two(red, red, near), F = two(red, blue, 1.6), G = two(blue, blue, 1.6); out.pull = near > 2 * r && P.met === 1 && P.gone && !P.s.sunk.length && Math.abs(P.s.met[0].x - 3 - near / 2) < 0.02; out.push = Q.met === 0 && !Q.gone && Q.apart > near + 0.2; out.stay = !F.met && [F, G].every(q => q.s.final[1].x === 3 && q.s.final[2].x === 4.6); }
      const i3 = by(3, 1)[0], B = D.rackOpp(i3), a0 = shot(D.oppMid(B), 31), w = D.simOpp(B, ...a0), p = D.MATCH.opp.prev(B, ...a0), k = w.met.length; out.same = fin(w) === fin(D.simOpp(B, ...a0)) && !w.part && k > 2 && w.met.every((o, j) => (!j || o.t >= w.met[j - 1].t) && B.find(b => b.n === o.a).pole !== B.find(b => b.n === o.b).pole) && w.final.filter(b => b.sunk).length === 2 * k;
      out.prev = p.part && p.frames.length < 90 && p.frames.every((f, k) => f.every((x, j) => Object.is(x, w.frames[k][j])));
      { const g = { balls: B, nine: { ...D.MATCH.opp.fresh(), kind: 'opp' }, lv: 3, idx: i3, potted: 0, shots: 1, auto: true }; D.oppFinish(g, w); out.rule = g.nine.left === 2 && g.nine.sank === k && g.nine.pts === k * (k + 1) / 2 && g.nine.said === k + ' pairs in one chain, ' + g.nine.pts + ' points'; }
      const m = D.MATCH.opp, wake = () => {}, i4 = by(4, 9)[8]; let t = performance.now(), V = D.crowdView(i4, m, t, wake); out.stands = V.B.length === D.rackOpp(i4).length && V.pos.every(Boolean);
      for (let k = 0; k < 800 && !V.trail; k++){ await new Promise(q => setTimeout(q, 25)); t += 30; V = D.crowdView(i4, m, t, wake); }
      const G = D.CR_VIEW.get(m.pre + i4 + '@4'); out.worker = !!(G && G.s) && G.s.met.length > 3 && fin(G.s) === fin(D.simOpp(G.B, ...shot(G.ang, G.p)));
      if (out.worker){ const o = G.s.met[2], V3 = D.crowdView(i4, m, G.at + 1000 * (o.t + 0.2), wake), I = []; D.oppItems(I, V3); out.worth = I.filter(i => i.kind === 'tg51' && Math.abs(i.u - D.Ub(o.x)) < 1e-9).length === 1; }
      const g = D.gameAt(D.LIVE.c, D.LIVE.r), c = g.balls[0], N = g.balls.slice(1).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; out.aim = Math.abs(g.ang - Math.atan2(N.z - c.z, N.x - c.x)) < 0.02;
      out.title = new RegExp('^Opposites — level 2 · 3 shots left · 0 points · par ' + D.oppPar(g) + ' · 0 of ' + (g.balls.length - 1) / 2 + ' pairs met').test(D.titleOf(g)) || D.titleOf(g);
      g.ang = D.oppMid(g.balls); D.setPower(g, D.POWER_0); return out;
    });
    const gO = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r); return g ? { shots: g.shots, anim: !!g.anim, left: g.nine.left, pairs: g.nine.sank, pts: g.nine.pts || 0, gone: g.balls.filter(b => b.sunk).length, heard: D.heard.met } : null; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.crLeft(D.gameAt(D.LIVE.c, D.LIVE.r)); });
    const o0 = await gO(); await page.keyboard.press('Space'); await drawn(page, 300); let o1 = await gO(); const s1 = o1; for (let k = 0; k < 60 && o1.anim; k++){ await drawn(page, 500); o1 = await gO(); }
    const n = o1.pairs, ok = op && op.app && op.racks === '20/24,24/28/30/32,28/32/36,32/36/40/44' && ['pull', 'push', 'stay', 'same', 'prev', 'rule', 'stands', 'worker', 'worth', 'aim', 'title'].every(k => op[k] === true) && o0 && o0.shots === 0 && o0.left === 3 && s1.shots === 1 && !o1.anim && o1.left === 2 && n > 2 && o1.pts === n * (n + 1) / 2 && o1.gone === 2 * n && o1.heard - o0.heard === n;
    if (!ok) failures.push('[opposites] ' + JSON.stringify({ op, o0, s1, o1 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} opposites: a red and a blue near enough draw together and vanish, two alike push apart, farther off none stirs; every crystal of ${op && op.racks} balls at levels 2 to 5 stands, half of it red; the same twice and on a worker, the preview the flight's own start; a real Space met ${n} pairs in one chain for ${o1.pts} points, each heard`);
  }

  // DARK TABLE (Dec 25: "build Dark table next"): only what the white lights is seen. Mostly what must not be: at the start not a ball is drawn, on the board or its
  // minimap, nor is one in the view that First person reads; aimed dead at one in the dark, the shot seen ahead goes straight through it, no slope is shown beside it and the cue has not turned to
  // it. A ball the white is by is drawn, seen ahead and sloped; one it has passed fades to nothing in DK_GLOW seconds; a replay is as dark; the rack over, all are lit.
  // The racks keep clear of where the white is dragged; a board no one plays has its shot picked on a worker and is dark too; the real Space shoots.
  {
    current = 'darktable';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'darktable')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const dk = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Dark table' }, by = (lv, n) => { const o = []; for (let i = 0; o.length < n; i++) if (D.levelAt(i) === lv) o.push(i); return o; }, L = D.LIVE;
      out.racks = [2, 3, 4, 5].map(lv => { const R = by(lv, 40).map(D.rackDk); return R.every(B => B.every((a, i) => a.face !== 8 && Math.abs(a.x) < 10 - a.r && Math.abs(a.z) < 5 - a.r && (a.cue ? a.x <= -D.LX / 4 : a.x > -D.LX / 4 + 1) && B.every((b, j) => j >= i || Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r + 0.1))) ? [...new Set(R.map(B => B.length - 1))].join('/') : 'bad'; }).join();
      const balls = V => D.itemsOf(V).filter(i => /^tsB\d+$/.test(i.kind)).length, view = () => D.viewOf(L.c, L.r, 900), onMap = () => D.MAP.sig.split('#')[0].split('|').filter(q => q.includes(':')).length;
      const g = D.gameAt(L.c, L.r), w = g.balls[0], far = g.balls.slice(1).reduce((a, b) => b.x > a.x ? b : a), at = b => Math.atan2(b.z - w.z, b.x - w.x), save = g.balls.map(b => ({ ...b })), a0 = g.ang; let V = view();
      out.dark = balls(V) === 1 && V.pos.filter(Boolean).length === 1 && onMap() === 1 && V.B.every(b => b.cue || b.sunk) && Math.abs(Math.tan(a0) - w.z / w.x) < 1e-9;
      g.balls.forEach((b, i) => { if (i && b !== far){ b.sunk = true; } }); g.ang = at(far); g.dirty = true; V = view();
      const st = D.strikeOf(g.ang, 0, 0, 31, 0.6, 0), real = D.simulate(g.balls, st.u, st.speed, st.w, st.vy), K = 1 + g.balls.indexOf(far) - 1; out.through = !!V.sim && !V.sim.first && !V.sim.contacts.length && real.first && real.first.n === far.n && !D.cutOf(g, w);
      w.x = far.x - 1.6; w.z = far.z; g.ang = 0.1; g.dirty = true; V = view(); out.lit = balls(V) === 2 && onMap() === 2 && !!V.sim && V.sim.first && V.sim.first.n === far.n && !!D.cutOf(g, w);
      { const T = (real.frames.length - 1) / 60, G = D.DK_GLOW[1], e = real.final[K], pos = real.final.map(b => b.sunk ? null : [b.x, b.z, 0]), hit = real.contacts.find(c => c.a === far.n || c.b === far.n).t, P = t => { const F = real.frames[Math.min(real.frames.length - 1, Math.floor(t * 60))]; return real.final.map((b, i) => isNaN(F[2 * i]) ? null : [F[2 * i], F[2 * i + 1], 0]); };
        const now = D.dkLit(P(hit), 0, 2, { s: real, t: hit })[K], B2 = [{ ...real.final[0], x: -9, z: -4 }], end = t => D.dkLit(real.final.map((b, i) => i ? [b.x, b.z, 0] : [30, 30, 0]), 0, 2, { s: real, t })[K]; out.fades = now > 0.9 && end(T + G + 0.1) === 0 && [0.2, 0.6, 1, 1.4, 1.8, 2.2].map(d => end(hit + d)).every((x, i, q) => !i || x <= q[i - 1] + 1e-9 || hit + 0.2 * i < T); }
      g.balls = save; g.ang = a0; g.dirty = true; view();
      const m = D.MATCH.dark, wake = () => {}, i4 = by(4, 9)[8]; let t = performance.now(), W = D.crowdView(i4, m, t, wake); out.stands = W.B.length === 12 && balls(D.dkVeil(W)) === 1;
      for (let k = 0; k < 800 && !W.trail; k++){ await new Promise(q => setTimeout(q, 25)); t += 30; W = D.crowdView(i4, m, t, wake); }
      const G = D.CR_VIEW.get(m.pre + i4 + '@4'); out.worker = !!(G && G.s); let most = 0, least = 99; for (let k = 0; out.worker && k < G.s.frames.length; k += 10){ const n = balls(D.dkVeil(D.crowdView(i4, m, G.at + k * 1000 / 60, wake))); most = Math.max(most, n); least = Math.min(least, n); } out.shows = most > 2 && least <= 2 && most < 12 || [most, least];
      out.title = /^Dark table — level 2 · 8 shots left · 0 of 9 down · par 4 · your break: drag the white/.test(D.titleOf(g)) || D.titleOf(g); g.ang = 0.12; D.setPower(g, D.POWER_0); return out;
    });
    const gD = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r), V = D.viewOf(L.c, L.r, 900); return g ? { shots: g.shots, anim: !!g.anim, left: g.nine.left, on: g.balls.filter(b => !b.sunk).length, seen: V.pos.filter(Boolean).length, over: g.nine.over } : null; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.crLeft(D.gameAt(D.LIVE.c, D.LIVE.r)); });
    const d0 = await gD(); await page.keyboard.press('Space'); await drawn(page, 300); let d1 = await gD(), most = 0; const s1 = d1; for (let k = 0; k < 90 && d1.anim; k++){ await drawn(page, 200); d1 = await gD(); most = Math.max(most, d1.seen); }
    await drawn(page, 3200); const d2 = await gD(), near = await page.evaluate(() => { const D = window.getFieldApp()._debug, g = D.gameAt(D.LIVE.c, D.LIVE.r), w = g.balls[0]; return g.balls.filter(b => !b.sunk && (b.cue || D.dkLight(Math.hypot(b.x - w.x, b.z - w.z), D.DK_REACH[1]) > D.DK_LEAST)).length; });
    // (the replay, then the lights at the end)
    const rp = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.gameAt(L.c, L.r); window.getFieldApp().onPlayAct(L.c, L.r, 'rp'); const V = D.viewOf(L.c, L.r, 900), r = !!g.rp && !V.sim && V.pos.filter(Boolean).length === 1; D.rpGo(g, g.log.length); return r && !g.rp; });
    await page.evaluate(() => { const D = window.getFieldApp()._debug, g = D.gameAt(D.LIVE.c, D.LIVE.r); g.nine.left = 1; g.ang = 0.5; g.dirty = true; }); await page.keyboard.press('Space'); for (let k = 0, q = null; k < 90 && !(q && q.over); k++){ await drawn(page, 200); q = await gD(); } await drawn(page, 1500); const d3 = await gD();   // (waited for, not skipped by a second Space: on a slow machine the shot had ended by then, and that racked a new game)
    const ok = dk && dk.app && dk.racks === '9,10,11,12' && ['dark', 'through', 'lit', 'fades', 'stands', 'worker', 'shows', 'title'].every(k => dk[k] === true) && d0 && d0.seen === 1 && s1.shots === 1 && !d1.anim && d1.left < 8 && most > 1 && d2.seen === near && rp && d3.over === 1 && d3.seen === d3.on;
    if (!ok) failures.push('[darktable] ' + JSON.stringify({ dk, d0, s1, d1, most, d2, near, rp, d3 }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} dark table: of ${dk && dk.racks} balls at levels 2 to 5 none is drawn at the start, on the table or its minimap; the shot seen ahead goes straight through a ball in the dark and nothing marks it; one by the white is seen, and one it has passed fades away; a real Space lit ${most - 1} at once, the replay as dark; at the end all ${d3.on} are lit`);
  }

  /* A FINGER'S DRAG OF A BALL (Dec 25): the press and its first two moves sent together, the rest one by one. The browser answers a touch as a frame begins and keeps a finger's
     first few pixels to itself, so with each touch sent on the answer to the last the page heard of no move for two or three frames; at a third of a second a frame that is
     longer than a hold takes (0.6 s), and the field, rightly, turned the view instead: the white did not move on 1 drag of 8, and on 3 of 4 with the frames slowed further. So: 25 of 25. */
  const dragOff = async at => { const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await Promise.all([send('touchStart', at(0)), send('touchMove', at(0.2)), send('touchMove', at(0.4))]); for (const f of [0.6, 0.8, 1]) await send('touchMove', at(f)); await send('touchEnd', []); };
  // ENCORE (Dec 25: "build Encore": "After each one, the balls go back to where they started. When you shoot again, all your earlier shots fire at the same moment as
  // the new one … and only that last run counts … moving the white before each shot gives each one its own starting place."). An earlier shot flies as it did when it
  // was played, until something new touches it; the shot seen ahead is the run itself, cut short by the level; the cue pressed untouched five times makes par on few
  // boards; a board no one plays has its five shots picked on a worker. Then a game with the real Space and a real finger: after each run every ball is back to the bit,
  // the white just struck stands where it was struck from, one more fires each time, a press while the balls go back shoots nothing, and only the fifth run is scored.
  {
    current = 'encore';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'encore')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const en = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = { app: A.name === 'Encore' }, by = (lv, n) => { const o = []; for (let i = 0; o.length < n; i++) if (D.levelAt(i) === lv) o.push(i); return o; }, L = D.LIVE, hit = (B, a, p, x = 0, y = 0) => { const s = D.strikeOf(a, x, y, p, 0.6, 0); return [s.u, s.speed, s.w, s.vy]; };
      out.racks = [2, 3, 4, 5].every(lv => by(lv, 30).every(i => { const B = D.rackEnc(i); return B.length === 16 && JSON.stringify(B) === JSON.stringify(D.rackEnc(i)) && B.every((a, k) => Math.abs(a.z) < 5 - a.r && (a.cue ? a.x <= -D.LX / 4 : a.x > -2.1 && a.x < 10 - a.r) && B.every((b, j) => j >= k || Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r)); }));
      // (one shot, struck off its middle, then the same again as an earlier one with the new white all but still in a corner, well out of its way)
      let far = 0, same = 0; for (let i = 0; i < 12; i++){ const B = D.rackEnc(i), s1 = D.simEnc(B, ...hit(B, (i - 6) * 0.07, 24 + 2 * i, (i % 3 - 1) * 0.3, (i % 4 - 1.5) * 0.2)), C = [D.ballOf(0, -9.4, 4.4), ...B.slice(1), D.encOf(B[0], s1.struck, 1)], s2 = D.simEnc(C, Math.PI, 0.001, [0, 0, 0], 0);
        if (s2.contacts.some(c => c.a === 0 || c.b === 0)) continue; same++; const K = Math.min(s1.frames.length, s2.frames.length); for (let k = 0; k < K; k += 5) for (let j = 0; j < 16; j++) for (const e of [0, 1]){ const a = s1.frames[k][2 * j + e], b = s2.frames[k][2 * (j || 16) + e]; far = Math.max(far, isNaN(a) !== isNaN(b) ? 9 : isNaN(a) ? 0 : Math.abs(a - b)); } }
      out.again = same >= 8 && far < 1e-4 || [same, far];
      out.ahead = [2, 3, 4, 5].every(lv => { const B = D.rackEnc(by(lv, 1)[0]), h = hit(B, D.encAim(B), 40), s = D.simEnc(B, ...h), p = D.encPrev(B, ...h), K = Math.round(D.ENC_AHEAD[lv - 1] * 60); return s.frames.length > K + 1 && p.part && p.frames.length === K + 1 && p.frames.every((f, k) => f.every((x, j) => Object.is(x, s.frames[k][j]))) && p.sunk.every(q => q.t <= D.ENC_AHEAD[lv - 1]); });
      { let made = 0, n = 0; for (const lv of [2, 3, 4, 5]) for (const i of by(lv, 6)){ const g = { auto: true, idx: i, lv, balls: D.rackEnc(i), potted: 0, nine: { kind: 'enc', sank: 0 } }; while (!g.nine.over) D.encFinish(g, D.simEnc(g.balls, ...hit(g.balls, D.encAim(g.balls), 31))); n++; if (g.nine.sank >= D.crPar(g)) made++; } out.space = made <= n / 6 || made + ' of ' + n; }
      const m = D.MATCH.enc, wake = () => {}, i4 = by(4, 9)[8]; let t = performance.now(), W = D.crowdView(i4, m, t, wake); out.stands = W.B.length === 16;
      for (let k = 0; k < 800 && !W.trail; k++){ await new Promise(q => setTimeout(q, 25)); t += 30; W = D.crowdView(i4, m, t, wake); }
      const G = D.CR_VIEW.get(m.pre + i4 + '@4'), F = G && G.s && G.s.frames; out.idle = !!F && G.B.filter(b => b.enc).length === 4 && G.B.filter(b => b.enc || b.cue).every(b => { const i = G.B.indexOf(b); return Math.hypot(F[3][2 * i] - b.x, F[3][2 * i + 1] - b.z) > 0.3; }) && D.encDown(G.s) > 0;
      D.LIVE = L; A.onReset(L.c, L.r); const g = D.gameAt(L.c, L.r); D.setPower(g, D.POWER_0); out.title = /^Encore — level 2 · shot 1 of 5, only the fifth counts · par 5 · your break: drag the white/.test(D.titleOf(g)) || D.titleOf(g); return out;
    });
    const gE = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.gameAt(L.c, L.r), V = D.viewOf(L.c, L.r, 900), N = g.nine, W = window.FIELD_WORLD, T = W.target, Q = window.LAB || {}, bW = W.boardW(), w = g.balls[0];
      const px = (x, z) => { const v = new W.THREE.Vector3(T.boardX + (0.5 - D.Ub(x)) * bW * (Q.cellW || 1), 0, T.boardZ + (0.5 - D.Vb(z)) * bW * (Q.cellH || 1)).project(W.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
      return { shots: g.shots, anim: !!g.anim, back: !!N.back, sank: N.sank, over: N.over, stars: N.stars, ang: g.ang, w: [w.x, w.z], from: px(w.x, w.z), to: px(w.x - 1.2, w.z), balls: g.balls.filter(b => b.n > 0 && b.n < 100).map(b => [b.x, b.z, b.sunk]).join('|'), enc: g.balls.filter(b => b.enc).map(b => [b.n, b.x, b.z, ...b.enc].join()),
        shown: V.pos.filter(Boolean).length, aims: !!V.cue, best: D.BEST[D.crKey(g)], par: D.crPar(g), title: D.titleOf(g), down: g.log && g.log.length ? D.encDown(D.simEnc(g.log[g.log.length - 1].balls, ...g.log[g.log.length - 1].shot)) : 0 }; });
    const until = async f => { let q = await gE(); for (let k = 0; k < 120 && !f(q); k++){ await drawn(page, 150); q = await gE(); } return q; };
    const E0 = await gE(), runs = [], bad = []; let q = E0, early = null, moved = 0;
    for (let k = 1; k <= 5; k++){
      if (k === 3){   // (the third white, moved by a real finger, the view come to rest behind it first)
        await page.evaluate(() => window.__settle && window.__settle()); q = await gE();
        const at = f => [{ x: q.from[0] + (q.to[0] - q.from[0]) * f, y: q.from[1] + (q.to[1] - q.from[1]) * f, id: 1 }];
        await dragOff(at); await drawn(page, 300); const a = await gE(); moved = Math.hypot(a.w[0] - q.w[0], a.w[1] - q.w[1]); if (a.shots !== 2 || a.enc.join() !== q.enc.join() || a.balls !== q.balls) bad.push(['drag', a]); q = a; }
      const was = q; await page.keyboard.press('Space'); q = await until(x => x.shots === k && !x.anim); const hold = q;
      if (k === 1){ await page.evaluate(() => { const N = (D => D.gameAt(D.LIVE.c, D.LIVE.r))(window.getFieldApp()._debug).nine; if (N.back) N.back.t0 = performance.now() + 60000; }); early = await gE(); await page.keyboard.press('Space'); await drawn(page, 200); }   // (the balls going back held there, a press then shoots nothing and sets the table)
      if (k < 5) q = await until(x => !x.back); runs.push([k, hold.down, q.sank]);
      if (k < 5 && !(q.shots === k && !q.anim && q.balls === E0.balls && q.enc.length === k && q.enc.slice(0, -1).join() === was.enc.join() && q.enc[k - 1].startsWith([100 + k, ...was.w].join()) && q.w.join() !== was.w.join() && q.shown === 16 + k && q.aims && !q.over && q.sank === hold.down && q.best === E0.best)) bad.push([k, was, q]);
    }
    const ok = en && ['app', 'racks', 'again', 'ahead', 'space', 'stands', 'idle', 'title'].every(k => en[k] === true) && !bad.length && moved > 0.8 && early && early.back && early.shown === 16 && !early.aims
      && q.over === 1 && !q.aims && q.sank === runs[4][1] && q.stars === (q.sank >= q.par ? 3 : q.sank * 4 >= q.par * 3 ? 2 : 1) && q.best >= q.stars && /on the fifth, tap to rack again/.test(q.title);
    if (!ok) failures.push('[encore] ' + JSON.stringify({ en, bad, moved, early, runs, q }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} encore: an earlier shot flies again as it did; five real presses of Space sank ${runs.map(r => r[1]).join(', ')}, the balls back in their places after each of the first four and one more white firing each time (the third moved ${moved.toFixed(1)} by a real finger); the score is the fifth run's ${q.sank}; the shot seen ahead is the run's own start; the cue left alone makes par on few boards; a board no one plays fires five at once`);
  }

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
    await page.keyboard.press('Escape'); await drawn(page, 1500); const back = await gT(); await page.evaluate(() => window.__settle && window.__settle()); await tap((await gT()).edge, 600); const again = await until(x => x.pulls === 0 && x.still);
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
