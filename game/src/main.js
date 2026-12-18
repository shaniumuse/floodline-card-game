// FLOODLINE boot: canvas loop, mouse + keyboard input, screen routing, fx wiring.
// ?shot=cover|title|win|loss&seed=N stages a screenshot scene and sets window.__shotReady.
import { checkCounts } from './rules/counts.js';
import { createGame, startDraft, pickDraft, playStrike, playBank, endTurn, chooseBoon, hint } from './duel/strike-or-bank-flood-dilemma.js';
import { drawTable } from './screens/table.js';
import { drawTitle, drawDraft, drawWin, drawLoss, drawChampion } from './screens/overlays.js';
import { createFx, fxStep, fxDraw, fxFloater, fxBurst, fxBanner, fxBlip } from './fx/fanfare.js';
import { stageShot } from './shots/stage-4-shots.js';

checkCounts();
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const fx = createFx();
let state = createGame(seed);
let ui = { selected: -1, hover: -1 };
let regions = [];
let last = performance.now();
let t = 0;

function announce(msg) { status.textContent = msg; }
function drainEvents() {
  for (const ev of state.events.splice(0)) {
    if (ev.type === 'damage' && ev.who === 'rival') { fxFloater(fx, 640, 180, `-${ev.amount}`, '#ffd166', ev.amount >= 8); fxBurst(fx, 640, 190, '#ffd166', ev.amount >= 8 ? 22 : 12); fxBlip(fx, 520); }
    if (ev.type === 'damage' && ev.who === 'player') { fxFloater(fx, 640, 520, `-${ev.amount}`, '#ff9d8a', ev.amount >= 8); fx.shake = 1; fxBlip(fx, 180, 0.12, 'sawtooth'); }
    if (ev.type === 'combo') { fxBanner(fx, ev.name, 'Combo bonus added to the strike'); fxBlip(fx, 760, 0.14); }
    if (ev.type === 'bank') { fxFloater(fx, 640, 500, `BANKED +${ev.amount}`, '#9be0c3'); fxBlip(fx, 440); }
    if (ev.type === 'flood') { fxBanner(fx, ev.name, ev.who === 'player' ? 'Your flood meter broke' : "The rival's flood meter broke"); fx.shake = 1; fxBlip(fx, 120, 0.2, 'sawtooth'); }
  }
}
function act(id) {
  if (id === 'play') { startDraft(state); announce('Draft 3 cards.'); }
  else if (id.startsWith('draft-')) pickDraft(state, Number(id.slice(6)));
  else if (id.startsWith('card-')) { ui.selected = Number(id.slice(5)); fxBlip(fx, 660, 0.05); }
  else if (id === 'strike') { if (ui.selected >= 0) { playStrike(state, ui.selected); ui.selected = -1; } }
  else if (id === 'bank') { if (ui.selected >= 0) { playBank(state, ui.selected); ui.selected = -1; } }
  else if (id === 'hint' || id === 'hint2') { const h = hint(state); ui.selected = h.idx; announce(h.idx >= 0 ? `Hint: ${h.mode} card ${h.idx + 1}.` : 'No play.'); }
  else if (id === 'endturn' || id === 'endturn2') { endTurn(state); ui.selected = -1; }
  else if (id.startsWith('boon-')) chooseBoon(state, Number(id.slice(5)));
  else if (id === 'retry') { state = createGame(Math.floor(Math.random() * 4294967296)); ui = { selected: -1, hover: -1 }; startDraft(state); }
  drainEvents();
  if (state.screen === 'win') announce(`Victory. Grade ${state.grade}. Choose a boon.`);
  if (state.screen === 'loss') announce('Defeat. The water takes your shore.');
  if (state.screen === 'champion') announce('Champion. All 9 rivals beaten.');
}
function draw() {
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * 8 * fx.shake, (Math.random() - 0.5) * 8 * fx.shake);
  if (state.screen === 'title') regions = drawTitle(ctx, state, t);
  else if (state.screen === 'draft') regions = drawDraft(ctx, state, t);
  else if (state.screen === 'win') regions = drawWin(ctx, state, t);
  else if (state.screen === 'loss') regions = drawLoss(ctx, state, t);
  else if (state.screen === 'champion') regions = drawChampion(ctx, state, t);
  else regions = drawTable(ctx, state, ui, t);
  fxDraw(ctx, fx);
  ctx.restore();
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
  fxStep(fx, dt);
  draw();
}
function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (1280 / r.width), y: (ev.clientY - r.top) * (720 / r.height) };
}
canvas.addEventListener('pointermove', (ev) => {
  const p = canvasPos(ev);
  ui.hover = -1;
  for (const rg of regions) if (rg.id.startsWith('card-') && p.x >= rg.x && p.x <= rg.x + rg.w && p.y >= rg.y && p.y <= rg.y + rg.h) ui.hover = Number(rg.id.slice(5));
});
canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPos(ev);
  for (let i = regions.length - 1; i >= 0; i--) {
    const rg = regions[i];
    if (p.x >= rg.x && p.x <= rg.x + rg.w && p.y >= rg.y && p.y <= rg.y + rg.h) { act(rg.id); return; }
  }
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (state.screen === 'title' && (k === ' ' || k === 'enter')) { act('play'); return; }
  if (state.screen === 'draft' && ['1', '2', '3'].includes(k)) { act(`draft-${Number(k) - 1}`); return; }
  if (state.screen === 'win' && ['1', '2', '3'].includes(k)) { act(`boon-${Number(k) - 1}`); return; }
  if ((state.screen === 'loss' || state.screen === 'champion') && (k === ' ' || k === 'enter')) { act('retry'); return; }
  if (state.screen !== 'duel') return;
  if (/^[1-7]$/.test(k)) { const i = Number(k) - 1; if (state.player.hand[i]) ui.selected = i; }
  else if (k === 's') act('strike');
  else if (k === 'b') act('bank');
  else if (k === 'h') act('hint');
  else if (k === 'enter') act('endturn');
});
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, seed);
  state = staged.state; ui = staged.ui;
  let painted = 0;
  const paint = () => { t = 1.2; draw(); painted++; if (painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; };
  requestAnimationFrame(paint);
} else {
  announce('Floodline. Every strike floods your shore. Press Space or click Play.');
  requestAnimationFrame(frame);
}
