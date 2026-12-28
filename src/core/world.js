import * as THREE from 'three';
import { COLORS, toon, sharedGeo } from './palette.js';

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function addLights(scene, { size = 30, target = new THREE.Vector3(), dir = new THREE.Vector3(-0.5, 1, 0.6) } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9ad48a, 1.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.9);
  sun.position.copy(target).add(dir.clone().normalize().multiplyScalar(40));
  sun.target.position.copy(target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera;
  c.left = -size; c.right = size; c.top = size; c.bottom = -size;
  c.near = 1; c.far = 120;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  return { hemi, sun };
}

/** Screen-space vertical gradient used as scene.background. */
export function skyTexture(top = '#7fd3ff', bottom = '#fff1d6') {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const sph = (r) => sharedGeo(`wsph${r}`, () => new THREE.SphereGeometry(r, 16, 12));

/** Puffy five-point star used as the collectible everywhere. */
export function starGeometry() {
  return sharedGeo('star', () => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.5 : 0.24;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 3 });
    g.center();
    return g;
  });
}

export function makeStar(color = COLORS.gold) {
  const m = new THREE.Mesh(starGeometry(), toon(color, { emissive: 0x332200 }));
  m.castShadow = true;
  return m;
}

export function makeGem(color = 0x4cc9f0) {
  const m = new THREE.Mesh(sharedGeo('gem', () => new THREE.OctahedronGeometry(0.28, 0)), toon(color, { flat: true, emissive: 0x111122 }));
  m.scale.y = 1.3;
  m.castShadow = true;
  return m;
}

export function makeMushroom(capColor = 0xff5d73) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(sharedGeo('mushStem', () => new THREE.CylinderGeometry(0.35, 0.45, 0.7, 12)), toon(COLORS.icing));
  stem.position.y = 0.35;
  const cap = new THREE.Mesh(sharedGeo('mushCap', () => new THREE.SphereGeometry(0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), toon(capColor));
  cap.position.y = 0.6;
  cap.scale.y = 0.75;
  g.add(stem, cap);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const dot = new THREE.Mesh(sph(0.13), toon(COLORS.white));
    dot.position.set(Math.cos(a) * 0.55, 1.1, Math.sin(a) * 0.55);
    dot.scale.y = 0.4;
    g.add(dot);
  }
  stem.castShadow = cap.castShadow = true;
  g.userData.cap = cap;
  return g;
}

