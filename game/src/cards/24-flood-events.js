// The flood register: 6 flood kinds x 4 intensities = 24 events.
// When a shore's flood meter fills, its flood event breaks: damage priced by intensity,
// shield absorbs first. Banking cards is how you keep the water down.
const KINDS = [
  { name: 'Seep', text: 'Water finds the low stones.' },
  { name: 'Surge', text: 'A wave takes the path.' },
  { name: 'Breach', text: 'The levee cracks open.' },
  { name: 'Undertow', text: 'The current pulls at your feet.' },
  { name: 'High Water', text: 'The whole shore goes under.' },
  { name: 'Deluge', text: 'Nothing dry remains standing.' },
];
const INTENSITY = ['Minor', 'Rising', 'Heavy', 'Catastrophic'];
function buildFloods() {
  const floods = [];
  KINDS.forEach((kind, k) => INTENSITY.forEach((word, i) => {
    floods.push({ id: `${k}-${i}`, name: `${word} ${kind.name}`, text: kind.text, damage: 2 + k + i * 2 });
  }));
  return floods;
}
export const FLOODS = buildFloods();
export function checkFloods() {
  if (FLOODS.length !== 24) throw new Error(`24 flood events promised, register holds ${FLOODS.length}`);
  return true;
}
export function floodFor(rng, overflow) {
  const pool = FLOODS.filter((f) => f.damage <= 3 + overflow * 2);
  return rng.pick(pool.length ? pool : FLOODS.slice(0, 4));
}
