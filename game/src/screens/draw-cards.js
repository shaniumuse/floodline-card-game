// Card rendering: readable at thumbnail size — big rank, suit glyph, cost pip,
// power and levee values, rarity frame. Glyphs are drawn paths, never emoji or images.
import { SUITS } from '../rules/counter-wheel-4-suits.js';
import { KINDS } from '../cards/240-cards-4-suits-6-kinds.js';

export function drawGlyph(ctx, suitId, x, y, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, r / 5);
  ctx.beginPath();
  if (suitId === 0) { // wave
    ctx.moveTo(x - r, y + r * 0.3);
    ctx.bezierCurveTo(x - r * 0.4, y - r, x + r * 0.2, y + r * 0.9, x + r, y - r * 0.4);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.8); ctx.bezierCurveTo(x - r * 0.3, y - r * 0.3, x + r * 0.3, y + r * 1.1, x + r, y + r * 0.2); ctx.stroke();
  } else if (suitId === 1) { // peak
    ctx.moveTo(x - r, y + r); ctx.lineTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.closePath(); ctx.fill();
  } else if (suitId === 2) { // swirl
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3);
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 1.2) * r * 0.7, y + Math.sin(a + 1.2) * r * 0.7);
    }
    ctx.stroke();
  } else { // leaf
    ctx.moveTo(x - r * 0.7, y + r * 0.8);
    ctx.quadraticCurveTo(x - r, y - r * 0.6, x + r * 0.8, y - r * 0.9);
    ctx.quadraticCurveTo(x + r, y + r * 0.5, x - r * 0.7, y + r * 0.8);
    ctx.fill();
  }
  ctx.restore();
}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = opts.lift ? 22 : 8; ctx.shadowOffsetY = opts.lift ? 10 : 3;
  ctx.fillStyle = '#f7f1de';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = opts.best ? '#ffd166' : card.rarity === 'rare' ? '#e0a100' : card.rarity === 'uncommon' ? '#7fb3c8' : '#9a8f74';
  ctx.lineWidth = opts.best ? 5 : 2.5; ctx.stroke();
  ctx.fillStyle = suit.dark;
  ctx.beginPath(); ctx.roundRect(x, y, w, h * 0.24, [10, 10, 0, 0]); ctx.fill();
  // cost pip
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x + 17, y + 17, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#24303a'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(card.cost), x + 17, y + 22);
  drawGlyph(ctx, card.suit, x + w - 15, y + h * 0.12, 8, '#ffffff');
  ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.max(10, w * 0.088)}px system-ui, sans-serif`; ctx.textAlign = 'left';
  ctx.fillText(`${suit.name} ${KINDS[card.kind].name}`, x + 34, y + h * 0.155);
  // big rank + glyph
  ctx.fillStyle = suit.dark; ctx.font = `900 ${h * 0.34}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(String(card.rank), x + w * 0.34, y + h * 0.58);
  drawGlyph(ctx, card.suit, x + w * 0.72, y + h * 0.44, h * 0.13, suit.color);
  ctx.font = `700 ${Math.max(10, w * 0.082)}px system-ui, sans-serif`; ctx.fillStyle = '#3a3428';
  ctx.fillText(card.name, x + w / 2, y + h * 0.66);
  wrap(ctx, card.text, x + w / 2, y + h * 0.74, w - 16, Math.max(11, w * 0.078));
  // values footer
  ctx.fillStyle = '#b23a2e'; ctx.font = `900 ${Math.max(12, w * 0.11)}px system-ui, sans-serif`; ctx.textAlign = 'left';
  ctx.fillText(`PWR ${card.power}`, x + 8, y + h - 10);
  ctx.fillStyle = '#1d6f8a'; ctx.textAlign = 'right';
  ctx.fillText(`LEVEE ${card.levee}`, x + w - 8, y + h - 10);
  if (opts.best) {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.roundRect(x + w / 2 - 34, y - 13, 68, 24, 12); ctx.fill();
    ctx.fillStyle = '#24303a'; ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BEST', x + w / 2, y + 4);
  }
  ctx.restore();
}
export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#14586e'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#9fd8ea'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(159,216,234,0.55)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h * (0.3 + i * 0.2));
    ctx.bezierCurveTo(x + w * 0.35, y + h * (0.15 + i * 0.2), x + w * 0.65, y + h * (0.45 + i * 0.2), x + w - 8, y + h * (0.3 + i * 0.2));
    ctx.stroke();
  }
  ctx.restore();
}
function wrap(ctx, text, cx, y, maxW, lh) {
  ctx.font = `600 ${lh}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#5a5240';
  const words = text.split(' '); let line = ''; let yy = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxW && line) { ctx.fillText(line, cx, yy); line = word; yy += lh + 3; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) ctx.fillText(line, cx, yy);
}
