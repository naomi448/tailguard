# Demo script & submission pack — TailGuard (prepared for Yan)

## Video demo (silent screen recording + captions, max 3 min)

**RECORDED by Yan 2 Dec 2026** (Snipping Tool, 2:47, 1898×824, reviewed frame-by-frame by Muse). As recorded, the "Just launched" token (EPEPE, five minutes old) scored **WATCH 47** — not SKIP: its pool was slightly healthier at click time than in pre-checks, and fresh-token verdicts drift within minutes. Yan chose on 2 Dec to keep this take and match the captions to it (honest WATCH story) rather than re-record. Final caption set (paste into Clipchamp at these times):

| Time | Caption |
|---|---|
| 0:00 | A new Solana token launches every minute. Most are unaudited and short-lived. TailGuard investigates before you trust. |
| 0:18 | One click investigates the newest pool on CoinGecko — this token is five minutes old. |
| 0:32 | The verdict: WATCH, 47/100. $53 of volume and $1,662 of liquidity is not enough evidence to trust. |
| 0:52 | The same agent on an established token: Wrapped SOL. |
| 1:05 | PASS, 86/100 — every deduction names its evidence and its CoinGecko source. |
| 1:22 | Interesting tokens go on the watchlist; the agent keeps re-investigating them on its own. |
| 1:42 | No LLM, no guessing: the scoring rubric is fixed, published, and unit-tested in the repo. |
| 2:05 | All evidence comes from the CoinGecko API, cross-checked against the mint account on Solana RPC. The API key never leaves the server. |
| 2:30 | Read-only by design — no wallet, no signature, no transactions. Data by CoinGecko API. |

Still to do: add captions in Clipchamp, export 1080p, upload to YouTube as Unlisted, send Muse the link for field 2 below.

**YouTube title:** TailGuard — Autonomous Due-Diligence Agent for Solana's Long Tail (Long Tail: CoinGecko API Hackathon)

**YouTube description:**

TailGuard is an autonomous due-diligence agent for the long tail of Solana, built for Long Tail: a CoinGecko API Hackathon on Solana (Superteam Earn), track AI Agents.

Paste any Solana mint address and the agent investigates on its own: it gathers evidence from the CoinGecko API (token info & security flags, pools & liquidity, recent trades, top holders), cross-checks the mint and freeze authority against the mint account read directly via Solana RPC, scores everything with a fixed published rubric, and issues a sourced verdict — PASS, WATCH, or SKIP. Tokens on its watchlist are re-investigated automatically, and material changes in verdict, score, or liquidity are recorded.

In this demo: a five-minute-old token earns WATCH (47/100 — too little evidence to trust), while Wrapped SOL earns PASS (86/100).

Live demo: https://tailguard-three.vercel.app
Source code & rubric: https://github.com/naomi448/tailguard

Read-only by design — no wallet, no signatures, no transactions. Not financial advice.
Data by CoinGecko API.

## Earn submission form — 7 fields (draft text, Yan submits)

1. **Public GitHub repository:** https://github.com/naomi448/tailguard _(created by Yan 2 Dec; publicly visible again after GitHub Support lifted the account flag on 2 Dec, ticket 5086949)_
2. **Demo video ≤ 3 min:** https://youtu.be/Lu0ysrmCMg0 _(uploaded by Yan 2 Dec 2026; title, description, and the manually uploaded English caption track all verified live by Muse in a real player — caption text renders at the timed scenes, duration 2:47)_
3. **Project name and one-line pitch:** "TailGuard — an autonomous due-diligence agent that cross-checks CoinGecko data against the Solana chain itself and tells you PASS, WATCH, or SKIP before you ape into a long-tail token."
4. **What role does CoinGecko API play?** "CoinGecko API is the agent's entire evidence base: token info and security flags (mint/freeze authority, gt_score, honeypot, developer holding), on-chain pools and liquidity, pool OHLCV and recent trades for sell pressure, top holders for concentration, and new-pool discovery for the live example. Every figure in every verdict memo names the CoinGecko endpoint it came from. All calls run server-side through a small proxy so the API key never reaches the browser."
5. **How does your project use Solana?** "TailGuard investigates Solana SPL tokens only. Beyond CoinGecko's Solana on-chain data, the agent independently reads each mint account directly via Solana JSON-RPC (mintAuthority, freezeAuthority, supply, decimals) and compares it with CoinGecko's flags — disagreements are surfaced as findings. Every memo links to Solscan for manual re-verification. It is deliberately read-only: no wallet, no signatures, no transactions."
6. **Team members' X handles:** _(Yan fills in his own handle — text only)_
7. **Feedback on CoinGecko API (optional):** "Two endpoint paths in the docs differ from the live Pro API: /tokens/{mint}/top_pools and /tokens/{mint}/holders return 404; the working paths are /pools and /top_holders. Also, total_reserve_in_usd on the token endpoint returns implausible values for wrapped SOL — pool-level reserve_in_usd is reliable. Everything else, especially token info security flags and top_holders, worked exactly as documented and made the cross-check design possible."

## Remaining Yan steps

1. ~~Create the empty **public** GitHub repo~~ — DONE 2 Dec: naomi448/tailguard, code uploaded, public.
2. ~~Deploy on Vercel~~ — DONE 2 Dec: live at https://tailguard-three.vercel.app (health `live:true`; Wrapped SOL → PASS 86; just-launched pump.fun token → SKIP 42; screenshots in README).
3. ~~Record + upload the video~~ — DONE 2 Dec: recorded (2:47, reviewed) and uploaded to YouTube: https://youtu.be/Lu0ysrmCMg0 (title/description verified). Caption SRT attached by Yan and verified live by Muse (English track present, text renders on time).
4. ~~Fill X handle + click final submit~~ — **SUBMITTED by Yan 2 Dec 2026, 17:40 WIB** on the **AI Agents** listing ("Submission Received!" confirmation screen; listing showed 13 submissions). Form deltas vs the structured-data draft: a required "Link to Your Submission" field (filled with the live demo URL) and an optional "Tweet Link" field (left empty, as its own help text allows). Results expected 22 Dec 2026, 19:00 WIB.
