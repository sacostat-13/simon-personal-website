import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PAGES, STUDY, UI } from '../content.js';
import Battle from '../battle/Battle.jsx';
import { BOSS_H, BOSS_W, HERO_FOOT, HERO_H, HERO_W, bossSprite, flash, heroSprite } from '../battle/sprites.js';

/* The secret study, as a small 3D room drawn with Three.js.
   Everything in STUDY is an object you can hover and click; the camera glides
   over to it and a card tells its story. The lamp really switches the light. */

const byId = id => STUDY.find(o => o.id === id);
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- textures drawn on canvases ---------- */
function canvasTex(w, h, draw, renderer) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
/* Pictures Simon provided (game covers, Magic cards, the poster) live in
   public/study. They are painted onto canvas textures once they load, so the
   room never waits on them. */
const ASSET = f => `${import.meta.env.BASE_URL}study/${f}`;
const GAME_IMG = { ct: 'ct.jpg', xg: 'xg.jpg', ff9: 'ff9.jpg' };
const imgCache = {};
function loadImg(f) {
  if (!imgCache[f]) { const im = new Image(); im.decoding = 'async'; im.src = ASSET(f); imgCache[f] = im; }
  return imgCache[f];
}
const imgReady = im => im.complete && im.naturalWidth > 0;
function drawCover(g, im, x, y, w, h, ax = .5, ay = .5) {
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
  g.drawImage(im, (im.naturalWidth - sw) * ax, (im.naturalHeight - sh) * ay, sw, sh, x, y, w, h);
}
function imgTex(renderer, w, h, file, draw) {
  const t = canvasTex(w, h, g => draw(g, w, h, null), renderer);
  const im = loadImg(file);
  const paint = () => { draw(t.image.getContext('2d'), w, h, im); t.needsUpdate = true; };
  if (imgReady(im)) paint(); else im.addEventListener('load', paint, { once: true });
  return t;
}
function woodTex(renderer, base = '#6b4a2f', planks = 8) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < planks; i++) {
      const y = (i * h) / planks;
      g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,220,180'},${rand(.03, .1)})`;
      g.fillRect(0, y, w, h / planks);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 2);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(0,0,0,${rand(.04, .1)})`; g.lineWidth = rand(.5, 2);
        g.beginPath(); const yy = y + rand(4, h / planks - 4);
        g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + rand(-6, 6), w * .6, yy + rand(-6, 6), w, yy + rand(-4, 4)); g.stroke();
      }
    }
  }, renderer);
}
function spineTex(renderer, color, title) {
  return canvasTex(128, 640, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, 'rgba(0,0,0,.35)'); grd.addColorStop(.25, 'rgba(255,255,255,.08)'); grd.addColorStop(1, 'rgba(0,0,0,.3)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9c46a';
    [40, 52, h - 56, h - 44].forEach(y => g.fillRect(10, y, w - 20, 4));
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
    g.fillStyle = '#fbf3e0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 46; g.font = `600 ${size}px Literata, Georgia, serif`;
    while (g.measureText(title).width > h - 150 && size > 20) { size -= 2; g.font = `600 ${size}px Literata, Georgia, serif`; }
    g.fillText(title, 0, 2); g.restore();
  }, renderer);
}
/* Pixel-art stand-ins, shown until the real cover art has loaded. */
export function drawGameArt(g, id, x, y, w, h, frame = 0) {
  const px = (cx, cy, c, sw = 1, sh = 1) => { g.fillStyle = c; g.fillRect(x + cx * w / 32, y + cy * h / 32, (w / 32) * sw + .5, (h / 32) * sh + .5); };
  if (id === 'ct') { // a time gate opening under a clock
    g.fillStyle = '#10163d'; g.fillRect(x, y, w, h);
    for (let i = 0; i < 18; i++) px((i * 7 + frame) % 32, (i * 11) % 14, '#8fb0ff');
    for (let r = 9; r > 0; r -= 2) { g.strokeStyle = ['#4fc1c6', '#5b43d6', '#9be7ff', '#ffffff', '#4fc1c6'][r % 5]; g.lineWidth = w / 40; g.beginPath(); g.ellipse(x + w / 2, y + h * .62, (w / 32) * r * 1.2, (h / 32) * r * .55, (frame / 6) % 6.28, 0, 6.28); g.stroke(); }
    g.fillStyle = '#ffcf4d'; g.beginPath(); g.arc(x + w / 2, y + h * .22, w * .16, 0, 6.28); g.fill();
    g.strokeStyle = '#1d1838'; g.lineWidth = w / 50; g.beginPath(); g.moveTo(x + w / 2, y + h * .22); g.lineTo(x + w / 2, y + h * .13); g.moveTo(x + w / 2, y + h * .22); g.lineTo(x + w * .58, y + h * .25); g.stroke();
    px(15, 22, '#ff5a6e', 2, 4); px(15, 20, '#ffcf4d', 2, 2);
  } else if (id === 'xg') { // a giant mech against a red sky
    const grd = g.createLinearGradient(0, y, 0, y + h); grd.addColorStop(0, '#2b0f2e'); grd.addColorStop(1, '#e8452c'); g.fillStyle = grd; g.fillRect(x, y, w, h);
    g.fillStyle = '#fbe3a0'; g.beginPath(); g.arc(x + w * .72, y + h * .3, w * .14, 0, 6.28); g.fill();
    const m = '#151022';
    px(13, 6, m, 6, 5); px(12, 11, m, 8, 9); px(9, 11, m, 3, 8); px(20, 11, m, 3, 8); px(13, 20, m, 3, 9); px(17, 20, m, 3, 9); px(15, 8, '#4fc1c6', 2, 1);
    px(0, 29, '#1a0f1f', 32, 3);
  } else { // a castle under a big moon, an airship passing
    g.fillStyle = '#1b2a5c'; g.fillRect(x, y, w, h);
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(x + w * .5, y + h * .38, w * .26, 0, 6.28); g.fill();
    const c = '#0e1430';
    px(6, 18, c, 20, 14); px(8, 12, c, 3, 6); px(21, 12, c, 3, 6); px(14, 9, c, 4, 9); px(15, 6, c, 2, 3);
    px(9, 22, '#ffcf4d'); px(22, 22, '#ffcf4d'); px(16, 14, '#ffcf4d');
    const ax = ((frame * .6) % 40) - 6; px(ax, 4, '#ff5a6e', 5, 2); px(ax + 1, 3, '#e9c46a', 3, 1);
  }
}
function labelTex(renderer, o) {
  return imgTex(renderer, 256, 320, GAME_IMG[o.id], (g, w, h, im) => {
    g.fillStyle = '#2a2a33'; g.fillRect(0, 0, w, h);
    g.fillStyle = o.c; g.fillRect(14, 14, w - 28, h - 28);
    if (im) drawCover(g, im, 22, 22, w - 44, h - 92, o.id === 'ct' ? .3 : .5, .5);
    else drawGameArt(g, o.id, 22, 22, w - 44, h - 92);
    g.fillStyle = '#fff'; g.font = '800 44px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(o.tag, w / 2, h - 42);
  });
}

/* A little turn-based battle for the CRT: the monster waits on the left, the
   party stands on the right, and they take turns while the ATB bars fill. */
function drawBattle(g, w, h, f) {
  const u = w / 128;
  const R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x * u), Math.round(y * u), Math.ceil(ww * u), Math.ceil(hh * u)); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * u, y * u)); g.closePath(); g.fill(); };
  const txt = (s, x, y, c = '#fff', size = 6) => { g.font = `bold ${size * u}px monospace`; g.fillStyle = '#000'; g.fillText(s, x * u + u * .6, y * u + u * .6); g.fillStyle = c; g.fillText(s, x * u, y * u); };
  const cyc = f % 60;
  // dungeon wall, arched window, stone floor
  R(0, 0, 128, 60, '#2e4a52');
  for (let r = 0; r < 6; r++) for (let c = -1; c < 11; c++) R(c * 13 + (r % 2) * 6, r * 10, 12, 9, (r + c) % 3 ? '#3a5b64' : '#35535b');
  R(56, 4, 18, 28, '#162a30'); R(58, 6, 14, 24, '#9fd3e0'); R(64, 6, 2, 24, '#162a30'); R(58, 16, 14, 2, '#162a30');
  R(0, 58, 128, 38, '#5b7680');
  for (let i = 0; i < 6; i++) R(0, 60 + i * 4, 128, 1, '#4d6770');
  g.fillStyle = 'rgba(200,240,255,.10)'; g.beginPath(); g.moveTo(58 * u, 30 * u); g.lineTo(72 * u, 30 * u); g.lineTo(96 * u, 78 * u); g.lineTo(62 * u, 78 * u); g.fill();
  // the monster
  const hit = (cyc >= 12 && cyc < 14) || (cyc >= 32 && cyc < 34);
  const lunge = cyc >= 44 && cyc < 48 ? 6 : 0, bob = Math.round(Math.sin(f / 2));
  const boss = bossSprite(0, lunge ? 'attack' : 'idle');
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse((30 + lunge) * u, 68 * u, 22 * u, 3 * u, 0, 0, 7); g.fill();
  g.drawImage(hit ? flash(`tv-${lunge}`, boss, '#ffffff') : boss, (6 + lunge) * u, (24 + bob / 2) * u, BOSS_W / 2 * u, BOSS_H / 2 * u);
  // the party, standing on a diagonal like in the classics
  const heroes = [
    { id: 'simon', x: 92, y: 44, name: 'SIMON', hp: 420 },
    { id: 'maya', x: 108, y: 52, name: 'MAYA', hp: 260 },
    { id: 'gaby', x: 96, y: 60, name: 'GABY', hp: 310 }
  ];
  heroes.forEach((p, i) => {
    let x = p.x;
    if (i === 0 && cyc >= 8 && cyc < 18) x -= cyc < 12 ? (cyc - 8) * 11 : cyc < 14 ? 44 : (18 - cyc) * 11;
    const struck = cyc >= 46 && cyc < 48 && i === 2;
    const raise = (i === 1 && cyc >= 26 && cyc < 30) || (i === 0 && cyc >= 12 && cyc < 14);
    const im = heroSprite(p.id, raise ? 'raise' : 'idle');
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse((x + 6) * u, (p.y + 15) * u, 6 * u, 1.6 * u, 0, 0, 7); g.fill();
    g.drawImage(struck ? flash(`tv-${p.id}`, im, '#ffffff') : im, (x - 5) * u, (p.y + 15 - HERO_FOOT / 2) * u, HERO_W / 2 * u, HERO_H / 2 * u);
  });
  // effects: slash, spell, numbers
  if (cyc >= 12 && cyc < 14) { g.strokeStyle = '#fff'; g.lineWidth = u * 1.5; g.beginPath(); g.arc(44 * u, 44 * u, 12 * u, -1.2, .9); g.stroke(); }
  if (cyc >= 26 && cyc < 30) for (let k = 0; k < 4; k++) R(108 + Math.cos(f + k * 1.6) * 6, 50 + Math.sin(f + k * 1.6) * 5, 1, 1, '#ffcf4d');
  if (cyc >= 29 && cyc < 32) { const t = (cyc - 29) / 3, fx = 106 - t * 70, fy = 54 - t * 8; R(fx, fy, 4, 4, '#ff7b2e'); R(fx + 1, fy + 1, 2, 2, '#ffe08a'); }
  if (cyc >= 32 && cyc < 35) { g.fillStyle = `rgba(255,140,40,${.8 - (cyc - 32) * .25})`; g.beginPath(); g.arc(30 * u, 42 * u, (8 + (cyc - 32) * 5) * u, 0, 7); g.fill(); }
  if (cyc >= 12 && cyc < 20) txt('128', 22, 30 - (cyc - 12));
  if (cyc >= 32 && cyc < 40) txt('512', 22, 30 - (cyc - 32), '#ffe08a');
  if (cyc >= 46 && cyc < 53) txt('MISS', 94, 54 - (cyc - 46) * .6, '#9fd3e0');
  // the cursor over whoever acts next
  const cur = cyc >= 3 && cyc < 8 ? heroes[0] : cyc >= 21 && cyc < 26 ? heroes[1] : null;
  if (cur) { const b = cyc % 2; poly([[cur.x + 1, cur.y - 8 + b], [cur.x + 7, cur.y - 8 + b], [cur.x + 4, cur.y - 4 + b]], '#ffe14d'); }
  // menu with names, HP and ATB gauges
  R(0, 76, 128, 20, '#e8ecff'); R(1, 77, 126, 18, '#1c2b8a');
  g.textBaseline = 'alphabetic';
  const fill = [Math.min(1, cyc / 8), cyc < 26 ? Math.min(1, cyc / 26) : 0, (cyc % 30) / 30];
  heroes.forEach((p, i) => {
    const y = 82 + i * 5;
    txt(p.name, 4, y + 1, '#fff', 5); txt(`${p.hp}`, 44, y + 1, '#fff', 5);
    R(70, y - 3, 30, 2, '#0b0f3a'); R(70, y - 3, 30 * fill[i], 2, fill[i] >= 1 ? '#ffe14d' : '#4fc1c6');
  });
  txt(cyc >= 44 && cyc < 50 ? 'Claw!' : 'Attack', 106, 85, '#fff', 5);
  if (f % 10 < 6) { R(38, 2, 52, 9, 'rgba(11,15,58,.85)'); txt('PRESS START', 42, 9, '#ffe14d', 6); } // it is playable: see battle/
}
function gamebookTex(renderer) {
  return canvasTex(400, 540, (g, w, h) => {
    g.fillStyle = '#ff5a6e'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 0, 26, h);
    g.fillStyle = '#fff'; g.fillRect(60, 60, w - 110, 250);
    g.strokeStyle = '#1d1838'; g.lineWidth = 8; g.lineCap = 'round';
    const cx = 60 + (w - 110) / 2;
    g.beginPath(); g.moveTo(cx, 280); g.lineTo(cx, 190); g.lineTo(cx - 70, 110); g.moveTo(cx, 190); g.lineTo(cx + 70, 110); g.moveTo(cx, 220); g.lineTo(cx - 90, 180); g.moveTo(cx, 220); g.lineTo(cx + 90, 180); g.stroke();
    g.fillStyle = '#ffcf4d'; [[cx - 70, 110], [cx + 90, 180]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; g.font = '800 46px Fraunces, Georgia, serif'; g.fillText('Choose', 60, 380); g.fillText('your path', 60, 432);
  }, renderer);
}
function drawCow(g, x, y, s = 1, tilt = 0) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  g.fillStyle = '#f4f1ea'; g.fillRect(-11, -8, 22, 10); g.fillRect(9, -11, 7, 7);
  g.fillStyle = '#1d1838'; g.fillRect(-7, -8, 6, 5); g.fillRect(2, -5, 5, 4); g.fillRect(12, -12, 3, 2);
  g.fillStyle = '#f2a7b5'; g.fillRect(13, -6, 4, 3);
  g.fillStyle = '#f4f1ea'; [-10, -5, 4, 8].forEach(lx => g.fillRect(lx, 2, 2, 5));
  g.restore();
}
function windowBase(renderer) {
  return canvasTex(256, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#0b0f2e'); grd.addColorStop(1, '#2b3a78');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${rand(.3, .9)})`; g.fillRect(rand(0, w), rand(0, h * .75), 1.5, 1.5); }
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * .7, h * .25, 26, 0, 7); g.fill();
    g.fillStyle = '#0b0f2e'; g.beginPath(); g.arc(w * .7 + 12, h * .25 - 6, 24, 0, 7); g.fill();
    g.fillStyle = '#141a3d'; g.beginPath(); g.moveTo(0, h); [[0, h * .8], [40, h * .78], [60, h * .7], [90, h * .74], [130, h * .66], [170, h * .72], [210, h * .68], [256, h * .76], [256, h]].forEach(([x, y]) => g.lineTo(x, y)); g.fill();
    g.fillStyle = '#1c2450'; g.fillRect(0, h * .9, w, h * .1);
    g.fillStyle = '#3a2a1e'; for (let x = 6; x < w; x += 22) g.fillRect(x, h * .86, 4, h * .1); g.fillRect(0, h * .89, w, 3);
  }, renderer);
}
function rugTex(renderer) {
  return canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = '#5b43d6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffcf4d'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48);
    g.strokeStyle = '#ff5a6e'; g.lineWidth = 10; g.strokeRect(46, 46, w - 92, h - 92);
    for (let x = 90; x < w - 80; x += 56) { g.fillStyle = '#ffcf4d'; g.save(); g.translate(x, h / 2); g.rotate(Math.PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); }
    const n = g.getImageData(0, 0, w, h);
    for (let i = 0; i < n.data.length; i += 4) { const v = rand(-14, 14); n.data[i] += v; n.data[i + 1] += v; n.data[i + 2] += v; }
    g.putImageData(n, 0, 0);
  }, renderer);
}

/* ---------- the room ---------- */
function buildRoom(scene, renderer) {
  const objects = {}; // id -> group
  const disposables = [];
  const std = (o) => { const m = new THREE.MeshStandardMaterial(o); disposables.push(m); return m; };
  const mesh = (geo, mat, { cast = true, receive = true } = {}) => {
    disposables.push(geo);
    const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; return m;
  };
  const box = (w, h, d, mat, o) => mesh(new THREE.BoxGeometry(w, h, d), mat, o);
  const tag = (g, id) => { g.userData.id = id; objects[id] = g; g.userData.home = g.position.clone(); g.userData.homeRot = g.rotation.clone(); return g; };

  // floor, walls, window, rug
  const floorTex = woodTex(renderer, '#5a3b25', 10); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2);
  const floor = mesh(new THREE.PlaneGeometry(14, 9), std({ map: floorTex, roughness: .72 }), { cast: false });
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const wallMat = std({ color: '#3a2c74', roughness: .95 });
  const back = mesh(new THREE.PlaneGeometry(14, 5), wallMat, { cast: false }); back.position.set(0, 2.5, -2.3); scene.add(back);
  const left = mesh(new THREE.PlaneGeometry(9, 5), wallMat, { cast: false }); left.rotation.y = Math.PI / 2; left.position.set(-3.5, 2.5, 2); scene.add(left);
  const wainMat = std({ color: '#241a55', roughness: .8 });
  const wain = box(14, .9, .04, wainMat, { cast: false }); wain.position.set(0, .45, -2.28); scene.add(wain);
  const rail = box(14, .05, .07, std({ color: '#6b4a2f', roughness: .6 })); rail.position.set(0, .92, -2.26); scene.add(rail);

  const win = new THREE.Group(); win.position.set(-.35, 1.95, -2.27); scene.add(win);
  // the window is a live canvas: a field, a cow, and (later) visitors
  const winBase = windowBase(renderer); disposables.push(winBase);
  const windowCanvas = document.createElement('canvas'); windowCanvas.width = 256; windowCanvas.height = 320;
  const winTex = new THREE.CanvasTexture(windowCanvas); winTex.colorSpace = THREE.SRGBColorSpace; disposables.push(winTex);
  windowCanvas.base = winBase.image;
  const pane = mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ map: winTex }), { cast: false, receive: false });
  disposables.push(pane.material); pane.position.z = .005; win.add(pane);
  const frameMat = std({ color: '#efe6d6', roughness: .6 });
  [[0, .58, 1.02, .07], [0, -.58, 1.02, .07], [-.48, 0, .07, 1.2], [.48, 0, .07, 1.2], [0, 0, .04, 1.1], [0, 0, .9, .04]].forEach(([x, y, w, h]) => { const b = box(w, h, .06, frameMat); b.position.set(x, y, .03); win.add(b); });
  const sill = box(1.1, .05, .18, frameMat); sill.position.set(0, -.62, .09); win.add(sill);

  const rug = mesh(new THREE.PlaneGeometry(3.2, 2), std({ map: rugTex(renderer), roughness: 1 }), { cast: false });
  rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .004, -.4); scene.add(rug);

  // bookshelf
  const shelfWood = woodTex(renderer, '#6b4a2f', 4);
  const shelfMat = std({ map: shelfWood, roughness: .65 });
  const shelf = new THREE.Group(); shelf.position.set(-2.25, 0, -2.02); scene.add(shelf);
  const SW = 1.6, SH = 2.3, SD = .38;
  [-SW / 2, SW / 2].forEach(x => { const s = box(.05, SH, SD, shelfMat); s.position.set(x, SH / 2, 0); shelf.add(s); });
  const backPanel = box(SW, SH, .02, std({ color: '#3d2a1b', roughness: .9 })); backPanel.position.set(0, SH / 2, -SD / 2); shelf.add(backPanel);
  const levels = [.06, .62, 1.18, 1.74, 2.28];
  levels.forEach(y => { const b = box(SW, .04, SD, shelfMat); b.position.set(0, y, 0); shelf.add(b); });

  const filler = ['#7a2e3a', '#2f4858', '#c9a227', '#3d5a80', '#8d5a97', '#5c4033', '#2a9d8f', '#b5654a', '#1d3557', '#9c6644', '#6d597a', '#355070'];
  const pageMat = std({ color: '#efe6cf', roughness: .9 });
  const fillShelf = (y, from, to, lean = true) => {
    let x = from;
    while (x < to) {
      const t = rand(.03, .065), h = rand(.24, .34), d = rand(.2, .26);
      if (x + t > to) break;
      const col = filler[Math.floor(Math.random() * filler.length)];
      const cover = std({ color: col, roughness: .75 });
      const b = box(t, h, d, [cover, cover, pageMat, pageMat, cover, cover]);
      b.position.set(x + t / 2, y + .02 + h / 2, rand(-.03, .03));
      shelf.add(b); x += t + rand(0, .006);
      if (lean && Math.random() < .08 && x + .1 < to) { b.rotation.z = -.22; b.position.x += .03; b.position.y -= .01; x += .06; }
    }
  };
  fillShelf(levels[0], -.75, .72);
  fillShelf(levels[1], -.75, -.3); fillShelf(levels[1], .36, .74);
  fillShelf(levels[3], .05, .74);

  // a baby's stacking-ring toy and a toy block, top left (life as a parent)
  const baby = new THREE.Group(); baby.position.set(-.42, levels[3] + .02, .02); shelf.add(baby);
  const toyM = c => std({ color: c, roughness: .35, metalness: 0 });
  const tbase = mesh(new THREE.CylinderGeometry(.075, .085, .03, 32), toyM('#f4ecd8')); tbase.position.y = .015; baby.add(tbase);
  const pole = mesh(new THREE.CylinderGeometry(.012, .012, .2, 12), toyM('#f4ecd8')); pole.position.y = .13; baby.add(pole);
  ['#ff5a6e', '#ff9f43', '#ffcf4d', '#2ec4b6', '#5b43d6'].forEach((c, i) => {
    const r = .065 - i * .009;
    const ring = mesh(new THREE.TorusGeometry(r, .02 - i * .0012, 14, 36), toyM(c)); ring.rotation.x = Math.PI / 2; ring.position.y = .05 + i * .036; baby.add(ring);
  });
  const knobT = mesh(new THREE.SphereGeometry(.03, 20, 14), toyM('#ff5a6e')); knobT.position.y = .245; baby.add(knobT);
  const blockTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffcf4d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff5a6e'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#5b43d6'; g.font = '800 84px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', w / 2, h / 2 + 6); }, renderer);
  const block = box(.075, .075, .075, std({ map: blockTex, roughness: .5 })); block.position.set(.17, .0375, .03); block.rotation.y = .5; baby.add(block);
  tag(baby, 'baby');

  // the favourite books, eye level
  let bx = -.72;
  STUDY.filter(o => o.kind === 'book').forEach(o => {
    const t = .062, h = .22 + (o.h - 100) / 140 * .3, d = .25;
    const cover = std({ color: o.c, roughness: .7 });
    const spine = std({ map: spineTex(renderer, o.c, o.en[0] === o.es[0] ? o.en[0] : o.es[0]), roughness: .6 });
    spine.userData.lang = true; spine.userData.o = o;
    const b = box(t, h, d, [cover, cover, pageMat, pageMat, spine, cover]);
    const g = new THREE.Group(); g.add(b); b.position.y = h / 2;
    g.position.set(bx + t / 2, levels[2] + .02, .02);
    shelf.add(g); tag(g, o.id); bx += t + .008;
  });
  fillShelf(levels[2], bx + .02, .74);

  // dragon figurine on the shelf (for Robin Hobb): a serpentine neck and tail
  // made of overlapping spheres along curves, membrane wings and a round plinth
  const dragon = new THREE.Group();
  const scale = std({ color: '#2a9d8f', roughness: .32, metalness: .6 });
  const wingM = std({ color: '#5b43d6', roughness: .4, metalness: .35, side: THREE.DoubleSide });
  const gold = std({ color: '#e9c46a', roughness: .3, metalness: .85 });
  const sphere = new THREE.SphereGeometry(1, 20, 14); disposables.push(sphere);
  const ball = (p, r, m = scale, sc = [1, 1, 1]) => { const b = new THREE.Mesh(sphere, m); b.castShadow = true; b.position.copy(p); b.scale.set(r * sc[0], r * sc[1], r * sc[2]); dragon.add(b); return b; };
  const chain = (pts, r0, r1, n) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); for (let i = 0; i <= n; i++) ball(c.getPoint(i / n), r0 + (r1 - r0) * (i / n)); };
  ball(new THREE.Vector3(0, .11, 0), .075, scale, [1.45, 1, 1]);
  chain([[.07, .13, 0], [.11, .2, 0], [.12, .27, 0], [.16, .31, 0]], .046, .028, 10);
  const head = ball(new THREE.Vector3(.19, .315, 0), .036, scale, [1.6, .85, .9]); head.rotation.z = -.15;
  const snout = mesh(new THREE.ConeGeometry(.018, .05, 12), scale); snout.position.set(.25, .305, 0); snout.rotation.z = -Math.PI / 2 - .1; dragon.add(snout);
  [-1, 1].forEach(sd => {
    const horn = mesh(new THREE.ConeGeometry(.008, .06, 8), gold); horn.position.set(.17, .35, sd * .015); horn.rotation.set(sd * .2, 0, .9); dragon.add(horn);
    const eye = mesh(new THREE.SphereGeometry(.006, 8, 6), std({ color: '#ffcf4d', emissive: '#ffcf4d', emissiveIntensity: .6 }), { cast: false }); eye.position.set(.215, .325, sd * .022); dragon.add(eye);
  });
  chain([[-.08, .1, 0], [-.17, .06, .04], [-.25, .06, .1], [-.29, .1, .14]], .042, .012, 14);
  const tip = mesh(new THREE.ConeGeometry(.016, .04, 8), gold); tip.position.set(-.3, .13, .15); tip.rotation.z = .6; dragon.add(tip);
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0); wingShape.lineTo(-.04, .17); wingShape.lineTo(-.24, .22);
  wingShape.quadraticCurveTo(-.2, .14, -.17, .11); wingShape.quadraticCurveTo(-.13, .12, -.11, .07); wingShape.quadraticCurveTo(-.06, .08, 0, 0);
  [-1, 1].forEach(sd => {
    const w = mesh(new THREE.ShapeGeometry(wingShape, 12), wingM); w.position.set(.02, .15, sd * .04); w.rotation.set(sd * -.75, sd * .15, 0); dragon.add(w);
  });
  [[.05, .05], [-.05, .05], [.05, -.05], [-.05, -.05]].forEach(([x, z]) => { ball(new THREE.Vector3(x, .045, z), .018, scale, [1, 2, 1]); ball(new THREE.Vector3(x + .01, .025, z), .016, gold, [1.4, .6, 1.2]); });
  const plinth = mesh(new THREE.CylinderGeometry(.2, .21, .025, 40), std({ color: '#1d1838', roughness: .35, metalness: .3 })); plinth.position.y = .0125; dragon.add(plinth);
  const rim = mesh(new THREE.TorusGeometry(.205, .006, 8, 48), gold); rim.rotation.x = Math.PI / 2; rim.position.y = .025; dragon.add(rim);
  dragon.scale.setScalar(.82);
  dragon.position.set(.02, levels[1] + .02, .01); dragon.rotation.y = .35; shelf.add(dragon); tag(dragon, 'dragon');

  // desk + chair
  const deskMat = std({ map: woodTex(renderer, '#7a5236', 3), roughness: .55 });
  const desk = new THREE.Group(); desk.position.set(.95, 0, -1.78); scene.add(desk);
  const top = box(2, .05, .8, deskMat); top.position.y = .76; desk.add(top);
  [[-.95, -.36], [.95, -.36], [-.95, .36], [.95, .36]].forEach(([x, z]) => { const l = box(.06, .74, .06, deskMat); l.position.set(x, .37, z); desk.add(l); });
  const drawer = box(.6, .16, .72, deskMat); drawer.position.set(.62, .64, 0); desk.add(drawer);
  const knob = mesh(new THREE.SphereGeometry(.018, 12, 8), std({ color: '#e9c46a', metalness: .8, roughness: .3 })); knob.position.set(.62, .64, .37); desk.add(knob);

  const chairMat = std({ color: '#ff5a6e', roughness: .85 });
  const chair = new THREE.Group(); chair.position.set(1.2, 0, -.98); chair.rotation.y = .5; scene.add(chair);
  const seat = box(.5, .08, .48, chairMat); seat.position.y = .46; chair.add(seat);
  const cb = box(.5, .5, .07, chairMat); cb.position.set(0, .74, .22); cb.rotation.x = -.12; chair.add(cb);
  [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]].forEach(([x, z]) => { const l = box(.04, .44, .04, std({ color: '#1d1838', roughness: .5 })); l.position.set(x, .22, z); chair.add(l); });

  // CRT TV with an animated screen
  const screenCanvas = document.createElement('canvas'); screenCanvas.width = 256; screenCanvas.height = 192;
  const screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.magFilter = THREE.NearestFilter;
  disposables.push(screenTex);
  const tv = new THREE.Group(); tv.position.set(-.5, .785, -.02); tv.rotation.y = .18; desk.add(tv);
  const shell = std({ color: '#e7e0d0', roughness: .45 });
  const tvBody = box(.62, .5, .5, shell); tvBody.position.y = .25; tv.add(tvBody);
  const tvBack = box(.42, .34, .25, shell); tvBack.position.set(0, .24, -.3); tv.add(tvBack);
  const bezel = box(.5, .4, .02, std({ color: '#1c1b22', roughness: .3 })); bezel.position.set(-.04, .26, .255); tv.add(bezel);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex }); // glowing glass: no highlights from the room's lights
  disposables.push(screenMat);
  const screen = mesh(new THREE.PlaneGeometry(.44, .33), screenMat, { cast: false }); screen.position.set(-.04, .26, .267); tv.add(screen);
  [.1, .2].forEach((y, i) => { const k = mesh(new THREE.CylinderGeometry(.022, .022, .02, 16), std({ color: i ? '#5b43d6' : '#ff5a6e', roughness: .4 })); k.rotation.x = Math.PI / 2; k.position.set(.255, y + .1, .26); tv.add(k); });
  const tvGlow = new THREE.PointLight('#7fb2ff', .6, 1.6, 2); tvGlow.position.set(-.04, .26, .5); tv.add(tvGlow);
  tag(tv, 'tv');

  // cartridges
  // games: a neat stack of cases next to the TV, spines facing the room
  const caseShell = std({ color: '#1d1b24', roughness: .45 });
  STUDY.filter(o => o.kind === 'game').forEach((o, i) => {
    const g = new THREE.Group();
    const spine = std({ map: canvasTex(512, 64, (c, w, h) => {
      c.fillStyle = '#15131b'; c.fillRect(0, 0, w, h);
      c.fillStyle = o.c; c.fillRect(0, 0, 92, h); c.fillRect(0, h - 6, w, 6);
      c.fillStyle = '#fff'; c.font = '800 30px Fraunces, Georgia, serif'; c.textBaseline = 'middle'; c.textAlign = 'center';
      c.fillText(o.tag, 46, h / 2);
      c.textAlign = 'left'; c.font = '700 30px Literata, Georgia, serif'; c.fillText(o.en[0].toUpperCase(), 116, h / 2 + 1);
    }, renderer), roughness: .4 });
    const cover = std({ map: labelTex(renderer, o), roughness: .4 });
    const c = box(.13, .017, .18, [caseShell, caseShell, cover, caseShell, spine, caseShell]); c.position.y = .0085; g.add(c);
    g.position.set(.04 + [0, .002, -.002][i], .785 + i * .0175, .12);
    g.rotation.y = [-.02, .015, -.01][i];
    desk.add(g); tag(g, o.id);
  });

  // gamebook lying open-ish on the desk
  const gbCover = std({ map: gamebookTex(renderer), roughness: .6 });
  const gbPages = std({ color: '#f4ecd8', roughness: .9 });
  const gbRed = std({ color: '#ff5a6e', roughness: .6 });
  const gb = new THREE.Group();
  const gbm = box(.2, .028, .27, [gbPages, gbRed, gbCover, gbRed, gbPages, gbPages]); gbm.position.y = .014; gb.add(gbm);
  gb.position.set(.3, .785, .12); gb.rotation.y = -.35; desk.add(gb); tag(gb, 'gamebook');

  // desk lamp with a real light
  const lampMetal = std({ color: '#ff5a6e', roughness: .35, metalness: .5 });
  const dark = std({ color: '#1d1838', roughness: .4, metalness: .4 });
  const lamp = new THREE.Group(); lamp.position.set(.82, .785, -.18); desk.add(lamp);
  const base = mesh(new THREE.CylinderGeometry(.09, .1, .03, 24), dark); base.position.y = .015; lamp.add(base);
  const arm1 = mesh(new THREE.CylinderGeometry(.012, .012, .42, 10), dark); arm1.position.set(-.05, .22, 0); arm1.rotation.z = .25; lamp.add(arm1);
  const arm2 = mesh(new THREE.CylinderGeometry(.012, .012, .34, 10), dark); arm2.position.set(-.2, .47, 0); arm2.rotation.z = 1.05; lamp.add(arm2);
  const shade = mesh(new THREE.ConeGeometry(.11, .16, 24, 1, true), [lampMetal][0]); shade.material.side = THREE.DoubleSide;
  shade.position.set(-.35, .5, 0); shade.rotation.z = .7; lamp.add(shade);
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf70', emissiveIntensity: 3 }); disposables.push(bulbMat);
  const bulb = mesh(new THREE.SphereGeometry(.035, 16, 12), bulbMat, { cast: false }); bulb.position.set(-.38, .45, 0); lamp.add(bulb);
  const spot = new THREE.SpotLight('#ffc46b', 14, 5, .95, .75, 1.6);
  spot.position.set(-.38, .44, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0004; spot.shadow.radius = 6;
  lamp.add(spot); const spotTarget = new THREE.Object3D(); spotTarget.position.set(-.85, -.4, .15); lamp.add(spotTarget); spot.target = spotTarget;
  const glow = new THREE.PointLight('#ffb347', 1.4, 3.5, 2); glow.position.set(-.38, .4, .05); lamp.add(glow);
  tag(lamp, 'lamp');

  // game table: D&D (a DM screen and a d20) and Magic (deck box and cards)
  const table = new THREE.Group(); table.position.set(-.95, 0, -.35); scene.add(table);
  const tWood = std({ map: woodTex(renderer, '#4a301e', 2), roughness: .5 });
  const tTop = mesh(new THREE.CylinderGeometry(.5, .5, .04, 48), tWood); tTop.position.y = .46; table.add(tTop);
  const tLeg = mesh(new THREE.CylinderGeometry(.05, .08, .44, 16), tWood); tLeg.position.y = .22; table.add(tLeg);
  const tFoot = mesh(new THREE.CylinderGeometry(.22, .24, .03, 32), tWood); tFoot.position.y = .015; table.add(tFoot);

  const dnd = new THREE.Group(); dnd.position.set(-.12, .48, -.12); table.add(dnd);
  const screenTex2 = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#7a2e3a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e9c46a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#e9c46a';
    for (let i = 0; i < 3; i++) { const cx = 42 + i * 86; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * 22, h / 2 + Math.sin(a) * 22); } g.closePath(); g.fill(); g.fillStyle = '#7a2e3a'; g.font = '800 16px Fraunces, serif'; g.textAlign = 'center'; g.fillText('20', cx, h / 2 + 6); g.fillStyle = '#e9c46a'; }
  }, renderer);
  const screenMatDnd = std({ map: screenTex2, roughness: .6 });
  const panelBack = std({ color: '#2b1f2a', roughness: .7 });
  [-1, 0, 1].forEach(i => {
    const p = box(.2, .16, .008, [panelBack, panelBack, panelBack, panelBack, screenMatDnd, panelBack]);
    p.position.set(i * .19, .08, Math.abs(i) * .05); p.rotation.y = -i * .45; dnd.add(p);
  });
  const d20 = new THREE.Group(); d20.position.set(.08, .055, .18); dnd.add(d20);
  const dieGeo = new THREE.IcosahedronGeometry(.05, 0); disposables.push(dieGeo);
  const die = new THREE.Mesh(dieGeo, std({ color: '#c1121f', roughness: .25, metalness: .1, flatShading: true })); die.castShadow = true; d20.add(die);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(dieGeo), new THREE.LineBasicMaterial({ color: '#e9c46a' }));
  edges.raycast = () => {}; // lines are hit from 1 unit away by default, which stole clicks from half the room
  disposables.push(edges.geometry, edges.material); d20.add(edges);
  tag(dnd, 'd20'); dnd.userData.die = d20;

  const mtg = new THREE.Group(); mtg.position.set(.12, .48, .12); mtg.rotation.y = -.25; table.add(mtg);
  const cardBack = canvasTex(126, 176, (g, w, h) => {
    g.fillStyle = '#1d1838'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5b43d6'; g.fillRect(8, 8, w - 16, h - 16);
    const grd = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 50); grd.addColorStop(0, '#ffcf4d'); grd.addColorStop(1, 'rgba(255,207,77,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffcf4d'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 6.28); g.stroke();
    for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5 - Math.PI / 2; g.fillStyle = ['#fff6d8', '#4fc1c6', '#1d1838', '#ff5a6e', '#2a9d8f'][k]; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 26, h / 2 + Math.sin(a) * 26, 8, 0, 6.28); g.fill(); }
  }, renderer);
  const cardMat = std({ map: cardBack, roughness: .45 });
  const cardEdge = std({ color: '#f4ecd8', roughness: .8 });
  for (let i = 0; i < 6; i++) { // the library, face down
    const c = box(.088, .0018, .123, [cardEdge, cardEdge, cardMat, cardEdge, cardEdge, cardEdge]);
    c.position.set(.2 + rand(-.002, .002), .001 + i * .002, .14); c.rotation.y = .1 + rand(-.03, .03); mtg.add(c);
  }
  ['mtg-garnet.jpg', 'mtg-vivi.jpg', 'mtg-astarion.jpg'].forEach((f, i) => { // the hand, face up and fanned
    const face = std({ map: imgTex(renderer, 300, 420, f, (g, w, h, im) => { g.fillStyle = '#1d1838'; g.fillRect(0, 0, w, h); if (im) drawCover(g, im, 0, 0, w, h); }), roughness: .35 });
    const c = box(.088, .0018, .123, [cardEdge, cardEdge, face, cardEdge, cardEdge, cardMat]);
    c.position.set(-.08 + i * .07, .002 + i * .0021, .06 + Math.abs(i - 1) * .014); c.rotation.y = (1 - i) * .2; mtg.add(c);
  });
  const deckBox = box(.075, .1, .05, std({ color: '#2a9d8f', roughness: .4, metalness: .2 })); deckBox.position.set(.24, .05, -.05); mtg.add(deckBox);
  const deckLid = box(.077, .03, .052, std({ color: '#e9c46a', roughness: .3, metalness: .6 })); deckLid.position.set(.24, .1, -.05); mtg.add(deckLid);
  tag(mtg, 'mtg');

  // a steaming cup of coffee (one of three or four a day)
  const coffee = new THREE.Group(); coffee.position.set(-.3, .48, .16); table.add(coffee);
  const mugM = std({ color: '#fbfaf6', roughness: .25 });
  const mug = mesh(new THREE.CylinderGeometry(.042, .038, .09, 32, 1, true), mugM); mug.material.side = THREE.DoubleSide; mug.position.y = .045; coffee.add(mug);
  const mugBottom = mesh(new THREE.CircleGeometry(.038, 32), mugM); mugBottom.rotation.x = -Math.PI / 2; mugBottom.position.y = .002; coffee.add(mugBottom);
  const brew = mesh(new THREE.CircleGeometry(.039, 32), std({ color: '#3b2314', roughness: .15 }), { cast: false }); brew.rotation.x = -Math.PI / 2; brew.position.y = .075; coffee.add(brew);
  const handle = mesh(new THREE.TorusGeometry(.024, .007, 10, 24, Math.PI * 1.2), mugM); handle.position.set(.045, .047, 0); handle.rotation.z = -Math.PI * .6; coffee.add(handle);
  const stripe = mesh(new THREE.CylinderGeometry(.0425, .0415, .012, 32, 1, true), std({ color: '#ff5a6e', roughness: .3 })); stripe.position.y = .06; coffee.add(stripe);
  const steamTex = canvasTex(64, 128, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.scale(1, 2); g.beginPath(); g.arc(w / 2, h / 4, w / 2, 0, 7); g.fill();
  }, renderer);
  const steam = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }); disposables.push(m);
    const sp = new THREE.Sprite(m); sp.scale.set(.05, .1, 1); sp.userData.phase = i / 4; coffee.add(sp); steam.push(sp);
  }
  tag(coffee, 'coffee');

  // pass the steam out for animating
  objects.coffee.userData.steam = steam;

  // a UFO poster above the desk
  const poster = new THREE.Group(); poster.position.set(1.62, 1.78, -2.285); poster.rotation.z = -.025; scene.add(poster);
  const pMat = std({ map: imgTex(renderer, 295, 411, 'poster.jpg', (g, w, h, im) => { g.fillStyle = '#cfd8c8'; g.fillRect(0, 0, w, h); if (im) drawCover(g, im, 0, 0, w, h); }), roughness: .55 });
  const sheet = mesh(new THREE.PlaneGeometry(.52, .72), pMat, { cast: false }); sheet.position.z = .004; poster.add(sheet);
  const tape = std({ color: '#f1e3b5', roughness: .9, transparent: true, opacity: .85 });
  [[-.24, .34, .5], [.24, .34, -.5], [-.24, -.34, -.5], [.24, -.34, .5]].forEach(([x, y, r]) => { const tp = mesh(new THREE.PlaneGeometry(.09, .03), tape, { cast: false }); tp.position.set(x, y, .006); tp.rotation.z = r; poster.add(tp); });
  tag(poster, 'xfiles');

  return { objects, disposables, screenCanvas, screenTex, spot, glow, bulbMat, tvGlow, screenMat, windowCanvas, windowTex: winTex, winWorld: win.position.clone() };
}

export default function Study3D({ st, update, lang, onLeave, still }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const tipRef = useRef(null);
  const playRef = useRef(null);
  const api = useRef({});
  const [sel, setSel] = useState(null);
  const [hover, setHover] = useState(null);
  const [ready, setReady] = useState(false);
  const [roll, setRoll] = useState(null);
  const [ufo, setUfo] = useState(false);
  const [battle, setBattle] = useState(null); // null, 'zoom' (camera flying to the TV) or 'on'
  const battleRef = useRef(null); battleRef.current = battle;
  const opener = useRef(null);
  const stRef = useRef(st); stRef.current = st;
  const langRef = useRef(lang); langRef.current = lang;
  const t = UI[lang], page = PAGES.nook[lang];
  const seen = st.study || [];

  /* Clicking the TV with no cartridge in it starts the boss battle. */
  const startBattle = () => {
    opener.current = document.activeElement;
    api.current.zoomTv?.();
    setBattle(still ? 'on' : 'zoom');
  };
  useEffect(() => {
    if (battle === 'zoom') { const id = setTimeout(() => setBattle('on'), 750); return () => clearTimeout(id); }
    if (battle === 'on') wrapRef.current?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    api.current.paused = battle === 'on'; // no need to draw the room behind the game
    return undefined;
  }, [battle, still]);
  const endBattle = () => {
    setBattle(null); api.current.focus?.('tv');
    requestAnimationFrame(() => { if (wrapRef.current?.contains(opener.current)) opener.current.focus({ preventScroll: true }); });
  };

  const select = id => {
    if (battleRef.current) return;
    const cartIn = sel && byId(sel).kind === 'game';
    if (!id) { setSel(null); api.current.focus?.(null); return; }
    const o = byId(id);
    update(s => ({
      ...s,
      lampOff: id === 'lamp' ? !s.lampOff : s.lampOff,
      study: (s.study || []).includes(id) ? s.study : [...(s.study || []), id]
    }));
    setSel(id);
    api.current.focus?.(id, o);
    if (id === 'tv' && !cartIn) startBattle();
    if (id === 'd20') {
      const n = 1 + Math.floor(Math.random() * 20);
      setRoll(null); api.current.roll?.();
      clearTimeout(api.current.rollT); api.current.rollT = setTimeout(() => setRoll(n), still ? 0 : 950);
    }
  };
  const selectRef = useRef(select); selectRef.current = select;

  useEffect(() => { api.current.setLamp?.(!st.lampOff); }, [st.lampOff]);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120c2e');
    scene.fog = new THREE.Fog('#120c2e', 6, 12);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = .25;

    const camera = new THREE.PerspectiveCamera(38, 2, .05, 40);
    const hemi = new THREE.HemisphereLight('#8f9cff', '#2b1f6b', .55); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#9db4ff', .9);
    moon.position.set(-.6, 3.2, -4); moon.target.position.set(.6, 0, 1); moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.left = -4; moon.shadow.camera.right = 4; moon.shadow.camera.top = 4; moon.shadow.camera.bottom = -4; moon.shadow.radius = 8;
    scene.add(moon, moon.target);
    const fill = new THREE.PointLight('#ffb978', 5, 9, 2); fill.position.set(.2, 2.9, .6); scene.add(fill);

    const room = buildRoom(scene, renderer);
    const { objects } = room;

    // dust in the lamp light
    const dustN = 220, dustGeo = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) { dp[i * 3] = rand(-.2, 1.9); dp[i * 3 + 1] = rand(.8, 2.1); dp[i * 3 + 2] = rand(-2, -.9); }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dustMat = new THREE.PointsMaterial({ color: '#ffe1a0', size: .01, transparent: true, opacity: .55, depthWrite: false });
    const dust = new THREE.Points(dustGeo, dustMat); scene.add(dust);

    // camera rig
    const home = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    const goal = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    const look = new THREE.Vector3();
    let aspect = 2;
    const setHome = () => {
      const portrait = aspect < 1.1;
      camera.fov = portrait ? 58 : 38;
      home.pos.set(portrait ? -.55 : -.15, portrait ? 1.4 : 1.5, portrait ? 4.1 : 3.4);
      home.look.set(portrait ? -.7 : -.45, portrait ? .95 : 1.05, -1.7);
      camera.updateProjectionMatrix();
    };
    let zoomed = false;
    const focus = (id) => {
      if (!id) { goal.pos.copy(home.pos); goal.look.copy(home.look); return; }
      const g = objects[id]; const box3 = new THREE.Box3().setFromObject(g);
      if (byId(id).kind === 'game') box3.setFromObject(objects.tv).expandByObject(g); // the cover shows on the screen
      const c = box3.getCenter(new THREE.Vector3()), size = box3.getSize(new THREE.Vector3()).length();
      const dist = Math.max(.75, size * 2.2) * (aspect < 1.1 ? 1.5 : 1);
      goal.look.copy(c);
      if (id === 'mtg') goal.pos.set(c.x + .05, c.y + dist * .8, c.z + dist * .65); // cards lie flat: look from above
      else goal.pos.set(c.x + .05, c.y + .15, c.z + dist);
    };
    const zoomTv = () => { // straight at the glass, until it fills the view
      objects.tv.updateWorldMatrix(true, false);
      const tall = .33 / 2 / Math.tan(camera.fov * Math.PI / 360), wide = tall * (.44 / .33) / aspect;
      goal.look.copy(objects.tv.localToWorld(new THREE.Vector3(-.04, .26, .267)));
      goal.pos.copy(objects.tv.localToWorld(new THREE.Vector3(-.04, .26, .267 + Math.min(tall, wide))));
    };
    api.current.focus = (id) => { zoomed = false; focus(id); api.current.selected = id; };
    api.current.zoomTv = () => { zoomed = true; zoomTv(); };

    // lamp
    let lampOn = !stRef.current.lampOff, lampLevel = lampOn ? 1 : 0;
    api.current.setLamp = on => { lampOn = on; };

    // TV screen animation
    const sctx = room.screenCanvas.getContext('2d');
    let tvFrame = 0;
    const drawScreen = () => {
      const w = 256, h = 192, g = sctx, cart = STUDY.find(o => o.kind === 'game' && o.id === api.current.selected);
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      if (cart) { // the cartridge's cover, as a title screen
        const im = loadImg(GAME_IMG[cart.id]);
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        if (imgReady(im)) drawCover(g, im, 0, 0, w, h, .5, .4); else drawGameArt(g, cart.id, 0, 0, w, h, tvFrame);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, h - 30, w, 30);
        g.fillStyle = '#fff'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText(tvFrame % 10 < 6 ? 'PRESS START' : '', w / 2, h - 10);
      } else drawBattle(g, w, h, tvFrame);
      for (let y = 0; y < h; y += 3) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, w, 1); }
      room.screenTex.needsUpdate = true; tvFrame++;
    };
    drawScreen();

    // the window, and the UFO that turns up if you stay a while
    const wctx = room.windowCanvas.getContext('2d');
    const COW = { x: 184, y: 290 }, HOVER = 196;
    const ease = x => (x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    const ufoLight = new THREE.PointLight('#62ff9b', 0, 4.5, 1.6);
    ufoLight.position.copy(room.winWorld).add(new THREE.Vector3(.1, -.2, .35)); scene.add(ufoLight);
    const UFO_LEN = 7.8;
    const drawWindow = (t = -1, cowX = COW.x, step = 0) => {
      const g = wctx, w = 256;
      g.drawImage(room.windowCanvas.base, 0, 0);
      let cy = COW.y, cs = 1, ct = 0, cowOn = true, beam = 0;
      if (t >= 0) {
        let ux = COW.x, uy = HOVER + Math.sin(t * 3) * 3;
        if (t < 2.2) { const k = ease(t / 2.2); ux = -60 + (COW.x + 60) * k; uy = 40 + (HOVER - 40) * k; }
        else if (t > 6.2) { const k = Math.min(1, (t - 6.2) / 1.2) ** 2; ux = COW.x + 170 * k; uy = HOVER - 260 * k; }
        beam = t < 2.4 ? 0 : t < 2.9 ? (t - 2.4) / .5 : t < 5.6 ? 1 : t < 6.1 ? 1 - (t - 5.6) / .5 : 0;
        if (t > 3) { const k = ease(Math.min(1, (t - 3) / 2.4)); cy = COW.y - (COW.y - HOVER - 8) * k; cs = 1 - .5 * k; ct = Math.sin(t * 4) * .5 * k; }
        if (t > 5.4) cowOn = false;
        if (beam > 0) {
          const grd = g.createLinearGradient(0, uy, 0, COW.y + 10);
          grd.addColorStop(0, `rgba(150,255,190,${.75 * beam})`); grd.addColorStop(1, `rgba(90,255,150,${.25 * beam})`);
          g.fillStyle = grd; g.beginPath(); g.moveTo(ux - 13, uy + 8); g.lineTo(ux + 13, uy + 8); g.lineTo(ux + 40, COW.y + 10); g.lineTo(ux - 40, COW.y + 10); g.fill();
          g.fillStyle = `rgba(120,255,170,${.35 * beam})`; g.beginPath(); g.ellipse(ux, COW.y + 9, 36, 6, 0, 0, 7); g.fill();
        }
        if (cowOn) drawCow(g, COW.x, cy, cs * 1.4, ct);
        // the saucer
        g.save(); g.translate(ux, uy); g.scale(1.45, 1.45); g.translate(-ux, -uy);
        g.fillStyle = `rgba(140,255,190,${.35 + .4 * beam})`; g.beginPath(); g.ellipse(ux, uy + 5, 14, 4, 0, 0, 7); g.fill();
        g.fillStyle = '#9aa6b8'; g.beginPath(); g.ellipse(ux, uy, 32, 9, 0, 0, 7); g.fill();
        g.fillStyle = '#cfd7e3'; g.beginPath(); g.ellipse(ux, uy - 2, 30, 6, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(160,255,210,.85)'; g.beginPath(); g.ellipse(ux, uy - 6, 12, 9, 0, Math.PI, 0); g.fill();
        for (let i = 0; i < 6; i++) { g.fillStyle = (i + Math.floor(t * 2.5)) % 3 ? '#ffcf4d' : '#ff5a6e'; g.fillRect(ux - 25 + i * 10, uy + 1, 3, 3); }
        g.restore();
      } else if (cowX !== null) drawCow(g, cowX, COW.y - Math.abs(Math.sin(step)) * 2, 1.4, Math.sin(step) * .04);
      room.windowTex.needsUpdate = true;
      ufoLight.intensity = 2.6 * beam;
    };
    drawWindow();
    // The visit comes 10 s after you enter, then again every so often: each
    // time a new cow wanders in once the last one is gone.
    // ?ufo=3 in the address changes the first wait (handy for a demo).
    const ufoQ = new URLSearchParams(location.search).get('ufo');
    const UFO_FIRST = ufoQ !== null && !isNaN(+ufoQ) ? +ufoQ : 10, UFO_AGAIN = 24, WALK = 4.5;
    let roomTime = 0, ufoT = -1, nextUfo = UFO_FIRST, walkT = -1, visits = 0, ufoCam = false;
    const camToWindow = () => {
      const c = room.winWorld;
      goal.look.copy(c);
      goal.pos.set(c.x + .1, c.y - .15, c.z + (aspect < 1.1 ? 3.1 : 2.2));
    };

    // spine titles follow the language
    api.current.relabel = () => {
      Object.values(objects).forEach(g => g.traverse(m => {
        if (!m.isMesh) return;
        (Array.isArray(m.material) ? m.material : [m.material]).forEach(mat => {
          if (!mat.userData?.lang) return;
          const o = mat.userData.o; mat.map.dispose();
          mat.map = spineTex(renderer, o.c, o[langRef.current][0]); mat.needsUpdate = true;
        });
      }));
    };
    api.current.relabel();

    // the d20 hops and tumbles when rolled
    let rollLeft = 0; const spinAxis = new THREE.Vector3();
    api.current.roll = () => { rollLeft = still ? 0 : .9; spinAxis.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); };

    // hover & click
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), par = new THREE.Vector2();
    const hitList = Object.values(objects);
    let hovered = null;
    const idOf = obj => { while (obj) { if (obj.userData.id) return obj.userData.id; obj = obj.parent; } return null; };
    const pick = e => {
      const r = canvas.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(hitList, true)[0];
      return { id: hit ? idOf(hit.object) : null, x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = e => {
      par.set(((e.clientX / innerWidth) - .5), ((e.clientY / innerHeight) - .5));
      if (e.pointerType === 'touch') return;
      const { id, x, y } = pick(e);
      if (id !== hovered) { hovered = id; setHover(id); canvas.style.cursor = id ? 'pointer' : 'default'; }
      if (tipRef.current) tipRef.current.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    };
    const onLeaveCanvas = () => { hovered = null; setHover(null); };
    let down = null;
    const onDown = e => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = e => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
      const { id } = pick(e); selectRef.current(id);
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeaveCanvas);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    // size
    const resize = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; setHome();
      if (!api.current.selected) { goal.pos.copy(home.pos); goal.look.copy(home.look); }
      else if (zoomed) zoomTv();
      else focus(api.current.selected);
    };
    const ro = new ResizeObserver(resize); ro.observe(wrap); resize();
    camera.position.copy(home.pos).add(new THREE.Vector3(.6, .4, 1.6)); look.copy(home.look);
    if (still) camera.position.copy(home.pos);

    // highlight helpers
    const setGlow = (g, v) => g.traverse(m => {
      if (!m.isMesh || m.material === room.screenMat || m.material === room.bulbMat) return;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach(mat => { mat.emissive?.set('#ffcf4d'); mat.emissiveIntensity = v; });
    });
    const glowLevel = {};
    const touch = matchMedia('(hover: none)').matches;
    const hintPhase = Object.fromEntries(Object.keys(objects).map((id, i) => [id, i * .7]));

    // loop
    const playAt = new THREE.Vector3();
    let raf, last = performance.now(), visible = true, tvAcc = 0;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(wrap);
    const tick = now => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || api.current.paused) { last = now; return; }
      const rawDt = (now - last) / 1000, dt = Math.min(.1, rawDt); last = now;
      const k = still ? 1 : 1 - Math.exp(-dt * (zoomed ? 6 : 3.2));
      const sway = still || api.current.selected ? 0 : 1;
      const target = goal.pos.clone().add(new THREE.Vector3(par.x * .35 * sway, -par.y * .18 * sway, 0));
      camera.position.lerp(target, k); look.lerp(goal.look, k); camera.lookAt(look);

      lampLevel += ((lampOn ? 1 : 0) - lampLevel) * (still ? 1 : 1 - Math.exp(-dt * 6));
      room.spot.intensity = 14 * lampLevel; room.glow.intensity = 1.4 * lampLevel;
      room.bulbMat.emissiveIntensity = .05 + 3 * lampLevel; fill.intensity = .6 + 4.4 * lampLevel;
      hemi.intensity = .35 + .2 * lampLevel; moon.intensity = 1.3 - .4 * lampLevel;
      dustMat.opacity = .55 * lampLevel;

      Object.entries(objects).forEach(([id, g]) => {
        // on touch screens nothing can be hovered, so things not found yet breathe softly
        const hint = touch && !(stRef.current.study || []).includes(id) ? (still ? .09 : .065 + .065 * Math.sin(now / 380 + hintPhase[id])) : 0;
        const want = id === hovered ? .22 : id === api.current.selected ? .1 : hint;
        glowLevel[id] = (glowLevel[id] || 0) + (want - (glowLevel[id] || 0)) * Math.min(1, dt * 10);
        setGlow(g, glowLevel[id]);
        const o = byId(id), isSel = id === api.current.selected;
        const hp = g.userData.home;
        if (o.kind === 'book') g.position.z += ((hp.z + (isSel ? .12 : id === hovered ? .03 : 0)) - g.position.z) * Math.min(1, dt * 8);
        if (id === 'dragon') g.rotation.y = isSel && !still ? g.rotation.y + dt * .8 : g.rotation.y + (g.userData.homeRot.y - g.rotation.y) * Math.min(1, dt * 3);
        if (id === 'gamebook') g.rotation.x = (isSel ? -.35 : 0);
      });

      objects.coffee.userData.steam.forEach(sp => {
        const ph = (now / 2600 + sp.userData.phase) % 1;
        sp.position.set(Math.sin(ph * 6 + sp.userData.phase * 9) * .012, .09 + ph * .16, 0);
        sp.material.opacity = (still ? .25 : Math.sin(ph * Math.PI) * .32);
        sp.scale.set(.04 + ph * .05, .08 + ph * .08, 1);
      });
      const dieG = objects.d20.userData.die;
      if (rollLeft > 0) {
        rollLeft = Math.max(0, rollLeft - dt);
        dieG.rotateOnAxis(spinAxis, dt * 14 * (rollLeft / .9 + .2));
        dieG.position.y = .055 + Math.sin(Math.PI * (1 - rollLeft / .9)) * .14;
      }

      if (!still) {
        const p = dustGeo.attributes.position.array;
        for (let i = 0; i < dustN; i++) { p[i * 3 + 1] += dt * .02 * Math.sin(now / 900 + i); p[i * 3] += dt * .01 * Math.cos(now / 1300 + i); }
        dustGeo.attributes.position.needsUpdate = true;
      }
      tvAcc += dt; if (tvAcc > .16) { tvAcc = 0; drawScreen(); }

      if (!still) {
        const real = Math.min(1, rawDt);
        roomTime += real;
        if (ufoT < 0 && walkT < 0 && roomTime > nextUfo) {
          ufoT = 0; visits++;
          if (visits === 1) { setUfo(true); if (!api.current.selected) { ufoCam = true; camToWindow(); } }
        }
        if (ufoT >= 0) {
          ufoT += real; drawWindow(ufoT);
          if (ufoT > UFO_LEN) {
            ufoT = -1; walkT = 0; drawWindow(-1, null);
            if (visits === 1) { setTimeout(() => setUfo(false), 1800); if (ufoCam && !api.current.selected) focus(null); }
          }
        } else if (walkT >= 0) { // a new cow ambles in from the left
          walkT += real;
          const k = Math.min(1, Math.max(0, (walkT - 1) / WALK));
          drawWindow(-1, -30 + (COW.x + 30) * (1 - (1 - k) ** 2), k < 1 ? walkT * 9 : 0);
          if (walkT > WALK + 1) { walkT = -1; nextUfo = roomTime + UFO_AGAIN; }
        }
      }
      renderer.render(scene, camera);
      if (playRef.current) { // the play button floats just above the TV
        objects.tv.localToWorld(playAt.set(-.02, .53, .2)).project(camera);
        const w = wrap.clientWidth, half = playRef.current.offsetWidth / 2 + 8;
        const x = Math.max(half, Math.min(w - half, (playAt.x + 1) / 2 * w)), y = (1 - playAt.y) / 2 * wrap.clientHeight;
        playRef.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    };
    raf = requestAnimationFrame(tick);
    setReady(true);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeaveCanvas);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
      scene.traverse(m => {
        if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(mat => mat.map?.dispose());
      });
      room.disposables.forEach(d => d.dispose?.());
      dustGeo.dispose(); dustMat.dispose(); envTex.dispose(); pmrem.dispose(); renderer.dispose();
      api.current = {};
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.current.relabel?.(); }, [lang]);

  const s = sel && byId(sel);
  const text = s ? (s.id === 'lamp' && st.lampOff ? s[lang][2] : s[lang][1]) : null;
  const all = seen.length >= STUDY.length;

  return (
    <div className={`study3d${ready ? ' ready' : ''}`} ref={wrapRef}>
      {battle === 'on' && <Battle lang={lang} still={still} onExit={endBattle} />}
      <canvas ref={canvasRef} aria-label={page.t} role="img" />
      <div className={`s3-tip${hover ? '' : ' hidden'}`} ref={tipRef} aria-hidden="true">{hover ? byId(hover)[lang][0] : ''}</div>
      {!battle && (!s || s.id === 'tv') && (
        <div className="s3-play" ref={playRef}>
          <button onClick={() => select('tv')}><i aria-hidden="true" />{matchMedia('(hover: none)').matches ? t.playTouch : t.play}</button>
        </div>
      )}
      <div className="s3-head">
        <p className="chap">{page.ch}</p>
        <h2>{page.t}</h2>
        <p className="lede">{page.body.replace(/<[^>]+>/g, '')}</p>
      </div>
      <p className={`s3-ufo${ufo ? ' on' : ''}`} aria-live="polite">{ufo ? (lang === 'es' ? 'La verdad est\u00e1 ah\u00ed afuera.' : 'The truth is out there.') : ''}</p>
      <div className={`s3-card${s ? ' on' : ''}`} hidden={!!battle} aria-live="polite" key={sel || 'none'}>
        {s ? <><b>{s[lang][0]}</b><span>{text}</span>{s.id === 'd20' && roll && <strong className={`roll${roll === 1 ? ' fail' : roll === 20 ? ' crit' : ''}`}>{s.roll[lang]} {roll}{roll === 20 ? '!' : '.'}{roll === 1 && <> {s.crit.fail[lang]}</>}{roll === 20 && <> {s.crit.win[lang]}</>}</strong>}{all && <em>{t.studyAll}</em>}</> : <span>{matchMedia('(hover: none)').matches ? t.studyHintTouch : t.studyHint}</span>}
      </div>
      <div className="s3-bar" inert={!!battle}>
        <span className="s3-count">{t.studyCount} {seen.length}/{STUDY.length}</span>
        {sel && <button className="ghost light" onClick={() => select(null)}>{lang === 'es' ? 'Ver todo el cuarto' : 'See the whole room'}</button>}
        <button className="choice" data-choice onClick={onLeave}><span className="k">1</span><span>{page.c[0]}</span><span /></button>
      </div>
      <ul className="sr-only" inert={!!battle}>
        {STUDY.map(o => <li key={o.id}><button onClick={() => select(o.id)}>{o[lang][0]}</button></li>)}
      </ul>
    </div>
  );
}
