// TailGuard server — a tiny proxy + static host.
// The CoinGecko API key lives ONLY in this process's environment.
// Browser code never sees it. No dependencies: Node >= 18.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Minimal .env loader (server-side file, never served)
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch { /* env may come from the host (e.g. Vercel) instead */ }

const { investigate } = require('./lib/agent');
const { isMintAddress } = require('./lib/solana');
const cg = require('./lib/coingecko');

// On serverless hosts (Vercel) the project dir is read-only/ephemeral, so the
// watchlist lives in /tmp there (resets on cold start — documented in README).
// On a standalone server it persists in ./data/watchlist.json.
const DATA = process.env.VERCEL ? '/tmp/tailguard-watchlist.json' : path.join(__dirname, 'data', 'watchlist.json');
function loadWatch() { try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return { items: [], changes: [] }; } }
function saveWatch(w) { fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA, JSON.stringify(w, null, 2)); }

function json(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); }
function body(req) { return new Promise((r) => { let b = ''; req.on('data', (c) => b += c); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch { r({}); } }); }); }

async function scanWatchlist() {
  const w = loadWatch();
  const changes = [];
  for (const it of w.items) {
    const now = await investigate(it.mint);
    const snap = { at: now.at, score: now.score, verdict: now.verdict, liquidity: now.topPool ? now.topPool.reserveUsd : null };
    if (it.last) {
      const diffs = [];
      if (it.last.verdict !== snap.verdict) diffs.push(`verdict ${it.last.verdict} -> ${snap.verdict}`);
      if (it.last.score !== snap.score) diffs.push(`score ${it.last.score} -> ${snap.score}`);
      if (it.last.liquidity && snap.liquidity && Math.abs(snap.liquidity - it.last.liquidity) / it.last.liquidity > 0.3) diffs.push(`top-pool liquidity $${Math.round(it.last.liquidity)} -> $${Math.round(snap.liquidity)}`);
      if (diffs.length) changes.push({ mint: it.mint, symbol: now.token.symbol, at: snap.at, diffs });
    }
    it.last = snap; it.symbol = now.token.symbol;
  }
  w.changes = [...changes, ...w.changes].slice(0, 100);
  saveWatch(w);
  return { scanned: w.items.length, changes };
}

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/api/check') {
      const mint = (u.searchParams.get('mint') || '').trim();
      if (!isMintAddress(mint)) return json(res, 400, { error: 'That does not look like a Solana mint address.' });
      return json(res, 200, await investigate(mint));
    }
    if (u.pathname === '/api/examples') {
      const out = [{ mint: 'So11111111111111111111111111111111111111112', label: 'Wrapped SOL — established' }, { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', label: 'BONK — large memecoin' }];
      try { const np = await cg.newPools(); const p = np.data.data && np.data.data[0]; if (p) { const rel = (p.relationships && p.relationships.base_token && p.relationships.base_token.data && p.relationships.base_token.data.id || '').replace('solana_', ''); if (rel) out.push({ mint: rel, label: `Just launched: ${p.attributes.name} (pool ${new Date(p.attributes.pool_created_at).toUTCString()})` }); } } catch { /* examples degrade gracefully */ }
      return json(res, 200, out);
    }
    if (u.pathname === '/api/watchlist' && req.method === 'GET') return json(res, 200, loadWatch());
    if (u.pathname === '/api/watchlist' && req.method === 'POST') {
      const { mint } = await body(req);
      if (!isMintAddress(mint || '')) return json(res, 400, { error: 'Invalid mint address.' });
      const w = loadWatch();
      if (!w.items.find((i) => i.mint === mint)) { const now = await investigate(mint); w.items.push({ mint, symbol: now.token.symbol, last: { at: now.at, score: now.score, verdict: now.verdict, liquidity: now.topPool ? now.topPool.reserveUsd : null } }); saveWatch(w); }
      return json(res, 200, loadWatch());
    }
    if (u.pathname === '/api/scan' && req.method === 'POST') return json(res, 200, await scanWatchlist());
    if (u.pathname === '/api/health') return json(res, 200, { ok: true, live: cg.hasKey() && process.env.FIXTURE !== '1' });
    // static
    const file = u.pathname === '/' ? '/index.html' : u.pathname;
    const fp = path.join(__dirname, 'public', path.normalize(file).replace(/^(\.\.[\/])+,/, ''));
    if (!fp.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(fp)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  } catch (e) {
    json(res, 502, { error: String(e.message || e) });
  }
});

const PORT = process.env.PORT || 4173;
if (require.main === module) server.listen(PORT, () => console.log(`TailGuard on http://localhost:${PORT} (live=${cg.hasKey() && process.env.FIXTURE !== '1'})`));
module.exports = server;
module.exports.scanWatchlist = scanWatchlist;
