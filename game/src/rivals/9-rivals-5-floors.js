// The rival register: 9 rivals up 5 campaign floors of a drowned tower.
// Each rival has a suit bias, a rank cap and an aggression dial; decks are seeded from the
// 240-card register so every duel is a different draw of the same promised pool.
export const RIVALS = [
  { name: 'Moss Warden', title: 'Keeper of the First Levee', hp: 22, bias: 3, rankCap: 5, aggression: 0.35, floor: 1 },
  { name: 'Quarry Hand', title: 'Cutter of Low Stone', hp: 24, bias: 1, rankCap: 6, aggression: 0.4, floor: 1 },
  { name: 'Gale Runner', title: 'Messenger of Crosswinds', hp: 26, bias: 2, rankCap: 6, aggression: 0.45, floor: 2 },
  { name: 'Tide Clerk', title: 'Auditor of the Flood Ledger', hp: 28, bias: 0, rankCap: 7, aggression: 0.5, floor: 2 },
  { name: 'Bloom Abbess', title: 'Gardener of the Sunken Court', hp: 30, bias: 3, rankCap: 7, aggression: 0.5, floor: 3 },
  { name: 'Stone Mason', title: 'Builder of the Ninth Wall', hp: 32, bias: 1, rankCap: 8, aggression: 0.55, floor: 3 },
  { name: 'Storm Herald', title: 'Voice of the Rising Water', hp: 34, bias: 2, rankCap: 8, aggression: 0.6, floor: 4 },
  { name: 'Deep Cartographer', title: 'Mapper of Drowned Roads', hp: 37, bias: 0, rankCap: 9, aggression: 0.65, floor: 4 },
  { name: 'The Floodkeeper', title: 'Last Keeper of the High Levee', hp: 42, bias: -1, rankCap: 10, aggression: 0.7, floor: 5 },
];
export const FLOORS = 5;
export function checkRivals() {
  if (RIVALS.length !== 9) throw new Error(`9 rivals promised, register holds ${RIVALS.length}`);
  if (new Set(RIVALS.map((r) => r.floor)).size !== FLOORS) throw new Error('rivals do not span 5 floors');
  return true;
}
