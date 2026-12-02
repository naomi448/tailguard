# Demo script & submission pack — TailGuard (prepared for Yan)

## Video demo (silent screen recording + captions, max 3 min — Yan records)

| Time | Screen | Caption |
|---|---|---|
| 0:00–0:25 | TailGuard home | "A new Solana token launches every minute. A chart can't tell you the issuer can still print supply." |
| 0:25–1:20 | Click the "Just launched" example (a minutes-old pump.fun token, pre-checked by Muse before recording) → investigation runs → SKIP memo | "TailGuard investigates on its own: CoinGecko evidence, cross-checked against the mint account on Solana itself. Verdict: SKIP — $2k liquidity, zero trading history, holder distribution unverifiable." |
| 1:20–1:55 | Investigate BONK (or Wrapped SOL) → PASS memo | "Same agent, established token: authorities revoked, deep liquidity, years of history. PASS." |
| 1:55–2:40 | Add the risky token to the watchlist → run scan → show Changes panel (if no change yet, show the watchlist row + explain the loop; Muse will try to have one real recorded change by recording day) | "The agent keeps watching. If the verdict, score, or liquidity moves, it records the change on its own." |
| 2:40–3:00 | README rubric table + footer | "A fixed, published rubric. No invented numbers. Data by CoinGecko API." |

## Earn submission form — 7 fields (draft text, Yan submits)

1. **Public GitHub repository:** https://github.com/naomi448/tailguard _(created by Yan 2 Dec; publicly visible again after GitHub Support lifted the account flag on 2 Dec, ticket 5086949)_
2. **Demo video ≤ 3 min:** _(YouTube/Loom link after Yan records)_
3. **Project name and one-line pitch:** "TailGuard — an autonomous due-diligence agent that cross-checks CoinGecko data against the Solana chain itself and tells you PASS, WATCH, or SKIP before you ape into a long-tail token."
4. **What role does CoinGecko API play?** "CoinGecko API is the agent's entire evidence base: token info and security flags (mint/freeze authority, gt_score, honeypot, developer holding), on-chain pools and liquidity, pool OHLCV and recent trades for sell pressure, top holders for concentration, and new-pool discovery for the live example. Every figure in every verdict memo names the CoinGecko endpoint it came from. All calls run server-side through a small proxy so the API key never reaches the browser."
5. **How does your project use Solana?** "TailGuard investigates Solana SPL tokens only. Beyond CoinGecko's Solana on-chain data, the agent independently reads each mint account directly via Solana JSON-RPC (mintAuthority, freezeAuthority, supply, decimals) and compares it with CoinGecko's flags — disagreements are surfaced as findings. Every memo links to Solscan for manual re-verification. It is deliberately read-only: no wallet, no signatures, no transactions."
6. **Team members' X handles:** _(Yan fills in his own handle — text only)_
7. **Feedback on CoinGecko API (optional):** "Two endpoint paths in the docs differ from the live Pro API: /tokens/{mint}/top_pools and /tokens/{mint}/holders return 404; the working paths are /pools and /top_holders. Also, total_reserve_in_usd on the token endpoint returns implausible values for wrapped SOL — pool-level reserve_in_usd is reliable. Everything else, especially token info security flags and top_holders, worked exactly as documented and made the cross-check design possible."

## Remaining Yan steps

1. ~~Create the empty **public** GitHub repo~~ — DONE 2 Dec: naomi448/tailguard, code uploaded, public.
2. ~~Deploy on Vercel~~ — DONE 2 Dec: live at https://tailguard-three.vercel.app (health `live:true`; Wrapped SOL → PASS 86; just-launched pump.fun token → SKIP 42; screenshots in README).
3. Record the silent video from the script above; upload to YouTube/Loom.
4. Fill X handle + click final submit on the **AI Agents** listing before **Wed 16 Dec 2026 06:59 WIB** (target 15 Dec).
