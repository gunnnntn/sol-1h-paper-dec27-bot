// Selective Dip Latch — Solana 1H paper bot (bars-replay/v1).
// One clean logic: stay in cash unless a symbol has fallen hard over 24h
// (>=5%) AND prints a real hourly bounce (>=0.15%). Max 2 positions at
// 24% of equity each, stop -1.2% / target +1.5%, 14h time stop, 4-bar
// cooldown latch after any exit. A small 6% "pace" position is allowed
// only when filled trades are behind the pace needed for the 8-trade
// guardrail over a 72h final, so selectivity never fails the minimum.
import { runBars } from './vendor/makefun-bars.ts';
import type { OrderInput } from './vendor/makefun-bars.ts';

const DROP24 = -0.05;
const BOUNCE1H = 0.0015;
const TARGET = 0.015;
const STOP = -0.012;
const HOLD_BARS = 14;
const COOLDOWN = 4;
const MAX_POS = 2;
const SIZE_BPS = 2400n;
const PACE_SIZE_BPS = 600n;
const SLIP_BPS = 80;

const closes = new Map<string, number[]>();
const meta = new Map<string, { entrySeq: number; kind: 'primary' | 'pace' }>();
let filledTrades = 0;
let lastExitSeq = -100;

await runBars({
  onBatch(state, batch) {
    for (const f of batch.fills) if (f.status === 'filled') filledTrades++;
    for (const bar of batch.bars) {
      const info = state.symbols.get(bar.symbol);
      if (!info) continue;
      const px = Number(BigInt(bar.c)) / 10 ** info.price_scale;
      const h = closes.get(bar.symbol) ?? [];
      h.push(px);
      if (h.length > 80) h.shift();
      closes.set(bar.symbol, h);
    }
    if (state.warmingUp) return [];
    const seq = state.seq - state.warmupBars;
    const orders: OrderInput[] = [];

    // Exits first: target, stop, or time stop. Never add on an exit bar.
    for (const [symbol, pos] of state.positions) {
      const m = meta.get(symbol);
      const value = state.value(symbol, pos.qty);
      const ret = pos.cost > 0n ? Number(value) / Number(pos.cost) - 1 : 0;
      const held = m ? seq - m.entrySeq : HOLD_BARS;
      const tgt = m?.kind === 'pace' ? 0.006 : TARGET;
      const stp = m?.kind === 'pace' ? -0.006 : STOP;
      const maxHold = m?.kind === 'pace' ? 6 : HOLD_BARS;
      if (ret >= tgt || ret <= stp || held >= maxHold) {
        orders.push({ side: 'sell', symbol, qty: pos.qty, max_slippage_bps: SLIP_BPS });
        meta.delete(symbol);
        lastExitSeq = seq;
      }
    }
    if (orders.length > 0) return orders;
    if (state.positions.size >= MAX_POS) return [];
    if (seq - lastExitSeq < COOLDOWN) return [];

    // Primary selective dip-bounce candidates, strongest bounce first.
    const cands: { symbol: string; score: number }[] = [];
    for (const [symbol, h] of closes) {
      if (state.positions.has(symbol) || h.length <= 24) continue;
      const drop24 = h[h.length - 1] / h[h.length - 25] - 1;
      const bounce = h[h.length - 1] / h[h.length - 2] - 1;
      if (drop24 <= DROP24 && bounce >= BOUNCE1H) {
        cands.push({ symbol, score: bounce - drop24 * 0.1 });
      }
    }
    cands.sort((a, b) => b.score - a.score);
    for (const c of cands.slice(0, MAX_POS - state.positions.size)) {
      let amt = (state.equity * SIZE_BPS) / 10000n;
      const room = state.weightRoom(c.symbol);
      if (amt > room) amt = room;
      if (amt > state.cash) amt = state.cash;
      if (amt <= 0n) continue;
      orders.push({ side: 'buy', symbol: c.symbol, notional_quote_units: amt, max_slippage_bps: SLIP_BPS });
      meta.set(c.symbol, { entrySeq: seq + 1, kind: 'primary' });
    }
    if (orders.length > 0) return orders;

    // Pace insurance: target 10 fills by bar 72 (guardrail is 8), capped.
    const required = Math.min(10, Math.floor((seq * 10) / 72));
    const projected = filledTrades + state.positions.size;
    if (seq >= 24 && projected < required) {
      const relaxed: { symbol: string; score: number }[] = [];
      for (const [symbol, h] of closes) {
        if (state.positions.has(symbol) || h.length <= 12) continue;
        const drop12 = h[h.length - 1] / h[h.length - 13] - 1;
        const bounce = h[h.length - 1] / h[h.length - 2] - 1;
        const mom6 = h[h.length - 1] / h[h.length - 7] - 1;
        if ((drop12 <= -0.015 && bounce > 0) || mom6 >= 0.008) {
          relaxed.push({ symbol, score: Math.max(mom6, bounce) });
        }
      }
      relaxed.sort((a, b) => b.score - a.score);
      const c = relaxed[0];
      if (c) {
        let amt = (state.equity * PACE_SIZE_BPS) / 10000n;
        const room = state.weightRoom(c.symbol);
        if (amt > room) amt = room;
        if (amt > state.cash) amt = state.cash;
        if (amt > 0n) {
          orders.push({ side: 'buy', symbol: c.symbol, notional_quote_units: amt, max_slippage_bps: SLIP_BPS });
          meta.set(c.symbol, { entrySeq: seq + 1, kind: 'pace' });
        }
      }
    }
    return orders;
  },
});
