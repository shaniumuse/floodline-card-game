// Promised counts vs live register counts. The title numbers are these numbers,
// computed from the loaded registers, never typed constants. checkCounts() throws on drift.
import { CARDS, KINDS, checkCards } from '../cards/240-cards-4-suits-6-kinds.js';
import { COMBOS, checkCombos } from '../cards/60-combos-3-tiers.js';
import { FLOODS, checkFloods } from '../cards/24-flood-events.js';
import { RIVALS, FLOORS, checkRivals } from '../rivals/9-rivals-5-floors.js';
import { BOONS, checkBoons } from '../rivals/12-boons.js';
import { SUITS } from './counter-wheel-4-suits.js';

export const PROMISED = { cards: 240, suits: 4, kinds: 6, combos: 60, floods: 24, rivals: 9, floors: 5, boons: 12 };
export function liveCounts() {
  return {
    cards: CARDS.length, suits: SUITS.length, kinds: KINDS.length,
    combos: COMBOS.length, floods: FLOODS.length,
    rivals: RIVALS.length, floors: FLOORS, boons: BOONS.length,
  };
}
export function checkCounts() {
  checkCards(); checkCombos(); checkFloods(); checkRivals(); checkBoons();
  const live = liveCounts();
  for (const key of Object.keys(PROMISED)) {
    if (live[key] !== PROMISED[key]) throw new Error(`count drift: ${key} promised ${PROMISED[key]}, live ${live[key]}`);
  }
  return live;
}
export const COUNTS_LINE = '240 cards · 4 suits · 60 combos · 24 floods · 9 rivals · 5 floors';
