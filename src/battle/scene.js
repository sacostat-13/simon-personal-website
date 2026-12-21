import { BOSS_FOOT, BOSS_H, BOSS_W, HERO_FOOT, HERO_H, HERO_W, NOTE_COLORS, WINGS_H, WINGS_W, backdrop, bossSprite, flash, heroSprite, pixelText, wingsSprite } from './sprites.js';
import { BOSS_HP } from './engine.js';

/* Draws the battle on a small canvas that CSS scales up in whole pixels.
   Battle.jsx tells it who is alive and which effect to play; everything here
   is a function of the current time, so nothing piles up if frames drop. */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const out = p => 1 - (1 - p) ** 3;
const inOut = p => (p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const hump = (p, a = .3, b = .7) => (p < a ? out(p / a) : p > b ? 1 - inOut((p - b) / (1 - b)) : 1); // go, hold, come back
const noise = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const FX_MS = { step: 620, lunge: 620, slash: 300, claw: 340, fire: 720, thunder: 620, ice: 820, smite: 720, wounds: 760, meteor: 1350, pull: 620, shift: 900, heal: 900, revive: 1000, guard: 700, sweep: 640, avalanche: 1250, hitBoss: 380, hitHero: 380, num: 950, word: 950 };

export function createScene(canvas, still) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, floor = 0, bg = null, raf = 0, last = 0;
  let view = { boss: { hp: BOSS_HP, charging: false }, heroes: [], turn: -1, over: null }, overAt = 0;
  let fx = [];

  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const heroAt = i => ({ x: Math.round(W * (W > 210 ? .72 : .76) + [0, 1, .3][i] * Math.min(30, W * .11)), y: Math.round(floor + (H - floor) * [.24, .56, .9][i]) });
  const bossAt = () => ({ x: Math.round(Math.max(BOSS_W / 2 - 6, W * (W > 210 ? .27 : .25))), y: Math.round(floor + (H - floor) * .72) });
  const mid = t => (t === 'boss' ? { x: bossAt().x + 6, y: bossAt().y - 38 } : { x: heroAt(t).x, y: heroAt(t).y - 13 });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 3), w = canvas.clientWidth * dpr, h = canvas.clientHeight * dpr;
    if (!w || !h) return;
    const k = Math.max(1, Math.floor(Math.min(h / 132, w / 172)));
    W = Math.ceil(w / k); H = Math.ceil(h / k);
    canvas.width = W; canvas.height = H;
    floor = Math.round(H * .54); bg = backdrop(W, H, floor);
    draw(performance.now());
  }

  /* effects still running of a kind, with their progress from 0 to 1 */
  const running = (now, type, who) => {
    const f = fx.find(e => e.type === type && (who === undefined || e.who === who) && now >= e.t0 && now < e.t0 + e.ms);
    return f ? (now - f.t0) / f.ms : -1;
  };

  function torch(x, now) {
    const y = floor - 34, f = still ? 0 : Math.floor(now / 130);
    R(x, y, 3, 13, '#5a3b25'); R(x - 1, y - 1, 5, 2, '#8d6b46');
    const h = 7 + (still ? 1 : Math.floor(noise(f + x) * 4));
    R(x - 1, y - h, 5, h, '#ff7b2e'); R(x, y - h - 2, 3, h, '#ffb03a'); R(x + 1, y - h + 3, 1, h - 4, '#fff1a8');
    g.fillStyle = 'rgba(255,160,60,.09)'; g.beginPath(); g.arc(x + 1, y - 4, 24, 0, 7); g.fill(); g.beginPath(); g.arc(x + 1, y - 4, 14, 0, 7); g.fill();
  }
  function note(x, y, c, spin = 0) {
    const w = Math.max(2, Math.round(7 * Math.abs(Math.cos(spin))));
    R(x - w / 2, y - 3, w, 7, NOTE_COLORS[c % 4]); if (w > 4) { R(x - w / 2 + 1, y - 1, w - 2, 1, 'rgba(40,20,60,.5)'); R(x - w / 2 + 1, y + 1, w - 3, 1, 'rgba(40,20,60,.5)'); }
  }

  function drawBoss(now) {
    const at = bossAt(), gone = view.over === 'win' ? clamp((now - overAt) / 1500) : 0;
    if (gone >= 1) return;
    const lunge = running(now, 'lunge'), hit = running(now, 'hitBoss');
    let x = at.x, y = at.y;
    if (!still) {
      if (lunge >= 0) x += hump(lunge, .3, .5) * 22;
      if (hit >= 0) x -= Math.round(Math.sin(hit * 16) * 4 * (1 - hit));
      if (gone) x += Math.round(Math.sin(now / 28) * 2 * (1 - gone));
    }
    const stage = clamp(Math.floor((1 - view.boss.hp / BOSS_HP) * 4), 0, 3);
    const pose = lunge >= 0 && lunge < .6 ? 'attack' : view.boss.charging ? 'attack' : 'idle';
    const key = `boss-${stage}-${pose}`, img = bossSprite(stage, pose);
    g.fillStyle = 'rgba(10,6,28,.4)'; g.beginPath(); g.ellipse(x - 6, y, 42 * (1 - gone), 6, 0, 0, 7); g.fill();
    const breath = still ? 0 : Math.round(Math.sin(now / 520) * 1.4 + 1.4); // squash from the feet up
    const src = hit >= 0 && hit < .35 ? flash(key, img, '#fff4f0') : img;
    const left = x - BOSS_W / 2, top = y - BOSS_FOOT + breath;
    if (!gone) g.drawImage(src, left, top, BOSS_W, BOSS_H - breath);
    else for (let r = 0; r < BOSS_H; r += 2) { // crumbles from the top down
      const p = clamp(gone * 1.8 - (r / BOSS_H) * .8);
      if (p >= 1) continue;
      g.globalAlpha = 1 - p; g.drawImage(img, 0, r, BOSS_W, 2, left + (still ? 0 : (noise(r) - .5) * 50 * p), top + r - (still ? 0 : p * 14), BOSS_W, 2);
    }
    g.globalAlpha = 1;
    if (view.boss.charging && !gone) { // notes gather overhead before the avalanche
      for (let i = 0; i < 12; i++) {
        const a = i * .524 + (still ? 0 : now / 900), rr = 30 + (i % 3) * 7;
        note(at.x + 8 + Math.cos(a) * rr * 1.3, Math.max(8, at.y - 80 + Math.sin(a) * rr * .35), i, still ? 0 : now / 300 + i);
      }
    }
  }

  function drawHero(i, now) {
    const h = view.heroes[i]; if (!h) return;
    const at = heroAt(i), down = h.hp <= 0;
    const step = running(now, 'step', i), hit = running(now, 'hitHero', i);
    let { x, y } = at;
    g.fillStyle = 'rgba(10,6,28,.38)'; g.beginPath(); g.ellipse(x, y, down ? 15 : 10, 3, 0, 0, 7); g.fill();
    if (down) {
      const img = heroSprite(h.id, 'ko');
      g.save(); g.translate(x, y - 5); g.rotate(Math.PI / 2); g.globalAlpha = .8; g.drawImage(img, -HERO_W / 2 + 4, -HERO_H / 2 - 4); g.restore(); g.globalAlpha = 1;
      return;
    }
    if (!still) {
      if (step >= 0) x -= Math.round(hump(step, .25, .65) * 18);
      if (hit >= 0) x += Math.round(Math.sin(hit * 16) * 3 * (1 - hit)) + 2;
      if (view.over === 'win') y -= Math.round(Math.abs(Math.sin(now / 260 + i * .8)) * 7);
    }
    const pose = view.over === 'win' || (step >= .15 && step < .7) ? 'raise' : h.defend ? 'guard' : hit >= 0 ? 'hurt' : 'idle';
    const img = heroSprite(h.id, pose), breath = still || step >= 0 || view.over ? 0 : Math.floor(now / 480 + i * .6) % 2;
    if (h.wings) { const flap = still ? 0 : Math.round(Math.sin(now / 240) * 2); g.drawImage(wingsSprite(), x - WINGS_W / 2, y - 42 - flap, WINGS_W, WINGS_H + flap); }
    g.drawImage(hit >= 0 && hit < .35 ? flash(`${h.id}-${pose}`, img, '#ffd9d9') : img, x - 22, y - HERO_FOOT + breath, HERO_W, HERO_H - breath);
    if (view.turn === i && !view.over) { // whose turn it is
      const b = still ? 0 : Math.round(Math.sin(now / 170)), top = y - (h.id === 'maya' ? 39 : 33) + b;
      for (let k = 0; k < 4; k++) R(x - 5 + k, top + k, 9 - k * 2, 1, '#ffe14d');
      R(x - 5, top - 1, 9, 1, '#160e2c');
    }
  }

  const FX = {
    slash(p, e) { const c = mid('boss'); for (let k = 0; k < 26; k++) { const q = k / 26; if (q > p * 1.8 || q < p * 1.8 - .8) continue; const a = -2.2 + q * 2.6; R(c.x + Math.cos(a) * 24 - 2, c.y + Math.sin(a) * 26, 3 - Math.abs(q - .5) * 2, 4, k % 3 ? '#ffffff' : e.color || '#bfe3ff'); } },
    claw(p, e) { const c = mid(e.who); for (let s = -1; s <= 1; s++) for (let k = 0; k < 14; k++) { const q = k / 14; if (q > p * 1.8 || q < p * 1.8 - .8) continue; R(c.x + 11 - q * 22 + s * 6, c.y - 12 + q * 24, 2, 3, s ? '#ff8f9c' : '#ffffff'); } },
    fire(p, e) {
      const a = mid(e.from), b = mid('boss');
      if (p < .45) { const q = p / .45; for (let k = 0; k < 10; k++) { const r = Math.max(0, q - k * .035); R(a.x - 14 + (b.x - a.x + 14) * r - 2, a.y + (b.y - a.y) * r - Math.sin(r * 3.1) * 14 + (noise(k) - .5) * k, 7 - k * .6, 7 - k * .6, ['#fff1a8', '#ffcf4d', '#ff9f2e', '#ff5a2e'][Math.min(3, k >> 1)]); } }
      else { const q = (p - .45) / .55; for (let k = 0; k < 44; k++) { const an = noise(k) * 6.28, d = (8 + noise(k + 50) * 30) * out(q); const s = 6 * (1 - q) * (.5 + noise(k + 9)); if (s > .6) R(b.x + Math.cos(an) * d, b.y + Math.sin(an) * d * .8 - q * 14, s, s, ['#fff1a8', '#ffcf4d', '#ff9f2e', '#ff5a2e'][k % 4]); } }
    },
    thunder(p, e) {
      const b = mid('boss');
      if (p < .25) { for (let k = 0; k < 8; k++) R(b.x - 24 + k * 6, 6 + noise(k) * 6, 7, 5, '#4a5578'); return; }
      const q = (p - .25) / .75, seed = q < .4 ? 1 : 9;
      if (q < .85) for (let s = 0; s < 2; s++) { let x = b.x + (s ? 14 : -4); const end = b.y + 12; for (let y = 8, k = 0; y < end; y += 7, k++) { const nx = b.x + (noise(seed + k + s * 20) - .5) * 26; const n = Math.max(1, Math.round(Math.abs(nx - x) / 2)); for (let j = 0; j <= 7; j++) R(x + (nx - x) * (j / 7) - 1, y + j, s ? 2 : 4, 1, s ? '#ffe98a' : '#fffbe0'); if (n) x = nx; } }
      for (let k = 0; k < 16; k++) { const d = 10 + q * 30; R(b.x + Math.cos(k * .9) * d, b.y + 10 + Math.sin(k * .9) * d * .5, 2, 2, '#ffe14d'); }
    },
    ice(p) {
      const b = mid('boss');
      for (let k = 0; k < 9; k++) {
        const x = b.x - 32 + k * 8, base = bossAt().y + (k % 2) * 3, h = (22 + noise(k + 3) * 38) * out(clamp(p * 3 - k * .1)), fade = clamp((p - .65) / .35);
        if (h < 2) continue;
        if (!fade) for (let y = 0; y < h; y++) { const w = Math.max(1, Math.round(9 * (1 - y / h))); R(x - w / 2, base - y, w, 1, '#8fe3ff'); R(x - w / 2, base - y, w / 3, 1, '#e9fbff'); }
        else for (let j = 0; j < 6; j++) R(x + (noise(k * 7 + j) - .5) * 40 * fade, base - h * noise(j + k) - 10 * fade + 30 * fade * fade, 3 * (1 - fade), 3 * (1 - fade), j % 2 ? '#e9fbff' : '#8fe3ff');
      }
    },
    smite(p) {
      const b = mid('boss'), w = 34 * hump(p, .25, .6);
      g.globalAlpha = .35; R(b.x - w / 2, 0, w, b.y + 40, '#ffe98a'); g.globalAlpha = .6; R(b.x - w / 5, 0, w / 2.5, b.y + 40, '#fffbe0'); g.globalAlpha = 1;
      if (p > .2 && p < .85) { R(b.x - 2, b.y - 22, 5, 36, '#fff'); R(b.x - 12, b.y - 12, 25, 5, '#fff'); }
      for (let k = 0; k < 14; k++) R(b.x + (noise(k) - .5) * 46, b.y + 34 - ((p + noise(k + 4)) % 1) * 80, 2, 2, '#ffcf4d');
    },
    wounds(p, e) { // dark threads pull tight round the boss, then tear
      const a = mid(e.from), b = mid('boss');
      if (p < .45) { const q = out(p / .45); for (let s = 0; s < 4; s++) for (let k = 0; k < 16; k++) { const r = q - k * .03; if (r <= 0) continue; R(a.x - 14 + (b.x - a.x + 14) * r, a.y + (b.y - a.y) * r + Math.sin(r * 8 + s * 1.6) * 12 * (1 - r * .5), 3, 3, ['#1c0b2b', '#7b1fa2', '#c2185b', '#39d98a'][s]); } }
      else { const q = (p - .45) / .55; for (let s = 0; s < 4; s++) for (let k = 0; k < 18; k++) { const r = k / 18; if (r > q * 2.4 || r < q * 2.4 - 1.2) continue; const sg = s % 2 ? 1 : -1; R(b.x + sg * (r * 46 - 23) + (s > 1 ? 8 : -4), b.y - 24 + r * 46, 4, 4, s % 2 ? '#c2185b' : '#39d98a'); } }
    },
    meteor(p) {
      const b = mid('boss');
      for (let k = 0; k < 9; k++) {
        const t0 = k * .075, q = (p - t0) / .3; if (q <= 0) continue;
        const tx = b.x + (noise(k + 5) - .5) * 64, ty = b.y + 4 + noise(k + 8) * 30, s = 7 + Math.floor(noise(k) * 6);
        if (q < 1) { const x = tx + (1 - q) * 95, y = ty - (1 - q) * 125; for (let j = 6; j > 0; j--) R(x + j * 4 - s / 2, y - j * 5 - s / 2, s - j, s - j, ['#fff1a8', '#ffcf4d', '#ff9f2e', '#ff5a2e', '#b3261e', '#6d1a2c'][j - 1]); R(x - s / 2, y - s / 2, s, s, '#4a2f3a'); R(x - s / 2, y, s * .6, s * .5, '#ff9f2e'); }
        else { const z = clamp((q - 1) / 1.1); if (z < 1) for (let j = 0; j < 14; j++) { const an = j * .449, d = 4 + out(z) * (18 + noise(j + k) * 14), sz = 5 * (1 - z); R(tx + Math.cos(an) * d, ty + Math.sin(an) * d * .7, sz, sz, ['#fff1a8', '#ffcf4d', '#ff7b2e'][j % 3]); } }
      }
    },
    pull(p) { // the wings draw the blow away from the others
      const c = mid(0);
      [1, 2].forEach(i => { if (!(view.heroes[i]?.hp > 0)) return; const a = mid(i);
        for (let k = 0; k < 12; k++) { const r = clamp(out(p) * 1.4 - k * .035); if (r <= 0 || r >= 1) continue; R(a.x + (c.x - a.x) * r + Math.sin(r * 9 + k) * 5 - 2, a.y + (c.y - a.y) * r, 5 - k * .3, 5 - k * .3, ['#ffffff', '#d9b3ff', '#a24bff', '#ffcf4d'][k % 4]); } });
      for (let k = 0; k < 18; k++) { const an = k * .349 + p * 4, d = 30 * (1 - out(p)); R(c.x + Math.cos(an) * d, c.y + Math.sin(an) * d, 2, 2, k % 2 ? '#a24bff' : '#ffcf4d'); }
    },
    shift(p, e) { const b = mid('boss'); g.globalAlpha = 1 - p * p; for (let k = 0; k < 40; k++) { const a = k * .157 + p * 3, y = (k % 4) * 9 - 14; R(b.x + Math.cos(a) * 46, b.y + y + Math.sin(a) * 12, 3, 3, k % 3 ? e.color : '#fff'); } g.globalAlpha = 1; },
    heal(p, e) { const c = mid(e.who); for (let k = 0; k < 8; k++) { const q = clamp(p * 1.5 - k * .07); if (q <= 0 || q >= 1) continue; const x = c.x + Math.cos(k * 2.4) * 13, y = c.y + 14 - q * 34; R(x - 1, y - 3, 2, 7, '#9bffd0'); R(x - 3, y - 1, 6, 2, '#9bffd0'); } },
    revive(p, e) { const c = mid(e.who), w = 26 * hump(p, .25, .7); g.globalAlpha = .45; R(c.x - w / 2, 0, w, c.y + 14, '#fff1a8'); g.globalAlpha = 1; for (let k = 0; k < 14; k++) R(c.x + (noise(k) - .5) * 26, c.y + 12 - ((p + noise(k + 3)) % 1) * 60, 2, 2, k % 2 ? '#ffcf4d' : '#fff'); },
    guard(p, e) { const c = mid(e.who), r = 15 + 4 * out(p); g.globalAlpha = 1 - p * p; for (let k = 0; k < 30; k++) { const a = 1.7 + (k / 30) * 2.9; R(c.x + Math.cos(a) * r - 1, c.y + Math.sin(a) * r, 2, 2, k % 4 ? '#8fc4ff' : '#fff'); } g.globalAlpha = 1; },
    sweep(p) { const a = bossAt(), x = a.x + 30 + (W - a.x) * out(p); for (let k = 0; k < 34; k++) { const y = floor + 6 + noise(k) * (H - floor - 8), d = noise(k + 30) * 34; g.globalAlpha = 1 - p; R(x - d, y - noise(k + 60) * 10, 5, 3, k % 3 ? '#cbbce8' : '#fff'); } g.globalAlpha = 1; },
    avalanche(p) { const c = heroAt(1); for (let k = 0; k < 46; k++) { const q = p * 1.7 - noise(k) * .75; if (q <= 0 || q >= 1) continue; const x = c.x + (noise(k + 20) - .5) * 92, land = floor + noise(k + 40) * (H - floor); note(x + (1 - q) * -30, land * q * q - 6 * (1 - q), k, now0 / 120 + k); } }
  };
  let now0 = 0;

  /* light show at the end: slow turning rays, never a strobe */
  function finale(now) {
    const t = (now - overAt) / 1000, win = view.over === 'win', cx = W / 2, cy = win ? floor * .8 : H * .5;
    const a = clamp((t - (win ? .7 : .3)) / .8);
    if (!a) return;
    if (!win) { g.fillStyle = `rgba(30,2,14,${.62 * a})`; g.fillRect(0, 0, W, H); }
    const spin = still ? .2 : t * .28, len = W + H, cols = win ? ['#ffcf4d', '#ff5a6e', '#8fe3e8', '#a78bff'] : ['#ff2e4d', '#8a1030'];
    for (let k = 0; k < 16; k++) {
      const an = spin + k * Math.PI / 8; g.globalAlpha = (win ? .24 : .16) * a * (still ? 1 : .75 + .25 * Math.sin(t * 2.4 + k));
      g.fillStyle = cols[k % cols.length]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * len, cy + Math.sin(an) * len); g.lineTo(cx + Math.cos(an + .2) * len, cy + Math.sin(an + .2) * len); g.fill();
    }
    g.globalAlpha = 1;
  }
  function confetti(now) {
    const t = still ? 2 : (now - overAt) / 1000 - .7;
    if (t < 0) return;
    for (let k = 0; k < 90; k++) {
      const fall = t * (22 + noise(k) * 26) - noise(k + 7) * H; // starts above the frame and wraps
      if (fall < 0) continue;
      const y = fall % (H + 8), x = noise(k + 13) * W + (still ? 0 : Math.sin(t * 2 + k) * 5);
      R(x, y, 1 + 2 * Math.abs(Math.cos(still ? k : t * 4 + k)), 3, ['#ffcf4d', '#ff5a6e', '#8fe3e8', '#a78bff', '#fff'][k % 5]);
    }
  }

  function draw(now) {
    if (!bg) return;
    now0 = still ? 0 : now;
    fx = fx.filter(e => now < e.t0 + e.ms);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    const quake = Math.max(running(now, 'avalanche'), running(now, 'meteor'));
    g.drawImage(bg, 0, 0);
    if (!still && quake > .35) g.translate(0, Math.round(Math.sin(quake * 60) * 2 * (1 - quake)));
    torch(Math.round(W * .5) - 32, now); torch(W > 210 ? W - 14 : Math.round(W * .5) + 26, now);
    if (view.over === 'win') finale(now);
    drawBoss(now);
    [0, 1, 2].forEach(i => drawHero(i, now));
    if (view.over === 'lose') finale(now);
    fx.forEach(e => { if (now >= e.t0 && FX[e.type]) FX[e.type]((now - e.t0) / e.ms, e); });
    fx.forEach(e => {
      if (now < e.t0 || (e.type !== 'num' && e.type !== 'word')) return;
      const p = (now - e.t0) / e.ms, c = mid(e.who), big = e.type === 'num';
      const rise = still ? 8 : p < .3 ? out(p / .3) * 12 : 12 + (p - .3) * 4;
      g.globalAlpha = p > .8 ? (1 - p) * 5 : 1;
      pixelText(g, e.text, clamp(c.x, 16, W - 18), c.y - 8 - rise - (big ? 0 : 9), e.color, big ? 2 : 1);
      g.globalAlpha = 1;
    });
    if (view.over === 'win') confetti(now);
  }

  const loop = now => {
    raf = requestAnimationFrame(loop);
    if (document.hidden || now - last < 30) return; // 30 frames a second suits pixel art
    last = now; draw(now);
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  raf = requestAnimationFrame(loop);

  return {
    setView(v) { if (v.over && !view.over) overAt = performance.now(); view = v; if (!v.over) overAt = 0; },
    /* play an effect after `delay` ms; returns when it ends, counted from now.
       With reduced motion the travelling effects are skipped, the numbers stay. */
    play(type, opts = {}, delay = 0) {
      const ms = FX_MS[type], quiet = still && !['num', 'word', 'guard'].includes(type);
      if (!quiet) fx.push({ type, ms, ...opts, t0: performance.now() + delay });
      return quiet ? 0 : delay + ms;
    },
    clear() { fx = []; },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); }
  };
}
