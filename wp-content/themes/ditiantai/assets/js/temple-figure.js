/**
 * Temple figure layer (rev-20261202-t260).
 *
 * Additive swap of the third-person hall walker only.
 * Keeps the dttPilgrim group, userData.rig joints, and temple.js
 * walk / follow / bow / sit / palms animation. Rebuilds meshes as
 * original box parts so head, torso, arms and legs read as blocks.
 *
 * Original procedural geometry only. No third-party skins, models,
 * trademarks, or copyrighted character assets.
 */
import * as THREE from './vendor/three.module.min.js';

const VERSION = '0.1.23-t260';

function mat(color, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color,
    roughness: 0.72,
    metalness: 0.04,
    flatShading: true,
  }, extra || {}));
}

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x || 0, y || 0, z || 0);
  mesh.name = 'dttFigurePart';
  parent.add(mesh);
  return mesh;
}

function stripMeshes(node) {
  if (!node) return;
  const drop = [];
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.isMesh || child.isLine || child.isPoints) drop.push(child);
  }
  for (let i = 0; i < drop.length; i++) {
    const mesh = drop[i];
    node.remove(mesh);
    if (mesh.geometry && mesh.geometry.dispose) mesh.geometry.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (let j = 0; j < mats.length; j++) {
      if (mats[j] && mats[j].dispose) mats[j].dispose();
    }
  }
}

function buildFigure(rig) {
  const robe = mat(0xc4ae86);
  const robeDeep = mat(0xa8926a);
  const lining = mat(0x2a261e);
  const gold = mat(0xc6a15b, { roughness: 0.42, metalness: 0.55 });
  const skin = mat(0xc4a07a, { roughness: 0.62 });
  const hair = mat(0x1a1612, { roughness: 0.52, metalness: 0.05 });
  const shoe = mat(0x1c1814, { roughness: 0.84 });
  const trouser = mat(0x3a3428, { roughness: 0.8 });
  const eye = mat(0x1c1410, { roughness: 0.45 });
  const brow = mat(0x151210, { roughness: 0.5 });
  const lip = mat(0x8a5a4a, { roughness: 0.65 });
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x1a120c,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });

  stripMeshes(rig.root);
  stripMeshes(rig.pelvis);
  stripMeshes(rig.spine);
  stripMeshes(rig.head);
  stripMeshes(rig.lThigh);
  stripMeshes(rig.rThigh);
  stripMeshes(rig.lShin);
  stripMeshes(rig.rShin);
  stripMeshes(rig.lArm);
  stripMeshes(rig.rArm);
  stripMeshes(rig.lFore);
  stripMeshes(rig.rFore);

  const shadow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.34), shadowMat);
  shadow.position.set(0, 0.02, 0.02);
  shadow.name = 'dttFigureShadow';
  rig.root.add(shadow);
  rig.shadow = shadow;

  // Hip / short tunic hem — short enough that box legs stay readable.
  box(rig.pelvis, 0.38, 0.16, 0.24, robe, 0, -0.04, 0.01);
  box(rig.pelvis, 0.40, 0.05, 0.26, gold, 0, 0.04, 0.01);
  box(rig.pelvis, 0.05, 0.18, 0.02, gold, 0, -0.08, 0.14);

  box(rig.lThigh, 0.14, 0.40, 0.14, trouser, 0, -0.20, 0);
  box(rig.rThigh, 0.14, 0.40, 0.14, trouser, 0, -0.20, 0);
  box(rig.lShin, 0.13, 0.34, 0.13, trouser, 0, -0.17, 0);
  box(rig.rShin, 0.13, 0.34, 0.13, trouser, 0, -0.17, 0);
  box(rig.lShin, 0.15, 0.08, 0.24, shoe, 0, -0.38, -0.05);
  box(rig.rShin, 0.15, 0.08, 0.24, shoe, 0, -0.38, -0.05);

  // Torso as a clear robe block, with a darker placket — not a tapered cylinder.
  box(rig.spine, 0.36, 0.50, 0.22, robe, 0, 0.26, 0);
  box(rig.spine, 0.08, 0.42, 0.04, lining, 0, 0.26, -0.11);
  box(rig.spine, 0.02, 0.42, 0.045, gold, 0, 0.26, -0.12);
  box(rig.spine, 0.42, 0.12, 0.24, robe, 0, 0.48, 0);
  box(rig.spine, 0.22, 0.05, 0.20, robeDeep, 0, 0.56, 0);
  box(rig.spine, 0.10, 0.10, 0.10, skin, 0, 0.60, 0);

  box(rig.lArm, 0.14, 0.30, 0.14, robe, 0, -0.15, 0);
  box(rig.rArm, 0.14, 0.30, 0.14, robe, 0, -0.15, 0);
  box(rig.lFore, 0.13, 0.24, 0.13, robeDeep, 0, -0.12, 0);
  box(rig.rFore, 0.13, 0.24, 0.13, robeDeep, 0, -0.12, 0);
  box(rig.lFore, 0.14, 0.04, 0.14, gold, 0, -0.24, 0);
  box(rig.rFore, 0.14, 0.04, 0.14, gold, 0, -0.24, 0);
  const lHand = box(rig.lFore, 0.11, 0.11, 0.11, skin, 0, -0.31, 0);
  const rHand = box(rig.rFore, 0.11, 0.11, 0.11, skin, 0, -0.31, 0);
  rig.lHand = lHand;
  rig.rHand = rHand;

  // Cubic head, black hair as slabs, bun at the back. Front faces -Z.
  const head = rig.head;
  box(head, 0.28, 0.28, 0.28, skin, 0, 0.02, 0);
  box(head, 0.30, 0.09, 0.22, hair, 0, 0.145, 0.05);
  box(head, 0.26, 0.14, 0.10, hair, 0, 0.04, 0.13);
  box(head, 0.05, 0.13, 0.18, hair, -0.145, 0.06, 0.04);
  box(head, 0.05, 0.13, 0.18, hair, 0.145, 0.06, 0.04);
  box(head, 0.20, 0.03, 0.04, hair, 0, 0.12, -0.13);
  box(head, 0.12, 0.10, 0.12, hair, 0, 0.06, 0.22);
  box(head, 0.08, 0.025, 0.08, gold, 0, 0.01, 0.22);

  box(head, 0.04, 0.10, 0.06, skin, -0.16, 0.00, 0);
  box(head, 0.04, 0.10, 0.06, skin, 0.16, 0.00, 0);

  box(head, 0.07, 0.02, 0.03, brow, -0.055, 0.055, -0.14);
  box(head, 0.07, 0.02, 0.03, brow, 0.055, 0.055, -0.14);
  box(head, 0.06, 0.04, 0.035, eye, -0.055, 0.015, -0.15);
  box(head, 0.06, 0.04, 0.035, eye, 0.055, 0.015, -0.15);
  box(head, 0.04, 0.05, 0.05, skin, 0, -0.02, -0.15);
  box(head, 0.06, 0.016, 0.02, lip, 0, -0.08, -0.145);
}

function applyFigure(pilgrim) {
  if (!pilgrim || pilgrim.userData.blockFigure) return false;
  const rig = pilgrim.userData.rig;
  if (!rig || !rig.root || !rig.pelvis || !rig.spine || !rig.head) return false;
  if (!rig.lThigh || !rig.rThigh || !rig.lShin || !rig.rShin) return false;
  if (!rig.lArm || !rig.rArm || !rig.lFore || !rig.rFore) return false;
  try {
    buildFigure(rig);
  } catch (err) {
    window.__dttFigure = { applied: false, error: String(err && err.message ? err.message : err), version: VERSION };
    return false;
  }
  pilgrim.userData.blockFigure = true;
  pilgrim.userData.figureVersion = VERSION;
  window.__dttFigure = {
    applied: true,
    version: VERSION,
    name: pilgrim.name || 'dttPilgrim',
    joints: Object.keys(rig),
    object: pilgrim,
  };
  window.__dttPilgrim = pilgrim;
  return true;
}

function scanScene(scene) {
  if (!scene || scene.userData._dttFigureDone) return false;
  const pilgrim = scene.getObjectByName('dttPilgrim');
  if (!pilgrim) return false;
  const ok = applyFigure(pilgrim);
  if (ok) scene.userData._dttFigureDone = true;
  return ok;
}

const origRender = THREE.WebGLRenderer.prototype.render;
if (origRender && !THREE.WebGLRenderer.prototype.__dttFigureWrapped) {
  THREE.WebGLRenderer.prototype.render = function (scene, camera) {
    if (scene) scanScene(scene);
    return origRender.apply(this, arguments);
  };
  THREE.WebGLRenderer.prototype.__dttFigureWrapped = true;
}

const objProto = THREE.Object3D && THREE.Object3D.prototype;
if (objProto && typeof objProto.updateMatrixWorld === 'function' && !objProto.__dttFigureWrapped) {
  const originalUpdate = objProto.updateMatrixWorld;
  objProto.updateMatrixWorld = function () {
    const result = originalUpdate.apply(this, arguments);
    if (this && this.isScene) {
      scanScene(this);
      if (window.__dttFreezePilgrimYaw != null) {
        const p = window.__dttPilgrim || this.getObjectByName('dttPilgrim');
        if (p) p.rotation.y = window.__dttFreezePilgrimYaw;
      }
    }
    return result;
  };
  objProto.__dttFigureWrapped = true;
  window.__dttFigure = window.__dttFigure || { hooked: true, via: 'updateMatrixWorld', version: VERSION, applied: false };
} else {
  window.__dttFigure = window.__dttFigure || { applied: false, version: VERSION, pending: true };
}
