// The dilemma engine: every card you play raises the water on your shore too.
// STRIKE spends a card for damage but your flood +1; BANK turns it into levee shield,
// score, and drier ground. Fill the flood meter and a flood event breaks on you.
// Pure logic, no DOM: the headless bot playtests this exact module.
import { CARDS, CARD_BY_ID } from '../cards/240-cards-4-suits-6-kinds.js';
import { comboFor } from '../cards/60-combos-3-tiers.js';
import { floodFor } from '../cards/24-flood-events.js';
import { RIVALS } from '../rivals/9-rivals-5-floors.js';
import { BOONS } from '../rivals/12-boons.js';
import { beats, COUNTER_BONUS } from '../rules/counter-wheel-4-suits.js';
import { createRng } from '../core/seeded-rng.js';

export const FLOOD_CAP = 6;
const HAND_LIMIT = 7;

function freshFlags() {
  return { startShield: 0, bankBonus: 0, counterBonus: 0, firstDraw: 0, energyBonus: 0, floodCap: 0, duelHeal: 0, relicBonus: 0, comboBonus: 0, bankDry: 0, lastLight: 0 };
}
function side(hp) {
  return { hp, maxHp: hp, shield: 0, flood: 0, energy: 0, hand: [], deck: [], discard: [], exposed: 0, strikesThisTurn: [] };
}
export function createGame(seed) {
  const rng = createRng(seed);
  const state = {
    seed, rng, screen: 'title', rivalIdx: 0, turn: 0, score: 0, banked: 0, combosHit: 0,
    player: side(34), rival: side(22), flags: freshFlags(), boons: [], log: [],
    draftOffers: [], draftPicks: 0, boonOffers: [], intent: null, hintIdx: -1, lastLightUsed: false,
    events: [], result: null, grade: '',
  };
  state.player.deck = buildDeck(rng.stream('player'), { rankCap: 6, bias: -1, size: 24 });
  return state;
}
export function buildDeck(rng, { rankCap, bias, size }) {
  const pool = CARDS.filter((c) => c.rank <= rankCap && (bias < 0 || c.suit === bias || rng.next() < 0.45));
  const deck = [];
  while (deck.length < size) deck.push(rng.pick(pool).id);
  return rng.shuffle(deck);
}
function draw(s, who, n) {
  const sd = s[who];
  for (let i = 0; i < n && sd.hand.length < HAND_LIMIT; i++) {
    if (!sd.deck.length) { sd.deck = s.rng.shuffle(sd.discard); sd.discard = []; }
    if (!sd.deck.length) break;
    sd.hand.push(sd.deck.pop());
  }
}
function log(s, text) { s.log.push(text); if (s.log.length > 40) s.log.shift(); }
function emit(s, ev) { s.events.push(ev); }

export function startDraft(s) {
  s.screen = 'draft'; s.draftPicks = 0; s.draftOffers = draftOffers(s);
}
function draftOffers(s) {
  const rng = s.rng.stream(`draft-${s.rivalIdx}-${s.draftPicks}`);
  const pool = CARDS.filter((c) => c.rank >= 3 && c.rank <= 6 + RIVALS[s.rivalIdx].floor);
  return [rng.pick(pool).id, rng.pick(pool).id, rng.pick(pool).id];
}
export function pickDraft(s, i) {
  if (s.screen !== 'draft') return;
  s.player.deck.push(s.draftOffers[i]);
  // Drafting refines the deck: the weakest card is retired, so the climb sharpens your pool.
  let weakest = 0;
  s.player.deck.forEach((id, j) => { if (CARD_BY_ID.get(id).rank < CARD_BY_ID.get(s.player.deck[weakest]).rank) weakest = j; });
  s.player.deck.splice(weakest, 1);
  s.draftPicks++;
  if (s.draftPicks >= 3) startDuel(s);
  else s.draftOffers = draftOffers(s);
}
export function startDuel(s) {
  const rival = RIVALS[s.rivalIdx];
  const p = s.player;
  p.hp = Math.min(p.maxHp, p.hp + 9); // the shore is repaired between duels
  p.shield = s.flags.startShield; p.flood = 0; p.hand = []; p.discard = [];
  p.deck = s.rng.stream(`duel-${s.rivalIdx}`).shuffle(p.deck.length ? p.deck : buildDeck(s.rng.stream('player'), { rankCap: 6, bias: -1, size: 24 }));
  p.exposed = s.rng.int(4); p.strikesThisTurn = [];
  s.rival = side(rival.hp);
  s.rival.deck = buildDeck(s.rng.stream(`rival-${s.rivalIdx}`), { rankCap: rival.rankCap, bias: rival.bias, size: 24 });
  s.rival.exposed = rival.bias >= 0 ? rival.bias : s.rng.int(4);
  s.turn = 0; s.lastLightUsed = false; s.result = null; s.hintIdx = -1;
  s.screen = 'duel';
  log(s, `${rival.name} — ${rival.title}. Strike floods you. Bank to stay dry.`);
  beginPlayerTurn(s);
}
function beginPlayerTurn(s) {
  s.turn++;
  const p = s.player;
  p.energy = Math.min(6, 3 + Math.floor((s.turn - 1) / 3)) + s.flags.energyBonus;
  s.rival.energy = Math.min(5, 3 + Math.floor((s.turn - 1) / 4));
  p.strikesThisTurn = [];
  draw(s, 'player', s.turn === 1 ? 5 + s.flags.firstDraw : 2);
  draw(s, 'rival', s.turn === 1 ? 5 : 2);
  // The water rises on both shores from turn 4: banking forever cannot stall a duel.
  if (s.turn >= 4) {
    p.flood += 1; s.rival.flood += 1;
    log(s, 'The water rises on both shores (+1 flood).');
    floodCheck(s, 'player'); floodCheck(s, 'rival');
    if (checkEnd(s)) return;
  }
  // High tide from turn 7: unblockable water damage grows every turn until someone falls.
  if (s.turn >= 7) {
    const tide = s.turn - 6;
    p.hp -= tide; s.rival.hp -= tide;
    log(s, `High tide: both shores take ${tide} water damage.`);
    emit(s, { type: 'damage', who: 'player', amount: tide, blocked: 0, source: 'tide' });
    emit(s, { type: 'damage', who: 'rival', amount: tide, blocked: 0, source: 'tide' });
    if (checkEnd(s)) return;
  }
  s.intent = planRival(s);
  s.hintIdx = -1;
}
export function strikeDamage(s, who, card) {
  const foe = who === 'player' ? s.rival : s.player;
  let dmg = card.power;
  let counter = false;
  if (beats(card.suit, foe.exposed)) { dmg += COUNTER_BONUS + (who === 'player' ? s.flags.counterBonus : 0); counter = true; }
  const seq = [...s[who].strikesThisTurn, { suit: card.suit, rank: card.rank, banked: false }];
  const combo = comboFor(seq);
  if (combo) dmg += combo.bonus + (who === 'player' ? s.flags.comboBonus : 0);
  return { dmg, counter, combo };
}
function applyDamage(s, who, raw, source) {
  const sd = s[who];
  const blocked = Math.min(sd.shield, raw);
  sd.shield -= blocked;
  const hurt = raw - blocked;
  sd.hp -= hurt;
  emit(s, { type: 'damage', who, amount: hurt, blocked, source });
  if (who === 'player' && sd.hp <= 0 && s.flags.lastLight > 0 && !s.lastLightUsed) {
    sd.hp = 1; s.lastLightUsed = true; log(s, 'Last Light: you hold the levee at 1 life.');
  }
  return hurt;
}
function floodCheck(s, who) {
  const sd = s[who];
  const cap = FLOOD_CAP + (who === 'player' ? s.flags.floodCap : 0);
  if (sd.flood < cap) return;
  const overflow = sd.flood - cap;
  const ev = floodFor(s.rng, overflow);
  sd.flood = 2;
  const hurt = applyDamage(s, who, ev.damage, 'flood');
  log(s, `${ev.name} breaks on ${who === 'player' ? 'your' : "the rival's"} shore: ${hurt} damage.`);
  emit(s, { type: 'flood', who, name: ev.name });
}
function resolveKind(s, who, card) {
  const foe = who === 'player' ? 'rival' : 'player';
  if (card.kind === 1) { s[who].shield = Math.min(20, s[who].shield + 3); }
  if (card.kind === 2) draw(s, who, 1);
  if (card.kind === 3) { s[who].hp = Math.min(s[who].maxHp, s[who].hp + Math.ceil(card.rank / 2)); }
  if (card.kind === 4) { s[foe].flood += 2; floodCheck(s, foe); }
  if (card.kind === 5 && who === 'player') { s.score += card.rank + s.flags.relicBonus; }
}
export function playStrike(s, idx) {
  if (s.screen !== 'duel') return false;
  const p = s.player;
  const card = CARD_BY_ID.get(p.hand[idx]);
  if (!card || p.energy < card.cost) return false;
  p.energy -= card.cost;
  p.hand.splice(idx, 1); p.discard.push(card.id);
  const { dmg, counter, combo } = strikeDamage(s, 'player', card);
  p.strikesThisTurn.push({ suit: card.suit, rank: card.rank, banked: false });
  p.exposed = card.suit;
  const hurt = applyDamage(s, 'rival', dmg, 'strike');
  s.score += hurt;
  if (combo) { s.combosHit++; log(s, `Combo: ${combo.name} +${combo.bonus}.`); emit(s, { type: 'combo', name: combo.name }); }
  log(s, `You strike with ${card.name} for ${hurt}${counter ? ' (counter!)' : ''}. Your flood rises.`);
  resolveKind(s, 'player', card);
  p.flood += 1; floodCheck(s, 'player');
  s.hintIdx = -1;
  return checkEnd(s);
}
export function playBank(s, idx) {
  if (s.screen !== 'duel') return false;
  const p = s.player;
  const card = CARD_BY_ID.get(p.hand[idx]);
  if (!card || p.energy < 1) return false;
  p.energy -= 1;
  p.hand.splice(idx, 1); p.discard.push(card.id);
  p.shield = Math.min(20, p.shield + card.levee);
  p.flood = Math.max(0, p.flood - 1 - s.flags.bankDry);
  const gained = card.rank + s.flags.bankBonus;
  s.score += gained; s.banked += gained;
  log(s, `You bank ${card.name}: +${card.levee} levee shield, +${gained} score, flood eases.`);
  emit(s, { type: 'bank', amount: gained });
  s.hintIdx = -1;
  return checkEnd(s);
}
function planRival(s) {
  const r = s.rival;
  if (!r.hand.length || r.energy < 1) return { type: 'wait', text: 'The rival watches the water.' };
  const rival = RIVALS[s.rivalIdx];
  const floodRisk = r.flood >= 4;
  let best = null;
  r.hand.forEach((id, i) => {
    const card = CARD_BY_ID.get(id);
    if (r.energy < card.cost) return;
    const { dmg, counter } = strikeDamage(s, 'rival', card);
    const value = dmg * (floodRisk ? 0.4 : 1) + (counter ? 1 : 0);
    if (!best || value > best.value) best = { i, card, dmg, counter, value };
  });
  const bankCard = r.hand.map((id, i) => ({ card: CARD_BY_ID.get(id), i })).sort((a, b) => b.card.levee - a.card.levee)[0];
  if (!best || floodRisk || s.rng.next() > rival.aggression) {
    return { type: 'bank', idx: bankCard.i, card: bankCard.card, text: `Intent: bank ${bankCard.card.name} (+${bankCard.card.levee} shield, flood eases)` };
  }
  return { type: 'strike', idx: best.i, card: best.card, dmg: best.dmg, counter: best.counter, text: `Intent: strike ${best.card.name} for ${best.dmg}${best.counter ? ' (counter!)' : ''}` };
}
export function endTurn(s) {
  if (s.screen !== 'duel') return false;
  const r = s.rival;
  r.strikesThisTurn = [];
  // The rival spends its whole energy: the shown intent is its first play, then it replans.
  let plays = 0;
  while (s.screen === 'duel' && plays < 4) {
    const intent = plays === 0 ? s.intent : planRival(s);
    if (!intent || intent.type === 'wait' || !r.hand[intent.idx]) break;
    const card = CARD_BY_ID.get(r.hand[intent.idx]);
    const cost = intent.type === 'strike' ? card.cost : 1;
    if (r.energy < cost) break;
    r.energy -= cost; plays++;
    r.hand.splice(intent.idx, 1); r.discard.push(card.id);
    if (intent.type === 'strike') {
      const { dmg, counter, combo } = strikeDamage(s, 'rival', card);
      r.strikesThisTurn.push({ suit: card.suit, rank: card.rank, banked: false });
      r.exposed = card.suit;
      const hurt = applyDamage(s, 'player', dmg, 'rival-strike');
      log(s, `${RIVALS[s.rivalIdx].name} strikes with ${card.name} for ${hurt}${counter ? ' (counter!)' : ''}${combo ? ` — ${combo.name}` : ''}.`);
      resolveKind(s, 'rival', card);
      r.flood += 1; floodCheck(s, 'rival');
    } else {
      r.shield = Math.min(20, r.shield + card.levee);
      r.flood = Math.max(0, r.flood - 1);
      log(s, `${RIVALS[s.rivalIdx].name} banks ${card.name}: +${card.levee} shield.`);
    }
    if (checkEnd(s)) return true;
  }
  if (checkEnd(s)) return true;
  beginPlayerTurn(s);
  return false;
}
function gradeFor(s) {
  const ratio = s.player.hp / s.player.maxHp;
  return ratio >= 0.75 && s.combosHit >= 2 ? 'S' : ratio >= 0.5 ? 'A' : ratio >= 0.25 ? 'B' : 'C';
}
export function checkEnd(s) {
  if (s.rival.hp <= 0) {
    s.result = 'win'; s.grade = gradeFor(s);
    s.score += s.player.hp + 10 * (s.rivalIdx + 1);
    s.screen = s.rivalIdx >= RIVALS.length - 1 ? 'champion' : 'win';
    log(s, `The shore holds. ${RIVALS[s.rivalIdx].name} yields the floor.`);
    if (s.screen === 'win') s.boonOffers = s.rng.shuffle(BOONS.filter((b) => !s.boons.includes(b.id))).slice(0, 3).map((b) => b.id);
    return true;
  }
  if (s.player.hp <= 0) {
    s.result = 'loss'; s.grade = '—'; s.screen = 'loss';
    log(s, 'The water takes your shore.');
    return true;
  }
  return false;
}
export function chooseBoon(s, i) {
  if (s.screen !== 'win') return;
  const boon = BOONS.find((b) => b.id === s.boonOffers[i]);
  if (!boon) return;
  boon.apply(s); s.boons.push(boon.id);
  s.player.hp = Math.min(s.player.maxHp, s.player.hp + s.flags.duelHeal);
  s.rivalIdx++;
  startDraft(s);
}
export function hint(s) {
  let best = -1; let bestValue = -Infinity; let bestMode = 'strike';
  s.player.hand.forEach((id, i) => {
    const card = CARD_BY_ID.get(id);
    if (s.player.energy >= card.cost) {
      const { dmg, combo } = strikeDamage(s, 'player', card);
      const floodCost = s.player.flood >= FLOOD_CAP + s.flags.floodCap - 1 ? 6 : 1;
      const v = dmg + (combo ? 2 : 0) - floodCost;
      if (v > bestValue) { bestValue = v; best = i; bestMode = 'strike'; }
    }
    if (s.player.energy >= 1) {
      const v = card.levee * 0.8 + card.rank * 0.5 + (s.player.flood >= 4 ? 3 : 0);
      if (v > bestValue) { bestValue = v; best = i; bestMode = 'bank'; }
    }
  });
  s.hintIdx = best;
  return { idx: best, mode: bestMode, value: bestValue };
}
export function forecast(s, idx) {
  const card = CARD_BY_ID.get(s.player.hand[idx]);
  if (!card) return '';
  const { dmg, counter, combo } = strikeDamage(s, 'player', card);
  const parts = [`Strike ${dmg}`, counter ? 'counter +3' : '', combo ? combo.name : '', 'flood +1'].filter(Boolean);
  return `${parts.join(' · ')}  |  Bank +${card.levee} shield, +${card.rank + s.flags.bankBonus} score`;
}
