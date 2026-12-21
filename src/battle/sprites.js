/* Original pixel art for the boss battle, painted with code. Each sprite is
   drawn once on a tiny canvas, its soft edges are snapped to whole pixels and
   it gets a dark outline, so it reads as pixel art at any size. */

const OUTLINE = [22, 14, 44];

function pixelSprite(w, h, paint, outline = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  paint(g);
  const im = g.getImageData(0, 0, w, h), d = im.data, solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { solid[i] = d[i * 4 + 3] > 127 ? 1 : 0; d[i * 4 + 3] = solid[i] ? 255 : 0; }
  if (outline) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (solid[i]) continue;
    if ((x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y && solid[i - w]) || (y < h - 1 && solid[i + w])) {
      d.set(OUTLINE, i * 4); d[i * 4 + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return c;
}
/* the same silhouette in one flat colour, for hit flashes */
function tinted(src, color) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const flash = (key, src, color) => once(`${key}|${color}`, () => tinted(src, color));

/* ---------- the party (facing left) ---------- */
export const HERO_W = 40, HERO_H = 38, HERO_FOOT = 35;
const SKIN = '#f2c8a0', SKIN2 = '#dba277';

const OUTFIT = {
  simon(R, pose) { // paladin: plate armour, blue cape, sword and shield
    R(16, 13, 4, 11, '#2f57b0'); R(18, 15, 2, 10, '#234284');
    R(9, 13, 8, 8, '#d5dcec'); R(14, 13, 3, 8, '#9aa6c0'); R(11, 14, 3, 8, '#3d6fd1'); R(12, 15, 1, 3, '#ffcf4d'); R(9, 18, 8, 1, '#e9c46a');
    R(8, 12, 3, 3, '#eef2fb'); R(15, 12, 3, 3, '#b9c3d8');
    R(9, 21, 3, 4, '#9aa6c0'); R(14, 21, 3, 4, '#7d88a3'); R(8, 23, 4, 2, '#5d6780'); R(13, 23, 4, 2, '#5d6780');
    R(8, 4, 9, 8, SKIN); R(14, 7, 3, 5, SKIN2);
    R(8, 1, 10, 4, '#6b3a1f'); R(14, 3, 4, 6, '#6b3a1f'); R(7, 3, 3, 2, '#6b3a1f'); R(8, 5, 9, 1, '#ffcf4d');
    if (pose === 'raise') { R(-3, 13, 10, 2, '#ffffff'); R(-3, 14, 10, 1, '#b9c9e8'); R(6, 11, 1, 6, '#e9c46a'); R(7, 13, 3, 2, SKIN); }
    else if (pose !== 'guard') { R(5, 4, 2, 12, '#ffffff'); R(6, 4, 1, 12, '#b9c9e8'); R(3, 16, 6, 1, '#e9c46a'); R(5, 17, 2, 2, SKIN); }
    if (pose === 'guard') { R(2, 9, 8, 11, '#ffcf4d'); R(3, 10, 6, 9, '#3d6fd1'); R(3, 20, 6, 1, '#ffcf4d'); R(5, 11, 2, 7, '#fff'); R(3, 13, 6, 2, '#fff'); }
    else R(17, 14, 3, 6, '#3d6fd1');
  },
  gaby(R, pose) { // cleric: white and coral robes, a ringed staff
    R(15, 3, 4, 14, '#2c1a24');
    R(9, 13, 8, 5, '#fbf6ea'); R(8, 17, 10, 8, '#fbf6ea'); R(15, 14, 3, 11, '#d9cfc0');
    R(11, 13, 3, 12, '#ff5a6e'); R(12, 15, 1, 5, '#ffe3a1'); R(11, 16, 3, 1, '#ffe3a1'); R(8, 24, 10, 1, '#e9c46a');
    R(8, 4, 9, 8, SKIN); R(14, 7, 2, 5, SKIN2);
    R(8, 1, 10, 4, '#3d2532'); R(14, 3, 4, 8, '#3d2532'); R(8, 4, 2, 2, '#3d2532'); R(9, 5, 7, 1, '#ffcf4d'); R(11, 4, 2, 2, '#ff5a6e');
    const y = pose === 'raise' ? -5 : 0, x = pose === 'guard' ? 1 : 0;
    R(5 + x, 6 + y, 1, 19, '#8d6b46'); R(3 + x, 0 + y, 5, 1, '#ffcf4d'); R(3 + x, 5 + y, 5, 1, '#ffcf4d'); R(2 + x, 1 + y, 1, 4, '#ffcf4d'); R(8 + x, 1 + y, 1, 4, '#ffcf4d'); R(5 + x, 2 + y, 1, 2, '#9bffd0');
    R(5 + x, 15 + y, 4, 3, '#fbf6ea'); R(5 + x, 15 + y, 2, 2, SKIN);
  },
  maya(R, pose) { // wizard: a very big hat, violet robes and an orb
    R(14, 6, 5, 9, '#b5562b');
    R(9, 13, 8, 5, '#5b43d6'); R(8, 17, 10, 8, '#5b43d6'); R(15, 14, 3, 11, '#4130a0'); R(9, 17, 8, 1, '#ffcf4d'); R(8, 24, 10, 1, '#ffcf4d'); R(11, 20, 1, 1, '#ffe9a8'); R(13, 22, 1, 1, '#ffe9a8');
    R(8, 5, 9, 7, SKIN); R(14, 7, 2, 5, SKIN2); R(8, 5, 2, 3, '#d06a35'); R(14, 5, 3, 7, '#d06a35');
    R(4, 4, 17, 2, '#6d54ea'); R(4, 5, 17, 1, '#4130a0'); R(8, 1, 10, 3, '#5b43d6'); R(8, 3, 10, 1, '#ffcf4d'); R(10, -2, 7, 3, '#5b43d6'); R(13, -5, 5, 3, '#5b43d6'); R(17, -5, 3, 2, '#4130a0'); R(11, 0, 2, 2, '#ffe9a8');
    const y = pose === 'raise' ? -5 : 0, x = pose === 'guard' ? 1 : 0;
    R(4 + x, 8 + y, 1, 17, '#8d6b46'); R(2 + x, 3 + y, 5, 5, '#4fc1c6'); R(3 + x, 4 + y, 2, 2, '#e5ffff');
    R(5 + x, 15 + y, 4, 3, '#5b43d6'); R(4 + x, 15 + y, 2, 2, SKIN);
  }
};
export function heroSprite(id, pose = 'idle') {
  return once(`${id}-${pose}`, () => pixelSprite(HERO_W, HERO_H, g => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + 9, y + 10, w, h); };
    OUTFIT[id](R, pose);
    if (pose === 'ko' || pose === 'hurt') { R(9, 9, 2, 1, '#3a2230'); R(12, 9, 2, 1, '#3a2230'); }
    else { R(9, 8, 1, 2, '#241733'); R(12, 8, 1, 2, '#241733'); }
  }));
}

/* Wings of Chaos, opened behind Simon */
export const WINGS_W = 60, WINGS_H = 40;
export function wingsSprite() {
  return once('wings', () => pixelSprite(WINGS_W, WINGS_H, g => {
    [-1, 1].forEach(sd => [['#5a1f8a', 0], ['#a24bff', 5], ['#ffcf4d', 11]].forEach(([c, cut]) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(30, 30);
      [[8, 12], [18, 2], [28 - cut, 3], [25 - cut, 13], [27 - cut, 19], [20 - cut * .6, 23], [19 - cut * .6, 31], [11, 28 - cut * .2], [6, 35 - cut * .4]].forEach(([x, y]) => g.lineTo(30 + sd * x, y + cut * .35));
      g.closePath(); g.fill();
    }));
  }));
}

/* ---------- the boss: Scope Creep ----------
   A lump of extra work, covered in sticky notes. It grows another eye every
   time it loses a quarter of its health. */
export const BOSS_W = 104, BOSS_H = 92, BOSS_FOOT = 88;
export const NOTE_COLORS = ['#ffe066', '#ff9fb0', '#8fe3e8', '#b8f2a0'];
export function bossSprite(stage = 0, pose = 'idle') {
  return once(`boss-${stage}-${pose}`, () => pixelSprite(BOSS_W, BOSS_H, g => {
    const open = pose === 'attack';
    const el = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
    const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
    const A = '#3f2f5e', B = '#594282', C = '#7a5cab', D = '#2a1f42';
    // ragged wings behind
    poly([[34, 50], [4, 8], [16, 18], [20, 4], [30, 20], [38, 8], [44, 34]], '#5a2f57');
    poly([[34, 50], [8, 14], [22, 34], [20, 8], [32, 34], [38, 12], [42, 36]], '#7c4372');
    // tail
    poly([[20, 72], [2, 66], [0, 54], [5, 50], [7, 60], [24, 62]], A); poly([[0, 54], [2, 44], [9, 52]], C);
    // body, in three bands of light
    el(44, 62, 31, 26, D); el(45, 60, 30, 25, A); el(46, 55, 26, 20, B); el(42, 48, 16, 10, C);
    // legs
    el(28, 82, 11, 7, A); el(58, 83, 12, 7, A); el(29, 80, 8, 4, B); el(59, 81, 8, 4, B);
    [[20, 86], [26, 87], [32, 87], [51, 87], [57, 88], [63, 87]].forEach(([x, y]) => poly([[x - 2, y - 3], [x + 2, y - 3], [x, y + 1]], '#f4ecd8'));
    // head
    el(68, 38, 23, 19, A); el(69, 35, 20, 15, B); el(65, 29, 12, 7, C);
    poly([[54, 25], [44, 10], [46, 2], [52, 12], [62, 20]], '#e8d9b0'); poly([[72, 20], [76, 6], [84, 0], [82, 12], [82, 24]], '#e8d9b0');
    poly([[46, 2], [52, 12], [50, 13]], '#fffbe8'); poly([[84, 0], [82, 12], [80, 11]], '#fffbe8');
    // mouth
    const jaw = open ? 58 : 50;
    poly([[56, 43], [92, 40], [90, jaw - 3], [78, jaw + 2], [62, jaw]], '#4a0f24');
    if (open) el(77, 55, 8, 3, '#ff5a6e');
    for (let i = 0; i < 6; i++) poly([[58 + i * 6, 43 - i * .5], [63 + i * 6, 42 - i * .5], [60.5 + i * 6, 48 - i * .4]], '#fffbe8');
    for (let i = 0; i < 4; i++) poly([[64 + i * 6, jaw], [69 + i * 6, jaw], [66.5 + i * 6, jaw - 5]], '#fffbe8');
    // eyes
    const eye = (x, y, r) => { el(x, y, r + 1, r + 1, D); el(x, y, r, r, '#ffd23f'); el(x + r * .2, y - r * .2, r * .6, r * .6, '#fff1a8'); g.fillStyle = '#2a0f1f'; g.fillRect(Math.round(x + r * .2), Math.round(y - r + 1), Math.max(1, Math.round(r * .4)), Math.round(r * 2 - 2)); };
    eye(76, 31, 6); eye(61, 33, 4);
    [[46, 46, 4], [26, 56, 4], [50, 72, 3.5]].slice(0, stage).forEach(e => eye(...e));
    // the arm in front
    const ay = open ? 50 : 62;
    poly([[56, 56], [74, ay - 6], [86, ay], [84, ay + 9], [70, ay + 8], [54, 70]], A);
    poly([[58, 57], [74, ay - 4], [83, ay], [72, ay + 2], [58, 63]], B);
    [[84, ay - 1], [85, ay + 4], [82, ay + 8]].forEach(([x, y]) => poly([[x - 1, y - 2], [x + 9, y + 1], [x - 1, y + 3]], '#f4ecd8'));
    // sticky notes
    [[33, 44, -.2, 0], [22, 66, .15, 1], [40, 60, .1, 2], [52, 50, -.12, 3], [36, 74, -.1, 0], [79, 20, .2, 1]].forEach(([x, y, r, c]) => {
      g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = NOTE_COLORS[c]; g.fillRect(-5, -4, 9, 9);
      g.fillStyle = 'rgba(40,20,60,.55)'; g.fillRect(-3, -2, 5, 1); g.fillRect(-3, 0, 4, 1); g.fillRect(-3, 2, 5, 1); g.restore();
    });
  }));
}

/* ---------- the dungeon ---------- */
export function backdrop(W, H, floor) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  R(0, 0, W, floor, '#1d2f3d');
  const tone = ['#2f4a58', '#2b4452', '#345260', '#2d4755'];
  for (let r = 0, y = 0; y < floor; r++, y += 9) for (let x = -(r % 2) * 9, k = r * 3; x < W; x += 18, k += 5) {
    R(x, y, 17, 8, tone[(k * 7 + r) % 4]); R(x, y, 17, 1, 'rgba(255,255,255,.06)');
  }
  // arched window with moonlight
  const wx = Math.round(W * .5) - 13, wy = Math.round(floor * .3), wh = Math.round(floor * .52);
  g.fillStyle = '#152631'; g.beginPath(); g.arc(wx + 13, wy + 13, 15, Math.PI, 0); g.fill(); R(wx - 2, wy + 13, 30, wh - 11, '#152631');
  g.fillStyle = '#9fd3e0'; g.beginPath(); g.arc(wx + 13, wy + 13, 12, Math.PI, 0); g.fill(); R(wx + 1, wy + 13, 24, wh - 14, '#9fd3e0');
  R(wx + 5, wy + 6, 5, wh - 10, '#c8eef6'); R(wx + 12, wy, 2, wh, '#152631'); R(wx + 1, wy + Math.round(wh * .5), 24, 2, '#152631');
  // the board on the wall: to do, doing, done
  const bx = Math.round(W * .5 + 24), by = wy + 3;
  if (bx + 48 < W - 6) {
    R(bx - 2, by - 2, 50, 33, '#5a3b25'); R(bx, by, 46, 29, '#e7dcc4');
    [0, 1, 2].forEach(k => { R(bx + 2 + k * 15, by + 2, 12, 2, ['#ff5a6e', '#ffcf4d', '#2a9d8f'][k]); if (k) R(bx + k * 15, by + 2, 1, 25, '#c6b795'); });
    [[0, 0], [0, 1], [0, 2], [1, 0], [0, 3], [2, 0]].forEach(([k, r]) => R(bx + 3 + k * 15 + (r % 2), by + 6 + r * 6, 9, 4, NOTE_COLORS[(k + r) % 4]));
  }
  // floor
  R(0, floor, W, H - floor, '#53707b'); R(0, floor, W, 2, '#1b2c37');
  for (let y = floor + 3, s = 4, r = 0; y < H; y += s, s += 2, r++) {
    R(0, y, W, 1, '#45606b');
    const step = 20 + r * 5;
    for (let x = (r % 2) * step / 2; x < W; x += step) R(x, y, 1, s, '#48636e');
  }
  g.fillStyle = 'rgba(200,240,255,.13)'; g.beginPath(); g.moveTo(wx, floor); g.lineTo(wx + 26, floor); g.lineTo(wx + 52, H); g.lineTo(wx - 14, H); g.fill();
  // darkness round the edges
  const v = g.createRadialGradient(W / 2, H * .6, H * .4, W / 2, H * .6, Math.max(W, H) * .75);
  v.addColorStop(0, 'rgba(14,9,38,0)'); v.addColorStop(1, 'rgba(14,9,38,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}

/* ---------- a tiny font for the numbers ---------- */
const GLYPH = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', I: '111010010010111', K: '101101110101101', L: '100100100100111', R: '110101110101101', T: '111010010010010',
  W: '1000110001101011010101010', N: '10011101101110011001', O: '111101101101111', U: '101101101101111', V: '101101101101010', '!': '11101', '+': '000010111010000', ' ': '000000000000000'
};
export function pixelText(g, text, cx, y, color, scale = 1) {
  const cols = ch => (GLYPH[ch] || GLYPH[' ']).length / 5;
  const width = [...text].reduce((n, ch) => n + cols(ch) + 1, -1) * scale;
  const paint = (ox, oy, c) => {
    let x = Math.round(cx - width / 2) + ox;
    g.fillStyle = c;
    for (const ch of text) {
      const bits = GLYPH[ch] || GLYPH[' '], w = cols(ch);
      for (let i = 0; i < bits.length; i++) if (bits[i] === '1') g.fillRect(x + (i % w) * scale, Math.round(y) + oy + Math.floor(i / w) * scale, scale, scale);
      x += (w + 1) * scale;
    }
  };
  [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]].forEach(([a, b]) => paint(a, b, '#160e2c'));
  paint(0, 0, color);
}
