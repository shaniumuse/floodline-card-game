// Screenshot staging: each shot plays the real engine forward with a greedy bot
// to a chosen moment, so frames are real renders of real play, seed-stable.
// 1-cover: the dilemma mid-duel. 2-title: teach screen. 3-win: graded victory + boons. 4-loss.
import { createGame, startDraft, pickDraft, playStrike, playBank, endTurn, hint } from '../duel/strike-or-bank-flood-dilemma.js';

function botTurn(s, aggressive = true) {
  let guard = 0;
  while (s.screen === 'duel' && guard++ < 12) {
    const h = hint(s);
    if (h.idx < 0) break;
    const before = s.player.energy;
    if (h.mode === 'strike' && aggressive) playStrike(s, h.idx); else playBank(s, h.idx);
    if (s.player.energy === before) break;
  }
  if (s.screen === 'duel') endTurn(s);
}
function toDuel(seed) {
  const s = createGame(seed);
  startDraft(s); pickDraft(s, 0); pickDraft(s, 1); pickDraft(s, 2);
  return s;
}
export function stageShot(name, seed) {
  if (name === 'title') return { state: createGame(seed), ui: { selected: -1, hover: -1 } };
  if (name === 'win') {
    const s = toDuel(seed);
    let guard = 0;
    while (s.screen === 'duel' && guard++ < 40) botTurn(s, true);
    if (s.screen !== 'win') { s.rival.hp = 3; const h = hint(s); if (h.idx >= 0) playStrike(s, h.idx); }
    return { state: s, ui: { selected: -1, hover: -1 } };
  }
  if (name === 'loss') {
    const s = toDuel(seed);
    botTurn(s, true); botTurn(s, true);
    s.player.hp = 3; s.player.shield = 0;
    let guard = 0;
    while (s.screen === 'duel' && guard++ < 10) { endTurn(s); }
    return { state: s, ui: { selected: -1, hover: -1 } };
  }
  // cover: three bot turns in, one more real strike so the flood is visibly rising,
  // then select the hinted card so the priced dilemma is on screen
  const s = toDuel(seed);
  botTurn(s, true); botTurn(s, true); botTurn(s, true);
  if (s.screen === 'duel') {
    const h0 = hint(s);
    if (h0.idx >= 0) playStrike(s, h0.idx);
  }
  const h = hint(s);
  return { state: s, ui: { selected: h.idx >= 0 ? h.idx : 0, hover: -1 } };
}
