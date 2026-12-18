// The counter wheel: Tide drowns Stone, Stone dams Gale, Gale scatters Bloom, Bloom drinks Tide.
// Striking into a suit your card beats adds COUNTER_BONUS power; the forecast always prices it.
export const SUITS = [
  { id: 0, name: 'Tide', glyph: 'wave', color: '#3fa7d6', dark: '#1d5f7a', beats: 1 },
  { id: 1, name: 'Stone', glyph: 'peak', color: '#c9a86a', dark: '#7a5c2e', beats: 2 },
  { id: 2, name: 'Gale', glyph: 'swirl', color: '#9be0c3', dark: '#3d7a5f', beats: 3 },
  { id: 3, name: 'Bloom', glyph: 'leaf', color: '#e58bb1', dark: '#8a3d63', beats: 0 },
];
export const COUNTER_BONUS = 3;
export function beats(a, b) { return SUITS[a].beats === b; }
export function counterText(a, b) {
  return beats(a, b) ? `${SUITS[a].name} beats ${SUITS[b].name} +${COUNTER_BONUS}` : '';
}
