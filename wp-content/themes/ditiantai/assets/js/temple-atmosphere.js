/**
 * Temple atmosphere (rev-20261202-t244).
 * Additive hook after temple.js. Imports the same Three.js module URL
 * so a prototype wrap on WebGLRenderer.render can see the live scene
 * without rewriting temple.js or touching the ritual state machine.
 *
 * Adjusts fog, key/fill contrast, shrine bloom, dust, and adds soft
 * warm window shafts. Does not replace models, pilgrimage, audio, or
 * click / keyboard handlers. Shaft meshes have an empty raycast so
 * they cannot steal floor or ritual hits.
 */
import * as THREE from './vendor/three.module.min.js';

const FLAG = 'dttAtmosphere';
const GROUP = 'dtt-atmosphere';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function beamTexture() {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const data = img.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const along = Math.sin(v * Math.PI);
    const head = Math.pow(1 - v, 0.32);
    for (let x = 0; x < w; x++) {
      const u = (x / (w - 1)) * 2 - 1;
      const side = Math.pow(1 - Math.min(1, Math.abs(u)), 1.65);
      const a = Math.max(0, Math.min(1, side * along * head));
      const i = (y * w + x) * 4;
      data[i] = 255;
      data[i + 1] = 236;
      data[i + 2] = 200;
      data[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function softSpriteTexture() {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,236,200,1)');
  g.addColorStop(0.35, 'rgba(255,226,178,0.45)');
  g.addColorStop(1, 'rgba(255,236,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function noHit(obj) {
  obj.raycast = function () {};
  obj.traverse((child) => {
    child.raycast = function () {};
  });
}

function glowSprite(map, color, opacity, sx, sy, x, y, z) {
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({
    map,
    color,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    opacity,
  }));
  spr.scale.set(sx, sy, 1);
  spr.position.set(x, y, z);
  noHit(spr);
  return spr;
}

function applyAtmosphere(renderer, scene) {
  if (!scene || scene.userData[FLAG]) return;
  scene.userData[FLAG] = true;

  const fogColor = 0xe6dfd2;
  scene.fog = new THREE.Fog(fogColor, 12, 36);
  scene.background = new THREE.Color(0xe4dccb);
  renderer.setClearColor(0xe4dccb, 1);
  if (typeof renderer.toneMappingExposure === 'number') {
    renderer.toneMappingExposure = 1.12;
  }

  scene.traverse((obj) => {
    if (obj.isAmbientLight) {
      obj.intensity = Math.min(obj.intensity, 1.22);
      obj.color.setHex(0xfff4e4);
    }
    if (obj.isHemisphereLight) {
      obj.intensity = Math.min(obj.intensity, 1.12);
      obj.color.setHex(0xf4f1ea);
      obj.groundColor.setHex(0xc4a882);
    }
    if (obj.isDirectionalLight) {
      // Key sun sits high and in front (z ≈ 22). Give it a slightly
      // warmer colour and more weight so columns read with volume.
      if (obj.position.z > 8) {
        obj.color.setHex(0xfff1c4);
        obj.intensity = Math.max(obj.intensity, 2.15);
      } else {
        obj.color.setHex(0xfff8ee);
        obj.intensity = Math.min(Math.max(obj.intensity, 0.55), 0.85);
      }
    }
    if (obj.isSpotLight && obj.position.z < -4) {
      obj.color.setHex(0xffe8bc);
      obj.intensity = Math.max(obj.intensity, 2.05);
      obj.penumbra = 0.7;
    }
    // Dust is the large, hall-wide point cloud (smoke is ~90 points
    // and sits on the incense burner). Tick only writes positions.
    if (obj.isPoints && obj.geometry && obj.material) {
      const count = obj.geometry.getAttribute('position') && obj.geometry.getAttribute('position').count;
      if (count && count >= 180 && obj.material.opacity != null) {
        obj.material.color.setHex(0xffe7bf);
        obj.material.size = Math.max(obj.material.size || 0, 0.07);
        obj.material.opacity = Math.max(obj.material.opacity, 0.22);
        obj.material.needsUpdate = true;
      }
    }
    // Soften the built-in window panes toward warm daylight.
    if (obj.isMesh && obj.material && obj.material.isMeshBasicMaterial && obj.geometry && obj.geometry.type === 'PlaneGeometry') {
      const params = obj.geometry.parameters || {};
      if (Math.abs((params.width || 0) - 1.15) < 0.05 && Math.abs((params.height || 0) - 2.1) < 0.05) {
        obj.material.color.setHex(0xfff4e0);
        obj.material.opacity = 0.96;
      }
    }
  });

  const group = new THREE.Group();
  group.name = GROUP;
  const beamMap = beamTexture();
  const softMap = softSpriteTexture();

  const windowXs = [-6.88, 6.88];
  const windowZs = [5.5, 0.5, -5];
  windowXs.forEach((wx) => {
    windowZs.forEach((wz) => {
      const inward = wx > 0 ? -1 : 1;
      const mat = new THREE.MeshBasicMaterial({
        map: beamMap,
        color: 0xffefd0,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 7.4), mat);
      shaft.position.set(wx + inward * 2.55, 2.55, wz);
      shaft.rotation.y = wx > 0 ? -Math.PI / 2 : Math.PI / 2;
      shaft.rotation.z = inward * 0.22;
      noHit(shaft);
      group.add(shaft);

      // A second, flatter wash so the beam has a little thickness.
      const wash = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6.6), mat.clone());
      wash.material.opacity = 0.16;
      wash.position.set(wx + inward * 2.1, 2.35, wz + 0.28);
      wash.rotation.y = (wx > 0 ? -Math.PI / 2 : Math.PI / 2) + inward * 0.18;
      wash.rotation.z = inward * 0.12;
      noHit(wash);
      group.add(wash);

      group.add(glowSprite(softMap, 0xffe7bc, 0.28, 2.8, 3.2, wx + inward * 0.45, 3.4, wz));
    });
  });

  // Larger, slower shrine bloom — a sibling, so temple.js can keep
  // pulsing the original sprite's opacity.
  group.add(glowSprite(softMap, 0xffe3b0, 0.2, 6.4, 7.2, 0, 2.35, -9.7));
  group.add(glowSprite(softMap, 0xfff0d0, 0.12, 3.4, 3.8, 0, 2.4, -9.5));

  // Soft lantern volumes along the nave, not new fixtures.
  [6.4, 2.2, -1.8].forEach((z) => {
    group.add(glowSprite(softMap, 0xffe2a8, 0.16, 3.6, 3.2, 0, 5.35, z));
  });
  [-2.15, 2.15].forEach((x) => {
    group.add(glowSprite(softMap, 0xffe2a8, 0.14, 3.2, 2.8, x, 5.15, -7.2));
  });

  // A long, faint aisle haze (horizontal, not a camera-facing tower).
  const aisleMat = new THREE.MeshBasicMaterial({
    map: beamMap,
    color: 0xffebd0,
    transparent: true,
    opacity: 0.10,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const aisle = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 15), aisleMat);
  aisle.rotation.x = -Math.PI / 2;
  aisle.position.set(0, 1.65, -1.0);
  noHit(aisle);
  group.add(aisle);

  scene.add(group);

  const sideFill = new THREE.DirectionalLight(0xffe6c4, 0.4);
  sideFill.position.set(-16, 8, 2);
  sideFill.name = 'dtt-atmosphere-fill';
  scene.add(sideFill);

  window.__dttAtmosphere = {
    applied: true,
    reduced: reduced(),
    group: GROUP,
  };
}

// This Three.js build assigns renderer.render on the instance, not the
// prototype, so a prototype wrap never fires. temple.js also keeps the
// renderer private. The live scene still calls updateMatrixWorld and
// then scene.onBeforeRender(renderer, scene, camera) every frame, which
// is a safe additive hook after temple.js has already booted.
function armScene(scene) {
  if (!scene || scene.userData.dttAtmosphereArmed) return;
  scene.userData.dttAtmosphereArmed = true;
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = function (renderer, sc, camera) {
    if (typeof prev === 'function') {
      try { prev.apply(this, arguments); } catch (e) { /* keep ritual loop going */ }
    }
    const target = sc || this;
    if (target && !target.userData[FLAG]) {
      try {
        applyAtmosphere(renderer, target, camera);
      } catch (err) {
        target.userData[FLAG] = true;
        window.__dttAtmosphere = { applied: false, error: String(err && err.message || err) };
      }
    }
  };
}

const objProto = THREE.Object3D && THREE.Object3D.prototype;
if (objProto && typeof objProto.updateMatrixWorld === 'function' && !objProto.__dttAtmosphereWrapped) {
  const originalUpdate = objProto.updateMatrixWorld;
  objProto.updateMatrixWorld = function () {
    if (this && this.isScene) armScene(this);
    return originalUpdate.apply(this, arguments);
  };
  objProto.__dttAtmosphereWrapped = true;
  window.__dttAtmosphere = window.__dttAtmosphere || { hooked: true, via: 'scene-onBeforeRender' };
} else {
  window.__dttAtmosphere = { applied: false, error: 'scene-hook-unavailable' };
}
