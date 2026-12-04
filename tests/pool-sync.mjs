// Checks that the pool engine games.html carries is still wander's pool-engine.js, word for word.
//
// (Dec 4 2026: "Do the correct thing because we will be using the pool engine as a stand alone in both repositories.")
// The engine of trick shots and every pool game here (9-ball, 8-ball, one-pocket, bank and straight pool, pool hockey,
// three-cushion, bowling, bumper pool) is wander's pool-engine.js, the source, copied inside TRICK_APP between
//     // >>> copied from wander, unchanged: pool-engine (…two lines of note…)
//     ...
//     // <<< end of pool-engine
// This fails when the copy and wander's file differ: change the engine in wander first, then copy the file here.
//
//   node tests/pool-sync.mjs                                  compares with wander on GitHub (main)
//   POOL_ENGINE=../wander/pool-engine.js node tests/pool-sync.mjs   compares with a local copy

import { readFile } from 'node:fs/promises';

const RAW = 'https://raw.githubusercontent.com/reportbase/wander/main/pool-engine.js';
const mine = await readFile(new URL('../games.html', import.meta.url), 'utf8');
const local = process.env.POOL_ENGINE;
const theirs = (local ? await readFile(local, 'utf8').catch(() => '') : await (await fetch(RAW)).text().catch(() => '')).replace(/\n+$/, '');
if (theirs.length < 10000) { console.error('could not load wander\'s pool-engine.js (' + theirs.length + ' bytes)'); process.exit(1); }

const m = mine.match(/  \/\/ >>> copied from wander, unchanged: pool-engine[^\n]*\n  \/\/[^\n]*\n([\s\S]*?)\n  \/\/ <<< end of pool-engine/);
if (!m) { console.error('no pool-engine block found in games.html'); process.exit(1); }
const body = m[1];
if (body === theirs) { console.log(`ok   pool-engine (${body.split('\n').length} lines)\n\ngames.html matches wander`); process.exit(0); }
const a = body.split('\n'), b = theirs.split('\n'); let i = 0; while (i < a.length && a[i] === b[i]) i++;
console.log(`STALE pool-engine: differs from wander at its line ${i + 1}:\n    games:  ${(a[i] ?? '(end)').slice(0, 120)}\n    wander: ${(b[i] ?? '(end)').slice(0, 120)}`);
console.error('\nCopy wander\'s pool-engine.js between the markers in games.html.');
process.exit(1);
