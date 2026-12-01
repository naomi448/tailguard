// Direct Solana JSON-RPC read of the mint account — an independent second
// source of truth, separate from CoinGecko's aggregated view.
const RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';

async function mintAccount(mint) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'getAccountInfo',
      params: [mint, { encoding: 'jsonParsed' }],
    }),
  });
  if (!res.ok) throw new Error(`Solana RPC -> HTTP ${res.status}`);
  const j = await res.json();
  const v = j && j.result && j.result.value;
  if (!v) return null; // account does not exist on Solana mainnet
  const info = v.data && v.data.parsed && v.data.parsed.info;
  if (!info) return { raw: true, owner: v.owner };
  return {
    mintAuthority: info.mintAuthority ?? null,
    freezeAuthority: info.freezeAuthority ?? null,
    supply: info.supply,
    decimals: info.decimals,
    program: v.owner,
  };
}

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
module.exports = { mintAccount, isMintAddress: (s) => typeof s === 'string' && BASE58.test(s.trim()) };
