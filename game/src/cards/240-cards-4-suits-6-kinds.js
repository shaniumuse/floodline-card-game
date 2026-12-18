// The card register: 4 suits x 6 kinds x 10 ranks = 240 cards, generated from archetype tables.
// Every card carries a readable cost, power and levee value; text is derived from its kind ops.
import { SUITS } from '../rules/counter-wheel-4-suits.js';

export const KINDS = [
  { id: 0, name: 'Striker', verb: 'Strike', power: (r) => r + 2, levee: () => 2, text: (r) => `Strike for ${r + 2}.` },
  { id: 1, name: 'Warden', verb: 'Guard', power: () => 2, levee: (r) => r + 3, text: (r) => `Strike 2, gain 3 shield. Bank: +${r + 3} shield.` },
  { id: 2, name: 'Surge', verb: 'Surge', power: (r) => r, levee: () => 3, text: (r) => `Strike for ${r}, draw 1.` },
  { id: 3, name: 'Mend', verb: 'Mend', power: () => 1, levee: () => 3, text: (r) => `Strike 1, heal ${Math.ceil(r / 2)}.` },
  { id: 4, name: 'Trick', verb: 'Trick', power: (r) => Math.max(1, r - 1), levee: () => 2, text: (r) => `Strike for ${Math.max(1, r - 1)}, rival flood +2.` },
  { id: 5, name: 'Relic', verb: 'Relic', power: (r) => r + 1, levee: () => 4, text: (r) => `Strike for ${r + 1}, score +${r}.` },
];
const EPITHETS = {
  0: ['Low', 'Deep', 'Rising', 'Salt', 'Foam', 'Under', 'Long', 'Cold', 'Grey', 'High'],
  1: ['Rough', 'Flat', 'Heavy', 'Cut', 'Old', 'Hard', 'True', 'Wide', 'Set', 'Last'],
  2: ['Quick', 'Thin', 'Sharp', 'Cross', 'Free', 'High', 'Swift', 'Pale', 'Wild', 'First'],
  3: ['Soft', 'Green', 'Late', 'Sweet', 'Open', 'Bright', 'Young', 'Full', 'New', 'Sweet'],
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function buildCards() {
  const cards = [];
  for (const suit of SUITS) {
    for (const kind of KINDS) {
      for (let rank = 1; rank <= 10; rank++) {
        cards.push({
          id: `${suit.id}-${kind.id}-${rank}`,
          suit: suit.id, kind: kind.id, rank,
          name: `${EPITHETS[suit.id][rank - 1]} ${kind.name} ${ROMAN[rank - 1]}`,
          cost: 1 + Math.floor(rank / 4),
          power: kind.power(rank),
          levee: kind.levee(rank),
          text: kind.text(rank),
          rarity: rank >= 9 ? 'rare' : rank >= 6 ? 'uncommon' : 'common',
        });
      }
    }
  }
  return cards;
}
export const CARDS = buildCards();
export const CARD_BY_ID = new Map(CARDS.map((c) => [c.id, c]));
export function checkCards() {
  if (CARDS.length !== 240) throw new Error(`240 cards promised, register holds ${CARDS.length}`);
  if (new Set(CARDS.map((c) => c.id)).size !== 240) throw new Error('card ids are not unique');
  return true;
}
