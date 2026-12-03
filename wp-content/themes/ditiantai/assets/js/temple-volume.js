/**
 * Temple volume (rev-20261202-t252).
 * Additive hook after temple.js and temple-atmosphere.js.
 * Imports the same Three.js module URL so a scene.onBeforeRender hook
 * can see the live hall without rewriting temple.js or the ritual loop.
 *
 * Builds a participating-media volume for each side window: a raymarched
 * tapered shaft (the light core and its air), in-beam dust, a floor pool,
 * and a bright aperture at the lattice. Also a softer shrine-front volume.
 * Old atmosphere planes are dimmed so this layer is not just another
 * decorative stack. Shaft meshes have an empty raycast so they cannot
 * steal floor or ritual hits.
 */
import * as THREE from './vendor/three.module.min.js';

const FLAG = 'dttVolume';
const GROUP = 'dtt-volume';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const VERT = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uDensity;
uniform float uCore;
uniform float uTime;
uniform float uNoise;
uniform float uReduced;
uniform float uR0;
uniform float uR1;
uniform float uScale;
uniform mat4 uInvModel;
varying vec3 vWorldPos;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash(i);
  float n100 = hash(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
}

vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 inv = 1.0 / rd;
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tminv = min(t0, t1);
  vec3 tmaxv = max(t0, t1);
  float tN = max(max(tminv.x, tminv.y), tminv.z);
  float tF = min(min(tmaxv.x, tmaxv.y), tmaxv.z);
  return vec2(tN, tF);
}

void main() {
  vec3 roW = cameraPosition;
  vec3 rdW = normalize(vWorldPos - cameraPosition);
  vec3 ro = (uInvModel * vec4(roW, 1.0)).xyz;
  vec3 rd = normalize((uInvModel * vec4(rdW, 0.0)).xyz);

  vec3 bmin = vec3(-0.5, -0.5, -0.5);
  vec3 bmax = vec3( 0.5,  0.5,  0.5);
  vec2 hit = intersectBox(ro, rd, bmin, bmax);
  float tN = hit.x;
  float tF = hit.y;
  if (tF < 0.0 || tN > tF) discard;
  if (tN < 0.0) tN = 0.0;
  if (tN >= 0.0 && tN > 0.0001 && !gl_FrontFacing) discard;

  float len = max(tF - tN, 0.0001);
  const int STEPS = 20;
  float dt = len / float(STEPS);
  float acc = 0.0;
  float coreAcc = 0.0;
  float t = tN + dt * 0.5;

  for (int i = 0; i < STEPS; i++) {
    vec3 p = ro + rd * t;
    float along = clamp(p.y + 0.5, 0.0, 1.0);
    float rad = mix(uR0, uR1, along);
    float r = (length(p.xz) * uScale) / max(rad, 0.001);

    if (r < 1.25) {
      float core = exp(-r * r * 10.0);
      float body = exp(-r * r * 2.8);
      float edge = 1.0 - smoothstep(0.85, 1.18, r);
      float fall = pow(1.0 - along, 0.42);
      float mid = smoothstep(0.0, 0.08, along) * smoothstep(1.0, 0.62, along);
      float shape = (core * uCore + body * 0.85) * edge * (0.35 + 0.65 * fall) * (0.25 + 0.75 * mid);

      float n = 1.0;
      if (uReduced < 0.5 && uNoise > 0.0) {
        float n1 = vnoise(p * 1.15 + vec3(0.0, -uTime * 0.22, uTime * 0.05));
        float n2 = vnoise(p * 3.4 + vec3(uTime * 0.08, -uTime * 0.45, 0.0));
        n = 0.62 + uNoise * (0.55 * n1 + 0.35 * n2);
      }
      acc += shape * n * uDensity * dt;
      coreAcc += core * fall * uDensity * dt;
    }
    t += dt;
  }

  float a = 1.0 - exp(-acc);
  if (a < 0.004) discard;
  float coreGlow = clamp(coreAcc * 0.55, 0.0, 1.0);
  vec3 col = uColor * (0.85 + 0.65 * coreGlow);
  gl_FragColor = vec4(col * a, a);
}
`;

function noHit(obj) {
  obj.raycast = function () {};
  obj.traverse((child) => {
    child.raycast = function () {};
  });
}

function softTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,244,214,1)');
  g.addColorStop(0.28, 'rgba(255,226,176,0.55)');
  g.addColorStop(0.62, 'rgba(255,214,150,0.16)');
  g.addColorStop(1, 'rgba(255,226,176,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function moteTexture() {
  const s = 32;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,246,220,1)');
  g.addColorStop(0.4, 'rgba(255,230,180,0.5)');
  g.addColorStop(1, 'rgba(255,230,180,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function volumeMaterial(opts) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(opts.color) },
      uDensity: { value: opts.density },
      uCore: { value: opts.core },
      uTime: { value: 0 },
      uNoise: { value: opts.noise },
      uReduced: { value: reduced() ? 1 : 0 },
      uR0: { value: opts.r0 },
      uR1: { value: opts.r1 },
      uScale: { value: opts.scale },
      uInvModel: { value: new THREE.Matrix4() },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

function orientFromY(obj, dir) {
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
}

function dimAtmospherePlanes(scene) {
  const old = scene.getObjectByName('dtt-atmosphere');
  if (!old || old.userData.dttVolumeDimmed) return;
  old.userData.dttVolumeDimmed = true;
  old.traverse((obj) => {
    if (obj.isMesh && obj.material && obj.material.opacity != null) {
      obj.material.opacity *= 0.18;
      obj.material.needsUpdate = true;
    }
    if (obj.isSprite && obj.material && obj.material.opacity != null) {
      obj.material.opacity *= 0.45;
    }
  });
}

function applyVolume(renderer, scene) {
  if (!scene || scene.userData[FLAG]) return false;
  if (!scene.getObjectByName('dtt-atmosphere') && !(window.__dttAtmosphere && window.__dttAtmosphere.applied)) {
    return false;
  }

  scene.userData[FLAG] = true;
  dimAtmospherePlanes(scene);

  // Keep a bright daylight hall, but give far air a little more recession
  // so shafts and near columns can read against a softer shrine.
  const fogColor = 0xe4d8c4;
  scene.fog = new THREE.Fog(fogColor, 11, 32);
  scene.background = new THREE.Color(0xe3d6c0);
  renderer.setClearColor(0xe3d6c0, 1);

  scene.traverse((obj) => {
    if (obj.isAmbientLight) {
      obj.intensity = Math.min(obj.intensity, 1.08);
      obj.color.setHex(0xfff1de);
    }
    if (obj.isHemisphereLight) {
      obj.intensity = Math.min(obj.intensity, 0.98);
      obj.color.setHex(0xfff3e4);
      obj.groundColor.setHex(0xb89268);
    }
    if (obj.isDirectionalLight) {
      if (obj.position.z > 8) {
        obj.color.setHex(0xfff0c0);
        obj.intensity = Math.max(obj.intensity, 2.35);
      } else if (obj.name !== 'dtt-atmosphere-fill' && obj.name !== 'dtt-volume-fill') {
        obj.color.setHex(0xfff6ea);
        obj.intensity = Math.min(Math.max(obj.intensity, 0.42), 0.7);
      }
    }
    if (obj.isSpotLight && obj.position.z < -4) {
      obj.color.setHex(0xffe3ae);
      obj.intensity = Math.max(obj.intensity, 2.2);
      obj.penumbra = 0.75;
    }
    if (obj.isMesh && obj.material && obj.material.isMeshBasicMaterial && obj.geometry && obj.geometry.type === 'PlaneGeometry') {
      const params = obj.geometry.parameters || {};
      if (Math.abs((params.width || 0) - 1.15) < 0.05 && Math.abs((params.height || 0) - 2.1) < 0.05) {
        obj.material.color.setHex(0xfff6de);
        obj.material.opacity = 1;
      }
    }
  });

  const group = new THREE.Group();
  group.name = GROUP;
  const softMap = softTexture();
  const moteMap = moteTexture();
  const uniforms = [];
  const motes = [];

  // Sun travels roughly from the open front-right, down and toward the shrine.
  // Side-window shafts follow that direction so they cross the nave and stay
  // readable from the default camera (looking down the aisle).
  const shafts = [
    // Near right / left — hero beams in the mid-foreground.
    { start: new THREE.Vector3(6.88, 3.55, 5.5), end: new THREE.Vector3(1.35, 0.12, 1.05), r0: 0.42, r1: 0.95, density: 2.15, core: 2.8, noise: 0.7, motes: 160, pool: 1.55, aperture: 0.95 },
    { start: new THREE.Vector3(-6.88, 3.55, 5.5), end: new THREE.Vector3(-1.5, 0.12, 1.25), r0: 0.4, r1: 0.88, density: 1.85, core: 2.5, noise: 0.7, motes: 130, pool: 1.35, aperture: 0.8 },
    // Mid hall.
    { start: new THREE.Vector3(6.88, 3.5, 0.5), end: new THREE.Vector3(1.45, 0.12, -3.35), r0: 0.4, r1: 1.0, density: 2.0, core: 2.6, noise: 0.65, motes: 130, pool: 1.45, aperture: 0.85 },
    { start: new THREE.Vector3(-6.88, 3.5, 0.5), end: new THREE.Vector3(-1.6, 0.12, -3.05), r0: 0.38, r1: 0.92, density: 1.7, core: 2.3, noise: 0.65, motes: 110, pool: 1.2, aperture: 0.7 },
    // Near the shrine — lights the air before the niche.
    { start: new THREE.Vector3(6.88, 3.45, -5.0), end: new THREE.Vector3(1.2, 0.22, -8.3), r0: 0.38, r1: 0.85, density: 1.55, core: 2.1, noise: 0.55, motes: 90, pool: 1.05, aperture: 0.65 },
    { start: new THREE.Vector3(-6.88, 3.45, -5.0), end: new THREE.Vector3(-1.35, 0.22, -8.1), r0: 0.36, r1: 0.8, density: 1.35, core: 1.9, noise: 0.55, motes: 80, pool: 0.95, aperture: 0.55 },
  ];

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const poolGeo = new THREE.CircleGeometry(1, 36);

  shafts.forEach((spec) => {
    const dir = spec.end.clone().sub(spec.start);
    const length = dir.length();
    dir.normalize();
    const mid = spec.start.clone().addScaledVector(dir, length * 0.5);
    const rMax = Math.max(spec.r0, spec.r1) * 2.15;

    const mat = volumeMaterial({
      color: 0xffefc4,
      density: spec.density,
      core: spec.core,
      noise: spec.noise,
      length,
      r0: spec.r0,
      r1: spec.r1,
      scale: rMax,
    });
    const vol = new THREE.Mesh(boxGeo, mat);
    vol.position.copy(mid);
    orientFromY(vol, dir);
    vol.scale.set(rMax, length, rMax);
    vol.renderOrder = 6;
    noHit(vol);
    group.add(vol);
    uniforms.push(mat.uniforms);

    // Floor pool where the beam meets the pavement — light as a medium, not a decal-only trick.
    const poolMat = new THREE.MeshBasicMaterial({
      map: softMap,
      color: 0xffe7b8,
      transparent: true,
      opacity: 0.42 * (spec.pool || 1),
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(spec.end.x, 0.03, spec.end.z);
    pool.scale.set(spec.pool * 1.15, spec.pool * 1.7, 1);
    pool.renderOrder = 5;
    noHit(pool);
    group.add(pool);

    // Aperture core at the window — the light source reading.
    const aper = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softMap,
      color: 0xfff0c8,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.55 * (spec.aperture || 1),
      toneMapped: false,
    }));
    aper.scale.set(2.4 * spec.aperture, 3.1 * spec.aperture, 1);
    aper.position.copy(spec.start);
    aper.renderOrder = 7;
    noHit(aper);
    group.add(aper);

    if (spec.motes > 0) {
      const count = spec.motes;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const along = Math.random();
        const rad = THREE.MathUtils.lerp(spec.r0, spec.r1, along) * Math.sqrt(Math.random()) * 0.72;
        const ang = Math.random() * Math.PI * 2;
        const local = new THREE.Vector3(Math.cos(ang) * rad, along * length - length * 0.5, Math.sin(ang) * rad);
        const world = local.applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        ).add(mid);
        pos[i * 3] = world.x;
        pos[i * 3 + 1] = world.y;
        pos[i * 3 + 2] = world.z;
        seed[i] = Math.random();
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        map: moteMap,
        color: 0xffe9b8,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
        size: 0.085,
        sizeAttenuation: true,
        toneMapped: false,
      }));
      pts.renderOrder = 8;
      noHit(pts);
      group.add(pts);
      motes.push({
        pts,
        mid: mid.clone(),
        dir: dir.clone(),
        quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir),
        length,
        r0: spec.r0,
        r1: spec.r1,
        seed,
        pos,
      });
    }
  });

  // Shrine-front volume: air in front of the niche is itself lit.
  const shrineDir = new THREE.Vector3(0, -0.15, 1).normalize();
  const shrineLen = 4.6;
  const shrineStart = new THREE.Vector3(0, 2.55, -10.1);
  const shrineMid = shrineStart.clone().addScaledVector(shrineDir, shrineLen * 0.5);
  const shrineScale = 3.4;
  const shrineMat = volumeMaterial({
    color: 0xffe4b0,
    density: 0.48,
    core: 1.35,
    noise: 0.4,
    length: shrineLen,
    r0: 0.55,
    r1: 1.25,
    scale: shrineScale,
  });
  const shrineVol = new THREE.Mesh(boxGeo, shrineMat);
  shrineVol.position.copy(shrineMid);
  orientFromY(shrineVol, shrineDir);
  shrineVol.scale.set(shrineScale, shrineLen, shrineScale);
  shrineVol.renderOrder = 6;
  noHit(shrineVol);
  group.add(shrineVol);
  uniforms.push(shrineMat.uniforms);

  const shrineGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softMap,
    color: 0xffe3b0,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    opacity: 0.18,
    toneMapped: false,
  }));
  shrineGlow.scale.set(4.2, 4.8, 1);
  shrineGlow.position.set(0, 2.3, -9.55);
  shrineGlow.renderOrder = 7;
  noHit(shrineGlow);
  group.add(shrineGlow);

  scene.add(group);

  // A slightly stronger raking fill so near columns catch volume from the right.
  const rake = new THREE.DirectionalLight(0xffe2b0, 0.55);
  rake.position.set(14, 10, 8);
  rake.name = 'dtt-volume-fill';
  scene.add(rake);

  const clock0 = performance.now();
  scene.userData.dttVolumeTick = {
    uniforms,
    motes,
    reduced: reduced(),
    t0: clock0,
  };

  window.__dttVolume = {
    applied: true,
    reduced: reduced(),
    group: GROUP,
    shafts: shafts.length,
  };
  return true;
}

function tickVolume(scene) {
  const tick = scene && scene.userData.dttVolumeTick;
  if (!tick) return;
  const t = (performance.now() - tick.t0) / 1000;
  const motion = !tick.reduced;
  tick.uniforms.forEach((u) => {
    u.uTime.value = motion ? t : 0;
    u.uReduced.value = motion ? 0 : 1;
    // Inv model is updated on each volume mesh below via a shared walk.
  });
  const group = scene.getObjectByName(GROUP);
  if (group) {
    group.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.material.uniforms && obj.material.uniforms.uInvModel) {
        obj.material.uniforms.uInvModel.value.copy(obj.matrixWorld).invert();
      }
    });
  }
  if (!motion) return;
  const tmp = tick._tmp || (tick._tmp = new THREE.Vector3());
  tick.motes.forEach((m) => {
    const arr = m.pos;
    for (let i = 0; i < m.seed.length; i++) {
      const drift = (t * (0.08 + m.seed[i] * 0.12) + m.seed[i]) % 1;
      const along = drift;
      const rad = THREE.MathUtils.lerp(m.r0, m.r1, along) * (0.15 + 0.6 * m.seed[(i + 3) % m.seed.length]);
      const ang = m.seed[i] * Math.PI * 2 + t * 0.12;
      tmp.set(Math.cos(ang) * rad, along * m.length - m.length * 0.5, Math.sin(ang) * rad);
      tmp.applyQuaternion(m.quat).add(m.mid);
      arr[i * 3] = tmp.x;
      arr[i * 3 + 1] = tmp.y;
      arr[i * 3 + 2] = tmp.z;
    }
    m.pts.geometry.attributes.position.needsUpdate = true;
  });
}

function ensureVolumeHook(scene) {
  if (!scene) return;
  const current = scene.onBeforeRender;
  if (current && current.__dttVolume) return;
  const prev = current;
  const hook = function (renderer, sc, camera) {
    if (typeof prev === 'function' && !prev.__dttVolume) {
      try { prev.apply(this, arguments); } catch (e) { /* keep ritual loop going */ }
    }
    const target = sc || this;
    if (target && !target.userData[FLAG]) {
      try {
        applyVolume(renderer, target, camera);
      } catch (err) {
        target.userData[FLAG] = true;
        window.__dttVolume = { applied: false, error: String((err && err.message) || err) };
      }
    }
    try { tickVolume(target); } catch (e) { /* never break the ritual loop */ }
  };
  hook.__dttVolume = true;
  scene.onBeforeRender = hook;
  scene.userData.dttVolumeFn = hook;
}

const objProto = THREE.Object3D && THREE.Object3D.prototype;
if (objProto && typeof objProto.updateMatrixWorld === 'function' && !objProto.__dttVolumeWrapped) {
  const originalUpdate = objProto.updateMatrixWorld;
  objProto.updateMatrixWorld = function () {
    const result = originalUpdate.apply(this, arguments);
    if (this && this.isScene) ensureVolumeHook(this);
    return result;
  };
  objProto.__dttVolumeWrapped = true;
  window.__dttVolume = window.__dttVolume || { hooked: true, via: 'scene-onBeforeRender' };
} else {
  window.__dttVolume = { applied: false, error: 'scene-hook-unavailable' };
}
