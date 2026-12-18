// The duel table: rival shore on top, your shore below, the flood between you.
// Frame 1 proves the brief: both hands, readable cards, life totals, score, the dilemma priced.
import { SUITS } from '../rules/counter-wheel-4-suits.js';
import { CARD_BY_ID } from '../cards/240-cards-4-suits-6-kinds.js';
import { RIVALS } from '../rivals/9-rivals-5-floors.js';
import { COUNTS_LINE } from '../rules/counts.js';
import { FLOOD_CAP, forecast } from '../duel/strike-or-bank-flood-dilemma.js';
import { drawCard, drawCardBack, drawGlyph } from './draw-cards.js';

export function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0a2e3f'); g.addColorStop(0.55, '#0d4258'); g.addColorStop(1, '#08222f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(120,205,235,0.16)'; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = 60 + row * 100 + Math.sin(x / 90 + t * 1.4 + row) * 7;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // the levee table
  ctx.fillStyle = 'rgba(20,86,110,0.55)';
  ctx.beginPath(); ctx.roundRect(170, 196, 940, 300, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(159,216,234,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,209,102,0.9)'; ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('— THE FLOODLINE —', 640, 356);
}
function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(4,20,28,0.75)'; ctx.beginPath(); ctx.roundRect(x, y, w, 20, 10); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, frac)), 16, 8); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 15);
}
function floodGauge(ctx, x, y, flood, cap, label) {
  ctx.fillStyle = 'rgba(4,20,28,0.75)'; ctx.beginPath(); ctx.roundRect(x, y, 34, 170, 10); ctx.fill();
  const h = 162 * Math.min(1, flood / cap);
  ctx.fillStyle = flood >= cap - 1 ? '#ff6b5e' : '#3fa7d6';
  ctx.beginPath(); ctx.roundRect(x + 4, y + 166 - h, 26, h, 7); ctx.fill();
  ctx.fillStyle = '#eaf6fb'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + 17, y - 8);
  ctx.fillText(`${flood}/${cap}`, x + 17, y + 190);
}
function shorePanel(ctx, x, y, name, sub, sd, isPlayer, exposedLabel) {
  ctx.fillStyle = 'rgba(6,32,44,0.88)'; ctx.beginPath(); ctx.roundRect(x, y, 360, 92, 14); ctx.fill();
  ctx.strokeStyle = isPlayer ? '#ffd166' : '#ff9d8a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(name, x + 16, y + 30);
  ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
  ctx.fillText(sub, x + 16, y + 50);
  bar(ctx, x + 16, y + 60, 200, sd.hp / sd.maxHp, isPlayer ? '#57c785' : '#ff6b5e', `LIFE ${Math.max(0, sd.hp)}/${sd.maxHp}`);
  ctx.fillStyle = '#9fd8ea'; ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(`Shield ${sd.shield}`, x + 228, y + 75);
  drawGlyph(ctx, sd.exposed, x + 322, y + 32, 13, SUITS[sd.exposed].color);
  ctx.fillStyle = '#eaf6fb'; ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(exposedLabel, x + 322, y + 58);
}
export function drawTable(ctx, s, ui, t) {
  const regions = [];
  drawBackground(ctx, t);
  const rival = RIVALS[s.rivalIdx];
  // header: counts strip + floor pips + score
  ctx.fillStyle = '#eaf6fb'; ctx.font = '800 16px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`FLOODLINE · Floor ${rival.floor}/5 · Duel ${s.rivalIdx + 1}/9 · Turn ${s.turn}`, 24, 32);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd166';
  ctx.fillText(`SCORE ${s.score} · BANKED ${s.banked} · COMBOS ${s.combosHit}`, 1256, 32);
  ctx.font = '600 13px system-ui, sans-serif'; ctx.fillStyle = '#9fd8ea'; ctx.textAlign = 'left';
  ctx.fillText(COUNTS_LINE, 24, 54);
  for (let f = 0; f < 5; f++) {
    ctx.fillStyle = f < rival.floor ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1180 + f * 20, 48, 7, 0, Math.PI * 2); ctx.fill();
  }
  // rival shore + hand (backs, count visible)
  shorePanel(ctx, 24, 70, rival.name, rival.title, s.rival, false, 'exposed');
  const rh = s.rival.hand.length;
  for (let i = 0; i < rh; i++) drawCardBack(ctx, 470 + i * 58, 74, 50, 72);
  ctx.fillStyle = '#eaf6fb'; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`rival hand ×${rh}`, 470 + rh * 29, 164);
  // rival intent, priced
  if (s.intent) {
    ctx.fillStyle = 'rgba(90,26,18,0.9)'; ctx.beginPath(); ctx.roundRect(830, 70, 426, 52, 12); ctx.fill();
    ctx.strokeStyle = '#ff9d8a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe3dc'; ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(s.intent.text, 1043, 102);
  }
  floodGauge(ctx, 226, 210, s.rival.flood, FLOOD_CAP, 'RIVAL FLOOD');
  floodGauge(ctx, 1020, 210, s.player.flood, FLOOD_CAP + s.flags.floodCap, 'YOUR FLOOD');
  // centre: selected card forecast or dilemma prompt
  ctx.textAlign = 'center';
  if (ui.selected >= 0 && s.player.hand[ui.selected]) {
    ctx.fillStyle = 'rgba(6,32,44,0.92)'; ctx.beginPath(); ctx.roundRect(300, 218, 680, 128, 14); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    const card = CARD_BY_ID.get(s.player.hand[ui.selected]);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText(`${card.name} — strike it, or bank it dry?`, 640, 250);
    ctx.font = '700 16px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(forecast(s, ui.selected), 640, 278);
    const canStrike = s.player.energy >= card.cost;
    button(ctx, regions, 'strike', 360, 292, 250, 42, `STRIKE (S) · cost ${card.cost}`, canStrike ? '#b23a2e' : '#5a4a44');
    button(ctx, regions, 'bank', 670, 292, 250, 42, 'BANK (B) · cost 1', s.player.energy >= 1 ? '#1d6f8a' : '#5a4a44');
  } else {
    ctx.fillStyle = '#ffffff'; ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('Every strike floods your shore. Bank cards to stay dry.', 640, 262);
    ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
    ctx.fillText('Pick a card (click or 1–7). H = hint. Enter = end turn.', 640, 290);
    button(ctx, regions, 'hint', 500, 306, 130, 38, 'HINT (H)', '#7a5c2e');
    button(ctx, regions, 'endturn', 650, 306, 170, 38, 'END TURN', '#14586e');
  }
  // counter wheel reminder
  ctx.font = '700 13px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
  ctx.fillText('Tide › Stone › Gale › Bloom › Tide (+3)', 640, 372);
  // player shore
  shorePanel(ctx, 24, 560, 'Your Shore', `Energy ${s.player.energy} · Deck ${s.player.deck.length} · Discard ${s.player.discard.length}`, s.player, true, 'exposed');
  // energy pips, centred above the hand
  ctx.fillStyle = '#eaf6fb'; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('energy', 612, 506);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < s.player.energy ? '#ffd166' : 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(630 + i * 24, 500, 9, 0, Math.PI * 2); ctx.fill();
  }
  if (s.screen === 'duel') {
    button(ctx, regions, 'endturn2', 1100, 560, 156, 40, 'END TURN', '#14586e');
    button(ctx, regions, 'hint2', 1100, 608, 156, 40, 'HINT (H)', '#7a5c2e');
  }
  // player hand
  const hand = s.player.hand;
  const cw = 118; const ch = 168;
  const totalW = hand.length * (cw + 10) - 10;
  const startX = Math.max(400, 660 - totalW / 2);
  hand.forEach((id, i) => {
    const card = CARD_BY_ID.get(id);
    const lift = i === ui.selected ? -26 : i === ui.hover ? -10 : 0;
    const x = startX + i * (cw + 10); const y = 520 + lift;
    drawCard(ctx, card, x, y, cw, ch, { best: i === s.hintIdx, lift: lift !== 0 });
    ctx.fillStyle = '#ffffff'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + cw / 2, y + ch + 20);
    regions.push({ id: `card-${i}`, x, y, w: cw, h: ch });
  });
  // log
  ctx.fillStyle = 'rgba(4,20,28,0.7)'; ctx.beginPath(); ctx.roundRect(24, 408, 360, 132, 12); ctx.fill();
  ctx.font = '600 12.5px system-ui, sans-serif'; ctx.fillStyle = '#cfeaf5'; ctx.textAlign = 'left';
  s.log.slice(-6).forEach((line, i) => ctx.fillText(line.slice(0, 52), 36, 432 + i * 19));
  // boons strip
  ctx.fillStyle = '#ffd166'; ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(s.boons.length ? `Boons: ${s.boons.join(' · ')}` : 'Win a duel to earn a boon.', 24, 556 - 8);
  return regions;
}
export function button(ctx, regions, id, x, y, w, h, label, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  regions.push({ id, x, y, w, h });
}
