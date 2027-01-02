// Studio Metaverse Olympus Forge — Tahap 1
// Three.js, satu ruangan studio: podcast set, panggung konten, papan jadwal,
// karakter LIAM (bisa jalan), APOLLO & ATHENA idle di pos masing-masing.
// Semua aset prosedural buatan sendiri (legal, tanpa unduhan model).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const CONFIG = {
  room: { w: 26, d: 18, h: 6.4 },
  walkSpeed: 3.1,
  bounds: { x: 11.6, z: 7.6 },
};

const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (e) {
  document.getElementById('loading').hidden = true;
  document.getElementById('fallback').hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 820 ? 1.8 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd9e8);
scene.fog = new THREE.Fog(0xbfd9e8, 55, 200);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 520);

// ---------- pencahayaan siang / senja ----------
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x8a7a5c, 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d8, 2.4);
sun.position.set(10, 13, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
scene.add(sun);
const warm = new THREE.PointLight(0xffc37a, 0, 26, 1.6);
warm.position.set(0, 4.6, 0);
scene.add(warm);
const stageSpot = new THREE.SpotLight(0xffe2a8, 60, 22, 0.55, 0.5, 1.4);
stageSpot.position.set(8.4, 5.8, 3.4);
stageSpot.target.position.set(8.4, 0.4, -3.4);
scene.add(stageSpot, stageSpot.target);

const LIGHT = {
  day:  { bg: new THREE.Color(0xbfd9e8), hemi: 0.95, sun: 2.4, sunPos: new THREE.Vector3(10, 13, 7),  sunCol: new THREE.Color(0xfff2d8), warm: 0,  win: new THREE.Color(0xcfe9f7), expo: 1.05 },
  dusk: { bg: new THREE.Color(0x2a2138), hemi: 0.34, sun: 0.85, sunPos: new THREE.Vector3(-12, 4.5, 5), sunCol: new THREE.Color(0xff9a52), warm: 55, win: new THREE.Color(0xff9e5e), expo: 1.0 },
};
let lightMode = 'day', lightMix = 0; // 0 = siang, 1 = senja

// ---------- bahan & pembantu ----------
const mat = (color, rough = 0.75, metal = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const GOLD = mat(0xc99b3f, 0.32, 0.85);
const DARK = mat(0x17171f, 0.6, 0.2);

function box(w, h, d, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------- ruangan studio ----------
const studio = new THREE.Group();
scene.add(studio);
const { w: RW, d: RD, h: RH } = CONFIG.room;

const floorTex = canvasTexture(1024, 1024, (g, w, h) => {
  g.fillStyle = '#23232c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.strokeStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    const x = Math.random() * w, y = Math.random() * h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 - Math.random() * 80, y + 14 - Math.random() * 28); g.stroke();
  }
  g.strokeStyle = 'rgba(201,155,63,.35)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo((w / 4) * i, 0); g.lineTo((w / 4) * i, h); g.stroke();
    g.beginPath(); g.moveTo(0, (h / 4) * i); g.lineTo(w, (h / 4) * i); g.stroke();
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD),
  new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0.25 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
studio.add(floor);

// karpet lingkaran emas di tengah
const rug = cyl(3.4, 3.4, 0.03, mat(0x2e2440, 0.95), 0, 0.015, 1.2, 48);
const rugRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.035, 10, 72), GOLD);
rugRing.rotation.x = Math.PI / 2; rugRing.position.set(0, 0.04, 1.2);
studio.add(rug, rugRing);

const wallMat = mat(0xe9e2d2, 0.92);
const wallDark = mat(0x1d1d27, 0.85);
function wall(w, h, x, y, z, ry, material = wallMat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true;
  studio.add(m); return m;
}
wall(RW, RH, 0, RH / 2, -RD / 2, 0);                 // belakang
wall(RW, RH, 0, RH / 2, RD / 2, Math.PI);            // depan (di belakang kamera awal)
wall(RD, RH, -RW / 2, RH / 2, 0, Math.PI / 2);       // kiri
wall(RD, RH, RW / 2, RH / 2, 0, -Math.PI / 2);       // kanan
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), mat(0x14141c, 0.95));
ceiling.rotation.x = Math.PI / 2; ceiling.position.y = RH;
studio.add(ceiling);

// panel aksen + strip emas dinding belakang
for (let i = -2; i <= 2; i++) studio.add(box(0.12, RH, 0.08, GOLD, i * 5.2, RH / 2, -RD / 2 + 0.05, false));
studio.add(box(RW, 0.1, 0.08, GOLD, 0, 0.55, -RD / 2 + 0.05, false));

// kolom Yunani
for (const x of [-11.4, -5.7, 5.7, 11.4]) {
  const col = new THREE.Group();
  col.add(cyl(0.34, 0.4, RH - 0.7, mat(0xf2ecdc, 0.8), 0, RH / 2, 0, 20));
  col.add(box(1.05, 0.32, 1.05, GOLD, 0, RH - 0.32, 0));
  col.add(box(1.05, 0.32, 1.05, GOLD, 0, 0.16, 0));
  col.position.set(x, 0, -RD / 2 + 0.85);
  studio.add(col);
}

// jendela besar dinding kiri (warna ikut siang/senja)
const windowMat = new THREE.MeshStandardMaterial({ color: 0xcfe9f7, emissive: 0xcfe9f7, emissiveIntensity: 0.55, roughness: 0.2 });
for (let i = 0; i < 3; i++) {
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), windowMat);
  win.position.set(-RW / 2 + 0.03, 3.4, -5 + i * 5);
  win.rotation.y = Math.PI / 2;
  studio.add(win);
  const frame = box(0.06, 3.7, 0.1, GOLD, -RW / 2 + 0.06, 3.4, -5 + i * 5, false);
  studio.add(frame);
}

// logo / wordmark dinding belakang (teks, menunggu file logo resmi OLF)
const logoTex = canvasTexture(2048, 420, (g, w, h) => {
  g.fillStyle = '#14141c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c99b3f'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = '#e9c766'; g.textAlign = 'center';
  g.font = '800 150px Georgia, serif';
  g.fillText('OLYMPUS FORGE', w / 2, 205);
  g.font = '600 54px Georgia, serif'; g.fillStyle = '#f5f1e6';
  g.fillText('S T U D I O   M E T A V E R S E', w / 2, 320);
});
const logoBoard = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.25),
  new THREE.MeshStandardMaterial({ map: logoTex, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.32 }));
logoBoard.position.set(0, 4.9, -RD / 2 + 0.06);
studio.add(logoBoard);

// ---------- set podcast ----------
const podcast = new THREE.Group();
podcast.position.set(-3.6, 0, -5.4);
studio.add(podcast);
const screenTex = canvasTexture(1600, 700, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1c1430'); grad.addColorStop(1, '#3a2410');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c99b3f'; g.lineWidth = 8; g.strokeRect(24, 24, w - 48, h - 48);
  g.textAlign = 'center'; g.fillStyle = '#ffd977';
  g.font = '800 128px Georgia, serif';
  g.fillText('THE DAILY', w / 2, 300);
  g.fillText('UNLOCKED', w / 2, 445);
  g.fillStyle = '#f5f1e6'; g.font = '600 52px system-ui, sans-serif';
  g.fillText('podcast Olympus Forge', w / 2, 560);
});
const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.3),
  new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.75 }));
screen.position.set(0, 2.5, -3.35);
podcast.add(screen, box(7.9, 3.6, 0.12, DARK, 0, 2.5, -3.45));

const table = cyl(1.55, 1.55, 0.09, mat(0x2a1e14, 0.45, 0.3), 0, 0.78, 0, 40);
const tableLeg = cyl(0.09, 0.5, 0.74, GOLD, 0, 0.38, 0, 20);
podcast.add(table, tableLeg);

function chair(x, z, ry, color = 0x7a1f2b) {
  const c = new THREE.Group();
  c.add(box(0.78, 0.12, 0.74, mat(color, 0.85), 0, 0.52, 0));
  const back = box(0.78, 1.0, 0.12, mat(color, 0.85), 0, 1.05, -0.34);
  back.rotation.x = -0.1; c.add(back);
  c.add(cyl(0.05, 0.05, 0.5, DARK, 0, 0.26, 0, 12));
  c.add(cyl(0.34, 0.38, 0.05, DARK, 0, 0.03, 0, 20));
  c.position.set(x, 0, z); c.rotation.y = ry;
  return c;
}
podcast.add(chair(-1.15, 0.55, 2.55), chair(1.15, 0.55, -2.55));

function mic(x, z, ry) {
  const g = new THREE.Group();
  const arm = cyl(0.025, 0.025, 1.15, DARK, 0, 0.55, 0, 8);
  arm.rotation.z = 0.65; g.add(arm);
  const head = cyl(0.09, 0.11, 0.34, mat(0x22222c, 0.5, 0.5), 0.36, 1.12, 0, 16);
  head.rotation.z = 0.5; g.add(head);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24), GOLD);
  band.position.set(0.36, 1.12, 0); band.rotation.y = Math.PI / 2; band.rotation.x = 0.5;
  g.add(band);
  g.position.set(x, 0.82, z); g.rotation.y = ry;
  return g;
}
podcast.add(mic(-0.75, 0.25, 0.5), mic(0.75, 0.25, -0.5 + Math.PI));
// cangkir + buku di meja
podcast.add(cyl(0.07, 0.06, 0.12, mat(0xf5f1e6, 0.4), -0.35, 0.89, 0.55, 16));
podcast.add(box(0.42, 0.05, 0.3, mat(0x24365e, 0.8), 0.3, 0.85, 0.6));

// ---------- panggung konten (kanan) ----------
const stage = new THREE.Group();
stage.position.set(8.4, 0, -3.6);
studio.add(stage);
stage.add(cyl(2.5, 2.7, 0.42, mat(0x1d1d27, 0.55, 0.3), 0, 0.21, 0, 44));
const stageRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.045, 10, 72),
  new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 1.6 }));
stageRing.rotation.x = Math.PI / 2; stageRing.position.y = 0.44;
stage.add(stageRing);
const seleTex = canvasTexture(1200, 760, (g, w, h) => {
  g.fillStyle = '#101018'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7c5cff'; g.lineWidth = 7; g.strokeRect(20, 20, w - 40, h - 40);
  g.textAlign = 'center'; g.fillStyle = '#c9b8ff';
  g.font = '800 150px Georgia, serif';
  g.fillText('SeleVerse', w / 2, 350);
  g.fillStyle = '#f5f1e6'; g.font = '600 52px system-ui, sans-serif';
  g.fillText('panggung konten OLF', w / 2, 480);
});
const sele = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.9),
  new THREE.MeshStandardMaterial({ map: seleTex, emissive: 0xffffff, emissiveMap: seleTex, emissiveIntensity: 0.7 }));
sele.position.set(0, 2.6, -2.6);
stage.add(sele, box(4.9, 3.2, 0.12, DARK, 0, 2.6, -2.7));

// ---------- papan jadwal konten ----------
const scheduleTex = canvasTexture(1100, 1400, (g, w, h) => {
  g.fillStyle = '#14141c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c99b3f'; g.lineWidth = 8; g.strokeRect(22, 22, w - 44, h - 44);
  g.textAlign = 'center'; g.fillStyle = '#ffd977';
  g.font = '800 76px Georgia, serif';
  g.fillText('JADWAL KONTEN', w / 2, 140);
  g.fillStyle = '#f5f1e6'; g.font = '600 46px system-ui, sans-serif';
  g.fillText('Sabtu, 2 Januari 2027 · dari APOLLO', w / 2, 215);
  const rows = [
    ['06.30', 'Langit biru Rayleigh', 'Tayang 3 platform · FB 07.34 WIB'],
    ['13.00', 'Otak memakai ±20% energi', 'Terjadwal'],
    ['19.00', 'Lumpur Lapindo Porong', 'Pembanding konflik lokal · Terjadwal'],
  ];
  rows.forEach(([jam, judul, sub], i) => {
    const y = 380 + i * 300;
    g.fillStyle = '#ffd977'; g.font = '800 84px system-ui, sans-serif';
    g.fillText(jam, w / 2, y);
    g.fillStyle = '#f5f1e6'; g.font = '700 54px system-ui, sans-serif';
    g.fillText(judul, w / 2, y + 82);
    g.fillStyle = '#cfc6ae'; g.font = '500 44px system-ui, sans-serif';
    g.fillText(sub, w / 2, y + 150);
  });
});
const schedule = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.18),
  new THREE.MeshStandardMaterial({ map: scheduleTex, emissive: 0xffffff, emissiveMap: scheduleTex, emissiveIntensity: 0.55 }));
schedule.position.set(RW / 2 - 0.06, 2.7, 2.6);
schedule.rotation.y = -Math.PI / 2;
studio.add(schedule);

// meja kerja ATHENA + sofa + tanaman
const desk = new THREE.Group(); desk.position.set(4.6, 0, 5.6); desk.rotation.y = Math.PI;
desk.add(box(2.6, 0.09, 1.0, mat(0xf0ead8, 0.5), 0, 0.78, 0));
desk.add(box(0.09, 0.78, 0.9, DARK, -1.2, 0.39, 0), box(0.09, 0.78, 0.9, DARK, 1.2, 0.39, 0));
const monitorTex = canvasTexture(800, 500, (g, w, h) => {
  g.fillStyle = '#0e1626'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd977'; g.font = '800 58px system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText('ATHENA · COO', 48, 100);
  g.fillStyle = '#9fd8ff'; g.font = '500 42px system-ui, sans-serif';
  g.fillText('jadwal divisi', 48, 210); g.fillText('produksi konten', 48, 290); g.fillText('event penonton', 48, 370);
});
const monitor = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.78),
  new THREE.MeshStandardMaterial({ map: monitorTex, emissive: 0xffffff, emissiveMap: monitorTex, emissiveIntensity: 0.8 }));
monitor.position.set(0, 1.35, -0.28); desk.add(monitor, box(1.35, 0.88, 0.05, DARK, 0, 1.35, -0.32));
desk.add(box(0.95, 0.04, 0.34, DARK, 0, 0.85, 0.12));
studio.add(desk);

function plant(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.3, 0.38, 0.55, mat(0x8a5a33, 0.9), 0, 0.28, 0, 16));
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.15, 6), mat(0x2e7d4f, 0.9));
    const a = (i / 9) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.2, 1.0, Math.sin(a) * 0.2);
    leaf.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55);
    leaf.castShadow = true; g.add(leaf);
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}
studio.add(plant(-11.6, 7.2), plant(11.6, 7.2), plant(-11.6, -7.4, 1.2), plant(11.7, -7.4, 1.2), plant(-8.6, 6.8, 0.85));

// ring light langit-langit
const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.07, 12, 64),
  new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffdf9e, emissiveIntensity: 1.8 }));
ring.rotation.x = Math.PI / 2; ring.position.set(0, RH - 0.55, 0.6);
studio.add(ring);
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2;
  studio.add(cyl(0.02, 0.02, 0.55, DARK, Math.cos(a) * 2.6, RH - 0.27, 0.6 + Math.sin(a) * 2.6, 6));
}

// ---------- karakter low poly berengsel ----------
// Proporsi jenjang (tidak buntet): kaki panjang, torso ramping, kepala proporsional.
function labelSprite(text, sub, color = '#ffd977') {
  const tex = canvasTexture(640, 200, (g, w, h) => {
    g.fillStyle = 'rgba(10,10,16,.78)';
    g.beginPath(); g.roundRect(70, 22, w - 140, h - 44, 34); g.fill();
    g.strokeStyle = color; g.lineWidth = 4; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#ffffff';
    g.font = '800 62px system-ui, sans-serif'; g.fillText(text, w / 2, 98);
    g.fillStyle = color; g.font = '600 40px system-ui, sans-serif'; g.fillText(sub, w / 2, 152);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(1.55, 0.48, 1);
  return s;
}

function makeCharacter(opts) {
  const {
    skin = 0xd9a066, hair = 0x14100c, top = 0x17171c, stripe = 0xffffff,
    pants = 0x141418, shoes = 0xf5f5f5, accent = 0xc99b3f, hairStyle = 'messy',
    name, role, labelColor,
  } = opts;
  const root = new THREE.Group();          // posisi di lantai
  const body = new THREE.Group();          // naik-turun napas / langkah
  root.add(body);

  const topMat = mat(top, 0.72), stripeMat = mat(stripe, 0.6),
        pantsMat = mat(pants, 0.85), skinMat = mat(skin, 0.62),
        hairMat = mat(hair, 0.9), shoeMat = mat(shoes, 0.5), accentMat = mat(accent, 0.4, 0.6);

  // kaki jenjang: paha + betis + sepatu, poros di pinggul & lutut
  function leg(side) {
    const hip = new THREE.Group(); hip.position.set(0.13 * side, 0.98, 0);
    const thigh = cyl(0.085, 0.07, 0.46, pantsMat, 0, -0.23, 0, 12); hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.46; hip.add(knee);
    knee.add(cyl(0.062, 0.05, 0.44, pantsMat, 0, -0.22, 0, 12));
    const shoe = box(0.13, 0.09, 0.3, shoeMat, 0, -0.47, 0.06);
    shoe.geometry.translate(0, 0, 0); knee.add(shoe);
    body.add(hip);
    return { hip, knee };
  }
  const legL = leg(-1), legR = leg(1);

  // torso puffer beruas (modular: bahan diganti untuk outfit)
  const torso = new THREE.Group(); torso.position.y = 0.98; body.add(torso);
  const pufferParts = [];
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.235 - i * 0.012, 0.25 - i * 0.012, 0.17, 18), topMat);
    seg.scale.z = 0.78; seg.position.y = 0.1 + i * 0.155;
    seg.castShadow = true; torso.add(seg); pufferParts.push(seg);
  }
  const zipper = box(0.035, 0.62, 0.02, stripeMat, 0, 0.36, 0.185, false);
  torso.add(zipper); pufferParts.push(zipper);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.055, 10, 22), topMat);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.72; collar.castShadow = true;
  torso.add(collar); pufferParts.push(collar);
  const pendant = cyl(0.045, 0.045, 0.02, accentMat, 0, 0.55, 0.2, 18);
  pendant.rotation.x = Math.PI / 2; torso.add(pendant);

  // lengan: bahu + siku, garis putih di lengan (ciri outfit LIAM)
  function arm(side) {
    const shoulder = new THREE.Group(); shoulder.position.set(0.27 * side, 0.64, 0);
    const upper = cyl(0.075, 0.065, 0.36, topMat, 0, -0.18, 0, 12); shoulder.add(upper);
    const stripeMesh = box(0.03, 0.3, 0.03, stripeMat, 0.07 * side, -0.18, 0, false);
    shoulder.add(stripeMesh);
    const elbow = new THREE.Group(); elbow.position.y = -0.36; shoulder.add(elbow);
    elbow.add(cyl(0.058, 0.05, 0.32, topMat, 0, -0.16, 0, 12));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), skinMat);
    hand.position.y = -0.37; hand.castShadow = true; elbow.add(hand);
    shoulder.rotation.z = 0.14 * side;
    torso.add(shoulder);
    pufferParts.push(upper, stripeMesh);
    return { shoulder, elbow };
  }
  const armL = arm(-1), armR = arm(1);

  // kepala + wajah (kedip + lip sync), tanpa kacamata untuk LIAM
  const headG = new THREE.Group(); headG.position.y = 0.82; torso.add(headG);
  headG.add(cyl(0.07, 0.08, 0.14, skinMat, 0, -0.02, 0, 12));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 20), skinMat);
  head.scale.set(0.92, 1.08, 0.98); head.position.y = 0.2; head.castShadow = true;
  headG.add(head);
  const eyeMat = mat(0x17110b, 0.35);
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), eyeMat);
    eye.position.set(0.075 * side, 0.24, 0.19); headG.add(eye); eyes.push(eye);
    const brow = box(0.085, 0.018, 0.015, hairMat, 0.075 * side, 0.315, 0.195, false);
    brow.rotation.z = -0.12 * side; headG.add(brow);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 10), skinMat);
  nose.rotation.x = Math.PI / 2.3; nose.position.set(0, 0.16, 0.21); headG.add(nose);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), mat(0x7a3b2e, 0.6));
  mouth.scale.set(1.15, 0.28, 0.5); mouth.position.set(0, 0.045, 0.185); headG.add(mouth);

  // rambut
  const hairG = new THREE.Group(); headG.add(hairG);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  cap.scale.set(0.95, 1.0, 1.0); cap.position.set(0, 0.29, -0.03); cap.castShadow = true;
  hairG.add(cap);
  if (hairStyle === 'messy') {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 7), hairMat);
      spike.position.set(Math.cos(a) * 0.15, 0.44 + Math.sin(i * 2.7) * 0.03, Math.sin(a) * 0.15 - 0.02);
      spike.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
      spike.castShadow = true; hairG.add(spike);
    }
  } else if (hairStyle === 'long') {
    const back = box(0.34, 0.72, 0.12, hairMat, 0, -0.05, -0.17);
    hairG.add(back);
    for (const side of [-1, 1]) hairG.add(box(0.09, 0.5, 0.1, hairMat, 0.19 * side, 0.02, 0.02));
  } else if (hairStyle === 'laurel') {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 6), GOLD);
      leaf.position.set(Math.cos(a) * 0.21, 0.36, Math.sin(a) * 0.21);
      leaf.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      hairG.add(leaf);
    }
  }

  const label = labelSprite(name, role, labelColor);
  label.position.y = 2.46; root.add(label);

  return {
    root, body, torso, headG, eyes, mouth, legL, legR, armL, armR,
    topMat, stripeMat, pantsMat, shoeMat,
    phase: Math.random() * 10, blinkAt: 1 + Math.random() * 3, talking: 0,
  };
}

// LIAM — sesuai character sheet terkoreksi: puffer hitam garis putih lengan,
// celana hitam, sepatu putih, rambut hitam acak, tanpa kacamata.
const liam = makeCharacter({
  name: 'LIAM', role: 'Owner · CEO', labelColor: '#ffd977',
  top: 0x17171c, stripe: 0xffffff, pants: 0x141418, shoes: 0xf5f5f5, hairStyle: 'messy',
});
liam.root.position.set(0, 0, 2.6);
liam.root.rotation.y = 0; // menghadap kamera awal (+Z)
scene.add(liam.root);

const apollo = makeCharacter({
  name: 'APOLLO', role: 'Konten', labelColor: '#ffb63f',
  skin: 0xe8b07d, hair: 0x5a3a14, top: 0xf2ead8, stripe: 0xc99b3f,
  pants: 0x3a2c18, shoes: 0x8a5a33, hairStyle: 'laurel',
});
apollo.root.position.set(8.4, 0.42, -3.6);
apollo.root.rotation.y = 0.35;
scene.add(apollo.root);

const athena = makeCharacter({
  name: 'ATHENA', role: 'COO', labelColor: '#9fd8ff',
  skin: 0xeac39a, hair: 0x241a12, top: 0x24365e, stripe: 0x9fd8ff,
  pants: 0x1c2436, shoes: 0x2b2b33, hairStyle: 'long',
});
athena.root.position.set(4.6, 0, 4.35);
athena.root.rotation.y = Math.PI;
scene.add(athena.root);
// tablet di tangan ATHENA
const tablet = box(0.34, 0.46, 0.03, DARK, 0, -0.42, 0.12);
athena.armL.elbow.add(tablet);

// kamera tripod di pos APOLLO
const tripod = new THREE.Group(); tripod.position.set(6.2, 0, 0.6); tripod.rotation.y = -0.5;
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2;
  const legMesh = cyl(0.025, 0.025, 1.5, DARK, Math.cos(a) * 0.32, 0.72, Math.sin(a) * 0.32, 8);
  legMesh.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
  tripod.add(legMesh);
}
tripod.add(box(0.42, 0.3, 0.62, mat(0x1c1c24, 0.45, 0.4), 0, 1.55, 0));
const lens = cyl(0.11, 0.13, 0.3, DARK, 0, 1.55, -0.42, 18);
lens.rotation.x = Math.PI / 2; tripod.add(lens);
const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8),
  new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 2 }));
recDot.position.set(0.16, 1.72, 0.32); tripod.add(recDot);
scene.add(tripod);

// ---------- animasi karakter (smooth, easing sinus) ----------
const ease = (t) => t * t * (3 - 2 * t);
function animateCharacter(c, t, dt, mode) {
  const p = c.phase;
  // kedip
  c.blinkAt -= dt;
  const blink = c.blinkAt < 0.12 && c.blinkAt > 0 ? Math.max(0.08, Math.abs(c.blinkAt - 0.06) / 0.06) : 1;
  if (c.blinkAt <= 0) c.blinkAt = 2.2 + Math.random() * 2.6;
  for (const e of c.eyes) e.scale.y = blink;
  // lip sync saat bicara
  const talkTarget = c.talking > 0 ? 1 : 0;
  c.talkMix = THREE.MathUtils.lerp(c.talkMix || 0, talkTarget, dt * 8);
  const open = 0.28 + c.talkMix * (0.55 + 0.45 * Math.sin(t * 13 + p)) * (0.6 + 0.4 * Math.sin(t * 5.3 + p));
  c.mouth.scale.y = Math.max(0.16, open);
  if (c.talking > 0) c.talking -= dt;

  if (mode === 'walk') {
    const s = Math.sin(t * 7.2 + p), s2 = Math.sin(t * 7.2 + p + Math.PI);
    c.legL.hip.rotation.x = s * 0.62; c.legR.hip.rotation.x = s2 * 0.62;
    c.legL.knee.rotation.x = Math.max(0, -s) * 0.85;
    c.legR.knee.rotation.x = Math.max(0, -s2) * 0.85;
    c.armL.shoulder.rotation.x = s2 * 0.5; c.armR.shoulder.rotation.x = s * 0.5;
    c.armL.elbow.rotation.x = -0.35 - Math.max(0, s2) * 0.3;
    c.armR.elbow.rotation.x = -0.35 - Math.max(0, s) * 0.3;
    c.body.position.y = Math.abs(Math.cos(t * 7.2 + p)) * 0.055;
    c.body.rotation.z = Math.sin(t * 7.2 + p) * 0.035;
    c.headG.rotation.x = 0.04; c.headG.rotation.y = Math.sin(t * 1.4 + p) * 0.08;
  } else if (mode === 'present') { // APOLLO menyapa penonton
    const wave = Math.sin(t * 2.4 + p);
    c.armR.shoulder.rotation.x = -2.35 + wave * 0.16;
    c.armR.elbow.rotation.x = -0.25 + Math.sin(t * 4.8 + p) * 0.38;
    c.armL.shoulder.rotation.x = Math.sin(t * 1.3 + p) * 0.12 - 0.25;
    c.armL.elbow.rotation.x = -0.7;
    c.legL.hip.rotation.x = 0.06; c.legR.hip.rotation.x = -0.06;
    c.legL.knee.rotation.x = 0.05; c.legR.knee.rotation.x = 0.05;
    c.body.position.y = Math.sin(t * 2.4 + p) * 0.02 + 0.02;
    c.body.rotation.y = Math.sin(t * 0.7 + p) * 0.16;
    c.headG.rotation.y = Math.sin(t * 0.9 + p) * 0.22;
    c.headG.rotation.x = Math.sin(t * 1.8 + p) * 0.05;
  } else if (mode === 'tablet') { // ATHENA cek jadwal
    c.armL.shoulder.rotation.x = -0.72; c.armL.elbow.rotation.x = -0.55;
    c.armR.shoulder.rotation.x = -0.62 + Math.sin(t * 2.1 + p) * 0.07;
    c.armR.elbow.rotation.x = -0.95 + Math.sin(t * 3.4 + p) * 0.14;
    c.legL.hip.rotation.x = 0.03; c.legR.hip.rotation.x = -0.03;
    c.body.position.y = Math.sin(t * 1.6 + p) * 0.012;
    c.headG.rotation.x = 0.34 + Math.sin(t * 0.8 + p) * 0.07;
    c.headG.rotation.y = Math.sin(t * 0.55 + p) * 0.14;
  } else { // idle hidup
    const br = Math.sin(t * 1.7 + p);
    c.body.position.y = br * 0.014;
    c.torso.scale.set(1 + br * 0.012, 1, 1 + br * 0.02);
    c.armL.shoulder.rotation.x = Math.sin(t * 1.7 + p) * 0.07;
    c.armR.shoulder.rotation.x = Math.sin(t * 1.7 + p + Math.PI) * 0.07;
    c.armL.elbow.rotation.x = -0.22; c.armR.elbow.rotation.x = -0.22;
    c.legL.hip.rotation.x *= 0.9; c.legR.hip.rotation.x *= 0.9;
    c.legL.knee.rotation.x *= 0.9; c.legR.knee.rotation.x *= 0.9;
    c.body.rotation.z *= 0.9;
    c.headG.rotation.y = Math.sin(t * 0.6 + p) * 0.2;
    c.headG.rotation.x = Math.sin(t * 1.1 + p) * 0.045;
  }
}

// ---------- kontrol: orbit, jalan WASD, joystick sentuh ----------
let camMode = 'follow'; // bawaan: kamera sesuai kontroler karakter
let yaw = 0.1, pitch = 0.3, dist = 7.6;
const ghostPos = new THREE.Vector3(0, 2.6, 9.5);
const camTarget = new THREE.Vector3(0, 1.6, -0.6);
const keys = {};
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

const joy = { x: 0, y: 0, active: false };
const joyEl = document.getElementById('joystick');
const knob = document.getElementById('joystick-knob');
function joyMove(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2);
  let dy = e.clientY - (r.top + r.height / 2);
  const len = Math.hypot(dx, dy), max = r.width / 2 - 8;
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  joy.x = dx / max; joy.y = dy / max;
}
joyEl.addEventListener('pointerdown', (e) => { joy.active = true; joyEl.setPointerCapture(e.pointerId); joyMove(e); });
joyEl.addEventListener('pointermove', (e) => { if (joy.active) joyMove(e); });
const joyEnd = () => { joy.active = false; joy.x = 0; joy.y = 0; knob.style.transform = 'translate(-50%,-50%)'; };
joyEl.addEventListener('pointerup', joyEnd);
joyEl.addEventListener('pointercancel', joyEnd);

const pointers = new Map();
let lastCamDrag = -10;
let pinchDist = 0;
canvas.addEventListener('pointerdown', (e) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) {
    yaw -= (e.clientX - prev.x) * 0.0052;
    lastCamDrag = clock.elapsedTime;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - prev.y) * 0.004, 0.06, 1.25);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist) dist = THREE.MathUtils.clamp(dist * (pinchDist / d), 4.5, 20);
    pinchDist = d;
  }
});
const dropPointer = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinchDist = 0; };
canvas.addEventListener('pointerup', dropPointer);
canvas.addEventListener('pointercancel', dropPointer);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  dist = THREE.MathUtils.clamp(dist + e.deltaY * 0.012, 4.5, 20);
}, { passive: false });

// ---------- tombol HUD ----------
const speech = document.getElementById('speech');
let speechTimer = 0;
function say(text, seconds = 4) {
  speech.textContent = text; speech.hidden = false;
  speechTimer = seconds; liam.talking = seconds;
}
document.getElementById('btn-light').addEventListener('click', () => {
  lightMode = lightMode === 'day' ? 'dusk' : 'day';
  document.getElementById('btn-light-label').textContent = lightMode === 'day' ? 'Senja' : 'Siang';
});
document.getElementById('btn-camera').addEventListener('click', () => {
  // Dua mode saja: kamera kontroler karakter (bawaan) dan Mode Hantu
  // (kamera terbang bebas tanpa menggerakkan karakter).
  camMode = camMode === 'follow' ? 'ghost' : 'follow';
  document.getElementById('btn-camera-label').textContent =
    camMode === 'follow' ? 'Mode Hantu' : 'Kamera LIAM';
  if (camMode === 'ghost') {
    ghostPos.copy(camera.position);
    say('Mode Hantu: kamera terbang bebas pakai joystick/WASD, Q/E naik-turun. Karakter LIAM diam.', 3.6);
  } else {
    dist = 7.6;
    say('Kamera kembali mengikuti LIAM.', 2.4);
  }
});
const LINES = [
  'Selamat datang di Studio Olympus Forge.',
  'Hari ini kita produksi The Daily Unlocked dan SeleVerse.',
  'APOLLO di panggung, ATHENA pegang jadwal. Gas produksi.',
];
let lineIdx = 0;
document.getElementById('btn-talk').addEventListener('click', () => {
  say(LINES[lineIdx % LINES.length], 4.2); lineIdx++;
});

const OUTFITS = {
  puffer: { top: 0x17171c, stripe: 0xffffff, pants: 0x141418, shoes: 0xf5f5f5 },
  putih:  { top: 0xf2ead8, stripe: 0xc99b3f, pants: 0x2a2419, shoes: 0xc99b3f },
  ungu:   { top: 0x2e1a4d, stripe: 0x9d7bff, pants: 0x17102a, shoes: 0xf5f5f5 },
};
document.querySelectorAll('#outfit button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#outfit button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const o = OUTFITS[btn.dataset.outfit];
    liam.topMat.color.setHex(o.top);
    liam.stripeMat.color.setHex(o.stripe);
    liam.pantsMat.color.setHex(o.pants);
    liam.shoeMat.color.setHex(o.shoes);
  });
});

// sapaan pembuka + APOLLO/ATHENA bicara bergantian halus
setTimeout(() => say('Selamat datang di Kota Olympus. Jalan-jalan, masuk gedung lewat pintu menyala.', 4.6), 900);
apollo.talking = 3; athena.talking = 0;


// ---------- dunia konten siap pakai + teleport ----------
// Kantor Studio adalah hub. Dari ring portal (atau tombol Teleport) LIAM
// pindah ke dunia yang sudah jadi asetnya, tinggal nonten di sana:
// Gunung, Hutan, Laut, Rumah Sakit (ruang jantung). Karakter final dari
// APOLLO nanti menggantikan karakter prosedural ini.
const ZONES = {
  studio: { center: new THREE.Vector3(0, 0, 0), label: 'Kantor Studio' },
  gunung: { center: new THREE.Vector3(560, 0, -84), label: 'Gunung Olympus' },
  hutan:  { center: new THREE.Vector3(470, 0, -32), label: 'Hutan' },
  laut:   { center: new THREE.Vector3(650, 0, 36), label: 'Laut & Pantai' },
  rs:     { center: new THREE.Vector3(320, 0, 0), label: 'Rumah Sakit · Jantung' },
};
let currentZone = 'studio';
const vel = new THREE.Vector2(); // kecepatan LIAM, dihaluskan (akselerasi/deselerasi)
const zoneCenter = new THREE.Vector3(0, 0, 0);
const animatedProps = [];
const portals = []; // {pos: Vector3, to: zoneKey}

function portalRing(x, y, z, to, color = 0xffd977) {
  const g = new THREE.Group();
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 12, 48),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, roughness: 0.3 }));
  ringMesh.position.y = 1.25; g.add(ringMesh);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.98, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
  disc.position.y = 1.25; g.add(disc);
  g.add(cyl(0.85, 1.0, 0.12, DARK, 0, 0.06, 0, 32));
  g.position.set(x, y, z);
  scene.add(g);
  animatedProps.push((t) => { ringMesh.rotation.z = t * 0.7; disc.material.opacity = 0.16 + Math.sin(t * 2.6) * 0.07; });
  portals.push({ pos: new THREE.Vector3(x, 0, z), to });
  return g;
}
function zoneSign(text, sub, x, y, z, color = '#ffd977') {
  const s = labelSprite(text, sub, color);
  s.scale.set(3.4, 1.06, 1); s.position.set(x, y, z);
  scene.add(s); return s;
}
function tree(x, z, s = 1, parent = scene) {
  const g = new THREE.Group();
  g.add(cyl(0.14, 0.2, 1.1, mat(0x5a3d22, 0.95), 0, 0.55, 0, 10));
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05 - i * 0.26, 1.5, 10), mat(0x1f6b3d, 0.9));
    cone.position.y = 1.5 + i * 0.78; cone.castShadow = true; g.add(cone);
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  parent.add(g); return g;
}
// seed tetap supaya dunia sama tiap dibuka (bisa diaudit)
let seed = 42;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// portal keluar di kantor (dinding depan)
portalRing(-9.6, 0, 7.9, 'gunung', 0x9fd8ff); zoneSign('GUNUNG', 'portal', -9.6, 3.0, 7.9, '#9fd8ff');
portalRing(-3.2, 0, 7.9, 'hutan', 0x7be495);  zoneSign('HUTAN', 'portal', -3.2, 3.0, 7.9, '#7be495');
portalRing(3.2, 0, 7.9, 'laut', 0x5ec8e6);    zoneSign('LAUT', 'portal', 3.2, 3.0, 7.9, '#5ec8e6');
portalRing(9.6, 0, 7.9, 'rs', 0xff8a8a);      zoneSign('RUMAH SAKIT', 'portal jantung', 9.6, 3.0, 7.9, '#ff8a8a');

// --- Gunung ---
{
  const c = ZONES.gunung.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const ground = cyl(17, 18, 0.4, mat(0x6d7a66, 1), 0, -0.2, 0, 44); g.add(ground);
  const peaks = [[-6, -9, 7.5, 11], [3.5, -11, 9, 14], [10, -7, 6, 9], [-12, -5, 5.5, 8]];
  for (const [x, z, r, h] of peaks) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(0x7d8590, 1));
    peak.position.set(x, h / 2, z); peak.castShadow = true; g.add(peak);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.34, 7), mat(0xffffff, 0.65));
    snow.position.set(x, h - h * 0.17, z); g.add(snow);
  }
  for (let i = 0; i < 16; i++) {
    const tx = -14 + rnd() * 28, tz = -3 + rnd() * 12;
    if (Math.hypot(tx, tz - 5.6) > 4) tree(tx, tz, 0.8 + rnd() * 0.7, g);
  }
  const flagPole = cyl(0.035, 0.035, 3.2, DARK, 0, 1.6, -2.5, 8); g.add(flagPole);
  const flag = box(1.25, 0.72, 0.03, mat(0xc99b3f, 0.7), 0.65, 2.8, -2.5); g.add(flag);
  animatedProps.push((t) => { flag.rotation.y = Math.sin(t * 2.4) * 0.22; });
  zoneSign('GUNUNG OLYMPUS', 'dunia konten', c.x, 5.4, c.z - 4, '#9fd8ff');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'kota');
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}
// --- Hutan ---
{
  const c = ZONES.hutan.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  g.add(cyl(17, 18, 0.4, mat(0x2c5d33, 1), 0, -0.2, 0, 44));
  for (let i = 0; i < 42; i++) {
    const a = rnd() * Math.PI * 2, r = 4.5 + rnd() * 12;
    const tx = Math.cos(a) * r, tz = Math.sin(a) * r - 1;
    if (Math.hypot(tx, tz - 5.6) > 4.2) tree(tx, tz, 0.9 + rnd() * 1.1, g);
  }
  const cabin = new THREE.Group(); cabin.position.set(-6.5, 0, -5); cabin.rotation.y = 0.5;
  cabin.add(box(3.4, 2.2, 2.8, mat(0x7a5230, 0.95), 0, 1.1, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.5, 4), mat(0x4a2f1a, 0.95));
  roof.position.y = 2.95; roof.rotation.y = Math.PI / 4; roof.castShadow = true; cabin.add(roof);
  cabin.add(box(0.8, 1.5, 0.08, mat(0x3a2412, 0.9), 0, 0.75, 1.44));
  const winGlow = box(0.7, 0.7, 0.06, new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 1.2 }), 1.0, 1.35, 1.44, false);
  cabin.add(winGlow); g.add(cabin);
  for (let i = 0; i < 14; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + rnd() * 0.4), mat(0x8a8f96, 1));
    rock.position.set(-13 + rnd() * 26, 0.22, -9 + rnd() * 17); rock.castShadow = true; g.add(rock);
  }
  zoneSign('HUTAN', 'dunia konten', c.x, 5.2, c.z - 4, '#7be495');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'kota');
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}
// --- Laut ---
{
  const c = ZONES.laut.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  g.add(cyl(17, 18, 0.4, mat(0xe6cf9e, 1), 0, -0.2, 0, 44));
  const water = new THREE.Mesh(new THREE.CircleGeometry(15.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x1a7fa8, roughness: 0.18, metalness: 0.35, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, -9); g.add(water);
  animatedProps.push((t) => { water.position.y = 0.06 + Math.sin(t * 1.3) * 0.045; });
  const boat = new THREE.Group(); boat.position.set(4.5, 0.25, -8); boat.rotation.y = -0.6;
  boat.add(box(2.6, 0.55, 1.05, mat(0x8a4a22, 0.85), 0, 0.28, 0));
  boat.add(cyl(0.04, 0.04, 2.6, mat(0x5a3d22, 0.9), 0, 1.6, 0, 8));
  const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 2.1), new THREE.Vector2(1.35, 0.25)]);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: 0xf5f1e6, side: THREE.DoubleSide, roughness: 0.8 }));
  sail.position.set(0.05, 0.75, 0); boat.add(sail); g.add(boat);
  animatedProps.push((t) => { boat.position.y = 0.25 + Math.sin(t * 1.3 + 1) * 0.09; boat.rotation.z = Math.sin(t * 1.1) * 0.045; });
  for (const [x, z] of [[-9, 3.5], [-11.5, -1], [10.5, 4], [12, -0.5]]) {
    const palm = new THREE.Group(); palm.position.set(x, 0, z);
    const trunk = cyl(0.13, 0.19, 3.4, mat(0x8a6a42, 0.95), 0, 1.7, 0, 10);
    trunk.rotation.z = 0.16; palm.add(trunk);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16, 2.1, 6), mat(0x2e9e57, 0.9));
      frond.position.set(0.55 + Math.cos(a) * 0.85, 3.55, Math.sin(a) * 0.85);
      frond.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15 - 0.3);
      palm.add(frond);
    }
    g.add(palm);
  }
  zoneSign('LAUT & PANTAI', 'dunia konten', c.x, 5.2, c.z - 4, '#5ec8e6');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'kota');
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}
// --- Rumah Sakit: ruang jantung ---
{
  const c = ZONES.rs.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const tileTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#eef3f6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b9cbd6'; ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo((w / 4) * i, 0); ctx.lineTo((w / 4) * i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (h / 4) * i); ctx.lineTo(w, (h / 4) * i); ctx.stroke();
    }
  });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(4, 3);
  const rsFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 17),
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35 }));
  rsFloor.rotation.x = -Math.PI / 2; rsFloor.receiveShadow = true; g.add(rsFloor);
  const rsWall = mat(0xdfeaf0, 0.92);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(24, 6), rsWall);
  back.position.set(0, 3, -8.5); g.add(back);
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(17, 6), rsWall);
    sideWall.position.set(12 * side, 3, 0); sideWall.rotation.y = -Math.PI / 2 * side; g.add(sideWall);
  }
  // tanda palang merah
  const crossTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d92b2b';
    ctx.fillRect(w / 2 - 55, 90, 110, h - 180);
    ctx.fillRect(90, h / 2 - 55, w - 180, 110);
  });
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshStandardMaterial({ map: crossTex, emissive: 0xffffff, emissiveMap: crossTex, emissiveIntensity: 0.35 }));
  cross.position.set(-8.6, 4.1, -8.42); g.add(cross);
  // monitor ECG
  const ecgTex = canvasTexture(900, 520, (ctx, w, h) => {
    ctx.fillStyle = '#06121c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2bff88'; ctx.lineWidth = 7; ctx.beginPath();
    let x = 30; ctx.moveTo(x, h / 2);
    for (let beat = 0; beat < 3; beat++) {
      x += 90; ctx.lineTo(x, h / 2); x += 35; ctx.lineTo(x, h / 2 - 55);
      x += 40; ctx.lineTo(x, h / 2 + 85); x += 35; ctx.lineTo(x, h / 2 - 175);
      x += 40; ctx.lineTo(x, h / 2 + 40); x += 45; ctx.lineTo(x, h / 2);
    }
    ctx.stroke();
    ctx.fillStyle = '#2bff88'; ctx.font = '800 64px system-ui, sans-serif';
    ctx.fillText('72 BPM', 48, 96);
  });
  const ecg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.96),
    new THREE.MeshStandardMaterial({ map: ecgTex, emissive: 0xffffff, emissiveMap: ecgTex, emissiveIntensity: 0.9 }));
  ecg.position.set(5.6, 3.3, -8.42); g.add(ecg);
  // ranjang pasien
  const bed = new THREE.Group(); bed.position.set(-6.8, 0, -3.4); bed.rotation.y = 0.25;
  bed.add(box(1.15, 0.22, 2.7, mat(0xffffff, 0.85), 0, 0.78, 0));
  bed.add(box(1.15, 0.14, 1.7, mat(0x7fc4de, 0.9), 0, 0.92, 0.42));
  bed.add(box(0.85, 0.16, 0.55, mat(0xffffff, 0.9), 0, 0.95, -1.0));
  bed.add(box(1.0, 0.7, 2.4, mat(0x9fb6c4, 0.6, 0.4), 0, 0.38, 0));
  g.add(bed);
  // jantung 3D besar berdenyut di tengah (subjek explainer)
  const heart = new THREE.Group(); heart.position.set(0.6, 0, -3.2); g.add(heart);
  heart.add(cyl(1.05, 1.25, 0.5, mat(0x24365e, 0.6), 0, 0.25, 0, 32));
  const heartBody = new THREE.Group(); heartBody.position.y = 1.85; heart.add(heartBody);
  const heartMat = mat(0xc22030, 0.42, 0.08);
  const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), heartMat);
  lobeL.position.set(-0.42, 0.42, 0); lobeL.castShadow = true;
  const lobeR = lobeL.clone(); lobeR.position.x = 0.42;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.55, 24), heartMat);
  tip.rotation.x = Math.PI; tip.rotation.z = 0.22; tip.position.set(0.08, -0.42, 0); tip.castShadow = true;
  const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 12, 24, Math.PI), mat(0xa01828, 0.5));
  aorta.position.set(-0.1, 0.95, 0);
  heartBody.add(lobeL, lobeR, tip, aorta);
  animatedProps.push((t) => {
    const beat = 1 + Math.max(0, Math.sin(t * 4.4)) ** 3 * 0.13;
    heartBody.scale.setScalar(beat);
    heartBody.rotation.y = Math.sin(t * 0.55) * 0.4;
  });
  zoneSign('JANTUNG', 'subjek explainer', c.x + 0.6, 4.6, c.z - 3.2, '#ff8a8a');
  zoneSign('RUMAH SAKIT', 'dunia konten', c.x, 5.6, c.z - 6, '#ff8a8a');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'studio', 0xff8a8a);
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}

let portalCooldown = 0;
function teleport(to) {
  if (!ZONES[to] || to === currentZone) return;
  currentZone = to;
  zoneCenter.copy(ZONES[to].center);
  liam.root.position.set(zoneCenter.x, 0, zoneCenter.z + (to === 'studio' ? 2.6 : to === 'kota' ? 14 : 5.6));
  liam.root.rotation.y = Math.PI; // menghadap -Z, searah pandangan kamera
  vel.set(0, 0);
  camTarget.set(liam.root.position.x, 1.6, liam.root.position.z);
  yaw = 0.1; pitch = 0.3; dist = to === 'kota' ? 9.5 : 7.6;
  ghostPos.set(zoneCenter.x, 2.6, zoneCenter.z + 9.5);
  portalCooldown = 2.5;
  document.querySelectorAll('#teleport button').forEach((b) =>
    b.classList.toggle('active', b.dataset.zone === to));
  say(`Teleport: ${ZONES[to].label}. Dunia ini sudah jadi, tinggal nonten di sini.`, 3.6);
}
document.querySelectorAll('#teleport button').forEach((btn) => {
  btn.addEventListener('click', () => teleport(btn.dataset.zone));
});


// ---------- Pusat Kontrol kantor + Perpustakaan Aset ----------
// Gedung/kantor adalah pusat kontrol semua dunia. Aset dikumpulkan sekali
// di perpustakaan (assets/manifest.json), lalu APOLLO tinggal memunculkan
// aset yang dibutuhkan di dunia mana pun, tanpa render ulang dunia:
// bahas jantung tinggal tambah jantung, alat lain sudah tersedia.
{
  const control = new THREE.Group();
  control.position.set(-8.7, 0, 4.6); control.rotation.y = 0.85;
  scene.add(control);
  control.add(box(3.6, 0.1, 1.1, mat(0x1d1d27, 0.5, 0.3), 0, 0.82, 0));
  control.add(box(3.4, 0.78, 0.9, mat(0x14141c, 0.7), 0, 0.4, 0));
  const zonesTex = canvasTexture(1200, 560, (g, w, h) => {
    g.fillStyle = '#0a1220'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd977'; g.font = '800 62px system-ui, sans-serif'; g.textAlign = 'left';
    g.fillText('PUSAT KONTROL OLF', 44, 92);
    g.font = '600 46px system-ui, sans-serif';
    const rows = [['Kantor Studio', '#ffd977'], ['Gunung · Hutan · Laut', '#7be495'],
      ['Rumah Sakit · Rumah', '#ff8a8a'], ['Perpustakaan Aset', '#9fd8ff']];
    rows.forEach(([txt, col], i) => {
      g.fillStyle = col; g.beginPath(); g.arc(70, 185 + i * 88, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f5f1e6'; g.fillText(txt, 115, 202 + i * 88);
    });
  });
  const bigScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.63),
    new THREE.MeshStandardMaterial({ map: zonesTex, emissive: 0xffffff, emissiveMap: zonesTex, emissiveIntensity: 0.85 }));
  bigScreen.position.set(0, 2.15, -0.55); control.add(bigScreen);
  control.add(box(3.66, 1.79, 0.07, DARK, 0, 2.15, -0.6));
  control.add(box(1.1, 0.05, 0.38, DARK, -0.7, 0.9, 0.15));
  control.add(box(1.1, 0.05, 0.38, DARK, 0.75, 0.9, 0.15));
  const sign = labelSprite('PUSAT KONTROL', 'gedung kantor OLF', '#ffd977');
  sign.scale.set(2.6, 0.81, 1); sign.position.set(0, 3.55, -0.4);
  control.add(sign);
}

// --- dunia Rumah ---
ZONES.rumah = { center: new THREE.Vector3(560, 0, 86), label: 'Rumah' };
{
  const c = ZONES.rumah.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  g.add(cyl(17, 18, 0.4, mat(0x4a7a45, 1), 0, -0.2, 0, 44));
  const house = new THREE.Group(); house.position.set(0, 0, -4.6); g.add(house);
  house.add(box(9.5, 3.6, 6.5, mat(0xf0e6d2, 0.9), 0, 1.8, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.4, 2.7, 4), mat(0x8a3b2a, 0.9));
  roof.position.y = 4.95; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.72; roof.castShadow = true;
  house.add(roof);
  house.add(box(1.25, 2.5, 0.12, mat(0x5a3d22, 0.85), 0, 1.25, 3.3));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), GOLD);
  knob.position.set(0.42, 1.25, 3.42); house.add(knob);
  for (const x of [-3.1, 3.1]) {
    const win = box(1.7, 1.5, 0.1, new THREE.MeshStandardMaterial({ color: 0xbfe3f2, emissive: 0x9fd8ff, emissiveIntensity: 0.35 }), x, 2.1, 3.3, false);
    house.add(win, box(1.86, 0.1, 0.12, GOLD, x, 2.9, 3.32, false));
  }
  g.add(box(2.0, 0.07, 5.4, mat(0xd8c9a8, 1), 0, 0.035, 2.2));
  tree(-8.5, 2.5, 1.15, g); tree(8.8, 1.5, 1.0, g); tree(-10.5, -4, 1.3, g); tree(10.8, -4.5, 1.25, g);
  for (let i = 0; i < 18; i++) {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8),
      mat([0xff6b9d, 0xffd977, 0xff8a5e, 0xc9b8ff][i % 4], 0.7));
    flower.position.set(-7 + rnd() * 14, 0.18, 0.5 + rnd() * 6.5);
    g.add(flower);
  }
  const bench = new THREE.Group(); bench.position.set(4.6, 0, 3.4); bench.rotation.y = -0.4;
  bench.add(box(2.0, 0.1, 0.55, mat(0x7a5230, 0.9), 0, 0.48, 0));
  bench.add(box(2.0, 0.55, 0.09, mat(0x7a5230, 0.9), 0, 0.85, -0.26));
  bench.add(box(0.1, 0.48, 0.5, DARK, -0.85, 0.24, 0), box(0.1, 0.48, 0.5, DARK, 0.85, 0.24, 0));
  g.add(bench);
  zoneSign('RUMAH', 'dunia konten', c.x, 7.3, c.z - 4.6, '#ffd9a0');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'studio', 0xffd9a0);
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}

// --- perpustakaan aset: builder prosedural yang bisa dimunculkan di mana saja ---
function buildHeart(scale = 0.62) {
  const g = new THREE.Group();
  const heartMat = mat(0xc22030, 0.42, 0.08);
  const body = new THREE.Group(); body.position.y = 1.15; g.add(body);
  const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), heartMat);
  lobeL.position.set(-0.42, 0.42, 0); lobeL.castShadow = true;
  const lobeR = lobeL.clone(); lobeR.position.x = 0.42;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.55, 24), heartMat);
  tip.rotation.x = Math.PI; tip.rotation.z = 0.22; tip.position.set(0.08, -0.42, 0); tip.castShadow = true;
  const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 12, 24, Math.PI), mat(0xa01828, 0.5));
  aorta.position.set(-0.1, 0.95, 0);
  body.add(lobeL, lobeR, tip, aorta);
  g.add(cyl(0.8, 0.95, 0.4, mat(0x24365e, 0.6), 0, 0.2, 0, 28));
  animatedProps.push((t) => {
    if (!g.parent) return;
    body.scale.setScalar(1 + Math.max(0, Math.sin(t * 4.4)) ** 3 * 0.13);
  });
  g.scale.setScalar(scale);
  return g;
}
const ASSET_BUILDERS = {
  jantung: () => buildHeart(0.85),
  pohon: () => { const g = new THREE.Group(); tree(0, 0, 1.0, g); return g; },
  batu: () => {
    const g = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65), mat(0x8a8f96, 1));
    rock.position.y = 0.5; rock.castShadow = true; g.add(rock); return g;
  },
  kursi: () => chair(0, 0, 0),
  mic: () => { const g = new THREE.Group(); const m = mic(0, 0, 0); m.position.y = 0; g.add(m); g.add(cyl(0.3, 0.38, 0.06, DARK, 0, 0.03, 0, 18)); return g; },
  bendera: () => {
    const g = new THREE.Group();
    g.add(cyl(0.035, 0.035, 3.0, DARK, 0, 1.5, 0, 8));
    const flag = box(1.25, 0.72, 0.03, mat(0xc99b3f, 0.7), 0.65, 2.6, 0); g.add(flag);
    animatedProps.push((t) => { if (g.parent) flag.rotation.y = Math.sin(t * 2.4) * 0.22; });
    return g;
  },
  tanaman: () => plant(0, 0, 1),
  sofa: () => {
    const g = new THREE.Group();
    g.add(box(2.3, 0.55, 0.95, mat(0x35507a, 0.9), 0, 0.45, 0));
    g.add(box(2.3, 0.85, 0.24, mat(0x35507a, 0.9), 0, 0.95, -0.38));
    g.add(box(0.28, 0.75, 0.95, mat(0x2c4468, 0.9), -1.12, 0.68, 0));
    g.add(box(0.28, 0.75, 0.95, mat(0x2c4468, 0.9), 1.12, 0.68, 0));
    return g;
  },
};
let spawnedCount = 0;
function spawnAsset(key) {
  const builder = ASSET_BUILDERS[key];
  if (!builder) return;
  const asset = builder();
  const angle = liam.root.rotation.y;
  asset.position.set(
    liam.root.position.x + Math.sin(angle) * 2.3,
    0,
    liam.root.position.z + Math.cos(angle) * 2.3,
  );
  asset.rotation.y = angle + Math.PI;
  scene.add(asset);
  spawnedCount++;
  say(`Aset "${key}" ditambahkan di ${ZONES[currentZone].label}. Tinggal nonten, dunia tidak di-render ulang.`, 3.4);
}
document.querySelectorAll('#assets button[data-asset]').forEach((btn) => {
  btn.addEventListener('click', () => spawnAsset(btn.dataset.asset));
});
const assetsPanel = document.getElementById('assets');
document.getElementById('btn-assets').addEventListener('click', () => {
  assetsPanel.hidden = !assetsPanel.hidden;
});


// --- Toko 3D OLForge Studio (publik, beda dengan studio OLF yang privat) ---
ZONES.toko = { center: new THREE.Vector3(760, 0, 0), label: 'Toko 3D OLForge Studio' };
{
  const c = ZONES.toko.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const shopFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 17), mat(0x17171f, 0.4, 0.25));
  shopFloor.rotation.x = -Math.PI / 2; shopFloor.receiveShadow = true; g.add(shopFloor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(24, 6.4), mat(0xf2ecdc, 0.92));
  back.position.set(0, 3.2, -8.5); g.add(back);
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(17, 6.4), mat(0xe6dcc4, 0.92));
    sideWall.position.set(12 * side, 3.2, 0); sideWall.rotation.y = -Math.PI / 2 * side; g.add(sideWall);
  }
  const signTex = canvasTexture(2048, 430, (ctx, w, h) => {
    ctx.fillStyle = '#101018'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c99b3f'; ctx.lineWidth = 6; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e9c766';
    ctx.font = '800 150px Georgia, serif'; ctx.fillText('OLForge STUDIO', w / 2, 200);
    ctx.fillStyle = '#f5f1e6'; ctx.font = '600 56px Georgia, serif';
    ctx.fillText('T O K O   3 D', w / 2, 318);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.3),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.4 }));
  sign.position.set(0, 4.9, -8.42); g.add(sign);
  // etalase produk per kategori jasa OLForge, tanpa harga karangan
  const products = [
    ['EXCEL', 'Stok Toko Kecil', 0x1f7a4d, -8.4],
    ['KATALOG', 'Katalog produk', 0x24365e, -4.2],
    ['WEBSITE', 'Website usaha', 0x7a1f2b, 0],
    ['TEMPLATE', 'Template pakai ulang', 0x5a3a7a, 4.2],
    ['SOSMED', 'Konten sosmed', 0xa85a18, 8.4],
  ];
  for (const [cat, name, color, x] of products) {
    const stand = new THREE.Group(); stand.position.set(x, 0, -4.6); g.add(stand);
    stand.add(cyl(0.85, 1.0, 0.95, mat(0x1d1d27, 0.55, 0.3), 0, 0.48, 0, 28));
    const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 1.3 }));
    ringTop.rotation.x = Math.PI / 2; ringTop.position.y = 0.97; stand.add(ringTop);
    const item = box(0.95, 1.25, 0.14, mat(color, 0.55, 0.15), 0, 1.75, 0);
    item.rotation.y = 0.35; stand.add(item);
    const itemFace = box(0.78, 1.05, 0.03, mat(0xf5f1e6, 0.7), 0.1, 1.75, 0.09, false);
    itemFace.rotation.y = 0.35; stand.add(itemFace);
    animatedProps.push((t) => { item.rotation.y = 0.35 + Math.sin(t * 0.9 + x) * 0.28; item.position.y = 1.75 + Math.sin(t * 1.6 + x) * 0.06; });
    const lbl = labelSprite(cat, name, '#ffd977');
    lbl.scale.set(2.15, 0.67, 1); lbl.position.set(x, 3.15, -4.6); g.add(lbl);
  }
  // meja kasir
  const counter = new THREE.Group(); counter.position.set(0, 0, 1.8); g.add(counter);
  counter.add(box(4.6, 1.05, 1.1, mat(0x14141c, 0.6, 0.25), 0, 0.53, 0));
  counter.add(box(4.8, 0.09, 1.25, GOLD, 0, 1.1, 0));
  const kasir = labelSprite('KASIR', 'checkout menyusul', '#ffd977');
  kasir.scale.set(2.2, 0.69, 1); kasir.position.set(0, 2.15, 1.8); g.add(kasir);
  const note = labelSprite('Harga & checkout', 'menunggu keputusan LIAM', '#9fd8ff');
  note.scale.set(3.1, 0.97, 1); note.position.set(0, 3.5, 1.8); g.add(note);
  plant(c.x - 10.6, c.z + 5.5, 1.1); plant(c.x + 10.6, c.z + 5.5, 1.1);
  zoneSign('TOKO 3D', 'publik untuk pembeli', c.x, 6.9, c.z - 6, '#ffd977');
  portalRing(c.x + 8.6, 0, c.z + 6.2, 'kota');
  zoneSign('KOTA', 'portal pulang', c.x + 8.6, 3.0, c.z + 6.2);
}


// --- Kota Olympus: dunia terbuka ala GTA ---
// Jalan aspal, trotoar, gedung-gedung. Pintu menyala bisa dimasuki:
// Kantor Studio, Toko 3D, Rumah Sakit, Rumah. Gedung lain dekorasi kota.
ZONES.kota = { center: new THREE.Vector3(560, 0, 0), label: 'Kota Olympus' };
{
  const c = ZONES.kota.center, g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(96, 96), mat(0x4a5a48, 1));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; g.add(ground);
  // Jalan Yunani kuno (Panathenaic Way / Marble Street Ephesus): lempeng
  // marmer persegi besar, alur roda kereta, kerb batu di tepi. Bukan aspal.
  const pavingTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfc4a8'; ctx.fillRect(0, 0, w, h);
    const rows = 4, cols = 3;
    for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
      const shade = 196 + Math.floor(rnd() * 34);
      ctx.fillStyle = `rgb(${shade},${shade - 12},${shade - 44})`;
      const off = r % 2 ? w / cols / 2 : 0;
      ctx.fillRect(((col * w / cols + off) % w) + 3, r * h / rows + 3, w / cols - 6, h / rows - 6);
      ctx.strokeStyle = 'rgba(120,104,74,.55)'; ctx.lineWidth = 2;
      for (let v = 0; v < 4; v++) {
        ctx.beginPath();
        const vx = col * w / cols + rnd() * w / cols, vy = r * h / rows + rnd() * h / rows;
        ctx.moveTo(vx, vy); ctx.lineTo(vx + 30 - rnd() * 60, vy + 22 - rnd() * 44); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(90,76,52,.5)';
    ctx.fillRect(w * 0.30, 0, 9, h); ctx.fillRect(w * 0.66, 0, 9, h); // alur roda kereta
  });
  pavingTex.wrapS = pavingTex.wrapT = THREE.RepeatWrapping; pavingTex.repeat.set(3, 30);
  const asphalt = new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.82 });
  const sidewalk = mat(0xd8cfb8, 1), lineMat = mat(0xe9c766, 0.8);
  // jalan silang utama + jalan melingkar blok
  for (const [w, d, x, z] of [[9, 96, 0, 0], [96, 9, 0, 0], [7, 96, -24, 0], [7, 96, 24, 0], [96, 7, 0, -24], [96, 7, 0, 24]]) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asphalt);
    road.rotation.x = -Math.PI / 2; road.position.set(x, 0.01, z); road.receiveShadow = true; g.add(road);
  }
  for (let i = -44; i <= 44; i += 4) {
    if (Math.abs(i) > 6) {
      g.add(box(0.28, 0.03, 2.0, lineMat, 0, 0.03, i, false));
      g.add(box(2.0, 0.03, 0.28, lineMat, i, 0.03, 0, false));
    }
  }
  // zebra cross di persimpangan tengah
  for (let i = -3; i <= 3; i++) {
    g.add(box(0.7, 0.03, 2.6, lineMat, i * 1.15, 0.03, 6.2, false));
    g.add(box(0.7, 0.03, 2.6, lineMat, i * 1.15, 0.03, -6.2, false));
    g.add(box(2.6, 0.03, 0.7, lineMat, 6.2, 0.03, i * 1.15, false));
    g.add(box(2.6, 0.03, 0.7, lineMat, -6.2, 0.03, i * 1.15, false));
  }
  const winTex = canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#00000000'; ctx.clearRect(0, 0, w, h);
    for (let r = 0; r < 12; r++) for (let col = 0; col < 5; col++) {
      ctx.fillStyle = rnd() > 0.45 ? '#ffe9a8' : '#5a6b7a';
      ctx.fillRect(18 + col * 46, 20 + r * 40, 30, 24);
    }
  });
  function building(x, z, w, d, h, color, name, sub, enterTo, district = 'olympus') {
    const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    b.add(box(w + 1.6, 0.18, d + 1.6, sidewalk, 0, 0.09, 0));
    const tower = box(w, h, d, mat(color, 0.85), 0, h / 2, 0); b.add(tower);
    const wins = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.92),
      new THREE.MeshStandardMaterial({ map: winTex, transparent: true, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.35 }));
    wins.position.set(0, h / 2, d / 2 + 0.03); b.add(wins);
    b.add(box(w + 0.5, 0.4, d + 0.5, mat(district === 'tartarus' ? 0x17101f : 0x8a6a2a, 0.8), 0, h + 0.2, 0));
    if (district === 'olympus') {
      // kolom Yunani marmer + lis emas di muka gedung
      for (let i = -2; i <= 2; i++) {
        const col = cyl(0.34, 0.4, Math.min(h, 7), mat(0xf2ead8, 0.7), i * (w / 5), Math.min(h, 7) / 2, d / 2 + 0.85, 12);
        b.add(col);
        b.add(box(0.95, 0.32, 0.95, GOLD, i * (w / 5), Math.min(h, 7) + 0.16, d / 2 + 0.85, false));
      }
      const ped = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 1.5, 4), mat(0xf2ead8, 0.75));
      ped.position.set(0, Math.min(h, 7) + 1.05, d / 2 + 0.85); ped.rotation.y = Math.PI / 4; ped.scale.z = 0.32; ped.castShadow = true; b.add(ped);
    } else if (district === 'asgard') {
      // menara runcing emas Asgardian
      for (const sx of [-1, 1]) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 8),
          new THREE.MeshStandardMaterial({ color: 0xc99b3f, roughness: 0.35, metalness: 0.65 }));
        spire.position.set(sx * (w / 2 - 0.8), h + 2.3, 0); spire.castShadow = true; b.add(spire);
        b.add(cyl(0.75, 0.9, 1.6, mat(0xe8dcc0, 0.8), sx * (w / 2 - 0.8), h + 0.4, 0, 10));
      }
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 1.1 }));
      orb.position.set(0, h + 1.15, 0); b.add(orb);
    } else if (district === 'tartarus') {
      // batu hitam ungu + retakan lava menyala
      for (let i = 0; i < 5; i++) {
        const crack = box(0.16, h * (0.35 + rnd() * 0.4), 0.06,
          new THREE.MeshStandardMaterial({ color: 0xff5a2a, emissive: 0xff3d00, emissiveIntensity: 1.6 }),
          -w / 2 + 1 + rnd() * (w - 2), h * 0.35, d / 2 + 0.06, false);
        crack.rotation.z = (rnd() - 0.5) * 0.5; b.add(crack);
      }
      for (const sx of [-1, 1]) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.2, 6), mat(0x241631, 0.9));
        spike.position.set(sx * (w / 2 - 0.5), h + 1.4, 0); spike.castShadow = true; b.add(spike);
      }
    }
    if (name) {
      const lbl = labelSprite(name, sub, '#ffd977');
      lbl.scale.set(4.6, 1.44, 1); lbl.position.set(x, h + 1.7, z); scene.add(lbl);
    }
    if (enterTo) {
      const door = box(1.7, 2.7, 0.14, new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 0.9 }), 0, 1.35, d / 2 + 0.08, false);
      b.add(door);
      b.add(box(2.5, 0.28, 1.1, GOLD, 0, 2.95, d / 2 + 0.5, false));
      const masuk = labelSprite('MASUK', sub, '#7be495');
      masuk.scale.set(2.0, 0.63, 1); masuk.position.set(c.x + x, 3.7, c.z + z + d / 2 + 0.6); scene.add(masuk);
      portals.push({ pos: new THREE.Vector3(c.x + x, 0, c.z + z + d / 2 + 1.0), to: enterTo });
    }
    return b;
  }
  building(-13, -13, 11, 9, 15, 0xf2ead8, 'OLYMPUS FORGE', 'istana kantor studio · masuk', 'studio', 'olympus');
  building(13, -13, 11, 9, 10, 0xe8dcc0, 'OLForge STUDIO', 'toko 3D Asgard · masuk', 'toko', 'asgard');
  building(-13, 13, 11, 9, 8, 0xe8ecef, 'RUMAH SAKIT', 'ruang jantung · masuk', 'rs', 'olympus');
  building(13, 13, 9, 8, 5.5, 0xf0e6d2, 'RUMAH LIAM', 'Asgard · masuk', 'rumah', 'asgard');
  building(-36, -13, 10, 9, 19, 0x241631, '', '', null, 'tartarus');
  building(36, -13, 10, 9, 13, 0xe8dcc0, '', '', null, 'asgard');
  building(-36, 13, 10, 9, 11, 0x1d1428, '', '', null, 'tartarus');
  building(36, 13, 10, 9, 17, 0xf2ead8, '', '', null, 'asgard');
  building(-13, -36, 11, 9, 12, 0xf2ead8, '', '', null, 'olympus');
  building(13, -36, 11, 9, 20, 0xe8dcc0, '', '', null, 'asgard');
  building(-13, 36, 11, 9, 9, 0x241631, '', '', null, 'tartarus');
  building(13, 36, 11, 9, 14, 0xf2ead8, '', '', null, 'olympus');
  // lampu jalan + pohon kota + mobil parkir sederhana
  for (const [x, z] of [[-5.6, -14], [5.6, -14], [-5.6, 14], [5.6, 14], [-14, -5.6], [14, -5.6], [-14, 5.6], [14, 5.6], [-5.6, -32], [5.6, 32], [-32, 5.6], [32, -5.6]]) {
    const lamp = new THREE.Group(); lamp.position.set(x, 0, z); g.add(lamp);
    lamp.add(cyl(0.06, 0.08, 3.6, DARK, 0, 1.8, 0, 8));
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: 0xffa63f, emissive: 0xff7a1a, emissiveIntensity: 2.0, transparent: true, opacity: 0.92 }));
    flame.position.y = 3.95; lamp.add(flame);
    lamp.add(cyl(0.3, 0.18, 0.22, GOLD, 0, 3.62, 0, 10));
    animatedProps.push((t) => { const f = 1 + Math.sin(t * 9 + x * 3 + z) * 0.16; flame.scale.set(f, 1 + Math.sin(t * 11 + z * 2) * 0.2, f); });
  }
  for (const [x, z] of [[-7, -20], [7, -20], [-7, 20], [7, 20], [-20, -7], [20, -7], [-20, 7], [20, 7], [-7, -36], [7, 36]]) tree(x, z, 0.85, g);
  // kereta kuda kerajaan parkir di tepi jalan marmer
  [[3.4, -18, 0], [-3.4, 18, Math.PI], [18, 3.4, Math.PI / 2], [-18, -3.4, -Math.PI / 2]].forEach(([x, z, ry]) => {
    const cart = new THREE.Group(); cart.position.set(x, 0, z); cart.rotation.y = ry; g.add(cart);
    cart.add(box(1.7, 0.5, 2.4, mat(0x7a5230, 0.9), 0, 0.95, 0));
    cart.add(box(1.85, 0.16, 2.55, GOLD, 0, 1.28, 0, false));
    cart.add(box(1.5, 0.55, 0.14, mat(0x5a3a7a, 0.85), 0, 1.45, -1.12));
    for (const sx of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 20), mat(0x4a2f1a, 0.9));
      wheel.position.set(sx * 0.95, 0.62, 0.2); wheel.rotation.y = Math.PI / 2; wheel.castShadow = true; cart.add(wheel);
      const shaft = cyl(0.045, 0.045, 2.2, mat(0x5a3d22, 0.9), sx * 0.55, 0.85, 2.1, 8);
      shaft.rotation.x = Math.PI / 2 - 0.18; cart.add(shaft);
    }
  });
  // gerbang distrik: Bifrost Asgard di timur, gerbang Tartarus di barat,
  // kuil Olympus di plaza tengah
  const rainbow = [0xff4d4d, 0xff9a3d, 0xffd93d, 0x5ad65a, 0x3da6ff, 0x9d5aff];
  rainbow.forEach((col, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(7.5 - i * 0.42, 0.21, 8, 40, Math.PI),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, roughness: 0.4 }));
    arc.position.set(24, 0.2, 0); arc.rotation.y = Math.PI / 2; g.add(arc);
  });
  zoneSign('ASGARD', 'distrik emas · Bifrost', c.x + 24, 9.6, c.z, '#ffd977');
  for (const sz of [-1, 1]) {
    const pillar = box(1.3, 8.5, 1.3, mat(0x1d1428, 0.9), -24, 4.25, sz * 4.6); g.add(pillar);
    const pflame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 10),
      new THREE.MeshStandardMaterial({ color: 0x9d5aff, emissive: 0x7a2aff, emissiveIntensity: 2.0, transparent: true, opacity: 0.92 }));
    pflame.position.set(-24, 9.4, sz * 4.6); g.add(pflame);
    animatedProps.push((t) => { pflame.scale.y = 1 + Math.sin(t * 8 + sz * 2) * 0.22; });
  }
  g.add(box(1.1, 1.0, 10.6, mat(0x241631, 0.9), -24, 8.9, 0));
  zoneSign('TARTARUS', 'distrik gelap · lava ungu', c.x - 24, 11.2, c.z, '#c99aff');
  for (const [qx, qz] of [[-6.8, -6.8], [6.8, -6.8], [-6.8, 6.8], [6.8, 6.8]]) {
    g.add(cyl(0.42, 0.5, 5.6, mat(0xf2ead8, 0.7), qx, 2.8, qz, 14));
    g.add(box(1.15, 0.36, 1.15, GOLD, qx, 5.78, qz, false));
    g.add(box(1.15, 0.36, 1.15, mat(0xd8cfb8, 0.8), qx, 0.18, qz, false));
  }
  const plazaRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.09, 10, 56),
    new THREE.MeshStandardMaterial({ color: 0xffd977, emissive: 0xffb63f, emissiveIntensity: 1.2 }));
  plazaRing.rotation.x = Math.PI / 2; plazaRing.position.y = 0.06; g.add(plazaRing);
  // tanah penghubung satu dunia: kota, gunung, hutan, laut, rumah terlihat
  // dan bisa dicapai jalan kaki dari jalan kota
  const land = new THREE.Mesh(new THREE.PlaneGeometry(360, 300), mat(0x4a6a44, 1));
  land.rotation.x = -Math.PI / 2; land.position.set(0, -0.06, 0); land.receiveShadow = true; g.add(land);
  const linkRoad = (w, d, x, z, ry = 0) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asphalt);
    r.rotation.x = -Math.PI / 2; r.rotation.z = ry; r.position.set(x, 0.015, z); r.receiveShadow = true; g.add(r);
  };
  linkRoad(8, 62, 0, -62);          // ke Gunung Olympus (utara)
  linkRoad(8, 62, 0, 62);           // ke Rumah (selatan)
  linkRoad(64, 8, -72, -32);        // ke Hutan (barat)
  linkRoad(64, 8, 72, 36);          // ke Laut (timur)
  linkRoad(8, 34, -40, -16); linkRoad(8, 38, 40, 18);
  // jalan distrik Asgard: jembatan emas Bifrost, bukan aspal
  const bifrostRoad = new THREE.Mesh(new THREE.PlaneGeometry(30, 8.6),
    new THREE.MeshStandardMaterial({ color: 0xc99b3f, roughness: 0.3, metalness: 0.55, emissive: 0x8a5a10, emissiveIntensity: 0.35 }));
  bifrostRoad.rotation.x = -Math.PI / 2; bifrostRoad.position.set(33, 0.04, 0); g.add(bifrostRoad);
  rainbow.forEach((col, i) => {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.85),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, transparent: true, opacity: 0.75 }));
    stripe.rotation.x = -Math.PI / 2; stripe.position.set(33, 0.055, -3.2 + i * 1.28); g.add(stripe);
  });
  // jalan distrik Tartarus: obsidian hitam retak lava
  const obsidian = new THREE.Mesh(new THREE.PlaneGeometry(30, 8.6), mat(0x17101f, 0.55, 0.2));
  obsidian.rotation.x = -Math.PI / 2; obsidian.position.set(-33, 0.04, 0); g.add(obsidian);
  for (let i = 0; i < 16; i++) {
    const lava = box(1.6 + rnd() * 2.6, 0.03, 0.16,
      new THREE.MeshStandardMaterial({ color: 0xff5a2a, emissive: 0xff3d00, emissiveIntensity: 1.7 }),
      -46 + rnd() * 26, 0.06, -3.6 + rnd() * 7.2, false);
    lava.rotation.y = rnd() * Math.PI; g.add(lava);
  }
  zoneSign('OLYMPUS', 'plaza kerajaan Olympus Forge', c.x, 8.2, c.z - 9);
  zoneSign('KOTA OLYMPUS', 'kerajaan Olympus · Asgard · Tartarus', c.x, 10.5, c.z - 18);
}

// ---------- karakter LIAM v3 dari APOLLO (uji loader, belum final) ----------
// File assets/models/karakter-liam.glb kiriman APOLLO, status menunggu
// penilaian LIAM. Varian outfit yang tumpang tindih di file (Hoodie/Polo,
// Jeans/Kargo, Sepatu Hitam/Merah, banyak mulut) ditampilkan satu set sesuai
// character sheet atas ACC APOLLO: Polo putih OLFORGE STUDIO + Jeans gelap +
// Sepatu Merah Putih + mulut senyum. Hoodie, Kargo, Sepatu Hitam jadi varian
// modular saja. Tanpa skin/animasi bawaan,
// gerak jalan diputar dari node sendi bernama (Bahu, Siku, PangkalPaha, Lutut).
let glbModel = null, glbJoints = {}, glbOn = true;
new GLTFLoader().load('assets/models/karakter-liam.glb', (gltf) => {
  glbModel = gltf.scene;
  glbModel.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
    const n = o.name || '';
    if (n.startsWith('Atasan_Hoodie') || n.startsWith('Bawahan_Kargo') ||
        n.startsWith('Sepatu_Hitam') ||
        (n.startsWith('Mulut_') && n !== 'Mulut_senyum')) o.visible = false;
    if (/^(Bahu|Siku|LenganAtas|LenganBawah|PangkalPaha|Lutut|Engkel|Kepala|Leher)/.test(n)) {
      glbJoints[n] = { obj: o, base: o.rotation.clone() };
    }
  });
  const bbox = new THREE.Box3().setFromObject(glbModel);
  const size = bbox.getSize(new THREE.Vector3());
  const scale = 1.82 / Math.max(size.y, 0.001);
  glbModel.scale.setScalar(scale);
  const center = bbox.getCenter(new THREE.Vector3());
  glbModel.position.set(-center.x * scale, -bbox.min.y * scale, -center.z * scale);
  const holder = new THREE.Group();
  holder.add(glbModel);
  holder.rotation.y = 0; // model menghadap +Z, searah karakter prosedural
  liam.root.add(holder);
  glbModel = holder;
  liam.body.visible = false;
  say('Karakter LIAM v3 dari APOLLO terpasang untuk uji. Belum final, menunggu penilaianmu.', 4);
}, undefined, (err) => {
  console.error('GLB gagal dimuat', err);
  say('Karakter v3 gagal dimuat, tetap pakai karakter prosedural.', 3.6);
});
document.getElementById('btn-glb').addEventListener('click', (e) => {
  glbOn = !glbOn;
  if (glbModel) glbModel.visible = glbOn;
  liam.body.visible = !glbOn || !glbModel;
  e.currentTarget.textContent = glbOn ? 'Karakter v3 APOLLO: uji' : 'Karakter prosedural';
});
function animateGlb(t) {
  if (!glbModel || !glbOn) return;
  const walk = walkBlend;
  const s = Math.sin(t * 7.2), s2 = Math.sin(t * 7.2 + Math.PI);
  const set = (name, x) => {
    const j = glbJoints[name];
    if (j) j.obj.rotation.x = j.base.x + x;
  };
  set('PangkalPaha_L', s * 0.55 * walk); set('PangkalPaha_R', s2 * 0.55 * walk);
  set('Lutut_L', Math.max(0, -s) * 0.7 * walk); set('Lutut_R', Math.max(0, -s2) * 0.7 * walk);
  set('Bahu_L', s2 * 0.45 * walk + Math.sin(t * 1.7) * 0.05);
  set('Bahu_R', s * 0.45 * walk - Math.sin(t * 1.7) * 0.05);
  set('Siku_L', -0.3 * walk); set('Siku_R', -0.3 * walk);
  glbModel.position.y = Math.abs(Math.cos(t * 7.2)) * 0.05 * walk + Math.sin(t * 1.7) * 0.012;
}

// ---------- Mode Syuting untuk APOLLO ----------
// UI bersih, preset sudut kamera, rekam adegan jadi file video (WebM)
// langsung dari browser. APOLLO membuka link yang sama, teleport ke dunia
// yang dibutuhkan, tambah aset, lalu syuting di sana.
const shootBar = document.getElementById('shoot-bar');
document.getElementById('btn-shoot').addEventListener('click', () => {
  document.body.classList.add('shooting');
  shootBar.hidden = false;
  say('Mode Syuting: UI bersih. Pilih sudut kamera, lalu Rekam.', 3.2);
});
document.getElementById('btn-shoot-exit').addEventListener('click', () => {
  document.body.classList.remove('shooting');
  shootBar.hidden = true;
});
document.querySelectorAll('#shoot-bar button[data-shot]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const face = liam.root.rotation.y;
    if (btn.dataset.shot === 'depan') { yaw = face; pitch = 0.16; dist = 5.2; }
    if (btn.dataset.shot === 'samping') { yaw = face + Math.PI / 2; pitch = 0.24; dist = 6.4; }
    if (btn.dataset.shot === 'atas') { yaw = face + 0.6; pitch = 0.95; dist = 10.5; }
    if (camMode !== 'follow') {
      camMode = 'follow';
      document.getElementById('btn-camera-label').textContent = 'Mode Hantu';
    }
  });
});
let recorder = null, recordChunks = [];
document.getElementById('btn-record').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
    say('Browser ini belum bisa merekam canvas. Pakai Chrome terbaru.', 3.6);
    return;
  }
  recordChunks = [];
  recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: 'video/webm' });
  recorder.ondataavailable = (ev) => { if (ev.data.size) recordChunks.push(ev.data); };
  recorder.onstop = () => {
    btn.textContent = 'Rekam'; btn.classList.remove('recording');
    const blob = new Blob(recordChunks, { type: 'video/webm' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `olf-syuting-${currentZone}-${Date.now()}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    say('Rekaman selesai, file video diunduh.', 3);
  };
  recorder.start();
  btn.textContent = 'Berhenti Rekam'; btn.classList.add('recording');
});

// tautan langsung per dunia, mis. ?zone=gunung (untuk audit / dibagikan)
const startZone = new URLSearchParams(location.search).get('zone');
if (new URLSearchParams(location.search).get('assets')) document.getElementById('assets').hidden = false;
// bawaan: spawn di Kota Olympus (dunia terbuka), gedung bisa dimasuki
setTimeout(() => teleport(startZone && ZONES[startZone] ? startZone : 'kota'), 350);

// ---------- loop utama ----------
const clock = new THREE.Clock();
let walkBlend = 0;
const moveVec = new THREE.Vector2();
const desiredTarget = new THREE.Vector3();

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // gerak LIAM relatif arah kamera
  moveVec.set(
    (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x,
    (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + joy.y,
  );
  const moving = moveVec.length() > 0.14 && camMode === 'follow';
  walkBlend = THREE.MathUtils.damp(walkBlend, THREE.MathUtils.clamp(vel.length() / (CONFIG.walkSpeed * 1.55), 0, 1.25), 7, dt);
  if (camMode === 'ghost' && moveVec.length() > 0.05) {
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const speed = (keys.shift ? 11 : 5.5) * dt;
    ghostPos.addScaledVector(fwd, -moveVec.y * speed);
    ghostPos.addScaledVector(right, moveVec.x * speed);
    if (keys.e) ghostPos.y += speed;
    if (keys.q) ghostPos.y -= speed;
    ghostPos.y = THREE.MathUtils.clamp(ghostPos.y, 0.5, 16);
    ghostPos.x = THREE.MathUtils.clamp(ghostPos.x, zoneCenter.x - 110, zoneCenter.x + 110);
    ghostPos.z = THREE.MathUtils.clamp(ghostPos.z, zoneCenter.z - 110, zoneCenter.z + 110);
  }
  // kontroler smooth ala GTA: akselerasi halus, badan berputar mengikuti
  // arah jalan/kamera tanpa patah, kamera pelan-pelan sejajar di belakang
  // badan saat jalan (jeda sesudah kamera digeser manual).
  const ZONE_BOUNDS = { studio: [11.6, 7.6], rs: [11.6, 7.6], toko: [11.2, 7.8], kota: [105, 105] };
  const [bx, bz] = ZONE_BOUNDS[currentZone] || [15.5, 15.5];
  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  if (camMode === 'follow') {
    const inputLen = Math.min(1, moveVec.length());
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    // arah dunia relatif kamera: joystick atas = menjauhi kamera
    const dirX = moveVec.x * cos + moveVec.y * sin;
    const dirZ = -moveVec.x * sin + moveVec.y * cos;
    const sprint = keys.shift ? 1.65 : 1;
    const targetVel = new THREE.Vector2(dirX, dirZ);
    if (targetVel.lengthSq() > 0) targetVel.normalize().multiplyScalar(CONFIG.walkSpeed * 1.55 * sprint * inputLen);
    const accel = moving ? 6.5 : 8.5; // deselerasi sedikit lebih cepat, tetap halus
    vel.x = THREE.MathUtils.damp(vel.x, targetVel.x, accel, dt);
    vel.y = THREE.MathUtils.damp(vel.y, targetVel.y, accel, dt);
    if (vel.lengthSq() < 0.0004 && !moving) vel.set(0, 0);
    liam.root.position.x = THREE.MathUtils.clamp(liam.root.position.x + vel.x * dt, zoneCenter.x - bx, zoneCenter.x + bx);
    liam.root.position.z = THREE.MathUtils.clamp(liam.root.position.z + vel.y * dt, zoneCenter.z - bz, zoneCenter.z + bz);
    const speedNow = vel.length();
    if (speedNow > 0.25) {
      const heading = Math.atan2(vel.x, vel.y);
      const diff = wrapAngle(heading - liam.root.rotation.y);
      liam.root.rotation.y += THREE.MathUtils.clamp(diff, -3.4 * dt, 3.4 * dt) * Math.min(1, Math.abs(diff) * 2.2 + 0.35);
      liam.root.rotation.z = THREE.MathUtils.damp(liam.root.rotation.z, THREE.MathUtils.clamp(-diff * 0.06, -0.09, 0.09), 6, dt);
      // kamera mengikuti di belakang badan, kecuali baru digeser manual / syuting
      if (!document.body.classList.contains('shooting') && t - lastCamDrag > 1.6) {
        const camDiff = wrapAngle((liam.root.rotation.y + Math.PI) - yaw);
        yaw += camDiff * Math.min(1, dt * 1.35);
      }
    } else {
      liam.root.rotation.z = THREE.MathUtils.damp(liam.root.rotation.z, 0, 6, dt);
      // diam + kamera digeser: badan ikut berputar ke arah kamera memandang
      if (!document.body.classList.contains('shooting') && t - lastCamDrag < 0.9) {
        const faceDiff = wrapAngle((yaw + Math.PI) - liam.root.rotation.y);
        liam.root.rotation.y += faceDiff * Math.min(1, dt * 3.2);
      }
    }
  }
  animateCharacter(liam, t, dt, walkBlend > 0.45 ? 'walk' : 'idle');
  animateGlb(t);
  animateCharacter(apollo, t, dt, 'present');
  animateCharacter(athena, t, dt, 'tablet');
  for (const fn of animatedProps) fn(t);
  if (portalCooldown > 0) portalCooldown -= dt;
  else {
    for (const portal of portals) {
      const dx = liam.root.position.x - portal.pos.x;
      const dz = liam.root.position.z - portal.pos.z;
      if (dx * dx + dz * dz < 1.15) { teleport(portal.to); break; }
    }
  }
  recDot.material.emissiveIntensity = (Math.sin(t * 4) > 0 ? 2.2 : 0.25);
  stageRing.material.emissiveIntensity = 1.35 + Math.sin(t * 2.2) * 0.4;

  // transisi siang <-> senja
  lightMix = THREE.MathUtils.lerp(lightMix, lightMode === 'dusk' ? 1 : 0, dt * 2.4);
  const m = ease(THREE.MathUtils.clamp(lightMix, 0, 1));
  scene.background.lerpColors(LIGHT.day.bg, LIGHT.dusk.bg, m);
  scene.fog.color.copy(scene.background);
  hemi.intensity = THREE.MathUtils.lerp(LIGHT.day.hemi, LIGHT.dusk.hemi, m);
  sun.intensity = THREE.MathUtils.lerp(LIGHT.day.sun, LIGHT.dusk.sun, m);
  sun.position.lerpVectors(LIGHT.day.sunPos, LIGHT.dusk.sunPos, m);
  sun.color.lerpColors(LIGHT.day.sunCol, LIGHT.dusk.sunCol, m);
  warm.intensity = THREE.MathUtils.lerp(LIGHT.day.warm, LIGHT.dusk.warm, m);
  windowMat.color.lerpColors(LIGHT.day.win, LIGHT.dusk.win, m);
  windowMat.emissive.copy(windowMat.color);
  renderer.toneMappingExposure = THREE.MathUtils.lerp(LIGHT.day.expo, LIGHT.dusk.expo, m);

  if (speechTimer > 0) { speechTimer -= dt; if (speechTimer <= 0) speech.hidden = true; }

  // kamera: bawaan selalu mengikuti kontroler karakter LIAM
  desiredTarget.set(liam.root.position.x, 1.55, liam.root.position.z);
  camTarget.lerp(desiredTarget, Math.min(1, dt * (camMode === 'follow' ? 7 : 4)));
  const cx = camTarget.x + Math.sin(yaw) * Math.cos(pitch) * dist;
  const cy = camTarget.y + Math.sin(pitch) * dist;
  const cz = camTarget.z + Math.cos(yaw) * Math.cos(pitch) * dist;
  if (camMode === 'ghost') {
    camera.position.copy(ghostPos);
    const look = new THREE.Vector3(
      ghostPos.x - Math.sin(yaw) * Math.cos(pitch),
      ghostPos.y - Math.sin(pitch) + 0.35,
      ghostPos.z - Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(look);
  } else {
    if (currentZone === 'studio' || currentZone === 'rs') {
      camera.position.set(
        THREE.MathUtils.clamp(cx, zoneCenter.x - RW / 2 + 0.4, zoneCenter.x + RW / 2 - 0.4),
        Math.min(cy, RH - 0.3),
        THREE.MathUtils.clamp(cz, zoneCenter.z - RD / 2 + 0.4, zoneCenter.z + RD / 2 - 0.4),
      );
    } else {
      camera.position.set(cx, Math.max(cy, 1.2), cz);
    }
    camera.lookAt(camTarget);
  }
  renderer.render(scene, camera);
}

function fitCamera() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.8 ? 72 : camera.aspect < 1.2 ? 60 : 52;
  camera.updateProjectionMatrix();
}
fitCamera();
addEventListener('resize', () => {
  fitCamera();
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

tick();
document.getElementById('loading').style.display = 'none';

// ---------- sembunyikan tombol + layar penuh (semua device) ----------
document.getElementById('btn-hide-ui').addEventListener('click', (e) => {
  const hidden = document.body.classList.toggle('ui-hidden');
  e.currentTarget.textContent = hidden ? 'Tampilkan Tombol' : 'Sembunyikan Tombol';
});
document.getElementById('btn-fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else say('Layar penuh belum didukung browser ini. Di iPhone pakai Tambah ke Layar Utama.', 3.6);
  } catch { say('Layar penuh ditolak browser. Coba lagi atau Tambah ke Layar Utama.', 3.6); }
});
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'h') document.getElementById('btn-hide-ui').click();
  if (e.key.toLowerCase() === 'f') document.getElementById('btn-fullscreen').click();
});
