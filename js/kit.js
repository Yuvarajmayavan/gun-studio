// Shape kit: every gun and accessory is made from these few shapes.
// Space: centimetres. Muzzle points to +X, up is +Y, right side of the gun is +Z.
// These are outer shells for games. There are no inner parts.
import * as THREE from '../vendor/three.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from '../vendor/three.js';

// Outline from [x, y, cornerRadius?] points.
export function outline(pts, Type = THREE.Shape) {
  const s = new Type();
  const n = pts.length;
  // Always go the same way round, or three.js fills the holes in.
  if (pts.reduce((a, p, i) => { const q = pts[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = [...pts].reverse();
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const r = Math.min(p[2] || 0, la * 0.49, lc * 0.49);
    if (r < 0.01) { i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]); return; }
    const x1 = p[0] + (a[0] - p[0]) / la * r, y1 = p[1] + (a[1] - p[1]) / la * r;
    const x2 = p[0] + (c[0] - p[0]) / lc * r, y2 = p[1] + (c[1] - p[1]) / lc * r;
    i ? s.lineTo(x1, y1) : s.moveTo(x1, y1);
    s.quadraticCurveTo(p[0], p[1], x2, y2);
  });
  s.closePath();
  return s;
}

// Long rounded slot, used for holes and raised details.
export const slot = (x0, x1, y, h) => [[x0, y - h / 2, h / 2], [x1, y - h / 2, h / 2], [x1, y + h / 2, h / 2], [x0, y + h / 2, h / 2]];

function extrude(pts, d, { b = 0.15, seg = 1, holes = [], curve = 4 } = {}) {
  const s = outline(pts);
  for (const h of holes) s.holes.push(outline(h, THREE.Path));
  const inner = Math.max(d - 2 * b, 0.01);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: inner, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b,
    bevelSegments: seg, curveSegments: curve,
  });
  g.translate(0, 0, -inner / 2);
  return g;
}

const clean = g => {
  const o = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(o.attributes)) if (k !== 'position') o.deleteAttribute(k);
  o.clearGroups();
  return o;
};

// Box-projected UVs, 1 unit = 1 cm. Each skin sets its own repeat.
function projectUV(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
    [a, b, c].forEach((v, k) => {
      const j = (i + k) * 2;
      if (z >= x && z >= y) { uv[j] = v.x; uv[j + 1] = v.y; }
      else if (y >= x) { uv[j] = v.x; uv[j + 1] = v.z; }
      else { uv[j] = v.z; uv[j + 1] = v.y; }
    });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Kit {
  constructor() { this.zones = {}; this.m = null; }
  add(zone, geo) {
    const g = clean(geo);
    if (this.m) g.applyMatrix4(this.m);
    (this.zones[zone] ||= []).push(g);
    return this;
  }
  // Draw everything inside fn moved and turned.
  at({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }, fn) {
    const old = this.m;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
    this.m = old ? old.clone().multiply(m) : m;
    fn(); this.m = old;
    return this;
  }
  // Side outline with thickness d.
  plate(zone, pts, d, o = {}) {
    const g = extrude(pts, d, o);
    if (o.z) g.translate(0, 0, o.z);
    return this.add(zone, g);
  }
  // Same plate on both sides.
  pair(zone, pts, d, z, o = {}) { return this.plate(zone, pts, d, { ...o, z }).plate(zone, pts, d, { ...o, z: -z }); }
  box(zone, x0, x1, y0, y1, d, o = {}) {
    const r = o.r || 0;
    return this.plate(zone, [[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]], d, o);
  }
  // Cross-section [z, y] pushed along X.
  prism(zone, pts, x0, x1, o = {}) {
    const g = extrude(pts.map(p => [-p[0], p[1], p[2]]), x1 - x0, o);
    g.rotateY(Math.PI / 2).translate((x0 + x1) / 2, o.y || 0, o.z || 0);
    return this.add(zone, g);
  }
  // Round part along X from [x, radius] points.
  turn(zone, prof, { y = 0, z = 0, seg = 20 } = {}) {
    const pts = prof.map(([x, r]) => new THREE.Vector2(Math.max(r, 0.0001), x));
    const g = new THREE.LatheGeometry(pts, seg);
    g.rotateZ(-Math.PI / 2);
    g.translate(0, y, z);
    return this.add(zone, g);
  }
  rod(zone, r, x0, x1, o = {}) {
    const c = Math.min(o.c ?? 0.12, r * 0.5);
    return this.turn(zone, [[x0, 0], [x0, r - c], [x0 + c, r], [x1 - c, r], [x1, r - c], [x1, 0]], o);
  }
  // Open tube: you can look into the end.
  tube(zone, r, ri, x0, x1, o = {}) {
    const c = Math.min(0.12, (r - ri) * 0.4), deep = o.deep ?? 2.5;
    this.turn(zone, [[x0, 0], [x0, r - c], [x0 + c, r], [x1 - c, r], [x1, r - c], [x1, ri], [x1 - deep, ri]], o);
    return this.turn('void', [[x1 - deep, ri], [x1 - deep, 0]], o);
  }
  // Pins and screws across the gun.
  pin(zone, x, y, z, r = 0.35, h = 0.2) {
    for (const s of [1, -1]) {
      const g = new THREE.CylinderGeometry(r * 0.85, r, h, 10);
      g.rotateX(s * Math.PI / 2).translate(x, y, s * z);
      this.add(zone, g);
    }
    return this;
  }
  ball(zone, r, x, y, z) { return this.add(zone, new THREE.SphereGeometry(r, 14, 10).translate(x, y, z)); }
  disc(zone, r, x, y = 0, z = 0) { return this.add(zone, new THREE.CircleGeometry(r, 24).rotateY(x < 0 ? -Math.PI / 2 : Math.PI / 2).translate(x, y, z)); }
  // Accessory rail with teeth. dir 1 = teeth up, -1 = teeth down.
  rail(zone, x0, x1, y, dir = 1, w = 2.1) {
    const pts = [[x0, y - 0.35 * dir]], n = Math.floor((x1 - x0) / 1);
    const pad = (x1 - x0 - n + 0.45) / 2;
    for (let i = 0; i < n; i++) {
      const a = x0 + pad + i;
      pts.push([a, y - 0.35 * dir], [a, y], [a + 0.55, y], [a + 0.55, y - 0.35 * dir]);
    }
    pts.push([x1, y - 0.35 * dir], [x1, y - 0.75 * dir], [x0, y - 0.75 * dir]);
    if (dir > 0) pts.reverse();
    return this.plate(zone, pts, w, { b: 0 });
  }
  done(name) {
    const group = new THREE.Group();
    group.name = name;
    for (const [zone, list] of Object.entries(this.zones)) {
      let g = mergeGeometries(list, false);
      g = toCreasedNormals(g, 0.62);
      projectUV(g);
      g = mergeVertices(g, 1e-3);
      const mesh = new THREE.Mesh(g);
      mesh.name = `${name}_${zone}`;
      mesh.userData.zone = zone;
      group.add(mesh);
    }
    return group;
  }
}
