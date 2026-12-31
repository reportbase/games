// Smoke test, part 5 of 10: the tanks, trick shots, Sudoku, Missile Command's look, Hashi, the game lab, and the pool games to Encore.
//
//   node tests/part5.mjs            this part alone (LIBS_DIR, BASE_URL, SETTLE_MS and CHROMIUM_PATH as for npm test)
//   SHARD=5/10 node tests/smoke.mjs  the same, by the runner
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

} catch (e){
  failures.push(`[${current}] ${e.message}`);
}

await T.finish();
