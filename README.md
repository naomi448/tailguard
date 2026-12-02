# 🛡️ TailGuard

**An autonomous due-diligence agent for the long tail of Solana.**

Paste any Solana mint address. TailGuard investigates on its own, **cross-checks CoinGecko API data against the mint account read directly from the Solana blockchain**, and issues a sourced verdict — **PASS / WATCH / SKIP** — with a transparent risk score. Add tokens to the watchlist and the agent keeps re-investigating them, recording every material change in verdict, score, or liquidity.

Built for **Long Tail: a CoinGecko API Hackathon on Solana** (Superteam Earn), track **AI Agents**. Everything in this repo was built from 1 Dec 2026 onwards.

> Not financial advice. TailGuard is a 30-second first check, not a guarantee — but unlike a chart, it shows you the mint authority.

## Why this is an agent, not a dashboard

1. **It acts on its own.** One input (a mint) triggers a multi-step investigation — identify, gather, cross-check, score, decide — with no human steering in between. The watchlist loop then re-runs that investigation on a schedule and reacts to changes by itself.
2. **Every answer is grounded.** Each number in the memo names the endpoint it came from and when it was fetched. Two independent sources are compared — CoinGecko's aggregated security flags vs. the mint account on Solana RPC — and **disagreements are surfaced as findings**, never hidden.
3. **It cannot hallucinate.** There is no LLM in the verdict path. The scoring rubric below is fixed, published, and unit-tested; the same evidence always produces the same verdict.

## The scoring rubric (fixed, auditable)

Start at 100. Deductions:

| Factor | Deduction | Evidence |
|---|---|---|
| Mint authority still active | −45, and score capped at 40 | CoinGecko token info, cross-checked vs Solana RPC `mintAuthority` |
| Freeze authority still active | −25 | CoinGecko token info + Solana RPC |
| Flagged honeypot | −100 | CoinGecko token info |
| Top-pool liquidity | −25 (< $5k) · −15 (< $50k) · −5 (< $250k) | CoinGecko token pools (`reserve_in_usd`) |
| Trading-history age (oldest of top-5 pools) | −15 (< 24h) · −8 (< 7d) | CoinGecko `pool_created_at` |
| Top-10 holder concentration (LP-labelled wallets excluded — they are pool reserves) | −20 (> 50%) · −12 (> 35%) · −6 (> 25%) | CoinGecko top holders |
| Holder distribution not yet indexed (token < 24h old) | −8 — recorded as *unverifiable*, not as concentration | CoinGecko top holders returns empty for newborn tokens |
| Developer holding | −10 (> 10%) · −5 (> 5%) | CoinGecko token info |
| Recent sell pressure in top pool | −10 (> 65% sells) · −5 (> 55%) | CoinGecko pool trades |
| GeckoTerminal score (soft cross-check) | −10 (< 30) · −5 (< 50) | CoinGecko token info |

Verdict bands: **≥ 75 PASS · 45–74 WATCH · < 45 SKIP**.

Verified live while building (2 Dec 2026): Wrapped SOL → **PASS 94** · BONK → **PASS 83** · a pump.fun token minutes old (pool reserve ~$1.9k, gt_score 21) → **SKIP 42**.

## How CoinGecko API is used

The API is the agent's entire evidence base — remove it and there is nothing to score. All calls are made **server-side** from the proxy (`lib/coingecko.js`) against the Pro API (`https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`), with a 60-second server cache:

| Endpoint | Used for |
|---|---|
| `GET /onchain/networks/solana/tokens/{mint}` | identity, price, FDV, market cap, 24h volume |
| `GET /onchain/networks/solana/tokens/{mint}/info` | mint/freeze authority flags, `gt_score`, honeypot flag, developer holding |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | top pool by reserve, liquidity, pool creation times |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` | price context (fetched by the client library) |
| `GET /onchain/networks/solana/pools/{pool}/trades` | recent buy/sell pressure |
| `GET /onchain/networks/solana/tokens/{mint}/top_holders` | holder concentration |
| `GET /onchain/networks/solana/new_pools` | the "just launched" one-click example on the home page |
| `GET /ping`, `GET /simple/price` | key health check |

Endpoint notes from live verification (2 Dec 2026): `…/tokens/{mint}/top_pools` and `…/tokens/{mint}/holders` return 404 on the Pro API — the working paths are `/pools` and `/top_holders`. The token response's `total_reserve_in_usd` field is not used (it returns implausible values for wrapped SOL); liquidity always comes from pool reserves.

**Key safety (hackathon rule):** the key lives only in a server environment variable. It is never in this repo (only `.env.example`), never in front-end code, and never logged. A leaked key disqualifies the entry — the architecture makes leaking it through the browser impossible.

## How Solana is used

- **Subject:** only Solana SPL mints are accepted; all market data is Solana on-chain data (Raydium / Orca / Meteora / pump.fun pools via CoinGecko).
- **Independent on-chain verification:** the server reads the mint account directly via Solana JSON-RPC (`getAccountInfo`, `jsonParsed`) — `mintAuthority`, `freezeAuthority`, `supply`, `decimals`, token program — as a second source of truth that does not come from CoinGecko.
- **Proof links:** every memo links the mint to Solscan so anyone can re-check the chain state themselves.
- Deliberately read-only: no wallet connection, no signatures, no transactions. An agent that checks before you buy should never be able to touch your funds.

## Run it

Requirements: Node ≥ 18. No dependencies.

```bash
cp .env.example .env   # put your CoinGecko Pro API key in .env (server-side only)
npm start              # http://localhost:4173
npm test               # rubric unit tests (no network)
```

No key? `FIXTURE=1 npm start` runs the full flow on clearly-labelled recorded sample data.

## Deploy (live demo)

- **Vercel:** import the repo, set the `COINGECKO_API_KEY` environment variable, deploy — the catch-all function in `api/` routes every `/api/*` call to the same server that runs locally, and Vercel serves the static front-end from `public/`. Note: on serverless, the watchlist is stored in `/tmp` and resets on cold starts. Live demo: https://tailguard-three.vercel.app
- **Any Node host (e.g. Render):** `npm start` with `COINGECKO_API_KEY` set; the watchlist then persists in `data/watchlist.json`.

## Screenshots

**Home — paste any Solana mint, or start from a live example (the "Just launched" button is fed by CoinGecko's newest pools):**

![TailGuard home](docs/screenshots/home.png)

**PASS memo — Wrapped SOL, score 86/100. Every factor names its evidence and its source; authorities cross-checked against Solana RPC:**

![PASS memo for Wrapped SOL](docs/screenshots/pass-memo.png)

**SKIP memo — a minutes-old pump.fun token, score 42/100: $2.3k liquidity, zero trading history, holder distribution not yet indexed, gt_score 21:**

![SKIP memo for a just-launched token](docs/screenshots/skip-memo.png)

**Watchlist — the agent keeps watching added tokens and records verdict / score / liquidity changes on every scan:**

![Watchlist](docs/screenshots/watchlist.png)

## Attribution

Data by [CoinGecko API](https://www.coingecko.com/en/api) — shown in the app footer and on every result card, per the CoinGecko attribution guide. On-chain verification via public Solana RPC.
