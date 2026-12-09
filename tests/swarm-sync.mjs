// Checks that the swarm engine games.html carries is still wander's swarm-engine.js, word for word.
//
// (Dec 9 2026: "Proceed", to sharing the flock held as pairs as the pool engine is shared.) Shepherd's pair arithmetic is
// wander's swarm-engine.js, the source, copied inside SHEEP_APP between
//     // >>> copied from wander, unchanged: swarm-engine (…two lines of note…)
//     ...
//     // <<< end of swarm-engine
// This fails when the copy and wander's file differ: change the engine in wander first, then copy the file here.
//
//   node tests/swarm-sync.mjs                                    compares with wander on GitHub (main)
//   SWARM_ENGINE=../wander/swarm-engine.js node tests/swarm-sync.mjs   compares with a local copy

import { readFile } from 'node:fs/promises';

const RAW = 'https://raw.githubusercontent.com/reportbase/wander/main/swarm-engine.js';
const mine = await readFile(new URL('../games.html', import.meta.url), 'utf8');
const local = process.env.SWARM_ENGINE;
const theirs = (local ? await readFile(local, 'utf8').catch(() => '') : await (await fetch(RAW)).text().catch(() => '')).replace(/\n+$/, '');
if (theirs.length < 2000) { console.error('could not load wander\'s swarm-engine.js (' + theirs.length + ' bytes)'); process.exit(1); }

const m = mine.match(/  \/\/ >>> copied from wander, unchanged: swarm-engine[^\n]*\n  \/\/[^\n]*\n([\s\S]*?)\n  \/\/ <<< end of swarm-engine/);
if (!m) { console.error('no swarm-engine block found in games.html'); process.exit(1); }
const body = m[1];
if (body === theirs) { console.log(`ok   swarm-engine (${body.split('\n').length} lines)\n\ngames.html matches wander`); process.exit(0); }
const a = body.split('\n'), b = theirs.split('\n'); let i = 0; while (i < a.length && a[i] === b[i]) i++;
console.log(`STALE swarm-engine: differs from wander at its line ${i + 1}:\n    games:  ${(a[i] ?? '(end)').slice(0, 120)}\n    wander: ${(b[i] ?? '(end)').slice(0, 120)}`);
console.error('\nCopy wander\'s swarm-engine.js between the markers in games.html.');
process.exit(1);
