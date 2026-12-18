// The boon register: 12 permanent campaign boons. After each duel won, choose 1 of 3.
// Boons are the visible meta-reward: they stack for the rest of the climb.
export const BOONS = [
  { id: 'high-ground', name: 'High Ground', text: '+6 max life, heal 6.', apply: (s) => { s.player.maxHp += 6; s.player.hp = Math.min(s.player.maxHp, s.player.hp + 6); } },
  { id: 'first-levee', name: 'First Levee', text: 'Start every duel with 6 shield.', apply: (s) => { s.flags.startShield += 6; } },
  { id: 'deep-bank', name: 'Deep Bank', text: 'Banked cards score +2.', apply: (s) => { s.flags.bankBonus += 2; } },
  { id: 'counter-edge', name: 'Counter Edge', text: 'Counter strikes hit +1 harder.', apply: (s) => { s.flags.counterBonus += 1; } },
  { id: 'wide-hands', name: 'Wide Hands', text: 'Draw +1 card on turn 1.', apply: (s) => { s.flags.firstDraw += 1; } },
  { id: 'quick-water', name: 'Quick Water', text: '+1 energy every turn.', apply: (s) => { s.flags.energyBonus += 1; } },
  { id: 'dry-shoes', name: 'Dry Shoes', text: 'Flood meter holds +2 before it breaks.', apply: (s) => { s.flags.floodCap += 2; } },
  { id: 'field-mend', name: 'Field Mend', text: 'Heal 5 after every duel.', apply: (s) => { s.flags.duelHeal += 5; } },
  { id: 'relic-eye', name: 'Relic Eye', text: 'Relic strikes score +3 more.', apply: (s) => { s.flags.relicBonus += 3; } },
  { id: 'combo-crown', name: 'Combo Crown', text: 'Combo bonuses +1.', apply: (s) => { s.flags.comboBonus += 1; } },
  { id: 'spare-sandbags', name: 'Spare Sandbags', text: 'Banking also lowers flood by 1 more.', apply: (s) => { s.flags.bankDry += 1; } },
  { id: 'last-light', name: 'Last Light', text: 'Once per duel, survive at 1 life.', apply: (s) => { s.flags.lastLight += 1; } },
];
export function checkBoons() {
  if (BOONS.length !== 12) throw new Error(`12 boons promised, register holds ${BOONS.length}`);
  return true;
}
