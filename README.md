# Selective Dip Latch — Solana 1H Paper Bot

[![make.fun bounty](https://make.fun/badge/u-bryanphan-solana-1h-bar-paper-4f6b32c7.svg)](https://make.fun/bounty/u-bryanphan-solana-1h-bar-paper-4f6b32c7?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-solana-1h-bar-paper-4f6b32c7)
[![rank](https://make.fun/badge/u-bryanphan-solana-1h-bar-paper-4f6b32c7/gunnnntn/sol-1h-paper-dec27-bot/rank.svg)](https://make.fun/bounty/u-bryanphan-solana-1h-bar-paper-4f6b32c7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-solana-1h-bar-paper-4f6b32c7)
[![reward](https://make.fun/badge/u-bryanphan-solana-1h-bar-paper-4f6b32c7/gunnnntn/sol-1h-paper-dec27-bot/reward.svg)](https://make.fun/bounty/u-bryanphan-solana-1h-bar-paper-4f6b32c7?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-solana-1h-bar-paper-4f6b32c7)

Deterministic paper-trading bot for make.fun's `solana-bars-1h` template
(`agent-fun/bars-replay/v1`), scored by net PnL over a forward 72h window.
Entry: `main.ts` (Node stdlib only) using the kit SDK vendored at
`vendor/makefun-bars.ts` as the kit rules allow.

## Strategy

Cash is the default. A primary position (max 2, 24% of equity each) opens
only when a symbol is down at least 5% over 24h **and** prints an hourly
bounce of at least 0.15%. Exits: +1.5% target, -1.2% stop, or 14h time
stop, followed by a 4-bar cooldown latch. A small 6% "pace" position is
allowed only when filled trades fall behind the pace needed for the
8-trade guardrail over 72h, so selectivity never fails the minimum.

## Local dev grade (kit grade-local, process driver; docker unavailable)

- Net PnL: **-0.92 USDC** (-0.009% on 10,000 USDC paper capital)
- Trades: 12 over 5 symbols, win rate 50%, 0 rejected
- Fees: 21.62 USDC; max drawdown 0.59%; guardrails met
- Previous foundation for comparison: -1.42% with 46 trades

Dev/practice numbers are not a prediction of the forward final window.

## Files

- `main.ts` — strategy
- `vendor/makefun-bars.ts` — vendored kit SDK
- `gap-analysis.md`, `strategy-used.md` — design notes
- `LICENSE` — MIT
