// TailGuard agent: one autonomous investigation per mint.
// Steps: identify -> gather CoinGecko evidence -> cross-check on Solana RPC
// -> score with the published rubric -> write a sourced memo.
const cg = require('./coingecko');
const { mintAccount } = require('./solana');
const { score } = require('./score');
const fixtures = require('../fixtures/sample.json');

const num = (v) => (v == null || v === '' ? null : Number(v));

async function investigateLive(mint) {
  const steps = [];
  const [tok, info, pools, holders] = await Promise.all([
    cg.token(mint), cg.tokenInfo(mint).catch(() => null), cg.pools(mint).catch(() => null), cg.topHolders(mint).catch(() => null),
  ]);
  steps.push('CoinGecko: token fetched' + (info ? ', info/security fetched' : ', info/security UNAVAILABLE (factor falls back to Solana RPC)') + (pools ? ', pools fetched' : ', pools unavailable'));
  const ta = tok.data.data.attributes;
  const ia = info ? info.data.data.attributes : {};
  const poolList = pools ? (pools.data.data || []).slice().sort((a, b) => num(b.attributes.reserve_in_usd) - num(a.attributes.reserve_in_usd)) : [];
  const topPool = poolList[0] || null;
  // Trading-history age = the OLDEST pool in the list, not the top pool's age:
  // an established token can gain a brand-new pool without being "new".
  const oldestPoolAt = poolList.slice(0, 5).reduce((acc, p) => {
    const t = p.attributes.pool_created_at ? new Date(p.attributes.pool_created_at).getTime() : null;
    return t && (!acc || t < acc) ? t : acc;
  }, null);
  let sellSharePct = null, tradeCount = 0;
  if (topPool) {
    try {
      const tr = await cg.trades(topPool.attributes.address);
      const list = tr.data.data || [];
      tradeCount = list.length;
      const sells = list.filter((t) => t.attributes.kind === 'sell').length;
      if (tradeCount) sellSharePct = (sells / tradeCount) * 100;
      steps.push(`CoinGecko: ${tradeCount} recent trades of top pool analysed`);
    } catch { steps.push('CoinGecko: recent trades unavailable, factor skipped'); }
  }
  const rpc = await mintAccount(mint).catch(() => undefined);
  steps.push(rpc === undefined ? 'Solana RPC: unreachable, cross-check skipped' : 'Solana RPC: mint account read directly from chain');

  // LP-labelled holders are pool reserves, not concentration risk — excluded.
  const holderList = ((holders && holders.data && holders.data.data && holders.data.data.attributes && holders.data.data.attributes.holders) || []).filter((h) => h.label !== 'LP');
  const ev = {
    mintAuthorityCg: ia.mint_authority, freezeAuthorityCg: ia.freeze_authority,
    mintAuthorityRpc: rpc ? rpc.mintAuthority : undefined,
    freezeAuthorityRpc: rpc ? rpc.freezeAuthority : undefined,
    isHoneypot: ia.is_honeypot,
    topPoolLiquidityUsd: topPool ? num(topPool.attributes.reserve_in_usd) : null,
    topPoolAgeHours: oldestPoolAt ? (Date.now() - oldestPoolAt) / 3.6e6 : null,
    top10HolderPct: holderList.length ? holderList.reduce((a, h) => a + num(h.percentage || 0), 0) : null,
    developerHoldingPct: num(ia.developer_holding_percentage),
    sellSharePct,
    gtScore: num(ia.gt_score),
  };
  const verdict = score(ev);
  return {
    mint, mode: 'live', at: new Date().toISOString(), steps,
    token: { name: ta.name, symbol: ta.symbol, priceUsd: num(ta.price_usd), fdvUsd: num(ta.fdv_usd), marketCapUsd: num(ta.market_cap_usd), volumeH24: num(ta.volume_usd && ta.volume_usd.h24), imageUrl: ta.image_url },
    topPool: topPool ? { address: topPool.attributes.address, name: topPool.attributes.name, reserveUsd: num(topPool.attributes.reserve_in_usd), createdAt: topPool.attributes.pool_created_at } : null,
    crossCheck: rpc ? { mintAuthorityRpc: rpc.mintAuthority, freezeAuthorityRpc: rpc.freezeAuthority, supply: rpc.supply, decimals: rpc.decimals, program: rpc.program } : null,
    evidence: ev, ...verdict,
  };
}

async function investigate(mint) {
  if (!cg.hasKey() || process.env.FIXTURE === '1') {
    const f = JSON.parse(JSON.stringify(fixtures[mint] || fixtures.default));
    const verdict = score(f.evidence); // rubric runs on fixture evidence too
    return { ...f, ...verdict, mint, mode: 'fixture', at: new Date().toISOString() };
  }
  return investigateLive(mint);
}

module.exports = { investigate };
