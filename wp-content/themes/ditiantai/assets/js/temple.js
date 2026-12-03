import * as THREE from './vendor/three.module.min.js';

const cfg = window.dttTemple || {};
const AUDIO_BASE = cfg.audio || '';
const I18N = cfg.i18n || {};
const WISH_KEY = 'dtt-temple-wishes-v1';
const MUTE_KEY = 'dtt-temple-muted';
const OFFER_KEY = 'dtt-temple-offerings-v1';
const EYE = 1.62;
const BOW_EYE = 0.88;
const SIT_EYE = 0.98;
const SIT_Z = 5.15;
const CAM_DIST = 3.5;
const CAM_LOOK_Y = 1.22;
const CAM_LOOK_AHEAD = 0.45;
const CAM_PITCH_MIN = -0.85;
const CAM_PITCH_MAX = 0.18;
const CAM_PITCH_DEFAULT = -0.34;
const PILGRIM_HIP = 0.82;

const $ = (id) => document.getElementById(id);

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeTextures() {
  const wood = canvasTex(512, 512, (ctx, w, h) => {
    const rng = mulberry32(19);
    ctx.fillStyle = '#6e5642';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      const x = rng() * w;
      const g = 28 + rng() * 28;
      ctx.strokeStyle = `rgba(${110 + g}, ${78 + g * 0.65}, ${48 + g * 0.35}, ${0.16 + rng() * 0.18})`;
      ctx.lineWidth = 1 + rng() * 3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      let px = x;
      for (let y = 0; y <= h; y += 8) {
        px += (rng() - 0.5) * 6;
        ctx.lineTo(px, y);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 1200; i++) {
      const v = 40 + rng() * 28;
      ctx.fillStyle = `rgba(${v + 30}, ${v + 10}, ${v * 0.55}, 0.08)`;
      ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1);
    }
  });
  wood.repeat.set(3, 3);

  const floor = canvasTex(512, 512, (ctx, w, h) => {
    const rng = mulberry32(7);
    ctx.fillStyle = '#d2c6b0';
    ctx.fillRect(0, 0, w, h);
    const tile = 64;
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        const s = rng() * 16 - 6;
        ctx.fillStyle = `rgb(${210 + s},${196 + s * 0.85},${168 + s * 0.55})`;
        ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        ctx.strokeStyle = 'rgba(180,150,100,0.28)';
        ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
        if (rng() > 0.82) {
          ctx.fillStyle = 'rgba(198,161,91,0.12)';
          ctx.fillRect(x + rng() * 40, y + rng() * 40, 2, 2);
        }
      }
    }
  });
  floor.repeat.set(8, 12);

  const plaster = canvasTex(256, 256, (ctx, w, h) => {
    const rng = mulberry32(3);
    ctx.fillStyle = '#f3ead8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      const v = 210 + rng() * 30;
      ctx.fillStyle = `rgba(${v + 8},${v},${v - 16},0.16)`;
      ctx.fillRect(rng() * w, rng() * h, 2, 2);
    }
  });
  plaster.repeat.set(4, 2);

  const gold = canvasTex(256, 256, (ctx, w, h) => {
    const rng = mulberry32(29);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e6d3a0');
    g.addColorStop(0.45, '#c6a15b');
    g.addColorStop(1, '#7a5c2a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = `rgba(255,236,190,${rng() * 0.12})`;
      ctx.fillRect(rng() * w, rng() * h, 3, 1);
    }
  });

  const paper = canvasTex(128, 128, (ctx, w, h) => {
    const rng = mulberry32(4);
    ctx.fillStyle = '#cbb48a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = `rgba(80,60,30,${rng() * 0.08})`;
      ctx.fillRect(rng() * w, rng() * h, 2, 1);
    }
  });

  const soft = canvasTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,236,200,1)');
    g.addColorStop(0.35, 'rgba(230,194,122,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, false);

  const tree = canvasTex(256, 512, (ctx, w, h) => {
    const rng = mulberry32(12);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#6b4e32';
    ctx.fillRect(w * 0.46, h * 0.55, w * 0.08, h * 0.45);
    ctx.fillStyle = '#3d6a3a';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.02);
    ctx.quadraticCurveTo(w * 0.02, h * 0.42, w * 0.22, h * 0.7);
    ctx.lineTo(w * 0.78, h * 0.7);
    ctx.quadraticCurveTo(w * 0.98, h * 0.42, w * 0.5, h * 0.02);
    ctx.fill();
    for (let i = 0; i < 22; i++) {
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = rng() > 0.5 ? '#4e8a45' : '#2f5a30';
      ctx.beginPath();
      ctx.arc(w * (0.25 + rng() * 0.5), h * (0.15 + rng() * 0.45), 8 + rng() * 18, 0, 6.28);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
  tree.wrapS = tree.wrapT = THREE.ClampToEdgeWrapping;

  const sun = canvasTex(128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,252,240,1)');
    g.addColorStop(0.22, 'rgba(255,236,180,0.95)');
    g.addColorStop(0.45, 'rgba(255,220,130,0.35)');
    g.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  }, false);
  sun.wrapS = sun.wrapT = THREE.ClampToEdgeWrapping;

  return { wood, floor, plaster, gold, paper, soft, tree, sun };
}

function mat(map, extras) {
  return new THREE.MeshStandardMaterial(Object.assign({
    map,
    roughness: 0.75,
    metalness: 0.04,
    color: 0xffffff,
  }, extras || {}));
}

class TempleSound {
  constructor(base) {
    this.base = base;
    this.muted = localStorage.getItem(MUTE_KEY) === '1';
    this.ctx = null;
    this.master = null;
    this.buffers = {};
    this.ambience = null;
    this.ambGain = null;
    this.ready = false;
    this.loading = null;
  }
  async unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      try { await this.ctx.resume(); } catch (e) { /* autoplay */ }
    }
    if (!this.loading) this.loading = this.loadAll();
    await this.loading;
    this.startAmbience();
  }
  async loadAll() {
    const names = ['ambience', 'moktak', 'beads', 'palms', 'bow', 'wish', 'bell', 'suixi', 'offer', 'sit'];
    await Promise.all(names.map((n) => this.load(n)));
    this.ready = true;
  }
  async load(name) {
    if (this.buffers[name] || !this.base) return;
    try {
      const res = await fetch(this.base + name + '.mp3', { cache: 'force-cache' });
      const buf = await res.arrayBuffer();
      this.buffers[name] = await this.ctx.decodeAudioData(buf.slice(0));
    } catch (e) {
      this.buffers[name] = null;
    }
  }
  startAmbience() {
    if (!this.ctx || !this.buffers.ambience || this.ambience) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers.ambience;
    src.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = 0.0001;
    src.connect(g);
    g.connect(this.master);
    src.start(0);
    g.gain.exponentialRampToValueAtTime(0.42, this.ctx.currentTime + 2.4);
    this.ambience = src;
    this.ambGain = g;
  }
  play(name, volume) {
    if (!this.ctx || !this.buffers[name] || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers[name];
    const g = this.ctx.createGain();
    g.gain.value = volume == null ? 0.85 : volume;
    src.connect(g);
    g.connect(this.master);
    src.start(0);
  }
  setMuted(flag) {
    this.muted = !!flag;
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch (e) { /* private */ }
    if (this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }
  setAmbienceLevel(value, seconds) {
    if (!this.ambGain || !this.ctx) return;
    const v = Math.max(0.0001, value);
    this.ambGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.ambGain.gain.setTargetAtTime(v, this.ctx.currentTime, seconds || 0.8);
  }
}


function boneMesh(ax, ay, az, bx, by, bz, rTop, rBot, material, segs) {
  const a = new THREE.Vector3(ax, ay, az);
  const b = new THREE.Vector3(bx, by, bz);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs || 12), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function makeSeatedBuddha(tex, goldMat) {
  const group = new THREE.Group();

  const fleshMat = new THREE.MeshStandardMaterial({
    color: 0xd7b07a,
    roughness: 0.62,
    metalness: 0.08,
  });
  const robeMat = new THREE.MeshStandardMaterial({
    map: tex.gold,
    color: 0xc6a15b,
    roughness: 0.38,
    metalness: 0.62,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf0e2c8,
    roughness: 0.62,
    metalness: 0.08,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3a3024,
    roughness: 0.45,
    metalness: 0.22,
  });
  const petalMat = new THREE.MeshStandardMaterial({
    map: tex.gold,
    color: 0xe8d4a0,
    roughness: 0.42,
    metalness: 0.4,
  });
  const petalDark = new THREE.MeshStandardMaterial({
    map: tex.gold,
    color: 0xc6a15b,
    roughness: 0.4,
    metalness: 0.48,
  });
  const woodPlinth = new THREE.MeshStandardMaterial({
    map: tex.wood,
    color: 0xc8b8a4,
    roughness: 0.7,
    metalness: 0.06,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.14, 20), woodPlinth);
  plinth.position.y = 0.07;
  group.add(plinth);
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.025, 8, 24), goldMat);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 0.14;
  group.add(plinthRing);

  const lotusY = 0.16;
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 12 : 10;
    const y = lotusY + (ring === 0 ? 0.07 : 0.16);
    const rad = ring === 0 ? 0.62 : 0.44;
    const tilt = ring === 0 ? 1.05 : 0.7;
    const matPetal = ring === 0 ? petalDark : petalMat;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.18;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), matPetal);
      p.scale.set(0.5, 0.22, 1.15);
      p.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad);
      p.rotation.y = a;
      p.rotation.x = tilt;
      group.add(p);
    }
  }
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.07, 20), goldMat);
  seat.position.y = lotusY + 0.24;
  group.add(seat);

  const sit = lotusY + 0.27;

  const lapPts = [
    [0.0, 0.0],
    [0.42, 0.01],
    [0.7, 0.08],
    [0.76, 0.18],
    [0.7, 0.3],
    [0.48, 0.38],
    [0.34, 0.46],
  ].map((p) => new THREE.Vector2(p[0], p[1]));
  const lap = new THREE.Mesh(new THREE.LatheGeometry(lapPts, 28), robeMat);
  lap.position.y = sit;
  group.add(lap);

  [-1, 1].forEach((s) => {
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), robeMat);
    knee.scale.set(1.15, 0.7, 0.95);
    knee.position.set(s * 0.48, sit + 0.22, 0.08);
    group.add(knee);
  });

  const torsoPts = [
    [0.32, 0.0],
    [0.38, 0.18],
    [0.40, 0.42],
    [0.36, 0.7],
    [0.28, 0.92],
    [0.18, 1.02],
    [0.0, 1.05],
  ].map((p) => new THREE.Vector2(p[0], p[1]));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), robeMat);
  torso.position.y = sit + 0.42;
  group.add(torso);

  const drape = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.032, 8, 24, Math.PI * 0.95),
    creamMat
  );
  drape.position.set(-0.05, sit + 1.1, 0.14);
  drape.rotation.set(1.05, 0.2, -0.85);
  group.add(drape);

  [-1, 1].forEach((s) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), robeMat);
    sh.scale.set(1.05, 0.85, 0.95);
    sh.position.set(s * 0.30, sit + 1.32, 0.0);
    group.add(sh);
  });

  const shY = sit + 1.32;
  const shX = 0.32;
  const elY = sit + 0.92;
  const elX = 0.48;
  const elZ = 0.16;
  const hY = sit + 0.66;
  const hZ = 0.36;
  group.add(boneMesh(-shX, shY, 0, -elX, elY, elZ, 0.11, 0.13, robeMat));
  group.add(boneMesh(shX, shY, 0, elX, elY, elZ, 0.11, 0.13, robeMat));
  group.add(boneMesh(-elX, elY, elZ, -0.09, hY, hZ, 0.08, 0.1, robeMat));
  group.add(boneMesh(elX, elY, elZ, 0.09, hY, hZ, 0.08, 0.1, robeMat));

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), fleshMat);
  leftHand.scale.set(1.25, 0.55, 0.9);
  leftHand.position.set(0, hY - 0.01, hZ);
  group.add(leftHand);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), fleshMat);
  rightHand.scale.set(1.2, 0.5, 0.85);
  rightHand.position.set(0, hY + 0.04, hZ + 0.01);
  group.add(rightHand);
  const thumbs = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), fleshMat);
  thumbs.scale.set(0.6, 1.2, 0.6);
  thumbs.position.set(0, hY + 0.08, hZ + 0.02);
  group.add(thumbs);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 14), fleshMat);
  neck.position.set(0, sit + 1.52, 0.02);
  group.add(neck);

  const headG = new THREE.Group();
  headG.position.set(0, sit + 1.68, 0.02);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 20), fleshMat);
  head.scale.set(0.96, 1.1, 0.98);
  headG.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.208, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
    hairMat
  );
  hair.scale.set(1.03, 1.04, 1.02);
  hair.position.set(0, 0.045, -0.015);
  headG.add(hair);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const elev = 0.55 + (i % 3) * 0.18;
    const r = 0.155;
    const x = Math.cos(a) * Math.sin(elev) * r;
    const y = Math.cos(elev) * r + 0.08;
    const z = Math.sin(a) * Math.sin(elev) * r - 0.02;
    if (z > 0.07) continue;
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), hairMat);
    c.position.set(x, y, z);
    headG.add(c);
  }

  const ush = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), hairMat);
  ush.position.y = 0.26;
  headG.add(ush);
  const ushTip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), goldMat);
  ushTip.position.y = 0.34;
  headG.add(ushTip);

  const urna = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), goldMat);
  urna.position.set(0, 0.05, 0.195);
  headG.add(urna);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), fleshMat);
    ear.scale.set(0.5, 1.75, 0.65);
    ear.position.set(s * 0.20, -0.02, 0.0);
    headG.add(ear);
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), fleshMat);
    lobe.scale.set(0.65, 1.35, 0.65);
    lobe.position.set(s * 0.205, -0.15, 0.01);
    headG.add(lobe);
  });

  const lidMat = new THREE.MeshStandardMaterial({ color: 0x4a3028, roughness: 0.75, metalness: 0.04 });
  [-1, 1].forEach((s) => {
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 14, Math.PI), lidMat);
    lid.position.set(s * 0.07, 0.018, 0.182);
    lid.rotation.x = 0.6;
    lid.rotation.y = s * 0.18;
    lid.rotation.z = s * -0.08;
    headG.add(lid);
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 6, 10, Math.PI * 0.7), lidMat);
    brow.position.set(s * 0.07, 0.058, 0.176);
    brow.rotation.x = 0.75;
    brow.rotation.y = s * 0.16;
    headG.add(brow);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 8), fleshMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.005, 0.20);
  headG.add(nose);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.0045, 6, 12, Math.PI * 0.8),
    new THREE.MeshStandardMaterial({ color: 0x8a5346, roughness: 0.7 })
  );
  mouth.position.set(0, -0.085, 0.182);
  mouth.rotation.x = 1.35;
  headG.add(mouth);

  group.add(headG);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.032, 12, 48), goldMat);
  halo.position.set(0, sit + 1.55, -0.28);
  group.add(halo);
  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 8, 40), goldMat);
  haloInner.position.copy(halo.position);
  group.add(haloInner);

  return group;
}


function makePilgrim() {
  const group = new THREE.Group();
  group.name = 'dttPilgrim';

  const robe = new THREE.MeshStandardMaterial({ color: 0xd6c4a4, roughness: 0.76, metalness: 0.04 });
  const robeShade = new THREE.MeshStandardMaterial({ color: 0xbea888, roughness: 0.78, metalness: 0.04 });
  const lining = new THREE.MeshStandardMaterial({ color: 0x2c281f, roughness: 0.7, metalness: 0.05 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc6a15b, roughness: 0.42, metalness: 0.55 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc4a07a, roughness: 0.66, metalness: 0.04 });
  const hairM = new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.55, metalness: 0.06 });
  const shoeM = new THREE.MeshStandardMaterial({ color: 0x1c1814, roughness: 0.82, metalness: 0.04 });
  const trouser = new THREE.MeshStandardMaterial({ color: 0x3a3428, roughness: 0.78, metalness: 0.04 });

  const root = new THREE.Group();
  group.add(root);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 20),
    new THREE.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.28, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  root.add(shadow);

  const pelvis = new THREE.Group();
  pelvis.position.y = PILGRIM_HIP;
  root.add(pelvis);

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.27, 0.50, 14), robe);
  skirt.position.y = -0.22;
  pelvis.add(skirt);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.011, 8, 20), gold);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.46;
  pelvis.add(hem);
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.05, 14), gold);
  sash.position.y = 0.04;
  pelvis.add(sash);
  const sashTail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.012), gold);
  sashTail.position.set(0, -0.08, 0.21);
  pelvis.add(sashTail);

  function makeLeg(side) {
    const thigh = new THREE.Group();
    thigh.position.set(side * 0.10, 0, 0.01);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.40, 10), trouser);
    th.position.y = -0.20;
    thigh.add(th);
    const shin = new THREE.Group();
    shin.position.y = -0.40;
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.36, 10), trouser);
    sh.position.y = -0.18;
    shin.add(sh);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.18), shoeM);
    foot.position.set(0, -0.38, -0.04);
    shin.add(foot);
    thigh.add(shin);
    return { thigh, shin };
  }
  const L = makeLeg(-1);
  const R = makeLeg(1);
  pelvis.add(L.thigh, R.thigh);

  const spine = new THREE.Group();
  spine.position.y = 0.02;
  pelvis.add(spine);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.48, 14), robe);
  torso.position.y = 0.26;
  spine.add(torso);
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.40, 0.02), lining);
  placket.position.set(0, 0.26, -0.175);
  spine.add(placket);
  const placketGold = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.40, 0.022), gold);
  placketGold.position.set(0, 0.26, -0.178);
  spine.add(placketGold);
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.42, 10), robe);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.48;
  spine.add(shoulders);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI * 1.35), gold);
  collar.position.set(0, 0.50, -0.02);
  collar.rotation.x = 0.85;
  spine.add(collar);

  function makeArm(side) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.22, 0.46, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.30, 10), robe);
    sleeve.position.y = -0.15;
    arm.add(sleeve);
    const fore = new THREE.Group();
    fore.position.y = -0.30;
    const sleeve2 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.26, 10), robeShade);
    sleeve2.position.y = -0.13;
    fore.add(sleeve2);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.011, 8, 14), gold);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.25;
    fore.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skin);
    hand.position.y = -0.30;
    hand.scale.set(0.9, 1.15, 0.7);
    fore.add(hand);
    arm.add(fore);
    arm.rotation.z = side * 0.10;
    return { arm, fore, hand };
  }
  const lA = makeArm(-1);
  const rA = makeArm(1);
  spine.add(lA.arm, rA.arm);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.09, 10), skin);
  neck.position.y = 0.55;
  spine.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.68;
  spine.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), skin);
  skull.scale.set(0.95, 1.05, 1.0);
  head.add(skull);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
  cap.position.y = 0.012;
  head.add(cap);
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hairM);
  backHair.position.set(0, -0.01, 0.07);
  backHair.scale.set(0.9, 0.85, 0.7);
  head.add(backHair);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), hairM);
  bun.position.set(0, -0.02, 0.12);
  head.add(bun);
  const bunTie = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12), gold);
  bunTie.position.copy(bun.position);
  bunTie.rotation.x = Math.PI / 2;
  head.add(bunTie);
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.006, 0.01), hairM);
  browL.position.set(-0.032, 0.025, -0.10);
  head.add(browL);
  const browR = browL.clone();
  browR.position.x = 0.032;
  head.add(browR);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), lining);
  eyeL.position.set(-0.032, 0.008, -0.102);
  eyeL.scale.set(1, 0.7, 0.5);
  head.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.032;
  head.add(eyeR);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.038, 8), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.008, -0.112);
  head.add(nose);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), skin);
  earL.position.set(-0.11, 0, 0);
  earL.scale.set(0.5, 0.9, 0.6);
  head.add(earL);
  const earR = earL.clone();
  earR.position.x = 0.11;
  head.add(earR);

  group.userData.rig = {
    root,
    pelvis,
    spine,
    head,
    lThigh: L.thigh,
    rThigh: R.thigh,
    lShin: L.shin,
    rShin: R.shin,
    lArm: lA.arm,
    rArm: rA.arm,
    lFore: lA.fore,
    rFore: rA.fore,
    lHand: lA.hand,
    rHand: rA.hand,
    shadow,
  };
  return group;
}

function buildScene(tex) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd7e3f0);
  scene.fog = new THREE.Fog(0xdce6f0, 58, 130);

  scene.add(new THREE.AmbientLight(0xfff6e8, 1.85));
  const hemi = new THREE.HemisphereLight(0xf3f7ff, 0xc4b49a, 1.35);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xfff3d6, 1.75);
  sunLight.position.set(3.5, 16, 22);
  scene.add(sunLight);
  const sunFill = new THREE.DirectionalLight(0xfff8ee, 0.75);
  sunFill.position.set(-4, 18, 4);
  scene.add(sunFill);
  const fill = new THREE.PointLight(0xfff0d0, 1.15, 32, 1.2);
  fill.position.set(0, 5.6, 4.5);
  scene.add(fill);
  const altarFill = new THREE.PointLight(0xffe9c4, 1.7, 18, 1.4);
  altarFill.position.set(0, 4.4, -7.0);
  scene.add(altarFill);

  const hall = new THREE.Group();
  scene.add(hall);

  const floorMat = mat(tex.floor, { roughness: 0.62, metalness: 0.08 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 24), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1);
  floor.userData.kind = 'floor';
  hall.add(floor);

  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 17.5),
    new THREE.MeshStandardMaterial({ color: 0x9a3e36, roughness: 0.78, metalness: 0.04 })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.012, 0.4);
  runner.userData.kind = 'floor';
  hall.add(runner);
  [-0.86, 0.86].forEach((x) => {
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.02, 17.5),
      new THREE.MeshStandardMaterial({ color: 0xc6a15b, metalness: 0.65, roughness: 0.35, map: tex.gold })
    );
    edge.position.set(x, 0.02, 0.4);
    hall.add(edge);
  });

  const woodMat = mat(tex.wood, { roughness: 0.72, metalness: 0.05, color: 0xd8c8b4 });
  const plasterMat = mat(tex.plaster, { roughness: 0.88, color: 0xf2e8d6 });
  const goldMat = new THREE.MeshStandardMaterial({
    map: tex.gold,
    color: 0xc6a15b,
    metalness: 0.72,
    roughness: 0.32,
  });

  function wall(w, h, d, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
    m.position.set(x, y, z);
    hall.add(m);
    return m;
  }
  // side walls
  wall(0.28, 7.2, 22.4, -7.05, 3.6, 0);
  wall(0.28, 7.2, 22.4, 7.05, 3.6, 0);
  // back wall behind altar, with a shallow niche
  wall(14.4, 7.2, 0.3, 0, 3.6, -10.95);
  // front wall with entrance opening (two sides + lintel)
  wall(5.1, 7.2, 0.3, -5.45, 3.6, 11.15);
  wall(5.1, 7.2, 0.3, 5.45, 3.6, 11.15);
  wall(14.4, 2.15, 0.3, 0, 6.12, 11.15);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 0.42), woodMat);
  lintel.position.set(0, 5.08, 11.12);
  hall.add(lintel);
  const lintelGold = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 0.44), goldMat);
  lintelGold.position.set(0, 5.24, 11.12);
  hall.add(lintelGold);
  [-2.15, 2.15].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.1, 0.36), woodMat);
    post.position.set(x, 2.55, 11.12);
    hall.add(post);
  });

  // ceiling
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.22, 22.4), plasterMat);
  ceil.position.set(0, 7.25, 0);
  hall.add(ceil);
  for (let i = 0; i < 8; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.28, 0.32), woodMat);
    beam.position.set(0, 7.08, 9.2 - i * 2.6);
    hall.add(beam);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 22), woodMat);
  ridge.position.set(0, 7.1, 0);
  hall.add(ridge);

  const colPos = [];
  const colZs = [7.2, 3.2, -0.8, -4.8];
  colZs.forEach((z) => {
    [-3.35, 3.35].forEach((x) => {
      colPos.push([x, z]);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 6.15, 20), woodMat);
      col.position.set(x, 3.08, z);
      hall.add(col);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.22, 20), woodMat);
      base.position.set(x, 0.12, z);
      hall.add(base);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.2, 20), woodMat);
      cap.position.set(x, 6.2, z);
      hall.add(cap);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 6.05, z);
      hall.add(ring);
    });
  });

  // lattice windows + daylight
  const lattice = canvasTex(256, 384, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(230,238,248,0.18)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(198,161,91,0.7)';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      const x = (w / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x, h - 8);
      ctx.stroke();
    }
    for (let i = 1; i < 5; i++) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(8, y);
      ctx.lineTo(w - 8, y);
      ctx.stroke();
    }
  });
  lattice.wrapS = lattice.wrapT = THREE.ClampToEdgeWrapping;
  const latMat = new THREE.MeshStandardMaterial({
    map: lattice,
    transparent: true,
    roughness: 0.6,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xf4f7fb,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  [-6.88, 6.88].forEach((x) => {
    [5.5, 0.5, -5].forEach((z) => {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.1), glowMat);
      g.position.set(x + (x > 0 ? 0.12 : -0.12), 3.4, z);
      g.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
      hall.add(g);
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.15), latMat);
      l.position.set(x + (x > 0 ? 0.08 : -0.08), 3.4, z);
      l.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
      hall.add(l);
    });
  });

  // lanterns
  const lanterns = [];
  const lanternLights = [];
  function makeLantern(x, y, z, intensity) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 6, 1, true), goldMat);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.14, 6), goldMat);
    capT.position.y = 0.42;
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.12, 6), goldMat);
    capB.position.y = -0.41;
    const paper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.66, 6, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xe8d2a0,
        emissive: 0xc6a15b,
        emissiveIntensity: 0.55,
        roughness: 0.7,
        metalness: 0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      })
    );
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.soft,
      color: 0xe6c27a,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.35,
    }));
    glow.scale.set(1.6, 1.6, 1);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6),
      new THREE.MeshStandardMaterial({ color: 0x2a2418, roughness: 0.8 })
    );
    cord.position.y = 0.9;
    g.add(frame, capT, capB, paper, glow, cord);
    g.position.set(x, y, z);
    hall.add(g);
    const light = new THREE.PointLight(0xffe0a0, intensity * 1.35, 14, 1.7);
    light.position.set(x, y, z);
    hall.add(light);
    lanterns.push(g);
    lanternLights.push({ light, base: intensity, phase: x * 1.7 + z });
  }
  makeLantern(0, 5.45, 6.4, 1.65);
  makeLantern(0, 5.45, 2.2, 1.5);
  makeLantern(0, 5.45, -1.8, 1.5);
  makeLantern(-2.15, 5.25, -7.2, 1.45);
  makeLantern(2.15, 5.25, -7.2, 1.45);

  // altar platform and table
  const platform = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.38, 3.2), woodMat);
  platform.position.set(0, 0.19, -9.05);
  hall.add(platform);
  const step = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.7), woodMat);
  step.position.set(0, 0.08, -7.3);
  hall.add(step);

  const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1.15), woodMat);
  table.position.set(0, 0.92, -9.15);
  hall.add(table);
  [-1.55, 1.55].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.74, 0.12), woodMat);
    leg.position.set(x, 0.5, -9.15);
    hall.add(leg);
  });
  [-1.55, 1.55].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.74, 0.12), woodMat);
    leg.position.set(x, 0.5, -8.7);
    hall.add(leg);
  });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.03, 1.17), goldMat);
  trim.position.set(0, 0.99, -9.15);
  hall.add(trim);

  // seated Buddha (original primitives) on a lotus, behind the altar
  const nicheBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 3.2, 0.06),
    mat(tex.wood, { roughness: 0.7, color: 0xd2c4b0 })
  );
  nicheBack.position.set(0, 2.1, -10.68);
  hall.add(nicheBack);
  const nicheFrameH = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.07, 0.1), goldMat);
  const nicheFrameH2 = nicheFrameH.clone();
  nicheFrameH.position.set(0, 3.72, -10.66);
  nicheFrameH2.position.set(0, 0.48, -10.66);
  const nicheFrameV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.32, 0.1), goldMat);
  const nicheFrameV2 = nicheFrameV.clone();
  nicheFrameV.position.set(-1.24, 2.1, -10.66);
  nicheFrameV2.position.set(1.24, 2.1, -10.66);
  hall.add(nicheFrameH, nicheFrameH2, nicheFrameV, nicheFrameV2);

  const buddha = makeSeatedBuddha(tex, goldMat);
  buddha.position.set(0, 0.38, -10.25);
  hall.add(buddha);

  const shrineGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex.soft,
    color: 0xe6c27a,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.18,
  }));
  shrineGlow.position.set(0, 2.15, -9.85);
  shrineGlow.scale.set(3.2, 4.0, 1);
  hall.add(shrineGlow);
  const spot = new THREE.SpotLight(0xffe6c0, 1.7, 14, 0.48, 0.5, 1.2);
  spot.position.set(0, 5.8, -6.0);
  spot.target.position.set(0, 1.9, -10.2);
  hall.add(spot, spot.target);
  const buddhaFill = new THREE.PointLight(0xffe0b0, 0.85, 8, 1.5);
  buddhaFill.position.set(0, 3.15, -9.15);
  hall.add(buddhaFill);

  // incense burner + sticks
  const burner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 0.16, 20),
    goldMat
  );
  burner.position.set(0, 1.13, -8.85);
  hall.add(burner);
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.06, 20, 1, true),
    goldMat
  );
  bowl.position.set(0, 1.22, -8.85);
  hall.add(bowl);
  const ash = new THREE.Mesh(
    new THREE.CircleGeometry(0.15, 16),
    new THREE.MeshStandardMaterial({ color: 0x1a1814, roughness: 1 })
  );
  ash.rotation.x = -Math.PI / 2;
  ash.position.set(0, 1.22, -8.85);
  hall.add(ash);
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.8 });
  const stickTips = [];
  [-0.04, 0, 0.045].forEach((x, i) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), stickMat);
    st.position.set(x, 1.43, -8.85 + (i - 1) * 0.02);
    st.rotation.z = (i - 1) * 0.06;
    st.rotation.x = (i - 1) * 0.03;
    hall.add(st);
    const tip = new THREE.Vector3();
    st.updateMatrixWorld();
    tip.set(0, 0.22, 0).applyMatrix4(st.matrixWorld);
    stickTips.push(tip.clone());
  });

  // offering bowls
  [-0.85, 0.85].forEach((x) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.08, 16), goldMat);
    b.position.set(x, 1.1, -8.88);
    hall.add(b);
  });

  const fruitGroup = new THREE.Group();
  fruitGroup.visible = false;
  const fruitMats = [
    new THREE.MeshStandardMaterial({ color: 0xc47a32, roughness: 0.55, metalness: 0.04 }),
    new THREE.MeshStandardMaterial({ color: 0x8a2a28, roughness: 0.6, metalness: 0.04 }),
  ];
  [[-0.85, fruitMats[0]], [0.85, fruitMats[1]]].forEach(([x, mat], bi) => {
    const offsets = [[0, 0], [-0.045, 0.03], [0.04, -0.02]];
    offsets.forEach((o, i) => {
      const r = bi === 0 ? 0.042 : 0.038;
      const fr = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      fr.position.set(x + o[0], 1.16 + (i === 0 ? 0.03 : 0.01), -8.88 + o[1]);
      fruitGroup.add(fr);
    });
  });
  hall.add(fruitGroup);

  const lampGroup = new THREE.Group();
  lampGroup.visible = false;
  const lampBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 0.06, 16),
    goldMat
  );
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.08, 12), goldMat);
  lampStem.position.y = -0.06;
  const lampFlame = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex.soft,
    color: 0xffe0a0,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.9,
  }));
  lampFlame.position.y = 0.1;
  lampFlame.scale.set(0.16, 0.26, 1);
  lampGroup.add(lampBowl, lampStem, lampFlame);
  lampGroup.position.set(0, 1.2, -8.48);
  hall.add(lampGroup);
  const lampLight = new THREE.PointLight(0xffd08a, 0, 3.2, 2);
  lampLight.position.set(0, 1.32, -8.48);
  hall.add(lampLight);

  const incenseEmbers = [];
  stickTips.forEach((tip) => {
    const ember = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.soft,
      color: 0xffc070,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    }));
    ember.position.copy(tip);
    ember.scale.set(0.08, 0.1, 1);
    ember.visible = false;
    hall.add(ember);
    incenseEmbers.push(ember);
  });

  const suixiGroup = new THREE.Group();
  hall.add(suixiGroup);

  // candles
  const flames = [];
  [-1.25, 1.25].forEach((x, i) => {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.04, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8d8b0, roughness: 0.6, emissive: 0x332208, emissiveIntensity: 0.15 })
    );
    stick.position.set(x, 1.2, -9.35);
    hall.add(stick);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex.soft,
      color: 0xffe0a0,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.9,
    }));
    flame.position.set(x, 1.42, -9.35);
    flame.scale.set(0.18, 0.28, 1);
    hall.add(flame);
    flames.push({ sprite: flame, phase: i * 2.2 });
    const cl = new THREE.PointLight(0xffd08a, 0.55, 3.4, 2);
    cl.position.set(x, 1.4, -9.35);
    hall.add(cl);
    lanternLights.push({ light: cl, base: 0.55, phase: i * 2.2 + 4 });
  });

  // wooden fish + mallet
  const moktak = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 24, 16),
    new THREE.MeshStandardMaterial({
      color: 0x2a1c12,
      roughness: 0.35,
      metalness: 0.12,
      map: tex.wood,
    })
  );
  body.scale.set(1.15, 0.82, 1.05);
  const slit = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.04, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x090806, roughness: 1 })
  );
  slit.position.set(0, 0.06, 0.16);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 20), goldMat);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = 0.02;
  const cushion = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 10),
    new THREE.MeshStandardMaterial({ color: 0x1a140e, roughness: 0.9 })
  );
  cushion.scale.set(1.3, 0.28, 1.2);
  cushion.position.y = -0.2;
  moktak.add(body, slit, ring2, cushion);
  moktak.position.set(1.55, 1.28, -8.55);
  moktak.userData.kind = 'moktak';
  body.userData.kind = 'moktak';
  hall.add(moktak);

  const mallet = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.38, 8),
    woodMat
  );
  handle.rotation.z = Math.PI / 2.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), woodMat);
  head.position.set(0.2, 0.08, 0);
  mallet.add(handle, head);
  mallet.position.set(1.78, 1.38, -8.35);
  mallet.rotation.y = -0.5;
  mallet.userData.kind = 'moktak';
  handle.userData.kind = 'moktak';
  head.userData.kind = 'moktak';
  hall.add(mallet);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.4), woodMat);
  stand.position.set(1.55, 1.06, -8.55);
  hall.add(stand);

  // hanging bell, left of altar
  const bellGroup = new THREE.Group();
  const hookBeam = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.08), woodMat);
  hookBeam.position.set(-1.7, 3.35, -8.35);
  hall.add(hookBeam);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), goldMat);
  hook.position.set(-1.7, 3.28, -8.35);
  hook.rotation.x = Math.PI;
  hall.add(hook);
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = t < 0.15 ? 0.05 : 0.05 + Math.pow((t - 0.15) / 0.85, 0.7) * 0.22;
    pts.push(new THREE.Vector2(r, -t * 0.55));
  }
  const bellMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), goldMat);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), goldMat);
  clapper.position.y = -0.48;
  bellGroup.add(bellMesh, clapper);
  bellGroup.position.set(-1.7, 3.15, -8.35);
  bellGroup.userData.kind = 'bell';
  bellMesh.userData.kind = 'bell';
  hall.add(bellGroup);

  // wish slips group on the table
  const slips = new THREE.Group();
  hall.add(slips);

  // courtyard
  const court = new THREE.Group();
  scene.add(court);
  const courtFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 16),
    new THREE.MeshStandardMaterial({ color: 0xe4d8c4, roughness: 0.88, metalness: 0.02, map: tex.floor })
  );
  courtFloor.rotation.x = -Math.PI / 2;
  courtFloor.position.set(0, -0.02, 18);
  courtFloor.userData.kind = 'floor';
  tex.floor.repeat; // already set; court uses same map
  court.add(courtFloor);
  const farWall = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 0.3), plasterMat);
  farWall.position.set(0, 1.1, 25.8);
  court.add(farWall);
  [-10.4, 10.4].forEach((x) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 16), plasterMat);
    sw.position.set(x, 1.1, 18.5);
    court.add(sw);
  });
  // stepping stones
  for (let i = 0; i < 5; i++) {
    const stn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.5, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: 0.92 })
    );
    stn.position.set((i % 2 === 0 ? -0.25 : 0.3), 0.02, 12.4 + i * 1.5);
    stn.userData.kind = 'floor';
    court.add(stn);
  }
  [-5.5, 4.2, 7.2].forEach((x, i) => {
    const tr = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2 + i * 0.4, 6.2 + i * 0.3),
      new THREE.MeshBasicMaterial({ map: tex.tree, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    tr.position.set(x, 3.0, 22.5 - i * 1.2);
    court.add(tr);
    const tr2 = tr.clone();
    tr2.rotation.y = Math.PI / 2.4;
    court.add(tr2);
  });
  const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex.sun,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.95,
    fog: false,
  }));
  sunSpr.position.set(8.5, 20, 42);
  sunSpr.scale.set(8, 8, 1);
  court.add(sunSpr);
  // stone lantern in the yard
  const sl = new THREE.Group();
  const slBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.5), woodMat);
  const slPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 0.18), woodMat);
  slPost.position.y = 0.63;
  const slHouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.38, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xc6a15b, emissive: 0x6a4e20, emissiveIntensity: 0.12, metalness: 0.3, roughness: 0.5 })
  );
  slHouse.position.y = 1.28;
  const slRoof = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.22, 4), woodMat);
  slRoof.position.y = 1.56;
  slRoof.rotation.y = Math.PI / 4;
  sl.add(slBase, slPost, slHouse, slRoof);
  sl.position.set(3.4, 0.08, 16.5);
  court.add(sl);
  const slLight = new THREE.PointLight(0xd4b36c, 0.22, 5, 2);
  slLight.position.set(3.4, 1.3, 16.5);
  court.add(slLight);

  // smoke + dust
  const puff = tex.soft;
  const smokeCount = 90;
  const smokeGeo = new THREE.BufferGeometry();
  const smokePos = new Float32Array(smokeCount * 3);
  const smokeLife = [];
  for (let i = 0; i < smokeCount; i++) {
    smokePos[i * 3] = (Math.random() - 0.5) * 0.08;
    smokePos[i * 3 + 1] = Math.random() * 0.9;
    smokePos[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
    smokeLife.push(Math.random());
  }
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokeMat = new THREE.PointsMaterial({
    map: puff,
    color: 0xcfc0a0,
    size: 0.11,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const smoke = new THREE.Points(smokeGeo, smokeMat);
  smoke.position.set(0, 1.64, -8.85);
  hall.add(smoke);

  const dustCount = 220;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 13;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 6;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map: puff,
    color: 0xe8d8b0,
    size: 0.045,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  hall.add(dust);

  return {
    scene,
    colPos,
    lanternLights,
    flames,
    shrineGlow,
    moktak,
    mallet,
    bellGroup,
    slips,
    smoke,
    smokePos,
    smokeLife,
    dust,
    dustPos,
    floorMeshes: [floor, runner, courtFloor],
    fruitGroup,
    lampGroup,
    lampLight,
    lampFlame,
    incenseEmbers,
    suixiGroup,
  };
}

function loadWishes() {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.slice(-24) : [];
  } catch (e) {
    return [];
  }
}

function saveWishes(list) {
  try { localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(-24))); } catch (e) { /* private */ }
}

function boot() {
  const canvas = $('temple-canvas');
  const app = $('temple-app');
  if (!canvas || !app) return;

  const sound = new TempleSound(AUDIO_BASE);
  const tex = makeTextures();
  const world = buildScene(tex);
  const pilgrim = makePilgrim();
  world.scene.add(pilgrim);
  world.pilgrim = pilgrim;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch (e) {
    const el = $('temple-enter');
    if (el) {
      el.classList.add('is-fail');
      el.querySelector('span').textContent = I18N.fail || '';
    }
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.setClearColor(0xd7e3f0, 1);

  const camera = new THREE.PerspectiveCamera(56, 1, 0.08, 160);
  const state = {
    yaw: 0,
    pitch: CAM_PITCH_DEFAULT,
    fov: 56,
    x: 0,
    y: CAM_LOOK_Y,
    z: 7.35,
    tx: 0,
    tz: 7.35,
    walking: false,
    faceYaw: 0,
    walkCycle: 0,
    keys: {},
    bowing: false,
    bowPhase: 0,
    bowSounded: false,
    palms: false,
    palmsUntil: 0,
    malletT: 0,
    moktakPulse: 0,
    bellAng: 0,
    bellVel: 0,
    autoMoktak: false,
    autoAcc: 0,
    dragging: false,
    px: 0,
    py: 0,
    moved: 0,
    pointers: new Map(),
    pinch: 0,
    lastInput: 0,
    wishAnim: [],
    toastTimer: 0,
    sitting: false,
    sitSettle: 0,
    sitStart: 0,
    offerings: { incense: false, fruit: false, lamp: false },
    suixiBits: [],
    smokeBoost: 0,
  };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const clock = new THREE.Clock();

  function resize() {
    const w = app.clientWidth || window.innerWidth;
    const h = app.clientHeight || window.innerHeight;
    if (w < 2 || h < 2) return;
    camera.aspect = w / h;
    camera.fov = state.fov;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);

  function blocked(x, z) {
    if (z <= 11.0) {
      if (Math.abs(x) > 5.55) return true;
      if (z < -6.35 && Math.abs(x) < 3.6) return true;
      if (z < -10.0) return true;
      for (let i = 0; i < world.colPos.length; i++) {
        const dx = x - world.colPos[i][0];
        const dz = z - world.colPos[i][1];
        if (dx * dx + dz * dz < 0.5 * 0.5) return true;
      }
    } else {
      if (Math.abs(x) > 8.2) return true;
      if (z > 19.5) return true;
      if (z > 11.0 && Math.abs(x) > 2.05 && z < 11.4) return true;
    }
    return false;
  }

  function tryMove(nx, nz) {
    if (!blocked(nx, state.z)) state.x = nx;
    if (!blocked(state.x, nz)) state.z = nz;
  }

  function applyCamera(dt) {
    if (state.sitting) {
      if (state.sitSettle > 0) {
        state.sitSettle = Math.max(0, state.sitSettle - dt / 1.8);
        const k = Math.min(1, dt * 1.6);
        state.x += (0 - state.x) * k;
        state.z += (SIT_Z - state.z) * k;
        state.yaw += (0 - state.yaw) * k;
        state.faceYaw += (0 - state.faceYaw) * k;
        state.pitch += (CAM_PITCH_DEFAULT - state.pitch) * k;
      }
    }
    if (state.bowing) {
      state.bowPhase += dt / 2.0;
      if (state.bowPhase >= 1) {
        state.bowPhase -= 1;
        state.bowSounded = false;
      }
      if (!state.bowSounded && state.bowPhase > 0.48 && state.bowPhase < 0.7) {
        sound.play('bow', 0.8);
        state.bowSounded = true;
      }
    }
    state.pitch = Math.max(CAM_PITCH_MIN, Math.min(CAM_PITCH_MAX, state.pitch));
    const yaw = state.yaw;
    const pitch = state.pitch;
    let lookY = CAM_LOOK_Y;
    if (state.sitting) lookY = 0.95;
    if (state.bowing) {
      const wave = Math.sin(Math.min(state.bowPhase, 1) * Math.PI);
      const amount = wave * wave;
      lookY = CAM_LOOK_Y + (1.05 - CAM_LOOK_Y) * amount;
    }
    const tx = state.x - Math.sin(yaw) * CAM_LOOK_AHEAD;
    const tz = state.z - Math.cos(yaw) * CAM_LOOK_AHEAD;
    const cosp = Math.cos(pitch);
    const sinp = Math.sin(pitch);
    const dist = (state.camDist != null) ? state.camDist : CAM_DIST;
    let camX = tx + Math.sin(yaw) * dist * cosp;
    let camY = lookY - sinp * dist;
    let camZ = tz + Math.cos(yaw) * dist * cosp;
    if (camY < 0.42) camY = 0.42;
    state.y = lookY;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(tx, lookY, tz);
    if (Math.abs(camera.fov - state.fov) > 0.05) {
      camera.fov += (state.fov - camera.fov) * Math.min(1, dt * 8);
      camera.updateProjectionMatrix();
    }
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function updatePilgrim(dt, t, moving, faceHint) {
    const p = world.pilgrim;
    if (!p) return;
    const r = p.userData.rig;
    p.position.set(state.x, 0, state.z);

    let face = state.yaw;
    if (faceHint != null) face = faceHint;
    let dFace = wrapAngle(face - state.faceYaw);
    state.faceYaw += dFace * Math.min(1, dt * 8);
    p.rotation.y = state.faceYaw;

    const breath = Math.sin(t * 1.45) * 0.012;
    let hipY = PILGRIM_HIP;
    let spineX = 0;
    let headX = 0;
    let lThighX = 0, rThighX = 0, lShinX = 0, rShinX = 0;
    let lArmX = 0.08, rArmX = 0.08;
    let lArmZ = -0.10, rArmZ = 0.10;
    let lForeX = 0.12, rForeX = 0.12;
    let bob = 0;
    let palmsBlend = 0;

    if (state.sitting) {
      const a = 1 - state.sitSettle;
      hipY = PILGRIM_HIP + (0.36 - PILGRIM_HIP) * a;
      lThighX = 1.15 * a;
      rThighX = 1.15 * a;
      lShinX = -2.25 * a;
      rShinX = -2.25 * a;
      spineX = 0.08 * a;
      lArmX = 0.85 * a;
      rArmX = 0.85 * a;
      lForeX = 1.15 * a;
      rForeX = 1.15 * a;
      lArmZ = -0.06;
      rArmZ = 0.06;
    }

    if (state.bowing) {
      const wave = Math.sin(Math.min(state.bowPhase, 1) * Math.PI);
      const a = wave * wave;
      hipY = PILGRIM_HIP + (0.58 - PILGRIM_HIP) * a;
      lThighX = 0.55 * a;
      rThighX = 0.55 * a;
      lShinX = -0.95 * a;
      rShinX = -0.95 * a;
      spineX = 0.58 * a;
      headX = 0.32 * a;
      palmsBlend = 1;
    }

    if (state.palms) palmsBlend = 1;

    if (moving && !state.sitting && !state.bowing) {
      state.walkCycle += dt * 6.2;
      const s = Math.sin(state.walkCycle);
      lThighX = s * 0.55;
      rThighX = -s * 0.55;
      lShinX = Math.max(0, -s) * 0.62;
      rShinX = Math.max(0, s) * 0.62;
      lArmX = 0.08 - s * 0.42;
      rArmX = 0.08 + s * 0.42;
      bob = Math.abs(s) * 0.03;
    } else {
      state.walkCycle += (0 - state.walkCycle) * Math.min(1, dt * 6);
      if (!state.sitting && !state.bowing) {
        hipY += breath * 0.35;
        spineX += breath * 0.7;
      }
    }

    if (palmsBlend > 0) {
      lArmX = 1.02 * palmsBlend + lArmX * (1 - palmsBlend);
      rArmX = 1.02 * palmsBlend + rArmX * (1 - palmsBlend);
      lArmZ = 0.32 * palmsBlend + lArmZ * (1 - palmsBlend);
      rArmZ = -0.32 * palmsBlend + rArmZ * (1 - palmsBlend);
      lForeX = 0.42 * palmsBlend + lForeX * (1 - palmsBlend);
      rForeX = 0.42 * palmsBlend + rForeX * (1 - palmsBlend);
    }

    r.root.position.y = bob;
    r.pelvis.position.y = hipY;
    r.spine.rotation.x = spineX;
    r.head.rotation.x = headX;
    r.lThigh.rotation.x = lThighX;
    r.rThigh.rotation.x = rThighX;
    r.lShin.rotation.x = lShinX;
    r.rShin.rotation.x = rShinX;
    r.lArm.rotation.x = lArmX;
    r.rArm.rotation.x = rArmX;
    r.lArm.rotation.z = lArmZ;
    r.rArm.rotation.z = rArmZ;
    r.lFore.rotation.x = lForeX;
    r.rFore.rotation.x = rForeX;
    if (r.shadow) r.shadow.scale.setScalar(state.sitting || state.bowing ? 0.85 : 1);
  }

  function strikeMoktak() {
    sound.play('moktak', 0.95);
    state.malletT = 1;
    state.moktakPulse = 1;
  }

  function ringBell() {
    sound.play('bell', 0.7);
    state.bellVel += 1.8;
  }

  function setMute(flag) {
    sound.setMuted(flag);
    const btn = $('temple-mute');
    if (!btn) return;
    const on = !sound.muted;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? (I18N.muteOff || '') : (I18N.muteOn || ''));
    btn.title = on ? (I18N.muteOff || '') : (I18N.muteOn || '');
    btn.textContent = on ? (I18N.muteLabelOn || '') : (I18N.muteLabelOff || '');
  }

  function toast(msg) {
    const el = $('temple-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
  }

  const hands = $('temple-hands');
  function showPalms(fromBow) {
    if (hands) hands.classList.remove('is-on', 'is-bow');
    state.palms = true;
    if (!fromBow) state.palmsUntil = performance.now() + 2400;
  }
  function hidePalms() {
    if (state.bowing) return;
    if (hands) hands.classList.remove('is-on', 'is-bow');
    state.palms = false;
  }

  function setBow(on) {
    state.bowing = !!on;
    state.bowPhase = 0;
    state.bowSounded = false;
    const btn = $('temple-bow-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', state.bowing ? 'true' : 'false');
      btn.textContent = state.bowing ? (I18N.stop || '') : (I18N.bow || '');
    }
    if (state.bowing) showPalms(true);
    else {
      state.palmsUntil = performance.now() + 600;
    }
  }

  // beads
  const beadsBox = $('temple-beads');
  const track = $('temple-beads-track');
  const beadsBtn = $('temple-beads-btn');
  const BEAD_N = 18;
  const beads = [];
  let beadIndex = 0;
  let beadDrag = 0;
  if (track) {
    for (let i = 0; i < BEAD_N; i++) {
      const d = document.createElement('div');
      d.className = 'temple-bead' + (i % 6 === 5 ? ' is-spacer' : '');
      track.appendChild(d);
      beads.push(d);
    }
  }
  function layoutBeads() {
    const h = (track && track.clientHeight) || 360;
    const mid = 46;
    for (let i = 0; i < beads.length; i++) {
      const t = ((i + beadIndex) % BEAD_N) / BEAD_N;
      const y = 8 + t * (h - 28);
      const x = mid + Math.sin(t * Math.PI) * 18;
      beads[i].style.top = y + 'px';
      beads[i].style.left = x + 'px';
      beads[i].classList.toggle('is-current', i === ((Math.round(-beadIndex) % BEAD_N) + BEAD_N) % BEAD_N);
    }
    if (track) track.setAttribute('aria-valuenow', String(((beadIndex % BEAD_N) + BEAD_N) % BEAD_N));
  }
  function passBead(dir) {
    beadIndex += dir > 0 ? 1 : -1;
    sound.play('beads', 0.7);
    layoutBeads();
  }
  function toggleBeads(force) {
    const on = force == null ? (beadsBox && beadsBox.hasAttribute('hidden')) : !!force;
    if (!beadsBox) return;
    if (on) {
      beadsBox.removeAttribute('hidden');
      beadsBox.classList.add('is-on');
      layoutBeads();
    } else {
      beadsBox.setAttribute('hidden', '');
      beadsBox.classList.remove('is-on');
    }
    if (beadsBtn) beadsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  if (track) {
    let lastY = 0;
    let acc = 0;
    const onDown = (ev) => {
      track.setPointerCapture(ev.pointerId);
      lastY = ev.clientY;
      acc = 0;
      ev.preventDefault();
    };
    const onMove = (ev) => {
      if (ev.buttons === 0 && ev.pointerType === 'mouse') return;
      if (!track.hasPointerCapture(ev.pointerId) && ev.pointerType === 'mouse') return;
      const dy = ev.clientY - lastY;
      lastY = ev.clientY;
      acc += dy;
      while (acc > 24) { passBead(1); acc -= 24; }
      while (acc < -24) { passBead(-1); acc += 24; }
    };
    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('click', (ev) => {
      if (Math.abs(acc) < 4) passBead(1);
      ev.stopPropagation();
    });
  }

  // wishes
  const wishForm = $('temple-wish');
  const wishBtn = $('temple-wish-btn');
  const wishText = $('temple-wish-text');
  const wishList = $('temple-wish-list');
  let wishes = loadWishes();

  function renderWishList() {
    if (!wishList) return;
    const ul = wishList.querySelector('ul');
    if (!ul) return;
    ul.innerHTML = '';
    if (!wishes.length) {
      wishList.setAttribute('hidden', '');
      return;
    }
    wishList.removeAttribute('hidden');
    wishes.slice().reverse().forEach((w) => {
      const li = document.createElement('li');
      li.textContent = w.text;
      ul.appendChild(li);
    });
  }

  const paperMat = new THREE.MeshStandardMaterial({
    map: tex.paper,
    color: 0xe6d3a0,
    roughness: 0.85,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  function placeSlip(fromCamera, seed) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), paperMat);
    const rng = mulberry32((seed || 1) * 997);
    const dest = new THREE.Vector3(
      -0.55 + rng() * 0.4,
      1.07 + rng() * 0.03,
      -8.7 + rng() * 0.25
    );
    mesh.rotation.x = -Math.PI / 2 + (rng() - 0.5) * 0.2;
    mesh.rotation.z = (rng() - 0.5) * 0.8;
    if (fromCamera) {
      const start = new THREE.Vector3(
        state.x - Math.sin(state.faceYaw || state.yaw) * 0.35,
        1.15,
        state.z - Math.cos(state.faceYaw || state.yaw) * 0.35
      );
      mesh.position.copy(start);
      world.slips.add(mesh);
      state.wishAnim.push({ mesh, start: start.clone(), dest, t: 0 });
    } else {
      mesh.position.copy(dest);
      world.slips.add(mesh);
    }
    return mesh;
  }
  wishes.forEach((w, i) => placeSlip(false, (w.t || i) + i));

  function toggleWish(force) {
    const on = force == null ? (wishForm && wishForm.hasAttribute('hidden')) : !!force;
    if (!wishForm) return;
    if (on) {
      wishForm.removeAttribute('hidden');
      wishForm.classList.add('is-on');
      renderWishList();
      setTimeout(() => wishText && wishText.focus(), 50);
    } else {
      wishForm.setAttribute('hidden', '');
      wishForm.classList.remove('is-on');
    }
    if (wishBtn) wishBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  if (wishForm) {
    wishForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = (wishText.value || '').trim();
      if (!text) return;
      const item = { t: Date.now(), text: text.slice(0, 80) };
      wishes.push(item);
      saveWishes(wishes);
      placeSlip(true, item.t);
      sound.play('wish', 0.7);
      wishText.value = '';
      toggleWish(false);
      toast(I18N.toastWish || '');
    });
  }
  const wishCancel = $('temple-wish-cancel');
  if (wishCancel) wishCancel.addEventListener('click', () => toggleWish(false));

  function togglePanel(el, btn, force) {
    if (!el) return false;
    const on = force == null ? el.hasAttribute('hidden') : !!force;
    if (on) {
      el.removeAttribute('hidden');
      el.classList.add('is-on');
    } else {
      el.setAttribute('hidden', '');
      el.classList.remove('is-on');
    }
    if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    return on;
  }

  const offerForm = $('temple-offer');
  const offerBtn = $('temple-offer-btn');
  const sitForm = $('temple-sit');
  const sitBtn = $('temple-sit-btn');
  const sitToggle = $('temple-sit-toggle');
  const sitTime = $('temple-sit-time');

  function loadOfferings() {
    try {
      const raw = localStorage.getItem(OFFER_KEY);
      const o = raw ? JSON.parse(raw) : null;
      if (o && typeof o === 'object') {
        state.offerings.incense = !!o.incense;
        state.offerings.fruit = !!o.fruit;
        state.offerings.lamp = !!o.lamp;
      }
    } catch (e) { /* private */ }
  }
  function saveOfferings() {
    try { localStorage.setItem(OFFER_KEY, JSON.stringify(state.offerings)); } catch (e) { /* private */ }
  }
  function syncOfferButtons() {
    ['incense', 'fruit', 'lamp'].forEach((k) => {
      const b = document.getElementById('offer-' + k);
      if (b) b.setAttribute('aria-pressed', state.offerings[k] ? 'true' : 'false');
    });
  }
  function applyOfferings(animateKind) {
    world.fruitGroup.visible = state.offerings.fruit;
    world.fruitGroup.scale.setScalar(state.offerings.fruit ? 1 : 0.01);
    world.lampGroup.visible = state.offerings.lamp;
    world.lampLight.intensity = state.offerings.lamp ? 0.7 : 0;
    world.incenseEmbers.forEach((e) => {
      e.visible = state.offerings.incense;
      e.material.opacity = state.offerings.incense ? 0.85 : 0;
    });
    state.smokeBoost = state.offerings.incense ? 1 : 0;
    if (world.smoke && world.smoke.material) {
      world.smoke.material.opacity = state.offerings.incense ? 0.42 : 0.22;
    }
    syncOfferButtons();
  }
  loadOfferings();
  applyOfferings();

  function setOffering(kind, force) {
    const next = force == null ? !state.offerings[kind] : !!force;
    state.offerings[kind] = next;
    saveOfferings();
    applyOfferings(kind);
    sound.play('offer', 0.75);
    toast(next ? (I18N.toastOfferOn || '') : (I18N.toastOfferOff || ''));
    if (next && kind === 'fruit') {
      world.fruitGroup.scale.setScalar(0.2);
      state.offerAnim = { kind: 'fruit', t: 0 };
    }
    if (next && kind === 'lamp') {
      world.lampGroup.scale.setScalar(0.2);
      state.offerAnim = { kind: 'lamp', t: 0 };
    }
  }

  function toggleOffer(force) {
    toggleWish(false);
    toggleBeads(false);
    togglePanel(sitForm, sitBtn, false);
    togglePanel(offerForm, offerBtn, force);
  }

  function formatSit(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }
  function setSitting(on) {
    const next = !!on;
    if (next === state.sitting) return;
    if (next) {
      if (state.bowing) setBow(false);
      state.walking = false;
      state.sitting = true;
      state.sitSettle = 1;
      state.sitStart = performance.now();
      sound.play('sit', 0.8);
      sound.setAmbienceLevel(0.16, 1.2);
    } else {
      state.sitting = false;
      state.sitSettle = 0;
      sound.setAmbienceLevel(0.42, 1.4);
    }
    if (sitBtn) sitBtn.setAttribute('aria-pressed', state.sitting ? 'true' : 'false');
    if (sitToggle) sitToggle.textContent = state.sitting ? (I18N.sitStop || '') : (I18N.sitStart || '');
    if (sitTime && !state.sitting) sitTime.textContent = '00:00';
    document.body.classList.toggle('temple-sitting', state.sitting);
  }
  function toggleSit(force) {
    toggleWish(false);
    toggleBeads(false);
    togglePanel(offerForm, offerBtn, false);
    const on = togglePanel(sitForm, sitBtn, force);
    if (on && sitTime) sitTime.textContent = state.sitting ? formatSit(performance.now() - state.sitStart) : '00:00';
  }

  function offerJoy() {
    closeOverlays(true);
    sound.play('suixi', 0.8);
    toast(I18N.toastJoy || '');
    // rising gold motes from mid-hall toward the shrine
    const origin = new THREE.Vector3(
      state.x - Math.sin(state.faceYaw || state.yaw) * 0.2,
      1.0,
      state.z - Math.cos(state.faceYaw || state.yaw) * 0.25
    );
    for (let i = 0; i < 18; i++) {
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({
        map: (world.shrineGlow && world.shrineGlow.material && world.shrineGlow.material.map) || null,
        color: 0xc6a15b,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.9,
      }));
      spr.position.copy(origin);
      spr.position.x += (Math.random() - 0.5) * 0.5;
      spr.position.y += Math.random() * 0.2;
      spr.position.z += (Math.random() - 0.5) * 0.3;
      spr.scale.set(0.12, 0.12, 1);
      world.suixiGroup.add(spr);
      state.suixiBits.push({
        mesh: spr,
        t: 0,
        vx: (Math.random() - 0.5) * 0.15,
        vy: 0.55 + Math.random() * 0.35,
        vz: -0.4 - Math.random() * 0.3,
      });
    }
  }

  function closeOverlays(keepSit) {
    toggleBeads(false);
    toggleWish(false);
    togglePanel(offerForm, offerBtn, false);
    if (!keepSit) togglePanel(sitForm, sitBtn, false);
  }

  // dock actions
  app.querySelectorAll('[data-act]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      sound.unlock();
      const act = btn.getAttribute('data-act');
      if (act === 'palms') { closeOverlays(); showPalms(false); sound.play('palms', 0.8); }
      else if (act === 'bow') { closeOverlays(); if (state.sitting) setSitting(false); setBow(!state.bowing); }
      else if (act === 'moktak') { strikeMoktak(); }
      else if (act === 'moktak-auto') {
        state.autoMoktak = !state.autoMoktak;
        btn.setAttribute('aria-pressed', state.autoMoktak ? 'true' : 'false');
        if (state.autoMoktak) strikeMoktak();
      }
      else if (act === 'beads') { toggleWish(false); togglePanel(offerForm, offerBtn, false); togglePanel(sitForm, sitBtn, false); toggleBeads(); }
      else if (act === 'wish') { toggleBeads(false); togglePanel(offerForm, offerBtn, false); togglePanel(sitForm, sitBtn, false); toggleWish(); }
      else if (act === 'joy') { offerJoy(); }
      else if (act === 'offer') { toggleSit(false); toggleOffer(); }
      else if (act === 'sit') { toggleOffer(false); toggleSit(); }
    });
  });

  if (offerForm) {
    offerForm.querySelectorAll('[data-offer]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.preventDefault();
        sound.unlock();
        setOffering(b.getAttribute('data-offer'));
      });
    });
  }
  const offerClose = $('temple-offer-close');
  if (offerClose) offerClose.addEventListener('click', () => toggleOffer(false));
  const sitClose = $('temple-sit-close');
  if (sitClose) sitClose.addEventListener('click', () => toggleSit(false));
  if (sitToggle) {
    sitToggle.addEventListener('click', (ev) => {
      ev.preventDefault();
      sound.unlock();
      setSitting(!state.sitting);
    });
  }

  const muteBtn = $('temple-mute');
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      const next = !sound.muted;
      // if currently muted, turning on; unlock first
      sound.unlock().then(() => setMute(next));
    });
  }
  setMute(sound.muted);

  const hint = $('temple-hint');
  function syncHint() {
    if (!hint) return;
    const mobile = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
    hint.textContent = hint.getAttribute(mobile ? 'data-mobile' : 'data-desktop') || '';
  }
  syncHint();
  window.addEventListener('resize', syncHint);
  setTimeout(() => hint && hint.classList.add('is-soft'), 5000);
  setTimeout(() => hint && hint.classList.add('is-dim'), 11000);

  function hitAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((cx - r.left) / r.width) * 2 - 1;
    ndc.y = -((cy - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const ritual = [];
    world.moktak.traverse((o) => { if (o.isMesh) ritual.push(o); });
    world.mallet.traverse((o) => { if (o.isMesh) ritual.push(o); });
    world.bellGroup.traverse((o) => { if (o.isMesh) ritual.push(o); });
    let hits = raycaster.intersectObjects(ritual, true);
    if (hits.length) return hits[0];
    hits = raycaster.intersectObjects(world.floorMeshes, false);
    return hits[0] || null;
  }

  function onTap(cx, cy) {
    const hit = hitAt(cx, cy);
    if (!hit) return;
    const kind = (hit.object.userData && hit.object.userData.kind) ||
      (hit.object.parent && hit.object.parent.userData && hit.object.parent.userData.kind);
    if (kind === 'moktak') { sound.unlock(); strikeMoktak(); return; }
    if (kind === 'bell') { sound.unlock(); ringBell(); return; }
    if (kind === 'floor' && !state.bowing && !state.sitting) {
      const p = hit.point;
      if (!blocked(p.x, p.z)) {
        state.tx = p.x;
        state.tz = p.z;
        state.walking = true;
      }
    }
  }

  function zoomBy(delta) {
    state.fov = Math.max(40, Math.min(72, state.fov + delta));
  }

  canvas.addEventListener('pointerdown', (ev) => {
    sound.unlock();
    canvas.setPointerCapture(ev.pointerId);
    state.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    state.dragging = true;
    state.px = ev.clientX;
    state.py = ev.clientY;
    state.moved = 0;
    state.lastInput = performance.now();
    if (state.pointers.size === 2) {
      const pts = Array.from(state.pointers.values());
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      state.pinch = Math.hypot(dx, dy);
    }
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (state.pointers.has(ev.pointerId)) {
      state.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }
    if (state.pointers.size === 2) {
      const pts = Array.from(state.pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (state.pinch) zoomBy((state.pinch - dist) * 0.06);
      state.pinch = dist;
      return;
    }
    if (!state.dragging) return;
    const dx = ev.clientX - state.px;
    const dy = ev.clientY - state.py;
    state.px = ev.clientX;
    state.py = ev.clientY;
    state.moved += Math.abs(dx) + Math.abs(dy);
    state.yaw -= dx * 0.005;
    state.pitch -= dy * 0.004;
    state.pitch = Math.max(CAM_PITCH_MIN, Math.min(CAM_PITCH_MAX, state.pitch));
    state.lastInput = performance.now();
  });
  function endPointer(ev) {
    const wasDrag = state.dragging;
    const moved = state.moved;
    state.pointers.delete(ev.pointerId);
    if (state.pointers.size === 0) {
      state.dragging = false;
      state.pinch = 0;
      if (wasDrag && moved < 6) onTap(ev.clientX, ev.clientY);
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    sound.unlock();
    zoomBy(ev.deltaY * 0.02);
    state.lastInput = performance.now();
  }, { passive: false });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat && ev.code === 'Space') ev.preventDefault();
    const tag = (ev.target && ev.target.tagName) || '';
    const typing = tag === 'TEXTAREA' || tag === 'INPUT';
    sound.unlock();
    if (!typing) {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
        state.keys[ev.code] = true;
        ev.preventDefault();
      }
      if (ev.code === 'Space' || ev.code === 'KeyE' || ev.code === 'Digit1') { ev.preventDefault(); setBow(!state.bowing); }
      if (ev.code === 'Digit2') { ev.preventDefault(); toggleWish(false); toggleBeads(); }
      if (ev.code === 'Digit3') { ev.preventDefault(); showPalms(false); sound.play('palms', 0.8); }
      if (ev.code === 'Digit4') { ev.preventDefault(); toggleBeads(false); toggleWish(); }
      if (ev.code === 'Digit5') { ev.preventDefault(); strikeMoktak(); }
      if (ev.code === 'KeyM') { ev.preventDefault(); sound.unlock().then(() => setMute(!sound.muted)); }
      if (ev.code === 'Escape') {
        if (state.bowing) setBow(false);
        if (state.sitting) setSitting(false);
        closeOverlays();
      }
    } else if (ev.code === 'Escape') {
      toggleWish(false);
    }
    state.lastInput = performance.now();
  });
  window.addEventListener('keyup', (ev) => { state.keys[ev.code] = false; });

  // seed first visit fade
  let firstFrame = true;
  function tick() {
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    let relocating = false;
    let faceHint = null;
    if (!state.bowing && !state.sitting) {
      let fx = 0, fz = 0;
      if (state.keys.KeyW || state.keys.ArrowUp) fz -= 1;
      if (state.keys.KeyS || state.keys.ArrowDown) fz += 1;
      if (state.keys.KeyA || state.keys.ArrowLeft) fx -= 1;
      if (state.keys.KeyD || state.keys.ArrowRight) fx += 1;
      if (fx || fz) {
        state.walking = false;
        const len = Math.hypot(fx, fz) || 1;
        fx /= len; fz /= len;
        const speed = 2.15 * dt;
        const cos = Math.cos(state.yaw);
        const sin = Math.sin(state.yaw);
        // yaw 0 looks -Z; strafe along +X when yaw 0
        const dx = (fx * cos + fz * sin) * speed;
        const dz = (fz * cos - fx * sin) * speed;
        tryMove(state.x + dx, state.z + dz);
        relocating = true;
      } else if (state.walking) {
        const dx = state.tx - state.x;
        const dz = state.tz - state.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.05) state.walking = false;
        else {
          const step = Math.min(dist, 2.15 * dt);
          tryMove(state.x + (dx / dist) * step, state.z + (dz / dist) * step);
          relocating = true;
          faceHint = Math.atan2(-dx, -dz);
        }
      }
    }

    applyCamera(dt);
    updatePilgrim(dt, t, relocating, faceHint);

    // lantern flicker
    world.lanternLights.forEach((item) => {
      const f = 1 + 0.05 * Math.sin(t * 6.2 + item.phase) + 0.04 * Math.sin(t * 11.7 + item.phase * 1.3);
      item.light.intensity = item.base * f;
    });
    world.flames.forEach((f) => {
      const s = 0.16 + 0.05 * Math.sin(t * 13 + f.phase) + 0.03 * Math.sin(t * 21 + f.phase);
      f.sprite.scale.set(s, s * 1.6, 1);
      f.sprite.material.opacity = 0.75 + 0.2 * Math.sin(t * 9 + f.phase);
    });
    world.shrineGlow.material.opacity = 0.12 + 0.04 * Math.sin(t * 0.8);

    if (state.offerings.lamp && world.lampFlame) {
      const s = 0.14 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 19);
      world.lampFlame.scale.set(s, s * 1.7, 1);
      world.lampLight.intensity = 0.62 + 0.12 * Math.sin(t * 9);
    }
    if (state.offerings.incense) {
      world.incenseEmbers.forEach((e, i) => {
        const s = 0.07 + 0.03 * Math.sin(t * 14 + i);
        e.scale.set(s, s * 1.3, 1);
        e.material.opacity = 0.7 + 0.25 * Math.sin(t * 10 + i);
      });
    }
    if (state.offerAnim) {
      state.offerAnim.t += dt / 0.45;
      const u = Math.min(1, state.offerAnim.t);
      const e = u * u * (3 - 2 * u);
      const grp = state.offerAnim.kind === 'fruit' ? world.fruitGroup : world.lampGroup;
      if (grp) grp.scale.setScalar(0.2 + 0.8 * e);
      if (u >= 1) state.offerAnim = null;
    }
    if (state.sitting && sitTime) {
      sitTime.textContent = formatSit(performance.now() - state.sitStart);
    }
    for (let i = state.suixiBits.length - 1; i >= 0; i--) {
      const b = state.suixiBits[i];
      b.t += dt / 2.2;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      const u = Math.min(1, b.t);
      b.mesh.material.opacity = 0.9 * (1 - u);
      const sc = 0.12 * (1 + u * 0.6);
      b.mesh.scale.set(sc, sc, 1);
      if (u >= 1) {
        world.suixiGroup.remove(b.mesh);
        if (b.mesh.material) b.mesh.material.dispose();
        state.suixiBits.splice(i, 1);
      }
    }

    // mallet + moktak pulse
    if (state.malletT > 0) {
      state.malletT = Math.max(0, state.malletT - dt * 7);
      const k = Math.sin((1 - state.malletT) * Math.PI);
      world.mallet.rotation.z = -0.15 - k * 0.7;
    } else {
      world.mallet.rotation.z = -0.15;
    }
    if (state.moktakPulse > 0) {
      state.moktakPulse = Math.max(0, state.moktakPulse - dt * 6);
      const s = 1 + 0.04 * Math.sin(state.moktakPulse * Math.PI);
      world.moktak.scale.set(s, s, s);
    } else world.moktak.scale.set(1, 1, 1);

    if (state.autoMoktak) {
      state.autoAcc += dt;
      if (state.autoAcc >= 0.92) { state.autoAcc = 0; strikeMoktak(); }
    }

    // bell swing
    state.bellVel += -state.bellAng * 18 * dt;
    state.bellVel *= Math.pow(0.15, dt);
    state.bellAng += state.bellVel * dt;
    world.bellGroup.rotation.z = state.bellAng * 0.18;

    // smoke
    const sp = world.smokePos;
    for (let i = 0; i < world.smokeLife.length; i++) {
      world.smokeLife[i] += dt * (0.18 + (i % 5) * 0.02);
      if (world.smokeLife[i] > 1) {
        world.smokeLife[i] -= 1;
        sp[i * 3] = (Math.random() - 0.5) * 0.06;
        sp[i * 3 + 2] = (Math.random() - 0.5) * 0.06;
      }
      const life = world.smokeLife[i];
      const boost = 1 + (state.smokeBoost || 0) * 0.7;
      sp[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.04 * boost;
      sp[i * 3 + 1] = life * (1.15 * boost);
      sp[i * 3 + 2] += Math.cos(t * 0.5 + i) * dt * 0.03 * boost;
    }
    world.smoke.geometry.attributes.position.needsUpdate = true;

    const dp = world.dustPos;
    for (let i = 0; i < dp.length / 3; i++) {
      dp[i * 3 + 1] += Math.sin(t * 0.2 + i) * dt * 0.02;
      if (dp[i * 3 + 1] > 6.5) dp[i * 3 + 1] = 0.3;
    }
    world.dust.geometry.attributes.position.needsUpdate = true;

    // wish flight
    for (let i = state.wishAnim.length - 1; i >= 0; i--) {
      const w = state.wishAnim[i];
      w.t += dt / 1.6;
      const u = Math.min(1, w.t);
      const e = u * u * (3 - 2 * u);
      w.mesh.position.lerpVectors(w.start, w.dest, e);
      w.mesh.position.y += Math.sin(u * Math.PI) * 0.9;
      w.mesh.rotation.z += dt * 0.8;
      if (u >= 1) state.wishAnim.splice(i, 1);
    }

    if (state.palms && !state.bowing && state.palmsUntil && performance.now() > state.palmsUntil) {
      hidePalms();
    }

    renderer.render(world.scene, camera);

    if (firstFrame) {
      firstFrame = false;
      canvas.classList.add('is-ready');
      const enter = $('temple-enter');
      if (enter) {
        enter.classList.add('is-gone');
        setTimeout(() => { enter.style.display = 'none'; }, 700);
      }
    }
    requestAnimationFrame(tick);
  }

  window.__dttSetView = function (opts) {
    if (!opts) return;
    if (opts.x != null) state.x = opts.x;
    if (opts.z != null) state.z = opts.z;
    if (opts.yaw != null) state.yaw = opts.yaw;
    if (opts.faceYaw != null) state.faceYaw = opts.faceYaw;
    else if (opts.yaw != null) state.faceYaw = opts.yaw;
    if (opts.pitch != null) state.pitch = opts.pitch;
    if (opts.fov != null) state.fov = opts.fov;
    if (opts.camDist != null) state.camDist = opts.camDist;
    else if (opts.resetCam) state.camDist = null;
    state.walking = false;
    if (opts.bow != null) setBow(!!opts.bow);
    if (opts.palms) showPalms(false);
    if (opts.sit != null) setSitting(!!opts.sit);
    if (opts.walkCycle != null) state.walkCycle = opts.walkCycle;
    applyCamera(1);
    updatePilgrim(0.016, 0, !!opts.step, null);
  };

  // initial camera pose
  applyCamera(0.016);
  updatePilgrim(0.016, 0, false, null);
  requestAnimationFrame(tick);
  // unlock sound after first gesture anywhere in the hall
  const unlockOnce = () => { sound.unlock(); };
  app.addEventListener('pointerdown', unlockOnce, { once: true });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
