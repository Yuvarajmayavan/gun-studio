// Skins are painted in code on small tiles, so they weigh nothing to download.
import * as THREE from '../vendor/three.js';

const S = 512;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const tile = paint => { const c = document.createElement('canvas'); c.width = c.height = S; paint(c.getContext('2d'), rng(7)); return c; };
// Draw a shape nine times so the edges of the tile meet.
const wrap = (c, x, y, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { c.save(); c.translate(x + dx, y + dy); fn(); c.restore(); } };
const fill = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, S, S); };
function blob(c, r, size, stretch = 1.6, points = 9) {
  const a0 = r() * 6.28, p = [];
  for (let i = 0; i < points; i++) { const a = i / points * 6.28, q = size * (0.55 + r() * 0.75); p.push([Math.cos(a) * q * stretch, Math.sin(a) * q]); }
  const path = new Path2D();
  p.forEach((v, i) => { const n = p[(i + 1) % points], m = [(v[0] + n[0]) / 2, (v[1] + n[1]) / 2]; if (!i) { const l = p[points - 1]; path.moveTo((l[0] + v[0]) / 2, (l[1] + v[1]) / 2); } path.quadraticCurveTo(v[0], v[1], m[0], m[1]); });
  return { path, a0: a0 * 0.12 };
}
const camo = (base, cols, size, stretch) => (c, r) => {
  fill(c, base);
  cols.forEach(([col, n, k = 1]) => { for (let i = 0; i < n; i++) { const b = blob(c, r, size * k, stretch); wrap(c, r() * S, r() * S, () => { c.rotate(b.a0); c.fillStyle = col; c.fill(b.path); }); } });
};
const grain = (col, a, b) => (c, r) => { fill(c, col); for (let i = 0; i < 5000; i++) { c.fillStyle = r() > 0.5 ? a : b; c.fillRect(r() * S, r() * S, 2, 2); } };

const paints = {
  factory: grain('#3a3e45', 'rgba(255,255,255,.035)', 'rgba(0,0,0,.09)'),
  desert: camo('#c2a374', [['#a98452', 12], ['#dcc59c', 9, 0.8], ['#7d5f3c', 7, 0.5]], 74, 1.9),
  jungle: camo('#5d6b3a', [['#33422a', 13], ['#8a8a4e', 9, 0.8], ['#1d2419', 9, 0.55], ['#6b4c2f', 6, 0.6]], 76, 1.7),
  arctic: (c, r) => {
    fill(c, '#e4e9ec'); const n = 32, q = S / n, cols = ['#b4c2cb', '#8497a5', '#4c5d6b'];
    cols.forEach((col, k) => { c.fillStyle = col; for (let i = 0; i < 26 - k * 5; i++) { let x = Math.floor(r() * n), y = Math.floor(r() * n); for (let j = 0; j < 16 - k * 4; j++) { c.fillRect((x + n) % n * q, (y + n) % n * q, q * (r() > 0.5 ? 2 : 1), q); if ((x + n) % n === n - 1) c.fillRect(0, (y + n) % n * q, q, q); r() > 0.35 ? x += r() > 0.5 ? 1 : -1 : y += r() > 0.5 ? 1 : -1; } } });
  },
  carbon: c => {
    fill(c, '#0d0f11'); const n = 16, q = S / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = (i + j) % 4 < 2, g = h ? c.createLinearGradient(i * q, 0, (i + 1) * q, 0) : c.createLinearGradient(0, j * q, 0, (j + 1) * q); g.addColorStop(0, '#15181b'); g.addColorStop(0.5, h ? '#4a5159' : '#30363c'); g.addColorStop(1, '#15181b'); c.fillStyle = g; c.fillRect(i * q + 1, j * q + 1, q - 2, q - 2); }
  },
  gold: c => {
    fill(c, '#ffc95e'); c.strokeStyle = '#a06a18'; c.lineWidth = 5; c.lineCap = 'round';
    // engraved scroll leaves
    for (const [x, y, s] of [[128, 128, 1], [384, 128, -1], [128, 384, -1], [384, 384, 1]]) wrap(c, x, y, () => { c.scale(s, 1); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); for (let t = 0; t < 40; t++) { const a = t * 0.2, q = 8 + t * 2.1; c.lineTo(Math.cos(a) * q * 0.75 + 22, Math.sin(a) * q * 0.75); } c.stroke(); c.beginPath(); c.ellipse(96, 34, 26, 9, 0.7, 0, 6.3); c.stroke(); } c.beginPath(); c.arc(0, 0, 13, 0, 6.3); c.stroke(); });
  },
  tiger: (c, r) => {
    const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#f08a24'); g.addColorStop(0.5, '#e8691b'); g.addColorStop(1, '#f08a24'); c.fillStyle = g; c.fillRect(0, 0, S, S); c.fillStyle = '#17110f';
    for (let i = 0; i < 8; i++) for (const up of [0, 1]) wrap(c, i * 64 + up * 32 + r() * 12, up ? S : 0, () => { const l = 200 + r() * 90, w = 15 + r() * 12, b = r() * 40 - 20; if (up) c.scale(1, -1); c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(b - w * 0.2, l * 0.5, b * 1.6 + 8, l); c.quadraticCurveTo(b + w * 1.2, l * 0.45, w, 0); c.fill(); });
  },
  // Kolam: rice-flour loops drawn around a grid of dots.
  kolam: c => {
    fill(c, '#8f1f2d'); const q = S / 4; c.strokeStyle = '#fbf1e2'; c.fillStyle = '#fbf1e2'; c.lineWidth = 9; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * q + q / 2, y = j * q + q / 2;
      c.beginPath(); c.arc(x, y, 9, 0, 6.3); c.fill();
      if ((i + j) % 2) { c.beginPath(); c.arc(x, y, q * 0.36, 0, 6.3); c.stroke(); }
      else for (let k = 0; k < 4; k++) { c.save(); c.translate(x, y); c.rotate(k * Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.moveTo(16, 16); c.bezierCurveTo(26, 62, 74, 40, q / 2, 0); c.moveTo(16, -16); c.bezierCurveTo(26, -62, 74, -40, q / 2, 0); c.stroke(); c.restore(); }
    }
  },
  circuit: (c, r) => circuit(c, r, '#122830', '#1f4a55', '#2f6f7c'),
  damascus: (c, r) => {
    fill(c, '#8b9197');
    for (let k = 0; k < 34; k++) { const y0 = k * S / 34, p1 = r() * 6.28, d = k % 2; c.strokeStyle = d ? '#4b5157' : '#c4cace'; c.lineWidth = 4 + r() * 4; for (const o of [-S, 0, S]) { c.beginPath(); for (let x = 0; x <= S; x += 8) { const a = x / S * 6.2832; c.lineTo(x, o + y0 + Math.sin(a * 2 + 0.6) * 22 + Math.sin(a * 5 + y0 / S * 12.566) * 11 + Math.sin(a * 3 + p1) * 3); } c.stroke(); } }
  },
};
function circuit(c, r, bg, line, pad) {
  fill(c, bg); const n = 16, q = S / n; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * n) * q, y = Math.floor(r() * n) * q, a = (2 + Math.floor(r() * 4)) * q, b = (r() > 0.5 ? 1 : -1) * (1 + Math.floor(r() * 2)) * q, e = (1 + Math.floor(r() * 3)) * q; wrap(c, x, y, () => { c.strokeStyle = line; c.beginPath(); c.moveTo(0, 0); c.lineTo(a, 0); c.lineTo(a + Math.abs(b), b); c.lineTo(a + Math.abs(b) + e, b); c.stroke(); c.fillStyle = pad; for (const [u, v] of [[0, 0], [a + Math.abs(b) + e, b]]) { c.beginPath(); c.arc(u, v, 8, 0, 6.3); c.fill(); } }); }
}

// size = how many cm one tile covers
export const SKINS = [
  { id: 'factory', name: 'Factory black', size: 9, rough: 0.55, metal: 0.35 },
  { id: 'desert', name: 'Desert', size: 17, rough: 0.78, metal: 0.05 },
  { id: 'jungle', name: 'Jungle', size: 17, rough: 0.78, metal: 0.05 },
  { id: 'arctic', name: 'Arctic pixels', size: 15, rough: 0.7, metal: 0.05 },
  { id: 'carbon', name: 'Carbon weave', size: 5, rough: 0.28, metal: 0.45 },
  { id: 'gold', name: 'Engraved gold', size: 9, rough: 0.24, metal: 1 },
  { id: 'tiger', name: 'Tiger', size: 13, rough: 0.42, metal: 0.1 },
  { id: 'kolam', name: 'Kolam', size: 13, rough: 0.4, metal: 0.15 },
  { id: 'circuit', name: 'Glow circuit', size: 13, rough: 0.35, metal: 0.4, glow: true },
  { id: 'damascus', name: 'Folded steel', size: 11, rough: 0.27, metal: 0.95 },
];
export const ACCENTS = [['#e2503a', 'Red'], ['#f0a326', 'Marigold'], ['#2fc4b2', 'Sea'], ['#3f7ee8', 'Blue'], ['#c04be0', 'Violet'], ['#9ad43c', 'Lime'], ['#f2f2ee', 'White'], ['#3a3d42', 'Graphite']];

const canvases = {}, textures = {};
export const skinCanvas = id => canvases[id] ||= tile(paints[id]);
const tex = (key, canvas, size) => textures[key] ||= (() => {
  const t = new THREE.CanvasTexture(canvas); t.name = key; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / size); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
export function skinMaterial(id, name, accent) {
  const s = SKINS.find(q => q.id === id) || SKINS[0];
  const m = new THREE.MeshStandardMaterial({ name, map: tex(s.id, skinCanvas(s.id), s.size), roughness: s.rough, metalness: s.metal });
  if (s.glow) {
    m.emissiveMap = tex('circuit_glow', canvases.circuit_glow ||= tile((c, r) => circuit(c, r, '#000', '#fff', '#fff')), s.size);
    m.emissive = new THREE.Color(accent); m.emissiveIntensity = 1.5;
  }
  return m;
}
const std = o => new THREE.MeshStandardMaterial(o);
export function fixedMaterials(accent) {
  return {
    metal: std({ name: 'Steel', color: '#6b727c', roughness: 0.36, metalness: 0.9 }),
    rubber: std({ name: 'Rubber', color: '#222428', roughness: 0.88, metalness: 0 }),
    void: std({ name: 'Shadow gaps', color: '#08090a', roughness: 0.9, metalness: 0 }),
    brass: std({ name: 'Brass', color: '#d09a3e', roughness: 0.27, metalness: 1 }),
    trim: std({ name: 'Accent', color: accent, roughness: 0.38, metalness: 0.35 }),
    glow: std({ name: 'Glow', color: '#200', emissive: new THREE.Color(accent === '#3a3d42' ? '#ff4a30' : accent), emissiveIntensity: 2.2 }),
    lamp: std({ name: 'Lamp', color: '#fff7dd', emissive: new THREE.Color('#ffe9ad'), emissiveIntensity: 1.1, roughness: 0.2 }),
    glass: std({ name: 'Glass', color: '#274b78', roughness: 0.04, metalness: 0.9, transparent: true, opacity: 0.5, depthWrite: false }),
    clear: std({ name: 'Clear plastic', color: '#b9c6cc', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }),
  };
}

/* ---------- themes: a painted backdrop plus matching light ---------- */
const palm = (x, y, s, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><path d="M-4 0C2-60 8-120 30-178l7 3C20-118 14-60 10 0z"/><path d="M32-178c-30-26-66-22-88 4 32-12 60-10 88-4zM32-178c-18-34-52-48-82-36 34 4 60 16 82 36zM32-178c0-36 24-62 58-62-26 14-46 34-58 62zM32-178c26-26 66-26 88 0-32-8-60-8-88 0zM32-178c32-8 62 8 74 40-22-22-46-34-74-40zM32-178c-26 6-44 28-46 58 12-26 26-44 46-58z"/></g>`;
const svg = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" width="1600" height="1000">${b}</svg>`;
let id = 0; const grad = (stops, d = 'x2="0" y2="1"') => { const n = 'g' + ++id; return [`<linearGradient id="${n}" ${d}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`, `url(#${n})`]; };

function sunset() {
  const [a, A] = grad([[0, '#5b2a57'], [0.32, '#b8455a'], [0.52, '#f07f4f'], [0.64, '#ffc46b']]), [b, B] = grad([[0, '#d9655a'], [0.4, '#7a3560'], [1, '#33183c']]);
  let glint = ''; for (let i = 0; i < 9; i++) glint += `<rect x="${800 - 120 + i * 9}" y="${662 + i * 17}" width="${240 - i * 18}" height="${4 + i * 0.5}" rx="3"/>`;
  return svg(`<defs>${a}${b}</defs><rect width="1600" height="1000" fill="${A}"/><circle cx="800" cy="600" r="150" fill="#ffe3a0"/><path d="M0 640c160-60 260-50 380-20 90-50 190-40 260 24H0zM1600 640c-120-70-250-60-330-16-60-30-130-26-190 20z" fill="#7c3458" opacity=".75"/><rect y="640" width="1600" height="360" fill="${B}"/><g fill="#ffd28a" opacity=".6">${glint}</g><g fill="#2a1233">${palm(130, 850, 2.5)}${palm(300, 900, 1.8, -1)}${palm(1480, 860, 2.4, -1)}<path d="M0 850c200-50 420 10 640 90 200 40 500 20 640-20 120-50 220-70 320-70v150H0z"/></g>`);
}
function workshop() {
  let dots = ''; for (let y = 0; y < 14; y++) for (let x = 0; x < 32; x++) dots += `<circle cx="${25 + x * 50}" cy="${30 + y * 50}" r="4.5"/>`;
  const tool = (x, d, c = '#8c4a24') => `<path transform="translate(${x} 60)" d="${d}" fill="${c}"/>`;
  return svg(`<rect width="1600" height="1000" fill="#d58f4e"/><g fill="#99592a">${dots}</g>${tool(150, 'M0 0h26v150h16v40H-16v-40H0zM-14 194h54v90q-27 22-54 0z')}${tool(330, 'M0 30a46 46 0 1 0 56-24v44H18V8A46 46 0 0 0 0 30zM14 90h46v210H14z', '#6f7f86')}${tool(1230, 'M-40 0h130l24 40-24 40H36v220H8V80h-48z')}${tool(1440, 'M0 0h40v46L28 60v230H12V60L0 46z', '#6f7f86')}<rect y="700" width="1600" height="300" fill="#6f3b20"/><rect y="700" width="1600" height="26" fill="#8f5230"/><path d="M0 800h1600M0 900h1600" stroke="#5a2e18" stroke-width="5"/>`);
}
function city() {
  const [a, A] = grad([[0, '#141a4a'], [0.55, '#4b3691'], [0.8, '#d1558f']]); const r = rng(11); let far = '', near = '', win = '';
  for (let x = 0; x < 1600; x += 80 + r() * 50) { const h = 200 + r() * 330; far += `<rect x="${x}" y="${800 - h}" width="${70 + r() * 50}" height="${h}"/>`; }
  for (let x = -20; x < 1600;) { const w = 110 + r() * 90, h = 120 + r() * 300, y = 860 - h; near += `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`; for (let j = y + 22; j < 840; j += 34) for (let i = x + 16; i < x + w - 22; i += 30) if (r() > 0.52) win += `<rect x="${i}" y="${j}" width="14" height="18" fill="${r() > 0.3 ? '#ffd27a' : '#7fe3ea'}"/>`; x += w + 14; }
  return svg(`<defs>${a}</defs><rect width="1600" height="1000" fill="${A}"/><circle cx="1240" cy="190" r="70" fill="#fbe6d0"/><g fill="#2c2470">${far}</g><g fill="#141036">${near}</g><g opacity=".85">${win}</g><rect y="860" width="1600" height="140" fill="#0e0b28"/>`);
}
function paper() { return svg(`<rect width="1600" height="1000" fill="#f4f5f2"/><rect y="690" width="1600" height="310" fill="#dfe3df"/><circle cx="800" cy="440" r="330" fill="#2f9c95"/>`); }

export const THEMES = [
  { id: 'sunset', name: 'Sunset coast', art: sunset(), ink: '#fff6e8', key: '#ffd9a8', fillc: '#a86cff', rim: '#ff7a4a', sky: '#8a5a80', ground: '#4a2440' },
  { id: 'workshop', name: 'Workshop', art: workshop(), ink: '#2c1206', key: '#fff1d6', fillc: '#ffc58a', rim: '#ffffff', sky: '#c09a78', ground: '#5a3420' },
  { id: 'city', name: 'City night', art: city(), ink: '#fff2f8', key: '#d8e2ff', fillc: '#ff6fb0', rim: '#58e0ea', sky: '#4a4490', ground: '#1c1640' },
  { id: 'paper', name: 'Clean studio', art: paper(), ink: '#10312f', key: '#ffffff', fillc: '#dfeef0', rim: '#ffffff', sky: '#c4cac8', ground: '#8a908e' },
];

// Softboxes around the gun; metal only looks like metal when it has something to reflect.
export function lightRoom(t) {
  const s = new THREE.Scene();
  const add = (w, h, x, y, z, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).lerp(new THREE.Color('#fff'), 0.45).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(t.sky).lerp(new THREE.Color('#9aa0a8'), 0.4) }, b: { value: new THREE.Color(t.ground).lerp(new THREE.Color('#6a6c72'), 0.4) } },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b*.5,a*.75,smoothstep(-.5,.6,h)),1.);}',
  })));
  add(26, 5, 0, 17, 5, t.key, 9); add(20, 3, 4, 7, 17, t.key, 5); add(20, 3, -4, 7, -17, t.key, 5);
  add(4, 14, 18, 3, 6, t.rim, 6); add(4, 14, -18, 3, -4, t.fillc, 5); add(24, 2, 0, -13, 10, t.fillc, 1.6); add(24, 2, 0, -13, -10, t.rim, 1.4);
  return s;
}
