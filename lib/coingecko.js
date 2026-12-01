// CoinGecko Pro API client — server-side ONLY. The API key is read from the
// COINGECKO_API_KEY environment variable and never leaves the server.
const BASE = process.env.COINGECKO_BASE_URL || 'https://pro-api.coingecko.com/api/v3';
const cache = new Map(); // path -> {at, data}
const TTL_MS = 60_000;

function key() {
  return process.env.COINGECKO_API_KEY || '';
}

async function get(path) {
  const now = Date.now();
  const hit = cache.get(path);
  if (hit && now - hit.at < TTL_MS) return { data: hit.data, cachedAt: new Date(hit.at).toISOString() };
  if (!key()) throw new Error('COINGECKO_API_KEY is not set on the server');
  const res = await fetch(BASE + path, {
    headers: { 'x-cg-pro-api-key': key(), accept: 'application/json' },
  });
  if (!res.ok) {
    const err = new Error(`CoinGecko ${path} -> HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  cache.set(path, { at: now, data });
  return { data, cachedAt: new Date(now).toISOString() };
}

const net = '/onchain/networks/solana';
module.exports = {
  hasKey: () => !!key(),
  token: (mint) => get(`${net}/tokens/${mint}`),
  tokenInfo: (mint) => get(`${net}/tokens/${mint}/info`),
  tokenPrice: (mint) => get(`/onchain/simple/networks/solana/token_price/${mint}?include_24hr_price_change=true&include_24hr_vol=true`),
  pools: (mint) => get(`${net}/tokens/${mint}/pools`),
  topHolders: (mint) => get(`${net}/tokens/${mint}/top_holders`),
  ohlcv: (pool) => get(`${net}/pools/${pool}/ohlcv/hour?aggregate=1&limit=24`),
  trades: (pool) => get(`${net}/pools/${pool}/trades`),
  newPools: () => get(`${net}/new_pools`),
};
