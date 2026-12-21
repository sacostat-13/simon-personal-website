import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PAGES, STUDY, UI } from '../content.js';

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
function labelTex(renderer, color, tag) {
  return canvasTex(128, 160, (g, w, h) => {
    g.fillStyle = '#2a2a33'; g.fillRect(0, 0, w, h);
    g.fillStyle = color; g.fillRect(12, 24, w - 24, h - 48);
    g.fillStyle = '#fff'; g.font = '800 54px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(tag, w / 2, h / 2 + 2);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(12, 24, w - 24, 10);
  }, renderer);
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
function windowTex(renderer) {
  return canvasTex(256, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#0b0f2e'); grd.addColorStop(1, '#2b3a78');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${rand(.3, .9)})`; g.fillRect(rand(0, w), rand(0, h * .75), 1.5, 1.5); }
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * .7, h * .25, 26, 0, 7); g.fill();
    g.fillStyle = '#0b0f2e'; g.beginPath(); g.arc(w * .7 + 12, h * .25 - 6, 24, 0, 7); g.fill();
    g.fillStyle = '#141a3d'; g.beginPath(); g.moveTo(0, h); [[0, h * .8], [40, h * .78], [60, h * .7], [90, h * .74], [130, h * .66], [170, h * .72], [210, h * .68], [256, h * .76], [256, h]].forEach(([x, y]) => g.lineTo(x, y)); g.fill();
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
  const pane = mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ map: windowTex(renderer) }), { cast: false, receive: false });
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
  fillShelf(levels[1], -.75, -.05); fillShelf(levels[1], .25, .74);
  fillShelf(levels[3], .05, .74);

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

  // dragon figurine on the shelf
  const dragon = new THREE.Group();
  const scale = std({ color: '#2a9d8f', roughness: .35, metalness: .55 });
  const wingM = std({ color: '#5b43d6', roughness: .45, metalness: .3, side: THREE.DoubleSide });
  const body = mesh(new THREE.SphereGeometry(.09, 24, 16), scale); body.scale.set(1.2, .9, .8); body.position.y = .1; dragon.add(body);
  const neck = mesh(new THREE.CylinderGeometry(.03, .045, .16, 12), scale); neck.position.set(.08, .2, 0); neck.rotation.z = -.6; dragon.add(neck);
  const head = mesh(new THREE.ConeGeometry(.045, .12, 12), scale); head.position.set(.15, .27, 0); head.rotation.z = -1.9; dragon.add(head);
  const tail = mesh(new THREE.ConeGeometry(.035, .22, 12), scale); tail.position.set(-.15, .06, 0); tail.rotation.z = 1.9; dragon.add(tail);
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(-.06, .2); wingShape.lineTo(-.2, .12); wingShape.lineTo(-.16, .04); wingShape.lineTo(0, 0);
  [-1, 1].forEach(sd => { const w = mesh(new THREE.ShapeGeometry(wingShape), wingM); w.position.set(0, .14, sd * .05); w.rotation.y = sd * .5; dragon.add(w); });
  [[-.05, .04], [.05, .04], [-.05, -.04], [.05, -.04]].forEach(([x, z]) => { const l = mesh(new THREE.CylinderGeometry(.015, .015, .06, 8), scale); l.position.set(x, .03, z); dragon.add(l); });
  const plinth = box(.3, .03, .16, std({ color: '#1d1838', roughness: .4 })); plinth.position.y = .015; dragon.add(plinth);
  dragon.position.set(.1, levels[1] + .02, .03); dragon.rotation.y = .4; shelf.add(dragon); tag(dragon, 'dragon');

  // desk + chair
  const deskMat = std({ map: woodTex(renderer, '#7a5236', 3), roughness: .55 });
  const desk = new THREE.Group(); desk.position.set(.95, 0, -1.78); scene.add(desk);
  const top = box(2, .05, .8, deskMat); top.position.y = .76; desk.add(top);
  [[-.95, -.36], [.95, -.36], [-.95, .36], [.95, .36]].forEach(([x, z]) => { const l = box(.06, .74, .06, deskMat); l.position.set(x, .37, z); desk.add(l); });
  const drawer = box(.6, .16, .72, deskMat); drawer.position.set(.62, .64, 0); desk.add(drawer);
  const knob = mesh(new THREE.SphereGeometry(.018, 12, 8), std({ color: '#e9c46a', metalness: .8, roughness: .3 })); knob.position.set(.62, .64, .37); desk.add(knob);

  const chairMat = std({ color: '#ff5a6e', roughness: .85 });
  const chair = new THREE.Group(); chair.position.set(1.75, 0, -.85); chair.rotation.y = -.75; scene.add(chair);
  const seat = box(.5, .08, .48, chairMat); seat.position.y = .46; chair.add(seat);
  const cb = box(.5, .5, .07, chairMat); cb.position.set(0, .74, .22); cb.rotation.x = -.12; chair.add(cb);
  [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]].forEach(([x, z]) => { const l = box(.04, .44, .04, std({ color: '#1d1838', roughness: .5 })); l.position.set(x, .22, z); chair.add(l); });

  // CRT TV with an animated screen
  const screenCanvas = document.createElement('canvas'); screenCanvas.width = 160; screenCanvas.height = 120;
  const screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.magFilter = THREE.NearestFilter;
  disposables.push(screenTex);
  const tv = new THREE.Group(); tv.position.set(-.5, .785, -.02); tv.rotation.y = .18; desk.add(tv);
  const shell = std({ color: '#e7e0d0', roughness: .45 });
  const tvBody = box(.62, .5, .5, shell); tvBody.position.y = .25; tv.add(tvBody);
  const tvBack = box(.42, .34, .25, shell); tvBack.position.set(0, .24, -.3); tv.add(tvBack);
  const bezel = box(.5, .4, .02, std({ color: '#1c1b22', roughness: .3 })); bezel.position.set(-.04, .26, .255); tv.add(bezel);
  const screenMat = new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: .15, metalness: 0 });
  disposables.push(screenMat);
  const screen = mesh(new THREE.PlaneGeometry(.44, .33), screenMat, { cast: false }); screen.position.set(-.04, .26, .267); tv.add(screen);
  [.1, .2].forEach((y, i) => { const k = mesh(new THREE.CylinderGeometry(.022, .022, .02, 16), std({ color: i ? '#5b43d6' : '#ff5a6e', roughness: .4 })); k.rotation.x = Math.PI / 2; k.position.set(.255, y + .1, .26); tv.add(k); });
  const tvGlow = new THREE.PointLight('#7fb2ff', .6, 1.6, 2); tvGlow.position.set(-.04, .26, .5); tv.add(tvGlow);
  tag(tv, 'tv');

  // cartridges
  STUDY.filter(o => o.kind === 'game').forEach((o, i) => {
    const g = new THREE.Group();
    const shellM = std({ color: '#3a3a44', roughness: .5 });
    const label = std({ map: labelTex(renderer, o.c, o.tag), roughness: .55 });
    const c = box(.1, .13, .022, [shellM, shellM, shellM, shellM, label, shellM]); c.position.y = .065; g.add(c);
    g.position.set(-.08 + i * .125, .785, .12 + i * .01); g.rotation.set(-.12, -.1 + i * .08, 0);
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

  return { objects, disposables, screenCanvas, screenTex, spot, glow, bulbMat, tvGlow, screenMat };
}

export default function Study3D({ st, update, lang, onLeave, still }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const tipRef = useRef(null);
  const api = useRef({});
  const [sel, setSel] = useState(null);
  const [hover, setHover] = useState(null);
  const [ready, setReady] = useState(false);
  const stRef = useRef(st); stRef.current = st;
  const langRef = useRef(lang); langRef.current = lang;
  const t = UI[lang], page = PAGES.nook[lang];
  const seen = st.study || [];

  const select = id => {
    if (!id) { setSel(null); api.current.focus?.(null); return; }
    const o = byId(id);
    update(s => ({
      ...s,
      lampOff: id === 'lamp' ? !s.lampOff : s.lampOff,
      study: (s.study || []).includes(id) ? s.study : [...(s.study || []), id]
    }));
    setSel(id);
    api.current.focus?.(id, o);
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
    const focus = (id) => {
      if (!id) { goal.pos.copy(home.pos); goal.look.copy(home.look); return; }
      const g = objects[id]; const box3 = new THREE.Box3().setFromObject(g);
      const c = box3.getCenter(new THREE.Vector3()), size = box3.getSize(new THREE.Vector3()).length();
      const dist = Math.max(.75, size * 2.2) * (aspect < 1.1 ? 1.5 : 1);
      goal.look.copy(c);
      goal.pos.set(c.x + .05, c.y + .15, c.z + dist);
    };
    api.current.focus = (id) => { focus(id); api.current.selected = id; };

    // lamp
    let lampOn = !stRef.current.lampOff, lampLevel = lampOn ? 1 : 0;
    api.current.setLamp = on => { lampOn = on; };

    // TV screen animation
    const sctx = room.screenCanvas.getContext('2d');
    let tvFrame = 0;
    const drawScreen = () => {
      const w = 160, h = 120, g = sctx, cart = STUDY.find(o => o.kind === 'game' && o.id === api.current.selected);
      g.fillStyle = '#0d0b24'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) { g.fillStyle = (i + tvFrame) % 7 ? '#2b3a78' : '#ffcf4d'; g.fillRect((i * 37 + tvFrame * 2) % w, (i * 23) % 70, 2, 2); }
      g.fillStyle = '#2a9d8f'; g.fillRect(0, 92, w, 28);
      g.fillStyle = '#1d6f66'; for (let x = -16; x < w; x += 16) g.fillRect((x + tvFrame * 3) % (w + 16) - 8, 92, 8, 4);
      if (cart) {
        g.fillStyle = cart.c; g.fillRect(30, 28, 100, 44);
        g.fillStyle = '#fff'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText(cart.tag, 80, 60);
        g.font = 'bold 9px monospace'; g.fillText(tvFrame % 10 < 6 ? 'PRESS START' : '', 80, 86);
      } else {
        const hx = 56 + Math.sin(tvFrame / 3) * 3;
        g.fillStyle = '#ff5a6e'; g.fillRect(hx, 72, 12, 14); g.fillStyle = '#ffcf4d'; g.fillRect(hx + 2, 64, 8, 8);
        g.fillStyle = '#5b43d6'; g.fillRect(100, 70 + (tvFrame % 2) * 2, 16, 16); g.fillStyle = '#fff'; g.fillRect(104, 74 + (tvFrame % 2) * 2, 3, 3);
      }
      for (let y = 0; y < h; y += 2) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, 1); }
      room.screenTex.needsUpdate = true; tvFrame++;
    };
    drawScreen();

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

    // loop
    let raf, last = performance.now(), visible = true, tvAcc = 0;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(wrap);
    const tick = now => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      const k = still ? 1 : 1 - Math.exp(-dt * 3.2);
      const sway = still || api.current.selected ? 0 : 1;
      const target = goal.pos.clone().add(new THREE.Vector3(par.x * .35 * sway, -par.y * .18 * sway, 0));
      camera.position.lerp(target, k); look.lerp(goal.look, k); camera.lookAt(look);

      lampLevel += ((lampOn ? 1 : 0) - lampLevel) * (still ? 1 : 1 - Math.exp(-dt * 6));
      room.spot.intensity = 14 * lampLevel; room.glow.intensity = 1.4 * lampLevel;
      room.bulbMat.emissiveIntensity = .05 + 3 * lampLevel; fill.intensity = .6 + 4.4 * lampLevel;
      hemi.intensity = .35 + .2 * lampLevel; moon.intensity = 1.3 - .4 * lampLevel;
      dustMat.opacity = .55 * lampLevel;

      Object.entries(objects).forEach(([id, g]) => {
        const want = id === hovered ? .22 : id === api.current.selected ? .1 : 0;
        glowLevel[id] = (glowLevel[id] || 0) + (want - (glowLevel[id] || 0)) * Math.min(1, dt * 10);
        setGlow(g, glowLevel[id]);
        const o = byId(id), isSel = id === api.current.selected;
        const hp = g.userData.home;
        if (o.kind === 'book') g.position.z += ((hp.z + (isSel ? .12 : id === hovered ? .03 : 0)) - g.position.z) * Math.min(1, dt * 8);
        if (o.kind === 'game') g.position.y += ((hp.y + (isSel ? .05 : 0)) - g.position.y) * Math.min(1, dt * 8);
        if (id === 'dragon') g.rotation.y = isSel && !still ? g.rotation.y + dt * .8 : g.rotation.y + (g.userData.homeRot.y - g.rotation.y) * Math.min(1, dt * 3);
        if (id === 'gamebook') g.rotation.x = (isSel ? -.35 : 0);
      });

      if (!still) {
        const p = dustGeo.attributes.position.array;
        for (let i = 0; i < dustN; i++) { p[i * 3 + 1] += dt * .02 * Math.sin(now / 900 + i); p[i * 3] += dt * .01 * Math.cos(now / 1300 + i); }
        dustGeo.attributes.position.needsUpdate = true;
      }
      tvAcc += dt; if (tvAcc > .16) { tvAcc = 0; drawScreen(); }
      renderer.render(scene, camera);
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
      <canvas ref={canvasRef} aria-label={page.t} role="img" />
      <div className={`s3-tip${hover ? '' : ' hidden'}`} ref={tipRef} aria-hidden="true">{hover ? byId(hover)[lang][0] : ''}</div>
      <div className="s3-head">
        <p className="chap">{page.ch}</p>
        <h2>{page.t}</h2>
        <p className="lede">{page.body.replace(/<[^>]+>/g, '')}</p>
      </div>
      <div className={`s3-card${s ? ' on' : ''}`} aria-live="polite" key={sel || 'none'}>
        {s ? <><b>{s[lang][0]}</b><span>{text}</span>{all && <em>{t.studyAll}</em>}</> : <span>{t.studyHint}</span>}
      </div>
      <div className="s3-bar">
        <span className="s3-count">{t.studyCount} {seen.length}/{STUDY.length}</span>
        {sel && <button className="ghost light" onClick={() => select(null)}>{lang === 'es' ? 'Ver todo el cuarto' : 'See the whole room'}</button>}
        <button className="choice" data-choice onClick={onLeave}><span className="k">1</span><span>{page.c[0]}</span><span /></button>
      </div>
      <ul className="sr-only">
        {STUDY.map(o => <li key={o.id}><button onClick={() => select(o.id)}>{o[lang][0]}</button></li>)}
      </ul>
    </div>
  );
}
