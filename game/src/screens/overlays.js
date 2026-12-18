// Title, draft, victory, loss and champion screens. The title teaches in 5 seconds:
// three numbered dilemma cards, one pulsing PLAY, the counts, the rival ladder.
import { SUITS } from '../rules/counter-wheel-4-suits.js';
import { CARD_BY_ID } from '../cards/240-cards-4-suits-6-kinds.js';
import { RIVALS } from '../rivals/9-rivals-5-floors.js';
import { BOONS } from '../rivals/12-boons.js';
import { COUNTS_LINE } from '../rules/counts.js';
import { drawCard, drawGlyph } from './draw-cards.js';
import { drawBackground, button } from './table.js';

export function drawTitle(ctx, s, t) {
  const regions = [];
  drawBackground(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('FLOODLINE', 640, 140);
  ctx.font = '800 23px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Every card you play raises the water on your shore too.', 640, 182);
  ctx.fillText('Strike with it now, or bank it dry to raise your levee.', 640, 212);
  const cards = [
    ['1 · STRIKE', 'Spend a card to wound the rival —', 'but your flood meter +1. Fill it', 'and a flood event breaks on you.'],
    ['2 · BANK', 'Turn a card into levee shield +', 'score, and the water eases.', 'Dry shores win long duels.'],
    ['3 · COUNTER', 'Tide › Stone › Gale › Bloom › Tide.', 'Strike the suit yours beats', 'for +3. Chains name 60 combos.'],
  ];
  cards.forEach((lines, i) => {
    const x = 190 + i * 310;
    ctx.fillStyle = 'rgba(6,32,44,0.92)'; ctx.beginPath(); ctx.roundRect(x, 240, 290, 150, 14); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText(lines[0], x + 145, 278);
    ctx.fillStyle = '#eaf6fb'; ctx.font = '600 15.5px system-ui, sans-serif';
    lines.slice(1).forEach((line, j) => ctx.fillText(line, x + 145, 308 + j * 24));
    drawGlyph(ctx, i === 2 ? 0 : i === 0 ? 1 : 3, x + 145, 362, 12, SUITS[i === 2 ? 0 : i === 0 ? 1 : 3].color);
  });
  const pulse = 1 + Math.sin(t * 4) * 0.04;
  ctx.save(); ctx.translate(640, 452); ctx.scale(pulse, pulse); ctx.translate(-640, -452);
  button(ctx, regions, 'play', 490, 424, 300, 56, 'PLAY — CLIMB 5 FLOORS', '#b23a2e');
  ctx.restore();
  ctx.fillStyle = '#9fd8ea'; ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(COUNTS_LINE, 640, 522);
  // rival ladder
  RIVALS.forEach((r, i) => {
    const x = 205 + i * 100;
    ctx.fillStyle = i === 0 ? '#ffd166' : 'rgba(6,32,44,0.85)';
    ctx.beginPath(); ctx.roundRect(x, 548, 88, 64, 10); ctx.fill();
    ctx.fillStyle = i === 0 ? '#24303a' : '#eaf6fb'; ctx.font = '800 10.5px system-ui, sans-serif';
    ctx.fillText(r.name.split(' ')[0], x + 44, 572);
    ctx.fillText(`F${r.floor} · ${r.hp} HP`, x + 44, 590);
    drawGlyph(ctx, r.bias >= 0 ? r.bias : 0, x + 44, 602, 7, i === 0 ? '#24303a' : SUITS[r.bias >= 0 ? r.bias : 0].color);
  });
  ctx.fillStyle = '#bfe3f2'; ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Mouse or keys 1–7, S strike, B bank, H hint, Enter end turn · Beat all 9 rivals to become Floodkeeper', 640, 652);
  return regions;
}
export function drawDraft(ctx, s, t) {
  const regions = [];
  drawBackground(ctx, t);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(`DRAFT — Floor ${RIVALS[s.rivalIdx].floor}: ${RIVALS[s.rivalIdx].name} waits`, 640, 110);
  ctx.font = '700 19px system-ui, sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Pick 1 of 3 cards for your deck (${s.draftPicks + 1} of 3 picks). Draft for counters: ${RIVALS[s.rivalIdx].bias >= 0 ? SUITS[RIVALS[s.rivalIdx].bias].name + ' is exposed first.' : 'the Floodkeeper exposes any suit.'}`, 640, 146);
  s.draftOffers.forEach((id, i) => {
    const card = CARD_BY_ID.get(id);
    const x = 300 + i * 250;
    drawCard(ctx, card, x, 200, 200, 290, { lift: true });
    button(ctx, regions, `draft-${i}`, x + 25, 512, 150, 44, `DRAFT (${i + 1})`, '#1d6f8a');
  });
  ctx.fillStyle = '#9fd8ea'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(COUNTS_LINE, 640, 610);
  return regions;
}
export function drawWin(ctx, s, t) {
  const regions = [];
  drawBackground(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = '900 62px system-ui, sans-serif';
  ctx.fillText('THE SHORE HOLDS!', 640, 120);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`${RIVALS[s.rivalIdx].name} yields Floor ${RIVALS[s.rivalIdx].floor} · Grade ${s.grade} · Score ${s.score}`, 640, 164);
  // grade stamp
  ctx.save(); ctx.translate(1050, 130); ctx.rotate(0.18);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-52, -52, 104, 104, 14); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = '900 64px system-ui, sans-serif'; ctx.fillText(s.grade, 0, 24);
  ctx.restore();
  ctx.font = '700 18px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
  ctx.fillText(`Life ${Math.max(0, s.player.hp)}/${s.player.maxHp} · Banked ${s.banked} · Combos ${s.combosHit} · Choose 1 permanent boon:`, 640, 206);
  s.boonOffers.forEach((id, i) => {
    const boon = BOONS.find((b) => b.id === id);
    const x = 250 + i * 280;
    ctx.fillStyle = 'rgba(6,32,44,0.94)'; ctx.beginPath(); ctx.roundRect(x, 240, 260, 190, 14); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '900 21px system-ui, sans-serif';
    ctx.fillText(boon.name, x + 130, 282);
    ctx.fillStyle = '#eaf6fb'; ctx.font = '600 15.5px system-ui, sans-serif';
    boon.text.split('. ').forEach((part, j) => ctx.fillText(part.replace(/\.$/, '') + '.', x + 130, 318 + j * 24));
    button(ctx, regions, `boon-${i}`, x + 45, 368, 170, 42, `TAKE (${i + 1})`, '#b23a2e');
  });
  ctx.fillStyle = '#9fd8ea'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`Next: ${RIVALS[s.rivalIdx + 1]?.name ?? ''} on Floor ${RIVALS[s.rivalIdx + 1]?.floor ?? ''} — draft 3 cards, then duel.`, 640, 500);
  return regions;
}
export function drawLoss(ctx, s, t) {
  const regions = [];
  drawBackground(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9d8a'; ctx.font = '900 62px system-ui, sans-serif';
  ctx.fillText('THE WATER TAKES YOUR SHORE', 640, 150);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 23px system-ui, sans-serif';
  ctx.fillText(`${RIVALS[s.rivalIdx].name} holds Floor ${RIVALS[s.rivalIdx].floor} · Score ${s.score} · Banked ${s.banked} · Combos ${s.combosHit}`, 640, 196);
  ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
  ctx.fillText('Lesson of the flood: strike early, bank before the meter fills, counter the exposed suit.', 640, 234);
  RIVALS.forEach((r, i) => {
    const x = 205 + i * 100;
    const done = i < s.rivalIdx; const here = i === s.rivalIdx;
    ctx.fillStyle = here ? '#b23a2e' : done ? '#2e7d4f' : 'rgba(6,32,44,0.85)';
    ctx.beginPath(); ctx.roundRect(x, 300, 88, 64, 10); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 10.5px system-ui, sans-serif';
    ctx.fillText(r.name.split(' ')[0], x + 44, 324);
    ctx.fillText(done ? 'BEATEN' : here ? 'YOU FELL' : `F${r.floor}`, x + 44, 344);
  });
  button(ctx, regions, 'retry', 490, 430, 300, 54, 'CLIMB AGAIN', '#b23a2e');
  ctx.fillStyle = '#9fd8ea'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(COUNTS_LINE, 640, 540);
  return regions;
}
export function drawChampion(ctx, s, t) {
  const regions = [];
  drawBackground(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText('FLOODKEEPER OF THE HIGH LEVEE', 640, 160);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`All 9 rivals beaten · Final grade ${s.grade} · Score ${s.score}`, 640, 210);
  ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#bfe3f2';
  ctx.fillText(`Banked ${s.banked} · Combos ${s.combosHit} · Boons: ${s.boons.join(', ')}`, 640, 250);
  button(ctx, regions, 'retry', 490, 320, 300, 54, 'NEW CLIMB', '#b23a2e');
  return regions;
}
