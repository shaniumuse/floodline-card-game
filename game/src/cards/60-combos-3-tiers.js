// The combo register: 4 suits x 5 patterns x 3 tiers = 60 named combos.
// Chains of same-suit strikes, counter chains and rising runs each name a combo and add power.
import { SUITS, beats } from '../rules/counter-wheel-4-suits.js';

export const PATTERNS = [
  { id: 0, name: 'Chain', test: (seq) => seq.length >= 2 && seq.every((s) => s.suit === seq[0].suit) },
  { id: 1, name: 'Counterchain', test: (seq) => seq.length >= 2 && seq.every((s, i) => i === 0 || beats(s.suit, seq[i - 1].suit)) },
  { id: 2, name: 'Rising Run', test: (seq) => seq.length >= 2 && seq.every((s, i) => i === 0 || s.rank === seq[i - 1].rank + 1) },
  { id: 3, name: 'Twin Banks', test: (seq) => seq.length >= 2 && seq.every((s) => s.banked) },
  { id: 4, name: 'Full Wheel', test: (seq) => new Set(seq.map((s) => s.suit)).size >= 4 },
];
const TIER_WORDS = ['Spark', 'Surge', 'Crown'];
function buildCombos() {
  const combos = [];
  for (const suit of SUITS) for (const pattern of PATTERNS) for (let tier = 0; tier < 3; tier++) {
    combos.push({
      id: `${suit.id}-${pattern.id}-${tier}`, suit: suit.id, pattern: pattern.id, tier,
      name: `${suit.name} ${pattern.name} ${TIER_WORDS[tier]}`,
      bonus: 2 + tier * 2 + (pattern.id === 4 ? 2 : 0),
    });
  }
  return combos;
}
export const COMBOS = buildCombos();
export function checkCombos() {
  if (COMBOS.length !== 60) throw new Error(`60 combos promised, register holds ${COMBOS.length}`);
  return true;
}
// Price the combo a strike completes: seq is this turn's strikes including the new card.
export function comboFor(seq) {
  if (seq.length < 2) return null;
  let best = null;
  for (const pattern of PATTERNS) {
    if (!pattern.test(seq)) continue;
    const tier = Math.min(2, seq.length - 2);
    const combo = COMBOS.find((c) => c.suit === seq[seq.length - 1].suit && c.pattern === pattern.id && c.tier === tier);
    if (combo && (!best || combo.bonus > best.bonus)) best = combo;
  }
  return best;
}
