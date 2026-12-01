// Rubric unit tests — no network, run with `npm test`.
const assert = require('assert');
const { score } = require('../lib/score');

const clean = {
  mintAuthorityCg: 'no', freezeAuthorityCg: 'no', mintAuthorityRpc: null, freezeAuthorityRpc: null,
  isHoneypot: 'unknown', topPoolLiquidityUsd: 5_000_000, topPoolAgeHours: 24 * 400,
  top10HolderPct: 18, developerHoldingPct: 1, sellSharePct: 48, gtScore: 82,
};
let r = score(clean);
assert.strictEqual(r.verdict, 'PASS', `clean token should PASS, got ${r.verdict} (${r.score})`);
assert.ok(r.score >= 90, `clean token score should be >=90, got ${r.score}`);

const rug = {
  mintAuthorityCg: 'yes', freezeAuthorityCg: 'yes', mintAuthorityRpc: 'SomeAuth111', freezeAuthorityRpc: 'SomeAuth111',
  isHoneypot: 'unknown', topPoolLiquidityUsd: 2_000, topPoolAgeHours: 3,
  top10HolderPct: 71, developerHoldingPct: 22, sellSharePct: 83, gtScore: 12,
};
r = score(rug);
assert.strictEqual(r.verdict, 'SKIP', `rug-like token should SKIP, got ${r.verdict} (${r.score})`);
assert.ok(r.score <= 40, 'active mint authority must cap score at 40');

// Cross-check disagreement is surfaced, RPC wins
const disagree = { ...clean, mintAuthorityCg: 'no', mintAuthorityRpc: 'SomeAuth111' };
r = score(disagree);
assert.ok(r.factors.some((f) => f.label === 'SOURCE DISAGREEMENT'), 'disagreement must be surfaced as a factor');
assert.strictEqual(r.verdict, 'SKIP', 'RPC says mint authority is set -> capped SKIP');

// Newborn pump-style token: authorities revoked (pump.fun standard) but
// $2.3k liquidity, 0h history, gt 21, holders not yet indexed -> SKIP
const newborn = {
  mintAuthorityCg: 'no', freezeAuthorityCg: 'no', mintAuthorityRpc: null, freezeAuthorityRpc: null,
  isHoneypot: 'unknown', topPoolLiquidityUsd: 2_337, topPoolAgeHours: 0.2,
  top10HolderPct: null, developerHoldingPct: null, sellSharePct: 53, gtScore: 21,
};
r = score(newborn);
assert.strictEqual(r.verdict, 'SKIP', `newborn thin token should SKIP, got ${r.verdict} (${r.score})`);

console.log('score.test.js: all assertions passed');
