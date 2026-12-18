// Feel: floating damage numbers, combo banners, water bursts and tiny WebAudio blips.
// Every reward is rarity-scaled: counters and combos burst bigger than plain strikes.
export function createFx() {
  return { floaters: [], bursts: [], banner: null, bannerAge: 0, audio: null, shake: 0 };
}
export function fxFloater(fx, x, y, text, color, big = false) {
  fx.floaters.push({ x, y, text, color, age: 0, big });
}
export function fxBurst(fx, x, y, color, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    fx.bursts.push({ x, y, vx: Math.cos(a) * (60 + (i % 5) * 22), vy: Math.sin(a) * 90 - 40, age: 0, color });
  }
}
export function fxBanner(fx, text, sub = '') { fx.banner = { text, sub }; fx.bannerAge = 0; }
export function fxBlip(fx, freq, dur = 0.09, type = 'sine') {
  try {
    fx.audio = fx.audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = fx.audio.currentTime;
    const osc = fx.audio.createOscillator(); const gain = fx.audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t); gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(fx.audio.destination); osc.start(t); osc.stop(t + dur);
  } catch { /* audio is optional */ }
}
export function fxStep(fx, dt) {
  fx.floaters.forEach((f) => { f.age += dt; f.y -= 42 * dt; });
  fx.floaters = fx.floaters.filter((f) => f.age < 1.1);
  fx.bursts.forEach((b) => { b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; });
  fx.bursts = fx.bursts.filter((b) => b.age < 0.7);
  if (fx.banner) { fx.bannerAge += dt; if (fx.bannerAge > 1.6) fx.banner = null; }
  fx.shake = Math.max(0, fx.shake - dt * 3);
}
export function fxDraw(ctx, fx) {
  for (const b of fx.bursts) {
    ctx.globalAlpha = Math.max(0, 1 - b.age / 0.7);
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.1);
    ctx.font = `900 ${f.big ? 34 : 22}px system-ui, sans-serif`;
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(4,20,28,0.85)'; ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y); ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  if (fx.banner) {
    const a = fx.bannerAge < 0.15 ? fx.bannerAge / 0.15 : fx.bannerAge > 1.3 ? Math.max(0, (1.6 - fx.bannerAge) / 0.3) : 1;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(6,32,44,0.88)';
    ctx.beginPath(); ctx.roundRect(340, 250, 600, 104, 16); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillText(fx.banner.text, 640, 300);
    ctx.fillStyle = '#eaf6fb'; ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(fx.banner.sub, 640, 332);
    ctx.globalAlpha = 1;
  }
}
