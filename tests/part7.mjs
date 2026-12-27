// Smoke test, part 7 of 7: bowling, bumper pool, the marble run, playing with the row shut, Bejeweled, air hockey's corners, Asteroids, the Difficulty and
// the board lock, Invaders, Board War, Simon's songs, Bell pond, Rill, Burning glass, Rubber band, Suds, Crackle, Crease and Marbling.
//
//   node tests/part7.mjs            this part alone (LIBS_DIR, BASE_URL, SETTLE_MS and CHROMIUM_PATH as for npm test)
//   SHARD=7/7 node tests/smoke.mjs  the same, by the runner
//   npm test                        every part, then the course test
//
// Cut from tests/smoke.mjs (12 Nov 2026) as it stood: the checks and their comments are unchanged. What every part
// needs (the server, the browser, the page loaded, the failures and how a run ends) is tests/harness.mjs.

import { begin, onClock, drawn, frame, barUp, farStill } from './harness.mjs';

let current = 'page load';
const T = await begin(7, () => current);
const { page, failures } = T;

try {
  // (CURLING ON THE POOL TABLE was checked here from Nov 25 until Nov 26: "Remove curling game.")

  // BOWLING ON THE POOL TABLE (Nov 25: "Let's rewrite it to use the pool engine and camera.   The pins should be pool balls but otherwise follow bowling
  // rules.", then "remove the cushions, of the ball goes off the board it falls in a ditch", then "Make the balls slighty bigger.", then "Leave the balls
  // in the ditch.   Let the player hit the cue ball from the ditch. … The balls in the ditch block other balls from going in the ditch.", then "The balls
  // can move in the ditch lateraly.  Make this a two player game, first player to clear his balls wins", then "Add the full rack of balls."): the rack, the solids and the stripes one each
  // on every pair of mirrored spots; on balls made up, the turn kept by clearing one's own, passed otherwise, all five cleared a win; in a shot, a ball
  // off the side on the ditch's middle line, a ball in the ditch knocked along it and staying on its line, one keeping another out; the computer's
  // ball; the real Enter bowling; a board no one plays bowling
  current = 'bowling';
  {
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bowling')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const bw = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {}, LX = 20, LZ = 10, oz = LZ / 2 + D.BWL_DW / 2, ox = LX / 2 + D.BWL_DW / 2, G = D.BWL_GRP;
      const B = D.rackB(7), sp = b => D.bwlSpots(7)[b.spot], at = s => B.find(b => b.spot === s), grp = b => G[0].includes(b.n) ? 0 : G[1].includes(b.n) ? 1 : -1;
      out.rack = B.length === 16 && B[0].cue && B.every(b => b.r === D.BWL_R) && B.slice(1).every(b => b.x === sp(b)[0] && b.z === sp(b)[1] && Math.abs(b.x) < LX / 2 - b.r)
        && [...D.BWL_PAIRS, D.BWL_MID].every(([p, q]) => grp(at(p)) + grp(at(q)) === 1 && grp(at(p)) >= 0) && at(D.BWL_EIGHT).n === 8
        && JSON.stringify(D.rackB(7)) === JSON.stringify(B);
      // a rack a board (Nov 26: "5"): the spacing and the place differ by board, the last row always on the table
      { const racks = [0, 7, 41, 300, 2024].map(i => D.rackB(i)); out.racks = new Set(racks.map(R => R.slice(1).map(b => b.x.toFixed(2)).join())).size >= 4
          && racks.every(R => R.every(b => Math.abs(b.x) < LX / 2 - b.r && Math.abs(b.z) < 5 - b.r)); }
      const L = D.LIVE, k = L && L.c + '_' + L.r; if (!k) return { ...out, none: true };
      out.name = A.name; out.start = (() => { const g = D.GAMES.get(k) || D.gameAt(L.c, L.r); return [g.balls.length, g.nine.hand, g.nine.turn, /^Bowling/.test(D.bwlTitle(g))].join(); })();
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      // a ball made up: the balls in `ditch` (and the white, if `wd`) in the ditch
      const play = (h, ditch, wd = false) => { const s = { first: { n: 1, rails: 0 }, sunk: [], contacts: [], cushions: [],
        final: h.balls.map(b => b.cue ? { ...b, x: -2, z: wd ? oz : 0, ditch: wd } : ditch.includes(b.n) ? { ...b, z: -oz, ditch: true, rail: [1, 0], rp: -oz } : { ...b }) };
        h.anim = { s }; D.bwlFinish(h, s); return [h.nine.turn, D.bwlCleared(h.balls).join('/'), h.nine.over].join(';'); };
      let h = fresh(); out.turns = [play(h, [3]), play(h, [3, 11]), play(h, [3, 11]), play(h, [3, 11, 1, 2, 4, 5, 6, 7]), play(h, [3, 11, 1, 2, 4, 5, 6, 7, 8])].join(' ');
      out.stars = [h.nine.stars, /you won/.test(D.bwlTitle(h))].join();
      h = fresh(); out.lost = [play(h, [9]), play(h, [9, 8])].join(' ');
      // a scratch (Nov 26): the white in the gutter passes the turn though one of yours went in, the white in hand on the head string; the 8 on a scratch loses
      h = fresh(); out.scratch = [play(h, [3], true), h.nine.hand, h.balls[0].x === -5 && !h.balls[0].ditch, /scratch/.test(h.nine.said)].join();
      h = fresh(); play(h, [1, 2, 3, 4, 5, 6]); out.scratch8 = play(h, [1, 2, 3, 4, 5, 6, 7, 8], true);
      // the ditch in a shot
      { const B0 = D.rackB(0), sd = D.simB(B0, Math.PI / 3, 40, [0, 0, 0], 0), w0 = sd.final[0];
        out.fell = w0.ditch && !w0.sunk && (Math.abs(Math.abs(w0.z) - oz) < 1e-6 || Math.abs(Math.abs(w0.x) - ox) < 1e-6);
        // a ball in the ditch, the white rolled along the ditch at it: knocked along, on its line
        const p = { ...B0[1], x: -6, z: oz, ditch: true, rail: [1, 0], rp: oz };
        const B1 = [{ ...B0[0], x: -9, z: oz, ditch: true }, p], s1 = D.simB(B1, 0, 20, [0, 0, 0], 0), f1 = s1.final[1];
        out.along = [f1.x > -4, Math.abs(f1.z - oz) < 1e-9, f1.ditch].join();
        // the white from the table, glancing it: it rolls along, still on its line
        const B2 = [{ ...B0[0], x: -7.5, z: 2 }, p], s2 = D.simB(B2, Math.atan2(oz - 2, -6 + 0.9 * D.BWL_R - -7.5), 24, [0, 0, 0], 0), f2 = s2.final[1];
        out.glance = [Math.abs(f2.x + 6) > 0.3, Math.abs(f2.z - oz) < 1e-9].join();
        // square at it: the white kept out; the ditch empty, it falls in
        const B3 = [{ ...B0[0], x: -6, z: 0 }, p], s3 = D.simB(B3, Math.PI / 2, 14, [0, 0, 0], 0), s4 = D.simB([B3[0]], Math.PI / 2, 14, [0, 0, 0], 0);
        out.block = [!(s3.final[0].ditch && s3.final[0].z > 0), s4.final[0].ditch && s4.final[0].z > 0].join(); }   // (kept out on that side: square at it, it rebounds back across)
      h = fresh(); const P = D.matchPlan(D.MATCH.bowl, h, 4); out.plan = isFinite(P.score) && isFinite(P.a) && P.p >= 2;
      fresh();
      return out;
    });
    const g1 = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r);
      return g ? { shots: g.shots, anim: !!g.anim, moves: g.nine.moves.length, over: g.nine.over } : null; });
    await page.keyboard.press('Enter'); await drawn(page, 300);
    const went = await g1();
    for (let k = 0; k < 120 && (await g1()).anim; k++) await frame(page, 300);
    const after = await g1();
    const rec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(40, true);
      const at = k => JSON.stringify(Array.from(R.s.frames[Math.floor(k * (R.s.frames.length - 1))]).map(v => isNaN(v) ? null : +v.toFixed(2)));
      return { shots: R.shots, over: R.over, moves: at(0) !== at(1), again: D.nineRecSoon(40) === R, kind: R.S.kind }; });
    const ok = bw && !bw.none && bw.rack && bw.racks && bw.name === 'Bowling' && bw.start === '16,true,0,true'
      && bw.turns === '0;1/0;0 1;1/1;0 0;1/1;0 0;7/1;0 0;7/1;1' && bw.stars === '3,true' && bw.lost === '1;0/1;0 1;0/1;1' && bw.scratch === '1;1/0;0,true,true,true' && bw.scratch8 === '0;7/0;2'
      && bw.fell && bw.along === 'true,true,true' && bw.glance === 'true,true' && bw.block === 'true,true' && bw.plan
      && went && went.shots === 1 && after && !after.anim && after.moves === 1
      && rec.kind === 'bowl' && rec.shots >= 3 && rec.moves && rec.again;
    if (!ok) failures.push('[bowling] ' + JSON.stringify({ bw, went, after, rec }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} bowling on the pool table (the full rack, the solids and the stripes racked fairly and the 8 in the middle; the turn kept by clearing one's own, passed otherwise, all seven then the 8 a win, the 8 too soon a loss, a scratch passing the turn with the white in hand, the 8 on a scratch a loss; a ball off the side on the ditch's line, one in it knocked along it, one keeping another out; the real Enter bowled; a board no one plays bowled ${rec.shots} balls${rec.over ? ', to a win' : ''})`);
  }

  // BUMPER POOL (Nov 25: "Then create a bumper pool game."): the rack (five a side, no white, the marked one struck first); on balls made up a ball
  // before its marked one brought back and the turn passed, one in its own pocket keeping the turn, one in the wrong pocket brought back, all five a
  // win; in shots a ball off a bumper that does not move, a ball between the guards into its pocket; a press picking a ball only once the marked
  // one is in; the computer's shot; the real Enter; a board no one plays
  current = 'bumper pool';
  {
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bumperpool')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const bp = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {};
      const B = D.rackBp(); out.rack = B.length === 10 && !B.some(b => b.n === 0) && B.filter(b => b.cue).map(b => b.n).join() === '16'
        && B.every(b => b.x === D.BP_START[b.n][0] && b.z === D.BP_START[b.n][1]);
      // a table a board (Nov 26: "5"): the same turned a half turn; the guards closer and more bumpers farther out; every bumper clear; the patterns vary
      { const GS = Math.round(Math.sqrt(window.FIELD_ST.N)), idxs = [];
        for (let i = 0; i < 4000 && idxs.length < 60; i += 37) idxs.push(i);
        const lays = idxs.map(i => ({ i, lv: D.levelOf ? null : null, L: D.bpLayout(i) }));
        const sym = L => L.posts.every(([x, z]) => L.posts.some(([a, b]) => Math.abs(a + x) < 1e-9 && Math.abs(b + z) < 1e-9));
        const clearOf = L => L.posts.every(([x, z], j) => L.posts.every(([a, b], k) => k === j || Math.hypot(a - x, b - z) >= 2 * 0.32 + 0.5)
          && Object.values(D.BP_START).every(([a, b]) => Math.hypot(a - x, b - z) >= 0.45 + 0.32 + 0.4));
        const byGw = new Map(); lays.forEach(({ L }) => byGw.set(L.gw.toFixed(3), L.posts.length));
        const gws = [...byGw.keys()].map(Number).sort((a, b) => b - a);
        out.lays = [lays.every(({ L }) => sym(L) && clearOf(L)), new Set(lays.map(({ L }) => L.pat)).size >= 3,
          gws.length >= 2 && byGw.get(gws[0].toFixed(3)) <= byGw.get(gws[gws.length - 1].toFixed(3))].join();
        // the shot reads the board's own bumpers
        const far = lays.find(({ L }) => L.posts.length > 8); out.layShot = !!far && D.bpPostsOf(D.rackBp(far.i)).length === far.L.posts.length; }
      const L = D.LIVE, k = L && L.c + '_' + L.r; if (!k) return { ...out, none: true };
      out.name = A.name; out.start = (() => { const g = D.GAMES.get(k) || D.gameAt(L.c, L.r); return [g.balls.length, g.nine.turn, g.balls.find(b => b.cue).n, /^Bumper pool/.test(D.bpTitle(g))].join(); })();
      const fresh = () => { D.GAMES.delete(k); return D.gameAt(L.c, L.r); };
      const play = (h, ins) => { const s = { first: null, contacts: [], cushions: [], sunk: ins.map(([n, p], i) => ({ n, pocket: p, t: i })),
        final: h.balls.map(b => ins.some(q => q[0] === b.n) ? { ...b, sunk: true } : { ...b }) };
        h.anim = { s }; D.bpFinish(h, s); return [h.nine.turn, D.bpIn(h.balls).join('/'), h.nine.over].join(';'); };
      let h = fresh();
      const s17 = h.balls.find(b => b.n === 17); s17.x += 1;   // (moved, so its coming back shows)
      out.turns = [play(h, [[17, 1]]), play(h, [[21, 0]]), play(h, [[22, 1]]), play(h, [[16, 1], [17, 1]]), play(h, [[18, 1], [19, 1], [20, 1]])].join(' ');
      const b17 = (() => { const h2 = fresh(); h2.balls.find(b => b.n === 17).x += 1; play(h2, [[17, 1]]); const b = h2.balls.find(q => q.n === 17); return !b.sunk && b.x === D.BP_START[17][0] && b.z === D.BP_START[17][1]; })();
      out.back = b17; out.stars = [h.nine.stars, /you won/.test(D.bpTitle(h))].join();
      // in shots: off a bumper, the bumper still; between the guards into the pocket
      { let di = 0; while (D.bpLayout(di).pat !== 0) di += 37;   // (a board whose middle is the diamond: a bumper at (-1.5, 0))
        const red = (x, z) => ({ ...D.rackBp(di)[0], x, z, cue: true }), s1 = D.simBp([red(-3, 0)], 0, 10, [0, 0, 0], 0), f1 = s1.final[0];
        out.post = [f1.x < -1.5 - 0.6, s1.cushions.length > 0, s1.frames[0].length === 2].join();
        const s2 = D.simBp([red(6.0, 0)], 0, 6, [0, 0, 0], 0); out.pot = [s2.final[0].sunk, s2.sunk.length && s2.sunk[0].pocket].join(); }
      // picking: only the marked one until it is in, then any of yours
      { h = fresh(); const b17 = h.balls.find(b => b.n === 17), uv = D.uvOf(b17.x, b17.z);
        const before = D.pickAt(h, uv[0], uv[1]); h.balls.find(b => b.n === 16).sunk = true; const after = D.pickAt(h, uv[0], uv[1]);
        out.pick = [before, after, h.balls.find(b => b.cue).n].join(); }
      h = fresh(); const P = D.matchPlan(D.MATCH.bumper, h, 3); out.plan = isFinite(P.score) && isFinite(P.a) && P.p >= 2;
      fresh();
      return out;
    });
    const g1 = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.GAMES.get(L.c + '_' + L.r);
      return g ? { shots: g.shots, anim: !!g.anim, moves: g.nine.moves.length, over: g.nine.over } : null; });
    await page.keyboard.press('Enter'); await drawn(page, 300);
    const went = await g1();
    for (let k = 0; k < 120 && (await g1()).anim; k++) await frame(page, 300);
    const after = await g1();
    const rec = await page.evaluate(() => { const D = window.getFieldApp()._debug, R = D.nineRecSoon(40, true);
      const at = k => JSON.stringify(Array.from(R.s.frames[Math.floor(k * (R.s.frames.length - 1))]).map(v => isNaN(v) ? null : +v.toFixed(2)));
      return { shots: R.shots, over: R.over, moves: at(0) !== at(1), again: D.nineRecSoon(40) === R, kind: R.S.kind }; });
    const ok = bp && !bp.none && bp.rack && bp.lays === 'true,true,true' && bp.layShot && bp.name === 'Bumper pool' && bp.start === '10,0,16,true'
      && bp.turns === '1;0/0;0 1;0/1;0 0;0/1;0 0;2/1;0 0;5/1;1' && bp.back && bp.stars === '3,true'
      && bp.post === 'true,true,true' && bp.pot === 'true,1' && bp.pick === 'false,true,17' && bp.plan
      && went && went.shots === 1 && after && !after.anim && after.moves === 1
      && rec.kind === 'bumper' && rec.shots >= 3 && rec.moves && rec.again;
    if (!ok) failures.push('[bumper pool] ' + JSON.stringify({ bp, went, after, rec }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} bumper pool (a table a board, the same turned a half turn, the guards closer and more bumpers farther out; five a side, the marked one first; a ball before its marked one brought back, one in its own pocket keeping the turn, one in the wrong pocket brought back, all five a win; off a bumper that stays, between the guards into the pocket; a press picking a ball once the marked one is in; the real Enter shot; a board no one plays shot ${rec.shots} balls${rec.over ? ', to a win' : ''})`);
  }

  // BLOCK BUILDER (Nov 26: "How about a simple block building game", then "Build to a model"): every level's models in their bands and one piece
  // (every stack beside another), no stack over the level's height; a model built by its own order done at par for 3 stars; the remove tool taking
  // the top block off; a wrong colour not done; and real input: a real click on the pad's second colour, a real click on a plot square setting a
  // block of it, then the remove tool and a real click taking it off; a board no one plays building its model
  current = 'block builder';
  {
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'blocks')));
    await drawn(page, 1500); await page.evaluate(() => window.__settle && window.__settle());
    const bk = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {};
      const one = S => { const n = S.n, on = S.st.map(s => s.length > 0), seen = new Set(), st = [on.indexOf(true)];
        while (st.length){ const i = st.pop(); if (seen.has(i)) continue; seen.add(i); const x = i % n, y = (i / n) | 0;
          for (const j of [x > 0 ? i - 1 : -1, x < n - 1 ? i + 1 : -1, y > 0 ? i - n : -1, y < n - 1 ? i + n : -1]) if (j >= 0 && on[j] && !seen.has(j)) st.push(j); }
        return seen.size === on.filter(Boolean).length; };
      out.models = [0, 1, 2, 3, 4].map(k => { let ok = 0; for (let c = 0; c < 40; c++){ const S = D.modelOf(c * 13 + k * 200, c); const L = S.D;
        if (S.par >= L.lo && S.par <= L.hi && one(S) && S.st.every(s => s.length <= L.h && s.every(x => x < L.cols))) ok++; } return ok; }).join();
      const g = D.fresh(3, 4); for (const [i, col] of g.S.order){ g.tool = col; D.act(g, i, true); }
      out.built = [g.done, g.moves === g.S.par, D.starsOf(g.moves, g.S.par)].join();
      const h = D.fresh(3, 4); h.tool = h.S.D.cols - 1; const i0 = h.S.order[0][0]; D.act(h, i0, true); h.tool = -1; D.act(h, i0, true);
      out.removed = [h.st[i0].length, h.moves].join();
      const w = D.fresh(3, 4); for (const [i, col] of w.S.order){ w.tool = (col + 1) % w.S.D.cols; D.act(w, i, true); } out.wrong = w.done;
      return out;
    });
    // real input on the framed board
    const L0 = await page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE; D.GAMES.delete(f.c + '_' + f.r); const g = D.gameAt(f.c, f.r); return { n: g.n, cols: g.S.D.cols }; });
    const at = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, L = window.LAB || {}, bW = W.boardW();
      const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
      return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }, [u, v]);
    const pad = key => page.evaluate(k => { const b = document.querySelector('#playPad button[data-key="' + k + '"]'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, key);
    const gs = () => page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE, g = D.GAMES.get(f.c + '_' + f.r); return g ? { tool: g.tool, st: g.st.map(s => s.join('')).join('|'), moves: g.moves } : null; });
    // (the colours are the tool bar's small icons since Nov 26: "Let's make a second type of object browser on the bottom. … It should always be
    //  visible for small icons with no text."; the pad has none; a real click on each)
    for (let k = 0; k < 10 && !(await page.evaluate(() => document.querySelectorAll('#gameBar > .tchip').length)); k++) await frame(page, 250);
    // (Dec 26: "turn off the bottom toolbar by default"): away at first, the dots and the menu saying so; a real click on the dots brings it up and that is kept, for this game and no other; the menu puts it away and brings it back
    const foot = () => page.evaluate(() => { const h = document.getElementById('bbHandle'), b = document.getElementById('bBar'); try { syncBrowserDots(); } catch {} return [[...document.querySelectorAll('#gameBar > .tchip')].filter(c => c.getBoundingClientRect().height > 0).length, h.title.slice(0, 4), b.hidden ? '' : b.textContent.slice(16), localStorage.getItem('field.bar')].join(); });
    const foots = [await foot()]; { const d = await page.evaluate(() => { const r = document.getElementById('bbHandle').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.mouse.click(...d); await drawn(page, 400); foots.push(await foot()); }
    for (const k of [0, 1, 2]){ await page.evaluate(() => document.getElementById('bBar').click()); await drawn(page, 400); foots.push(await foot()); }
    const row = () => page.evaluate(() => [...document.querySelectorAll('#gameBar > .tchip')].map(b => b.title.split(/[:(]/)[0].trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.classList.contains('dim') ? '-' : '')).join(','));
    const tile = async name => { const p = await page.evaluate(n => { const b = [...document.querySelectorAll('#gameBar > .tchip')].find(b => b.title.startsWith(n)); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, name);
      if (p) await page.mouse.click(p[0], p[1]); };
    const bar = await page.evaluate(() => { const C = [...document.querySelectorAll('#gameBar > .tchip')], rs = C.map(c => c.getBoundingClientRect()), lo = Math.max(...rs.map(r => r.bottom));
      return { shut: document.body.classList.contains('bb-collapsed'), shown: C.length > 0 && rs.every(r => r.height > 0), atBottom: innerHeight - lo <= 24, words: C.some(c => /[A-Za-z]/.test(c.innerText)), n: C.length, oneRow: rs.every(r => Math.abs((r.top + r.bottom) / 2 - (rs[0].top + rs[0].bottom) / 2) < 2) }; });   // (centres: always a ring since Nov 28, the chips shrinking toward the ends)   // (the dots are away when the row has nothing: the block builder puts nothing there now)
    const row0 = await row(), padKeys = await page.evaluate(() => [...document.querySelectorAll('#playPad button')].map(b => b.dataset.key).join());
    // (Dec 8: four chips fit side by side at full width, so they stand in an even row there, none lost round the back of the turn)
    // (Nov 26: "It should still use the fisheye wrap around.": on a screen 150px wide the games toolbar's ring takes over: the chips on one line,
    //  fewer of them shown at once, the strip taking the drag that turns it; since Nov 27, "Use this in the games bar", the ring read from one
    //  vantage: the chips shrink toward the ends, so one line is their centres, and they are not all one size)
    const vp = page.viewportSize(); await page.setViewportSize({ width: 150, height: vp.height }); await drawn(page, 400);
    const wrap = await page.evaluate(() => { const g = document.getElementById('gameBar'), C = [...g.querySelectorAll(':scope > .tchip')].filter(c => c.style.display !== 'none'), rs = C.map(c => c.getBoundingClientRect());
      return g.style.pointerEvents === 'auto' && C.length < 4 && C.length > 0 && rs.every(r => r.right > 0 && r.left < innerWidth) && rs.every(r => Math.abs((r.top + r.bottom) / 2 - (rs[0].top + rs[0].bottom) / 2) < 2); });   // (no chip shrunk since Dec 7's Cauchy ring: "Nothing is shrunk: the lens spaces"; one standing across the bar's end is shown, Dec 8, #403)
    await page.setViewportSize(vp); await drawn(page, 400); await page.evaluate(() => window.__settle && window.__settle());
    await tile('Set blue'); await drawn(page, 300);
    const t1 = await gs(), row1 = await row();
    const q = (0.69 - 0.05) / L0.n, cu = 0.05 + (Math.floor(L0.n / 2) + 0.5) * q, cv = 0.17 + (Math.floor(L0.n / 2) + 0.5) * q, mid = Math.floor(L0.n / 2) * L0.n + Math.floor(L0.n / 2);
    let p = await at(cu, cv); await page.mouse.click(p.x, p.y); await drawn(page, 500);
    const t2 = await gs();
    await tile('Remove'); await drawn(page, 300);
    p = await at(cu, cv); await page.mouse.click(p.x, p.y); await drawn(page, 500);
    const t3 = await gs();
    // undo (Nov 26: "Add undo to block builder."): the row's Undo puts the block taken off back, a real Z takes the block set off
    await tile('Undo'); await drawn(page, 300); const t4 = await gs();
    await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 200); const t5 = await gs(), apart = await page.evaluate(() => window.FIELD_WORLD.st.gridScale);   // (and Z not the field's as well, which draws the boards closer together, Dec 25)
    const menuStart = await page.evaluate(() => { const btn = document.getElementById('menuBtn'), m = document.getElementById('menu'); if (!m.hidden) btn.click(); btn.click();
      const L = [...document.querySelectorAll('#appMenu button')].map(b => b.textContent); btn.click(); return L.some(t => /this board again/.test(t)); });
    const live = { foots, bar, wrap, apart, undo1: t4 && t4.st.split('|')[mid] + ':' + t4.moves, undo2: t5 && t5.st.split('|')[mid] + ':' + t5.moves, menuStart, row0, row1, padKeys, tool: t1 && t1.tool, set: t2 && t2.st.split('|')[mid], off: t3 && t3.st.split('|')[mid], moves: t3 && t3.moves, toolX: t3 && t3.tool };
    const shown = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, f = D.LIVE, c = f.c + 2, r = f.r;
      const look = () => A.cellItems(c, r).filter(i => i.kind === 'blkCube').length, seen = new Set();
      for (let k = 0; k < 12; k++){ seen.add(look()); await new Promise(ok => setTimeout(ok, 400)); } return seen.size; });
    const ok = bk.models === '40,40,40,40,40' && bk.built === 'true,true,3' && bk.removed === '0,2' && bk.wrong === false
      && live.foots.join(' ') === '4,Hide,on, 0,Show,off,{"blocks":false} 4,Hide,on,{"blocks":true} 0,Show,off,{"blocks":false} 4,Hide,on,{"blocks":true}' && live.apart === 1 && live.bar.shut && live.bar.shown && live.bar.atBottom && live.bar.oneRow && !live.bar.words && live.wrap === true && live.bar.n === 4 && live.row0 === 'Set red blocks*,Set blue blocks,Remove,Undo the last move-' && /^Set red blocks,Set blue blocks\*/.test(live.row1) && !/c0|c1|x/.test(live.padKeys) && live.tool === 1 && live.set === '1' && live.off === '' && live.moves === 2 && live.toolX === -1 && live.undo1 === '1:1' && live.undo2 === ':0' && !live.menuStart && shown >= 3;
    if (!ok) failures.push('[block builder] ' + JSON.stringify({ bk, live, shown }));
    console.log(`${ok ? 'ok  ' : 'FAIL'} block builder (models of every level in their bands, one piece, no stack too tall; built by its own order at par, 3 stars; the remove tool; a wrong colour not done; the tool bar's chips in the games toolbar's ring at the bottom, one row, a fisheye ring on a narrow screen, an icon a button and no words, the chosen one ringed and none on the pad, a real click on blue and a real click setting a block of it, Remove and a real click taking it off, a real click on Undo and a real Z taking both back, no Start this board again in the menu; a board no one plays building, ${shown} looks)`);
  }


  // MARBLE RUN (Oct 28: "2,   3 curling, bowling, marble run"): levels by ring; puzzles made at levels 1, 3 and 5, every made way
  // running the marble to the cup in the game's own physics, par growing; a piece taken out and the marble falls; a piece laid
  // beside the chute turned and raised to join it; and real input: a real click laying a straight under the chute, a real click
  // again turning it, the made way run to the cup; and a board no one plays running its marble
  current = 'marble run';
  {
    const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'marblerun')); await new Promise(ok => setTimeout(ok, 2500)); });
    const mr = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {}, GS = Math.round(Math.sqrt(window.FIELD_ST.N));
      out.levels = [D.levelOf(0, 0), D.levelOf(7, 0), D.levelOf(40, 3), D.levelOf(GS - 80, 2)];
      out.made = [1, 3, 5].map(lv => { let ok = 0, par = 0; for (let k = 0; k < 10; k++){ const P = D.makePuzzle(700 + k * 31, lv); if (!P) continue; const pcs = new Map(P.sol); pcs.set(D.ck(P.start.i, P.start.j), P.startPiece); if (D.runSim(P, pcs).ok){ ok++; par += P.par; } } return { ok, par: +(par / Math.max(1, ok)).toFixed(1) }; });
      const P = D.makePuzzle(777, 3), pcs = new Map(P.sol); pcs.set(D.ck(P.start.i, P.start.j), P.startPiece);
      const miss = new Map(pcs); miss.delete([...P.sol.keys()][1]); out.missing = D.runSim(P, miss).ok;
      const F = D.fitsAt(P, new Map(), P.start.i, P.start.j + 1, 's')[0].pc; out.fit = [F.rot, F.z, P.H];
      return out;
    });
    const L = mr.levels;
    if (!(L[0] < L[2] && L[2] <= L[3]) || mr.made.some(m => m.ok < 10) || !(mr.made[0].par < mr.made[2].par) || mr.missing || mr.fit[0] !== 0 || mr.fit[1] !== mr.fit[2])
      failures.push(`[${current}] ${JSON.stringify(mr)}`);
    // real input on the framed board: the cell under the chute, a straight laid there by a real click, turned by another
    await page.evaluate(() => window.__settle());
    const cellXY = await page.evaluate(() => { const A = window.getFieldApp(), D = A._debug, f = D.LIVE, g = D.gameAt(f.c, f.r), P = g.P, W = window.FIELD_WORLD, T = W.target, bW = W.boardW();
      g.tool = 's'; g.chosen = true; const i = P.start.i, j = P.start.j + 1, u = (i + 0.5) / P.n, v = (j + 0.5) / P.n;
      const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera);
      return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, k: D.ck(i, j), H: P.H, blocked: P.rocks.has(D.ck(i, j)) || P.given.has(D.ck(i, j)) }; });
    const pieceAt = () => page.evaluate(k => { const D = window.getFieldApp()._debug, f = D.LIVE, g = D.GAMES.get(f.c + '_' + f.r); const pc = g.placed.get(k) || g.P.given.get(k); return pc ? { ...pc, mine: g.placed.has(k) } : null; }, cellXY.k);
    await page.mouse.click(cellXY.x, cellXY.y); await drawn(page, 500);
    const live = { laid: await pieceAt() };
    await page.mouse.click(cellXY.x, cellXY.y); await drawn(page, 500);
    live.turned = await pieceAt();
    live.run = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, f = D.LIVE, g = D.GAMES.get(f.c + '_' + f.r);
      A.menu[0].items.find(i => i.label === 'Show the way').on(); D.onTile(f.c, f.r, 0);
      for (let k = 0; k < 120 && g.state === 'run'; k++) await new Promise(ok => { setTimeout(ok, 60000); requestAnimationFrame(() => setTimeout(ok, 250)); }); return { state: g.state, why: g.run && g.run.why }; });
    live.shown = await page.evaluate(async () => { const A = window.getFieldApp(), D = A._debug, f = D.LIVE, c = f.c + 2, r = f.r; D.puzzleOf(D.boardIdx(c, r), D.levelOf(c, r), true);
      const look = () => JSON.stringify(A.cellItems(c, r, 400).filter(i => i.kind === 'mrMarble').map(i => [i.u.toFixed(3), i.v.toFixed(3)]));
      const seen = new Set(); for (let k = 0; k < 12; k++){ seen.add(look()); await new Promise(ok => setTimeout(ok, 300)); } return seen.size; });
    const laidOk = cellXY.blocked || (live.laid && live.laid.mine && live.laid.t === 's' && live.laid.z === cellXY.H && live.turned && (live.turned.rot !== live.laid.rot || live.turned.z !== live.laid.z));
    if (!laidOk || live.run.state !== 'won' || live.shown < 4) failures.push(`[${current}] real input: ${JSON.stringify({ cellXY, live })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} marble run (levels ${L.join('/')}; made ways run to the cup ${mr.made.map(m => m.ok + '/10').join(', ')} at levels 1, 3, 5, par ${mr.made.map(m => m.par).join('/')}; a piece out and it fell; beside the chute a straight laid turned ${mr.fit[0]} and raised to ${mr.fit[1]}; a real click laid one, another turned it, the made way ran to the cup; a board no one plays showed ${live.shown} looks)`);
  }

  // PLAYED WITH THE ROW SHUT (Oct 28: "you should not need to have the bottom browser open to play games. that is only for advanced
  // users.", then "Mostly getstures, but some buttons if needed."): the row never opens by itself; bowling bowled by a real swipe of
  // the ball (dragged along the line first, where you stand moving); curling's weight set by a real drag of the stone up the sheet
  // and its curl by the play pad's real button; marble run built by real taps alone (the stock's best piece laid, a tap again the
  // next way) and run by a real tap on the chute; and the play pads of 3D Tetris (tip), the tanks (the next shell)
  // (the next weapon), each by a real click
  current = 'played with the row shut';
  {
    const before = failures.length, out = {};
    const at = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, L = window.LAB || {}, bW = W.boardW();
      const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
      return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }, [u, v]);
    const shut = () => page.evaluate(() => !window.tvf.bottomRow.visible);
    const swipe = async (pts, ms) => { await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down(); for (const q of pts.slice(1)){ await page.mouse.move(q.x, q.y); await page.waitForTimeout(ms); } await page.mouse.up(); };
    const go = async id => { await page.evaluate(async id => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)); if (window.tvf.bottomRow.visible){ window.tvf.fn.toggleBoardBrowser(false); window.tvf.fn.syncBrowserVisibility(); }
      await new Promise(ok => setTimeout(ok, 2000)); }, id); await page.evaluate(() => window.__settle()); };
    const pad = key => page.evaluate(k => { const b = document.querySelector('#playPad button[data-key="' + k + '"]'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, key);
    let p, a, b, pts;   // (bowling was played here with the row shut by a swipe up its lane; since Nov 25 it is a pool game, its pad and keys pool's)
    // (curling was played here with the row shut by a drag of its stone; since Nov 25 it is a pool game, its pad and keys pool's)
    // marble run, taps alone
    await go('marblerun');
    const mr = await page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE; D.GAMES.delete(f.c + '_' + f.r); const g = D.gameAt(f.c, f.r), P = g.P;
      // (an empty square next to the made way's first piece of yours: under the chute, or the next along it)
      const own = [...P.sol.keys()].find(k => !P.given.has(k)); const [i, j] = own.split(',').map(Number); return { i, j, n: P.n, start: P.start, k: own }; });
    const cell = (i, j) => at((i + 0.5) / mr.n, (j + 0.5) / mr.n);
    const piece = () => page.evaluate(k => { const D = window.getFieldApp()._debug, f = D.LIVE, g = D.GAMES.get(f.c + '_' + f.r); const pc = g.placed.get(k); return pc ? pc.t + pc.rot + '/' + pc.z : null; }, mr.k);
    p = await cell(mr.i, mr.j); await page.mouse.click(p.x, p.y); await drawn(page, 500);
    const m1 = await piece(); await page.mouse.click(p.x, p.y); await drawn(page, 500); const m2 = await piece();
    p = await cell(mr.start.i, mr.start.j); await page.mouse.click(p.x, p.y); await drawn(page, 500);
    out.mr = { laid: m1, next: m2, ran: await page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE, g = D.GAMES.get(f.c + '_' + f.r); return g.state; }) };
    // 3D Tetris: tip by the ring's Tip chip (Nov 28: its buttons are the games toolbar ring's, not the pad's; a chip dimmed until a piece falls)
    await go('blockout');
    p = await at(0.5, 0.5); await page.mouse.click(p.x, p.y); await drawn(page, 1200);
    const turns = () => page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE, g = f && D.games.get(f.c + '_' + f.r); return g ? g.turns : null; });
    const tipChip = () => page.evaluate(() => { const b = [...document.querySelectorAll('#gameBar > .tchip')].find(b => b.title.startsWith('Tip the piece away') && !b.classList.contains('dim')); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await barUp(page); for (let w = 0; w < 10 && !(await tipChip()); w++) await frame(page, 250);
    const t0 = await turns(), pt = await tipChip(); if (pt){ await page.mouse.click(pt[0], pt[1]); await drawn(page, 500); }
    out.bk = [t0, await turns()]; out.bkShut = await shut();
    // the tanks: the next shell by the pad
    await go('tanks');
    await page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE; if (f) D.GAMES.delete(f.c + '_' + f.r); });
    p = await at(0.5, 0.3); await page.mouse.click(p.x, p.y);
    const wid = () => page.evaluate(() => { const D = window.getFieldApp()._debug, f = D.LIVE, g = f && D.GAMES.get(f.c + '_' + f.r); return g ? g.wid[0] : null; });
    for (let w = 0; w < 20 && !(await pad('weapon')); w++) await frame(page, 250);
    const w0 = await wid(), pw = await pad('weapon'); if (pw){ await page.mouse.click(pw[0], pw[1]); await drawn(page, 500); }
    out.tk = [w0, await wid()];
    const ok = true
      && out.mr.laid && out.mr.next !== out.mr.laid && out.mr.ran !== 'build'
      && out.bk[1] > (out.bk[0] || 0) && out.bkShut && out.tk[0] !== out.tk[1] && out.tk[1] != null;
    if (!ok) failures.push(`[${current}] ${JSON.stringify(out)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} played with the row shut (marble run: real taps laid ${out.mr.laid} then ${out.mr.next}, a tap on the chute ${out.mr.ran}; 3D Tetris's Tip by a real click on its ring chip, the tanks' next shell by a real click on the pad)`);
  }
  // BEJEWELED (Oct 28: "in bejeweld application, the pieces should all be small raised circles like the white one, but with
  // different colors. also, when sliding pieces, highlight the selected cells."; then "whats next for bejeweld", "1,2,5,6": special
  // gems, every board its own goal in so many moves, the feel, the board's size and colours): every kind the pearl; the levels by
  // ring and every board a goal with a par its steady player makes; four in a line a flame, an L a star, five a hypercube, each
  // going off; and real input: a real drag lighting both squares and making a flame, real clicks swapping a hypercube, a goal made
  // with stars and a best, a real click starting it again, a board out of moves, the real Size tile, and boards no one plays moving
  current = 'bejeweled';
  {
    const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bejeweled')); const D = window.getFieldApp()._debug;
      D.SET.mode = 'goals'; D.SET.size = 8; D.SET.colours = 0; D.games.clear(); D.SHOWS.clear(); D.SPECS.clear();
      await new Promise(ok => setTimeout(ok, 2500)); await window.__settle(); });
    const o = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, T = window.FIELD_WORLD.THREE, out = {};
      out.shapes = new Set([0, 1, 2, 3, 4, 5, 6].map(k => A.itemGeometries['gem' + k](T).attributes.position.count)).size;
      out.levels = [[0, 0], [10, 0], [40, 40], [200, 3]].map(([c, r]) => D.levelOf(c, r));
      out.pars = [1, 3, 5].map(lv => { const S = D.specOf(4000 + lv, lv), P = D.parFor(S, Infinity); return [S.goal.kind, P.par, P.limit]; });
      // the specials, in the steady player's copies of a board laid by hand: a checker of four colours, so nothing lines up
      const S = D.specOf(7, 1), lay = f => { const g = D.newGame(S, 1, 'goals', true), n = g.n;
        g.ice = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) g.b[i] = { k: (i % 2) + ((i / n | 0) % 2) * 2, sp: 0, fr: (i / n) | 0, fc: 0, t0: -9, how: 'fall' };
        f(g, n, (c, r, k, sp) => { g.b[r * n + c] = { k, sp: sp || 0, fr: r, fc: 0, t0: -9, how: 'fall' }; }); return g; };
      const count = (g, sp) => g.b.filter(x => x && x.sp === sp).length;
      let g = lay((g, n, put) => { put(0, 4, 5); put(1, 4, 5); put(3, 4, 5); put(2, 3, 5); }); D.simMove(g, 3 * g.n + 2, 4 * g.n + 2); out.flame = count(g, D.FLAME);
      g = lay((g, n, put) => { put(0, 4, 5); put(1, 4, 5); put(3, 4, 5); put(4, 4, 5); put(2, 3, 5); }); D.simMove(g, 3 * g.n + 2, 4 * g.n + 2); out.hyper = count(g, D.HYPER);
      g = lay((g, n, put) => { put(0, 4, 6); put(1, 4, 6); put(3, 4, 6); put(2, 5, 6); put(2, 6, 6); put(2, 3, 6); }); D.simMove(g, 3 * g.n + 2, 4 * g.n + 2); out.star = count(g, D.STAR);
      // a flame going off takes its 3 × 3: a flame at (4, 4) in a line of three made by a swap
      g = lay((g, n, put) => { put(2, 4, 5); put(3, 4, 5); put(4, 4, 5, D.FLAME); }); const was = g.got.col.reduce((a, b) => a + b, 0);
      g.swapped = null; D.act(g, 'check'); out.flameTook = g.got.col.reduce((a, b) => a + b, 0) - was;
      return out;
    });
    const bPt = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW();
      const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera);
      return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }, [u, v]);
    const cellPt = (c, r) => bPt((c + 0.5) / 8, (r + 0.5) / 8);
    let q = await bPt(0.5, 0.5); await page.mouse.click(q.x, q.y); await drawn(page, 1500);
    // the live board laid by hand: a drag of (2, 3) down to (2, 4) makes four in a line
    const layLive = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.games.get(L.c + '_' + L.r), n = g.n;
      g.ice = new Uint8Array(n * n); g.after = null; g.until = 0; g.state = 'play'; g.sel = -1; g.drag = null;
      for (let i = 0; i < n * n; i++) g.b[i] = { k: (i % 2) + ((i / n | 0) % 2) * 2, sp: 0, fr: (i / n) | 0, fc: 0, t0: -9, how: 'fall' };
      return !!g; });
    const live = () => page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = L && D.games.get(L.c + '_' + L.r); if (!g) return null;
      const grid = D.gridOf(g, false); return { moves: g.moves, flames: g.b.filter(x => x && x.sp === D.FLAME).length, lit: D.litOf(g), sel: grid.colors.filter(c => c === 0xa9c6ec).length,
        state: g.state, stars: g.stars, limit: g.limit, n: g.n, col1: g.got.col[1], at: [L.c, L.r], busy: !!g.after || g.t < g.until }; });
    await layLive();
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.games.get(L.c + '_' + L.r), n = g.n, put = (c, r, k) => { g.b[r * n + c] = { k, sp: 0, fr: r, fc: 0, t0: -9, how: 'fall' }; };
      put(0, 4, 5); put(1, 4, 5); put(3, 4, 5); put(2, 3, 5); });
    const a = await cellPt(2, 3), b = await cellPt(2, 4.3);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    await page.mouse.move(a.x + (b.x - a.x) * 0.3, a.y + (b.y - a.y) * 0.3, { steps: 3 }); await page.waitForTimeout(300);
    const mid = await live();
    await page.mouse.move(b.x, b.y, { steps: 4 }); await page.mouse.up();
    for (let w = 0; w < 80 && (await live()).busy; w++) await frame(page, 250);
    const flamed = await live();
    // two real clicks swap a hypercube with a colour: every gem of it goes
    await layLive();
    const ones = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.games.get(L.c + '_' + L.r), n = g.n;
      g.b[5 * n + 5] = { k: D.HYPER_K, sp: D.HYPER, fr: 5, fc: 0, t0: -9, how: 'fall' }; g.b[5 * n + 6] = { k: 1, sp: 0, fr: 5, fc: 0, t0: -9, how: 'fall' }; g.sel = -1; return g.b.filter(x => x && x.k === 1).length; });
    for (const [c, r] of [[5, 5], [6, 5]]){ const p = await cellPt(c, r); await page.mouse.click(p.x, p.y); await frame(page, 450); }
    for (let w = 0; w < 80 && (await live()).busy; w++) await frame(page, 250);
    const hyp = await live();
    // a goal made: the next match makes it, stars and a best kept; a real click after starts the board again where it is (Oct 29)
    await layLive();
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.games.get(L.c + '_' + L.r), n = g.n, put = (c, r, k) => { g.b[r * n + c] = { k, sp: 0, fr: r, fc: 0, t0: -9, how: 'fall' }; };
      g.S = { ...g.S, goal: { kind: 'score', n: 10 } }; put(0, 6, 5); put(1, 6, 5); put(2, 5, 5); });
    let p1 = await cellPt(2, 5), p2 = await cellPt(2, 6);
    await page.mouse.click(p1.x, p1.y); await page.waitForTimeout(350); await page.mouse.click(p2.x, p2.y);
    for (let w = 0; w < 80 && (await live()).state === 'play'; w++) await frame(page, 250);
    const won = await live();
    const best = await page.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('bejeweled.best') || '{}')).length; } catch { return -1; } });
    await drawn(page, 1000);
    q = await bPt(0.5, 0.5); await page.mouse.click(q.x, q.y); await drawn(page, 1800);
    const next = await live() || { at: await page.evaluate(() => { const L = window.getFieldApp()._debug.LIVE; return L && [L.c, L.r]; }) };
    // out of moves: a limit of one more, a goal not made
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; D.games.delete(L.c + '_' + L.r); });
    q = await bPt(0.5, 0.5); await page.mouse.click(q.x, q.y); await drawn(page, 800);
    await layLive();
    await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE, g = D.games.get(L.c + '_' + L.r), n = g.n, put = (c, r, k) => { g.b[r * n + c] = { k, sp: 0, fr: r, fc: 0, t0: -9, how: 'fall' }; };
      g.S = { ...g.S, goal: { kind: 'score', n: 1e9 } }; g.limit = g.moves + 1; g.sel = -1; put(0, 6, 5); put(1, 6, 5); put(2, 5, 5); });
    p1 = await cellPt(2, 5); p2 = await cellPt(2, 6);
    await page.mouse.click(p1.x, p1.y); await page.waitForTimeout(350); await page.mouse.click(p2.x, p2.y);
    for (let w = 0; w < 80 && (await live()).state === 'play'; w++) await frame(page, 250);
    const lost = await live();
    // the real Size tile: a board of 9
    if (!(await page.evaluate(() => window.tvf.bottomRow.visible))){ const h = await page.$('#bbHandle'); if (h) await h.click(); await drawn(page, 600); }
    const tileAt = n => page.evaluate(n => { const t = [...document.querySelectorAll('#boardBrowser .bb-tile')].find(t => t._key === 'stat_' + n && t.style.display !== 'none'); if (!t) return null; const b = t.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, n);
    let st = null; for (let w = 0; w < 30; w++){ st = await tileAt(2); if (st && st[1] < (await page.evaluate(() => innerHeight)) - 20) break; await frame(page, 200); }   // (the row slides up)
    if (st){ await page.mouse.click(st[0], st[1]); await drawn(page, 600); }
    const size = await page.evaluate(() => { const D = window.getFieldApp()._debug, L = D.LIVE; return [D.SET.size, D.showAt(L.c + 1, L.r).n]; });
    if (await page.evaluate(() => window.tvf.bottomRow.visible)){ await page.evaluate(() => document.getElementById('bbHandle').click());   // (the dots are hidden while the row is open, Nov 1: shut through the element itself)
      await drawn(page, 400); }
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.SET.size = 8; try { localStorage.setItem('bejeweled.settings', JSON.stringify(D.SET)); } catch {} D.games.clear(); D.SHOWS.clear(); });
    // a board no one plays moves
    const sig = () => page.evaluate(() => { const A = window.getFieldApp(), L = A._debug.LIVE; return JSON.stringify(A.cellItems(L.c + 2, L.r).filter(i => /^gem|^bj/.test(i.kind)).map(i => [i.kind, +i.u.toFixed(3), +i.v.toFixed(3)])); });
    let moved = false; const s0 = await sig(); for (let w = 0; w < 25 && !moved; w++){ await frame(page, 300); moved = (await sig()) !== s0; }
    const ok = o.shapes === 1 && o.levels[0] < o.levels[3] && o.pars.every(([, par, lim]) => par >= 1 && lim > par) && o.flame === 1 && o.hyper === 1 && o.star === 1 && o.flameTook >= 9
      && mid && mid.lit.join() === '26,34' && mid.sel === 2 && flamed.moves === 1 && flamed.flames >= 1
      && hyp.col1 >= ones && won.state === 'won' && won.stars >= 1 && best >= 1 && next.at && next.at[0] === won.at[0] && next.at[1] === won.at[1] && next.state !== 'won'
      && lost.state === 'lost' && size[0] === 9 && size[1] === 9 && moved;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ o, mid, flamed, ones, hyp, won, best, next, lost, size, moved })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} bejeweled (every kind the pearl; levels ${o.levels.join('/')}; pars ${o.pars.map(p => p.join(' ')).join(', ')}; a flame, a star and a hypercube made, a flame taking ${o.flameTook}; a real drag lit ${mid && mid.lit} and made a flame; real clicks swapped a hypercube, ${hyp.col1} of a colour gone; a goal made ${won.stars}★, a real click on to ${next.at}; out of moves ${lost.state}; the real Size tile ${size.join('/')}; a board no one plays moving)`);
  }
  // AIR HOCKEY'S ROUNDED CORNERS (Oct 29: "balls get stuck in the corners in air hockey"): a puck pressed into a corner by a mallet
  // slides out along the arc, one sent along a rail comes round the corner, and over two computer matches the puck is hardly in one
  current = 'air hockey corners';
  {
    const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'airhockey')); await new Promise(ok => setTimeout(ok, 1500)); });
    const o = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {};
      let G = D.newMatch(5, 1, { seed: 1 }); const p = G.puck, M = G.mal[0];
      Object.assign(p, { x: 0.03, y: 0.97, vx: 0, vy: 0 }); M.x = 0.1; M.y = 0.9; M.ai = null;
      let t = 0; for (; t < 60 * 8; t++){ M.tx = 0; M.ty = 1; D.tick(G); if (p.x > 0.12 || p.y < 0.88) break; }
      out.pressed = +(t / 60).toFixed(2);
      G = D.newMatch(5, 1, { seed: 2 }); const q = G.puck; G.mal.forEach((m, k) => { m.ai = null; m.tx = null; m.dx = 0; m.dy = 0; m.x = 0.31; m.y = k ? 0.2 : 0.8; });
      Object.assign(q, { x: 0.024, y: 0.75, vx: 0, vy: 0.6 }); for (let k = 0; k < 120; k++) D.tick(G);
      out.round = q.x > 0.15;
      let corner = 0, total = 0, longest = 0, run = 0;
      for (let s = 0; s < 2; s++){ G = D.newMatch(40 + s, 3, { ai0: D.STEADY, seed: s });
        for (let k = 0; k < 60 * 150 && G.state !== 'over'; k++){ D.tick(G); const b = G.puck; total++;
          if (G.state === 'play' && D.cornerAt(b.x, b.y)){ corner++; run++; longest = Math.max(longest, run); } else run = 0; } }
      out.share = +(corner / total).toFixed(4); out.longest = +(longest / 60).toFixed(2);
      return out;
    });
    if (!(o.pressed < 2 && o.round && o.share < 0.03 && o.longest < 1.5)) failures.push(`[${current}] ${JSON.stringify(o)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} air hockey corners (a pressed puck out in ${o.pressed} s, one along the rail round the corner, the puck in a corner ${o.share} of two matches, ${o.longest} s at most)`);
  }
  // ASTEROIDS: CLEARED BOARDS STAY CLEARED, ENDLESS SHIPS (Oct 29: "asteroids - dont reset the board, once a board is cleared keep it
  // cleared.    continuos lives don't end game after 3 deaths."): a real click starting, four ships lost and still playing, the last
  // rock gone and no new wave, the board empty when left and when played again, another board's rocks still there
  current = 'asteroids cleared and endless';
  {
    const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'asteroids')); await new Promise(ok => setTimeout(ok, 2000)); await window.__settle(); });
    await page.mouse.click(640, 400); await drawn(page, 1200);
    const o = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, L = D.LIVE, g = L && D.games.get(L.c + '_' + L.r), out = { started: !!g && g.state === 'play' };
      if (!g) return out;
      D.CLEARED.delete(L.c + '_' + L.r);
      // (counted from where it was: a rock can take a ship in the moment after the click, which made five on CI, Oct 29)
      const lost0 = g.lost || 0; for (let k = 0; k < 4; k++) D.lose(g);
      out.losses = [g.state, g.lost - lost0];
      g.rocks.length = 0; g.ufo = null;
      for (let k = 0; k < 300; k++) D.step(g, 1 / 60);
      out.cleared = [D.CLEARED.has(L.c + '_' + L.r), g.rocks.length];
      D.games.delete(L.c + '_' + L.r); const was = D.LIVE; D.LIVE = null;
      out.shown = D.shown(L.c, L.r).rocks.length;
      const g2 = D.gameAt(L.c, L.r); D.start(g2); for (let k = 0; k < 300; k++) D.step(g2, 1 / 60);
      out.again = g2.rocks.length;
      // (another board played the same way has its rocks, or its next wave: its picture alone, a reel frame by the clock, can fall
      //  between two waves with none, which failed once on CI, Oct 29)
      // (a board of an earlier check may have been left cleared, and a wave comes a moment after the last one: the most rocks it had
      //  in six seconds, from a board that is not cleared, Oct 29)
      D.CLEARED.delete((L.c + 3) + '_' + L.r);
      const g3 = D.newGame(); g3.at = [L.c + 3, L.r]; g3.lv = 'normal'; D.start(g3);   // (a game of its own, not the board's reel adopted at a frame the clock picks: it sat between waves on CI twice, Oct 31)
       out.other = 0; for (let k = 0; k < 720; k++){   // (twelve seconds: six gave a board with no rock on CI, Oct 31)
       D.step(g3, 1 / 60); out.other = Math.max(out.other, g3.rocks.length); }
      D.games.delete((L.c + 3) + '_' + L.r); D.CLEARED.delete((L.c + 3) + '_' + L.r);
      D.LIVE = was; D.CLEARED.delete(L.c + '_' + L.r); try { localStorage.removeItem('asteroids.cleared'); } catch {}
      return out;
    });
    if (!(o.started && o.losses[0] === 'play' && o.losses[1] === 4 && o.cleared[0] && o.cleared[1] === 0 && o.shown === 0 && o.again === 0 && o.other > 0))
      failures.push(`[${current}] ${JSON.stringify(o)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} asteroids cleared and endless (a real click started; four ships lost, still ${o.losses && o.losses[0]}; cleared and no new wave; empty when left and played again; another board ${o.other} rocks)`);
  }
  // ASTEROIDS' SETTINGS ROW (Oct 29: "what are cusomization options", then "1,2,3,4,5,6"): rocks a wave by the setting, the start
  // wave, the shield, triple shot and arcade drift always as set, saucers and gems off, the look's outlines drawn, and the real
  // Look tile clicked in the row
  current = 'asteroids settings';
  {
    const before = failures.length;
    const o = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {}, keep = { ...D.SET };
      const count = rocks => { D.SET.rocks = rocks; const h = D.newGame(); h.lv = 'normal'; D.nextWave(h); return h.rocks.length; };
      out.counts = ['fewer', 'normal', 'more'].map(count); D.SET.rocks = 'normal';
      const g = D.newGame(); g.at = [9001, 3]; g.lv = 'normal';
      D.SET.wave = 5; D.start(g); for (let k = 0; k < 200; k++) D.step(g, 1 / 60); out.wave = g.wave;
      D.SET.shield = true; g.ship.safe = 0; const l0 = g.lost || 0; g.rocks.push({ x: g.ship.x, y: g.ship.y, vx: 0, vy: 0, size: 3, k: 0 }); D.step(g, 1 / 60); out.shield = (g.lost || 0) === l0; D.SET.shield = false;
      D.SET.triple = true; g.shots = []; g.cool = 0; g.ship.alive = true;   // (a rock may have taken the ship in the 200 steps before: CI, Oct 31)
      D.fire(g); out.triple = g.shots.length; D.SET.triple = false;
      D.SET.drift = 'arcade'; Object.assign(g.ship, { vx: 0.3, vy: 0, alive: true }); g.rocks = []; for (let k = 0; k < 60; k++) D.step(g, 1 / 60); out.arcade = Math.hypot(g.ship.vx, g.ship.vy); D.SET.drift = 'classic';
      D.SET.saucers = false; D.SET.gems = false; const h = D.newGame(); h.lv = 'normal'; h.state = 'play'; h.ufoIn = 0; D.nextWave(h); for (let k = 0; k < 600; k++) D.step(h, 1 / 60); out.ufo = !!h.ufo;
      D.SET.look = 'vector'; const items = D.asItems(D.snap(h)); out.vector = items.some(i => /^vrock/.test(i.kind)) && !items.some(i => /^rock\d/.test(i.kind));
      Object.assign(D.SET, keep, { look: '3d' });
      return out;
    });
    if (!(await page.evaluate(() => window.tvf.bottomRow.visible))){ const h = await page.$('#bbHandle'); if (h) await h.click(); }
    const tileAt = n => page.evaluate(n => { const t = [...document.querySelectorAll('#boardBrowser .bb-tile')].find(t => t._key === 'stat_' + n && t.style.display !== 'none'); if (!t) return null; const b = t.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, n);
    let lt = null; for (let w = 0; w < 30; w++){ lt = await tileAt(1); if (lt && lt[1] < (await page.evaluate(() => innerHeight)) - 20) break; await frame(page, 200); }
    if (lt){ await page.mouse.click(lt[0], lt[1]); await drawn(page, 500); }
    const look = await page.evaluate(() => window.getFieldApp()._debug.SET.look);
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.SET.look = '3d'; try { localStorage.removeItem('asteroids.settings'); } catch {} });
    if (await page.evaluate(() => window.tvf.bottomRow.visible)){ await page.evaluate(() => document.getElementById('bbHandle').click());   // (the dots are hidden while the row is open, Nov 1: shut through the element itself)
      await drawn(page, 400); }
    if (!(o.counts.join() === '2,4,6' && o.wave === 5 && o.shield && o.triple === 3 && o.arcade < 0.03 && !o.ufo && o.vector && look === 'vector'))
      failures.push(`[${current}] ${JSON.stringify({ o, look })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} asteroids settings (rocks ${o.counts}, start at wave ${o.wave}, the shield, ${o.triple} shots, arcade drift stopping, no saucer, the outlines; the real Look tile to ${look})`);
  }
  // OFF ITS DEFAULT POSITION, A DOUBLE TAP PUTS IT BACK (Oct 28: "If a board is not in the default position than let double click
  // put it in the default position."): in Lights Out (whose quick second taps are moves) and in Pong and pinball (which take
  // every press before the field), a game under way, the view zoomed by the real wheel, a real touch double tap on the board
  // puts it back where the 0 key does; at its default position the field reads it as such (framedAsDefault)
  current = 'double tap off default';
  {
    const before = failures.length, out = {};
    for (const id of ['lightsout', 'pong', 'pinball']){
      await page.evaluate(async id => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === id)); await new Promise(ok => setTimeout(ok, 2500)); await window.__settle(); }, id);
      const mid = () => page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target; const p = new W.THREE.Vector3(T.boardX, 0, T.boardZ).project(W.camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; });
      const fd = () => page.evaluate(() => window.tvf.fn.framedAsDefault());
      const r = { at: await fd() };
      let m = await mid(); await page.mouse.click(m.x, m.y); await drawn(page, 1500);       // (starts the board's game)
      r.kept = await page.evaluate(() => { const a = window.getFieldApp(); return !!(a.noDoubleTap && a.noDoubleTap()); });
      await page.mouse.move(m.x, m.y); for (let k = 0; k < 6; k++){ await page.mouse.wheel(0, 200); await page.waitForTimeout(150); }
      await drawn(page, 1500);
      r.moved = await fd();
      m = await mid();
      // (the view at rest first, as the double-tap check above waits: a tap while it coasts is the brake; both taps' events made
      //  before either is sent)
      await page.evaluate(async ([x, y]) => { const cv = document.querySelector('canvas'), S = window.tvf.state, T = window.FIELD_WORLD.target, wait = ms => new Promise(ok => setTimeout(ok, ms));
        for (let k = 0; k < 80 && (T.active || S.heldPanRate); k++) await wait(250);
        const tap = () => { const t = new Touch({ identifier: 7, target: cv, clientX: x, clientY: y, radiusX: 4, radiusY: 4 });
          const te = (type) => new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t] });
          const pe = (type) => new PointerEvent(type, { bubbles: true, pointerType: 'touch', pointerId: 7, isPrimary: true, clientX: x, clientY: y });
          return [pe('pointerdown'), te('touchstart'), pe('pointerup'), te('touchend')]; };
        for (const e of [...tap(), ...tap()]) cv.dispatchEvent(e);
        await wait(300); for (let k = 0; k < 120 && T.active; k++) await wait(250); await wait(600); }, [m.x, m.y]);
      r.back = await fd();
      out[id] = r;
    }
    // (Dec 1: Lights Out no longer keeps the double click, "every game should do handle double click the same"; Pong and pinball still take every press)
    if (!Object.entries(out).every(([id, r]) => r.at && (id === 'lightsout' ? !r.kept : r.kept) && !r.moved && r.back)) failures.push(`[${current}] ${JSON.stringify(out)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} double tap off default (Lights Out, Pong and pinball, a game under way and the view zoomed by the real wheel: a real double tap put the board back where the 0 key does)`);
  }
  {
    /* BOARDS COLOURED BY DIFFICULTY (Oct 29: "boards should be colored by difficulty"): a game with levels has its steps by ring
       (the field asks the app, `__diff`), a game with none (chess) has no tint, the near boards have a mat each, and the fabric has the steps. */
    current = 'difficulty colours'; const before = failures.length;
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(ok => setTimeout(ok, ms)), out = {};
      for (const id of ['lightsout', 'chess', 'minigolf']){
        window.setFieldApp(window.FIELD_APPS.find(a => (a.id || a.name) === id)); await wait(2500);
        out[id] = { on: window.__diff.on, thr: window.__diff.thr.slice(0, 3), val: window.__diff.val.slice() };
      }
      const U = window.__fieldFabric.material.uniforms;
      out.fabric = { on: U.uDiffOn.value, thr: U.uDiffThr.value.toArray().slice(0, 3), gs: U.uDiffGS.value };
      return out;
    });
    const ok = r.lightsout.on && r.minigolf.on && !r.chess.on && r.lightsout.thr.join() === '7,15,31' && r.minigolf.thr.join() === '7,15,31'
      && r.fabric.on === 1 && r.fabric.thr.join() === '7,15,31' && r.fabric.gs >= 1;
    if (!ok) failures.push(`[${current}] ${JSON.stringify(r)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} difficulty colours (the steps at rings 7, 15 and 31 for Lights Out and mini golf, none for chess, the fabric given them)`);
  }
  {
    /* THE BOARD LOCK and THE DIFFICULTY FLIGHT (Oct 31: "double clicking a board should lock the board in position and set the board so
       it does not pan." and "difficulty setting in the menu should move to a board with that difficulty setting."): a real double
       tap frames the board and locks it, a real drag then moves nothing, a double tap on the square board lets it go and a drag pans
       again; and each step of the Difficulty item flies to the nearest board of its colour (1, 3, 5). */
    current = 'board lock and difficulty flight'; const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'checkers')); await new Promise(ok => setTimeout(ok, 2500)); await window.__settle(); });
    const camX = () => page.evaluate(() => [window.FIELD_WORLD.st.camX, window.FIELD_WORLD.st.camZ]);
    const mid = () => page.evaluate(() => { const W = window.FIELD_WORLD, T = W.target; const p = new W.THREE.Vector3(T.boardX, 0, T.boardZ).project(W.camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; });
    const dbl = async ([x, y]) => page.evaluate(async ([x, y]) => { const cv = document.querySelector('canvas'), wait = ms => new Promise(ok => setTimeout(ok, ms)), T = window.FIELD_WORLD.target, S = window.tvf.state;
      for (let k = 0; k < 80 && (T.active || S.heldPanRate); k++) await wait(250);
      const tap = () => { const t = new Touch({ identifier: 7, target: cv, clientX: x, clientY: y, radiusX: 4, radiusY: 4 });
        const te = type => new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t] });
        const pe = type => new PointerEvent(type, { bubbles: true, pointerType: 'touch', pointerId: 7, isPrimary: true, clientX: x, clientY: y });
        return [pe('pointerdown'), te('touchstart'), pe('pointerup'), te('touchend')]; };
      for (const e of [...tap(), ...tap()]) cv.dispatchEvent(e);
      await wait(300); for (let k = 0; k < 120 && T.active; k++) await wait(250); await wait(600); }, [x, y]);
    const drag = async () => { const m = await mid(); await page.mouse.move(m.x, m.y); await page.mouse.down(); for (let k = 1; k <= 8; k++){ await page.mouse.move(m.x + 18 * k, m.y + 6 * k); await page.waitForTimeout(40); } await page.mouse.up(); await frame(page, 500); };
    const out = {};
    // (Nov 1: "double click still not reseting games when the board is in default view. Add a confirmation dialog": in its default view a
    //  double tap on the board asks to start the game over, so the lock is taken from a double in any other view, here a wheel's zoom
    //  away, and let go by the menu's Unlock the board)
    const off = async () => { const m0 = await mid(); await page.mouse.move(m0.x, m0.y); await page.mouse.wheel(0, 500); await drawn(page, 1200); await page.evaluate(() => window.__settle()); };
    await off();
    let m = await mid(); await dbl([m.x, m.y]);
    out.locked = await page.evaluate(() => window.__boardLock());
    const c0 = await camX(); await drag(); const c1 = await camX();
    out.heldStill = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) < 1e-6;
    await page.evaluate(() => document.getElementById('bBoardLock').click());
    out.unlocked = await page.evaluate(() => !window.__boardLock());
    const c2 = await camX(); await drag(); const c3 = await camX();
    out.pansAgain = Math.hypot(c3[0] - c2[0], c3[1] - c2[1]) > 1e-3;
    // a locked board holds only against a drag on it (Nov 1: "don't block panning of non-selected boards."): locked again, a drag that
    // starts on another board (out at the screen's edge) pans the view and lets the lock go
    await off(); m = await mid(); await dbl([m.x, m.y]);
    out.relocked = await page.evaluate(() => window.__boardLock());
    const c4 = await camX();
    { const x0 = 40, y0 = Math.round((await page.evaluate(() => innerHeight)) * 0.45); await page.mouse.move(x0, y0); await page.mouse.down();
      for (let k = 1; k <= 8; k++){ await page.mouse.move(x0 + 18 * k, y0 + 6 * k); await page.waitForTimeout(40); } await page.mouse.up(); await frame(page, 300); }
    const c5 = await camX();
    out.otherPans = Math.hypot(c5[0] - c4[0], c5[1] - c4[1]) > 1e-3 && await page.evaluate(() => !window.__boardLock());
    // TWO FINGERS AND THE WHEEL ARE NEVER LOCKED (Nov 4: "two finger panning and wheel should always work, don't lock them down."): locked
    // again, a trackpad's two-finger scroll over the locked board still pans the view, and the lock stays
    await off(); m = await mid(); await dbl([m.x, m.y]);
    out.relocked2 = await page.evaluate(() => window.__boardLock());
    const c6 = await camX();
    await page.evaluate(([x, y]) => { const cv = document.querySelector('canvas'); for (let k = 0; k < 8; k++) cv.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, clientX: x, clientY: y, deltaX: 14.5 + k * 0.25, deltaY: 6.25, deltaMode: 0 })); }, [m.x, m.y]);
    await drawn(page, 400);
    const c7 = await camX();
    out.padPans = Math.hypot(c7[0] - c6[0], c7[1] - c6[1]) > 1e-3 && await page.evaluate(() => window.__boardLock());
    await page.evaluate(() => window.__boardLockSet(false));
    // the Difficulty item: each step on a game with levels goes to a board of its colour
    out.fly = await page.evaluate(async () => {
      window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'lightsout')); const wait = ms => new Promise(ok => setTimeout(ok, ms)); await wait(2500); await window.__settle();
      const A = window.getFieldApp(), item = A.menu[0].items.find(i => /^Difficulty/.test(typeof i.label === 'function' ? i.label() : i.label)), W = window.FIELD_WORLD, T = W.target, rows = [];
      for (let k = 0; k < 3; k++){
        item.on(); const lab = typeof item.label === 'function' ? item.label() : item.label; await wait(400);
        for (let j = 0; j < 80 && T.active; j++) await wait(250);
        const f = W.cellAt(T.boardX, T.boardZ), want = /easy/i.test(lab) ? 1 : /hard/i.test(lab) ? 5 : 3;
        rows.push({ lab: lab.slice(0, 20), want, got: A._debug.levelOf(f.c, f.r) });
      }
      item.on(); item.on(); item.on();   // (round to where it began)
      return rows; });
    if (!(out.locked && out.heldStill && out.unlocked && out.pansAgain && out.relocked && out.otherPans && out.relocked2 && out.padPans && out.fly.every(r => r.want === r.got))) failures.push(`[${current}] ${JSON.stringify(out)}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} board lock and difficulty flight (a real double tap locked the board and a real drag moved nothing, another let it go and the drag panned, and locked again a drag from another board panned and let the lock go; the Difficulty item went to levels ${out.fly.map(r => r.got).join('/')})`);
  }
  {
    /* TWO-FINGER ROTATION ON A TRACKPAD (Oct 31: "the two finger rotation works on touch devices, not on touch pads on portable computers"): a
       pad sends wheel events, not touches, and Chrome sends no rotation: Alt with a two-finger sideways scroll turns the view about its
       middle (WebKit's gesture rotation, which a test cannot send, goes the same way). */
    current = 'trackpad rotation'; const before = failures.length;
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'checkers')); await new Promise(ok => setTimeout(ok, 2500)); await window.__settle(); });
    const yaw = () => page.evaluate(() => window.FIELD_WORLD.st.yaw);
    const y0 = await yaw();
    await page.mouse.move(640, 400); await page.keyboard.down('Alt');
    for (let k = 0; k < 8; k++){ await page.mouse.wheel(12.5, 0); await page.waitForTimeout(30); }
    await page.keyboard.up('Alt'); await drawn(page, 300);
    const y1 = await yaw();
    const turned = Math.abs(y1 - y0) > 10 && Math.abs(y1 - y0) < 60;
    if (!turned) failures.push(`[${current}] yaw ${y0} -> ${y1}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} trackpad rotation (Alt with a two-finger sideways scroll turned the view ${(y1 - y0).toFixed(1)} degrees)`);
  }
  // INVADERS (Nov 6: "Invaders let the user move forward.  Add difficulty menu setting.   Less difficult smaller board and slower."):
  // the formation 7, 9 or 11 across by level, easy marching slower, and the ship going forward under ky with its shots from there.
  current = 'invaders';
  {
    await page.evaluate(async () => { window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'invaders')); await new Promise(ok => setTimeout(ok, 1500)); });
    const iv = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {};
      out.cols = ['easy', 'normal', 'hard'].map(l => D.newGame(l).f.cols);
      out.sizes = ['easy', 'normal', 'hard'].map(l => D.newGame(l).n);
      out.lives = ['easy', 'normal', 'hard'].map(l => D.newGame(l).lives);
      // a dozen formations in all, each non-empty at every width; every board its own to begin with; a power-up falling from kills
      out.shapes = new Set(Array.from({ length: 12 }, (_, i) => D.newGame('normal', i).f.shape)).size;
      out.nonEmpty = ['easy', 'normal', 'hard'].every(l => Array.from({ length: 12 }, (_, i) => D.newGame(l, i).f.inv.length).every(n => n >= 8));
      out.fromCorner = [D.gameAt(0, 0).f.shape, D.gameAt(1, 0).f.shape, D.gameAt(2, 0).f.shape];
      out.n = ['easy', 'normal', 'hard'].map(l => D.newGame(l).f.inv.length);
      const g = D.newGame('normal'); g.state = 'play'; g.lv = 'normal';
      const y0 = g.ship.y; for (let i = 0; i < 30; i++) D.step(g, 1 / 30, { kx: 0, ky: -1, fire: false });
      const y1 = g.ship.y; D.fire(g); out.shotFromShip = g.shots.length === 1 && g.shots[0].y < y1;
      for (let i = 0; i < 90; i++) D.step(g, 1 / 30, { kx: 0, ky: 1, fire: false });
      out.y = [y0, y1, g.ship.y];
      return out;
    });
    const ok = iv.cols.join() === '7,9,11' && iv.sizes.join() === '16,20,24' && iv.lives.join() === '5,3,2' && iv.shapes === 12 && iv.nonEmpty && new Set(iv.fromCorner).size > 1 && iv.n[0] < iv.n[1] && iv.n[1] < iv.n[2] && iv.shotFromShip && iv.y[1] < iv.y[0] - 0.2 && iv.y[2] === iv.y[0];
    if (!ok) failures.push('[invaders forward] ' + JSON.stringify(iv));
    console.log(`${ok ? 'ok  ' : 'FAIL'} invaders: a smaller formation when easy, the ship going forward and back, its shots from where it is`);
  }

    // BOARD WAR, on mini golf's ground (Nov 8: "I was thinking more like combining missle command and mini-golf terrain and walls."): every board a mini golf
    // hole's hills and walls in its owner's colour, the keep on the cup, high arcs coming down where aimed, flat shots stopped by what stands in their way
    // BOARD WAR (Nov 8: "create a game where boards are at war with each other.   when a board is defeated, it joins the side that defeated it.   create
    // various types of missel launchers to lauch missles at each other."): the sides by block, each launcher's range, damage, volley and reload, a board
    // at no hit points joining the side whose missile took it (kept in storage), the warhead's splash, the war going on by itself, the pieces, and real input
    current = 'boardwar';
    // (the war opens on mini golf's Medium boards unless its own Board size says otherwise, Nov 10; these checks are written on the Small ones, 8 × 13)
    await page.evaluate(() => { localStorage.setItem('boardwar.size', JSON.stringify('small')); window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'boardwar')); });
    await drawn(page, 1500);
    const bw = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {}, K = D.KINDS, key = (c, r) => D.wrapc(c) * 10000 + D.wrapc(r);
      D.applySize();   // (the Small boards, 8 × 13, for sure: a slow runner had not yet switched golf's size by now)
      D.newWar(); D.setGoal(0); D.SIM.quiet = true; D.SIM.ideal = true; D.LIVE = { c: 0, r: 0 };   // (a free war: these checks take boards; ideal: no scatter and nothing in the way, so each kind's damage is exact)
      // the sides: the corner's block yours, all four across the field, the same each time
      const own = () => { const a = []; for (let c = 0; c < 40; c++) for (let r = 0; r < 40; r++) a.push(D.ownerOf(c, r)); return a.join(''); };
      const a1 = own(); out.sides = [0, 1, 2, 3].every(s => a1.includes(String(s))) && own() === a1 && [0, 1, 2, 3, 4].every(c => [0, 1, 2, 3, 4].every(r => D.ownerOf(c, r) === D.SIDE));
      // the kinds: a mortar's reach, a rocket battery's volley of four, a cruise missile, a cluster's six, a warhead; each takes exactly its damage
      D.capture(1, 0, (D.SIDE + 1) % 4); D.capture(2, 0, (D.SIDE + 1) % 4); D.capture(2, 1, (D.SIDE + 1) % 4); D.capture(3, 0, (D.SIDE + 2) % 4);
      const hit = [];
      for (let k = 0; k < 5; k++){
        D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t }); D.rearm(0, 0);
        const n = D.launch(0, 0, k, 1, 0, 0);
        D.advance(K[k].fly * 1.12 + (K[k].n - 1) * K[k].gap + 0.25);
        hit.push([n, Math.round(100 - D.hpOf(1, 0))]);
      }
      out.hit = hit.map(h => h.join(':')).join();
      out.want = K.map(x => x.n + ':' + x.n * x.dmg).join();
      // the range (a mortar will not reach two boards), a friend refused, the reload (no second shot at once, one after its time)
      D.rearm(0, 0); out.far = D.launch(0, 0, 0, 3, 0, 0) + ',' + D.launch(0, 0, 0, 2, 0, 0);
      D.rearm(0, 0); out.friend = D.launch(0, 0, 0, 0, 1, 0);
      D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t }); D.rearm(0, 0); D.MIS.length = 0;
      const first = D.launch(0, 0, 0, 1, 0, 0), second = D.launch(0, 0, 0, 1, 0, 0); D.advance(K[0].reload + 0.1); const third = D.launch(0, 0, 0, 1, 0, 0);
      out.reload = [first, second, third].join();
      D.advance(3); D.MIS.length = 0;
      // the warhead's splash: the boards round the one it strikes take 12 (the hostile ones; a friend's is left)
      D.capture(2, 0, (D.SIDE + 1) % 4); D.HP.set(key(2, 0), { hp: 100, hit: D.SIM.t }); D.HP.set(key(2, 1), { hp: 100, hit: D.SIM.t }); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t }); D.HP.set(key(0, 0), { hp: 100, hit: D.SIM.t });
      D.rearm(0, 0); D.launch(0, 0, 4, 1, 0, 0); D.advance(K[4].fly * 1.12 + 0.25);
      out.splash = [D.hpOf(1, 0), D.hpOf(2, 0), D.hpOf(2, 1), D.hpOf(0, 0)].map(Math.round).join();
      // a board at no hit points joins the side whose missile finished it, with 40 back, kept in storage; the ring in its new colours is drawn
      D.capture(1, 0, (D.SIDE + 1) % 4); D.HP.set(key(1, 0), { hp: 5, hit: D.SIM.t }); D.rearm(0, 0); D.launch(0, 0, 0, 1, 0, 0); D.advance(K[0].fly * 1.12 + 0.25);
      out.taken = [D.ownerOf(1, 0) === D.SIDE, Math.round(D.hpOf(1, 0)), JSON.parse(localStorage.getItem('boardwar.own'))[key(1, 0)] === D.SIDE, D.FX.some(e => e.cap === D.SIDE && e.c === 1)].join();
      // the pieces: the keep, the five launchers, reload bars, hit points; a missile over the board it left, then over the board it falls on
      const kinds = it => it.map(x => x.kind);
      const ks = kinds(D.itemsOf(0, 0));
      out.pieces = ['bwmortar', 'bwrockets', 'bwcruise', 'bwcluster', 'bwwarhead'].every(k => ks.includes(k)) && ks.some(k => /^bwKeep/.test(k)) && ks.filter(k => k === 'bwBar').length >= 11;
      D.capture(1, 0, (D.SIDE + 1) % 4); D.rearm(0, 0); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t });
      D.launch(0, 0, 2, 1, 0, 0); const m = D.MIS[D.MIS.length - 1];
      D.advance(m.dur * 0.2); const early = [kinds(D.itemsOf(0, 0)).includes('bwShell'), kinds(D.itemsOf(1, 0)).includes('bwShell')];
      D.advance(m.dur * 0.5); const late = [kinds(D.itemsOf(0, 0)).includes('bwShell'), kinds(D.itemsOf(1, 0)).includes('bwShell')];
      out.flight = early.join() + '|' + late.join();
      D.advance(5); D.MIS.length = 0;
      // the ground is mini golf's: a golf hole's ground and rails under every board, none of its flag, ball or scoreboard, the keep on the cup, the
      // launchers on ground that is free; a high arc comes down where it was aimed, a flat shot stops at the first wall, fence, boulder or rise in its way
      D.SIM.ideal = false;
      const g0 = D.itemsOf(0, 0).map(x => x.kind);
      out.golf = [g0.some(k => /^land/.test(k)), g0.some(k => /^rail[VH]_/.test(k)), !g0.some(k => /^(cup|pole|pennant|ball|plate)$/.test(k))].join();
      let stopped = 0, clear = 0, highStopped = 0, rain = 0, offKeep = 0;
      for (let b = 1; b < 120; b++){      // (a flat shot gets through the ring only now and then, 3 of 195 on 39 boards: more boards, so the chance of none is nil)
        const tc = b % 7 + 20, tr = Math.floor(b / 7) + 20, side = D.SIDE;
        for (const k of [1, 2, 0, 4]){
          D.MIS.length = 0; D.capture(tc + 1, tr, side); D.capture(tc, tr, (side + 1) % 4); D.rearm(tc + 1, tr);
          D.launch(tc + 1, tr, k, tc, tr, 0);
          for (const m of D.MIS){ if (K[k].flat){ if (m.stopped) stopped++; else clear++; } else { if (m.stopped) highStopped++; rain++; } if (m.f < 0.99) offKeep++; }
        }
      }
      D.MIS.length = 0;
      out.shield = [stopped > 3, clear >= 1, highStopped === 0, rain > 20, offKeep > 0].join();
      // the launchers (Nov 8: "move the missle launchers behind walls and hills so they are protected. and move them around the board strategically, not just
      // at the bottom. the missle launchers should take damege and can be destroyed."): spread over boards and covered more than a row at the bottom would be,
      // hit by a burst near them, a wreck at no hit points that cannot fire, built again at half after a minute
      let spreadV = 0, covered = 0, nb = 0, bottom = 0;
      for (let b = 0; b < 30; b++){
        const T = D.terrOf(D.holeFor(30 + b % 6, 30 + Math.floor(b / 6))), vs = T.pads.map(p => p.y);
        spreadV += Math.max(...vs) - Math.min(...vs); covered += T.shields.reduce((x, y) => x + y, 0) / 5; nb++; bottom += vs.filter(y => y > 0.8).length / 5;
      }
      out.placed = [spreadV / nb > 0.3, covered / nb > 0.2, bottom / nb < 0.5].join();
      D.SIM.ideal = true; D.newWar(); D.capture(1, 0, (D.SIDE + 1) % 4); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t }); D.LHP.delete(key(1, 0));   // (a board taken has its launchers at half: these at full)
      const lh = () => Math.round(D.lhpOf(1, 0).hp[2]);
      D.rearm(0, 0); D.launch(0, 0, 2, 1, 0, 0, 2); D.advance(K[2].fly * 1.12 + 0.25);                // (a cruise missile aimed at its cruise launcher: 26 × 1.5 = 39 of 40)
      const hit1 = lh(); D.rearm(0, 0); D.launch(0, 0, 2, 1, 0, 0, 2); D.advance(K[2].fly * 1.12 + 0.25);
      const dead = lh(), wreck = D.itemsOf(1, 0).some(x => x.kind === 'bwRubble');
      D.LHP.set(key(1, 0), { hp: [40, 40, 0, 40, 60], at: [0, 0, D.SIM.t, 0, 0] }); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t });
      D.capture(0, 0, (D.SIDE + 2) % 4);
      const refused = D.launch(1, 0, 2, 0, 0, 0);                                                  // (a wreck does not fire)
      D.advance(D.REBUILD + 1); const rebuilt = lh();
      out.launchers = [hit1, dead, wreck, refused, rebuilt].join();
      D.SIM.ideal = false; D.MIS.length = 0;
      // the castle (Nov 8: "do more construction to build up a castle with walls and a moat, and build them on top of hills and down in valleys. be creative."): a curtain
      // wall of ten sides with a gate, a tower at each corner, a moat and a drawbridge round the keep, a watchtower on the highest free ground and a sunken ward in the lowest,
      // each on the ground under it; the curtain falls as the board is hurt and stands again as it heals, and its walls and towers stand in the way of a flat shot
      let cs = 0, hillHigh = 0, valleyLow = 0, nc = 0;
      for (let b = 0; b < 24; b++){
        const H = D.holeFor(40 + b % 6, 40 + Math.floor(b / 6)), T = D.terrOf(H), C = T.castle;
        if (C.towers.filter(t => t[4] === 'corner').length === 10 && C.walls.filter(w => w[5] >= 0).length === 9 && C.gate && C.moat.length > 12) cs++;
        if (C.hills && C.hills.length && C.ward){ nc++; if (Math.min(...C.hills.map(q => q.h)) >= C.ward.h) hillHigh++; valleyLow++; }
      }
      const full = D.itemsOf(0, 0).filter(x => /^(bwWall|bwPalisade)/.test(x.kind)).length, rub0 = D.itemsOf(0, 0).filter(x => x.kind === 'bwRubble').length;
      D.HP.set(key(0, 0), { hp: 30, hit: D.SIM.t + 1000 });
      const hurtI = D.itemsOf(0, 0), walls1 = hurtI.filter(x => /^(bwWall|bwPalisade)/.test(x.kind)).length, rub1 = hurtI.filter(x => x.kind === 'bwRubble').length;
      const kinds0 = new Set(D.itemsOf(0, 0).map(x => x.kind));
      // (Nov 8: "make the castles more detailed. Each color faction should have a different type of castle.": each side's castle its own walls, towers, roofs and keep)
      const TT0 = D.terrOf(D.holeFor(0, 0)), per = [0, 1, 2, 3].map(sd => { const o = []; D.castleItems(o, TT0, D.SIDES[sd], 1, 0, D.WDx, sd); return new Set(o.map(x => x.kind)); });
      const sig = per.map(x => [...x].filter(k => /^bw(Wall|Palisade|Tower|Keep|Minaret|Spire|Dome|WoodRoof)/.test(k) && k !== 'bwWall').sort().join('+'));
      const castleKinds = new Set(sig).size === 4 && per[0].has('bwWallM') && per[0].has('bwKeepSq') && per[1].has('bwKeepFr') && per[1].has('bwSpire') && per[2].has('bwPalisade') && per[2].has('bwKeepWood') && per[3].has('bwWallS') && per[3].has('bwMinaret') && per[3].has('bwKeepDome');
      out.castle = [cs >= 22, nc > 12 && hillHigh === nc, full >= 10, walls1 < full && rub1 > rub0, ['bwWater', 'bwBridge', 'bwGateTop', 'bwHouse'].every(k => kinds0.has(k)) && [...kinds0].some(k => /^bwKeep/.test(k)) && [...kinds0].some(k => /^bwTower/.test(k) || k === 'bwMinaret'), castleKinds].join();
      D.HP.delete(key(0, 0));
      // the war goes on without you: two minutes with the computer's boards firing, boards changing hands
      D.newWar(); D.SIM.quiet = false; D.LIVE = { c: 0, r: 0 }; const was = D.STATS.shots; D.advance(120);
      out.war = [D.STATS.shots - was > 100, D.OWN.size > 10, D.STATS.won + D.STATS.lost > 10].join();
      D.SIM.quiet = true; D.MIS.length = 0;
      return out;
    });
    const bwOk = bw.sides && bw.hit === bw.want && bw.far === '0,0' && bw.friend === 0 && bw.reload === '1,0,1' && bw.splash === '45,88,88,100'
      && bw.taken === 'true,40,true,true' && bw.pieces && bw.flight === 'true,false|false,true' && bw.war === 'true,true,true' && bw.golf === 'true,true,true' && bw.shield === 'true,true,true,true,true' && bw.placed === 'true,true,true' && bw.castle === 'true,true,true,true,true,true' && bw.launchers === '1,0,true,0,20';
    if (!bwOk) failures.push('[boardwar] ' + JSON.stringify(bw));
    console.log(`${bwOk ? 'ok  ' : 'FAIL'} board war (sides by block, damage by kind ${bw.hit}, a board taken joins the taker's side: ${bw.taken}, the war going on: ${bw.war})`);
    // real input: a click on the third launcher takes the cruise missile, a click toward a hostile board fires it there
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.newWar(); D.SIM.quiet = true; D.capture(D.wrapc(-1), 0, (D.SIDE + 1) % 4); D.rearm(0, 0); D.MIS.length = 0; D.fly(0, 0); });
    await drawn(page, 3000); await page.evaluate(() => window.__settle && window.__settle());   // (and the camera at rest after the flight, 12 Nov 2026)
    const bwr = await (async () => {
      const f = await page.evaluate(() => { const W = window.FIELD_WORLD, f = W.cellAt(W.target.boardX, W.target.boardZ); return f ? [f.c, f.r] : null; });
      if (!f || f[0] !== 0 || f[1] !== 0) return { framed: f };
      const aimAt = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), L = window.LAB || {};
        const pv = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW * (L.cellW || 1), 0, T.boardZ + (0.5 - v) * bW * (L.cellH || 1)).project(W.camera);
        return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight }; }, [u, v]);
      const pad = await page.evaluate(() => { const D = window.getFieldApp()._debug; return D.padOf(0, 0, 2); });
      const slot = await aimAt(pad.u, pad.v); await page.mouse.click(slot.x, slot.y); await drawn(page, 400);
      const sel = await page.evaluate(() => window.getFieldApp()._debug.SEL);
      const toward = await aimAt(0.9, 0.4); await page.mouse.click(toward.x, toward.y); await drawn(page, 400);
      const fired = await page.evaluate(() => { const D = window.getFieldApp()._debug; return D.MIS.map(m => [m.k, m.from.join('_'), m.to.join('_')].join(':')); });
      return { framed: f, sel, fired };
    })();
    const bwrOk = bwr.sel === 2 && bwr.fired && bwr.fired.length === 1 && bwr.fired[0] === '2:0_0:9999_0';
    if (!bwrOk) failures.push('[boardwar real input] ' + JSON.stringify(bwr));
    console.log(`${bwrOk ? 'ok  ' : 'FAIL'} board war: a real click on the third launcher takes it (${bwr.sel}) and a real click toward the hostile board fires it there (${bwr.fired && bwr.fired.join()})`);
    // BOARD WAR's goal and minimap (Nov 8: "where could we take this game?" … "proceed"): taking boards counts toward the goal, a victory is kept once and said in a
    // box, losing the home block is a defeat, a new war clears it, and the minimap shows the owners round the view and flies where it is tapped
    const bwg = await page.evaluate(async () => {
      const D = window.getFieldApp()._debug, out = {}, S = D.SIDE, foe = (S + 1) % 4;
      D.newWar(); D.SIM.quiet = true; D.LIVE = { c: 0, r: 0 };
      D.setGoal(1);                                              // (take 10 boards)
      out.start = JSON.stringify(D.realm()) + ',' + D.RESULT;
      const far = []; for (let c = 20; far.length < 12; c++) if (D.regionSide(c, 20) !== S) far.push(c);   // (boards that began hostile)
      for (let i = 0; i < 9; i++) D.capture(far[i], 20, S);      // nine taken
      const nine = D.realm().took, none = D.RESULT;
      D.capture(far[9], 20, S);
      out.won = [nine, none, D.RESULT && D.RESULT.r, !!document.getElementById('confirmBox')].join();
      document.getElementById('confirmBox')?.remove();
      const keep = JSON.stringify(D.RESULT); D.capture(far[10], 20, S); out.once = keep === JSON.stringify(D.RESULT);
      D.newWar(); out.cleared = D.RESULT === null;
      D.setGoal(1);                                              // (lose the home block: all 25 boards to the foe)
      for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) D.capture(c, r, foe);
      out.lost = D.RESULT && D.RESULT.r + ':' + D.realm().home;
      document.getElementById('confirmBox')?.remove();
      D.newWar(); D.setGoal(0);                                  // (a free war never ends)
      for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) D.capture(c, r, foe);
      out.free = D.RESULT === null;
      D.newWar(); D.setGoal(1);
      D.mapShow(true); D.mapDraw();
      const m = document.getElementById('warMap');
      out.map = !!m && m.querySelector('canvas').width === 183 && /home 25\/25/.test(m.textContent);
      D.mapShow(false); out.gone = !document.getElementById('warMap');
      D.SIM.quiet = false; D.newWar();
      return out;
    });
    const bwgOk = /^\{"home":25,"took":0\},null$/.test(bwg.start) && bwg.won === '9,,won,true' && bwg.once && bwg.cleared && bwg.lost === 'lost:0' && bwg.free && bwg.map && bwg.gone;
    if (!bwgOk) failures.push('[boardwar goal] ' + JSON.stringify(bwg));
    console.log(`${bwgOk ? 'ok  ' : 'FAIL'} board war: a goal of ten boards won on the tenth (said once in a box), the home block lost is a defeat, a free war never ends, the minimap drawn and gone (${JSON.stringify(bwg)})`);
    // BOARD WAR's doctrines (Nov 8: "proceed" on the plan): four sides, four ways of choosing; the same shots, only the choosing differs
    const bwd = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {}, X = D.DOCTRINES;
      const list = [{ c: 1, r: 0, hp: 90, dist: 1 }, { c: 2, r: 0, hp: 20, dist: 2.2 }, { c: 3, r: 0, hp: 60, dist: 1.4 }];
      out.n = X.length;
      out.weak = D.chooseFor(0, list).c;                       // Red: the weakest by hit points and distance (20 + 26 beats 90 + 12 and 60 + 17)
      out.near = D.chooseFor(2, list).c;                       // Green: the nearest, whatever its hit points
      out.rates = X[0].rate < X[1].rate && X[1].rate < X[2].rate;
      out.snipe = X[1].aimL > X[3].aimL && X[3].aimL > X[2].aimL && X[2].aimL > X[0].aimL;
      out.hoard = X[3].warhead > X[0].warhead && X[3].warhead >= 80;
      out.pick = X.map(d => d.pick).join();
      return out;
    });
    const bwdOk = bwd.n === 4 && bwd.weak === 2 && bwd.near === 1 && bwd.rates && bwd.snipe && bwd.hoard && bwd.pick === 'weakest,weakest,nearest,weakest';
    if (!bwdOk) failures.push('[boardwar doctrines] ' + JSON.stringify(bwd));
    console.log(`${bwdOk ? 'ok  ' : 'FAIL'} board war: four doctrines, Red the weakest and fastest, Green the nearest and slowest, Blue aiming at launchers most, Gold keeping warheads for the strong (${JSON.stringify(bwd)})`);
    // BOARD WAR'S SUPPLIES AND UPGRADES (Nov 8: "What's next" … "Proceed"): your side's boards near the one in view bring supplies a second, a level of a launcher kind costs 30 × level²,
    // adds a quarter to its damage and takes an eighth off its reload for your side only, three levels at most, and a new war starts them over
    const bwu = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {};
      D.newWar(); D.SIM.ideal = true; D.LIVE = { c: 0, r: 0 };
      out.zero = [D.getSupply(), D.UPG.join()];
      const s0 = D.getSupply(); D.advance(10); out.gain = D.getSupply() - s0;
      out.cost = [D.upCost(0), D.upCost(4)];
      out.broke = D.upgrade(0);
      D.setSupply(5000);
      const side = D.SIDE; let f = null;
      for (let c = 0; c < 8 && !f; c++) for (let r = 0; r < 8 && !f; r++) if (D.ownerOf(c, r) === side) for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (D.ownerOf(c + a, r + b) !== side){ f = [c, r, c + a, r + b]; break; }
      const shot = () => { D.RDY.clear(); D.MIS.length = 0; D.rdyOf(f[0], f[1]).fill(0); D.launch(f[0], f[1], 0, f[2], f[3], 0, -1); return [D.MIS[0].dmg, D.rdyOf(f[0], f[1])[0] - D.SIM.t]; };
      const a = shot(); out.up1 = D.upgrade(0); out.spent = 5000 - D.getSupply(); const b = shot();
      out.dmg = [a[0], b[0]]; out.reload = [+a[1].toFixed(3), +b[1].toFixed(3)];
      D.upgrade(0); D.upgrade(0); out.max = [D.UPG[0], D.upgrade(0), D.getSupply() < 5000 - 30 - 120 - 270 + 1e-6 && D.getSupply() > 5000 - 30 - 120 - 270 - 1];
      D.newWar(); out.reset = [D.getSupply(), D.UPG.join()];
      D.SIM.ideal = false;
      return out;
    });
    const bwuOk = bwu.zero[0] === 0 && bwu.zero[1] === '0,0,0,0,0' && bwu.gain > 3 && bwu.cost[0] === 30 && bwu.cost[1] === 30 && bwu.broke === false && bwu.up1 === true && bwu.spent === 30
      && bwu.dmg[0] === 10 && Math.abs(bwu.dmg[1] - 12.5) < 1e-9 && Math.abs(bwu.reload[0] - 1.6) < 1e-6 && Math.abs(bwu.reload[1] - 1.408) < 1e-6
      && bwu.max[0] === 3 && bwu.max[1] === false && bwu.max[2] && bwu.reset[0] === 0 && bwu.reset[1] === '0,0,0,0,0';
    if (!bwuOk) failures.push('[boardwar supplies] ' + JSON.stringify(bwu));
    console.log(`${bwuOk ? 'ok  ' : 'FAIL'} board war: supplies from your side's boards, a level for 30 × level² (the first 30), a mortar's damage 10 → 12.5 and reload 1.6 → 1.408 s for your side, three levels at most, a new war starting over`);
    // BOARD WAR: THE WAR ESCALATES, A RAM, WIND (Nov 9: "1,2,3"): the computer's sides upgrade with the war's age (not in the ideal case), taking a board beside ones you hold pays supplies and
    // hit points, a ram costs supplies and breaks on the keep 8 s later, the wind pushes and is not always the same (a playground: loose bounds)
    const bwn = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, out = {}, GS = 10000, key = (c, r) => ((c % GS + GS) % GS) * GS + ((r % GS + GS) % GS), e = (D.SIDE + 1) % 4;
      D.newWar(); D.SIM.quiet = true; D.SIM.ideal = false; D.LIVE = { c: 0, r: 0 };
      const w0 = D.getWar0(); D.SIM.t = w0; out.up0 = D.upOf(e, 0); D.SIM.t = w0 + 250; out.up1 = D.upOf(e, 0); D.SIM.t = w0 + 5000; out.up9 = D.upOf(e, 0); D.SIM.ideal = true; out.upI = D.upOf(e, 0); out.mine = D.upOf(D.SIDE, 0); D.SIM.ideal = false;
      D.setSupply(0); D.capture(1, 0, e); D.capture(1, 0, D.SIDE); out.chain = [D.getSupply(), Math.round(D.HP.get(key(1, 0)).hp)];
      D.newWar(); D.LIVE = { c: 0, r: 0 }; D.capture(1, 0, e); D.setSupply(10); out.broke = D.ram(); D.setSupply(60); out.rammed = D.ram(); out.sup = D.getSupply();
      const tg = D.MIS[0].to; D.HP.set(key(tg[0], tg[1]), { hp: 100, hit: D.SIM.t + 1e6 }); D.advance(9); out.hp = Math.round(D.HP.get(key(tg[0], tg[1])).hp);
      out.wind = [D.windAt(0).w, D.windAt(50).w];
      // the computer's rams: a computer board among hostile ones sends a ram on its own within a couple of minutes of a war
      D.newWar(); D.SIM.quiet = false; D.SIM.ideal = false; D.LIVE = { c: 0, r: 0 }; D.MIS.length = 0;
      let ramsSeen = 0, enemyRam = false; for (let i = 0; i < 1200; i++){ D.advance(0.1); for (const m of D.MIS) if (m.ram && !m.seen){ m.seen = true; ramsSeen++; if (m.side !== D.SIDE) enemyRam = true; } }
      out.aiRam = [ramsSeen > 0, enemyRam];
      D.SIM.quiet = true; D.newWar();
      return out;
    });
    const bwnOk = bwn.aiRam.join() === 'true,true' && bwn.up0 === 0 && bwn.up1 === 1 && bwn.up9 === 3 && bwn.upI === 0 && bwn.mine === 0 && bwn.chain[0] > 0 && bwn.chain[1] > 40 && bwn.broke === 0 && bwn.rammed === 1 && bwn.sup === 35 && bwn.hp === 55 && Math.abs(bwn.wind[0] - bwn.wind[1]) > 0.1;
    if (!bwnOk) failures.push('[boardwar escalates, ram, wind] ' + JSON.stringify(bwn));
    console.log(`${bwnOk ? 'ok  ' : 'FAIL'} board war: the computer's sides upgrade with the war's age (${bwn.up0}, ${bwn.up1}, ${bwn.up9}), a capture beside your boards pays (${bwn.chain}), a ram costs 25 and breaks the keep for 45 (hit points ${bwn.hp}), the wind swells and fades`);
    // BOARD WAR: TECHNOLOGY AND CONSTRUCTION GROW WITH TIME, AND START OVER WHEN A BOARD IS DESTROYED (Nov 9: "a board in war should get more technology and future construction as time goes on. the go back to
    // the baseline at when they are destroyed."): a step every 90 s to four, none in the ideal case, a capture back to zero, launchers 10% harder and 6% quicker a step, 5% less damage taken a step, more built
    const bwt = await page.evaluate(() => {
      const D = window.getFieldApp()._debug, A = window.getFieldApp(), out = {}, GS = 10000, key = (c, r) => ((c % GS + GS) % GS) * GS + ((r % GS + GS) % GS), e = (D.SIDE + 1) % 4;
      D.newWar(); D.SIM.quiet = true; D.SIM.ideal = false; D.LIVE = { c: 0, r: 0 };
      const w = D.getWar0(), at = dt => { D.SIM.t = w + dt; return D.techOf(0, 0); };
      out.steps = [at(0), at(89), at(90), at(185), at(280), at(400), at(99999)]; D.SIM.ideal = true; out.ideal = D.techOf(0, 0); D.SIM.ideal = false;
      const count = () => { const it = A.cellItems(0, 0, 600); return [it.length, it.filter(i => i.kind === 'bwFlag').length]; };
      D.SIM.t = w; out.built0 = count(); D.SIM.t = w + 400; out.built4 = count();
      // a board taken is back at the baseline, its neighbour untouched
      D.capture(1, 0, e); out.afterCap = [D.techOf(1, 0), D.techOf(0, 0)]; D.SIM.t = w + 1000; out.later = [D.techOf(1, 0), D.techOf(0, 0)];
      // launchers: damage and reload by the firing board's tech (the mortar, level 0 upgrades)
      const fire = tc => { D.SIM.t = w + tc; D.rearm(0, 0); D.MIS.length = 0; const before = D.SIM.t; D.launch(0, 0, 0, 1, 0); return [D.MIS[0].base, +(D.rdyOf(0, 0)[0] - before).toFixed(4)]; };
      D.SINCE.set(key(1, 0), w + 1000 - 1);                                        // (the neighbour at baseline for the shot's target; the firing board old)
      out.fireOld = fire(1000); D.SINCE.set(key(0, 0), w + 1000); out.fireNew = fire(1000);
      // damage taken
      D.SINCE.set(key(1, 0), w); D.SIM.t = w + 400; D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t + 1e6 }); D.hurt(1, 0, 20, D.SIDE); out.armour = Math.round(D.HP.get(key(1, 0)).hp);
      D.SINCE.set(key(1, 0), D.SIM.t); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t + 1e6 }); D.hurt(1, 0, 20, D.SIDE); out.bare = Math.round(D.HP.get(key(1, 0)).hp);
      D.newWar(); out.reset = [D.SINCE.size, at(0)];
      return out;
    });
    const bwtOk = bwt.steps.join() === '0,0,1,2,3,4,4' && bwt.ideal === 0 && bwt.built4[0] > bwt.built0[0] && bwt.built4[1] > bwt.built0[1]
      && bwt.afterCap.join() === '0,4' && bwt.later[0] === 4 && Math.abs(bwt.fireOld[0] - 14) < 1e-9 && Math.abs(bwt.fireNew[0] - 10) < 1e-9
      && Math.abs(bwt.fireOld[1] - 1.6 * 0.76) < 1e-3 && Math.abs(bwt.fireNew[1] - 1.6) < 1e-3 && bwt.armour === 84 && bwt.bare === 80 && bwt.reset.join() === '0,0';
    if (!bwtOk) failures.push('[boardwar technology] ' + JSON.stringify(bwt));
    console.log(`${bwtOk ? 'ok  ' : 'FAIL'} board war: technology a step every 90 s to four (${bwt.steps}), more built at four (${bwt.built0} → ${bwt.built4}), a captured board back to ${bwt.afterCap[0]} while its neighbour stays at ${bwt.afterCap[1]}, a mortar at four ${bwt.fireOld} against ${bwt.fireNew}, 20 damage leaving ${bwt.armour} against ${bwt.bare}`);
    // BOARD WAR: TROOPS (Nov 10: "make the boards bigger in board war.   replace the moving bumpers with troops moving around.   use the margins between the boards to
    // move troops to other boards to fight."): no bumper or boulder rides a loop (golf tags them `rider`, the war leaves them out), every board draws its garrison of four on
    // patrol, a squad sent to a hostile board beside it walks out through the board's edge into the margin between the boards, along it and in at the target's edge, two squads
    // against a garrison of one take the board (the survivors its garrison), a friend's board takes a squad into its garrison, and the war's own boards are Medium (13 × 21)
    // unless the menu says otherwise, golf's size put back when another game comes forward
    const bwq = await page.evaluate(async () => {
      const A = window.getFieldApp(), D = A._debug, out = {}, W = window.FIELD_WORLD, PU = W.spacing()[0] / (W.boardW() * (window.LAB.cellW || 1)), key = (c, r) => D.wrapc(c) * 10000 + D.wrapc(r);
      D.applySize(); D.newWar(); D.SIM.quiet = true; D.SIM.ideal = false; D.LIVE = { c: 0, r: 0 };
      const e = (D.SIDE + 1) % 4;
      out.pitch = +PU.toFixed(3);
      out.riders = 0; out.drawn = [];
      for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++){ const it = A.cellItems(c, r, 600); out.riders += it.filter(i => i.rider).length; out.drawn.push(it.filter(i => i.kind === 'bwTroop').length === D.garOf(c, r)); }
      out.drawn = out.drawn.every(Boolean);
      D.capture(1, 0, e); D.garSet(1, 0, 1); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t });
      D.garSet(0, 0, 4); const n1 = D.sendTroops(0, 0, { c: 1, r: 0 }, D.SIDE, 3);
      out.sent = [n1, D.garOf(0, 0), D.TROOPS.length].join();
      const rt = D.TROOPS[0].rt; out.lane = rt.pts.some(p => p[0] < 0 && p[0] > 1 - PU);
      let margin = 0; for (let i = 0; i < 200; i++){ D.advance(0.2); for (const list of D.troopBoards().values()) for (const x of list) if (x.moving && x.u < 0 && x.u > 1 - PU) margin++; if (D.TROOPS.every(t => t.arrived)) break; }
      out.margin = margin > 0;
      for (let q = 0; q < 3; q++){ D.garSet(0, 0, 4); D.sendTroops(0, 0, { c: 1, r: 0 }, D.SIDE, 3); }   // (three more squads: one fight is chance, 38 in 40, and the garrison grows back while it goes on)
      for (let i = 0; i < 300 && D.ownerOf(1, 0) !== D.SIDE; i++) D.advance(0.5);
      out.taken = [D.ownerOf(1, 0) === D.SIDE, D.garOf(1, 0) >= 1, D.TROOPS.filter(t => t.arrived && t.tc === 1 && t.tr === 0).length].join();
      // a friend's board takes a squad into its garrison
      D.garSet(1, 0, 1); D.garSet(0, 0, 4); D.sendTroops(0, 0, { c: 1, r: 0 }, D.SIDE, 3); D.advance(40);
      out.joined = D.garOf(1, 0);
      // medium: the war's own choice
      localStorage.setItem('boardwar.size', JSON.stringify('medium')); D.applySize();
      return out;
    });
    await drawn(page, 800);
    const bwm = await page.evaluate(async () => {
      const g = () => window.FIELD_APPS.find(a => a.id === 'minigolf'), out = {};
      out.medium = [g()._size, Math.abs(window.getFieldApp()._debug.WDx - 13 / 21) < 1e-9];
      window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'chess'));
      await new Promise(ok => setTimeout(ok, 600));
      out.back = g()._size;
      localStorage.setItem('boardwar.size', JSON.stringify('small'));
      return out;
    });
    const bwqOk = bwq.pitch > 1.1 && bwq.pitch < 1.12 && bwq.riders === 0 && bwq.drawn && bwq.sent === '3,1,3' && bwq.lane && bwq.margin && bwq.taken.startsWith('true,true') && bwq.joined >= 3
      && bwm.medium.join() === 'medium,true' && bwm.back === 'small';
    if (!bwqOk) failures.push('[boardwar troops] ' + JSON.stringify({ bwq, bwm }));
    console.log(`${bwqOk ? 'ok  ' : 'FAIL'} board war: no bumpers riding loops (${bwq.riders}), a garrison of four drawn on every board, a squad out through the edge, along the margin and in (${bwq.lane}, ${bwq.margin}), two squads take a garrison of one (${bwq.taken}), a friend's board takes one in (${bwq.joined}), Medium boards (${bwm.medium}) and golf's size back (${bwm.back})`);
    await page.evaluate(() => { localStorage.setItem('boardwar.size', JSON.stringify('small')); window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'boardwar')); });
    await drawn(page, 800);
    // BOARD WAR: CASTLES PAY, REPAIR, FLAK (Nov 9: "1,2,5" of the playground ideas): income falls to 0.4 of full with every board's walls gone, repair costs by the damage and puts
    // hit points and launchers back, flak brings down some high arcs (a playground: loose bounds)
    const bwrf = await page.evaluate(() => {
  const D = window.getFieldApp()._debug, out = {}, GS = window.FIELD_WORLD.gridSize ? window.FIELD_WORLD.gridSize() : 10000, key = (c, r) => ((c % GS + GS) % GS) * GS + ((r % GS + GS) % GS);
  D.newWar(); D.SIM.ideal = true; D.SIM.quiet = true; D.LIVE = { c: 0, r: 0 };
  const full = D.income();
  for (let dc = -5; dc <= 5; dc++) for (let dr = -5; dr <= 5; dr++) D.HP.set(key(dc, dr), { hp: 0.001, hit: D.SIM.t + 1e6 });
  out.income = [full, D.income()];
  D.HP.clear(); D.setSupply(0);
  out.nothing = [D.repairCost(0, 0), D.repair(0, 0)];
  D.HP.set(key(0, 0), { hp: 20, hit: D.SIM.t + 1e6 }); D.LHP.set(key(0, 0), { hp: [0, 40, 40, 40, 60], at: [D.SIM.t, 0, 0, 0, 0] });
  out.cost = D.repairCost(0, 0); out.broke = D.repair(0, 0); D.setSupply(100); out.ok = D.repair(0, 0); out.after = [D.repairCost(0, 0), Math.round(D.getSupply())];
  // flak: real (not ideal) mortar volleys at a hostile board
  D.SIM.ideal = false; D.newWar(); D.capture(1, 0, (D.SIDE + 1) % 4); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t });
  let hits = 0, shot = 0; D.FLAK.clear();
  for (let i = 0; i < 40; i++){ D.FLAK.clear(); D.HP.set(key(1, 0), { hp: 100, hit: D.SIM.t + 1e6 }); D.rearm(0, 0); D.MIS.length = 0; D.launch(0, 0, 0, 1, 0, 0); D.advance(3); shot++; if (D.HP.get(key(1, 0)).hp < 100) hits++; }
  out.flak = [shot, hits];
  return out;
});
    const bwrfOk = Math.abs(bwrf.income[0] - 1.6) < 0.05 && bwrf.income[1] < bwrf.income[0] * 0.45 && bwrf.income[1] > bwrf.income[0] * 0.35 && bwrf.nothing[0] === 0 && bwrf.nothing[1] === false
      && bwrf.cost > 0 && bwrf.broke === false && bwrf.ok === true && bwrf.after[0] === 0 && bwrf.flak[1] > 2 && bwrf.flak[1] < bwrf.flak[0] - 2;
    if (!bwrfOk) failures.push('[boardwar repair, flak] ' + JSON.stringify(bwrf));
    console.log(`${bwrfOk ? 'ok  ' : 'FAIL'} board war: walls whole pay full income (${bwrf.income.map(x => x.toFixed(2)).join(' → ')} with none), repair costs ${bwrf.cost} and mends, flak lets ${bwrf.flak[1]} of ${bwrf.flak[0]} mortar shots through`);
    await page.evaluate(() => { const D = window.getFieldApp()._debug; D.SIM.quiet = false; D.newWar(); });
    // SIMON'S SONGS (Nov 8: "can you add buttons to pre-set songs?", then "can you add more songs?"): twelve tunes, a pad a distinct note lowest first and sounding at its own pitch, a button a song
    // in the bottom row beginning that tune on the framed board, each round playing one more note, the whole song played back winning (kept as the best), a wrong pad losing
    current = 'simon';
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'simon')));
    await drawn(page, 1500);
    const sg = await page.evaluate(() => {
      const A = window.getFieldApp(), D = A._debug, out = {}, hz = m => 440 * Math.pow(2, (m - 69) / 12);
      D.LIVE = { c: 0, r: 0 };
      out.n = D.SONGS.length;
      out.pads = D.SONGS.map((_, k) => D.songSeq(0, 0, k).D.pads).join();
      out.pitch = D.SONGS.every((s, k) => { const S = D.songSeq(0, 0, k); return s.notes.every((m, i) => Math.abs(S.freq[S.at(i)] - hz(m)) < 1e-6) && S.len === s.notes.length; });
      out.tiles = A.statTiles(0, 0).map(t => t.value).join('|');
      D.playSong(0, 0, 0);
      let g = D.gameAt(0, 0), S = g.S;
      out.began = [g.state, S.name, D.SONG].join();
      const mid = [];
      for (let n = 1; n <= S.len; n++){
        g.state = 'input'; g.n = n; g.i = 0; g.deadline = Infinity;
        for (let i = 0; i < n; i++) D.press(g, S.at(i), true);
        if (n === 3) mid.push(g.state + ':' + g.n);
      }
      out.mid = mid.join(); out.end = [g.state, g.won === true, g.score, D.BEST.get('s0')].join();
      out.title = A.cellTitle(0, 0);
      D.playSong(0, 0, 1); g = D.gameAt(0, 0); g.state = 'input'; g.n = 2; g.i = 0; g.deadline = Infinity;
      D.press(g, g.S.at(0), true); D.press(g, (g.S.at(1) + 1) % 4, true);
      out.wrong = [g.state, !!g.won].join();
      out.own = (D.playSong(0, 0, -1), D.SONG + ',' + (D.gameAt(0, 0).S.song == null));
      D.GAMES.clear(); return out;
    });
    const sgOk = sg.n === 12 && sg.pads === '6,4,6,6,8,6,6,4,4,6,4,4' && sg.pitch && /^Own\|Twinkle\|Mary/.test(sg.tiles) && sg.began === 'show,Twinkle,0' && sg.mid === 'pause:4' && sg.end === 'over,true,14,14'
      && /you played it/.test(sg.title) && sg.wrong === 'over,false' && sg.own === '-1,true';
    if (!sgOk) failures.push('[simon songs] ' + JSON.stringify(sg));
    console.log(`${sgOk ? 'ok  ' : 'FAIL'} simon songs: twelve tunes (pads ${sg.pads}) at their own pitches, a button a song, round n playing n notes, the whole of Twinkle played back won (${JSON.stringify(sg.end)}), a wrong pad lost`);

  // (CURLING FROM BEHIND THE STONE and THE PULL BAR IN CURLING were checked here until Nov 25, when curling became a pool game: its view and
  // its shot are pool's, checked with pool's)

  // BELL POND (Dec 25: "build Bell pond"): the pond a worker makes is the one the page makes, level by level; one ring alone never rings a bell; the steady player's round thrown
  // through the game's own tap rings every bell at the steps it did there, for the par and three stars; a pebble on a dash of a closing circle rings that bell; two quick taps are
  // two pebbles a gap apart, never one ring of twice the height; a tap in a lily's ring or on a rock drops nothing, one at the water's edge falls in from it; a duck woken costs two.
  // Then with a real mouse: a click drops a pebble where it points, and a double click opens the board full screen and leaves no pebble of its own. A board no one plays rings bells.
  {
    current = 'bellpond'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'bellpond'))); await drawn(page, 1500);
    const at = [2, 1]; await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at);
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C } = D, W = C.W, out = {}; let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const spot = (X, w, near, d) => { for (let t = 0; t < 9000; t++){ const u = R(), v = R(); if (C.mayDrop(X, u, v, w && w.rung, w && w.woke) && (!near || Math.hypot(u - near.u, v - near.v) * W < d)) return { u, v }; } return null; };
      const idx = D.boardIdx(c, r), lv = D.levelAt(idx), by = D.PONDS.get(D.pkey(idx, lv)); out.worker = D.WK.list.length > 0 && JSON.stringify(by) === JSON.stringify(C.board(idx, lv));
      const L = [1, 2, 3, 4, 5].map(lv => C.board(700 + lv * 31, lv)); out.bells = L.map(X => X.bells.length); out.duck = L.map(X => X.duck ? 1 : 0); out.par = L.map(X => X.par);
      const step = g => D.stepGame(g, D.consts.DT / D.LV[g.lv - 1].speed * 1.0000001), game = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.pondNow(X); return g; };
      out.alone = 0; for (const X of L) for (let k = 0; k < 12; k++){ const w = D.pondNow(X), q = spot(X); D.throwIn(w, q.u, q.v); for (let i = 0; i < 180; i++) D.stepPond(w); out.alone += w.rung.size + (w.woke ? 1 : 0); }
      out.round = L.map(X => { const g = game(X); for (let s = 0, i = 0; s < 1500 && g.state === 'play'; s++){ while (i < X.sol.length && X.sol[i].s <= g.W.s) D.tapAt(g, X.sol[i].u, X.sol[i++].v); step(g); }
        const ok = g.state === 'done' && D.spent(g) === X.par && D.starsOf(D.spent(g), X.par) === 3 && JSON.stringify([...g.W.rung]) === JSON.stringify(X.rings.map(q => [q.b, q.s])); D.BEST.delete('test' + X.idx + '@' + X.lv); return ok; });
      let n = 0, hit = 0; for (let k = 0; k < 40; k++){ const B = C.build(40 + k * 7, 1 + k % 2, 0); if (!B) continue; const X = B.X, w = D.pondNow(X), q = spot(X); D.throwIn(w, q.u, q.v); let o = null;
        for (let i = 0; i < 70 && !o; i++){ D.stepPond(w); if (i % 6 === 5) for (const c of D.circlesOf(w)){ const b = X.bells[c.i], a = 6.283 * R(), u = b.u + c.r * Math.cos(a), v = b.v + c.r * Math.sin(a); if (C.mayDrop(X, u, v, w.rung)){ o = { u, v, i: c.i }; break; } } }
        if (!o) continue; n++; D.throwIn(w, o.u, o.v); for (let i = 0; i < 90; i++) D.stepPond(w); if (w.rung.has(o.i)) hit++; } out.dash = [hit, n];
      { const X = L[0], g = game(X), q = spot(X), a = [D.tapAt(g, q.u, q.v), D.tapAt(g, q.u, q.v), g.W.drops.length]; for (let i = 0; i < 40; i++) step(g); const s = g.W.drops.map(d => d.s); out.quick = [...a, g.W.drops.length, s[1] - s[0], Math.ceil(D.consts.GAP * D.LV[0].speed / D.consts.DT)];
        const b = X.bells[1], k = X.rocks[0], t = 0.7, rim = C.rimAt(X.shape, t) - 0.01, e = { u: 0.5 + rim * Math.cos(t), v: 0.5 + rim * Math.sin(t) }, h = game({ ...X, bells: [] , par: 1 }), f = D.fallsAt(h.W, e.u, e.v);
        out.no = [D.tapAt(g, b.u + 0.05, b.v), D.tapAt(g, k.u, k.v), D.tapAt(g, 0.01, 0.01), g.W.drops.length]; out.edge = f ? [C.mayDrop(X, e.u, e.v), +C.inside(X.shape, f.u, f.v).toFixed(3), Math.hypot(f.u - e.u, f.v - e.v) < 0.06] : null; }
      { const X = L[2], g = game(X); for (let k = 0; k < 60 && !g.W.woke; k++){ const q = spot(X, g.W, X.duck, 3.6); D.tapAt(g, q.u, q.v); for (let i = 0; i < 9; i++) step(g); } out.woken = [!!g.W.woke, D.spent(g) - g.W.drops.length]; D.BEST.delete(g.idx + '@' + g.lv); }
      // (a board no one plays is started and stepped in the boards' share of time, so it is asked for as the field asks, a millisecond between)
      { let w = null, most = 0; const rest = ms => { const t = performance.now(); while (performance.now() - t < ms); }; for (let i = 0; i < 900 && most < L[1].bells.length; i++){ w = D.idleOf(L[1], -5); if (w){ w.last = performance.now() / 1000 - 0.25; D.stepIdle(w); most = Math.max(most, w.rung.size); } rest(1); } out.idle = [most, L[1].bells.length]; D.IDLE.delete(-5); }
      return out; }, at);
    const spotOn = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), W = window.FIELD_WORLD, T = W.target, bW = W.boardW(); for (const [u, v] of [[0.5, 0.55], [0.45, 0.6], [0.6, 0.5], [0.5, 0.4], [0.4, 0.62], [0.65, 0.6]]){ if (!D.C.mayDrop(g.W.X, u, v) || !D.C.mayDrop(g.W.X, u + 0.02, v)) continue;
        const q = (u, v) => { const p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0.02, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }; return { u, v, a: q(u, v), b: q(u + 0.02, v) }; } return null; }, at);
    const drops = () => page.evaluate(([c, r]) => { const g = window.getFieldApp()._debug.gameAt(c, r); return { n: g.W.drops.length, last: g.W.drops[g.W.drops.length - 1] || null, wait: !!g.wait, full: document.body.classList.contains('focus') }; }, at);
    await page.mouse.click(...spotOn.a); await drawn(page, 1500); const one = await drops(); await page.mouse.dblclick(...spotOn.b); await drawn(page, 1500); const two = await drops(); await page.keyboard.press('Escape'); await drawn(page, 800);
    const real = one.n === 1 && Math.hypot(one.last.u - spotOn.u, one.last.v - spotOn.v) < 0.02 && two.n === 1 && !two.wait && two.full;
    const ok = p.worker && p.bells.join() === '3,4,4,5,5' && p.duck.join() === '0,0,1,1,1' && p.alone === 0 && p.round.every(Boolean) && p.dash[1] >= 25 && p.dash[0] >= 0.8 * p.dash[1] && p.quick[0] === 'drop' && p.quick[1] === 'wait' && p.quick[2] === 1 && p.quick[3] === 2 && p.quick[4] >= p.quick[5]
      && p.no.join() === 'no,no,no,2' && p.edge && p.edge[0] === false && p.edge[1] >= 0.045 && p.edge[2] && p.woken.join() === 'true,2' && p.idle[0] === p.idle[1] && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ p, spotOn, one, two })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} bell pond (${p.bells.join('/')} bells and par ${p.par.join('/')} by level, the worker's pond the page's own; one ring alone rang none in 60 throws; the steady rounds came out the same by the game's taps, for par; a pebble on a dash rang its bell ${p.dash.join(' of ')}; two quick taps fell ${p.quick[4]} steps apart; a real click dropped a pebble and a double click left none)`);
  }

  // RILL (Dec 25: "build Rill"): the hill a worker makes is the one the page makes, level by level; the water runs downhill all the way, fills a hollow level to its lip and leaves by the board's edge;
  // a spadeful moves earth and makes none; the steady player's spadefuls done through the game water every garden and no house, for the par and three stars; the dots show the way the water
  // then goes; a heap goes no farther than the spade reaches, and never on a garden, and no hole in a rock; a house flooded is one star and no best. Then with a real mouse: a quick drag's hole and heap
  // are where it began and ended, a drag from a garden digs nothing, and a double click opens the board full screen and leaves no mark. A board no one plays waters its gardens.
  {
    current = 'rill'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'rill'))); await drawn(page, 1500);
    const at = [2, 1]; await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at);
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C } = D, { N, NN } = C, out = {}; let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, any = () => C.spotAt(1 + Math.floor(R() * 14), 1 + Math.floor(R() * 14));   // (not at the rim, where a part of a heap would fall past the edge)
      const idx = D.boardIdx(c, r), lv = D.levelAt(idx), by = D.BOARDS.get(D.pkey(idx, lv)); out.worker = D.WK.list.length > 0 && JSON.stringify(by) === JSON.stringify(C.board(idx, lv));
      const L = [1, 2, 3, 4, 5].map(lv => C.board(700 + lv * 31, lv)); out.gardens = L.map(X => X.gardens.length); out.houses = L.map(X => X.houses.length); out.rocks = L.map(X => X.rocks.length); out.par = L.map(X => X.par); out.first = L.map(X => { const e = C.reach(C.ground(X.hill).r, C.nearOf(X)); return e.g + e.house; });
      // (each step lower than the one before, or over a pond's lip; a pond's cells under its water, the ground past the lip too)
      out.wrong = 0; out.ponds = 0; out.earth = 0; out.again = 0; for (let id = 0; id < 48; id++){ const G = C.ground(id); let h = G.h, was = G.r; for (let k = 0; k < 14; k++){ const a = any(), b = any(); if (!C.inCarry(a, b) ) continue; const g = C.move(h, { a, b }), t = C.touched(C.looksOf(was), a, b), r = C.route(g, G.start);
        let d = 0; for (let q = 0; q < NN; q++) d += g[q] - h[q]; if (Math.min(...g) > 0.0061) out.earth = Math.max(out.earth, Math.abs(d)); const part = t < 0 ? was : C.route(g, G.start, was, t); if (part.P.join() !== r.P.join() || part.ponds.length !== r.ponds.length) out.again++;
        for (let i = 1; i < r.P.length; i++){ const o = r.ponds.filter(p => p.at === i).pop(); if (!(g[r.P[i]] < (o ? o.level : g[r.P[i - 1]]))) out.wrong++; } for (const p of r.ponds){ out.ponds++; if (p.cells.some(q => g[q] > p.level) || !p.cells.includes(r.P[p.at - 1])) out.wrong++; }
        const e = r.P[r.P.length - 1], x = e % N, y = Math.floor(e / N), last = r.ponds[r.ponds.length - 1]; if (x && y && x < N - 1 && y < N - 1 && !(last && last.at === r.P.length)) out.wrong++; h = g; was = r; } }
      const game = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }; out.guess = 0;
      out.round = L.map(X => { const g = game(X); for (const m of X.sol){ const G = D.guessOf(g, m.a, m.b), way = G.R.r.P.join(); if (!D.spadeful(g, m.a, m.b) || g.W.run.r.P.join() !== way || (G.i1 > 1e8) !== (X.lv <= 2)) out.guess++; } const k = g.idx + '@' + g.lv, ok = g.state === 'done' && !g.W.flood && g.W.n === X.par && D.starsOf(g.W.n, X.par, g.W.flood) === 3 && D.BEST.get(k) === X.par; D.BEST.delete(k); return ok; });
      { const X = L[4], g = game(X), w = g.W, legal = []; for (let i = 0; i < 256; i++) for (let j = 0; j < 256; j++){ const a = C.spotAt(i % 16, i >> 4), b = C.spotAt(j % 16, j >> 4); if (C.legal(w.X, a, b)) legal.push({ a, b }); }
        const k = X.rocks[0], q = X.gardens[0], a = legal[Math.floor(legal.length / 2)].a, far = D.dropSpot(w, a, { u: a.u < 0.5 ? a.u + 0.45 : a.u - 0.45, v: a.v }); out.reach = [legal.every(m => C.dist(m.a, m.b) <= 0.2501), !!far && C.dist(a, far) > 0.1 && C.dist(a, far) <= 0.2501, D.dropSpot(w, a, a), C.free(w.X, k.u, k.v, true), C.free(w.X, q.u, q.v, false), D.digSpot(w, q)];
        const bad = legal.find(m => C.reach(C.route(C.move(w.h, m), w.G.start), w.M).house); D.spadeful(g, bad.a, bad.b); for (let i = 0; i < 400 && g.state === 'play'; i++){ let B = null; for (let z = 0; z < 60; z++){ const m = legal[Math.floor(R() * legal.length)], e = C.reach(C.route(C.move(g.W.h, m), w.G.start), w.M), n = C.bits(e.g & ~g.W.done); if (!B || n > B.n) B = { m, n }; } if (B.n) D.spadeful(g, B.m.a, B.m.b); }
        out.flood = [g.state, !!g.W.flood, D.starsOf(1, X.par, g.W.flood), D.BEST.has(g.idx + '@' + g.lv)]; }
      { const X = L[1]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } for (let i = 0; o && i < X.sol.length; i++){ o.go = performance.now() / 1000; D.stepIdle(o, o.go); } out.idle = o ? [o.w.n, C.bits(o.w.done), o.w.flood] : null; }
      return out; }, at);
    const pix = q => page.evaluate(([[c, r], q]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, r).W, W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - q.u) * bW, 0.02 + D.heightAt(w.h, q.u, q.v) * bW, T.boardZ + (0.5 - q.v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [at, q]);
    const now = () => page.evaluate(([c, r]) => { const g = window.getFieldApp()._debug.gameAt(c, r); return { n: g.W.n, from: g.from, spade: g.W.spade, full: document.body.classList.contains('focus') }; }, at), X = await page.evaluate(([c, r]) => { const X = window.getFieldApp()._debug.gameAt(c, r).W.X; return { m: X.sol[0], g: X.gardens[0] }; }, at);
    const mouse = await page.context().newCDPSession(page);   // (the mouse by its own events, each with its place: sent together through page.mouse, the button came up where it went down)
    /* (all at once, a flick: no frame between the last move and the letting go) */ const drag = async (a, b) => { const A = await pix(a), B = await pix(b); await page.mouse.move(...A); const ev = (type, x, y, buttons) => mouse.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }); await Promise.all([ev('mousePressed', ...A, 1), ev('mouseMoved', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 1), ev('mouseMoved', ...B, 1), ev('mouseReleased', ...B, 0)]); await drawn(page, 500); return now(); };
    const one = await drag(X.m.a, X.m.b), spot = await pix(X.m.b); await page.mouse.dblclick(...spot); await drawn(page, 1500); const two = await now(); await page.keyboard.press('Escape'); await drawn(page, 800);
    await page.evaluate(([c, r]) => window.__settle(c, r), at); const none = await drag(X.g, { u: X.g.u, v: X.g.v - 0.12 });   // (last, for it may move the view, and a double click then first puts the board back)
    const real = none.n === 1 && one.n === 1 && JSON.stringify(one.spade) === JSON.stringify(X.m) && two.n === 1 && !two.from && two.full;
    const ok = p.worker && p.gardens.join() === '2,3,3,4,4' && p.houses.join() === '0,1,1,1,2' && p.rocks[0] + p.rocks[1] === 0 && p.rocks[4] > 0 && p.first.every(x => x === 0) && p.wrong === 0 && p.ponds > 100 && p.earth < 0.002 && p.again === 0 && p.round.every(Boolean) && p.guess === 0
      && JSON.stringify(p.reach) === '[true,true,null,false,false,null]' && JSON.stringify(p.flood) === '["done",true,1,false]' && p.idle && p.idle[1] === 3 && p.idle[2] === 0 && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ p, X, none, one, two })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Rill (par ${p.par.join('/')} by level, the worker's hill the page's own; the water ran downhill and filled ${p.ponds} hollows level to the lip; the steady rounds watered every garden by the game's spadefuls, for par, the dots as the water then went; a flooded house one star and no best; a quick drag dug where it began and heaped where it ended, none from a garden, and a double click left no mark)`);
  }

  // BURNING GLASS (Dec 25: "Build Burning glass"): the board a worker makes is the one the page makes, level by level; every ray leaves the mirror as it is drawn by the law of reflection, and the light laid on the floor is the
  // light counted; the par's handles, turned through the game, light every candle and melt no ice for three stars, and no one handle or pair does it with fewer; all burning with the ice melting is not won. Then with a real mouse:
  // a quick drag turns the handle it began on by the notches it went, a drag from a candle turns none; in the full page a handle goes its whole way back with the button let go past the board's edge, and the next drag is its own;
  // a finished board double-clicked, which opens it full page, is still finished. A board no one plays lights its candles.
  {
    current = 'burningglass'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'burningglass'))); await drawn(page, 1500);
    const at = [2, 1], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C } = D, { Q } = C, out = {}; let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx);
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv));
      const L = [1, 2, 3, 4, 5].map(lv => C.board(700 + lv * 31, lv)), all = X => [...X.candles, ...X.ice]; out.kinds = L.map(X => [X.k, X.candles.length, X.ice.length, X.walls.length].join('')).join(); out.par = L.map(X => X.par);
      // (the mirror's slope taken from the curve that is drawn, not from the core's own)
      out.law = 0; for (let n = 0; n < 40; n++){ const a = Array.from({ length: 5 + n % 3 }, () => Math.round((R() * 2 - 1) * Q)), g = C.rig(a.length); for (let i = 0; i < g.L.length; i += 7){ const o = C.ray(g.L[i], a, [0, 0, 0, 0]), e = 1e-5, s = (D.mirrorAt(a, o[0] + e) - D.mirrorAt(a, o[0] - e)) / (2 * e), t = Math.atan(s), into = Math.atan2(o[1] - C.LAMP, o[0] - 0.5), from = Math.atan2(o[3], o[2]); out.law = Math.max(out.law, Math.abs(Math.sin(from - (2 * t - into))), Math.abs(o[1] - D.mirrorAt(a, o[0]))); } } out.law = +out.law.toFixed(5);
      // (the painted light across a candle's row, within its round, against the count; and the whole of the lamp's across a row the light has not left)
      const S = D.slotNew('test', 'f'), row = (v, a, b) => { let s = 0; for (let x = Math.max(0, Math.round(a * S.n)); x < Math.min(S.n, Math.round(b * S.n)); x++) s += S.sum[Math.floor((1 - v) * S.n) * S.n + x]; return s / S.n / (C.X1 - C.X0); }; out.paint = 0;
      D.paintLight(S, [0, 0, 0, 0, 0, 0], []); out.whole = +row(0.6, 0, 1).toFixed(2); for (const X of L){ D.paintLight(S, X.sol, X.walls); const f = C.light(X.k, X.sol, X.candles, X.walls); X.candles.forEach((q, i) => { out.paint = Math.max(out.paint, Math.abs(row(q.v, q.u - q.r, q.u + q.r) - f[i])); }); } out.paint = +out.paint.toFixed(3);
      const game = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }, turn = (g, a) => a.forEach((m, k) => D.setHandle(g, k, m));
      out.round = L.map(X => { const g = game(X), dark = !D.letGo(g); turn(g, X.sol); const won = D.letGo(g), k = g.idx + '@' + g.lv, n = D.bentOf(g.W), ok = dark && won && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.BEST.get(k) === n; D.BEST.delete(k); return ok; });
      out.fewer = 0; for (const X of L){ const T = all(X), a = new Array(X.k).fill(0), nc = X.candles.length; for (let i = 0; i < X.k; i++) for (let j = i; j < X.k; j++) for (let m = -Q; m <= Q; m++) for (let n = i === j ? m : -Q; n <= (i === j ? m : Q); n++){ if (X.par < 3 && i !== j) continue; a[i] = m; a[j] = n; if (C.won(C.light(X.k, a, T, X.walls), nc, X.need)) out.fewer++; a[i] = a[j] = 0; } }
      // (the answer to the same board without its ice: its light falls on the ice, which was put there for that)
      out.ice = []; for (let i = 0; i < 12 && out.ice.length < 3; i++){ const X = C.board(900 + i, 3), Y = { ...X, ice: [] }, h = C.hand(Y, C.tables(X.k, X.candles, X.walls), 0, R); if (h.n > 9) continue; const g = game(X); turn(g, h.a); if (g.W.hot) out.ice.push(g.W.lit === 7 && !D.letGo(g) && g.state === 'play'); }
      { const X = L[1]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } let most = 0, flat = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (D.wonBy(o.w)) most++; if (!D.bentOf(o.w)) flat++; } out.idle = o ? [most > 20, flat > 5] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const A = window.getFieldApp(), g = A._debug.gameAt(c, r); return { a: g.W.a, state: g.state, held: !!A._debug.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return { sol: X.sol, pull: D.consts.PULL, knob: X.sol.map((_, k) => [D.handleU(X, k), D.slideV(X, k, 0)]), candle: [X.candles[0].u, 1 - X.candles[0].v] }; }, at), ks = X.sol.map((m, k) => k).filter(k => X.sol[k]);
    const pix = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v]);
    const mouse = await page.context().newCDPSession(page), drag = async (A, B) => { await page.mouse.move(...A); const ev = (type, x, y, buttons) => mouse.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }); await Promise.all([ev('mousePressed', ...A, 1), ev('mouseMoved', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 1), ev('mouseMoved', ...B, 1), ev('mouseReleased', ...B, 0)]); await drawn(page, 400); return state(); };   // (all at once, a flick, each event with its place: as Rill's)
    const to = async (k, m) => { const [u, v] = X.knob[k]; return drag(await pix(u, v), await pix(u, v - m * X.pull)); };
    const one = await to(ks[0], 5); await page.evaluate(() => window.getFieldApp().onReset(2, 1)); await drawn(page, 300);
    await page.mouse.dblclick(...await pix(0.5, 0.6)); await drawn(page, 2000); const [u, v] = X.knob[ks[0]], P = await pix(u, v), low = await page.evaluate(([x]) => { const y = innerHeight - 2, e = document.elementFromPoint(x, y); return { y, on: e && e.id }; }, P);
    const back = await drag(P, [P[0], low.y]), next = await to(ks[1], 3); await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([[c, r], sol]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r); sol.forEach((m, k) => D.setHandle(g, k, m)); D.letGo(g); }, [at, X.sol]); await drawn(page, 1500);
    await page.mouse.dblclick(...await pix(0.5, 0.6)); await drawn(page, 800); const done = await state(); await page.keyboard.press('Escape'); await drawn(page, 800);
    await fly(); await page.evaluate(() => window.getFieldApp().onReset(2, 1)); await drawn(page, 300); const none = await drag(await pix(...X.candle), await pix(X.candle[0], X.candle[1] + 0.1));   // (last, for it may move the view)
    const only = (s, want) => s.a.every((m, k) => m === (want[k] || 0)), real = only(one, { [ks[0]]: 5 }) && low.on === 'focusCover' && only(back, { [ks[0]]: -8 }) && !back.held && back.full && only(next, { [ks[0]]: -8, [ks[1]]: 3 }) && done.state === 'done' && done.a.join() === X.sol.join() && done.full && only(none, {}) && !none.held;
    const ok = p.worker && p.kinds === '5200,6300,6310,7411,7421' && p.law < 0.001 && p.whole > 0.97 && p.whole < 1.03 && p.paint < 0.06 && p.round.every(Boolean) && p.fewer === 0 && p.ice.length === 3 && p.ice.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ p, X, one, low, back, next, done, none })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Burning glass (par ${p.par.join('/')} by level, the worker's board the page's own; every ray by the law of reflection, the light painted the light counted; the answers turned by the game light every candle for par, none with fewer, and not with the ice melting; a quick drag turned its own handle and no other, full page and let go past the edge too; a finished board double-clicked stayed finished)`);
  }
  // RUBBER BAND (Dec 25: "Build Rubber band"): the board a worker makes is the one the page makes, level by level; the par against a count of every ring written another way (what is inside by its corners' angles, crossings by
  // where the lines meet): none with fewer pegs does it, one with the par's does; a band let go of catches on the pegs in its way, and on no other; whatever is done to it, it never crosses itself, is on no peg twice and passes
  // through none; under the band is not inside; the answer put on by the game's own moves is three stars; a board no one plays comes to its answer; with more large boards in view than large pictures none is bare. Then with a real mouse:
  // the band pulled to the answer, stretch by stretch, by quick drags; taken off a peg and brought back to it, nothing; let go in the open, nothing; a drag from the bare earth, nothing; a finished board double-clicked still finished.
  {
    current = 'rubberband'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'rubberband'))); await drawn(page, 1500);
    const at = [4, 1], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C } = D, out = {}; let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx);
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv));
      const L = [1, 2, 3, 4, 5].map(lv => C.board(700 + lv * 31, lv)); out.kinds = L.map(X => [X.pegs.length, X.flowers.length, X.thistles.length].join('')).join(); out.par = L.map(X => X.par);
      // (another way of saying what the core says: the angle a ring turns through as seen from a place, how far a place is from a stretch, and where two stretches meet)
      const round = (P, q) => { let t = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; let d = Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.atan2(a[1] - q[1], a[0] - q[0]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; t += d; }); return Math.abs(t) > 3; };
      const off = (a, b, q) => { const k = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return Math.hypot(a[0] + k * (b[0] - a[0]) - q[0], a[1] + k * (b[1] - a[1]) - q[1]); };
      const meet = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], z = d[0] - c[0], w = d[1] - c[1], m = x * w - y * z; if (!m) return false; const s = ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / m, t = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / m; return s > 1e-9 && s < 1 - 1e-9 && t > 1e-9 && t < 1 - 1e-9; };
      const good = (X, ring) => { const P = ring.map(i => X.pegs[i]), n = P.length; if (new Set(ring).size !== n || n < 3) return 'pegs'; for (let i = 0; i < n; i++){ const a = P[i], b = P[(i + 1) % n]; for (let j = i + 2; j < n; j++) if ((j + 1) % n !== i && meet(a, b, P[j], P[(j + 1) % n])) return 'crosses'; if (X.pegs.some((q, k) => k !== ring[i] && k !== ring[(i + 1) % n] && off(a, b, q) < C.PEG - 1e-9)) return 'through a peg'; } return ''; };
      const does = (X, ring) => { const P = ring.map(i => X.pegs[i]), clear = q => P.every((a, i) => off(a, P[(i + 1) % P.length], q) >= C.CLEAR); return X.flowers.every(q => clear(q) && round(P, q)) && X.thistles.every(q => clear(q) && !round(P, q)); };
      out.fewer = 0; out.same = 0; out.rings = 0; const few = [1, 2, 3].flatMap(lv => [0, 1, 2, 3].map(i => C.board(800 + i * 17 + lv, lv))).filter(X => X.par < 6); out.counted = few.length;
      for (const X of few){ const N = X.pegs.length, ok = Array.from({ length: N }, (_, a) => X.pegs.map((_, b) => a !== b && !X.pegs.some((q, k) => k !== a && k !== b && off(X.pegs[a], X.pegs[b], q) < C.PEG - 1e-9))); let same = 0; const go = ring => { const v = ring[ring.length - 1]; if (ring.length > 2 && ring[1] < v && ok[v][ring[0]]){ out.rings++; if (does(X, ring) && !good(X, ring)){ if (ring.length < X.par) out.fewer++; else same++; } } if (ring.length < X.par) for (let w = ring[0] + 1; w < N; w++) if (ok[v][w] && !ring.includes(w)) go([...ring, w]); }; for (let s = 0; s < N; s++) go([s]); if (same === X.ways) out.same++; }
      // (whatever is done, over and over: the ring it makes, and what the game says is inside and under it; and a band let go, whether it goes the shortest way round the pegs in the corner it left)
      out.bad = []; out.done = 0; out.snaps = 0; out.caught = 0; const side = (a, b, q) => Math.sign((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]));
      for (const X of L){ const B = C.ready(X); let ring = C.outer(B); for (let k = 0; k < 160; k++){
        const i = Math.floor(R() * ring.length), n = ring.length, prev = ring[(i + n - 1) % n], next = ring[(i + 1) % n], M = C.lift(B, ring, i); if (M){ out.snaps++; const a = X.pegs[prev], v = X.pegs[ring[i]], b = X.pegs[next], s = side(a, b, v), j = M.indexOf(prev), turned = [...M.slice(j), ...M.slice(0, j)], way = turned.slice(0, turned.indexOf(next) + 1).map(q => X.pegs[q]); if (way.length > 2) out.caught++;
          X.pegs.forEach((q, c) => { if (c !== ring[i] && c !== prev && c !== next && side(a, b, q) === s && side(b, v, q) === s && side(v, a, q) === s && way.some((w, m) => m && side(way[m - 1], w, q) === s && off(way[m - 1], w, q) > 0.033)) out.bad.push('slipped past'); }); if (way.some((w, m) => m > 1 && side(way[m - 2], way[m - 1], w) === s && off(way[m - 2], w, way[m - 1]) > 0.033)) out.bad.push('slack'); }
        const all = C.moves(B, ring); ring = all[Math.floor(R() * all.length)].R; out.done++; const e = good(X, ring); if (e) out.bad.push(e); const P = ring.map(i => X.pegs[i]), c = C.count(B, ring); [...X.flowers, ...X.thistles].forEach((q, m) => { const near = Math.min(...P.map((a, i) => off(a, P[(i + 1) % P.length], q))) < C.CLEAR; if (!!(c.under >> m & 1) !== near || !!(c.inside >> m & 1) !== (!near && round(P, q))) out.bad.push('count'); }); } } out.bad = [...new Set(out.bad)];
      out.play = L.map(X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); let early = false; X.steps.slice(1).forEach(({ by: [kind, i, p] }, k) => { early = early || g.state === 'done' && g.W.R.length <= X.par; D.put(g, kind === 'hook' ? 'edge' : 'peg', i, p == null ? -1 : p, [0.5, 0.5]); }); const k = g.idx + '@' + g.lv, n = g.W.R.length, ok = !early && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); return ok; });
      { const X = L[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } let first = 0, won = 0, pulled = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.grip) pulled++; else if (o.w.R.join() === X.steps[0].R.join()) first++; else if (D.wonBy(o.w) && o.w.R.length === X.par) won++; } out.idle = o ? [first > 5, won > 20, pulled > 7 * (X.steps.length - 1)] : null; }
      { const k = Array.from({ length: 34 }, (_, i) => D.slotFor('test' + i, 300, false)), mine = D.slotFor('testmine', 300, true); out.slots = k.every(Boolean) && k.some(S => S.t === 'c') && new Set(k.map(S => S.kind)).size === 34 && !!mine && mine.t === 'f'; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const A = window.getFieldApp(), g = A._debug.gameAt(c, r); return { R: g.W.R.join(), n: g.n, state: g.state, held: !!A._debug.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return { pegs: X.pegs, par: X.par, steps: X.steps }; }, at), P = X.pegs;
    // (where to take hold for a move, and where to bring it: a stretch by the place on it farthest from any peg; a peg let go of in the open, where no peg would take it)
    const far = q => Math.min(...P.map(a => Math.hypot(a[0] - q[0], a[1] - q[1]))), hold = (R, [kind, i, p]) => { const a = P[R[i]], b = P[R[(i + 1) % R.length]]; let from = a, to = p == null ? null : P[p]; if (kind === 'hook') from = [0.3, 0.4, 0.5, 0.6, 0.7].map(f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]).sort((x, y) => far(y) - far(x))[0]; for (let d = 0.09; !to && d < 0.5; d += 0.02) for (let t = 0; t < 6.28 && !to; t += 0.3){ const q = [a[0] + d * Math.cos(t), a[1] + d * Math.sin(t)]; if (q[0] > 0.03 && q[0] < 0.97 && q[1] > 0.03 && q[1] < 0.97 && far(q) > 0.08) to = q; } return [from, to]; };
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const mouse = await page.context().newCDPSession(page), drag = async (...at) => { const L = []; for (const q of at) L.push(await pix(q)); await page.mouse.move(...L[0]); const ev = (type, [x, y], buttons) => mouse.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 }), all = [ev('mousePressed', L[0], 1)]; for (let k = 1; k < L.length; k++) all.push(ev('mouseMoved', [(L[k - 1][0] + L[k][0]) / 2, (L[k - 1][1] + L[k][1]) / 2], 1), ev('mouseMoved', L[k], 1)); all.push(ev('mouseReleased', L[L.length - 1], 0)); await Promise.all(all); await drawn(page, 300); return state(); };   // (all at once, a flick, each event with its place: as Rill's)
    const first = X.steps[0].R, open = (() => { let b = null; for (let u = 0.1; u < 0.9; u += 0.02) for (let v = 0.12; v < 0.88; v += 0.02) if (!b || far([u, v]) > far(b)) b = [u, v]; return b; })(), home = await state(), back = await drag(P[first[1]], open, [P[first[1]][0] + 0.012, P[first[1]][1] - 0.012]), loose = await drag(hold(first, ['hook', 0, 0])[0], open);
    await page.mouse.dblclick(...await pix([0.5, 0.035])); await drawn(page, 2000); const by = []; for (let k = 1; k < X.steps.length; k++){ const s = await drag(...hold(X.steps[k - 1].R, X.steps[k].by)); by.push(s.R === X.steps[k].R.join() && s.n === k && s.full && !s.held && (s.state === 'done' || k < X.steps.length - 1)); }
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await drawn(page, 900); await page.mouse.dblclick(...await pix(open)); await drawn(page, 800); const done = await state(); await page.keyboard.press('Escape'); await drawn(page, 800);
    await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300); const none = await drag([0.03, 0.96], [0.12, 0.9]), start = first.join();   // (last, for it may move the view)
    const real = home.R === start && back.R === start && !back.n && !back.held && loose.R === start && !loose.n && by.length > 1 && by.every(Boolean) && done.state === 'done' && done.R === X.steps[X.steps.length - 1].R.join() && done.full && none.R === start && !none.n && !none.held;
    const ok = p.worker && p.kinds === '931,1032,1343,1544,1755' && p.counted > 5 && p.fewer === 0 && p.same === p.counted && !p.bad.length && p.caught > 20 && p.play.every(Boolean) && p.idle && p.idle.every(Boolean) && p.slots && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ p, by, home, back, loose, done, none, steps: X.steps.map(s => s.by) })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Rubber band (par ${p.par.join('/')} by level, the worker's board the page's own; ${p.rings} rings on ${p.counted} boards counted another way, none better than par; ${p.done} moves, never crossed, never twice on a peg; ${p.caught} of ${p.snaps} let go caught on a peg in the way; the answer pulled on by quick drags, full page; brought back to its peg, let go in the open or missed, nothing; more boards than pictures, none bare)`);
  }
  // SUDS (Dec 25: "Build Suds"): the board a worker makes is the one the page makes; the foam a real one, measured on the lines it is drawn with: three walls to a corner at even angles, each square to the rim, every bubble with its own air inside, the
  // dish full; whatever is popped, the map holds, no gold, soot or air is lost, the new bubble is as big as the larger was; the preview is what comes, however the frames fall; the answer is three stars at par, and on level 1 no two pops of any walls
  // do for a par of three; gold with soot is spoilt, and an undo gives it all back; a board no one plays comes to its answer. Then with a real mouse: a wall held shows what would come and pops nothing till it is let go, nor if the hand slides off;
  // the answer clicked in full page; ↶; a drag from the middle of a bubble; a double click on a wall, and on a finished board, no move.
  {
    current = 'suds'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'suds'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [2, 1], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = {}; let sd = 9; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx), sum = L => L.reduce((a, b) => a + b, 0);
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv));
      const L = [1, 2, 3, 4, 5].map(lv => C.board(700 + lv * 31, lv)); out.kinds = L.map(X => [C.golds(X.S).length + X.S.area.filter((a, c) => a > 0 && !X.S.gold[c]).length, sum(X.S.gold), sum(X.S.soot)].join('')).join(); out.par = L.map(X => X.par);
      // (the foam kept with a board as its answer leaves it is the one that playing the answer comes to)
      { const at = w => JSON.stringify([w.S.x, w.S.y, w.S.gold, w.S.soot, w.specks.map(s => s.c), w.made]); out.last = L.every(X => { const w = D.worldOf(X), e = D.ended(X); for (const m of X.way){ D.rest(w); D.make(w, m, -9); } D.rest(w); return at(w) === at(e) && D.over(e) === 'done'; }); }
      // (the foam's own lines: which way each leaves a corner, and what they shut in)
      const line = (S, h) => { const m = 40, L = []; if (S.cell[h] && S.cell[h ^ 1]) return D.arcOf(S, S.x, S.y, h & ~1, m); const f = S.cell[h] ? h : h ^ 1, s = S.on[S.org[f]], d = (((S.on[S.org[f ^ 1]] - s) % C.RIM) + C.RIM) % C.RIM, o = []; for (let i = 0; i <= m; i++){ C.rimAt(s + d * i / m, o); L.push(o[0], o[1]); } return f & 1 ? L.map((_, i) => L[i % 2 ? L.length - i : L.length - 2 - i]) : L; };
      const inside = (S, c) => { const h0 = S.cell.indexOf(c), P = []; let h = h0; do { const l = line(S, h); for (let i = 0; i + 3 < l.length; i += 2){ const k = h & 1 ? l.length - 2 - i : i; P.push([l[k], l[k + 1]]); } h = S.nxt[h]; } while (h !== h0 && P.length < 9e3); let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };
      const holds = S => { const deg = {}; for (let h = 0; h < S.org.length; h++) if (S.org[h] >= 0){ if (S.org[S.nxt[h]] !== S.org[h ^ 1] || S.cell[S.nxt[h]] !== S.cell[h]) return 'loop'; deg[S.org[h]] = (deg[S.org[h]] || 0) + 1; } if (Object.values(deg).some(n => n !== 3)) return 'corner'; for (let c = 1; c < S.area.length; c++) if (S.area[c] > 0){ const n = S.cell.filter(x => x === c).length, h0 = S.cell.indexOf(c); let h = h0, m = 0; do { h = S.nxt[h]; m++; } while (h !== h0 && m < 999); if (!n || n !== m) return 'parted'; } return S.x.some((x, v) => S.on[v] !== -2 && (Math.abs(x) > C.HALF + 1e-6 || Math.abs(S.y[v]) > C.HALF + 1e-6)) ? 'out' : ''; };
      out.turn = 0; out.square = 0; out.air = 0; out.full = 0; out.corners = 0; out.bad = []; out.pops = 0; out.met = 0;
      for (const X of L){ const gold = sum(X.S.gold), soot = sum(X.S.soot); let S = X.S; for (let k = 0; k < 8; k++){ const W = []; for (let h = 0; h < S.org.length; h += 2) if (C.canPop(S, h)) W.push(h); const h = W[Math.floor(R() * W.length)], a = S.cell[h], b = S.cell[h ^ 1], was = C.touching(S), q = C.popped(S, h); if (!q){ out.bad.push('refused'); break; } out.pops++; const e = holds(q); if (e) out.bad.push(e); if (sum(q.gold) !== gold || sum(q.soot) !== soot || Math.abs(sum(q.area) - sum(S.area)) > 1e-9) out.bad.push('lost');
          const swell = sum(S.area) / (sum(S.area) - Math.min(S.area[a], S.area[b])); if (Math.abs(q.area[a] - Math.max(S.area[a], S.area[b]) * swell) > 1e-9) out.bad.push('size'); C.touching(q).forEach((T, c) => { if (c !== a) for (const d of T) if (d > c && d !== a && !was[c].includes(d) && !(c === b || d === b)) out.met++; });
          if (k % 4 === 3){ const Z = C.copy(q); for (let i = 0; i < 4000; i++) C.step(Z); const at = {}; let all = 0; for (let h = 0; h < Z.org.length; h++) if (Z.org[h] >= 0){ const l = line(Z, h), n = l.length, d = h & 1 ? [l[n - 4] - l[n - 2], l[n - 3] - l[n - 1]] : [l[2] - l[0], l[3] - l[1]]; (at[Z.org[h]] ||= []).push({ a: Math.atan2(d[1], d[0]), rim: !Z.cell[h] || !Z.cell[h ^ 1] }); }
            const gap = (x, y) => { const d = Math.abs(x - y) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d) * 180 / Math.PI; }; for (const v in at){ const w = at[v], rim = w.filter(x => x.rim); out.corners++; if (rim.length){ const f = w.find(x => !x.rim); for (const x of rim) out.square = Math.max(out.square, Math.abs(gap(x.a, f.a) - 90)); } else for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) out.turn = Math.max(out.turn, Math.abs(gap(w[i].a, w[j].a) - 120)); }
            for (let c = 1; c < Z.area.length; c++) if (Z.area[c] > 0){ const m = inside(Z, c); all += m; out.air = Math.max(out.air, Math.abs(m / Z.area[c] - 1)); } out.full = Math.max(out.full, Math.abs(all / C.DISH - 1)); } S = q; } }
      out.bad = [...new Set(out.bad)]; for (const k of ['turn', 'square', 'air', 'full']) out[k] = +out[k].toFixed(3);
      // (four foams popped down that once came apart: a wall turning about at the place the rim is measured from left its corner off the rim, once in some twenty thousand pops)
      out.seam = [11000105, 21000472, 11000703, 11001033].map(sd => { let a = sd >>> 0; const G = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, n = 15 + Math.floor(G() * 14); let S = C.grow(G, n, 0.35), k = 0; for (;; k++){ const W = []; for (let h = 0; h < S.org.length; h += 2) if (C.canPop(S, h)) W.push(h); const q = W.length > 1 && C.popped(S, W[Math.floor(G() * W.length)]); if (!q) return k; S = q; const e = holds(S); if (e) return e + ' after ' + (k + 1); } });
      // (the preview against the pop played out in frames of any length)
      out.same = L.map(X => { const w = D.worldOf(X), h = X.way[0]; D.onto(w, h); const want = JSON.stringify(w.next); D.burstWall(w, h, 5); for (let t = 5; w.t0 != null && t < 30; t += 0.004 + 0.2 * R()) D.run(w, t); const S = w.S; return JSON.stringify(S) === want; });
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = L.map(X => { const g = test(X); let early = false; X.way.forEach(h => { early = early || g.state !== 'play'; D.play(g, h); }); D.rest(g.W); const k = g.idx + '@' + g.lv, n = g.W.made, ok = !early && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); return ok; });
      { const X = Array.from({ length: 30 }, (_, i) => C.board(900 + i, 1)).filter(X => X.par === 3).slice(0, 2); out.fewer = 0; out.firsts = 0; for (const { S } of X) for (let h = 0; h < S.org.length; h += 2){ const q = C.popped(S, h); if (!q) continue; out.firsts++; for (let k = 0; k < q.org.length; k += 2){ if (!C.canPop(q, k)) continue; const a = q.cell[k], b = q.cell[k ^ 1]; if (!q.gold[a] || !q.gold[b]) continue; const z = C.pop(q, k); if (z && C.joined(z) && !z.soot[a]) out.fewer++; } } out.threes = X.length; }
      { let ok = 0, n = 0; for (const X of L){ const S = X.S, h = S.org.findIndex((o, h) => o >= 0 && C.canPop(S, h) && S.gold[S.cell[h]] && S.soot[S.cell[h ^ 1]]); if (h < 0) continue; n++; const g = test(X), was = JSON.stringify(g.W.S), had = g.W.specks.map(s => s.c).join(); D.play(g, h); const spoilt = g.state === 'spoilt' && !D.BEST.has(g.idx + '@' + g.lv); D.undo(g); if (spoilt && g.state === 'play' && !g.W.made && !g.hist.length && JSON.stringify(g.W.S) === was && g.W.specks.map(s => s.c).join() === had) ok++; } out.spoilt = n > 1 && ok === n; }
      { const X = L[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held != null && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.wonBy(o.w) && o.w.made === X.par) won++; } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r); return { pops: g.W.made, hist: g.hist.length, state: g.state, wall: g.W.held, next: !!g.W.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    // (each wall of the answer with where its middle is when its turn comes, and the middle of the bubble farthest from any wall)
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, { C } = D, X = D.gameAt(c, r).W.X; let S = X.S; const way = X.way.map(h => { const l = D.arcOf(S, S.x, S.y, h, 2), q = l.length === 4 ? [(l[0] + l[2]) / 2, (l[1] + l[3]) / 2] : [l[2], l[3]]; S = C.popped(S, h); return { h, q: [q[0] + 0.5, q[1] + 0.5] }; }); let b = null, m = 0; for (let c = 1; c < X.S.area.length; c++){ const q = D.midOf(X.S, c).map(x => x + 0.5); if (X.S.area[c] > m && D.wallAt(X.S, q, D.HANG) < 0){ m = X.S.area[c]; b = q; } } return { way, par: X.par, open: b }; }, at);
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q), M = page.mouse, wall = X.way[0];
    await M.move(...await pix(wall.q)); await M.down(); await drawn(page, 1200); const held = await state(); await M.move(...await pix(X.open), { steps: 4 }); await drawn(page, 200); const off = await state(); await M.up(); await drawn(page, 200); const away = await state();
    await page.mouse.dblclick(...await pix(wall.q)); await drawn(page, 2000); const twice = await state();
    await barUp(page); await M.click(...await pix(wall.q)); await drawn(page, 200); const one = await state(), chip = await page.evaluate(() => { const e = [...document.querySelectorAll('#gameBar *')].find(e => e.textContent.trim() === '↶' && !e.children.length), b = e && (e.closest('button') || e).getBoundingClientRect(); return b && [b.x + b.width / 2, b.y + b.height / 2]; }); if (chip) await M.click(...chip); await drawn(page, 500); const undone = await state();
    const by = []; for (const s of X.way){ await M.click(...await pix(s.q)); await drawn(page, 200); by.push(await state()); }
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await drawn(page, 900); await page.mouse.dblclick(...await pix(X.open)); await drawn(page, 800); const done = await state(); await page.keyboard.press('Escape'); await drawn(page, 800);
    await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300); const o = await pix(X.open), cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX); const x0 = await cam(); await M.move(...o); await M.down(); await M.move(o[0] + 120, o[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = held.wall === wall.h && held.next && held.held && !held.pops && off.wall === null && !off.next && !away.pops && !away.held && twice.full && !twice.pops && !twice.hist && one.pops === 1 && !undone.pops && by.every((s, k) => s.pops === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && done.state === 'done' && done.pops === X.par && done.full && !none.pops && !none.held && slid;
    const ok = !far && p.worker && p.last && p.kinds === '1522,1833,2135,2546,2848' && !p.bad.length && p.pops === 40 && p.met > 10 && p.corners > 200 && p.turn < 4 && p.square < 4 && p.air < 0.1 && p.full < 0.004 && p.seam.every(k => k > 15) && p.same.every(Boolean) && p.play.every(Boolean) && p.threes === 2 && p.firsts > 50 && p.fewer === 0 && p.spoilt && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, held, off, away, twice, one, chip, undone, by, done, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Suds (par ${p.par.join('/')} by level, the worker's board the page's own; ${p.corners} corners within ${p.turn}° of even and ${p.square}° of square, the air within ${Math.round(p.air * 100)}%; ${p.pops} pops and four foams popped to nothing, none come apart, nothing lost, ${p.met} pairs newly met; the preview what came, in frames of any length; ${p.firsts} first pops of any wall, none leaves a par of three one pop from home; soot spoils, ↶ gives it back; held, slid off, clicked to the answer in full page, double-clicked)`);
  }
  // CRACKLE (Dec 25: "Build Crackle"): the board a worker makes is the one the page makes; whatever cracks are made, the pieces' areas add up to the plate, every spot is in one piece, no piece is tangled, no crack touches a spot or turns sharper than
  // its circle, and it leaves its edge square and mostly meets the next one so; the par the fewest there is, by a plain search breadth first; a press on any side of a piece means the crack that parts the spots as one from there would, and every
  // crack of an answer has a finger's breadth of edge; the preview is what comes; the answer is three stars at par, one more is two; ↶ gives the plate back; a board no one plays comes to its answer. Then with a real mouse: a crack held shows what
  // would come and nothing cracks till it is let go, nor if the hand slides to the middle; along the edge another is taken; the answer clicked in full page; ↶; a drag from the middle of a piece; a double click by the edge, no crack.
  {
    current = 'crackle'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'crackle'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [3, 2], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = {}; let sd = 9; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx);
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv));
      const B = [1, 2, 3, 4, 5].map(lv => C.board(800 + lv * 37, lv)); out.kinds = B.map(X => X.spots.length + ':' + X.spots.filter(s => s.k).length).join(); out.par = B.map(X => X.par);
      // (its own measures, none of the game's: a line's area, whether a point is in it, whether it crosses itself)
      const area = P => { let a = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; a += P[i] * P[j + 1] - P[j] * P[i + 1]; } return a / 2; }, within = (P, x, y) => { let w = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; w += Math.atan2((P[i] - x) * (P[j + 1] - y) - (P[j] - x) * (P[i + 1] - y), (P[i] - x) * (P[j] - x) + (P[i + 1] - y) * (P[j + 1] - y)); } return Math.abs(w) > 3; };
      const tangled = P => { const n = P.length; for (let i = 0; i < n; i += 2) for (let j = i + 4; j < n; j += 2){ if (!i && j === n - 2) continue; const c = P[i + 2] - P[i], d = P[i + 3] - P[i + 1], g = P[(j + 2) % n] - P[j], h = P[(j + 3) % n] - P[j + 1], D = c * h - d * g; if (Math.abs(D) < 1e-14) continue; const x = P[j] - P[i], y = P[j + 1] - P[i + 1], t = (x * h - y * g) / D, s = (x * d - y * c) / D; if (t > 1e-6 && t < 1 - 1e-6 && s > 1e-6 && s < 1 - 1e-6) return true; } return false; };
      const turnOf = (a, b) => { const d = Math.abs(a - b) % Math.PI; return Math.min(d, Math.PI - d) * 180 / Math.PI; }, way = (P, i) => Math.atan2(P[(2 * i + 3) % P.length] - P[2 * i + 1], P[(2 * i + 2) % P.length] - P[2 * i]);
      out.bad = []; out.cracks = 0; out.sharp = 0; out.near = 9; const ends = [], starts = [];
      for (const X of B) for (let z = 0; z < 24; z++){ let L = C.start(X); const all = area(X.P); for (let k = 0; k < 7; k++){ const j = Math.floor(R() * L.length), q = L[j], i = Math.floor(R() * q.P.length / 2), N = C.crack(L, X.spots, { k: j, i }); if (!N) continue; out.cracks++; const l = N.line, m = l.length;
          if (Math.abs(N.L.reduce((a, q) => a + area(q.P), 0) - all) > 1e-8) out.bad.push('area'); if (N.L.some(q => area(q.P) <= 0) || [N.L[j], N.L[N.L.length - 1]].some(q => tangled(q.P))) out.bad.push('tangled'); X.spots.forEach((s, b) => { const T = N.L.filter(q => within(q.P, s.x, s.y)); if (T.length !== 1 || !T[0].B.includes(b)) out.bad.push('spot'); for (let i = 0; i < m; i += 2) out.near = Math.min(out.near, Math.hypot(l[i] - s.x, l[i + 1] - s.y)); });
          starts.push(90 - turnOf(way(q.P, i), Math.atan2(l[3] - l[1], l[2] - l[0]))); const to = C.run(q.P, X.spots, q.B, i, 0.5); ends.push(90 - turnOf(way(q.P, to.j), Math.atan2(l[m - 1] - l[m - 3], l[m - 2] - l[m - 4]))); for (let i = 2; i + 5 < m; i += 2){ const a = Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]), b = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); if (a > 0.03 && b > 0.03) out.sharp = Math.max(out.sharp, turnOf(Math.atan2(l[i + 1] - l[i - 1], l[i] - l[i - 2]), Math.atan2(l[i + 3] - l[i + 1], l[i + 2] - l[i])) * Math.PI / 180 / ((a + b) / 2)); } L = N.L; } }
      for (const L of [starts, ends]) L.sort((a, b) => a - b); out.end = +ends[ends.length >> 1].toFixed(1); out.start = +starts[starts.length >> 1].toFixed(1); out.sharp = +out.sharp.toFixed(2); out.near = +out.near.toFixed(4); out.bad = [...new Set(out.bad)];
      // (four plates cracked anyhow that once came out tangled: a crack is kept as a line with fewer points than it ran by, and one in some thirty thousand cut across a corner it had gone round)
      out.knots = [1001383, 1009592, 2013219, 3001573].map(sd => { const G = window.FIELD_APPS.find(a => a.id === 'crackle')._debug.rng(sd), P = C.plate(G), S = []; for (let t = 0; S.length < 9 && t < 999; t++){ const x = G() - 0.5, y = G() - 0.5; if (C.inside(P, x, y) && C.near(P, x, y).d > 0.07 && S.every(b => Math.hypot(b.x - x, b.y - y) > 0.13)) S.push({ x, y, k: S.length % 2 }); } const L = [{ P, B: S.map((_, i) => i) }]; let n = 0; for (let m = 0; m < 14; m++){ const j = Math.floor(G() * L.length), q = L[j], c = C.split(q, S, Math.floor(G() * q.P.length / 2), G()); if (!c) continue; if (c.two.some(q => tangled(q.P))) return 'tangled at ' + m; n++; L.splice(j, 1, ...c.two); } return n; });
      // (the par, by every plate any cracks can make, a crack at a time)
      const plain = X => { let S = [C.start(X)], d = 0; for (; d < 4 && !S.some(L => L.every(q => new Set(q.B.map(b => X.spots[b].k)).size < 2)); d++){ const N = []; for (const L of S) L.forEach((q, k) => { if (C.mixed(q.B, X.spots)) for (const c of C.cuts(q, X.spots)) N.push(C.crack(L, X.spots, { k, i: c.i }).L); }); S = N; } return d; };
      out.pars = Array.from({ length: 10 }, (_, i) => C.board(900 + i, i < 8 ? 1 : 2)).map(X => X.par + (plain(X) === X.par ? '' : '!')).join('');
      // (what a press means)
      out.sides = 0; out.astray = 0; out.none = 0; out.room = 9; for (const X of B){ const q = C.start(X)[0], K = C.cuts(q, X.spots), as = (i, c) => { const N = C.crack([q], X.spots, { k: 0, i }); if (!N) return null; const S = N.L[0].B, T = c.two[0].B, one = S.length === T.length && S.every(b => T.includes(b)), U = N.L[1].B; return one || U.length === T.length && U.every(b => T.includes(b)); }; for (let i = 0; i < q.P.length / 2; i++){ if (!C.run(q.P, X.spots, q.B, i, 0.5)) out.none++; const N = C.crack([q], X.spots, { k: 0, i }); if (!N || !N.L[0].B.length || !N.L[1].B.length || !K.some(c => as(i, c))) continue; out.sides++; if (!q.at[i] || !as(i, q.at[i])) out.astray++; } C.need(q, X.spots, X.par); (function f(q){ if (q.way && C.mixed(q.B, X.spots)){ out.room = Math.min(out.room, q.way.room); q.way.two.forEach(f); } })(q); } out.room = Math.round(out.room * 360);
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }, of = w => JSON.stringify(w.L.map(q => [q.P, q.B]));
      out.play = B.map(X => { const g = test(X); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(g.W, m); const want = of(g.W.next), l = JSON.stringify(g.W.next.line); D.play(g, m); same = same && of(g.W) === want && JSON.stringify(g.W.lines.at(-1)) === l; }); const k = g.idx + '@' + g.lv, n = g.W.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && of(g.W) === of(D.worldOf(X)) && g.state === 'play' && !g.W.made && !g.W.lines.length; });
      // (a board no one plays, all through its round, and one come upon late in it)
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next && o.w.next.L) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } } if (o){ o.w = D.worldOf(X); for (let i = 0; i < 400 && o.w.made < X.par; i++){ D.stepIdle(o, late); const t = performance.now(); while (performance.now() - t < 2); } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, D.over(o.w) === 'done'] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r); return { made: g.W.made, hist: g.hist.length, state: g.state, on: g.W.held && g.W.held.k + ':' + g.W.held.i, next: !!(g.W.next && g.W.next.L), held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    // (each crack of the answer, with a place a little in from where it starts; another crack of the whole plate; and the place in the plate farthest from its edge and clear of the spots)
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, { C } = D, X = D.gameAt(c, r).W.X; let L = C.start(X); const q = L[0], K = C.cuts(q, X.spots), by = l => { const d = Math.hypot(l[2] - l[0], l[3] - l[1]); return [l[0] + (l[2] - l[0]) / d * 0.012 + 0.5, l[1] + (l[3] - l[1]) / d * 0.012 + 0.5]; }, way = X.way.map(m => { const N = C.crack(L, X.spots, m); L = N.L; return { on: m.k + ':' + m.i, q: by(N.line) }; }), o = K.find(c => '0:' + c.i !== way[0].on && Math.hypot(by(c.L)[0] - way[0].q[0], by(c.L)[1] - way[0].q[1]) > 0.25); let b = null, m = 0; for (let x = -0.3; x < 0.3; x += 0.05) for (let y = -0.3; y < 0.3; y += 0.05){ const d = C.near(q.P, x, y).d; if (d > m){ m = d; b = [x + 0.5, y + 0.5]; } } return { way, par: X.par, open: b, deep: m, other: { on: '0:' + o.i, q: by(o.L) } }; }, at);
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q), M = page.mouse, one = X.way[0];
    await M.move(...await pix(one.q)); await M.down(); await drawn(page, 1200); const held = await state(); await M.move(...await pix(X.other.q), { steps: 5 }); await drawn(page, 200); const along = await state(); await M.move(...await pix(X.open), { steps: 4 }); await drawn(page, 200); const off = await state(); await M.up(); await drawn(page, 200); const away = await state();
    await page.mouse.dblclick(...await pix(one.q)); await drawn(page, 2000); const twice = await state();
    await M.click(...await pix(one.q)); await drawn(page, 200); const first = await state(); await page.keyboard.press('z'); await drawn(page, 300); const undone = await state();
    const by = []; for (const s of X.way){ await M.click(...await pix(s.q)); await drawn(page, 200); by.push(await state()); }
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const o = await pix(X.open), cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(); await M.move(...o); await M.down(); await M.move(o[0] + 120, o[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = held.on === one.on && held.next && held.held && !held.made && along.on === X.other.on && along.next && !along.made && off.on === null && !off.next && !away.made && !away.held && twice.full && !twice.made && !twice.hist && first.made === 1 && !undone.made && by.every((s, k) => s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.worker && p.kinds === '6:3,7:3,9:4,10:5,12:6' && !p.bad.length && p.cracks > 400 && p.start < 1.5 && p.end < 14 && p.sharp < 12.5 && p.near > 0.027 && /^[23]+$/.test(p.pars) && /2/.test(p.pars) && p.none < 20 && p.sides > 100 && p.astray === 0 && p.room >= 25 && p.knots.every(n => n > 3) && p.play.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, held, along, off, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Crackle (par ${p.par.join('/')} by level, the worker's board the page's own; ${p.cracks} cracks and four plates cracked anyhow, no piece tangled or lost, ${p.start}° off square in the middle where they start and ${p.end}° where they end, round the spots and none nearer one than ${p.near}; ${p.pars.length} pars the fewest by a plain search; ${p.sides} sides pressed, each the crack it stands for, ${p.room} px of edge or more at 360; the preview what came, ↶ gives it back; held, slid along and off, clicked to the answer in full page, double-clicked)`);
  }
  // CREASE (Dec 25: "Build Crease"): the board a worker makes is the one the page makes; whatever folds are made, the spot taken lands on the other and every other over the line lies as a mirror has it, the paper loses nothing, all of it lies on the one
  // side, each layer its face or its back up as it was turned and the topmost of what goes over lowest, and every spot is on paper; the par the fewest there is, by a plain search breadth first; no two stacks all but touch after any two folds; a hand that always stacks the most mostly misses the
  // par past level 2; the preview is what comes, all its spots on the board, and the spot under the finger where it was; the answer is three stars at par, one more is two; ↶ gives the sheet back; a board no one plays comes to its answer. Then with a real
  // mouse: a spot taken folds nothing, nor on the way to another, nor let go in the open; on another it shows the fold; the answer dragged in full page; Z, which is not the field's as well (it drew the boards closer together); a double click on a spot, no fold; a drag from bare paper, the view.
  {
    current = 'crease'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'crease'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [12, 9], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = {}; let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx);
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv));
      const B = [1, 2, 3, 4, 5].map(lv => C.board(600 + lv * 41, lv)); out.kinds = B.map(X => X.spots.length + ' in ' + X.par); out.fit = B.every(X => C.LV[X.lv - 1].of.some(([f, n]) => f === X.par && n === X.spots.length) && !X.easy);
      // (its own measures, none of the game's: a point seen in the mirror between two, a shape's area with its sign, whether a point is in one)
      const mirror = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = 2 * ((p[0] - (a[0] + b[0]) / 2) * x + (p[1] - (a[1] + b[1]) / 2) * y) / (x * x + y * y); return t < 0 ? [p[0] - t * x, p[1] - t * y] : p; }, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const area = P => { let a = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; a += P[i] * P[j + 1] - P[j] * P[i + 1]; } return a / 2; }, within = (P, [x, y]) => { let w = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; w += Math.atan2((P[i] - x) * (P[j + 1] - y) - (P[j] - x) * (P[i + 1] - y), (P[i] - x) * (P[j] - x) + (P[i + 1] - y) * (P[j + 1] - y)); } return Math.abs(w) > 3; };
      out.bad = []; out.folds = 0; out.layers = 0; for (const X of B) for (let z = 0; z < 12; z++){ let S = C.start(X); const all = X.w * X.h; for (let k = 0; k < 6 && !C.done(S); k++){ const K = [...new Set(S.st)], a = pick(K), b = pick(K.filter(q => q !== a)), N = C.crease(S, { a, b }), A = S.at[a], Q = S.at[b]; out.folds++; out.layers = Math.max(out.layers, N.L.length);
          if (far(N.at[a], Q) > 1e-9 || far(N.at[b], Q) > 1e-9 || N.at.some((p, i) => far(p, mirror(S.at[i], A, Q)) > 1e-9)) out.bad.push('mirror'); if (Math.abs(N.L.reduce((s, q) => s + Math.abs(area(q.P)), 0) - all) > 2e-5 * N.L.length) out.bad.push('paper'); if (N.L.some(q => area(q.P) > 0 !== q.up)) out.bad.push('face');
          if (N.L.some(q => { for (let i = 0; i < q.P.length; i += 2) if ((q.P[i] - (A[0] + Q[0]) / 2) * (Q[0] - A[0]) + (q.P[i + 1] - (A[1] + Q[1]) / 2) * (Q[1] - A[1]) < -1e-9) return true; })) out.bad.push('side'); { const over = S.L.filter(q => { for (let i = 0; i < q.P.length; i += 2) if ((q.P[i] - (A[0] + Q[0]) / 2) * (Q[0] - A[0]) + (q.P[i + 1] - (A[1] + Q[1]) / 2) * (Q[1] - A[1]) > -1e-7) return false; return true; }).map(q => { const p = mirror([q.P[0], q.P[1]], A, Q); const T = N.L.map((o, i) => o.up !== q.up && o.P.length === q.P.length && far([o.P[0], o.P[1]], p) < 1e-9 && Math.abs(Math.abs(area(o.P)) - Math.abs(area(q.P))) < 1e-9 ? i : -1).filter(i => i >= 0); return T.length ? T.length > 1 ? null : T[0] : -1; }).filter(k => k !== null); out.turned = (out.turned || 0) + Math.max(0, over.length - 1); if (over.some((k, i) => k < 0 || i && k >= over[i - 1])) out.bad.push('order'); } if (N.at.some(p => !N.L.some(q => within(q.P, p)))) out.bad.push('spot'); if (N.st.some((k, i) => N.st.some((l, j) => (k === l) !== far(N.at[i], N.at[j]) < 1e-5))) out.bad.push('stack'); S = N; } } out.bad = [...new Set(out.bad)];
      // (all the stacks there can be after one fold more, each once)
      const after = P => { const M = new Map(); for (const a of P) for (const b of P) if (a !== b){ const N = []; for (const p of P){ const q = mirror(p, a, b); if (!N.some(o => far(o, q) < 1e-5)) N.push(q); } M.set(N.map(p => p.map(v => Math.round(v * 1e5)).join()).sort().join(';'), N); } return [...M.values()]; };
      out.pars = Array.from({ length: 12 }, (_, i) => C.board(900 + i, 1 + i % 3)).map(X => { let L = [X.spots], d = 0; for (; !L.some(P => P.length < 2); d++) L = L.flatMap(after); return X.par + (d === X.par ? '' : '!'); }).join('');
      const gap = P => { let m = 9; P.forEach((a, i) => P.forEach((b, j) => { if (j < i) m = Math.min(m, far(a, b)); })); return m; }; out.near = B.map(X => +Math.min(...after(X.spots).flatMap(P => [gap(P), ...after(P).map(gap)])).toFixed(4));
      const most = P => { let n = 0; for (; P.length > 1; n++){ const L = after(P), m = Math.min(...L.map(x => x.length)); P = pick(L.filter(x => x.length === m)); } return n; }; out.most = 0; for (let i = 0; i < 24; i++){ const X = C.board(1200 + i, 3 + i % 3); if (most(X.spots) === X.par) out.most++; }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }, of = S => JSON.stringify([S.at, S.st, S.L]);
      out.play = B.map(X => { const g = test(X), w = g.W, first = of(w.S); let early = false, same = true, seen = true; X.way.forEach(m => { early = early || g.state !== 'play'; const p = D.seen(w, w.S.at[m.b]); D.onto(w, m); const want = of(w.next); w.view = w.aim; seen = seen && far(p, D.seen(w, w.S.at[m.b])) < 1e-9 && w.next.at.every(q => D.seen(w, q).every(v => v > 0.012 && v < 0.988)); D.play(g, m); same = same && of(w.S) === want; D.rest(w); w.view = w.aim; });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && seen && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && of(w.S) === first && g.state === 'play' && !w.made; });
      // (every fold there is of the five sheets as they begin: the picture draws back so that the spots stay on the board, about the spot under the finger)
      out.back = 0; out.off = 0; out.held = 0; for (const X of B){ const w = D.worldOf(X), at = w.S.at; at.forEach((_, a) => at.forEach((q, b) => { if (a === b) return; w.view = w.aim; const p = D.seen(w, q); D.onto(w, { a, b }); w.view = w.aim; if (far(p, D.seen(w, q)) > 1e-9) out.bad.push('finger'); out.held++; if (w.view[2] < 0.99) out.back++; if (w.next.at.some(q => D.seen(w, q).some(v => v < 0.012 || v > 0.988))) out.off++; D.onto(w, null); })); }
      // (a board no one plays, all through its round, and one come upon late in it)
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } }
        if (o){ o.w = D.worldOf(X); for (let i = 0; i < 400 && o.w.made < X.par; i++){ D.stepIdle(o, late); const t = performance.now(); while (performance.now() - t < 2); } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, D.over(o.w) === 'done'] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), h = g.W.held; return { made: g.W.made, hist: g.hist.length, state: g.state, on: h && h.a + ':' + h.b, next: !!g.W.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const X = window.getFieldApp()._debug.gameAt(c, r).W.X; return { way: X.way, par: X.par, w: X.w, h: X.h }; }, at), M = page.mouse, one = X.way[0], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const pix = ([u, v]) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v]), spot = async i => pix(await page.evaluate(([c, r, i]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, r).W; return D.seen(w, w.S.at[i]); }, [...at, i]));
    // (the place on the board farthest from every spot, to let go at and to drag the view from)
    const open = await pix(await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, r).W, L = w.S.at.map(p => D.seen(w, p)); let b = null, m = 0; for (let u = 0.1; u < 0.91; u += 0.05) for (let v = 0.1; v < 0.91; v += 0.05){ const d = Math.min(...L.map(p => Math.hypot(p[0] - u, p[1] - v))); if (d > m){ m = d; b = [u, v]; } } return b; }, at));
    const A = await spot(one.a), Z = await spot(one.b); await M.move(...A); await M.down(); await drawn(page, 1000); const taken = await state(); await M.move(...mid(A, Z), { steps: 3 }); await drawn(page, 150); const way = await state(); await M.move(...Z, { steps: 3 }); await drawn(page, 500); const held = await state(); await M.move(...open, { steps: 4 }); await drawn(page, 300); const off = await state(); await M.up(); await drawn(page, 500); const away = await state();
    await M.dblclick(...await spot(one.a)); await drawn(page, 2000); const twice = await state();
    const drag = async m => { await M.move(...await spot(m.a)); await M.down(); await M.move(...await spot(m.b), { steps: 5 }); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 1500); return { ...await state(), was: h.on }; };
    const first = await drag(one); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1200); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }; const by = []; for (const m of X.way) by.push(await drag(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(); await M.move(...open); await M.down(); await M.move(open[0] + 120, open[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = taken.on === one.a + ':-1' && taken.held && !taken.next && !taken.made && way.on === one.a + ':-1' && way.next && held.on === one.a + ':' + one.b && held.next && !held.made && off.on === one.a + ':-1' && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === X.way[k].a + ':' + X.way[k].b && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.worker && p.fit && !p.bad.length && p.folds > 150 && p.layers >= 16 && p.turned > 40 && p.back > 20 && p.off <= p.held * 0.06 && !/!/.test(p.pars) && p.near.every((v, i) => v >= [0.01, 0.01, 0.01, 0.007, 0.005][i] - 1e-3) && p.most <= 10 && p.play.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, way, held, off, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Crease (${p.kinds.join(', ')} folds by level, the worker's board the page's own; ${p.folds} folds true to a mirror, no paper lost, up to ${p.layers} layers; ${p.pars.length} pars the fewest by a plain search; a hand that stacks the most makes ${p.most} of 24; no two stacks nearer than ${p.near.join('/')} after two folds and not one; ${p.held} folds held, ${p.back} drawn back for, ${p.off} with a spot still off the board; the preview what came, ↶ gives it back; taken, on the way, held, let go in the open, dragged to the answer in full page, double-clicked)`);
  }

  // MARBLING (Dec 26: "Build Marbling"): the board a worker makes is the one the page makes; whatever is dropped and drawn, every outline of ink keeps its area, or gains just that of a drop let fall inside it (measured on the outline itself), and a place that was in it is in it still, so flecks and ink move
  // alike; a drop sends a place straight out from its middle, to where its circle has grown by the drop's; a board begins with no ring filled and its answer fills them all, and still does with any one move of it a little off; the search for fewer moves finds the
  // answer that is known to be there, and finds none shorter; a hand that always takes the best drop next misses the par past level 2 (the game's own, by which boards are chosen, always; the check's cruder one, tried at level 3, mostly); from level 3 some fleck has a ring of another colour nearer; the preview is what comes; ↶ gives water, ink and comb
  // back; a drop that would push a fleck over the edge is shown so and is not made; the comb draws once; a drop let go goes on from where it had spread; the comb lies on the rim while a drop is held; far off a board is a paper of its own water's colour, and the one you play wears its own ink till it is made (all else of the
  // far field is `farStill`'s, tests/harness.mjs, as it is for Suds, Crackle and Crease); a board no one plays comes to its answer. Then with a real
  // mouse: a drop held, taken along, off the water none, let go there nothing; the comb taken from the rim, let go on it nothing; the answer in full page; Z; a double click, no drop; a drag from a rim with no comb, the view.
  {
    current = 'marbling'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'marbling'))); await drawn(page, 1500); const far = await farStill(page);
    const foot = await page.evaluate(() => { try { syncBrowserDots(); } catch {} return getComputedStyle(document.getElementById('gameBar')).display; });   // (away, though the block builder's, 3D Tetris's and Suds' have been asked for by now)
    const at = [17, 9], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = { bad: [] }; let sd = 17; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); };
      out.lv = lv; out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 37, lv)), more = Array.from({ length: 15 }, (_, i) => C.board(2000 + i * 7, 1 + i % 5)), all = [...B, ...more];
      out.kinds = B.map(X => X.par + '/' + X.flecks.length + (X.comb ? '+' : '')); if (!all.every(X => !X.easy && X.flecks.length === X.rings.length && D.LV[X.lv - 1].of.some(([n, f]) => n === X.par && f === X.flecks.length) && X.par === X.way.length)) bad('fit');
      // (its own measures: the area within an outline, and whether a place is in it)
      const area = P => { let a = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; a += P[i] * P[j + 1] - P[j] * P[i + 1]; } return Math.abs(a / 2); }, within = (P, [x, y]) => { let w = 0; for (let i = 0; i < P.length; i += 2){ const j = (i + 2) % P.length; w += Math.atan2((P[i] - x) * (P[j + 1] - y) - (P[j] - x) * (P[i + 1] - y), (P[i] - x) * (P[j] - x) + (P[i + 1] - y) * (P[j + 1] - y)); } return Math.abs(w) > 3; }, near = (P, q) => { let m = 9; for (let i = 0; i < P.length; i += 2) m = Math.min(m, far([P[i], P[i + 1]], q)); return m; };
      out.lines = 0; out.places = 0; out.drift = 0; for (let z = 0; z < 6; z++){ const ops = []; for (let k = 0; k < 7; k++) ops.push({ m: k % 3 === 2 ? [1, R() * 6.28, (R() - 0.5) * 0.5] : [0, (R() - 0.5) * 0.7, (R() - 0.5) * 0.7], f: k % 2 ? 1 : 0.3 + R() * 0.5, c: k }); const spots = Array.from({ length: 60 }, () => [(R() - 0.5) * 0.8, (R() - 0.5) * 0.8]);
        for (let k = 1; k < ops.length; k++){ const was = D.inked(ops.slice(0, k), false), now = D.inked(ops.slice(0, k + 1), false); const m = ops[k].m, by = m[0] ? null : [m[1], m[2]]; was.forEach((b, i) => { const P = now[i].P; if (!by || near(b.P, by) > 0.04){ const a = area(b.P) + (by && within(b.P, by) ? Math.PI * 0.0144 * ops[k].f : 0); out.lines++; out.drift = Math.max(out.drift, Math.abs(area(P) / a - 1)); } for (const s of spots){ if (near(b.P, s) < 0.012) continue; const t = C.go(s, ops[k].m, ops[k].f); if (near(P, t) < 0.008) continue; out.places++; if (within(b.P, s) !== within(P, t)) bad('place'); } }); } }
      for (let z = 0; z < 200; z++){ const s = [(R() - 0.5) * 0.8, (R() - 0.5) * 0.8], m = [0, (R() - 0.5) * 0.8, (R() - 0.5) * 0.8], t = C.go(s, m), o = [m[1], m[2]], x = (s[0] - o[0]) * (t[1] - o[1]) - (s[1] - o[1]) * (t[0] - o[0]); if (Math.abs(far(t, o) ** 2 - far(s, o) ** 2 - 0.0144) > 1e-9 || Math.abs(x) > 1e-9 || (s[0] - o[0]) * (t[0] - o[0]) < 0) bad('drop'); }
      // (which ring each fleck is for: the nearest pair of a colour, then the nearest of those left, and so on; by a plain list of them all here, by rows of numbers there)
      for (const X of all) for (let z = 0; z < 5; z++){ const S = X.flecks.map(p => [p[0] + (R() - 0.5) * 0.3, p[1] + (R() - 0.5) * 0.3]), L = S.flatMap((p, i) => X.rings.flatMap((q, j) => X.kind[i] === X.kind[j] ? [[far(p, q), i, j]] : [])).sort((a, b) => a[0] - b[0]), to = [], had = new Set(); for (const [, i, j] of L) if (to[i] === undefined && !had.has(j)){ to[i] = j; had.add(j); } if (C.pairs(X, S).join() !== to.join()) bad('pairs'); }
      // (a ring is filled by a fleck of its colour lying wholly in it: its own count)
      const filled = (X, S) => X.rings.filter((q, j) => S.some((p, i) => X.kind[i] === X.kind[j] && far(p, q) <= 0.0280001)).length, run = (X, W) => W.reduce((S, m) => S.map(p => C.go(p, m)), X.flecks);
      for (const X of all){ if (filled(X, X.flecks)) bad('begun'); { const S = X.flecks.map((_, i) => X.rings[(i + 1) % X.rings.length]); if (C.lit(X, S) !== filled(X, S)) bad('colour'); } if (filled(X, run(X, X.way)) !== X.rings.length || filled(X, run(X, X.way)) !== C.lit(X, run(X, X.way))) bad('answer'); X.way.forEach((m, k) => { for (let a = 0.3; a < 6.2; a += 1.0472){ const d = 0.0115, S = run(X, X.way.map((o, i) => i === k ? [m[0], m[1] + Math.cos(a) * (m[0] ? 0.045 : d), m[2] + Math.sin(a) * d] : o)); if (filled(X, S) !== X.rings.length) out.off = (out.off || 0) + 1; else out.fair = (out.fair || 0) + 1; } }); }
      out.found = all.filter(X => { const W = C.way(X, X.flecks, X.par, X.comb, R, 20000); return W && filled(X, run(X, W)) === X.rings.length; }).length; out.fewer = all.filter(X => X.par > 1 && C.way(X, X.flecks, X.par - 1, X.comb, R, 1500)).length;
      const off = (X, S) => X.rings.reduce((e, q, j) => e + Math.min(...S.map((p, i) => X.kind[i] === X.kind[j] ? far(p, q) : 9)) ** 2, 0), best = X => { let S = X.flecks, n = 0; for (; n < X.par && filled(X, S) < X.rings.length; n++){ let b = null, v = -9; for (let x = -0.42; x < 0.43; x += 0.02) for (let y = -0.42; y < 0.43; y += 0.02){ const N = S.map(p => C.go(p, [0, x, y])); if (N.some(p => Math.max(Math.abs(p[0]), Math.abs(p[1])) > 0.416)) continue; const e = filled(X, N) - 6 * off(X, N); if (e > v){ v = e; b = N; } } if (!b) return false; S = b; } return filled(X, S) === X.rings.length; };
      const hard = Array.from({ length: 18 }, (_, i) => C.board(3000 + i, 3)); out.best = hard.filter(best).length; out.hand = [...hard, ...all.filter(X => X.lv > 2)].filter(X => C.hand(X, X.par, 0) <= X.par || C.hand(X, X.par, 1) <= X.par).length; if (![...hard, ...all.filter(X => X.lv > 2)].every(X => X.flecks.some((p, i) => { let b = 0; X.rings.forEach((q, j) => { if (far(p, q) < far(p, X.rings[b])) b = j; }); return X.kind[b] !== X.kind[i]; }))) bad('colours');
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }, of = w => JSON.stringify([w.S, w.ops, w.comb]);
      out.play = B.map(X => { const g = test(X), w = g.W, first = of(w); let early = false, same = true, on = true, twice = false; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = JSON.stringify(w.next); for (let t = 1; t < 9; t += 0.09) D.chase(w, t); on = on && w.ghost.f === 1; D.onto(w, null); D.play(g, m); on = on && w.act.f0 === 1; same = same && JSON.stringify(w.S) === want; D.rest(w); if (m[0]) twice = !!D.make(w, m, 0); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && on && !twice && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && of(w) === first && g.state === 'play' && !w.made; });
      // (a drop that would push a fleck over the edge)
      { let done = null; for (let i = 0; i < 40 && !done; i++){ const X = C.board(4000 + i, 2), k = X.flecks.findIndex(p => Math.max(...p.map(Math.abs)) > 0.34); if (k < 0) continue; const g = test(X), w = g.W, q = X.flecks[k], a = Math.abs(q[0]) > Math.abs(q[1]) ? 0 : 1, m = [0, ...q]; m[1 + a] -= Math.sign(q[a]) * 0.02; const was = of(w); D.onto(w, m); const shown = w.over; D.onto(w, null); done = [shown, D.play(g, m) === false, of(w) === was, !g.hist.length]; } out.edge = done; }
      // (the comb's place on the rim, with a drop held and without; the corner is only wood; a tick is heard only when a ring has gained or lost its fleck)
      { const X = B[3], w = D.worldOf(X), n = 400, cv = document.createElement('canvas'); cv.width = cv.height = n; const S = { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: 'f' }, px = (u, v) => [...S.ctx.getImageData(Math.round(u * n), Math.round(v * n), 1, 1).data].slice(0, 3).join(), see = () => { D.paint(S, w, 0); return [px(0.477 + 0.5, 0.5), px(0.015, 0.005), px(0.02, 0.03)].join(' '); }, a = see(); D.onto(w, [0, 0, 0]); const b = see(); w.comb = false; const c = see(); out.comb = a === b && a !== c; w.key = ''; D.hold(w, [0, 0.4, 0.4]); out.tick = D.hold(w, [0, 0.4001, 0.4]) === false; }
      // (its far pictures are papers of a board's own water's colour; and the one you play wears its own ink, with nothing on it, till it comes)
      { const A = window.getFieldApp(), W = window.FIELD_WORLD, bath = cv => { const n = cv.width, L = cv.getContext('2d').getImageData(0, 0, n, n).data, had = new Set(); for (let i = 0; i < L.length; i += 4) had.add((1 << 24 | L[i] << 16 | L[i + 1] << 8 | L[i + 2]).toString(16).slice(1)); return D.INKS.findIndex(I => had.has(I.bath.slice(1))); };
        const cv = document.createElement('canvas'); cv.width = cv.height = 96; const P = { ctx: cv.getContext('2d', { willReadFrequently: true }), n: 96, t: 'c' }, cells = Array.from({ length: 80 }, (_, i) => [60 + i % 10, 90 + Math.floor(i / 10)]), of = {}; let same = true;
        for (const q of cells){ const k = window.__lookAt(q, 60)[0].kind; if (!(k in of)) of[k] = bath(A.itemGeometries[k](W.THREE).userData.map.image); const w = D.worldOf(D.blank(D.boardIdx(...q))); D.paint(P, w, 0); if (of[k] < 0 || bath(cv) !== of[k]) same = false; }
        const [c, r] = cells[7], was = D.LIVE; D.LIVE = { c, r }; const L = window.__lookAt(cells[7], 300), s = [...D.SLOTS.f, ...D.SLOTS.c].find(s => s.kind === L[0].kind), own = !!s && s.w.blank && !s.w.S.length && JSON.stringify(s.w.ops) === JSON.stringify(D.lain(D.boardIdx(c, r))); D.LIVE = was; for (const [k, g] of D.GAMES) if (g.c === c && g.r === r) D.GAMES.delete(k);
        out.papers = [Object.keys(of).length > 14, same, own]; }
      { const X = B[4]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); const t = performance.now(); while (performance.now() - t < 2); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } }
        if (o){ o.w = D.worldOf(X); for (let i = 0; i < 400 && o.w.made < X.par; i++){ D.stepIdle(o, late); const t = performance.now(); while (performance.now() - t < 2); } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, D.over(o.w) === 'done'] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h : h ? 'comb' : null, next: !!w.next, comb: w.comb, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return { way: X.way, par: X.par, comb: X.comb, ends: X.way.map(m => m[0] ? D.ends(m) : null) }; }, at), M = page.mouse, near = (a, b) => !!a && a !== 'comb' && a.length === 3 && a[0] === b[0] && a.every((v, i) => Math.abs(v - b[i]) < 0.02);
    const pix = ([x, y]) => page.evaluate(([x, y]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX - x * bW, 0, T.boardZ - y * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [x, y]);
    // (a stroke: from the rim, just behind where its line begins, to two thirds of the way across)
    const line = (m, k) => { const [p, q] = X.ends[k], d = [(q[0] - p[0]) / far2(p, q), (q[1] - p[1]) / far2(p, q)]; return [[p[0] - d[0] * 0.02, p[1] - d[1] * 0.02], [p[0] + (q[0] - p[0]) * 0.66, p[1] + (q[1] - p[1]) * 0.66]]; }, far2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const one = X.way.find(m => !m[0]), Z = await pix(one.slice(1)), A = await pix([one[1] * 0.4, one[2] * 0.4]), rim = await pix([-0.3, 0.465]), rim2 = await pix([0.1, 0.465]); await M.move(...A); await M.down(); await drawn(page, 700); const down = await state(); await M.move(...Z, { steps: 4 }); await drawn(page, 250); const along = await state(); await M.move(...rim, { steps: 4 }); await drawn(page, 250); const dry = await state(); await M.up(); await drawn(page, 500); const away = await state();
    await M.move(...rim); await M.down(); await M.move(...rim2, { steps: 3 }); await drawn(page, 250); const taken = await state(); await M.up(); await drawn(page, 400); const laid = await state();
    await M.dblclick(...Z); await drawn(page, 2000); const twice = await state();
    const act = async (m, k) => { const [a, b] = m[0] ? line(m, k) : [[m[1] * 0.8, m[2] * 0.8], [m[1], m[2]]]; await M.move(...await pix(a)); await M.down(); await M.move(...await pix(b), { steps: 6 }); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 1200); return { ...await state(), was: near(h.on, m[0] ? [1, Math.atan2(Math.sin(m[1]), Math.cos(m[1])), m[2]] : m) }; };
    const first = await act(X.way[0], 0); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1200); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (let k = 0; k < X.way.length; k++) by.push(await act(X.way[k], k));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => { window.getFieldApp().onReset(c, r); }, at); await drawn(page, 300); await page.evaluate(([c, r]) => { window.getFieldApp()._debug.gameAt(c, r).W.comb = false; }, at);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), edge = await pix([0, 0.465]); await M.move(...edge); await M.down(); await M.move(edge[0] + 120, edge[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = X.comb && near(down.on, [0, one[1] * 0.4, one[2] * 0.4]) && down.held && down.next && !down.made && near(along.on, one) && !along.made && !dry.on && !dry.next && !away.made && !away.held && taken.on === 'comb' && taken.held && !taken.next && !laid.made && !laid.on && laid.comb && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was && !undone.made && !undone.hist && undone.comb && undone.apart === 1 && by.every((s, k) => s.was && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !by[by.length - 1].comb && !none.made && !none.held && slid;
    const ok = !far && foot === 'none' && p.worker && p.lv > 3 && !p.bad.length && p.lines > 60 && p.drift < 0.012 && p.places > 2000 && p.fair > 250 && !p.off && p.found >= 19 && p.fewer <= 1 && p.best <= 4 && !p.hand && p.play.every(Boolean) && p.edge && p.edge.every(Boolean) && p.comb && p.tick && p.papers.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, foot, p, down, along, dry, away, taken, laid, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Marbling (${p.kinds.join(', ')} moves/flecks by level, + a comb, the worker's board the page's own; ${p.lines} outlines of ink keep their area to ${(100 * p.drift).toFixed(1)}%, ${p.places} places in or out of them still so; ${p.fair} answers with one move a little off still answers, ${p.off || 0} not; the answer found again on ${p.found} of 20, a shorter one on ${p.fewer}; the best drop each time makes ${p.best} of 18 at level 3; no fleck over the edge; ↶ gives it back; held, taken along, let go off the water, the comb taken and laid down, the answer in full page, double-clicked)`);
  }

  // PANES (Dec 26: "could we create a game with this is?", of Horizon's drawing that goes all the way round, then "Build Panes"): the board a worker makes is the one the page makes; a run turned over lies in its own bed, first for last and every pane back to front, nothing else moved, and turned again is as it was;
  // the par the fewest there is, by a plain search of every run there is, seams that meet parted too; the runs of the answer never part one; a hand that always mends the most mostly misses the par past level 2; the glass in the ring and in the window above it is the same glass, each pane the right way about, before a turn, in the
  // air at half a turn, and after; no cut edge of a drawing is all but the same as another that it does not belong to; a finger takes the pieces it has passed over, whichever way round and however far, all but one at the most; the preview is what comes, three stars at par, two for one more; ↶ gives the ring
  // back; a run swings over under the hand and stays, is laid down from there when let go, and swings back if the hand slides off; the window comes after the finger by the short way, and goes once round when a ring you play is whole, and no other's does; a board no one plays comes to its answer. Then with a real mouse: a piece taken,
  // more of them, the ring's middle none, let go there nothing; the window dragged, a look round and no turn; a double click, no turn; the answer in full page, every other run from its far end; Z; a drag from the bare board, the view.
  {
    current = 'panes'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'panes'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 3], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = { bad: [] }; let sd = 23; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000;
      out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(400 + lv * 43, lv));
      // (its own ring: which side of which pane is at every place's two sides, clockwise; `cuts`, the places after which what stands there is not what the drawing has there)
      const sides = P => P.flatMap(v => v > 0 ? [v + 'L', v + 'R'] : [-v + 'R', -v + 'L']), beside = (a, b, K) => { const n = parseInt(a), m = parseInt(b); return a.endsWith('R') && b.endsWith('L') && m === n % K + 1 || a.endsWith('L') && b.endsWith('R') && n === m % K + 1; }, cuts = P => { const S = sides(P), K = P.length; return P.map((_, s) => s).filter(s => !beside(S[2 * s + 1], S[(2 * s + 2) % (2 * K)], K)); };
      const over = (P, i, n) => { const K = P.length, S = sides(P), N = S.slice(); for (let j = 0; j < 2 * n; j++) N[(2 * i + j) % (2 * K)] = S[(2 * i + 2 * n - 1 - j) % (2 * K)]; return N; };
      out.kinds = B.map(X => X.K + '/' + cuts(X.P).length + '/' + X.par); if (!B.every(X => !X.easy && X.way.length === X.par && D.LV[X.lv - 1].of.some(([K, n, d]) => K === X.K && n === cuts(X.P).length && d === X.par))) bad('fit');
      out.turns = 0; for (const X of B) for (let z = 0; z < 30; z++){ const i = Math.floor(R() * X.K), n = 1 + Math.floor(R() * (X.K - 1)), Q = C.turned(X.P, i, n); out.turns++; if (sides(Q).join() !== over(X.P, i, n).join()) bad('turned'); if (C.turned(Q, i, n).join() !== X.P.join()) bad('twice'); if (C.broken(Q).join() !== cuts(Q).join()) bad('seams'); }
      for (const X of B){ let P = X.P; for (const [i, n] of X.way){ const S = cuts(P), K = X.K; if (!S.includes((i + K - 1) % K) || !S.includes((i + n - 1) % K)) bad('parted'); P = C.turned(P, i, n); } if (cuts(P).length) bad('answer'); }
      // (every run there is, for one turn after another: none but the par's number makes it whole. Most of them of level 2, where four pieces may well go in two turns and no trial hand is by to tell)
      out.pars = Array.from({ length: 20 }, (_, i) => C.board(800 + i, i % 10 === 9 ? 3 : i % 10 === 4 ? 1 : 2)).map(X => { const K = X.K, key = P => { const a = P.findIndex(v => Math.abs(v) === 1), g = P[a]; let s = ''; for (let j = 0; j < K; j++) s += g * P[((a + g * j) % K + K) % K] + ','; return s; }, seen = new Set([key(X.P)]); let L = [X.P], d = 0; while (d < X.par && !L.some(P => !cuts(P).length)){ d++; if (d === X.par) return X.par + ''; const N = []; for (const P of L) for (let i = 0; i < K; i++) for (let n = 1; n <= K >> 1; n++){ const Q = C.turned(P, i, n), k = key(Q); if (!seen.has(k)){ seen.add(k); N.push(Q); } } L = N; } return X.par + '!'; }).join('');
      const most = X => { let P = X.P, n = 0; for (; cuts(P).length && n < 20; n++){ const S = cuts(P), L = []; for (const a of S) for (const b of S) if (a !== b) L.push(C.turned(P, (a + 1) % X.K, (b - a + X.K) % X.K)); const m = Math.min(...L.map(q => cuts(q).length)), W = L.filter(q => cuts(q).length === m); P = W[Math.floor(R() * W.length)]; } return n; }; out.most = 0; for (let i = 0; i < 24; i++){ const X = C.board(1300 + i, 3 + i % 3); if (most(X) <= X.par) out.most++; }
      // (the pictures: a place `p` of the ring at the height `h`, 0 the foot and 1 the rim, in the ring by its own reckoning, a flat place at a time, and in the window that looks there)
      const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const S = { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: 'f' }, soft = ([u, v], z = 5) => { const d = S.ctx.getImageData(Math.round(u * n - z / 2), Math.round(v * n - z / 2), z, z).data, o = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) o[i % 4] += d[i] / z / z; return o; }, apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const shot = w => {   // (`shown`: at what time)
        do { D.paint(S, w, w.shown || 0); } while (w.wait); }, inRing = (K, p, h) => { const q = 6.283185 / K, s = Math.floor(p * K), e = p * K - s, m = (s + 0.5) * q, t = Math.tan(q / 2), rim = D.R * Math.cos(q / 2), d = rim * Math.exp((h - 1) * 0.84 * t * 2 / q), x = (2 * e - 1) * d * t; return [D.MID[0] + d * Math.sin(m) + x * Math.cos(m), D.MID[1] - d * Math.cos(m) + x * Math.sin(m)]; };
      const agree = w => { const K = w.X.K, L = [], M = []; for (let s = 0; s < K; s++) for (const e of [0.25, 0.75]){ const p = (s + e) / K; w.look = w.aim = p; shot(w); for (const h of [0.3, 0.5, 0.75]){ const a = soft(inRing(K, p, h)); L.push(apart(a, soft([D.WIN.x + D.WIN.w / 2, D.WIN.y + D.WIN.h * (1 - h)], 11))); M.push(apart(a, soft([D.WIN.x + D.WIN.w / 2 + (0.5 - e) * 2 / K * 3 * D.WIN.w, D.WIN.y + D.WIN.h * (1 - h)], 11))); } } const mean = a => a.reduce((x, y) => x + y, 0) / a.length; return [mean(L), mean(M)]; };   // (and, to compare, with the window's place on the other half of the same pane)
      out.glass = [B[1], B[2], B[4]].map(X => { const w = D.worldOf(X), a = agree(w); D.make(w, X.way[0], 0); D.rest(w); const b = agree(w); return [...a, ...b].map(v => +v.toFixed(1)); }); if (!out.glass.every(([a, b, c, d]) => a < 12 && c < 12 && b > 3 * a && d > 3 * c)) bad('glass');
      { const X = B[4], w = D.worldOf(X), whole = () => S.ctx.getImageData(0, Math.floor(0.36 * n), n, Math.floor(0.6 * n)).data, gap = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }; w.look = w.aim = 0; shot(w); const a = whole(); D.make(w, X.way[0], 0); w.met = null; const { up } = w; up.a = up.to = 3.13; w.shown = 9; shot(w); const b = whole(); w.up = null; shot(w); const c = whole(); out.bed = [+gap(b, c).toFixed(2), +gap(a, c).toFixed(2)]; if (out.bed[0] > 0.8 || out.bed[1] < 3 * out.bed[0]) bad('bed'); }
      // (a large ring's picture is made a little at a time, a smaller one worn till then, and the board painted again as long as it is; and it comes to the same)
      { const X = B[4], w = D.worldOf(X), all = () => { const d = S.ctx.getImageData(0, 0, n, n).data; let h = 0; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d[i]) | 0; return h; }; shot(w); const a = all(); D.RINGS.delete(w.pic + '/12/620'); w.met = null; let k = 0, again = true; for (D.paint(S, w, 0); w.wait && k < 200; k++){ D.run(w, 1, true); again = again && D.chase(w, 1); D.paint(S, w, 0); } out.bits = k; if (k < 2 || k > 190 || !again || D.chase(w, 1) || all() !== a) bad('bits'); }
      // (a cut edge's colours, by sixteenths of its height, against every other's)
      { let least = 99; for (let k = 0; k < 3; k++){ const s = D.stripFor(k, 1000), W = s.width, H = s.height, A = s.getContext('2d').getImageData(0, 0, W, H).data, z = Math.round(W / 60), edge = x0 => { const o = []; for (let b = 0; b < 16; b++){ const c = [0, 0, 0]; let m = 0; for (let y = Math.floor(b * H / 16); y < Math.floor((b + 1) * H / 16); y++) for (let x = x0; x < x0 + z; x++){ const i = (y * W + ((x % W) + W) % W) * 4; for (let j = 0; j < 3; j++) c[j] += A[i + j]; m++; } o.push(...c.map(v => v / m)); } return o; }, off = (p, q) => Math.sqrt(p.reduce((s, v, i) => s + (v - q[i]) ** 2, 0) / 16); for (const K of [6, 8, 10, 12]){ const E = Array.from({ length: K }, (_, i) => Math.round(i * W / K)).flatMap((x, i) => [[i, edge(x)], [i, edge(x - z)]]); for (const [i, p] of E) for (const [j, q] of E) if (i !== j) least = Math.min(least, off(p, q)); } } out.least = +least.toFixed(0); if (least < 16) bad('alike'); }
      // (a finger from any place, any way round: the pieces walked over a little at a time)
      out.runs = 0; for (let z = 0; z < 400; z++){ const X = B[z % 5], K = X.K; let P = X.P; if (z % 3 === 0) P = C.turned(P, ...X.way[0]); const S = cuts(P), at = R(), sweep = (R() * 2 - 1) * 1.05, piece = p => { const s = ((Math.floor(p * K) % K) + K) % K; let a = s; while (!S.includes((a + K - 1) % K)) a = (a + K - 1) % K; return a; }, went = []; for (let i = 0; i <= 600; i++){ const a = piece(at + sweep * i / 600); if (went[went.length - 1] !== a && !(went.length === S.length - 1)) went.push(a); if (went.length === S.length - 1 && went[went.length - 1] !== a) break; }
        const len = a => { let n = 1; while (!S.includes((a + n - 1) % K)) n++; return n; }, want = [sweep < 0 ? went[went.length - 1] : went[0], went.reduce((s, a) => s + len(a), 0)], got = D.runOf(P, at, sweep); out.runs++; if (want.join() !== got.join()) bad('run'); }
      const place = (p, k = 0.75) => [D.MID[0] + Math.sin(p * 6.283185) * D.R * k, D.MID[1] - Math.cos(p * 6.283185) * D.R * k], middle = ([i, n], K) => (i + n / 2) / K;
      { const w = D.worldOf(B[2]), K = B[2].K; if (D.find(w, D.MID, true) || D.find(w, [0.04, 0.96], true) || D.find(w, place(0.1, 1.2), true)) bad('off'); const win = D.find(w, [0.5, 0.2], true); if (!win || win.look !== w.look || Array.isArray(win)) bad('window'); const l0 = w.look; D.hold(w, D.find(w, [0.5 - D.WIN.w / 4, 0.2], false)); if (Math.abs(w.look - l0 - 1 / 12) > 1e-9 || w.next || D.make(w, w.held, 0)) bad('look'); D.hold(w, null);
        for (const p of [0.98, 0.03, 0.52]){ w.look = w.aim = 7.95; D.hold(w, D.find(w, place(p), true)); if (Math.abs(w.aim - 7.95) > 0.5001 || Math.abs((w.aim - p) - Math.round(w.aim - p)) > 1e-6) bad('near'); D.hold(w, null); }
        w.grip = null; D.find(w, place(0.02), true); let m = null; for (let k = 1; k <= 20; k++) m = D.find(w, place(0.02 - k * 0.02 + 1), false); if (m.slice(0, 2).join() !== D.runOf(w.P, 0.02, -0.4).join()) bad('round'); if (D.find(w, D.MID, false) || !D.find(w, place(0.62), false)) bad('back on'); }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; }, wait = s => { const t = clock(); while (clock() - t < s); };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.P.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(); D.onto(w, null); D.play(g, m); same = same && w.P.join() === want; D.rest(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); let back = true; while (g.hist.length){ const was = w.P.join(); D.undo(g, true); back = back && w.up && w.up.P.join() === was && C.turned(w.up.P, ...w.up.m).join() === w.P.join(); } return ok && back && w.P.join() === first && g.state === 'play' && !w.made; });
      // (the swing: over under the hand and there it stays; laid down from there; or back, if the hand slides off; and one no hand was on turned over whole)
      { const X = B[1], m = X.way[0], g = test(X), w = g.W, o = []; D.onto(w, m); const t0 = clock(); o.push(D.angle(w.up, t0) < 0.4); wait(D.PEEK + 0.05); D.run(w, clock(), true); D.rest(w); o.push(!!w.up && w.up.still && Math.abs(D.angle(w.up, clock()) - Math.PI) < 1e-9, w.P === X.P); w.moved = false; D.run(w, clock(), true); o.push(!w.moved); D.onto(w, null); D.play(g, m); o.push(w.up.a > 3 && w.up.T < D.LAY + 0.05 && Math.abs(w.met.at - w.up.t0 - w.up.T) < 1e-6); wait(w.up.T + 0.02); D.run(w, clock(), true); o.push(!w.up); D.undo(g, true); D.rest(w); D.onto(w, m); wait(0.15); D.onto(w, null); o.push(!!w.up && w.up.to === 0 && w.up.a > 0.1 && w.up.a < 3); wait(D.PEEK); D.run(w, clock(), true); o.push(!w.up && w.P.join() === X.P.join()); D.make(w, m, clock()); o.push(w.up.a === 0 && w.up.T === D.TURN); out.swing = o; }
      { const X = B[0], go = live => { const w = D.worldOf(X); w.look = w.aim = 0.3; for (const m of X.way){ D.make(w, m, -9); D.rest(w); } w.at = 0; let most = 0, end = 0; for (let t = 0; t < 12; t += 0.05){ D.run(w, t, live); if (D.chase(w, t)) end = t; most = Math.max(most, w.look); } return [+w.look.toFixed(3), +most.toFixed(3), end]; }, a = go(true), b = go(false); out.tour = [a[0] === 1.3 && a[1] === 1.3 && a[2] > 5 && a[2] < 9, b[0] === 0.3 && b[1] === 0.3 && b[2] < 1]; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } }
        if (o){ o.w = D.worldOf(X); for (let i = 0; i < 400 && o.w.made < X.par; i++){ D.stepIdle(o, late); wait(0.002); } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, D.over(o.w) === 'done'] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.slice(0, 2).join() : h ? 'window' : null, next: !!w.next, look: w.look, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return { way: X.way, par: X.par, K: X.K, P: X.P, mid: D.MID, R: D.R, win: D.WIN }; }, at), M = page.mouse;
    const pix = ([u, v]) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v]), ring = p => pix([X.mid[0] + Math.sin(p * 6.283185) * X.R * 0.75, X.mid[1] - Math.cos(p * 6.283185) * X.R * 0.75]);
    const sweep = async (m, back) => { const a = (m[0] + 0.3) / X.K, b = (m[0] + m[1] - 0.3) / X.K, [p, q] = back ? [b, a] : [a, b]; await M.move(...await ring(p)); await M.down(); for (let k = 1; k <= 10; k++) await M.move(...await ring(p + (q - p) * k / 10)); };
    const one = X.way[0]; await M.move(...await ring((one[0] + 0.3) / X.K)); await M.down(); await drawn(page, 1000); const taken = await state(); for (let k = 1; k <= 10; k++) await M.move(...await ring((one[0] + 0.3 + (one[1] - 0.6) * k / 10) / X.K)); await drawn(page, 500); const held = await state(); await M.move(...await pix(X.mid), { steps: 4 }); await drawn(page, 300); const off = await state(); await M.up(); await drawn(page, 500); const away = await state();
    const w0 = await pix([X.win.x + X.win.w * 0.75, X.win.y + X.win.h / 2]), w1 = await pix([X.win.x + X.win.w * 0.25, X.win.y + X.win.h / 2]); await M.move(...w0); await M.down(); await drawn(page, 100); await M.move(...w1, { steps: 6 }); await drawn(page, 200); const looks = await state(); await M.up(); await drawn(page, 300); const looked = await state();
    await M.dblclick(...await ring((one[0] + 0.5) / X.K)); await drawn(page, 2000); const twice = await state();
    const act = async (m, back) => { await sweep(m, back); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 1200); return { ...await state(), was: h.on }; };
    const rest = [(one[0] + one[1]) % X.K, X.K - one[1]], first = await act(rest);   // (all but that run, which comes to the same ring seen from behind, and goes over the top where the places begin again)
    await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1000); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (let k = 0; k < X.way.length; k++) by.push(await act(X.way[k], k % 2 === 1));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.08, 0.9]); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = taken.on && taken.on.startsWith(one[0] + ',') && taken.next && taken.held && !taken.made && held.on === run(one) && held.next && !held.made && !off.on && !off.next && !away.made && !away.held && looks.on === 'window' && !looks.next && Math.abs(looks.look - away.look - 1 / 6) < 0.01 && !looked.made && !looked.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(rest) && rest[0] + rest[1] > X.K && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.worker && !p.bad.length && p.turns >= 150 && !/!/.test(p.pars) && p.most <= 8 && p.runs === 400 && p.play.every(Boolean) && p.swing.length === 9 && p.swing.every(Boolean) && p.tour.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, held, off, away, looks, looked, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Panes (${p.kinds.join(', ')} panes/seams to mend/turns by level, the worker's board the page's own; ${p.turns} runs turned over in their own beds; ${p.pars.length} pars the fewest by a plain search; a hand that mends the most makes ${p.most} of 24; the ring's glass the window's, ${p.glass.map(g => g[0]).join('/')} of 255 apart, ${p.glass.map(g => g[1]).join('/')} the wrong way about; cut edges ${p.least} apart at the least; a large ring made in ${p.bits + 1} goes; ${p.runs} runs under a finger; swung over, laid down, swung back; once round when it is whole; ↶ gives it back; taken, held, let go in the middle, the window dragged, the answer in full page, double-clicked)`);
  }

  // PLAIT (Dec 26: "suggest another new game we could create", and to the one put forward, Plait, "yes"): the board a worker makes is the one the page makes; two lists of crossings have one mark if and only if they are one plait, by Artin's own action on a free group, reckoned here; an end taken past others in front goes over every one of them, and behind
  // under; every step of a pull is the plait it began as, and the last has as few crossings as there can be, nearly always, and none when the ropes are straight; the par the fewest there is, by a plain search; a hand that always takes away the most crossings mostly misses the par past level 3; the plait read back off its picture is that
  // plait, lying still and all the way through a pull (so no rope goes through another), and at every crossing the rope in front is the one painted there; the ropes of a board all of different colours; a finger along the beads or below them goes in front and above them behind, not flitting between; far off to any side the bead is at
  // home; from bare board nothing; the preview is what comes, three stars at par, two for one more; ↶ gives the plait back; a pull goes on when let go from where it had come to, back when slid home, and from one move to another by way of the plait as it was; everything comes to rest; a board no one plays comes to its answer; and far off every board is tied (Dec 26, "the board are not being tied into knots at the horizon"). Then with a
  // real mouse: a bead taken, past others in front, behind, home again and let go, nothing; the answer in full page; Z; a double click on a bead, no move; a drag from the bare board, the view.
  {
    current = 'plait'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'plait'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 3], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = { bad: [] }; let sd = 29; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.tied = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.W.length > 2 && P.S.w.W === P.S.w.X.W); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 10 }, (_, i) => C.board(900 + i, 1 + i % 4));
      // (its own plaits: where each of n letters goes, a word apiece, after Artin; its own moves; and all the plaits so many moves make)
      const red = L => { const o = []; for (const v of L) if (o.length && o[o.length - 1] === -v) o.pop(); else o.push(v); return o; }, inv = L => L.map(v => -v).reverse(), none = n => Array.from({ length: n }, (_, i) => [i + 1]), key = S => S.map(w => w.join()).join(';'), art = (n, W, S = none(n)) => W.reduce((S, g) => { const i = Math.abs(g) - 1, Q = S.slice(), a = S[i], b = S[i + 1]; if (g > 0){ Q[i] = red([...a, ...b, ...inv(a)]); Q[i + 1] = a; } else { Q[i] = b; Q[i + 1] = red([...inv(b), ...a, ...b]); } return Q; }, S);
      const past = ([i, j, f]) => { const o = []; for (let k = i; k !== j; k += Math.sign(j - i)) o.push(j > i ? (f ? 1 : -1) * (k + 1) : (f ? -1 : 1) * k); return o; }, all = n => { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) o.push([i, j, 0], [i, j, 1]); return o; };
      const BALL = {}, ball = (n, d) => { const k = n + '/' + d; if (BALL[k]) return BALL[k]; let L = [none(n)]; const H = new Set([key(L[0])]); for (let i = 0; i < d; i++){ const N = []; for (const S of L) for (const m of all(n)){ const Q = art(n, past(m), S), k = key(Q); if (!H.has(k)){ H.add(k); N.push(Q); } } L = N; } return BALL[k] = H; };
      out.marks = 0; for (const n of [3, 4, 5]){ const M = new Map(), N = new Map(); for (let z = 0; z < 2500; z++){ const W = Array.from({ length: 1 + Math.floor(R() * 7) }, () => pick([1, -1]) * (1 + Math.floor(R() * (n - 1)))), a = key(art(n, W)), b = C.mark(n, W).join(); if (M.has(a) && M.get(a) !== b || N.has(b) && N.get(b) !== a) bad('marks'); M.set(a, b); N.set(b, a); out.marks++; } for (const m of all(n)) if (C.adds(m).join() !== past(m).join()) bad('past'); }
      out.kinds = B.map(X => X.n + '/' + X.W.length + '/' + X.par); for (const X of [...B, ...more]){ if (X.easy || X.way.length !== X.par || !D.LV[X.lv - 1].of.some(([n, d]) => n === X.n && d === X.par) || new Set(X.W.flatMap(g => [Math.abs(g)])).size !== X.n - 1) bad('fit'); if (key(X.way.reduce((S, m) => art(X.n, past(m), S), art(X.n, X.W))) !== key(none(X.n))) bad('answer'); }
      out.pars = more.map(X => X.par + (ball(X.n, X.par - 1).has(key(art(X.n, X.W))) ? '!' : '')).join('');
      // (pulls: every step the same plait, one thing done at a time; and the fewest crossings, by a search over crossings)
      const FEW = {}; for (const [n, d] of [[3, 9], [4, 6], [5, 5]]){ let L = [none(n)]; const H = FEW[n] = new Map([[key(L[0]), 0]]); for (let i = 1; i <= d; i++){ const N = []; for (const S of L) for (let g = 1; g < n; g++) for (const e of [g, -g]){ const Q = art(n, [e], S), k = key(Q); if (!H.has(k)){ H.set(k, i); N.push(Q); } } L = N; } }
      const read = S => { const E = D.laps(S, 0.07).filter(l => !l[6]).sort((x, y) => x[4] - y[4]), at = Array.from({ length: S.n }, (_, i) => i), W = []; for (const [up, un, , , , ok] of E){ const i = at.indexOf(up), j = at.indexOf(un); if (!ok || Math.abs(i - j) !== 1) return null; const k = Math.min(i, j); W.push(i < j ? k + 1 : -k - 1); [at[k], at[k + 1]] = [at[k + 1], at[k]]; } return W; };
      out.steps = 0; out.least = 0; out.more = 0; out.seen = 0; for (let z = 0; z < 60; z++){ const n = 3 + z % 3; let W = []; for (let q = 0; q < 5; q++){ const m = pick(all(n)), F = D.filmOf({ films: new Map() }, W, m), want = key(art(n, past(m), art(n, W))); F.L.forEach((V, i) => { if (i){ out.steps++; if (key(art(n, V)) !== want) bad('step'); if (i > 1 && V.length !== F.L[i - 1].length && V.length !== F.L[i - 1].length - 2) bad('jump'); }
            const is = u => u && key(art(n, u)) === (i ? want : key(art(n, V))); if (!is(read(D.lay(n, V)))) bad('picture'); out.seen++; if (i && i < F.L.length - 1) for (const f of [0.07, 0.24, 0.41, 0.55, 0.72, 0.93]){ out.seen++; if (!is(read(D.between(n, V, F.L[i + 1], f)))) bad('through'); } }); W = F.to; const few = FEW[n].get(want); if (few != null) if (few === W.length) out.least++; else out.more++; } }
      // (the colour painted where two ropes cross)
      { const n = 640, cv = document.createElement('canvas'); cv.width = cv.height = n; const S = { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: 'f' }; out.fronts = 0; for (const X of [...B, ...more]){ const w = D.worldOf(X); D.paint(S, w, 0); const ink = D.inks(X); if (new Set(ink).size !== X.n) bad('inks'); const L = D.lay(X.n, X.W), E = D.laps(L, 0.07).filter(l => !l[6]).sort((x, y) => x[4] - y[4]);
          for (const [up, un, , , y] of E){ const i = Math.floor(y), x = L.X[up][i] + (L.X[up][i + 1] - L.X[up][i]) * (y - i), d = S.ctx.getImageData(Math.round(x * n) - 3, Math.round((D.TOP + (D.ROW - D.TOP) * y / D.M) * n) - 3, 7, 7).data, of = r => { let k = 0; const L = D.COLORS[ink[r]].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); for (let i = 0; i < d.length; i += 4) if (L.some(c => c.every((v, j) => Math.abs(v - d[i + j]) < 9))) k++; return k; }, k = of(up), l = of(un); out.fronts++; if (k < 25 || l > 3) bad('front'); } } }   // (of 49 dots there, those in one rope's colours and in the other's)
      const most = X => { let W = X.W; for (let k = 0; k < X.par; k++){ const L = all(X.n).map(m => C.tight([...W, ...past(m)], true)), b = Math.min(...L.map(q => q.length)); W = pick(L.filter(q => q.length === b)); if (!b) return true; } return false; }; out.most = 0; for (let i = 0; i < 40; i++) if (most(C.board(1300 + i, 4 + i % 2))) out.most++;
      // (a finger: every way there is to go)
      { const X = B[4], w = D.worldOf(X), P = i => D.place(i, X.n), Y = D.ROW, at = m => Array.isArray(m) ? m.join() : m && 'home ' + m.i; for (const q of [[P(1), 0.4], [P(1), 0.62], [0.5, 0.97], [P(2), 0.09], [0.03, Y]]) if (D.find(w, q, true)) bad('bare'); for (let i = 0; i < X.n; i++) for (let j = 0; j < X.n; j++) for (const f of [1, 0]){ if (at(D.find(w, [P(i), Y + 0.01], true)) !== 'home ' + i) bad('take'); const m = D.find(w, [P(j) + 0.02, f ? Y + 0.09 : Y - 0.09], false); if (at(m) !== (i === j ? 'home ' + i : [i, j, f].join())) bad('way'); }
        D.find(w, [P(0), Y], true); const go = v => D.find(w, [P(2), v], false); if (go(Y)[2] !== 1 || go(Y - 0.045)[2] !== 1 || go(Y - 0.06)[2] !== 0 || go(Y - 0.035)[2] !== 0 || go(Y - 0.01)[2] !== 1) bad('flits'); for (const q of [[P(2), 0.4], [P(2), 1.2], [1.2, Y], [-0.2, Y]]) if (at(D.find(w, q, false)) !== 'home 0') bad('off'); }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.W.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(); D.onto(w, null); D.play(g, m); same = same && w.W.join() === want; D.rest(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.W.join() === first && g.state === 'play' && !w.made; });
      // (a pull under a hand: on its way, let go and gone on with; slid home; from one move to another; and everything at rest at last)
      { const X = B[3], m = X.way[0], g = test(X), w = g.W, o = [], till = () => { for (let i = 0; i < 400 && D.chase(w, clock()); i++){ wait(0.005); D.run(w, clock(), true); } return !D.chase(w, clock()); }; D.onto(w, m); wait(0.12); D.run(w, clock(), true); const s = w.s; o.push(s > 0.2 && s < w.film.L.length - 1.01); D.onto(w, null); D.play(g, m); o.push(w.s >= s && w.film.to === w.W && w.go.b === w.film.L.length - 1, till() && !w.film && D.chase(w, clock()) === false);
        D.undo(g, true); o.push(w.s > 0 && till() && !w.film && w.W.join() === X.W.join()); D.onto(w, m); wait(0.15); D.run(w, clock(), true); D.onto(w, { i: m[0], f: 1 }); o.push(w.go.b === 0 && !w.next, till() && !w.film); const u = all(X.n).find(q => q[0] === m[0] && q[1] !== m[1]); D.onto(w, m); till(); D.onto(w, u); o.push(w.film.m.join() === m.join() && w.go.b === 0 && w.then.m.join() === u.join(), till() && w.film.m.join() === u.join() && w.s === w.film.L.length - 1); out.pull = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } }
        if (o){ o.w = D.worldOf(X); for (let i = 0; i < 400 && o.w.made < X.par; i++){ D.stepIdle(o, late); wait(0.002); } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, D.over(o.w) === 'done'] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? 'home ' + h.i : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return { way: X.way, par: X.par, n: X.n, W: X.W, x: Array.from({ length: X.n }, (_, i) => D.place(i, X.n)), row: D.ROW }; }, at), M = page.mouse;
    const pix = (u, v) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v]);
    const one = X.way.find(m => Math.abs(m[0] - m[1]) > 1) || X.way[0], [i0, j0] = one, bead = i => pix(X.x[i], X.row + 0.01), along = async (i, j, f) => { const v = f ? X.row + 0.05 : X.row - 0.09; await M.move(...await pix(X.x[i], v), { steps: 2 }); await M.move(...await pix(X.x[j], v), { steps: 6 }); };
    await M.move(...await bead(i0)); await M.down(); await drawn(page, 700); const taken = await state(); await along(i0, j0, 1); await drawn(page, 400); const front = await state(); await along(j0, j0, 0); await drawn(page, 400); const behind = await state(); await along(j0, i0, 1); await drawn(page, 400); const home = await state(); await M.up(); await drawn(page, 500); const away = await state();
    await M.dblclick(...await bead(i0)); await drawn(page, 2000); const twice = await state();
    const act = async m => { await M.move(...await bead(m[0])); await M.down(); await along(...m); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 1200); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1000); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix(0.5, 0.6); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = taken.on === 'home ' + i0 && taken.held && !taken.next && !taken.made && front.on === run([i0, j0, 1]) && front.next && behind.on === run([i0, j0, 0]) && behind.next && home.on === 'home ' + i0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.tied && p.worker && !p.bad.length && p.marks === 7500 && !/!/.test(p.pars) && p.steps > 400 && p.least > 100 && p.more <= 2 && p.seen > 1000 && p.fronts > 60 && p.most <= 16 && p.play.every(Boolean) && p.pull.length === 8 && p.pull.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, front, behind, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Plait (${p.kinds.join(', ')} ropes/crossings/moves by level, the worker's board the page's own; ${p.marks} lists of crossings told apart as Artin does; ${p.pars.length} pars the fewest by a plain search; ${p.steps} steps of a pull each the same plait, the fewest crossings at the end of ${p.least} of ${p.least + p.more}; the plait read back off ${p.seen} pictures of it, still and on the way, and ${p.fronts} crossings with the front rope in front; a hand that takes away the most makes ${p.most} of 40; the preview what came, ↶ gives it back; taken, in front, behind, home, the answer in full page, double-clicked)`);
  }

  // MOBILE (Dec 26: "suggest another new game we could create", and to the one put forward, Mobile, "yes"): the board a worker makes is the one the page makes; each has the beams, discs and par its level says, no beam level at first, and an answer that goes from free ring to free ring and is level at its end and not before; which way each
  // beam leans, reckoned here from where the picture has the rings and strings (weight times how far out), a beam with nothing on it tipped right over; the par the fewest there is, by a plain search of moves; a hand that always makes the beams lean least mostly misses it; however the discs are hung, on every kind of mobile the levels
  // have, none leaves the board or lies over another; as many holes in a disc as it weighs, counted in the picture, its face as large as its weight, a beam gold when it is level and only then; it swings past where it will rest, and is at rest within three seconds; a finger that goes to a ring has that ring, and what it has never changes
  // while it is still; far off any it has the disc's own, and from bare wall nothing; the preview is what comes, three stars at par, two for one more; ↶ gives the board back; let go of a move the mobile goes on from as it leans just then; a board no one plays comes to its answer; and far off every one hangs askew. Then with a real mouse: a
  // disc taken, on one ring, on another, home again and let go, nothing; the answer in full page; Z; a double click on a disc, no move; a drag from the bare wall, the view.
  {
    current = 'mobile'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'mobile'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.askew = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 20 }, (_, i) => C.board(900 + i, 1 + i % 5));
      // (its own balance: from the picture with every beam level, how far each disc and each lower beam's string is to the side of the string that holds the beam it is on)
      const put = (S, m) => S.map((r, i) => i === m[0] ? m[1] : r), all = (X, S) => { const o = []; for (let i = 0; i < S.length; i++) for (let r = 0; r < X.R.length; r++) if (!S.includes(r)) o.push([i, r]); return o; }, scales = X => { const H = D.hang(X, X.B.map(() => 0)), arm = X.R.map(([b], r) => H.rings[r][0] - H.at[b][0]), up = X.B.map(([q], b) => b ? H.at[b][0] - H.at[q][0] : 0), n = X.B.length; return S => { const w = new Float64Array(n), t = new Float64Array(n), o = []; for (let i = 0; i < S.length; i++){ const b = X.R[S[i]][0]; w[b] += X.W[i]; t[b] += X.W[i] * arm[S[i]]; } for (let b = n - 1; b; b--){ w[X.B[b][0]] += w[b]; t[X.B[b][0]] += w[b] * up[b]; } for (let b = 0; b < n; b++) o.push(!w[b] ? 9 : Math.abs(t[b]) < 1e-9 ? 0 : Math.sign(t[b])); return o; }; };
      const flat = o => o.every(v => !v), strewn = X => { const f = X.R.map((_, i) => i); return X.W.map(() => f.splice(Math.floor(R() * f.length), 1)[0]); };
      out.kinds = B.map(X => X.B.length + '/' + X.W.length + '/' + X.par); out.leans = 0; for (const X of [...B, ...more]){ const see = scales(X); if (X.easy || X.way.length !== X.par || !D.LV[X.lv - 1].of.some(([b, n, d]) => b === X.B.length && n === X.W.length && d === X.par) || X.W.some(w => w < 1 || w > 6) || X.B.some(([, , lo, hi]) => lo >= 0 || hi <= 0)) bad('fit');
        if (see(X.S).some(v => !v)) bad('levelled'); let S = X.S; X.way.forEach((m, k) => { if (S.includes(m[1]) || flat(see(S))) bad('answer'); S = put(S, m); }); if (!flat(see(S))) bad('answer');
        for (let z = 0; z < 120; z++){ const S = z ? strewn(X) : X.S, a = C.leans(X, S), t = see(S); out.leans++; if (a.some((v, b) => t[b] === 9 ? Math.abs(v) < C.LEAN - 1e-9 : Math.sign(v) !== t[b] || t[b] && Math.abs(v) < 0.04 || Math.abs(v) > C.LEAN + 1e-9) || C.level(X, S) !== flat(t)) bad('leans'); } }
      { const can = (X, see, S, d) => { if (!d) return flat(see(S)); for (const m of all(X, S)) if (can(X, see, put(S, m), d - 1)) return true; return false; }; out.pars = ''; for (const X of [...more.slice(0, 10), ...B]){ const see = scales(X); let d = 0; while (d < Math.min(X.par, 4) && !can(X, see, X.S, d)) d++; out.pars += X.par + (d < Math.min(X.par, 4) ? '!' : ''); } }
      out.least = 0; for (let i = 0; i < 40; i++){ const X = C.board(1300 + i, 2 + i % 4); let S = X.S; for (let k = 0; k < X.par && !C.level(X, S); k++){ let b = 99, L = []; for (const m of all(X, S)){ const Q = put(S, m), v = C.leans(X, Q).reduce((s, a) => s + Math.abs(a), 0); if (v < b - 1e-9){ b = v; L = []; } if (v < b + 1e-9) L.push(Q); } S = pick(L); } if (C.level(X, S)) out.least++; }
      // (two discs alike, as far out on either side of the first beam and nothing on those below: all in balance, but the bare ones hang tipped and it is not done)
      out.bare = 0; C.KINDS.flat().forEach(B => { const R = C.ringsOf(B), r = R.findIndex(([b, p]) => !b && p < 0 && R.some(([c, q]) => !c && q === -p)); if (B.length < 2 || r < 0) return; const X = { B, R, W: [3, 3] }, S = [r, R.findIndex(([c, q]) => !c && q === -R[r][1])], a = C.leans(X, S); out.bare++; if (C.level(X, S) || a[0] || a.slice(1).some(v => Math.abs(v) !== C.LEAN)) bad('bare beam'); });
      // (room: of every kind, either way round, the discs hung anyhow)
      out.hung = 0; C.KINDS.forEach((KS, k) => KS.forEach(K0 => [K0, C.turned(K0)].forEach(B => { const Q = { B, R: C.ringsOf(B) }; for (let z = 0; z < 250; z++){ out.hung++; const X = { ...Q, W: Array.from({ length: k + 3 }, () => 1 + Math.floor(R() * 6)) }, S = strewn(X), H = D.hang(X, C.leans(X, S)), P = S.map((r, i) => [...D.under(X, H, i, r), D.size(X.W[i])]); P.forEach(([x, y, r], i) => { if (x - r < 0.02 || x + r > 0.98 || y - r < D.CEIL || y + r > 0.96) bad('off the board'); for (let j = 0; j < i; j++) if (Math.hypot(P[j][0] - x, P[j][1] - y) < r + P[j][2] - 0.009) bad('over another'); H.rings.forEach(([u, v], q) => { if (q !== S[i] && Math.hypot(u - x, v - y) < r + 0.012) bad('over a ring'); }); }); } })));
      // (the picture: the holes of each disc counted, its colour, its size, and the gold)
      { const n = 900, cv = document.createElement('canvas'); cv.width = cv.height = n; const S = { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: 'f' }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), like = (d, k, c, t) => Math.abs(d[k] - c[0]) + Math.abs(d[k + 1] - c[1]) + Math.abs(d[k + 2] - c[2]) < t; out.holes = 0; if (Math.abs(D.size(4) - 2 * D.size(1)) > 1e-9 || Math.abs(D.size(6) / D.size(1) - Math.sqrt(6)) > 1e-9) bad('size');
        for (const X of [...B, ...more.slice(0, 10)]) for (const done of [false, true]){ const w = D.worldOf(X); if (done) for (const m of X.way){ D.make(w, m, 0); D.settle(w); } D.paint(S, w, 0); const H = D.hang(X, w.a), a = C.leans(X, w.S); if (done !== a.every(v => !v)) bad('end');
          w.S.forEach((r, i) => { const [x, y] = D.under(X, H, i, r), e = Math.ceil(D.size(X.W[i]) * n), W = 2 * e, d = S.ctx.getImageData(Math.round(x * n) - e, Math.round(y * n) - e, W, W).data, own = rgb(D.COLORS[X.W[i]][0]); let blobs = 0, face = 0; const pale = k => like(d, 4 * k, [230, 237, 239], 60) && Math.hypot(k % W - e, Math.floor(k / W) - e) < e * 0.86, was = new Uint8Array(W * W); for (let k = 0; k < W * W; k++){ if (like(d, 4 * k, own, 150)) face++; if (was[k] || !pale(k)) continue; let size = 0; const L = [k]; was[k] = 1; while (L.length){ const q = L.pop(); size++; for (const s of [q - 1, q + 1, q - W, q + W]) if (s >= 0 && s < W * W && !was[s] && pale(s)){ was[s] = 1; L.push(s); } } if (size > 40) blobs++; } out.holes++; if (blobs !== X.W[i]) bad('holes'); if (face < 0.4 * Math.PI * e * e) bad('colour'); });
          const gold = H => X.B.map(([, , lo, hi], b) => { const P = []; for (let k = lo; k < hi; k++){ const [x, y] = H.tip(b, k + 0.5), d = S.ctx.getImageData(Math.round(x * n), Math.round(y * n), 1, 1).data; P.push(like(d, 0, [224, 162, 28], 60)); } return P.filter(Boolean).length / P.length; }); gold(H).forEach((g, b) => { if (a[b] ? g > 0 : g < 0.7) bad('gold'); });
          // (and on its way: one that only swings through level is not gold, nor one that will be level and is not yet)
          w.a = a.map(v => v ? 0 : 0.15); w.on = true; D.paint(S, w, 0); if (gold(D.hang(X, w.a)).some(g => g > 0)) bad('gold too soon'); } }
      // (a finger that goes to a ring, a little shaken, and then to where that has swung to; held still, and looked at again and again)
      { let n = 0, first = 0, then = 0, still = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), m = pick(all(X, X.S)), low = R() < 0.5, spot = H => low ? D.under(X, H, ...m) : [H.rings[m[1]][0], H.rings[m[1]][1] + 0.01], p0 = D.seen(w, 1e9)[m[0]].slice(0, 2), p1 = spot(D.hang(X, w.a)), t = D.find(w, p0, true); if (!t || t.i !== m[0]){ bad('take'); continue; } D.hold(w, t); const go = (a, b, n) => { let r = null; for (let k = 1; k <= n; k++){ const q = [0, 1].map(j => a[j] + (b[j] - a[j]) * k / n + (R() - 0.5) * 0.012); r = D.find(w, q, false); D.hold(w, r); for (let y = 0; y < 2; y++){ const f = D.find(w, q, false); if (JSON.stringify(f) !== JSON.stringify(r)) still++; D.hold(w, f); } } return Array.isArray(r) && r[0] === m[0] && r[1] === m[1]; };
          n++; if (go(p0, p1, 12)) first++; const now = () => spot(D.hang(X, C.leans(X, w.shown))), p2 = now(); go(p1, p2, 4); if (go(p2, now(), 3)) then++; for (const q of [[0.5, 1.3], [1.4, 0.4], [-0.4, 0.4]]){ const f = D.find(w, q, false); if (Array.isArray(f) || f.i !== m[0]) bad('far off'); D.hold(w, f); } } out.aim = [first / n, then / n, still]; const w = D.worldOf(B[4]); for (const q of [[0.03, 0.5], [0.5, 0.97], [0.97, 0.9]]) if (D.find(w, q, true)) bad('bare'); }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.S.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(), seen = w.to.join(); D.onto(w, null); same = same && w.to.join() === C.leans(X, w.S).join(); D.play(g, m); same = same && w.S.join() === want && w.to.join() === seen; D.settle(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S.join() === first && g.state === 'play' && !w.made; });
      // (swinging, by a clock of its own: past its rest and back, never far, at rest in time, the same however often it is looked at; and a move let go of goes on from as it leans)
      { const o = []; for (const X of B){ const end = [1 / 60, 1 / 15].map(dt => { const w = D.worldOf(X); D.make(w, X.way[0], 50); const a0 = w.a.slice(), to = w.to; let t = 50, over = !to.some((v, b) => Math.abs(v - a0[b]) > 0.05), most = 0; while (w.on && t < 60){ t += dt; D.run(w, t); w.a.forEach((a, b) => { most = Math.max(most, Math.abs(a)); if (Math.abs(to[b] - a0[b]) > 0.05 && (a - to[b]) * Math.sign(to[b] - a0[b]) > 0.004) over = true; }); } return [over, most < 0.42, t - 50 < 3, w.a.join() === to.join(), !w.fly.size]; }); o.push(end.flat().every(Boolean)); }
        const X = B[2], g = test(X), w = g.W, m = X.way[0]; D.onto(w, m); wait(0.1); D.run(w, clock(), true); const a = w.a.slice(); D.onto(w, null); D.play(g, m); o.push(w.on && w.a.every((v, b) => Math.abs(v - a[b]) < 0.03) && a.some((v, b) => Math.abs(v - w.to[b]) > 0.002)); D.undo(g, true); o.push(w.on && w.S === X.S && w.to.join() === C.leans(X, X.S).join()); out.swing = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par){ won++; late = t; } } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? 'home ' + h.i : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => window.getFieldApp()._debug.gameAt(c, r).W.X, at), M = page.mouse;
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const disc = i => page.evaluate(([[c, r], i]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, r).W; return D.under(w.X, D.hang(w.X, D.C.leans(w.X, w.shown)), i, w.shown[i]).slice(0, 2); }, [at, i]), ring = r => page.evaluate(([[c, q], r]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, q).W, [x, y] = D.hang(w.X, D.C.leans(w.X, w.shown)).rings[r]; return [x, y + 0.015]; }, [at, r]);
    const to = async r => { for (let k = 0; k < 3; k++){ await M.move(...await pix(await ring(r)), { steps: k ? 2 : 6 }); await drawn(page, 60); } }, [i0, r0] = X.way[0], r1 = X.R.findIndex((_, r) => r !== r0 && !X.S.includes(r));
    await M.move(...await pix(await disc(i0))); await M.down(); await drawn(page, 700); const taken = await state(); await to(r0); await drawn(page, 400); const one = await state(); await to(r1); await drawn(page, 400); const other = await state(); await to(X.S[i0]); await drawn(page, 400); const home = await state(); await M.up(); await drawn(page, 500); const away = await state();
    await M.dblclick(...await pix(await disc(i0))); await drawn(page, 2000); const twice = await state();
    const act = async m => { await M.move(...await pix(await disc(m[0]))); await M.down(); await drawn(page, 60); await to(m[1]); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 1600); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1600); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.5, 0.9]); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = taken.on === 'home ' + i0 && taken.held && !taken.next && !taken.made && one.on === run([i0, r0]) && one.next && other.on === run([i0, r1]) && other.next && home.on === 'home ' + i0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.askew && p.worker && !p.bad.length && p.leans === 3000 && p.pars.length === 15 && p.least <= 4 && p.bare > 4 && p.hung === 6000 && p.holes > 120 && p.aim[0] > 0.94 && p.aim[1] > 0.985 && !p.aim[2] && p.play.every(Boolean) && p.swing.length === 7 && p.swing.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, one, other, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Mobile (${p.kinds.join(', ')} beams/discs/moves by level, the worker's board the page's own; ${p.leans} hangings lean as weights and arms measured in the picture have it; ${p.pars.length} pars the fewest by a plain search; a hand that makes the beams lean least makes ${p.least} of 40; ${p.hung} hangings with nothing in the way of anything; the holes of ${p.holes} discs counted; a finger on the ring it goes to ${(100 * p.aim[0]).toFixed(0)} times in 100 at once and ${(100 * p.aim[1]).toFixed(0)} when it follows, never changing while it is still; the preview what came, ↶ gives it back; taken, on two rings, home, the answer in full page, double-clicked)`);
  }

  // CATNAP (Dec 26: "suggest another new game we could create", and to the one put forward, Catnap, "yes"): the board a worker makes is the one the page makes; each has the lamps, posts, cats, flowers and par its level says, and an answer that goes from free hole to free hole and has all of them right at its end and not before; what is
  // dark, by straight lines from the lamps that a post stands in or not, for posts anyhow; nothing on the edge of a shadow, whatever post is in whatever hole; the par the fewest there is, by a plain search of moves; a hand that always puts the most right misses it often, and so does one that puts one cat after another to sleep; the picture: the floor light, half dark and dark where lines of sight have it so, a cat's eyes
  // open in the light and shut in the dark, a flower's heart seen only when it is open; a post right on a lamp darkens no more than one next to it; a finger that goes to a hole has it, never another while it is still, and its own over a hole that is taken or off them all, and from bare floor nothing; the preview is what comes, three stars at par, two for one more; ↶ gives
  // the board back; a post glides, is there in a quarter of a second and all at rest in a second, and goes on from where it is when let go; a board no one plays comes to its answer; far off every one is as at first; and no two games' pictures go by the same name. Then with a real mouse: a post taken, over one hole, over another, home again and let go, nothing; the
  // answer in full page; Z; a double click on a post, no move; a drag from the bare floor, the view.
  {
    current = 'catnap'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'catnap'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, H = C.HOLES, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 20 }, (_, i) => C.board(900 + i, 1 + i % 5));
      { const all = window.FIELD_APPS.flatMap(a => Object.keys(a.itemGeometries || {}).filter(k => /Bead$/.test(k))); out.names = [all.length, new Set(all).size]; }
      // (its own sight: which lamps are seen from a spot, a straight line to each that no post stands in; the posts as [x, y, r])
      const RAD = [0.034, 0.05], stops = (l, q, [x, y, r]) => { const u = q[0] - l[0], v = q[1] - l[1], t = Math.max(0, Math.min(1, ((x - l[0]) * u + (y - l[1]) * v) / (u * u + v * v))); return Math.hypot(l[0] + t * u - x, l[1] + t * v - y) < r; }, posts = (X, S) => S.map((h, i) => [...H[h], RAD[X.K[i]]]), lamps = (X, P, q) => X.L.filter(l => !P.some(p => stops(l, q, p))).length, right = (X, S) => { const P = posts(X, S); return X.Q.map((q, i) => (lamps(X, P, q) > 0) === (i >= X.c)); };
      const put = (S, m) => S.map((h, i) => i === m[0] ? m[1] : h), all = (X, S) => { const o = []; for (let i = 0; i < S.length; i++) for (let h = 0; h < H.length; h++) if (!S.includes(h)) o.push([i, h]); return o; }, strewn = X => { const f = H.map((_, i) => i); return X.K.map(() => f.splice(Math.floor(R() * f.length), 1)[0]); };
      out.kinds = B.map(X => X.L.length + '/' + X.K.length + '/' + X.c + '+' + (X.Q.length - X.c) + '/' + X.par); out.looks = 0; for (const X of [...B, ...more]){ if (X.easy || X.way.length !== X.par || !D.LV[X.lv - 1].of.some(([l, thin, stout, c, f, d]) => l === X.L.length && thin === X.K.filter(k => !k).length && stout === X.K.filter(k => k).length && c === X.c && f === X.Q.length - c && d === X.par)) bad('fit');
        let S = X.S; X.way.forEach(m => { if (S.includes(m[1]) || right(X, S).every(Boolean)) bad('answer'); S = put(S, m); }); if (!right(X, S).every(Boolean)) bad('answer'); const w = D.worldOf(X); for (let z = 0; z < 60; z++){ const S = z ? strewn(X) : X.S, d = D.wrongIn(w, S), t = right(X, S); out.looks++; if (t.some((v, i) => v === !!(d >> i & 1))) bad('dark'); }
        X.Q.forEach(q => { for (const l of X.L) for (const [x, y] of H) for (const r of RAD){ const s = stops(l, q, [x, y, r]); for (let k = 0; k < 8; k++) if (stops(l, [q[0] + 0.019 * Math.cos(k * Math.PI / 4), q[1] + 0.019 * Math.sin(k * Math.PI / 4)], [x, y, r]) !== s) bad('on an edge'); } }); }
      { out.pars = ''; for (const X of [...more.slice(0, 10), ...B]){ const w = D.worldOf(X), key = S => { const o = [[], []]; S.forEach((h, i) => o[X.K[i]].push(h)); return o.map(a => a.sort((x, y) => x - y).join('.')).join('|'); }; let L = [X.S], less = false; const was = new Set([key(X.S)]); for (let d = 1; d < Math.min(X.par, 4) && !less; d++){ const N = []; for (const S of L) for (const m of all(X, S)){ const Q = put(S, m), k = key(Q); if (was.has(k)) continue; was.add(k); if (!D.wrongIn(w, Q)) less = true; if (d < Math.min(X.par, 4) - 1) N.push(Q); } L = N; } out.pars += X.par + (less ? '!' : ''); } }
      if (C.cost([0, 1], [3, 4], [4, 3]) !== 3 || C.cost([0, 1], [3, 4], [4, 9]) !== 2 || C.cost([1, 1], [3, 4], [4, 3]) !== 0 || C.cost([0, 0, 1, 1], [1, 2, 3, 4], [3, 4, 1, 2]) !== 5) bad('swap');   // (posts that want each other's holes: one must first go out of the way)
      out.hands = [0, 0]; for (let i = 0; i < 120; i++) for (const lv of [1, 2, 3]){ const X = C.board(1300 + i, lv); if (X.way.length !== X.par) bad('par'); if (lv === 1) continue; const w = D.worldOf(X); if (lv === 3){ const W = C.ways(w.M, X.K, X.L.length, (1 << X.c) - 1).filter(v => v[1] === (1 << X.c) - 1); if (C.careful(m => C.ways(w.M, X.K, X.L.length, m), X.K, X.c, W, X.S, X.par, R)) out.hands[1]++; continue; }
        let S = X.S; for (let k = 0; k < X.par; k++){ let b = 99, L = []; for (const m of all(X, S)){ const Q = put(S, m), v = C.bits(D.wrongIn(w, Q)); if (v < b){ b = v; L = []; } if (v === b) L.push(Q); } S = pick(L); } if (!D.wrongIn(w, S)) out.hands[0]++; }
      // (the picture: the floor looked at in many spots away from all that stands or lies on it and from every edge; then the eyes and the hearts)
      { const n = 900, cv = document.createElement('canvas'); cv.width = cv.height = n; const S = { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: 'f' }, look = (x, y, r) => S.ctx.getImageData(Math.round((x - r) * n), Math.round((y - r) * n), Math.max(1, Math.round(2 * r * n)), Math.max(1, Math.round(2 * r * n))).data, like = (d, c, t) => { let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < t) k++; return k; }; out.spots = [0, 0, 0]; out.faces = 0;
        for (const X of [...B, ...more.slice(0, 10)]) for (const done of [false, true]){ const w = D.worldOf(X); if (done) for (const m of X.way){ D.make(w, m, 0); D.settle(w); } D.paint(S, w, 0); const P = posts(X, w.S); for (let z = 0; z < 130; z++){ const q = [0.03 + 0.94 * R(), 0.06 + 0.88 * R()]; if ([...X.L, ...X.Q, ...H].some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.085)) continue; const k = lamps(X, P, q); if ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].some(([a, b]) => lamps(X, P, [q[0] + 0.008 * a, q[1] + 0.008 * b]) !== k)) continue;
            const d = look(...q, 0.0011), lum = (d[0] + d[1] + d[2]) / 3, kind = !k ? 0 : k < X.L.length ? 1 : 2; out.spots[kind]++; if (kind === 2 ? lum < 175 : kind ? lum < 100 || lum > 170 : lum > 85) bad('floor ' + kind); }
          const t = right(X, w.S); X.Q.forEach(([x, y], i) => { const d = look(x, y, 0.024), lit = t[i] === (i >= X.c); out.faces++; if (i < X.c ? like(d, [246, 255, 168], 60) > 40 !== lit : like(d, [255, 206, 58], 50) > 200 !== lit) bad(i < X.c ? 'eyes' : 'heart'); }); P.forEach(([x, y, r]) => { const d = look(x, y, r * 0.68); if (like(d, [107, 166, 194], 60) < 0.35 * d.length / 4) bad('post'); }); }
        const X = B[2], l = X.L[0]; for (const e of [0, 0.003, 0.02, 0.068]){ const path = D.shadows(X, l, [[l[0] + e, l[1] + e / 3]], 1); let k = 0; for (let i = 0; i < 400; i++) if (S.ctx.isPointInPath(path, (i % 20 + 0.5) / 20, (Math.floor(i / 20) + 0.5) / 20)) k++; if (k > 240 || k < 5) bad('lamp hidden'); } S.ctx.setTransform(1, 0, 0, 1, 0, 0); }
      // (a finger that goes to a hole, a little shaken, and is then still and looked at again and again)
      { let n = 0, first = 0, still = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), m = pick(all(X, X.S)), p0 = H[X.S[m[0]]], q0 = [p0[0] + (R() - 0.5) * 0.06, p0[1] + (R() - 0.5) * 0.06], a = 2 * Math.PI * R(), p1 = [H[m[1]][0] + 0.06 * R() * Math.cos(a), H[m[1]][1] + 0.06 * R() * Math.sin(a)], t = D.find(w, q0, true); if (!t || t.i !== m[0]){ bad('take'); continue; } D.hold(w, t); let f = null; for (let k = 1; k <= 12; k++){ const q = [0, 1].map(j => q0[j] + (p1[j] - q0[j]) * k / 12 + (R() - 0.5) * 0.012); f = D.find(w, q, false); D.hold(w, f); for (let y = 0; y < 2; y++) if (JSON.stringify(D.find(w, q, false)) !== JSON.stringify(f)) still++; }
          n++; if (Array.isArray(f) && f[0] === m[0] && f[1] === m[1]) first++; for (const q of [H[pick(X.S.filter((_, i) => i !== m[0]))], [0.5, 1.2], [-0.3, 0.4]]){ const f = D.find(w, q, false); if (Array.isArray(f) || f.i !== m[0]) bad('not home'); D.find(w, H[m[1]], false); } } out.aim = [first / n, still]; const X = B[4], w = D.worldOf(X); for (let k = 0; k < 200; k++){ const q = [R(), R()], d = Math.min(...X.S.map((h, i) => Math.hypot(H[h][0] - q[0], H[h][1] - q[1]) - RAD[X.K[i]])); if (d > 0.045 && D.find(w, q, true)) bad('bare'); if (d < 0 && !D.find(w, q, true)) bad('take'); } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.S.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(), seen = w.marks; D.onto(w, null); same = same && w.shown.join() === w.S.join() && w.marks === D.darkIn(w, w.S); D.play(g, m); same = same && w.S.join() === want && w.marks === seen && w.shown.join() === want; D.settle(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S.join() === first && g.state === 'play' && !w.made; });
      // (on its way, by a clock of its own: no leaps, there and at rest in time, the cats and flowers with it; and a move let go of goes on from where it is)
      { const o = []; for (const X of B){ const w = D.worldOf(X), m = X.way[0], from = H[X.S[m[0]]]; D.make(w, m, 50); let t = 50, last = from, leap = Math.hypot(H[m[1]][0] - from[0], H[m[1]][1] - from[1]), smooth = true, mid = false; while (w.on && t < 60){ t += 1 / 60; D.run(w, t); const q = D.seen(w, t)[m[0]], s = Math.hypot(q[0] - last[0], q[1] - last[1]); if (s > 0.3 * leap + 1e-9) smooth = false; if (s > 0.02 * leap) mid = true; last = q; } o.push(smooth && mid && t - 50 < 1 && last[0] === H[m[1]][0] && last[1] === H[m[1]][1] && w.mood.every((v, i) => v === (w.marks >> i & 1))); }
        const X = B[2], g = test(X), w = g.W, m = X.way[0]; D.onto(w, m); wait(0.08); const a = D.seen(w, clock())[m[0]]; D.onto(w, null); D.play(g, m); const b = D.seen(w, clock())[m[0]]; o.push(w.on && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.1 && Math.hypot(a[0] - H[X.S[m[0]]][0], a[1] - H[X.S[m[0]]][1]) > 0.01); D.undo(g, true); o.push(w.on && w.S === X.S && w.shown === X.S && w.marks === D.darkIn(w, X.S)); out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? 'home ' + h.i : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const [X, H] = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; return [D.gameAt(c, r).W.X, D.C.HOLES]; }, at), M = page.mouse;
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const hole = i => page.evaluate(([[c, r], i]) => window.getFieldApp()._debug.gameAt(c, r).W.shown[i], [at, i]), to = async h => { await M.move(...await pix(H[h]), { steps: 6 }); await drawn(page, 60); }, [i0, h0] = X.way[0], h1 = H.findIndex((_, h) => h !== h0 && !X.S.includes(h));
    await M.move(...await pix(H[X.S[i0]])); await M.down(); await drawn(page, 500); const taken = await state(); await to(h0); await drawn(page, 300); const one = await state(); await to(h1); await drawn(page, 300); const other = await state(); await to(X.S[i0]); await drawn(page, 300); const home = await state(); await M.up(); await drawn(page, 400); const away = await state();
    await M.dblclick(...await pix(H[X.S[i0]])); await drawn(page, 2000); const twice = await state();
    const act = async m => { await M.move(...await pix(H[await hole(m[0])])); await M.down(); await drawn(page, 60); await to(m[1]); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 700); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 700); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.5, 0.95]); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = taken.on === 'home ' + i0 && taken.held && !taken.next && !taken.made && one.on === run([i0, h0]) && one.next && other.on === run([i0, h1]) && other.next && home.on === 'home ' + i0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.names[0] > 6 && p.names[0] === p.names[1] && p.looks === 1500 && p.pars.length === 15 && p.hands[0] > 40 && p.hands[0] < 86 && p.hands[1] > 30 && p.hands[1] < 80 && p.spots.every(k => k > 60) && p.faces > 120 && p.aim[0] > 0.99 && !p.aim[1] && p.play.every(Boolean) && p.glide.length === 7 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, one, other, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Catnap (${p.kinds.join(', ')} lamps/posts/cats+flowers/moves by level, the worker's board the page's own; ${p.looks} standings dark where straight lines have it so, nothing on an edge; ${p.pars.length} pars the fewest by a plain search; of 120 boards a hand that puts the most right makes ${p.hands[0]} at level 2, one that puts one cat after another to sleep ${p.hands[1]} at level 3; the floor dark, half dark and light in ${p.spots.join(', ')} spots of the picture where it should be, ${p.faces} cats and flowers as the light has them; a finger in the hole it goes to ${(100 * p.aim[0]).toFixed(0)} times in 100, never changing while it is still; the preview what came, ↶ gives it back; taken, over two holes, home, the answer in full page, double-clicked)`);
  }

  // MEADOW (Dec 26: "suggest another new game we could create", and to the one put forward, Meadow, "yes"): the board a worker makes is the one the page makes; each has the pots, butterflies and par its level says, and an answer that goes from free hole to free hole and has all of them right at its end and not before; which butterflies are shut, by
  // the plain distances from their flowers to the pots, for pots anyhow; no two pots as near to a flower as each other; the par the fewest there is, by a plain search of moves, and the moves it takes where pots want each other's holes; the butterflies where they leave few answers, and a hand that always opens the most misses it often; the picture: every bed and flower the
  // colour of the pot nearest to it, on a pot's way too, wings spread on their own colour and shut on another, on a flower seen all round them; the beds share out the whole field; a field of a kind as light in a small picture as in a large one; a finger that goes to a hole has it, never another while it is still, and its own over a hole that is taken or off them all, and from
  // bare ground nothing; the preview is what comes, three stars at par, two for one more; ↶ gives the board back; a pot glides, is there in a quarter of a second and all at rest in a second, and goes on from where it is when let go; a board no one plays comes to its answer; and far off every one is as at first. Then with a real mouse, as Catnap.
  {
    current = 'meadow'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'meadow'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, H = C.HOLES, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 20 }, (_, i) => C.board(900 + i, 1 + i % 5));
      // (its own reckoning: the pot nearest to a spot, the pots where they are seen, and how much nearer than the next of another colour)
      const FL = C.FL, near = (P, K, q) => { const d = P.map((p, i) => [Math.hypot(p[0] - q[0], p[1] - q[1]), K[i]]).sort((a, b) => a[0] - b[0]), o = d.find(e => e[1] !== d[0][1]); return [d[0][1], o ? (o[0] - d[0][0]) / 2 : 1]; }, right = (X, S) => X.Q.map(([f, c]) => near(S.map(h => H[h]), X.K, FL[f])[0] === c);
      const put = (S, m) => S.map((h, i) => i === m[0] ? m[1] : h), all = (X, S) => { const o = []; for (let i = 0; i < S.length; i++) for (let h = 0; h < H.length; h++) if (!S.includes(h)) o.push([i, h]); return o; }, strewn = X => { const f = H.map((_, i) => i); return X.K.map(() => f.splice(Math.floor(R() * f.length), 1)[0]); };
      out.kinds = B.map(X => X.K.length + '/' + X.Q.length + '/' + X.par); out.looks = 0; for (const X of [...B, ...more]){ if (X.easy || X.way.length !== X.par || new Set(X.Q.map(q => q[0])).size !== X.Q.length || !X.K.every(k => X.Q.some(q => q[1] === k)) || !D.LV[X.lv - 1].of.some(([n, two, flies, par]) => n === X.K.length && n - two === new Set(X.K).size && flies === X.Q.length && par === X.par)) bad('fit');
        let S = X.S; X.way.forEach(m => { if (S.includes(m[1]) || right(X, S).every(Boolean)) bad('answer'); S = put(S, m); }); if (!right(X, S).every(Boolean)) bad('answer'); const w = D.worldOf(X); for (let z = 0; z < 60; z++){ const S = z ? strewn(X) : X.S, d = D.wrongIn(w, S), t = right(X, S); out.looks++; if (t.some((v, i) => v === !!(d >> i & 1))) bad('dark'); }
        X.Q.forEach(([f, c], i) => { const q = FL[f]; if (H.some(h => Math.hypot(h[0] - q[0], h[1] - q[1]) < 0.08) || q.some(v => v < 0.07 || v > 0.93) || X.Q.some(([g], j) => j !== i && Math.hypot(FL[g][0] - q[0], FL[g][1] - q[1]) < 0.12)) bad('seat'); }); }
      for (const q of FL){ const d = H.map(h => Math.hypot(h[0] - q[0], h[1] - q[1])).sort((a, b) => a - b); if (d.some((v, i) => i && v - d[i - 1] < 1e-6)) bad('as near'); }
      if (![...more.slice(0, 10), ...B].some(X => X.K.length > new Set(X.K).size)) bad('no twins');
      { out.pars = ''; for (const X of [...more.slice(0, 10), ...B]){ const w = D.worldOf(X), key = S => { const o = [[], [], [], []]; S.forEach((h, i) => o[X.K[i]].push(h)); return o.map(a => a.sort((x, y) => x - y).join('.')).join('|'); }; let L = [X.S], less = false; const was = new Set([key(X.S)]); for (let d = 1; d < Math.min(X.par, 4) && !less; d++){ const N = []; for (const S of L) for (const m of all(X, S)){ const Q = put(S, m), k = key(Q); if (was.has(k)) continue; was.add(k); if (!D.wrongIn(w, Q)) less = true; if (d < Math.min(X.par, 4) - 1) N.push(Q); } L = N; } out.pars += X.par + (less ? '!' : ''); } }
      if (C.cost([0, 1, 2], [3, 4, 5], [4, 5, 3]) !== 4 || C.cost([0, 1, 2, 3], [1, 2, 3, 4], [2, 1, 4, 3]) !== 6 || C.cost([0, 1, 2, 3], [1, 2, 3, 4], [2, 1, 4, 9]) !== 5 || C.cost([0, 0, 1], [3, 4, 5], [4, 3, 5]) !== 0 || C.cost([0, 0, 1], [3, 4, 5], [5, 3, 4]) !== 3) bad('swap');   // (pots that want each other's holes: of every lot of them one must first go out of the way)
      out.hand = 0; out.left = 0; for (let i = 0; i < 120; i++) for (const lv of [1, 2, 3]){ const X = C.board(1300 + i, lv); if (X.way.length !== X.par) bad('par'); if (lv === 2) out.left += X.n / 120; if (lv < 3) continue; const w = D.worldOf(X); let S = X.S; for (let k = 0; k < X.par; k++){ let b = 99, L = []; for (const m of all(X, S)){ const Q = put(S, m), v = C.bits(D.wrongIn(w, Q)); if (v < b){ b = v; L = []; } if (v === b) L.push(Q); } S = pick(L); } if (!D.wrongIn(w, S)) out.hand++; }
      // (the picture: the ground looked at in many spots away from the pots, the holes and the butterflies, from the line between two beds and from the hearts of the flowers: of the sixteen colours of beds and petals each has to be one of its own bed's; then the butterflies, by the ink of their wings to either side, and what is seen of the flower below)
      { const n = 900, sheet = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: n < 200 ? 'c' : 'f' }; }, S = sheet(n), look = (x, y, r, s = r) => S.ctx.getImageData(Math.round((x - r) * n), Math.round((y - s) * n), Math.max(1, Math.round(2 * r * n)), Math.max(1, Math.round(2 * s * n))).data, like = (d, c, t) => { let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < t) k++; return k; };
        const PETAL = [[226, 53, 59], [255, 208, 46], [79, 116, 247], [253, 253, 255]], BED = [[132, 83, 58], [143, 152, 53], [70, 117, 138], [139, 171, 135]], INK = [28, 31, 51]; out.spots = [0, 0, 0, 0]; out.faces = [0, 0];
        const field = (X, w, now, tag) => { D.paint(S, w, now); const P = D.seen(w, now); for (let z = 0; z < 130; z++){ const q = [0.03 + 0.94 * R(), 0.07 + 0.86 * R()], [k, far] = near(P, X.K, q); if (far < 0.05 || [...P, ...H].some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.075) || X.Q.some(([f]) => Math.hypot(FL[f][0] - q[0], FL[f][1] - q[1]) < 0.075) || FL.some(f => Math.hypot(f[0] - q[0], f[1] - q[1]) < 0.0125)) continue;
            const d = look(...q, 0.0006); let b = 1e9, o = -1; [...PETAL, ...BED].forEach((c, i) => { const e = Math.abs(d[0] - c[0]) + Math.abs(d[1] - c[1]) + Math.abs(d[2] - c[2]); if (e < b){ b = e; o = i % 4; } }); if (o === k) out.spots[k]++; else out.off = (out.off || 0) + 1; } };
        for (const X of [...B, ...more.slice(0, 10)]) for (const done of [false, true]){ const w = D.worldOf(X); if (done) for (const m of X.way){ D.make(w, m, 0); D.settle(w); } field(X, w, 0); const t = right(X, w.S), P = w.S.map(h => H[h]);
          X.Q.forEach(([f, c], i) => { const [x, y] = FL[f], ink = like(look(x + 0.033, y, 0.011, 0.04), INK, 40) + like(look(x - 0.033, y, 0.011, 0.04), INK, 40), k = near(P, X.K, FL[f])[0], petal = like(look(x, y, 0.06), PETAL[k], 50); out.petal = Math.min(out.petal || 1e9, petal); out.faces[+t[i]]++; if (ink > 60 !== t[i]) bad('wings'); if (petal < 3300) bad('flower'); }); P.forEach(([x, y], i) => { if (like(look(x, y, 0.028), PETAL[X.K[i]], 60) < 0.25 * (0.056 * n) ** 2) bad('pot'); }); }
        { const X = B[3], w = D.worldOf(X), m = X.way[0]; out.off0 = out.off || 0; D.make(w, m, 50); for (let t = 50; t < 50.099; t += 1 / 60) D.run(w, t); for (let z = 0; z < 4; z++) field(X, w, 50.1); }   // (half-way)
        for (let z = 0; z < 200; z++){ const P = Array.from({ length: 2 + z % 4 }, () => [R(), R()]); if (z % 7 === 0) P[1] = P[0].slice(); const area = D.beds(P).reduce((s, B) => s + Math.abs(B.reduce((s, u, i) => { const v = B[(i + 1) % B.length]; return s + u[0] * v[1] - u[1] * v[0]; }, 0)) / 2, 0); if (z % 7 && Math.abs(area - 0.908) > 1e-6 || !(area > 0.9)) bad('beds');
          const at = D.beds(P), K = P.map((_, i) => i); for (let y = 0; z % 7 && y < 20; y++){ const q = [R(), 0.05 + 0.9 * R()], [k, far] = near(P, K, q); if (far > 1e-3 && !at[k].every((u, i) => { const v = at[k][(i + 1) % at[k].length]; return (v[0] - u[0]) * (q[1] - u[1]) - (v[1] - u[1]) * (q[0] - u[0]) > -1e-9; })) bad('bed'); } }
        out.shade = 0; for (let k = 0; k < 4; k++){ const mean = n => { const S = sheet(n); D.paint(S, D.worldOf({ idx: 1, lv: 1, K: [k], S: [12], Q: [], par: 1, way: [] }), 0); const d = S.ctx.getImageData(0, 0, n, n).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i] / n / n; return s; }, a = mean(448), b = mean(192); out.shade = Math.max(out.shade, ...a.map((v, i) => Math.abs(v - b[i]))); } }
      // (a finger that goes to a hole, a little shaken, and is then still and looked at again and again)
      { let n = 0, first = 0, still = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), m = pick(all(X, X.S)), p0 = H[X.S[m[0]]], q0 = [p0[0] + (R() - 0.5) * 0.06, p0[1] + (R() - 0.5) * 0.06], a = 2 * Math.PI * R(), p1 = [H[m[1]][0] + 0.06 * R() * Math.cos(a), H[m[1]][1] + 0.06 * R() * Math.sin(a)], t = D.find(w, q0, true); if (!t || t.i !== m[0]){ bad('take'); continue; } D.hold(w, t); let f = null; for (let k = 1; k <= 12; k++){ const q = [0, 1].map(j => q0[j] + (p1[j] - q0[j]) * k / 12 + (R() - 0.5) * 0.012); f = D.find(w, q, false); D.hold(w, f); for (let y = 0; y < 2; y++) if (JSON.stringify(D.find(w, q, false)) !== JSON.stringify(f)) still++; }
          n++; if (Array.isArray(f) && f[0] === m[0] && f[1] === m[1]) first++; for (const q of [H[pick(X.S.filter((_, i) => i !== m[0]))], [0.5, 1.2], [-0.3, 0.4]]){ const f = D.find(w, q, false); if (Array.isArray(f) || f.i !== m[0]) bad('not home'); D.find(w, H[m[1]], false); } } out.aim = [first / n, still]; const X = B[4], w = D.worldOf(X); for (let k = 0; k < 200; k++){ const q = [R(), R()], d = Math.min(...X.S.map((h, i) => Math.hypot(H[h][0] - q[0], H[h][1] - q[1]) - 0.045)); if (d > 0.045 && D.find(w, q, true)) bad('bare'); if (d < 0 && !D.find(w, q, true)) bad('take'); } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.S.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(), seen = w.marks; D.onto(w, null); same = same && w.shown.join() === w.S.join() && w.marks === D.wrongIn(w, w.S); D.play(g, m); same = same && w.S.join() === want && w.marks === seen && w.shown.join() === want; D.settle(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S.join() === first && g.state === 'play' && !w.made; });
      // (on its way, by a clock of its own: no leaps, there and at rest in time, the cats and flowers with it; and a move let go of goes on from where it is)
      { const o = []; for (const X of B){ const w = D.worldOf(X), m = X.way[0], from = H[X.S[m[0]]]; D.make(w, m, 50); let t = 50, last = from, leap = Math.hypot(H[m[1]][0] - from[0], H[m[1]][1] - from[1]), smooth = true, mid = false; while (w.on && t < 60){ t += 1 / 60; D.run(w, t); const q = D.seen(w, t)[m[0]], s = Math.hypot(q[0] - last[0], q[1] - last[1]); if (s > 0.3 * leap + 1e-9) smooth = false; if (s > 0.02 * leap) mid = true; last = q; } o.push(smooth && mid && t - 50 < 1 && last[0] === H[m[1]][0] && last[1] === H[m[1]][1] && w.mood.every((v, i) => v === (w.marks >> i & 1))); }
        const X = B[2], g = test(X), w = g.W, m = X.way[0]; D.onto(w, m); wait(0.08); const a = D.seen(w, clock())[m[0]]; D.onto(w, null); D.play(g, m); const b = D.seen(w, clock())[m[0]]; o.push(w.on && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.1 && Math.hypot(a[0] - H[X.S[m[0]]][0], a[1] - H[X.S[m[0]]][1]) > 0.01); D.undo(g, true); o.push(w.on && w.S === X.S && w.shown === X.S && w.marks === D.wrongIn(w, X.S)); out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? 'home ' + h.i : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const [X, H] = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; return [D.gameAt(c, r).W.X, D.C.HOLES]; }, at), M = page.mouse;
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const hole = i => page.evaluate(([[c, r], i]) => window.getFieldApp()._debug.gameAt(c, r).W.shown[i], [at, i]), to = async h => { await M.move(...await pix(H[h]), { steps: 6 }); await drawn(page, 60); }, [i0, h0] = X.way[0], h1 = H.findIndex((_, h) => h !== h0 && !X.S.includes(h));
    await M.move(...await pix(H[X.S[i0]])); await M.down(); await drawn(page, 500); const taken = await state(); await to(h0); await drawn(page, 300); const one = await state(); await to(h1); await drawn(page, 300); const other = await state(); await to(X.S[i0]); await drawn(page, 300); const home = await state(); await M.up(); await drawn(page, 400); const away = await state();
    await M.dblclick(...await pix(H[X.S[i0]])); await drawn(page, 2000); const twice = await state();
    const act = async m => { await M.move(...await pix(H[await hole(m[0])])); await M.down(); await drawn(page, 60); await to(m[1]); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 700); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 700); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.1, 0.3, 0.5, 0.7, 0.9].map(u => [u, 0.97]).find(q => X.S.every(h => Math.hypot(H[h][0] - q[0], H[h][1] - q[1]) > 0.12))); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = taken.on === 'home ' + i0 && taken.held && !taken.next && !taken.made && one.on === run([i0, h0]) && one.next && other.on === run([i0, h1]) && other.next && home.on === 'home ' + i0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.looks === 1500 && p.pars.length === 15 && p.hand > 10 && p.hand < 48 && p.left < 16 && p.spots.every(k => k > 100) && !p.off && p.faces.every(k => k > 50) && p.shade < 4 && p.aim[0] > 0.99 && !p.aim[1] && p.play.every(Boolean) && p.glide.length === 7 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, one, other, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Meadow (${p.kinds.join(', ')} pots/butterflies/moves by level, the worker's board the page's own; ${p.looks} standings shut and open as the plain distances have it; ${p.pars.length} pars the fewest by a plain search; of 120 boards a hand that opens the most makes ${p.hand} at level 3, and at level 2 ${p.left.toFixed(1)} answers are left on the mean; the ground of the right colour in all of ${p.spots.reduce((a, b) => a + b)} spots of the picture, a pot on its way too, ${p.faces[1]} butterflies with their wings spread and ${p.faces[0]} with them shut; small and large pictures as light, to ${p.shade.toFixed(1)} of 255; a finger in the hole it goes to ${(100 * p.aim[0]).toFixed(0)} times in 100, never changing while it is still; the preview what came, ↶ gives it back; taken, over two holes, home, the answer in full page, double-clicked)`);
  }

  // SIDINGS (Dec 27: "try the railway", then "yes, build Sidings"): the board a worker makes is the one the page makes; each has the sidings, wagons and par its level says, no colour together at first, and an answer of moves there is room for that has every colour together at its end and not before; the par the fewest there is, by a plain search outwards from the start, and past
  // level 1 none so short without a train of more than one colour; a hand that always leaves the fewest lots misses it nearly always; the way from any siding to any other one unbroken line on the track that is painted, and two ways the same as far as they are said to be; the picture: every wagon in its place in its own paint, two of a colour side by side one car and others not,
  // lamps on those that are all together and on no others, the small picture as light as the large one; a finger that takes a wagon has it and all before it, and the siding it goes to, never another while it is still; home where there is no room, or off the board; and from bare ground nothing; the preview is what comes, three stars at par, two for one more; ↶ gives the board back;
  // a train on its way leaps nowhere, keeps together and to the track, is in in half a second and all at rest in one, goes on from where it is when let go, turns round for ↶, and backs out for another siding; a board that begins again runs its moves back; a board no one plays comes to its answer; and far off every one is as at first. Then with a real mouse, as Meadow.
  {
    current = 'sidings'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'sidings'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C } = D, { END, OUT, LINE, HIGH } = D.YARD, out = { bad: [] }; let sd = 37; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      // (its own reckoning, of strings: how many lots, what a move leaves, every move there is)
      const lots = S => S.map(s => s.replace(/(.)\1+/g, '$1')).join('').length, moved = (S, [a, b, k]) => S.map((s, i) => i === a ? s.slice(0, s.length - k) : i === b ? s + [...S[a].slice(-k)].reverse().join('') : s), all = (S, cap, plain) => { const o = []; S.forEach((s, a) => { for (let k = 1; k <= s.length; k++) if (!plain || new Set(s.slice(-k)).size === 1) S.forEach((t, b) => { if (b !== a && t.length + k <= cap) o.push([a, b, k]); }); }); return o; }, text = w => D.words(w, w.S), key = S => S.slice().sort().join('|');
      const least = (X, most, plain) => { let L = [X.S]; const was = new Set([key(X.S)]); for (let d = 1; d <= most; d++){ const N = []; for (const S of L) for (const m of all(S, X.cap, plain)){ const Q = moved(S, m), k = key(Q); if (was.has(k)) continue; was.add(k); if (lots(Q) === X.K.length) return d; N.push(Q); } L = N; } return 99; };
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && !P.S.w.made && text(P.S.w).join() === P.S.w.X.S.join()); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 20 }, (_, i) => C.board(900 + i, 1 + i % 5));
      out.kinds = B.map(X => X.rows + '/' + X.K.length + '×' + X.each + '/' + X.par); for (const X of [...B, ...more]){ const W = [...X.S.join('')]; if (X.easy || X.way.length !== X.par || X.S.length !== X.rows || X.S.some(s => s.length > X.cap) || new Set(W).size !== X.K.length || !X.K.every(k => W.filter(c => +c === k).length === X.each) || X.K.some(k => new RegExp(`${k}{${X.each}}`).test(X.S.join('|'))) || X.lv > 1 && X.rows !== X.K.length || !D.LV[X.lv - 1].of.some(V => V.slice(0, 5).join() === [X.rows, X.cap, X.K.length, X.each, X.par].join())) bad('fit');
        let S = X.S; X.way.forEach(([a, b, k]) => { if (a === b || k < 1 || S[a].length < k || S[b].length + k > X.cap || lots(S) === X.K.length) bad('answer'); S = moved(S, [a, b, k]); }); if (lots(S) !== X.K.length) bad('answer'); }
      out.pars = ''; for (const X of [...B, ...more.slice(0, 10)]) out.pars += X.par + (least(X, X.par - 1) < X.par ? '!' : '') + (X.lv > 1 && least(X, X.par, true) <= X.par ? '?' : '');
      for (let i = 0; i < 300; i++){ const X = C.board(1500 + i, 1 + i % 5); if (X.way.length !== X.par || X.easy) bad('par'); } out.hand = 0; for (let i = 0; i < 120; i++){ const X = C.board(1300 + i, 3); if (X.way.length !== X.par) bad('par'); let S = X.S; const was = new Set([key(S)]); for (let d = 0; d < X.par && lots(S) > 3; d++){ let b = 99, L = []; for (const m of all(S, X.cap)){ const Q = moved(S, m), v = lots(Q); if (was.has(key(Q)) || v > b) continue; if (v < b){ b = v; L = []; } L.push(Q); } if (!L.length) break; S = pick(L); was.add(key(S)); } if (lots(S) === 3) out.hand++; }
      // (the yard: how far off the track a spot is, by the lines and the bends themselves)
      const off = (q, [x, y]) => { const z = q.rows - 1, o = [y > q.Y[0] + q.r - 1e-9 && y < q.Y[z] - q.r + 1e-9 ? Math.abs(x - LINE) : 9]; q.Y.forEach((Y, i) => { if (x > LINE + q.r - 1e-9 && x < END) o.push(Math.abs(y - Y)); for (const s of [-1, 1]) if (i + s >= 0 && i + s <= z && x < LINE + q.r + 1e-9 && (y - Y) * s > -1e-9 && (y - Y) * s < q.r + 1e-9) o.push(Math.abs(Math.hypot(x - LINE - q.r, y - Y - s * q.r) - q.r)); }); return Math.min(...o); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), stands = (q, a, j) => [END - (j + 0.5) * q.long, q.Y[a]];
      const n = 900, sheet = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: n < 200 ? 'c' : 'f' }; }, sh = sheet(n), look = (x, y, r, s = r) => sh.ctx.getImageData(Math.round((x - r) * n), Math.round((y - s) * n), Math.max(1, Math.round(2 * r * n)), Math.max(1, Math.round(2 * s * n))).data, like = (d, c, t) => { let k = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < t) k++; return k / (d.length / 4); };
      const PAINT = [[226, 53, 59], [255, 208, 46], [79, 116, 247], [253, 253, 255]], DARK = [[143, 21, 24], [168, 108, 0], [28, 53, 143], [131, 131, 143]], GRASS = [143, 163, 119], LAMP = [255, 248, 207]; out.ways = 0;
      for (const X of [B[1], B[4]]){ const q = D.yard(X); D.paint(sh, D.worldOf({ ...X, S: X.S.map(() => ''), way: [] }), 0); for (let a = 0; a < X.rows; a++) for (let b = 0; b < X.rows; b++) if (a !== b){ out.ways++; const s0 = -(END - OUT) + 0.02, s1 = D.reach(q, a, b) + END - OUT - 0.02; let was = null; for (let s = s0; s < s1; s += 0.004){ const P = D.along(q, a, b, s); if (was && (Math.abs(dist(P, was) - 0.004) > 1e-4 || Math.abs(P[2] - was[2]) > 0.05) || off(q, P) > 1e-6 || like(look(P[0], P[1], 0.012), GRASS, 24) > 0.02) bad('track'); was = P; }
          for (let j = 0; j < X.cap; j++) if (dist(D.along(q, a, b, D.spotOf(q, a, j)), stands(q, a, j)) > 1e-9 || dist(D.along(q, a, b, D.spotOf(q, a, j, b)), stands(q, b, j)) > 1e-9) bad('spots'); for (let c = 0; c < X.rows; c++) if (c !== a && c !== b){ const f = D.fork(q, a, b, c); if (dist(D.along(q, a, b, f), D.along(q, a, c, f)) > 1e-9 || dist(D.along(q, a, b, f / 2), D.along(q, a, c, f / 2)) > 1e-9 || dist(D.along(q, a, b, f + 0.05), D.along(q, a, c, f + 0.05)) < 0.005) bad('fork'); } } }
      { out.wagons = 0; out.lamps = [0, 0]; out.cars = [0, 0]; for (const X of [...B, ...more.slice(0, 10)]) for (let step = 0; step <= X.par; step++){ const w = D.worldOf(X), q = D.yard(X); X.way.slice(0, step).forEach(m => { D.make(w, m, 0); D.settle(w); }); D.paint(sh, w, 0); const S = text(w), one = X.K.filter(k => new RegExp(`${k}{${X.each}}`).test(S.join('|')));
          for (let a = 0; a < X.rows; a++) for (let j = 0; j < X.cap; j++){ const [x, y] = stands(q, a, j), d = look(x, y, 0.4 * q.long, 0.42 * HIGH), k = S[a][j]; if (k == null){ if (PAINT.some(c => like(d, c, 30) > 0.02)) bad('empty'); continue; } out.wagons++; if (PAINT.some((c, i) => like(d, c, 30) > 0.4 !== (i === +k))) bad('paint'); { const at = (u, v) => like(look(x + u, y + v, 0.0009), DARK[k], 40) > 0.6, l = 0.19 * q.long, load = at(0.1 * q.long, 0.21 * HIGH) ? 1 : at(l, 0.17 * HIGH) ? 3 : at(0, 0) ? 0 : 2; if (load !== +k || !at(l, 0)) bad('load'); } const lit = Math.min(...[-1, 1].map(s => like(look(x, y + s * (HIGH / 2 + 0.003), 0.004), LAMP, 30))) > 0.9; out.lamps[+lit]++; if (lit !== one.includes(+k)) bad('lamps'); if (S[a][j + 1] != null){ const car = like(look(x - q.long / 2 + 0.004, y - 0.045, 0.0012), PAINT[k], 30) > 0.9; out.cars[+car]++; if (car !== (S[a][j + 1] === k)) bad('cars'); } } }
        // (a train in hand: a white rim about its wagons and no others, and lighter ground where there is room for it and nowhere else)
        for (const X of B) for (const [a, , k] of X.way){ if (X.S[a].length < k) continue; const w = D.worldOf(X), q = D.yard(X), light = (b, j) => { const d = look(...stands(q, b, j), 0.3 * q.long, 0.3 * HIGH); let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] / d.length * 4; return s; }, was = []; D.paint(sh, w, 0); for (let b = 0; b < X.rows; b++) was[b] = X.S[b].length < X.cap ? light(b, X.S[b].length) : 0; D.hold(w, { a, k }); D.paint(sh, w, 0);
          for (let b = 0; b < X.rows; b++){ if (X.S[b].length < X.cap && light(b, X.S[b].length) - was[b] > 12 !== (b !== a && X.S[b].length + k <= X.cap)) bad('room'); [...X.S[b]].forEach((_, j) => { const [x, y] = stands(q, b, j); if (like(look(x, y - HIGH / 2 - 0.007, 0.002), [255, 255, 255], 20) > 0.9 !== (b === a && j >= X.S[a].length - k)) bad('rim'); }); } }
        out.shade = 0; for (const X of B){ const mean = n => { const S = sheet(n); D.paint(S, D.worldOf(X), 0); const d = S.ctx.getImageData(0, 0, n, n).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i] / n / n; return s; }, a = mean(448), b = mean(192); out.shade = Math.max(out.shade, ...a.map((v, i) => Math.abs(v - b[i]))); } }
      // (a finger that goes to a siding, a little shaken, and is then still and looked at again and again)
      { let n = 0, first = 0, still = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), q = D.yard(X), w = D.worldOf(X), a = pick(X.S.map((_, i) => i).filter(i => X.S[i])), L = X.S[a].length, j = Math.floor(R() * L), k = L - j, s = stands(q, a, j), q0 = [s[0] + (R() - 0.5) * 0.8 * q.long, s[1] + (R() - 0.5) * 0.9 * HIGH], t = D.find(w, q0, true); if (!t || t.a !== a || t.k !== k){ bad('take'); continue; } D.hold(w, t); if (w.next || w.trip) bad('take'); const room = X.S.map((_, b) => b).filter(b => b !== a && X.S[b].length + k <= X.cap), full = X.S.map((_, b) => b).filter(b => b !== a && !room.includes(b));
          if (room.length){ const b = pick(room), p1 = [0.03 + 0.94 * R(), q.Y[b] + (R() - 0.5) * 0.3 * q.gap]; let f = null; for (let i = 1; i <= 12; i++){ const p = [0, 1].map(c => q0[c] + (p1[c] - q0[c]) * i / 12 + (R() - 0.5) * 0.012); f = D.find(w, p, false); D.hold(w, f); for (let y = 0; y < 2; y++) if (JSON.stringify(D.find(w, p, false)) !== JSON.stringify(f)) still++; } n++; if (JSON.stringify(f) === JSON.stringify([a, b, k])) first++; }
          for (const p of [...full.map(b => [0.5, q.Y[b]]), s, [0.5, 1.2], [-0.3, 0.4]]){ const f = D.find(w, p, false); if (Array.isArray(f) || f.a !== a || f.k !== k) bad('not home'); if (room.length) D.find(w, [0.5, q.Y[room[0]]], false); } } out.aim = [first / n, still];
        const X = B[4], q = D.yard(X), w = D.worldOf(X); for (let z = 0; z < 300; z++){ const p = [R(), R()], on = X.S.some((s, a) => Math.abs(p[1] - q.Y[a]) < HIGH / 2 && p[0] < END && p[0] > END - s.length * q.long), near = X.S.some((s, a) => s && Math.abs(p[1] - q.Y[a]) < HIGH / 2 + 0.04 && p[0] > END - s.length * q.long - 0.04), f = D.find(w, p, true); if (on && !f || f && !near) bad('bare'); } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = text(w).join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; const S = text(w); D.onto(w, m); const want = D.words(w, w.next).join(), seen = w.marks; same = same && want === moved(S, m).join(); D.onto(w, null); same = same && !w.next && text(w).join() === S.join(); D.play(g, m); same = same && text(w).join() === want && w.marks === seen; D.settle(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && text(w).join() === first && g.state === 'play' && !w.made && !w.log.length; });
      // (on its way, by a clock of its own: `ride` goes on till all is at rest; nothing leaps, the train keeps together and to the track, and it is where it should be)
      { const o = [], at = (w, t) => D.seen(w, t).map(p => p.slice()), ride = (w, t0, ids, most, on) => { const q = D.yard(w.X); let t = t0, last = at(w, t), ok = true, far = 0, inn = 0; while (w.on && t < t0 + 9){ t += 1 / 60; D.run(w, t); if (on) on(t); const P = at(w, t); P.forEach((p, i) => { const s = dist(p, last[i]); if (s > 0.12 || off(q, p) > 1e-6) ok = false; if (s > 1e-6){ inn = t - t0; far++; if (ids && !ids.includes(i)) ok = false; } }); if (ids) for (let j = 1; j < ids.length; j++){ const d = dist(P[ids[j]], P[ids[j - 1]]); if (d > q.long + 1e-6 || d < 0.75 * q.long) ok = false; } last = P; } return ok && far > 6 && inn < most && t - t0 < most + 0.55; }, home = w => { const q = D.yard(w.X), P = at(w, 1e9); return w.S.every((s, a) => s.every((i, j) => dist(P[i], stands(q, a, j)) < 1e-9)) && !w.trip && !w.on && w.mood.every((m, c) => m === (w.marks >> c & 1)); };
        for (const X of B){ const w = D.worldOf(X), [a, , k] = X.way[0], ids = w.S[a].slice(-k); D.make(w, X.way[0], 50); o.push(ride(w, 50, ids, 0.52) && home(w)); }
        { const X = B[3], g = test(X), w = g.W; for (const m of X.way.slice(0, 2)){ D.play(g, m); D.settle(w); } const S = text(w).join(), ids = w.S[X.way[1][1]].slice(-X.way[1][2]).reverse(); D.undo(g, true); o.push(text(w).join() === moved(X.S, X.way[0]).join() && text(w).join() !== S && ride(w, clock(), ids.reverse(), 0.52) && home(w)); }   // (↶ when all is at rest: its train goes back)
        for (const X of B){ const w = D.worldOf(X), had = X.way.slice(0, -1).map(m => { D.make(w, m, 0); D.settle(w); }) && w.marks; let soon = false; D.make(w, X.way[X.par - 1], 50); ride(w, 50, null, 1, () => { if (w.trip && w.mood.some((m, c) => m && !(had >> c & 1))) soon = true; }); if (soon || !w.mood.some((m, c) => m && !(had >> c & 1))) bad('lamps soon'); }
        { let u = null; for (const X of [B[3], B[4]]){ const w = D.worldOf(X); for (const m of X.way){ D.make(w, m, 0); D.settle(w); } u = D.worldOf(X, w); const t = u.trip.t0; o.push(text(u).join() === X.S.join() && ride(u, t, null, D.consts.LEAD) && home(u)); } }   // (a board that begins again: every move run back)
        { const X = B[2], g = test(X), w = g.W, m = X.way[0], lead = w.S[m[0]][w.S[m[0]].length - 1]; D.onto(w, m); wait(0.1); const a = at(w, clock())[lead]; D.onto(w, null); D.play(g, m); const b = at(w, clock())[lead]; o.push(w.on && dist(a, b) < 0.1 && dist(a, stands(D.yard(X), m[0], X.S[m[0]].length - 1)) > 0.01); wait(0.03); const c = at(w, clock())[lead]; D.undo(g, true); const d = at(w, clock())[lead], t = clock(); o.push(dist(c, d) < 0.1 && text(w).join() === X.S.join() && ride(w, t, null, 0.52) && home(w)); }   // (let go of on its way; and ↶ while it is still under way)
        { let n = 0; for (const X of more) for (const [a, b, k] of all(X.S, X.cap)){ const c = X.S.findIndex((s, c) => c !== a && c !== b && s.length + k <= X.cap); if (c < 0 || n >= 12 || (a + b + k) % 3) continue; n++; const w = D.worldOf(X), ids = w.S[a].slice(-k); D.hold(w, { a, k }); D.hold(w, [a, b, k]); w.trip.t0 -= 0.05 * (n % 8); const p = at(w, clock()); D.hold(w, [a, c, k]); const t = w.trip.t0; if (p.some((v, i) => dist(v, at(w, t)[i]) > 0.1) || !ride(w, t, ids, 0.52) || !w.next || w.next[c].slice(-k).some((i, j) => i !== ids[k - 1 - j] || dist(at(w, 1e9)[i], stands(D.yard(X), c, X.S[c].length + j)) > 1e-9)) bad('changed mind'); } out.minds = n; }
        out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0; for (let t = 0; o && t < o.T; t += 0.1){ D.stepIdle(o, t); if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? `home ${h.a} ${h.k}` : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const [X, q, Y] = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return [X, D.yard(X), D.YARD]; }, at), M = page.mouse, stood = () => page.evaluate(([c, r]) => window.getFieldApp()._debug.gameAt(c, r).W.S.map(s => s.length), at);
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const wagon = async (a, k) => pix([Y.END - ((await stood())[a] - k + 0.5) * q.long, q.Y[a]]), to = async b => { await M.move(...await pix([0.4, q.Y[b]]), { steps: 6 }); await drawn(page, 60); }, [a0, b0, k0] = X.way[0], b1 = X.S.findIndex((s, b) => b !== a0 && b !== b0 && s.length + k0 <= X.cap);
    await M.move(...await wagon(a0, k0)); await M.down(); await drawn(page, 500); const taken = await state(); await to(b0); await drawn(page, 300); const one = await state(); await to(b1); await drawn(page, 300); const other = await state(); await to(a0); await drawn(page, 300); const home = await state(); await M.up(); await drawn(page, 400); const away = await state();
    await M.dblclick(...await wagon(a0, k0)); await drawn(page, 2000); const twice = await state();
    const act = async ([a, b, k]) => { await M.move(...await wagon(a, k)); await M.down(); await drawn(page, 60); await to(b); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 700); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 700); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.5, 0.97]); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), at0 = `home ${a0} ${k0}`, real = taken.on === at0 && taken.held && !taken.next && !taken.made && one.on === run(X.way[0]) && one.next && other.on === run([a0, b1, k0]) && other.next && home.on === at0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.pars.length === 15 && p.hand < 22 && p.ways === 18 && p.wagons > 500 && p.lamps.every(k => k > 100) && p.cars.every(k => k > 100) && p.shade < 2 && p.aim[0] > 0.99 && !p.aim[1] && p.play.every(Boolean) && p.minds === 12 && p.glide.length === 10 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, taken, one, other, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Sidings (${p.kinds.join(', ')} sidings/colours×wagons/moves by level, the worker's board the page's own; ${p.pars.length} pars the fewest by a plain search, and past level 1 none without a train of more than one colour; of 120 boards at level 3 a hand that leaves the fewest lots makes ${p.hand}; ${p.ways} ways from siding to siding one line on the painted track; ${p.wagons} wagons in their places and paint, ${p.cars[1]} joined into one car and ${p.cars[0]} not, ${p.lamps[1]} with their lamps lit; small and large pictures as light, to ${p.shade.toFixed(1)} of 255; a finger over the siding it goes to ${(100 * p.aim[0]).toFixed(0)} times in 100, never changing while it is still; the preview what came, ↶ gives it back, ${p.minds} changes of mind with no leap; taken, over two sidings, home, the answer in full page, double-clicked)`);
  }

  // PINWHEELS (Dec 27: "suggest another new game we could create", and to the one put forward, "yes, build Pinwheels"): the board a worker makes is the one the page makes; each has the wheels, cogs and par its level says, no wheel beside another or the driver, and an answer that takes loose cogs from peg to free peg and has every wheel right at its end and not
  // before; which way each goes, by a plain walk from cog to cog told by how far apart they are, for cogs anyhow; the par the fewest there is, by a plain search of moves, and past level 1 more than it takes to join the wheels up whichever way they then go; a hand that sees to one wheel after another misses it often; what goes turns the way it should, all as fast, teeth
  // between teeth, and what does not is still, as is a lot that is stuck; red in the middle of three that are stuck and nowhere else; a cog on its way meshes with nothing; the picture: brass, iron and wheels where they are, a wheel lit when it goes its way and dull when not, and its arrows' points before their tails, with the clock or against it, on the screen as well; a small picture as light as a large one;
  // a finger that goes to a peg has it, never another while it is still, and its own over one that is taken or off them all; the driver, a wheel or bare ground is nothing to take; the preview is what comes, three stars at par, two for one more; ↶ gives the board back; a cog glides, is there in a quarter of a second, and goes on from where it is when let go; a board no one plays comes to
  // its answer; near by it goes on turning, and far off every one stands and is as at first, and one you have played stands too. Then with a real mouse, as Catnap.
  {
    current = 'pinwheels'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'pinwheels'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const D = window.getFieldApp()._debug, { C, GEAR } = D, H = C.HOLES, GAP = C.GAP, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 20 }, (_, i) => C.board(900 + i, 1 + i % 5));
      // (its own reckoning: from cog to cog, by how far apart they are. For each peg with something on it that is joined to the driver, 1 with the clock or -1 against it; and whether that comes out both ways for any)
      const beside = (a, b) => a !== b && Math.hypot(H[a][0] - H[b][0], H[a][1] - H[b][1]) < 1.01 * GAP, walk = (X, S) => { const s = new Map([[X.d, 1]]), L = [X.d]; let stuck = false; for (const h of L) for (const g of S) if (beside(g, h)){ if (!s.has(g)){ s.set(g, -s.get(h)); L.push(g); } else if (s.get(g) === s.get(h)) stuck = true; } return { s, stuck }; };
      const right = (X, S) => { const { s, stuck } = walk(X, S); return X.Q.map(([h, k]) => !stuck && s.get(h) === (k ? -1 : 1)); }, joined = (X, S) => { const { s, stuck } = walk(X, S); return !stuck && X.Q.every(([h]) => s.has(h)); };
      const put = (S, m) => S.map((h, i) => i === m[0] ? m[1] : h), all = (X, S) => { const o = []; for (let i = 0; i < X.loose; i++) for (let h = 0; h < H.length; h++) if (!S.includes(h)) o.push([i, h]); return o; }, strewn = X => { const f = H.map((_, i) => i).filter(h => !X.S.slice(X.loose).includes(h)); return X.S.map((h, i) => i < X.loose ? f.splice(Math.floor(R() * f.length), 1)[0] : h); };
      if (H.length !== 23 || H.some((_, a) => H.filter((_, b) => beside(a, b)).length < 2) || Math.min(...H.flatMap((p, a) => H.map((q, b) => a === b ? 9 : Math.hypot(p[0] - q[0], p[1] - q[1])))) < GAP - 1e-6) bad('pegs');
      out.kinds = B.map(X => X.Q.length + '/' + X.loose + '/' + X.par); out.looks = out.stuck = 0; for (const X of [...B, ...more]){ if (X.easy || X.way.length !== X.par || new Set(X.S).size !== X.S.length || X.S.length !== X.loose + 1 + X.Q.length || X.S[X.loose] !== X.d || X.Q.some((q, i) => X.S[X.loose + 1 + i] !== q[0] || beside(q[0], X.d) || X.Q.some(o => beside(o[0], q[0]))) || !D.LV[X.lv - 1].of.some(([n, loose, par]) => n === X.Q.length && loose === X.loose && par === X.par)) bad('fit');
        let S = X.S; X.way.forEach(m => { if (S.includes(m[1]) || m[0] >= X.loose || right(X, S).every(Boolean)) bad('answer'); S = put(S, m); }); if (!right(X, S).every(Boolean)) bad('answer'); const w = D.worldOf(X); for (let z = 0; z < 60; z++){ const S = z ? strewn(X) : X.S, d = D.wrongIn(w, S), t = right(X, S), W = walk(X, S), g = C.ways(S, X.d); out.looks++; out.stuck += W.stuck; if (t.some((v, i) => v === !!(d >> i & 1)) || !g !== W.stuck || g && H.some((_, h) => (g[0] >> h & 1) - (g[1] >> h & 1) !== (W.s.get(h) || 0))) bad('ways'); } }
      if (![...B, ...more].some(X => X.lv < 2 && X.Q.length === 1) || [...B, ...more].some(X => X.lv < 2 && walk(X, X.S).stuck)) bad('first');
      // (the par, by a plain search; and in how few the wheels could be joined up, whichever way they went)
      { out.pars = ''; for (const X of [...more.slice(0, 10), ...B]){ const key = S => S.slice(0, X.loose).sort((a, b) => a - b).join(); let L = [X.S], less = false, plain = joined(X, X.S); const was = new Set([key(X.S)]); for (let d = 1; d < X.par && !less; d++){ const N = []; for (const S of L) for (const m of all(X, S)){ const Q = put(S, m), k = key(Q); if (was.has(k)) continue; was.add(k); if (right(X, Q).every(Boolean)) less = true; if (!plain && joined(X, Q)) plain = true; if (d < X.par - 1) N.push(Q); } L = N; } out.pars += X.par + (less ? '!' : '') + (X.lv > 1 && !plain ? '?' : ''); } }
      // (a hand that gets one wheel more to go right after another, each in the fewest moves, of all the ways the cogs could stand)
      { const tried = lv => { let n = 0; for (let i = 0; i < 60; i++){ const X = C.board(1300 + i, lv), fix = X.S.slice(X.loose), F = H.map((_, h) => h).filter(h => !fix.includes(h)), A = []; if (X.way.length !== X.par || X.easy) bad('par'); const rec = (k, s) => { if (s.length === X.loose){ const S = [...s, ...fix]; A.push([C.all(s), C.bits(C.wrong(X, S))]); return; } for (; k <= F.length - (X.loose - s.length); k++) rec(k + 1, [...s, F[k]]); }; rec(0, []); let s = C.all(X.S.slice(0, X.loose)), used = 0, now = C.bits(C.wrong(X, X.S)); while (now && used <= X.par){ let b = 99, L = []; for (const a of A) if (a[1] < now){ const v = C.bits(a[0] & ~s); if (v < b){ b = v; L = []; } if (v === b) L.push(a); } const a = pick(L); used += b; [s, now] = a; } if (!now && used <= X.par) n++; } return n; }; out.hand = [2, 3, 5].map(tried); }
      // (what turns, by the clock: each as the walk has it, all as fast, and teeth between teeth; what is not joined or is stuck stands)
      { out.turned = 0; const P = GEAR.PITCH, off = (a, b) => { const r = (((a + b - P / 2) % P) + P) % P; return Math.min(r, P - r); }; for (let z = 0; z < 60; z++){ const X = pick([...B, ...more]), Y = { ...X, S: z % 3 > 1 ? strewn(X) : z % 3 ? X.S : X.way.reduce(put, X.S) }, w = D.worldOf(Y), W = walk(X, Y.S); D.run(w, 50); for (let t = 1; t <= 60; t++) D.run(w, 50 + t / 60); const a = w.turn.slice(); for (let t = 61; t <= 90; t++) D.run(w, 50 + t / 60); const by = w.turn.map((v, i) => v - a[i]);
          Y.S.forEach((h, i) => { const s = W.stuck ? 0 : W.s.get(h) || 0; if (s) out.turned++; if (Math.abs(by[i] - s * w.v * 0.5) > 0.02 || s && !(by[i] * s > 0.3)) bad('turn'); Y.S.forEach((g, j) => { if (j > i && beside(g, h) && s && off(w.turn[i], w.turn[j]) > 0.004) bad('teeth'); }); });
          const M = D.meshOf(w), T = []; if (W.stuck) Y.S.forEach((a, i) => Y.S.forEach((b, j) => Y.S.forEach((c, k) => { if (i < j && j < k && W.s.has(a) && beside(a, b) && beside(b, c) && beside(a, c)) T.push([0, 1].map(q => (H[a][q] + H[b][q] + H[c][q]) / 3)); }))); if (W.stuck ? T.length ? T.length !== M.jam.length || T.some(t => !M.jam.some(m => Math.hypot(m[0] - t[0], m[1] - t[1]) < 1e-6)) : M.jam.length !== 1 : M.jam.length) bad('jam');
          w.still = true; const s0 = w.turn.join(); D.run(w, 53); D.run(w, 54); if (w.turn.join() !== s0 && !W.stuck && Math.max(...w.turn.map((v, i) => Math.abs(v - +s0.split(',')[i]))) > 0.01 || D.chase(w)) bad('not still'); w.still = false; if (!D.chase(w)) bad('stands'); } }
      // (nine about a hole of three: an odd ring with no three that mesh, stuck all the same)
      { const at = (x, y) => H.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 0.01), g = GAP, q = g * Math.sqrt(3) / 2, o = [0.5, 0.5], in3 = [at(...o), at(o[0] + g, o[1]), at(o[0] + g / 2, o[1] - q)], S = H.map((_, h) => h).filter(h => !in3.includes(h) && in3.some(i => beside(i, h))), X = { idx: 1, lv: 1, K: [], Q: [], d: S[8], S, loose: 8, par: 1, way: [] }; if (S.length !== 9 || S.some(h => h < 0) || C.ways(S, S[8]) || D.meshOf(Object.assign(D.worldOf(X), {})).jam.length !== 1) bad('ring'); }
      // (the picture)
      { const n = 900, sheet = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: n < 200 ? 'c' : 'f' }; }, S = sheet(n), dot = (x, y) => S.ctx.getImageData(Math.round(x * n), Math.round(y * n), 1, 1).data, like = (d, c, t = 60) => Math.abs(d[0] - c[0]) + Math.abs(d[1] - c[1]) + Math.abs(d[2] - c[2]) < t;
        const BRASS = [240, 183, 58], IRON = [69, 77, 91], LIT = [255, 251, 230], DULL = [195, 200, 191], RED = [226, 53, 59], BLUE = [58, 102, 242], STUCK = [255, 59, 31], round = (p, r, f, m = 72) => { let k = 0; for (let i = 0; i < m; i++) if (f(dot(p[0] + r * Math.cos(i * 2 * Math.PI / m), p[1] + r * Math.sin(i * 2 * Math.PI / m)))) k++; return k / m; }; out.faces = [0, 0]; out.points = 0;
        const look = (w, now) => { D.paint(S, w, now); const { X } = w, t = right(X, w.S), M = D.meshOf(w); w.S.forEach((h, i) => { const p = H[h]; if (i < X.loose){ if (round(p, 0.39 * GAP, d => like(d, BRASS)) < 0.95) bad('brass'); return; } if (i === X.loose){ if (round(p, 0.39 * GAP, d => like(d, IRON)) < 0.95) bad('iron'); return; } const j = i - X.loose - 1, k = X.Q[j][1]; out.faces[+t[j]]++; if (round(p, 0.115 * GAP, d => like(d, t[j] ? LIT : DULL, 45)) < 0.6) bad('lit');
              // (its arrows, by their colour, dull or not: far out there are only the heads, and a little before each there is nothing, a little behind it the arrow. `s`: 1 with the clock as it is painted)
              const hue = d => k ? d[2] - d[0] > 60 : d[0] - d[2] > 60, s = k ? -1 : 1, m = 360, ring = r => Array.from({ length: m }, (_, i) => hue(dot(p[0] + r * Math.cos(i * 2 * Math.PI / m), p[1] + r * Math.sin(i * 2 * Math.PI / m)))), O = ring(0.35 * GAP), I = ring(0.28 * GAP), heads = []; for (let i = 0; i < m; i++) if (O[i] && ![1, 2, 3, 4].some(d => O[(i + m - d) % m])){ let l = 0; while ([0, 1, 2].some(d => O[(i + l + d) % m]) && l < m) l++; heads.push(i + l / 2); } if (heads.length !== 3) bad('arrows'); for (const a of heads){ const q = d => I[Math.round(a + s * d + 2 * m) % m]; out.points++; if (!q(-30) || q(34)) bad('points'); } });
          const red = H.concat(M.jam).filter((p, i) => i >= H.length && !like(dot(...p), STUCK)).length; if (red) bad('red'); let spots = 0; for (let y = 0.06; y < 0.94; y += 0.004) for (let x = 0; x < 1; x += 0.004) if (like(dot(x, y), STUCK, 12) && !M.jam.some(m => Math.hypot(m[0] - x, m[1] - y) < 0.04)) spots++; if (spots) bad('red elsewhere'); };
        for (const X of [...B, ...more.slice(0, 10)]) for (const done of [false, true]){ const w = D.worldOf(X); if (done){ for (const m of X.way){ D.make(w, m, 0); D.settle(w); } D.run(w, 1); } look(w, 1); }
        // (a train of cogs with one of them in the air: what comes after it stands till it is down)
        { const X = B[4], w = D.worldOf(X), m = X.way[X.par - 1]; for (const m of X.way.slice(0, -1)){ D.make(w, m, 0); D.settle(w); } D.run(w, 49.9); D.make(w, m, 50); D.run(w, 50.1); const up = D.meshOf(w), S1 = w.S.filter((_, i) => i !== m[0]), a = walk(X, S1); if (!w.fly.has(m[0]) || up.way[m[0]] || w.S.some((h, i) => i !== m[0] && up.way[i] !== (a.stuck ? 0 : a.s.get(h) || 0))) bad('in the air'); D.run(w, 50.4); const b = walk(X, w.S); if (w.fly.size || w.S.some((h, i) => w.mesh.way[i] !== (b.stuck ? 0 : b.s.get(h) || 0))) bad('down'); }
        out.shade = 0; for (const X of [...B, ...more.slice(0, 5)]){ const mean = n => { const S = sheet(n); D.paint(S, D.worldOf(X), 0); const d = S.ctx.getImageData(0, 0, n, n).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i] / n / n; return s; }, a = mean(448), b = mean(192); out.shade = Math.max(out.shade, ...a.map((v, i) => Math.abs(v - b[i]))); } }
      // (a finger that goes to a peg, a little shaken, and is then still and looked at again and again)
      { let n = 0, first = 0, still = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), m = pick(all(X, X.S)), p0 = H[X.S[m[0]]], q0 = [p0[0] + (R() - 0.5) * 0.09, p0[1] + (R() - 0.5) * 0.09], a = 2 * Math.PI * R(), p1 = [H[m[1]][0] + 0.06 * R() * Math.cos(a), H[m[1]][1] + 0.06 * R() * Math.sin(a)], t = D.find(w, q0, true); if (!t || t.i !== m[0]){ bad('take'); continue; } D.hold(w, t); let f = null; for (let k = 1; k <= 12; k++){ const q = [0, 1].map(j => q0[j] + (p1[j] - q0[j]) * k / 12 + (R() - 0.5) * 0.012); f = D.find(w, q, false); D.hold(w, f); for (let y = 0; y < 2; y++) if (JSON.stringify(D.find(w, q, false)) !== JSON.stringify(f)) still++; }
          n++; if (Array.isArray(f) && f[0] === m[0] && f[1] === m[1]) first++; for (const q of [H[pick(X.S.filter((_, i) => i !== m[0]))], [0.5, 1.2], [-0.3, 0.4]]){ const f = D.find(w, q, false); if (Array.isArray(f) || f.i !== m[0]) bad('not home'); D.find(w, H[m[1]], false); } } out.aim = [first / n, still]; for (const X of B){ const w = D.worldOf(X); for (const h of X.S.slice(X.loose)) if (D.find(w, H[h], true)) bad('not loose'); for (let k = 0; k < 60; k++){ const q = [R(), R()], d = Math.min(...X.S.slice(0, X.loose).map(h => Math.hypot(H[h][0] - q[0], H[h][1] - q[1]) - GAP / 2)); if (d > 0.045 && D.find(w, q, true)) bad('bare'); if (d < 0 && !D.find(w, q, true)) bad('take'); } } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W, first = w.S.join(); let early = false, same = true; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); const want = w.next.join(), seen = w.marks; D.onto(w, null); same = same && w.shown.join() === w.S.join() && w.marks === D.wrongIn(w, w.S); D.play(g, m); same = same && w.S.join() === want && w.marks === seen && w.shown.join() === want; D.settle(w); });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S.join() === first && g.state === 'play' && !w.made; });
      // (on its way, by a clock of its own: no leaps, there and at rest in time, the wheels lit and dull with it; and a move let go of goes on from where it is, and all goes on turning from where it was)
      { const o = []; for (const X of B){ const w = D.worldOf(X), m = X.way[0], from = H[X.S[m[0]]]; D.make(w, m, 50); let t = 50, last = from, leap = Math.hypot(H[m[1]][0] - from[0], H[m[1]][1] - from[1]), smooth = true, mid = false, spin = w.turn.slice(); while (w.on && t < 60){ t += 1 / 60; D.run(w, t); const q = D.seen(w, t)[m[0]], s = Math.hypot(q[0] - last[0], q[1] - last[1]); if (s > 0.3 * leap + 1e-9 || w.turn.some((v, i) => Math.abs(v - spin[i]) > 0.13)) smooth = false; if (s > 0.02 * leap) mid = true; last = q; spin = w.turn.slice(); } o.push(smooth && mid && t - 50 < 1 && last[0] === H[m[1]][0] && last[1] === H[m[1]][1] && w.mood.every((v, i) => v === (w.marks >> i & 1))); }
        const X = B[2], g = test(X), w = g.W, m = X.way[0]; D.onto(w, m); wait(0.08); const a = D.seen(w, clock())[m[0]]; D.onto(w, null); D.play(g, m); const b = D.seen(w, clock())[m[0]]; o.push(w.on && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.1 && Math.hypot(a[0] - H[X.S[m[0]]][0], a[1] - H[X.S[m[0]]][1]) > 0.01); D.undo(g, true); o.push(w.on && w.S === X.S && w.shown === X.S && w.marks === D.wrongIn(w, X.S)); const u = D.worldOf(X, w); o.push(u.turn.every((v, i) => Math.abs(v - w.turn[i]) < 1e-9)); out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, goes = 0; for (let t = 0; o && t < o.T; t += 0.1){ const was = o.w.turn[X.loose], w = o.w; D.stepIdle(o, t); if (o.w === w && o.w.turn[X.loose] - was > 0.05) goes++; if (o.w.held && o.w.next) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 5, won > 20, aimed > 3 * X.way.length, goes > 20] : null; }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, h = w.held; return { made: w.made, hist: g.hist.length, state: g.state, on: Array.isArray(h) ? h.join() : h ? 'home ' + h.i : null, next: !!w.next, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const [X, H] = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug; return [D.gameAt(c, r).W.X, D.C.HOLES]; }, at), M = page.mouse;
    const pix = q => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, q);
    const corner = [await pix([0.4, 0.4]), await pix([0.6, 0.4]), await pix([0.4, 0.6])], clockwise = (corner[1][0] - corner[0][0]) * (corner[2][1] - corner[0][1]) - (corner[1][1] - corner[0][1]) * (corner[2][0] - corner[0][0]) > 0;   // (the picture is seen as it is painted, not from behind)
    const hole = i => page.evaluate(([[c, r], i]) => window.getFieldApp()._debug.gameAt(c, r).W.shown[i], [at, i]), to = async h => { await M.move(...await pix(H[h]), { steps: 6 }); await drawn(page, 60); }, [i0, h0] = X.way[0], h1 = H.findIndex((_, h) => h !== h0 && !X.S.includes(h));
    await M.move(...await pix(H[X.S[i0]])); await M.down(); await drawn(page, 500); const taken = await state(); await to(h0); await drawn(page, 300); const one = await state(); await to(h1); await drawn(page, 300); const other = await state(); await to(X.S[i0]); await drawn(page, 300); const home = await state(); await M.up(); await drawn(page, 400); const away = await state();
    await M.dblclick(...await pix(H[X.S[i0]])); await drawn(page, 2000); const twice = await state();
    const act = async m => { await M.move(...await pix(H[await hole(m[0])])); await M.down(); await drawn(page, 60); await to(m[1]); await drawn(page, 120); const h = await state(); await M.up(); await drawn(page, 700); return { ...await state(), was: h.on }; };
    const first = await act(X.way[0]); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 700); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    // (the one just played, near and far: it goes on turning, and it stands)
    const stands = await page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, w = D.gameAt(c, r).W, see = px => { for (let i = 0; i < 3; i++) window.__lookAt([c, r], px); const a = w.turn.slice(), t = performance.now(); let n = 0, last = null; while (performance.now() - t < 300){ window.__lookAt([c, r], px); const S = [...D.SLOTS.f, ...D.SLOTS.c].find(S => S.w === w); if (S && S.last !== last){ n++; last = S.last; } const u = performance.now(); while (performance.now() - u < 12); } return [Math.max(...w.turn.map((v, i) => Math.abs(v - a[i]))), n]; }, near = see(400), far = see(100), again = see(100); return near[0] > 0.1 && near[1] > 3 && again[0] < 1e-9 && again[1] < 2 ? '' : JSON.stringify([near, far, again]); }, at);
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.1, 0.3, 0.5, 0.7, 0.9].map(u => [u, 0.97]).find(q => X.S.every(h => Math.hypot(H[h][0] - q[0], H[h][1] - q[1]) > 0.14))); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const run = m => m.join(), real = clockwise && !stands && taken.on === 'home ' + i0 && taken.held && !taken.next && !taken.made && one.on === run([i0, h0]) && one.next && other.on === run([i0, h1]) && other.next && home.on === 'home ' + i0 && !home.next && !away.made && !away.held && !away.on && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === run(X.way[0]) && !undone.made && !undone.hist && undone.apart === 1 && by.every((s, k) => s.was === run(X.way[k]) && s.made === k + 1 && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.looks === 1500 && p.stuck > 300 && p.pars.length === 15 && p.hand[0] > 20 && p.hand[1] < 19 && p.hand[2] < 11 && p.turned > 150 && p.faces.every(k => k > 20) && p.points > 150 && p.shade < 2 && p.aim[0] > 0.99 && !p.aim[1] && p.play.every(Boolean) && p.glide.length === 8 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, clockwise, stands, taken, one, other, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Pinwheels (${p.kinds.join(', ')} wheels/loose cogs/moves by level, the worker's board the page's own; ${p.looks} standings go as a plain walk from cog to cog has it, ${p.stuck} of them stuck; ${p.pars.length} pars the fewest by a plain search, and more than joining the wheels up takes; one wheel after another makes ${p.hand.join(', ')} of 60 boards at levels 2, 3 and 5; ${p.turned} cogs turned the way they should, all as fast, teeth between teeth; ${p.faces[1]} wheels lit and ${p.faces[0]} dull, ${p.points} arrows with their points before their tails; small and large pictures as light, to ${p.shade.toFixed(1)} of 255; a finger on the peg it goes to ${(100 * p.aim[0]).toFixed(0)} times in 100, never changing while it is still; the preview what came, ↶ gives it back; near by it goes on turning, far off it stands; taken, over two pegs, home, the answer in full page, double-clicked)`);
  }

  // PAINT CUBE (Dec 27: "suggest another new game we could create", and to the one put forward, "yes, build Paint cube"): the board a worker makes is the one the page makes; each has the squares, frames and par its level says, all three colours if it has three frames, and an answer that ends with every frame right and not before; where the cube is, how it lies and
  // what it prints, by a die of six faces tipped over a square at a time, for rolls anyhow; the par the fewest there is, by a plain search, and past level 1 more than it takes to roll over every frame whatever that prints; a hand that sees to one frame after another misses it often; the cube as the field has it: the colour on each side what the die says, the whole way over
  // on the board and neither in it nor over it, no leaps, the top going over forward, and the face that comes down the one that prints; the picture: a frame's colour round it, paper or the last print in it, a white line round one that is right, and with the cube in the hand a dot of the colour that would land on every square it can go to and on no other; small and large as light;
  // a finger that goes some squares along a line has that roll, however it shakes and wherever on the cube it took hold, no further than the edge, and none back where it began; bare ground is nothing to take; what is seen printed on the way is what comes; three stars at par, two for one more; ↶ rolls it back and takes the prints off; let go, it goes on from where it is; a
  // board begun again rolls home; a board no one plays comes to its answer, its cube where the board says by the end of each move, and no leaps; the beads and stars on the near edge; far off the cube stands where it is at first, on the shared pictures too. Then on the screen: the colours on top and on the side to you, as bright as they should be, before and after a roll; and with a real mouse, as Pinwheels.
  {
    current = 'paintcube'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'paintcube'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C, CUBE } = D, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); };
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 25 }, (_, i) => C.board(900 + i, 1 + i % 5));
      // (its own reckoning: a die, the colours above, below, right, left, near and far, tipped one square at a time. `go`: where it is after a roll, how it lies, and the prints; null off the board)
      const first = X => { const [a, b, c] = C.LIES[X.lie]; return { x: X.at % X.n, y: Math.floor(X.at / X.n), f: [a, a, b, b, c, c], ink: X.M.map(() => -1) }; }, tip = ([u, d, r, l, n, f], w) => w === 0 ? [l, r, u, d, n, f] : w === 1 ? [r, l, d, u, n, f] : w === 2 ? [f, n, r, l, u, d] : [n, f, r, l, d, u];
      const go = (X, s, [w, k]) => { let { x, y, f } = s; const ink = s.ink.slice(); for (; k > 0; k--){ x += [1, -1, 0, 0][w]; y += [0, 0, 1, -1][w]; if (x < 0 || y < 0 || x >= X.n || y >= X.n) return null; f = tip(f, w); X.M.forEach((m, i) => { if (m[0] === y * X.n + x) ink[i] = f[1]; }); } return { x, y, f, ink }; }, right = (X, s) => s.ink.every((c, i) => c === X.M[i][1]), same = (X, S, s) => S.q === s.y * X.n + s.x && S.ink.join() === s.ink.join() && C.LIES[S.o].join() === [s.f[1], s.f[2], s.f[4]].join();
      const all = (X, s) => { const o = []; for (let w = 0; w < 4; w++) for (let k = 1; k < X.n; k++){ const t = go(X, s, [w, k]); if (t) o.push([[w, k], t]); } return o; };
      out.kinds = B.map(X => X.n + '/' + X.M.length + '/' + X.par); out.rolls = 0; for (const X of [...B, ...more]){
        if (X.easy || X.way.length !== X.par || new Set([X.at, ...X.M.map(m => m[0])]).size !== X.M.length + 1 || X.M.some(([q, c]) => q < 0 || q >= X.n * X.n || c < 0 || c > 2) || new Set(X.M.map(m => m[1])).size < Math.min(3, X.M.length) || !D.LV[X.lv - 1].of.some(([n, k, par]) => n === X.n && k === X.M.length && par === X.par)) bad('fit');
        let s = first(X), S = X.S; if (!same(X, S, s)) bad('start'); for (const m of X.way){ if (right(X, s)) bad('answer'); s = go(X, s, m); S = C.rolled(X, S, m); if (!s || !same(X, S, s)) bad('answer'); } if (!right(X, s) || C.wrong(X, S)) bad('answer');
        s = first(X); S = X.S; for (let z = 0; z < 40; z++){ const [m, t] = pick(all(X, s)); if (C.room(X.n, S.q, m[0]) < m[1] || go(X, s, [m[0], C.room(X.n, S.q, m[0]) + 1])) bad('room'); s = t; S = C.rolled(X, S, m); out.rolls++; if (!same(X, S, s) || X.M.some((q, i) => (C.wrong(X, S) >> i & 1) !== (s.ink[i] === q[1] ? 0 : 1))) bad('rolls'); } }
      // (the par, by a plain search; and in how few every frame could be rolled over, whatever that printed)
      { out.pars = ''; for (const X of [...more.slice(0, 15), ...B]){ let L = [first(X)], less = false, plain = false; const key = s => s.x + ' ' + s.y + ' ' + s.f + ' ' + s.ink, was = new Set(L.map(key)); for (let d = 1; d < X.par && !less; d++){ const N = []; for (const s of L) for (const [, t] of all(X, s)){ const k = key(t); if (was.has(k)) continue; was.add(k); if (right(X, t)) less = true; if (t.ink.every(c => c >= 0)) plain = true; N.push(t); } L = N; } out.pars += X.par + (less ? '!' : '') + (X.lv > 1 && !plain ? '?' : ''); } }
      // (a hand that sees to one frame more after another, each in the fewest rolls)
      { const count = (X, s) => s.ink.reduce((a, c, i) => a + (c === X.M[i][1]), 0), tried = (lv, N) => { let n = 0; for (let i = 0; i < N; i++){ const X = C.board(1300 + i, lv); let s = first(X), used = 0; while (!right(X, s) && used < X.par){ const now = count(X, s); let L = [s], hit = []; const was = new Set(); while (!hit.length){ used++; const N = []; for (const a of L) for (const [, t] of all(X, a)){ if (count(X, t) > now) hit.push(t); const k = [t.x, t.y, t.f, X.M.map((m, i) => t.ink[i] === m[1])].join(); if (was.has(k)) continue; was.add(k); N.push(t); } L = N; } s = pick(hit); } if (right(X, s) && used <= X.par) n++; } return n; }; out.hand = [[2, 60], [3, 200], [5, 60]].map(q => tried(...q)); }
      // (the cube as the field has it: the colours are read off the piece itself, turned as it is. `faces(p)`: the colour above, below, right, left, near and far, null where no face looks that way)
      const THREE = window.FIELD_WORLD.THREE, G = A.itemGeometries.pcCube(THREE), pos = G.attributes.position, col = G.attributes.color, hue = D.INK.map(c => [c >> 16 & 255, c >> 8 & 255, c & 255].map(v => v / 255)), nrm = G.attributes.normal, seen = []; for (let i = 0; i < pos.count; i += 3){ const c = [col.getX(i), col.getY(i), col.getZ(i)], k = hue.findIndex(h => h.every((v, j) => Math.abs(v - c[j]) < 0.01)); if (k >= 0) seen.push([k, new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i))]); }
      const WAYS = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(v => new THREE.Vector3(...v)), quat = q => new THREE.Quaternion(...q), faces = q => WAYS.map(w => { const L = new Set(seen.filter(([, n]) => n.clone().applyQuaternion(quat(q)).dot(w) > 0.999).map(s => s[0])); return L.size === 1 ? [...L][0] : null; }), corners = [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => new THREE.Vector3(x, y, z)))), low = q => Math.min(...corners.map(v => v.clone().applyQuaternion(quat(q)).y));
      if (seen.length < 60 || WAYS.some((_, i) => faces([0, 0, 0, 1])[i] !== [0, 0, 1, 1, 2, 2][i])) bad('piece');
      { out.tips = 0; for (let z = 0; z < 24; z++){ const X = pick([...B, ...more]), w = D.worldOf(X); let s = first(X); for (let y = 0; y < 3; y++){ const [m, t] = pick(all(X, s)), q = D.side(X), from = D.mid(X, s.y * X.n + s.x), dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][m[0]]; D.make(w, m, 0); let gone = 0; const P0 = w.path[0]; for (let i = 0; i <= 40 * m[1]; i++){ const a = i / 40, P = (P0.a = a, D.pose(w)), go2 = (P.u - from[0]) * dir[0] + (P.v - from[1]) * dir[1], side = Math.abs((P.u - from[0]) * dir[1]) + Math.abs((P.v - from[1]) * dir[0]); if (Math.abs(P.up + low(P.rot) * P.e) > 1e-4) bad('on the board'); if (go2 < gone - 1e-9 || go2 - gone > 0.09 * q || side > 1e-9) bad('smooth'); gone = go2;
              if (i % 40 === 0 || i % 40 === 3 || i % 40 === 37){ const u = go(X, s, [m[0], Math.round(a)]) || s, f = faces(P.rot); out.tips++; if (f.some((c, j) => c !== u.f[j])) bad('faces'); } else if (i % 40 === 20){ if (Math.abs(P.up - P.e * Math.SQRT1_2) > 1e-6) bad('over its edge'); const lean = new THREE.Vector3(dir[0], 1, dir[1]).normalize(), top = seen.find(([, n]) => n.clone().applyQuaternion(quat(P.rot)).dot(lean) > 0.999), u = go(X, s, [m[0], Math.floor(a)]) || s; if (!top || top[0] !== u.f[0]) bad('forward'); } } if (Math.abs(gone - m[1] * q) > 1e-9) bad('there'); D.roll(w, 99); s = t; if (w.path.length || !same(X, w.at, s)) bad('lands'); } } }
      // (the picture)
      { const n = 900, sheet = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: n < 200 ? 'c' : 'f' }; }, S = sheet(n), dot = (x, y) => S.ctx.getImageData(Math.round(x * n), Math.round(y * n), 1, 1).data, like = (d, c, t = 36) => Math.abs(d[0] - c[0]) + Math.abs(d[1] - c[1]) + Math.abs(d[2] - c[2]) < t, INK = D.INK.map(c => [c >> 16 & 255, c >> 8 & 255, c & 255]), WHITE = [255, 255, 255], PAPER = [255, 253, 246]; out.frames = [0, 0, 0]; out.dots = 0;
        const look = (X, w, s) => { D.paint(S, w, 0); const q = D.side(X), dots = new Map(w.held ? all(X, s).map(([, t]) => [t.y * X.n + t.x, t.f[1]]) : []); for (let i = 0; i < X.n * X.n; i++){ const [x, y] = D.mid(X, i), j = X.M.findIndex(m => m[0] === i), rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => dot(x + a * 0.375 * q, y + b * 0.375 * q)), line = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => dot(x + a * 0.455 * q, y + b * 0.455 * q)), in4 = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => dot(x + a * 0.25 * q, y + b * 0.25 * q)), mid = dot(x, y);
            if (dots.has(i)){ out.dots++; if (!like(mid, INK[dots.get(i)])) bad('dots'); } if (w.held && i === s.y * X.n + s.x) continue; if (j < 0){ if (!dots.has(i) && !like(mid, [236, 226, 206], 60) || in4.some(d => !like(d, [236, 226, 206], 60))) bad('bare squares'); continue; }
            const want = X.M[j][1], ink = s.ink[j], k = ink < 0 ? 0 : ink === want ? 2 : 1; out.frames[k]++; if (rim.some(d => !like(d, INK[want]))) bad('rim'); if (in4.some(d => !like(d, ink < 0 ? PAPER : INK[ink]))) bad('print'); if (!dots.has(i) && (k ? !like(mid, WHITE) : like(mid, PAPER) || like(mid, WHITE))) bad('mark'); if (line.every(d => like(d, WHITE, 9)) !== (k === 2)) bad('white line'); } };
        for (const X of [...B, ...more.slice(0, 10)]){ const w = D.worldOf(X); let s = first(X); look(X, w, s); D.hold(w, [0, 0]); look(X, w, s); D.hold(w, null); for (let y = 0; y < 8; y++){ const [m, t] = y < X.way.length && X.lv % 2 ? [X.way[y], go(X, s, X.way[y])] : pick(all(X, s)); D.make(w, m, 0); D.roll(w, 99); s = t; look(X, w, s); } }
        out.shade = 0; for (const X of [...B, ...more.slice(0, 5)]){ const mean = n => { const S = sheet(n); D.paint(S, D.worldOf(X), 0); const d = S.ctx.getImageData(0, 0, n, n).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i] / n / n; return s; }, a = mean(448), b = mean(192); out.shade = Math.max(out.shade, ...a.map((v, i) => Math.abs(v - b[i]))); } }
      // (a finger that goes some squares along a line, a little shaken, from anywhere on the cube)
      { let n = 0, hit = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), q = D.side(X), [[d, k]] = pick(all(X, first(X))), p0 = D.mid(X, X.at), a = [p0[0] + (R() - 0.5) * 0.9 * q, p0[1] + (R() - 0.75) * 1.2 * q], over = z % 4 ? 0 : 3, on = k + over, dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][d], t = D.find(w, a, true); if (!t || t[1]){ bad('take'); continue; } D.hold(w, t); let f = t; const to = [0, 1].map(j => a[j] + dir[j] * on * q + (R() - 0.5) * 0.7 * q); for (let i = 1; i <= 12; i++){ f = D.find(w, [0, 1].map(j => a[j] + (to[j] - a[j]) * i / 12 + (R() - 0.5) * 0.02 * q), false); D.hold(w, f); }
          n++; if (f[0] === d && f[1] === Math.min(on, C.room(X.n, X.at, d))) hit++; const home = D.find(w, [a[0] + 0.2 * q * (R() - 0.5), a[1] + 0.2 * q * (R() - 0.5)], false); if (!D.begun(home)) bad('not home'); D.hold(w, home); D.run(w, 5); for (let i = 1; i < 40; i++) D.run(w, 5 + i / 20); if (w.path.some(s => s.a > 0.11)) bad('not home'); }
        out.aim = hit / n; for (const X of [...B, ...more]){ const w = D.worldOf(X), q = D.side(X), p = D.mid(X, X.at); for (let k = 0; k < 40; k++){ const a = [R(), R()], x = Math.abs(a[0] - p[0]) / q, y = (a[1] - p[1]) / q, t = D.find(w, a, true); if (t && (x > 0.75 || y > 0.75 || y < -1.4)) bad('bare'); if (!t && x < 0.5 && y < 0.5 && y > -1) bad('take'); } } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W; let early = false, same = true, t = 50; X.way.forEach(m => { early = early || g.state !== 'play'; D.onto(w, m); for (let i = 0; i < 200; i++) D.run(w, t += 0.02); const seen = JSON.stringify(D.inkOf(w)); D.onto(w, null); D.play(g, m); for (let i = 0; i < 200; i++) D.run(w, t += 0.02); same = same && !w.path.length && JSON.stringify(D.inkOf(w)) === seen && w.S.ink.join() === w.at.ink.join() && w.S.q === w.at.q; });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S === X.S && g.state === 'play' && !w.made; });
      // (on its way: no leaps and there in time, each print there when the cube has come down on it and not before; let go of, it goes on from where it is; taken back, it rolls back, a second one after the first, and begun again it rolls home, and the prints go as it goes)
      { const o = [], where = w => { const P = D.pose(w); return [P.u, P.v, P.up]; }, off = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), film = (X, w, t, secs) => { let last = where(w), fine = true, mid = 0; const q = D.side(X), end = t + secs; w.last = 0; D.run(w, t, false); while (w.path.length && t < end){ t += 1 / 60; const was = D.inkOf(w).ink.join(); D.run(w, t, false); const p = where(w), s = off(p, last); if (s > 0.75 * q) fine = false; if (s > 1e-6) mid++; if (D.inkOf(w).ink.join() !== was && Math.min(...X.M.map(m => { const c = D.mid(X, m[0]); return Math.hypot(c[0] - p[0], c[1] - p[1]); })) > 0.62 * q) fine = false; last = p; } return fine && mid > 3 && !w.path.length; };
        for (const X of B){ const w = D.worldOf(X), n = X.way[0][1]; D.make(w, X.way[0], 50); const f = film(X, w, 50, 0.25 + n / CUBE.SLOW); o.push(f && w.at.q === w.S.q); for (const m of X.way.slice(1)){ D.make(w, m, 60); film(X, w, 60, 9); } const u = D.worldOf(X, w), a = off(where(u), where(w)); o.push(a < 1e-9 && u.S === X.S && D.inkOf(u).ink.join() === w.S.ink.join() && film(X, u, 70, 2.4) && u.at === X.S); }
        const X = B[4], g = test(X), w = g.W, m = X.way[0]; D.onto(w, m); D.run(w, 80); D.run(w, 80.1); D.run(w, 80.17); const a = where(w); D.onto(w, null); D.play(g, m); const b = where(w); o.push(off(a, b) < 1e-9 && off(a, [...D.mid(X, X.at), a[2]]) > 0.01); for (let i = 1; i < 200; i++) D.run(w, 80.17 + i / 60); D.play(g, X.way[1]); for (let i = 1; i < 200; i++) D.run(w, 90 + i / 60); const c = where(w); D.undo(g, true); D.undo(g, true); o.push(off(where(w), c) < 1e-9 && w.path.length === 2 && w.S === X.S && film(X, w, 100, 2) && w.at === X.S); out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0, fine = true, last = null; const spots = new Set(); for (let t = 0; o && t < o.T; t += 0.05){ D.stepIdle(o, t); const P = D.pose(o.w), m = D.mid(X, o.w.S.q); if (last && Math.hypot(P.u - last.u, P.v - last.v) > 1.3 * D.side(X)) fine = false; last = P; if (o.w.made && (t - 2.4) % 2.2 > 1.9){ late++; if (Math.hypot(P.u - m[0], P.v - m[1]) > 1e-6) fine = false; } spots.add(P.u.toFixed(3) + P.v.toFixed(3)); if (o.w.held && o.w.held[1]) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 10, won > 40, aimed > 6 * X.way.length, spots.size > 40, late > 3 * X.way.length && fine] : null; }
      // (its pieces: the cube where it lies, its shadow near by, the beads and the stars on the near edge; and with every shared picture the cube of that board)
      { const X = B[2], g = test(X), L = () => D.piecesOf(X, g.W, g, clock() + 9, { kind: 'x' }, false), of = (L, k) => L.filter(i => i.kind === k), cube = L => { const c = of(L, 'pcCube'), P = D.pose(g.W); return c.length === 1 && c[0].u === P.u && c[0].v === P.v && c[0].lift === P.up && c[0].rot === P.rot && of(L, 'pcShade').length === 1; }, a = L(), here = cube(a); for (const m of X.way) D.play(g, m); for (let i = 0; i < 400; i++) D.run(g.W, 50 + i / 60); const b = L(), stars = b.filter(i => /^tg/.test(i.kind)), beads = of(a, 'pcBead'); D.BEST.delete(g.idx + '@' + g.lv); if (!here || !cube(b)) bad('cube there'); if (beads.length !== X.par || beads.some(i => i.v < 0.94 || i.u > 0.45) || stars.length !== 3 || stars.some(i => i.v < 0.94 || i.u < 0.6) || a.some(i => /^tg/.test(i.kind))) bad('near edge');
        if (D.STILLS.some(P => { const c = P.on, m = P.S && P.S.w && D.mid(P.S.w.X, P.S.w.X.at); return !c || c.length !== 1 || c[0].kind !== 'pcFar' || Math.hypot(c[0].u - m[0], c[0].v - m[1]) > 1e-9; })) bad('far cubes'); }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W; return { made: w.made, hist: g.hist.length, state: g.state, on: w.held ? w.held.join() : null, path: w.path.length, ink: D.inkOf(w).ink.join(), S: w.S.ink.join(), q: w.S.q, held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => window.getFieldApp()._debug.gameAt(c, r).W.X, at), M = page.mouse, sq = 0.88 / X.n, mid = q => [0.06 + (q % X.n + 0.5) * sq, 0.045 + (Math.floor(q / X.n) + 0.5) * sq];
    const pix = ([u, v, h = 0]) => page.evaluate(([u, v, h]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0.02 + h * bW, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v, h]);
    // (what is on the screen: the colour on top of the cube and on the side to you, a little off the middle of each, where its mark is not; and whether that is the colour the die has there, not much darker)
    const shown = async () => { const { q, o } = await page.evaluate(([c, r]) => window.getFieldApp()._debug.gameAt(c, r).W.at, at), [u, v] = mid(q), e = 0.8 * sq, [a, , b] = await page.evaluate(o => window.getFieldApp()._debug.C.LIES[o], o), png = (await page.screenshot()).toString('base64'), P = [await pix([u - 0.33 * e, v - 0.33 * e, e]), await pix([u - 0.33 * e, v + e / 2, 0.83 * e])], [ink, got] = await page.evaluate(async ([png, P]) => { const i = new Image(); await new Promise(ok => { i.onload = ok; i.src = 'data:image/png;base64,' + png; }); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const c = cv.getContext('2d'), k = i.width / innerWidth; c.drawImage(i, 0, 0); return [window.getFieldApp()._debug.INK, P.map(p => [...c.getImageData(Math.round(p[0] * k), Math.round(p[1] * k), 1, 1).data].slice(0, 3))]; }, [png, P]);
      return [a, b].map((k, j) => { const c = [ink[k] >> 16 & 255, ink[k] >> 8 & 255, ink[k] & 255], d = got[j], l = Math.max(...d) / Math.max(...c), near = c.reduce((s, x, i) => s + Math.abs(x - d[i] / l), 0); return near < 70 && l > (j ? 0.55 : 0.85) ? 'ok' : JSON.stringify([k, d]); }); };
    const start = await shown(), drag = async (m, q0, by = m[1]) => { const [u, v] = mid(q0), g = by * sq; await M.move(...await pix([u + [g, -g, 0, 0][m[0]], v + [0, 0, g, -g][m[0]]]), { steps: 6 }); await drawn(page, 60); }, m0 = X.way[0], other = [0, 1, 2, 3].find(d => d >> 1 !== m0[0] >> 1 && (d === 0 ? X.at % X.n < X.n - 1 : d === 1 ? X.at % X.n > 0 : d === 2 ? X.at < X.n * (X.n - 1) : X.at >= X.n));
    await M.move(...await pix(mid(X.at))); await M.down(); await drawn(page, 500); const taken = await state(); await drag(m0, X.at); await drawn(page, 400); const one = await state(); await drag([other, 1], X.at); await drawn(page, 400); const turned = await state(); await drag(m0, X.at, 0); await drawn(page, 400); const home = await state(); await M.up(); await drawn(page, 400); const away = await state();
    await M.dblclick(...await pix(mid(X.at))); await drawn(page, 2000); const twice = await state();
    const act = async m => { const { q } = await state(); await M.move(...await pix(mid(q))); await M.down(); await drawn(page, 60); await drag(m, q); await drawn(page, 400); const h = await state(); await M.up(); await drawn(page, 500); const s = await state(); return { ...s, was: h.on, seen: h.ink === s.S && s.ink === s.S && !s.path }; };
    const first = await act(m0); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 700); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const m of X.way) by.push(await act(m));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); const end = await shown(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), x0 = await cam(), bare = await pix([0.5, 0.97]); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = [...start, ...end].every(s => s === 'ok') && taken.held && taken.on === '0,0' && !taken.made && one.on === m0.join() && one.path === 1 && turned.on === other + ',1' && turned.path === 1 && /,0$/.test(home.on) && home.ink === X.M.map(() => -1).join() && !away.made && !away.held && !away.on && !away.path && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === m0.join() && first.seen && !undone.made && !undone.hist && !undone.path && undone.q === X.at && undone.apart === 1 && by.every((s, k) => s.was === X.way[k].join() && s.made === k + 1 && s.seen && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.rolls === 1200 && p.pars.length === 20 && p.hand[0] > 20 && p.hand[1] < 52 && p.hand[2] < 13 && p.tips > 300 && p.frames.every(k => k > 25) && p.dots > 60 && p.shade < 2 && p.aim > 0.99 && p.play.every(Boolean) && p.glide.length === 12 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, start, end, taken, one, turned, home, away, twice, first, undone, by, none, slid, X: { ...X, S: 0 } })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Paint cube (${p.kinds.join(', ')} squares a side/frames/rolls by level, the worker's board the page's own; ${p.rolls} rolls as a die tipped square by square has them; ${p.pars.length} pars the fewest by a plain search, and more than rolling over every frame takes; one frame after another makes ${p.hand[0]} of 60 boards at level 2, ${p.hand[1]} of 200 at level 3 and ${p.hand[2]} of 60 at level 5; the cube's own colours as the die's ${p.tips} times on its way, always on the board; ${p.frames.join(', ')} frames empty, wrong and right, ${p.dots} dots of what would land; small and large pictures as light, to ${p.shade.toFixed(1)} of 255; a finger's roll as it was meant ${(100 * p.aim).toFixed(0)} times in 100; what was seen came, ↶ and a new round roll it back; far off it stands; on the screen its colours as bright as they should be, taken, two ways, home, the answer in full page, double-clicked)`);
  }

  // QUICKSILVER (Dec 27: "Suggest another game", and to the one put forward, "Build Quicksilver"): the board a worker makes is the one the page makes; each has the squares, colours, drops, posts and par its level says, no two of a colour side by side, and an answer that ends with each colour in one drop and not before; where the drops
  // come to by drops kept as lists of squares, each gone on a square at a time till it is stopped, for leans anyhow; the par the fewest there is, by a plain search; that a tray can no longer be done, by going through every way it could still stand, and on the first two levels by none of the first leans; a hand that always brings the most together misses par on most; as it is seen: at every
  // step where those lists have it, no leaps, no two drops in one place and none on a post, what has run together joined and nothing else, a neck that grows; the picture: each square of metal in its colour and brighter toward the light, a white line round a colour that is all in one and round no other, dull where there is no way on, the side the tray leans to the darker; small and large
  // as light; a finger that pulls one way, however it shakes and whichever drop it took, has that lean, and none for a little pull or for one back where it began; bare tray is nothing to take, but in full page all of it is; what is seen before it is let go is what comes; three stars at par, two for one more; a spoilt tray ends the round, and ↶ gives it back; ↶ runs the drops back and parts them; let go, it
  // goes on from where it is; a board begun again runs home; a board no one plays comes to its answer, its drops where the board says by the end of each move, and no leaps; beads and stars, and no other piece; far off the drops lie as at first, on the shared pictures too. Then with a real mouse, as Paint cube, and a pull on the bare tray in full page.
  {
    current = 'quicksilver'; const before = failures.length;
    await page.evaluate(() => window.setFieldApp(window.FIELD_APPS.find(a => a.id === 'quicksilver'))); await drawn(page, 1500); const far = await farStill(page);
    const at = [14, 4], fly = async () => { await page.evaluate(([c, r]) => window.getFieldApp()._debug.fly(c, r), at); await page.evaluate(([c, r]) => window.__settle(c, r), at); }; await fly();
    await page.waitForFunction(([c, r]) => !!window.getFieldApp()._debug.gameAt(c, r).W, at, { timeout: 120000 });
    const p = await page.evaluate(([c, r]) => {
      const A = window.getFieldApp(), D = A._debug, { C, TRAY } = D, out = { bad: [] }; let sd = 31; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], idx = D.boardIdx(c, r), lv = D.levelAt(idx), bad = k => { if (!out.bad.includes(k)) out.bad.push(k); }, clock = () => performance.now() / 1000, wait = s => { const t = clock(); while (clock() - t < s); }, WAY = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      out.lv = lv; out.asFirst = D.STILLS.length > 9 && D.STILLS.every(P => P.S && P.S.w && P.S.w.X && P.S.w.S === P.S.w.X.S && !P.S.w.path.length); out.worker = D.WK.list.length > 0 && JSON.stringify(D.BOARDS.get(D.pkey(idx, lv))) === JSON.stringify(C.board(idx, lv)); const B = [1, 2, 3, 4, 5].map(lv => C.board(500 + lv * 43, lv)), more = Array.from({ length: 25 }, (_, i) => C.board(900 + i, 1 + i % 5));
      // (its own reckoning: a drop is a colour and the squares it has, 'x y'. `gone`: the drops after a lean, step by step; null if nothing goes)
      const n8 = s => { const [x, y] = s.split(' ').map(Number); return WAY.map(([a, b]) => (x + a) + ' ' + (y + b)); }, ran = L => { L = L.map(o => ({ k: o.k, on: o.on.slice() })); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i].k === L[j].k && L[i].on.some(s => n8(s).some(t => L[j].on.includes(t)))){ L[i].on.push(...L[j].on); L.splice(j, 1); i = -1; break; } return L; };
      const lie = (X, c = X.S.c) => ran(c.flatMap((k, q) => k < 3 ? [{ k, on: [q % X.n + ' ' + Math.floor(q / X.n)] }] : [])), posts = X => new Set(X.S.c.flatMap((k, q) => k === 8 ? [q % X.n + ' ' + Math.floor(q / X.n)] : [])), say = L => L.map(o => o.k + ':' + o.on.slice().sort().join()).sort().join('/'), won = L => new Set(L.map(o => o.k)).size === L.length;
      const gone = (X, L, d) => { const P = posts(X), to = s => { const [x, y] = s.split(' ').map(Number), a = x + WAY[d][0], b = y + WAY[d][1]; return a < 0 || b < 0 || a >= X.n || b >= X.n ? null : a + ' ' + b; }, film = [L]; for (;;){ const held = new Set(); for (let more = true; more;){ more = false; L.forEach((o, i) => { if (!held.has(i) && o.on.some(s => { const t = to(s); return !t || P.has(t) || L.some((u, j) => j !== i && held.has(j) && u.on.includes(t)); })){ held.add(i); more = true; } }); } if (held.size === L.length) return film.length > 1 ? film : null; L = ran(L.map((o, i) => held.has(i) ? o : { k: o.k, on: o.on.map(to) })); film.push(L); } };
      const last = F => F[F.length - 1], ways = (X, L) => [0, 1, 2, 3].map(d => [d, gone(X, L, d)]).filter(o => o[1]).map(([d, F]) => [d, last(F)]);
      out.kinds = B.map(X => X.n + '/' + X.S.c.filter(k => k < 3).length + '/' + X.par); out.leans = 0; for (const X of [...B, ...more]){
        const L0 = lie(X), of = [0, 1, 2].map(k => L0.filter(o => o.k === k).length); if (X.risky || X.way.length !== X.par || L0.some(o => o.on.length > 1) || !D.LV[X.lv - 1].of.some(([n, cols, each, post, par]) => n === X.n && cols === X.cols && par === X.par && posts(X).size === post && of.every((v, k) => v === (k < cols ? each : 0)))) bad('fit');
        let L = L0, c = X.S.c; for (const [d] of X.way){ if (won(L)) bad('answer'); L = last(gone(X, L, d) || [L]); c = C.leaned(X.n, c, d) || c; if (say(lie(X, c)) !== say(L)) bad('answer'); } if (!won(L) || C.over(X.n, c, X.cols)) bad('answer');
        L = L0; c = X.S.c; for (let z = 0; z < 30; z++){ const d = Math.floor(R() * 4), F = gone(X, L, d), t = C.leaned(X.n, c, d); out.leans++; if (!F !== !t){ bad('leans'); break; } if (!t) continue; L = last(F); c = t; if (say(lie(X, c)) !== say(L) || !C.over(X.n, c, X.cols) !== won(L)){ bad('leans'); break; } if (won(L)){ L = L0; c = X.S.c; } } }
      // (the par, by a plain search)
      { out.pars = ''; for (const X of [...B, ...more.slice(0, 10)]){ let L = [lie(X)], less = false; const was = new Set(L.map(say)); for (let d = 1; d < Math.min(X.par, 6) && !less; d++){ const N = []; for (const s of L) for (const [, t] of ways(X, s)){ const k = say(t); if (was.has(k)) continue; was.add(k); if (won(t)) less = true; N.push(t); } L = N; } out.pars += X.par + (less ? '!' : ''); } }
      // (whether it can still be done, by every way it could stand from there)
      { out.dead = 0; out.live = 0; const from = (X, c) => { const was = new Set([c.join('')]), Q = [c]; while (Q.length && was.size < 20000){ const a = Q.shift(); if (!C.over(X.n, a, X.cols)) return true; for (let d = 0; d < 4; d++){ const t = C.leaned(X.n, a, d); if (t && !was.has(t.join(''))){ was.add(t.join('')); Q.push(t); } } } return Q.length ? null : false; }; for (let i = 0; i < 90 && out.dead < 14; i++){ const X = C.board(2000 + i, i % 3 ? 5 : 3); let c = X.S.c; for (let z = 0; z < 12; z++){ const O = [0, 1, 2, 3].map(d => C.leaned(X.n, c, d)).filter(Boolean); if (!O.length || !C.over(X.n, c, X.cols)) break; c = pick(O); const v = C.alive(X.n, c, X.cols); if (!v || z === 5){ const w = from(X, c); if (w !== null && w !== v) bad('spoilt'); out[v ? 'live' : 'dead']++; } if (!v) break; } }
        for (let i = 0; i < 30; i++){ const X = C.board(3000 + i, 1 + i % 2); let L = [X.S.c]; for (let k = 0; k < 3; k++) L = L.flatMap(c => [0, 1, 2, 3].map(d => C.leaned(X.n, c, d)).filter(Boolean)); if (L.some(c => from(X, c) === false)) bad('first leans'); } }
      // (a hand that always makes the lean that brings the most together)
      out.hand = [[2, 120], [3, 200], [4, 200]].map(([lv, N]) => { let n = 0; for (let i = 0; i < N; i++){ const X = C.board(1300 + i, lv); let c = X.S.c; for (let k = 0; k < X.par && C.over(X.n, c, X.cols); k++){ const O = [0, 1, 2, 3].map(d => C.leaned(X.n, c, d)).filter(Boolean), m = Math.min(...O.map(t => C.over(X.n, t, X.cols))); if (!O.length) break; c = pick(O.filter(t => C.over(X.n, t, X.cols) === m)); } n += !C.over(X.n, c, X.cols); } return n; });
      // (as it is seen, on its way: at every whole step the drops are where the lists have them; between, they go straight on)
      { out.steps = 0; const spot = V => V.cells.map(o => [o.x, o.y, o.k]); for (let z = 0; z < 40; z++){ const X = pick([...B, ...more]), w = D.worldOf(X); let L = lie(X); for (let y = 0; y < 3; y++){ const O = ways(X, L); if (!O.length || won(L)) break; const [d, t] = pick(O), F = gone(X, L, d), q = D.side(X); if (!D.make(w, [d, 1], 0)){ bad('steps'); break; } const s = w.path[0]; if (s.far !== F.length - 1){ bad('steps'); break; } let was = null, necks = new Map(); for (let i = 0; i <= Math.ceil(s.end * 20); i++){ s.a = Math.min(s.end, i / 20); const V = D.look(w), k = Math.min(s.far, Math.floor(s.a + 1e-9)), now = spot(V);
              if (i % 20 === 0 && k === s.a || s.a === s.end){ out.steps++; const S = F[k], on = S.flatMap(o => o.on.map(p => p + ' ' + o.k)); if (V.cells.length !== on.length || on.some(p => { const [x, y, c] = p.split(' ').map(Number), m = D.mid(X, y * X.n + x); return !V.cells.some(o => o.k === c && Math.hypot(o.x - m[0], o.y - m[1]) < 0.06 * q); })) bad('where'); if (S.map(o => o.k).filter((c, i, A) => A.indexOf(c) === A.lastIndexOf(c)).some(c => !V.one[c]) || V.one.some((v, c) => v && S.filter(o => o.k === c).length !== 1)) bad('all in one'); const pairs = S.reduce((n, o) => n + o.on.reduce((m, p) => m + n8(p).filter(t => o.on.includes(t)).length, 0) / 2, 0); if (V.necks.length !== pairs) bad('necks'); if (s.a === s.end && V.necks.some(o => o.e < 1)) bad('necks'); }
              for (let a = 0; a < now.length; a++){ for (let b = 0; b < a; b++) if (Math.max(Math.abs(now[a][0] - now[b][0]), Math.abs(now[a][1] - now[b][1])) < 0.86 * q) bad('one place'); X.S.c.forEach((v, i) => { if (v !== 8) return; const m = D.mid(X, i); if (Math.max(Math.abs(now[a][0] - m[0]), Math.abs(now[a][1] - m[1])) < 0.86 * q) bad('on a post'); }); }
              if (was && now.some(([x, y, c]) => !was.some(([u, v, e]) => e === c && Math.hypot(x - u, y - v) < 0.12 * q))) bad('leaps'); was = now; for (const o of V.necks) if (!(o.e >= 0 && o.e <= 1)) bad('necks'); } D.slide(w, 99, 99); L = t; if (w.path.length || say(lie(X, w.at.c)) !== say(L)) bad('lands'); } } }
      { let grew = 0; for (const X of B){ const w = D.worldOf(X); for (const m of X.way){ D.make(w, m, 0); const s = w.path[0], sum = a => { s.a = a; return D.look(w).necks.reduce((v, o) => v + o.e, 0); }, a = sum(s.far), b = sum(s.far + 0.4 * TRAY.TAIL), c = sum(s.end); if (a <= b && b <= c && b > a && c > b) grew++; else if (!(a === b && b === c)) bad('neck grows'); D.slide(w, 99, 99); } } out.grew = grew; }
      // (the picture)
      { const n = 900, sheet = n => { const cv = document.createElement('canvas'); cv.width = cv.height = n; return { ctx: cv.getContext('2d', { willReadFrequently: true }), n, t: n < 200 ? 'c' : 'f' }; }, S = sheet(n), dot = (x, y) => S.ctx.getImageData(Math.round(x * n), Math.round(y * n), 1, 1).data, sum = d => d[0] + d[1] + d[2], hue = d => { const [r, g, b] = d; return b > r + 40 ? 1 : r > g + 60 && g < b + 30 ? 2 : r > b + 60 ? 0 : -1; }, dullness = d => (Math.max(d[0], d[1], d[2]) - Math.min(d[0], d[1], d[2])) / Math.max(d[0], d[1], d[2]); out.metal = 0; out.lines = [0, 0];
        for (const X of [...B, ...more.slice(0, 10)]){ const w = D.worldOf(X), q = D.side(X); for (let y = 0; y <= X.way.length; y++){ D.paint(S, w, 0); const V = D.look(w), c = w.S.c; for (const o of V.cells){ out.metal++; const lo = dot(o.x + 0.06 * q, o.y + 0.27 * q), hi = dot(o.x + 0.02 * q, o.y + 0.02 * q); if (hue(lo) !== o.k || sum(hi) <= sum(lo) + 20) bad('metal'); } c.forEach((v, i) => { const m = D.mid(X, i); if (v === 9 && sum(dot(...m)) < 560 || v === 8 && (sum(dot(...m)) > 420 || hue(dot(...m)) > 0)) bad('floor'); if (v < 3){ const L = [[-1, 0], [1, 0], [0, -1]].filter(([a, b]) => { const x = i % X.n + a, y = Math.floor(i / X.n) + b; return x < 0 || y < 0 || x >= X.n || y >= X.n || c[y * X.n + x] !== v; }); if (L.length){ const one = V.one[v], white = L.every(([a, b]) => { const d = dot(m[0] + a * 0.44 * q, m[1] + b * 0.44 * q); return d[0] > 250 && d[1] > 250 && d[2] > 250; }); out.lines[one ? 1 : 0]++; if (white !== one) bad('white line'); } } }); if (y < X.way.length){ D.make(w, X.way[y], 0); D.slide(w, 99, 99); } } }
        { let seen = 0; for (let i = 0; i < 60 && seen < 4; i++){ const X = C.board(2000 + i, 5), w = D.worldOf(X); for (let z = 0; z < 12; z++){ const O = [0, 1, 2, 3].filter(d => C.leaned(X.n, w.S.c, d)); if (!O.length || D.over(w)) break; const had = w.S.c, d = pick(O); D.paint(S, w, 0); const a = D.look(w).cells.map(o => dullness(dot(o.x + 0.06 * D.side(X), o.y + 0.27 * D.side(X)))); D.make(w, [d, 1], 0); D.slide(w, 99, 99); D.paint(S, w, 0); const b = D.look(w).cells.map(o => dullness(dot(o.x + 0.06 * D.side(X), o.y + 0.27 * D.side(X)))), mean = L => L.reduce((s, v) => s + v, 0) / L.length, gone = !C.alive(X.n, w.S.c, X.cols); if (gone !== (D.over(w) === 'spoilt') || (gone ? mean(b) > 0.72 * mean(a) : mean(b) < 0.85 * mean(a))) bad('dull'); if (gone){ seen++; const u = D.worldOf(X); u.S = u.at = { ...w.S.prev }; D.hold(u, [0, 0]); u.lean = 1; D.hold(u, [d, 1]); D.slide(u, 99, 99); if (!(D.look(u).dull === 1)) bad('dull in the hand'); break; } } } out.dull = seen; }
        { const X = B[1], w = D.worldOf(X), g = [0.069, 0.064, 0.862]; for (const d of [0, 1, 2, 3]){ w.tilt = WAY[d].slice(); D.paint(S, w, 0); const e = [0.5, 0.5], at = s => { const L = []; for (let i = 0; i < 40; i++){ const t = 0.03 + 0.94 * i / 39, a = d < 2 ? g[0] + g[2] * (0.5 + s * (d ? -0.488 : 0.488)) : g[0] + g[2] * t, b = d < 2 ? g[1] + g[2] * t : g[1] + g[2] * (0.5 + s * (d === 3 ? -0.488 : 0.488)); L.push(sum(dot(a, b))); } return L.sort((x, y) => x - y)[20]; }; if (at(1) > at(-1) - 90) bad('leaning'); } }
        out.shade = 0; for (const X of [...B, ...more.slice(0, 5)]){ const mean = n => { const S = sheet(n), w = D.worldOf(X); D.make(w, X.way[0], 0); D.slide(w, 99, 99); D.paint(S, w, 0); const d = S.ctx.getImageData(0, 0, n, n).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s[i % 4] += d[i] / n / n; return s; }, a = mean(448), b = mean(192); out.shade = Math.max(out.shade, ...a.map((v, i) => Math.abs(v - b[i]))); } }
      // (a finger that pulls one way, a little shaken, from any drop)
      { let n = 0, hit = 0; for (let z = 0; z < 400; z++){ const X = pick([...B, ...more]), w = D.worldOf(X), q = D.side(X), i = pick([...X.S.c.keys()].filter(i => X.S.c[i] < 3)), p0 = D.mid(X, i), a = [p0[0] + (R() - 0.5) * 1.1 * q, p0[1] + (R() - 0.5) * 1.1 * q], [d] = pick(ways(X, lie(X))), by = 0.085 + 0.3 * R(), t = D.find(w, a, true); if (!t || t[1]){ bad('take'); continue; } D.hold(w, t); let f = t; const off = (R() - 0.5) * 1.2 * by, to = [a[0] + WAY[d][0] * by + (d > 1 ? off : 0), a[1] + WAY[d][1] * by + (d < 2 ? off : 0)]; for (let i = 1; i <= 12; i++){ f = D.find(w, [0, 1].map(j => a[j] + (to[j] - a[j]) * i / 12 + (R() - 0.5) * 0.006), false); D.hold(w, f); }
          n++; if (f[0] === d && f[1] === 1) hit++; for (let i = 0; i < 90; i++) D.run(w, 4 + i / 60, true); const s = w.hand; if (!s || s.a !== s.end || !D.look(w)) bad('there in the hand'); const home = D.find(w, [a[0] + 0.02 * (R() - 0.5), a[1] + 0.02 * (R() - 0.5)], false); if (!D.begun(home)) bad('not home'); D.hold(w, home); for (let i = 0; i < 120; i++) D.run(w, 6 + i / 60, true); if (w.path.some(s => s.a > TRAY.STRAIN + 1e-9)) bad('not home'); D.hold(w, null); for (let i = 0; i < 40; i++) D.run(w, 9 + i / 60, true); if (w.path.length || w.S !== X.S || w.at !== X.S || w.made) bad('not home');
          const u = D.worldOf(X); D.hold(u, D.find(u, a, true)); const g = D.find(u, [a[0] + WAY[d][0] * 0.05, a[1] + WAY[d][1] * 0.05], false); if (!D.begun(g)) bad('a little pull'); }
        out.aim = hit / n; for (const X of [...B, ...more]){ const w = D.worldOf(X), q = D.side(X); for (let k = 0; k < 40; k++){ const a = [R(), R()], m = Math.min(...[...X.S.c.keys()].filter(i => X.S.c[i] < 3).map(i => D.mid(X, i)).map(p => Math.max(Math.abs(a[0] - p[0]), Math.abs(a[1] - p[1])) / q)), t = D.find(w, a, true); if (t && m > 0.7) bad('bare'); if (!t && m < 0.5) bad('take'); } } }
      const test = X => { const g = D.fresh(0, 0); g.idx = 'test' + X.idx; g.lv = X.lv; g.W = D.worldOf(X); return g; };
      out.play = B.map(X => { const g = test(X), w = g.W; let early = false, same = true, t = 50; X.way.forEach(m => { early = early || g.state !== 'play'; w.lean = 1; w.grab = [0, 0]; D.onto(w, m); for (let i = 0; i < 100; i++) D.run(w, t += 0.02, true); const seen = JSON.stringify(D.look(w).cells.map(o => [o.x, o.y, o.k])); D.onto(w, null); D.play(g, m); const a = JSON.stringify(D.look(w).cells.map(o => [o.x, o.y, o.k])); for (let i = 0; i < 100; i++) D.run(w, t += 0.02, true); same = same && a === seen && !w.path.length && w.at === w.S; });
        const k = g.idx + '@' + g.lv, n = w.made, ok = !early && same && g.state === 'done' && n === X.par && D.starsOf(n, X.par) === 3 && D.starsOf(n + 1, X.par) === 2 && D.BEST.get(k) === n; D.BEST.delete(k); while (g.hist.length) D.undo(g, true); return ok && w.S === X.S && g.state === 'play' && !w.made; });
      { let o = null; for (let i = 0; i < 60 && !o; i++){ const X = C.board(2000 + i, 5), g = test(X), w = g.W; for (let z = 0; z < 12 && g.state === 'play'; z++) D.play(g, [Math.floor(R() * 4), 1]); if (g.state === 'spoilt'){ const n = g.hist.length; o = [D.BEST.get(g.idx + '@' + g.lv) === undefined, D.undo(g, true) && g.state === 'play' && g.hist.length === n - 1 && C.alive(X.n, w.S.c, X.cols)]; } D.BEST.delete(g.idx + '@' + g.lv); } out.lost = o; }
      { const w = D.worldOf(B[2]), d = [0, 1, 2, 3].find(d => !C.leaned(B[2].n, B[2].S.c, d)); if (d !== undefined && D.make(w, [d, 1], 0)) bad('no lean'); const F = { n: 5, cols: 1, S: { c: Array(25).fill(9) }, way: [], par: 0 }; F.S.c[0] = F.S.c[4] = 0; F.S.c[1] = 8; const u = D.worldOf(F); if (D.make(u, [1, 1], 0) !== true || D.make(u, [1, 1], 0) !== false || u.made !== 1) bad('no lean'); }
      // (on its way: no leaps and there in time; let go of, it goes on from where it is; taken back, it runs back, a second one after the first, and begun again it runs home)
      { const o = [], where = w => D.look(w).cells.map(c => [c.x, c.y, c.k]), off = (a, b) => Math.max(...a.map(p => Math.min(...b.filter(q => q[2] === p[2]).map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))))), film = (X, w, t, secs, live = true) => { let last = where(w), fine = true, mid = 0; const q = D.side(X), end = t + secs; w.last = 0; D.run(w, t, live); while (w.path.length && t < end){ D.run(w, t += 1 / 120, live); const p = where(w), s = off(p, last); if (s > 0.3 * q) fine = false; if (s > 1e-6) mid++; last = p; } return fine && mid > 6 && !w.path.length; };
        for (const X of B){ const w = D.worldOf(X); D.make(w, X.way[0], 50); const f = film(X, w, 50, 1.2); o.push(f && w.at === w.S); for (const m of X.way.slice(1)){ D.make(w, m, 60); film(X, w, 60, 9); } const u = D.worldOf(X, w), a = off(where(u), where(w)); o.push(a < 1e-9 && u.S === X.S && film(X, u, 70, 3, false) && u.at === X.S); }
        const X = B[4], g = test(X), w = g.W, m = X.way[0]; w.lean = 1; w.grab = [0, 0]; D.onto(w, m); for (let i = 0; i < 9; i++) D.run(w, 80 + i / 60, true); const a = where(w); D.onto(w, null); D.play(g, m); const b = where(w); o.push(off(a, b) < 1e-9 && off(a, where(D.worldOf(X))) > 0.01); for (let i = 1; i < 200; i++) D.run(w, 80.2 + i / 60, true); D.play(g, X.way[1]); for (let i = 1; i < 200; i++) D.run(w, 90 + i / 60, true); const c = where(w); D.undo(g, true); D.undo(g, true); o.push(off(where(w), c) < 1e-9 && w.path.length === 2 && w.S === X.S && film(X, w, 100, 3) && w.at === X.S); out.glide = o; }
      { const X = B[3]; let o = null; for (let i = 0; i < 400 && !o; i++){ o = D.idleOf(X, -5); wait(0.002); } if (o) o.t = 0; let first = 0, won = 0, aimed = 0, late = 0, fine = true, last = null; const T1 = D.consts.MOVE_T, lead = o ? o.T - X.par * T1 - 3.5 : 0, q = D.side(X), spots = new Set(); for (let t = 0; o && t < 2 * o.T - 0.1; t += 1 / 60){ D.stepIdle(o, t); const V = D.look(o.w).cells, P = V.map(c => [c.x, c.y, c.k]), S = D.look(D.worldOf({ ...X, S: { c: o.w.S.c } })).cells, u = t % o.T, k = u - lead; if (last && P.some(p => !last.some(v => v[2] === p[2] && Math.hypot(v[0] - p[0], v[1] - p[1]) < 0.75 * q))) fine = false; last = P; if (o.w.made && k > 0 && k < X.par * T1 && k % T1 > T1 - 0.1 || t > o.T && Math.abs(u - lead) < 0.02){ late++; if (S.some((c, i) => !P.some(p => p[2] === c.k && Math.hypot(p[0] - c.x, p[1] - c.y) < 1e-6))) fine = false; } spots.add(V[0].x.toFixed(2) + V[0].y.toFixed(2)); if (o.w.held) aimed++; else if (!o.w.made) first++; else if (D.over(o.w) === 'done' && o.w.made === X.par) won++; } out.idle = o ? [first > 100, won > 150, aimed > 40 * X.par, spots.size > 10, late > 8 * X.par, fine] : null; }
      // (its pieces: the beads and the stars and no other)
      { const X = B[2], g = test(X), L = () => D.piecesOf(X, g.W, g, clock() + 9, { kind: 'x' }, false), a = L(); for (const m of X.way) D.play(g, m); const b = L(), stars = b.filter(i => /^tg/.test(i.kind)); D.BEST.delete(g.idx + '@' + g.lv); if (a.length !== 1 + X.par || a.slice(1).some(i => i.kind !== 'qsBead' || i.v > 0.04) || stars.length !== 3 || stars.some(i => i.v < 0.94) || b.length !== a.length + 3) bad('pieces'); }
      return out; }, at);
    const state = () => page.evaluate(([c, r]) => { const D = window.getFieldApp()._debug, g = D.gameAt(c, r), w = g.W, s = w.path[0]; return { made: w.made, hist: g.hist.length, state: g.state, on: w.held ? w.held.join() : null, path: w.path.length, seen: s ? s.a === s.end ? s.then.c.join('') : s.a > 0.2 ? '?' : s.base.c.join('') : w.at.c.join(''), S: w.S.c.join(''), held: !!D.HOLD, full: document.body.classList.contains('focus') }; }, at);
    const X = await page.evaluate(([c, r]) => window.getFieldApp()._debug.gameAt(c, r).W.X, at), M = page.mouse, sq = 0.862 / X.n, mid = q => [0.069 + (q % X.n + 0.5) * sq, 0.064 + (Math.floor(q / X.n) + 0.5) * sq], S0 = X.S.c.join('');
    const pix = ([u, v]) => page.evaluate(([u, v]) => { const W = window.FIELD_WORLD, T = W.target, bW = W.boardW(), p = new W.THREE.Vector3(T.boardX + (0.5 - u) * bW, 0.001 * bW, T.boardZ + (0.5 - v) * bW).project(W.camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }, [u, v]);
    // (what is on the screen: each drop's colour just under its middle)
    const shown = async () => { const c = [...(await state()).S].map(Number), L = c.map((k, q) => [k, q]).filter(o => o[0] < 3), P = []; for (const [, q] of L){ const [u, v] = mid(q); P.push(await pix([u + 0.06 * sq, v + 0.25 * sq])); } const png = (await page.screenshot()).toString('base64'), got = await page.evaluate(async ([png, P]) => { const i = new Image(); await new Promise(ok => { i.onload = ok; i.src = 'data:image/png;base64,' + png; }); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const c = cv.getContext('2d'), k = i.width / innerWidth; c.drawImage(i, 0, 0); return P.map(p => [...c.getImageData(Math.round(p[0] * k), Math.round(p[1] * k), 1, 1).data].slice(0, 3)); }, [png, P]); return got.map(([r, g, b], i) => (b > r + 40 ? 1 : r > g + 60 && g < b + 30 ? 2 : r > b + 60 ? 0 : -1) === L[i][0] ? 'ok' : JSON.stringify([L[i], r, g, b])).filter(s => s !== 'ok'); };
    const start = await shown(), drop = s => mid([...s].findIndex(k => +k < 3)), pull = async (d, from, by = 0.13) => { await M.move(...await pix([from[0] + [by, -by, 0, 0][d], from[1] + [0, 0, by, -by][d]]), { steps: 6 }); await drawn(page, 60); }, d0 = X.way[0][0], p0 = drop(S0), other = await page.evaluate(([[c, r], d0]) => { const D = window.getFieldApp()._debug, X = D.gameAt(c, r).W.X; return [0, 1, 2, 3].find(d => d >> 1 !== d0 >> 1 && D.C.leaned(X.n, X.S.c, d)); }, [at, d0]);
    await M.move(...await pix(p0)); await M.down(); await drawn(page, 500); const taken = await state(); await pull(d0, p0); await drawn(page, 1300); const one = await state(); await M.move(...await pix(p0), { steps: 6 }); await pull(other, p0); await drawn(page, 1900); const turned = await state(); await M.move(...await pix(p0), { steps: 6 }); await drawn(page, 1200); const home = await state(); await M.up(); await drawn(page, 500); const away = await state();
    const cam = () => page.evaluate(() => window.FIELD_WORLD.st.camX), bareAt = c => { let best = null; [...c].forEach((k, q) => { if (k !== '9') return; const m = mid(q), n = Math.min(...[...c].map((v, i) => +v < 3 ? Math.max(Math.abs(mid(i)[0] - m[0]), Math.abs(mid(i)[1] - m[1])) : 9)); if (!best || n > best[0]) best = [n, m]; }); return best[1]; };
    await M.dblclick(...await pix(p0)); await drawn(page, 2000); const twice = await state();
    const act = async (d, from) => { const b = from || drop((await state()).S); await M.move(...await pix(b)); await M.down(); await drawn(page, 60); await pull(d, b); await drawn(page, 1300); const h = await state(); await M.up(); await drawn(page, 500); const s = await state(); return { ...s, was: h.on, same: h.seen === s.S && s.seen === s.S && !s.path }; };
    const first = await act(d0, bareAt(S0)); await page.keyboard.down('z'); await drawn(page, 200); await page.keyboard.up('z'); await drawn(page, 1300); const undone = { ...await state(), apart: await page.evaluate(() => window.FIELD_WORLD.st.gridScale) }, by = []; for (const [d] of X.way) by.push(await act(d));
    await page.keyboard.press('Escape'); await drawn(page, 1200); await fly(); const end = await shown(); await page.evaluate(([c, r]) => window.getFieldApp().onReset(c, r), at); await drawn(page, 300);
    const x0 = await cam(), bare = await pix(bareAt(S0)); await M.move(...bare); await M.down(); await M.move(bare[0] + 120, bare[1], { steps: 6 }); await drawn(page, 200); await M.up(); await drawn(page, 300); const none = await state(), slid = Math.abs(await cam() - x0) > 0.05;   // (last, for it moves the view)
    const real = !start.length && !end.length && taken.held && taken.on === '0,0' && !taken.made && one.on === d0 + ',1' && one.seen !== S0 && one.seen !== '?' && !one.made && turned.on === other + ',1' && turned.seen !== one.seen && turned.seen !== '?' && /,0$/.test(home.on) && home.seen === S0 && !away.made && !away.held && !away.on && !away.path && twice.full && !twice.made && !twice.hist && first.made === 1 && first.was === d0 + ',1' && first.same && !undone.made && !undone.hist && !undone.path && undone.S === S0 && undone.seen === S0 && undone.apart === 1 && by.every((s, k) => s.was === X.way[k][0] + ',1' && s.made === k + 1 && s.same && s.full && !s.held && s.state === (k < X.way.length - 1 ? 'play' : 'done')) && !none.made && !none.held && slid;
    const ok = !far && p.asFirst && p.worker && !p.bad.length && p.leans > 700 && p.pars.length === 15 && p.dead > 7 && p.live > 20 && p.hand[0] > 15 && p.hand[1] < 45 && p.hand[2] < 30 && p.steps > 300 && p.grew > 6 && p.metal > 300 && p.lines.every(k => k > 60) && p.dull === 4 && p.shade < 2.5 && p.aim > 0.99 && p.play.every(Boolean) && p.lost && p.lost.every(Boolean) && p.glide.length === 12 && p.glide.every(Boolean) && p.idle && p.idle.every(Boolean) && real;
    if (!ok) failures.push(`[${current}] ${JSON.stringify({ far, p, start, end, taken, one, turned, home, away, twice, first, undone, by, none, slid, X })}`);
    console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} Quicksilver (${p.kinds.join(', ')} squares a side/drops/leans by level, the worker's board the page's own; ${p.leans} leans as drops kept in lists have them; ${p.pars.length} pars the fewest by a plain search; ${p.dead} spoilt trays and ${p.live} others by every way they could stand; the most together each time makes ${p.hand[0]} of 120 boards at level 2, ${p.hand[1]} and ${p.hand[2]} of 200 at levels 3 and 4; ${p.steps} steps seen where they should be, no two drops in one place, ${p.grew} necks growing; ${p.metal} squares of metal in their colours, ${p.lines.join(' and ')} without a white line and with, dull where there is no way on; small and large pictures as light, to ${p.shade.toFixed(1)} of 255; a finger's pull as it was meant ${(100 * p.aim).toFixed(0)} times in 100; what was seen came, ↶ and a new round run it back; far off it stands; with a mouse taken, two ways, home, the answer in full page, double-clicked)`);
  }

} catch (e){
  failures.push(`[${current}] ${e.message}`);
}

await T.finish();
