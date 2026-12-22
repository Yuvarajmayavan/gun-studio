import * as THREE from '../vendor/three.js';
import { OrbitControls, GLTFExporter } from '../vendor/three.js';
import { GUNS, buildGun } from './guns.js';
import { SLOTS, SIGHT_LINE, SCOPES, fits, buildPart } from './parts.js';
import { SKINS, ACCENTS, THEMES, skinCanvas, skinMaterial, fixedMaterials, lightRoom } from './skins.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('gunstudio.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gunstudio.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};

/* ---------- the current gun, as plain data ---------- */
const gunOf = id => GUNS.find(g => g.id === id);
const fresh = g => ({ gun: g.id, name: g.name, parts: { ...g.start }, skins: { body: 'factory', furn: 'factory', add: 'factory' }, accent: '#f0a326', theme: 'sunset' });
// Anything read from storage is checked, so an old or broken save cannot stop the page.
function tidy(s) {
  const g = gunOf(s?.gun) || GUNS[0], d = fresh(g), skin = (v, f) => SKINS.some(k => k.id === v) ? v : f;
  const parts = {};
  for (const q of SLOTS) { const v = s?.parts?.[q.id], ok = fits(g, q.id); parts[q.id] = ok.includes(v) ? v : (v === null && q.none) || !ok.length ? null : d.parts[q.id]; }
  return { gun: g.id, name: String(s?.name || g.name).slice(0, 24), parts, skins: { body: skin(s?.skins?.body, 'factory'), furn: skin(s?.skins?.furn, 'factory'), add: skin(s?.skins?.add, 'factory') }, accent: ACCENTS.some(a => a[0] === s?.accent) ? s.accent : d.accent, theme: THEMES.some(t => t.id === s?.theme) ? s.theme : d.theme };
}
const first = () => ({ ...fresh(GUNS[0]), skins: { body: 'kolam', furn: 'factory', add: 'factory' } });
// Inside the Room Wars app the page gets a small bridge called RoomWars. It can hand over a gun to change.
const game = window.RoomWars || null;
let gameGun = null;
if (game) { document.documentElement.classList.add('in-game'); try { gameGun = JSON.parse(game.start() || 'null'); } catch { gameGun = null; } }
let state = tidy(gameGun?.state || store.get('last', first())), past = [], tab = 'guns', paint = 'all', apart = false;
const loadouts = {};

/* ---------- 3D view ---------- */
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch { $('info').textContent = 'This browser cannot draw in 3D. Update Chrome, or turn on hardware acceleration in its settings.'; throw new Error('WebGL is not available'); }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 5, 900), sun = new THREE.DirectionalLight('#fff', 1.8);
scene.environmentIntensity = 1.7;
sun.position.set(30, 60, 50); scene.add(sun);
const pmrem = new THREE.PMREMGenerator(renderer), envs = {};
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, enablePan: false, rotateSpeed: 0.8, minPolarAngle: 0.25, maxPolarAngle: 2.9 });
let dirty = true, tween = null;
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { tween = null; });

const rig = new THREE.Group(); scene.add(rig);
let mats = {}, body = null, current = {}; // current[slot] = { id, group }
const bodies = {}, partCache = {};
const partFor = (g, s, id) => partCache[`${g.id}/${s}/${id}`] ||= buildPart(g, s, id);

function makeMats(s) {
  const f = fixedMaterials(s.accent);
  return { ...f, body: skinMaterial(s.skins.body, 'Body skin', s.accent), furn: skinMaterial(s.skins.furn, 'Grip skin', s.accent), add: skinMaterial(s.skins.add, 'Add-on skin', s.accent) };
}
const dress = (group, m) => group.traverse(o => { if (o.isMesh) o.material = m[o.userData.zone]; });
const SPREAD = { sight: [0, 9, 0], muzzle: [11, 0, 0], mag: [0, -10, 0], under: [0, -8, 0], side: [0, 0, 11], stock: [-11, 0, 0] };
let spread = 0;
function place() {
  const g = gunOf(state.gun);
  for (const [s, c] of Object.entries(current)) { const m = g.mounts[s], d = SPREAD[s]; c.group.position.set(m.x + d[0] * spread, m.y + d[1] * spread, (m.z || 0) + d[2] * spread); }
  dirty = true;
}
let look = '';
function sync() {
  const g = gunOf(state.gun), nb = bodies[g.id] ||= buildGun(g);
  if (body !== nb) { rig.clear(); current = {}; body = nb; rig.add(body); }
  for (const { id: s } of SLOTS) {
    const want = state.parts[s];
    if (current[s]?.id === want) continue;
    if (current[s]) { rig.remove(current[s].group); delete current[s]; }
    if (want) { const group = partFor(g, s, want); current[s] = { id: want, group }; rig.add(group); }
  }
  const key = JSON.stringify([state.skins, state.accent]);
  if (key !== look) { Object.values(mats).forEach(m => m.dispose()); mats = makeMats(state); look = key; }
  dress(rig, mats); place();
  const t = THEMES.find(q => q.id === state.theme);
  if ($('backdrop').dataset.id !== t.id) {
    $('backdrop').innerHTML = t.art; $('backdrop').dataset.id = t.id;
    document.documentElement.style.setProperty('--ink', t.ink);
    scene.environment = envs[t.id] ||= pmrem.fromScene(lightRoom(t), 0.02).texture; sun.color.set(t.key);
  }
  $('gun-name').value = state.name;
  $('info').textContent = `${g.kind}, ${triangles(rig).toLocaleString('en-IN')} triangles`;
  $('undo').disabled = !past.length;
}
const triangles = o => { let n = 0; o.traverse(m => { if (m.isMesh) n += (m.geometry.index || m.geometry.attributes.position).count / 3; }); return Math.round(n); };

/* ---------- camera ---------- */
const HOME = new THREE.Vector3(0.42, 0.2, 1).normalize();
// Smallest distance at which the whole box is inside the picture.
function fit(box, dir, aspect, pad = 1.12, padY = pad) {
  const c = box.getCenter(new THREE.Vector3()), r = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), u = new THREE.Vector3().crossVectors(dir, r);
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), v = new THREE.Vector3(); let d = 0;
  for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c); d = Math.max(d, Math.abs(v.dot(r)) * pad / (t * aspect) + v.dot(dir), Math.abs(v.dot(u)) * padY / t + v.dot(dir)); }
  return { target: c, dist: d };
}
// The name and buttons cover the top and bottom of the stage, so the gun is framed in the free middle part.
function aim({ slot = null, dir = null, now = false } = {}) {
  rig.updateMatrixWorld(true);
  const group = slot && current[slot]?.group, box = new THREE.Box3().setFromObject(group || rig);
  if (group) box.expandByScalar(Math.max(5, box.getSize(new THREE.Vector3()).length() * 0.28));
  const h = canvas.clientHeight || 1, free = Math.max(h - 150, h * 0.5), way = dir || camera.position.clone().sub(controls.target).normalize();
  const f = fit(box, way, (canvas.clientWidth || 1) / h, 1.07, 1.07 * h / free), dist = f.dist;
  controls.minDistance = 14; controls.maxDistance = 520;
  const goal = { target: f.target, pos: f.target.clone().addScaledVector(way, dist) };
  if (now || calm) { controls.target.copy(goal.target); camera.position.copy(goal.pos); controls.update(); tween = null; dirty = true; return; }
  tween = { t0: performance.now(), ms: 520, from: { target: controls.target.clone(), pos: camera.position.clone() }, goal };
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); aim({ slot: slotTab(), now: true });
}
const slotTab = () => SLOTS.some(s => s.id === tab) && !apart ? tab : null;

let moveApart = null;
function frame(now) {
  requestAnimationFrame(frame);
  if (moveApart) { const k = Math.min((now - moveApart.t0) / 380, 1), e = 1 - (1 - k) ** 3; spread = moveApart.a + (moveApart.b - moveApart.a) * e; place(); if (k === 1) moveApart = null; }
  if (tween) {
    const k = Math.min(Math.max((now - tween.t0) / tween.ms, 0), 1), e = 1 - (1 - k) ** 3, a = tween.from, b = tween.goal;
    controls.target.lerpVectors(a.target, b.target, e);
    // Swing around the gun, not through it.
    const da = a.pos.clone().sub(a.target), db = b.pos.clone().sub(b.target), l = THREE.MathUtils.lerp(da.length(), db.length(), e);
    camera.position.copy(controls.target).add(da.normalize().lerp(db.normalize(), e).normalize().multiplyScalar(l)); dirty = true;
    if (k === 1) tween = null;
  }
  controls.update();
  const job = jobs.shift(); if (job) { job(); dirty = true; }
  if (dirty) { dirty = false; renderer.render(scene, camera); } // nothing moves, nothing is drawn: saves battery
}

/* ---------- small pictures for the list ---------- */
const jobs = [], shot = new THREE.Scene(), shotCam = new THREE.PerspectiveCamera(24, 1.6, 1, 900);
function thumb(target, group, dir) {
  const parent = group.parent, pos = group.position.clone();
  group.position.set(0, 0, 0); shot.environment = envs.thumb ||= pmrem.fromScene(lightRoom(THEMES[3]), 0.02).texture; shot.environmentIntensity = 1.5; shot.add(group); group.updateMatrixWorld(true);
  const f = fit(new THREE.Box3().setFromObject(group), dir, 1.6, 1.12);
  shotCam.position.copy(f.target).addScaledVector(dir, f.dist); shotCam.lookAt(f.target);
  const pr = renderer.getPixelRatio(), w = Math.min(240 / Math.min(pr, 1.5), canvas.clientWidth, canvas.clientHeight * 1.6), h = w / 1.6;
  renderer.setScissorTest(true); renderer.setScissor(0, 0, w, h); renderer.setViewport(0, 0, w, h);
  renderer.render(shot, shotCam);
  const c = target.getContext('2d'); c.clearRect(0, 0, target.width, target.height);
  c.drawImage(canvas, 0, canvas.height - Math.round(h * pr), Math.round(w * pr), Math.round(h * pr), 0, 0, target.width, target.height);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, canvas.clientWidth, canvas.clientHeight);
  shot.remove(group); group.position.copy(pos); if (parent) parent.add(group);
}
const thumbCanvas = () => { const c = el('canvas'); c.width = 240; c.height = 150; c.setAttribute('aria-hidden', 'true'); return c; };

/* ---------- changes ---------- */
function change(fn, { aimAt = false } = {}) {
  const before = JSON.stringify(state); fn();
  if (JSON.stringify(state) === before) return;
  past.push(before); if (past.length > 60) past.shift();
  after(aimAt);
}
function after(aimAt) {
  loadouts[state.gun] = { ...state.parts };
  store.set('last', state); sync(); drawTabs(); mark();
  if (aimAt === 'whole') aim(); else if (aimAt) aim({ slot: slotTab() });
}
const setGun = id => change(() => { const g = gunOf(id), named = state.name === gunOf(state.gun).name; state.gun = id; if (named) state.name = g.name; state.parts = { ...g.start, ...loadouts[id] }; }, { aimAt: 'whole' });
const setPart = (s, id) => change(() => { state.parts[s] = id; }, { aimAt: true });
const setSkin = id => change(() => { for (const k of paint === 'all' ? ['body', 'furn', 'add'] : [paint]) state.skins[k] = id; });

/* ---------- panel ---------- */
const TABS = [{ id: 'guns', name: 'Guns' }, ...SLOTS, { id: 'skins', name: 'Skins' }, { id: 'themes', name: 'Themes' }, { id: 'saved', name: 'Saved' }];
let marks = [];
const mark = () => marks.forEach(f => f());
const pick = (b, on) => { marks.push(() => b.setAttribute('aria-pressed', String(on()))); return b; };
function item(name, on, click, art, small) {
  const b = pick(el('button', 'item'), on), s = el('span', '', name); if (art) b.append(art); if (small) s.append(el('small', '', small)); b.append(s); b.onclick = click; return b;
}
function drawTabs() {
  const box = $('tabs');
  if (!box.children.length) for (const t of TABS) { const b = el('button', '', t.name); b.id = 'tab-' + t.id; b.setAttribute('role', 'tab'); b.onclick = () => open(t.id); box.append(b); }
  for (const t of TABS) {
    const b = $('tab-' + t.id), on = t.id === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    b.hidden = SLOTS.some(s => s.id === t.id) && !fits(gunOf(state.gun), t.id).length;
  }
}
$('tabs').addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step && e.key !== 'Home' && e.key !== 'End') return;
  const list = TABS.filter(t => !$('tab-' + t.id).hidden), i = list.findIndex(t => t.id === tab);
  const n = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (i + step + list.length) % list.length;
  e.preventDefault(); open(list[n].id); $('tab-' + list[n].id).focus();
});
function open(id, move = true) {
  const was = slotTab(); tab = id; drawTabs(); jobs.length = 0; marks = [];
  const b = $('tab-' + id), bar = $('tabs'); bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  const box = $('list'); box.replaceChildren(); box.scrollTop = 0; box.setAttribute('aria-labelledby', 'tab-' + id);
  const g = gunOf(state.gun), s = SLOTS.find(q => q.id === id), grid = el('div', 'grid');
  if (s) {
    if (s.none) grid.append((() => { const n = item('Nothing here', () => !state.parts[id], () => setPart(id, null)); n.classList.add('none'); return n; })());
    const dir = id === 'under' || id === 'mag' || id === 'stock' ? new THREE.Vector3(0.45, 0.2, 1).normalize() : new THREE.Vector3(0.7, 0.35, 1).normalize();
    for (const p of fits(g, id)) {
      const c = thumbCanvas(); grid.append(item(s.items[p][0], () => state.parts[id] === p, () => setPart(id, p), c));
      jobs.push(() => {
        // Iron sights sit far apart on the gun, so their picture shows them close together.
        const o = p === 'iron' ? partCache[g.id + '/iron-picture'] ||= buildPart({ mounts: { sight: { x: 0, y: 0, front: 4, back: -4 } } }, 'sight', 'iron') : partFor(g, id, p);
        dress(o, mats); thumb(c, o, dir);
      });
    }
    box.append(grid);
  } else if (id === 'guns') {
    grid.classList.add('wide');
    for (const q of GUNS) {
      const c = thumbCanvas(); grid.append(item(q.name, () => state.gun === q.id, () => setGun(q.id), c, q.kind));
      jobs.push(() => { const o = whole(tidy({ ...fresh(q), skins: state.skins, accent: state.accent })); thumb(c, o.group, HOME); o.free(); });
    }
    box.append(grid);
  } else if (id === 'skins') {
    const row = el('div', 'row'); row.append(el('h2', '', 'Paint which part'));
    for (const [k, n] of [['all', 'Whole gun'], ['body', 'Body'], ['furn', 'Grips and stock'], ['add', 'Add-ons']]) { const c = pick(el('button', 'chip', n), () => paint === k); c.onclick = () => { paint = k; mark(); }; row.append(c); }
    const dots = el('div', 'row'); dots.append(el('h2', '', 'Accent and glow colour'));
    for (const [c, n] of ACCENTS) { const d = pick(el('button', 'dot'), () => state.accent === c); d.style.setProperty('--c', c); d.setAttribute('aria-label', n); d.title = n; d.onclick = () => change(() => { state.accent = c; }); dots.append(d); }
    for (const k of SKINS) { const c = thumbCanvas(), x = c.getContext('2d'); x.drawImage(skinCanvas(k.id), 0, 0, 512, 320, 0, 0, 240, 150); grid.append(item(k.name, () => paint === 'all' ? Object.values(state.skins).every(v => v === k.id) : state.skins[paint] === k.id, () => setSkin(k.id), c)); }
    box.append(row, grid, Object.assign(dots, { style: 'margin-top:16px' }));
  } else if (id === 'themes') {
    grid.classList.add('wide');
    for (const t of THEMES) { const a = el('div', 'art'); a.innerHTML = t.art; grid.append(item(t.name, () => state.theme === t.id, () => change(() => { state.theme = t.id; }), a)); }
    box.append(grid);
  } else {
    const list = store.get('saves', []); grid.classList.add('wide');
    if (!list.length) box.append(el('p', 'empty', 'No saved guns yet. Press Save under the 3D view and your gun appears here. Saved guns stay in this browser only.'));
    list.forEach((v, i) => {
      const st = tidy(v), c = thumbCanvas(), w = el('div', 'save'), key = JSON.stringify(st);
      const del = el('button', 'del', 'Delete'); del.setAttribute('aria-label', 'Delete ' + st.name);
      del.onclick = () => { const l = store.get('saves', []); const [gone] = l.splice(i, 1); store.set('saves', l); open('saved', false); toast(`Deleted ${tidy(gone).name}`); };
      w.append(item(st.name, () => JSON.stringify(state) === key, () => change(() => { state = tidy(v); }, { aimAt: 'whole' }), c, gunOf(st.gun).kind), del); grid.append(w);
      jobs.push(() => { const o = whole(st); thumb(c, o.group, HOME); o.free(); });
    });
    box.append(grid);
  }
  mark();
  if (move && !apart && (slotTab() || was)) aim({ slot: slotTab() });
}
// A separate copy of a full gun, for pictures and export.
function whole(st) {
  const g = gunOf(st.gun), group = new THREE.Group(), m = makeMats(st);
  group.add((bodies[g.id] ||= buildGun(g)).clone());
  for (const { id } of SLOTS) if (st.parts[id]) { const p = partFor(g, id, st.parts[id]).clone(), q = g.mounts[id]; p.position.set(q.x, q.y, q.z || 0); group.add(p); }
  dress(group, m);
  return { group, free: () => Object.values(m).forEach(x => x.dispose()) };
}

/* ---------- buttons ---------- */
let toastTimer; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600); }
function reopen() { open(slotTab() && !fits(gunOf(state.gun), tab).length ? 'guns' : tab, false); }
$('undo').onclick = () => { if (!past.length) return; const gun = state.gun; state = tidy(JSON.parse(past.pop())); after(gun !== state.gun ? 'whole' : false); if (gun !== state.gun) reopen(); };
$('shuffle').onclick = () => {
  const any = a => a[Math.floor(Math.random() * a.length)];
  change(() => {
    const g = gunOf(state.gun);
    for (const s of SLOTS) { const f = fits(g, s.id); state.parts[s.id] = !f.length || (s.none && s.id !== 'stock' && Math.random() < 0.15) ? null : any(f); }
    const a = any(SKINS).id, b = any(SKINS).id; state.skins = { body: a, furn: Math.random() < 0.5 ? a : b, add: Math.random() < 0.5 ? 'factory' : b }; state.accent = any(ACCENTS)[0];
  }, { aimAt: 'whole' });
};
$('apart').onclick = () => {
  apart = !apart; $('apart').setAttribute('aria-pressed', String(apart)); $('apart').lastChild.textContent = apart ? 'Join' : 'Take apart';
  const a = spread, b = apart ? 1 : 0; spread = b; place(); aim({ slot: slotTab() });
  if (calm) return; spread = a; place(); moveApart = { t0: performance.now(), a, b };
};
$('reset').onclick = () => aim({ dir: HOME.clone() });
$('save').onclick = () => {
  const list = store.get('saves', []); list.unshift(JSON.parse(JSON.stringify(state))); if (list.length > 40) list.length = 40;
  toast(store.set('saves', list) ? `Saved ${state.name}` : 'This browser blocked saving. Export the gun instead.'); if (tab === 'saved') open('saved', false);
};
$('gun-name').onchange = e => { const v = e.target.value.trim() || gunOf(state.gun).name; change(() => { state.name = v; }); e.target.value = v; };
$('gun-name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.target.tagName !== 'INPUT') { e.preventDefault(); $('undo').click(); } });

// Tap a part on the gun to open its list.
let down = null; const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 400) return;
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  let o = ray.intersectObject(rig, true)[0]?.object; while (o && !o.userData.slot) o = o.parent;
  if (o) open(o.userData.slot);
});
canvas.addEventListener('keydown', e => {
  const s = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]; if (!s) return; e.preventDefault(); tween = null;
  const p = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); p.theta += s[0]; p.phi = THREE.MathUtils.clamp(p.phi + s[1], 0.25, 2.9); camera.position.setFromSpherical(p).add(controls.target); dirty = true;
});

/* ---------- export ---------- */
const fileName = ext => (state.name.trim().replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '') || 'gun') + ext;
let vault = null; // the claude.ai preview needs its own way to save files
if (window.claude?.use) window.claude.use('downloads').then(d => { vault = d; }, () => {});
async function give(blob, name) {
  if (window.claude?.use) {
    if (!vault) return toast('Saving files is not available in this preview.');
    try { await vault.save({ filename: name, data: blob }); toast(`Exported ${name}`); } catch { toast('The file was not saved.'); } return;
  }
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); toast(`Exported ${name}`);
}
// Metres, muzzle to +Z, up +Y. Each part is its own named node, so a game can animate or swap it.
export async function makeGLB(st = state) {
  const o = whole(st), g = gunOf(st.gun), out = new THREE.Group(); out.name = fileName('');
  const turn = o.group; turn.name = 'Gun'; turn.rotation.y = -Math.PI / 2; turn.scale.setScalar(0.01); out.add(turn);
  const tip = new THREE.Object3D(), m = g.mounts.muzzle, p = st.parts.muzzle; tip.name = 'MuzzleTip';
  const end = p ? new THREE.Box3().setFromObject(partFor(g, 'muzzle', p).clone().translateX(-m.x)).max.x : 0; tip.position.set(m.x + Math.max(end, 0), m.y, 0); turn.add(tip);
  const buf = await new GLTFExporter().parseAsync(out, { binary: true }); o.free();
  return new Blob([buf], { type: 'model/gltf-binary' });
}
async function picture(withArt) {
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), t = THEMES.find(q => q.id === state.theme);
  if (withArt) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.art); await i.decode(); x.drawImage(i, 0, 0, 1600, 900, 0, 0, W, H); }
  const o = whole(state), dir = camera.position.clone().sub(controls.target).normalize(), box = new THREE.Box3().setFromObject(o.group), f = fit(box, dir, W / H, withArt ? 1.3 : 1.08);
  const cam = new THREE.PerspectiveCamera(camera.fov, W / H, 1, 1200); cam.position.copy(f.target).addScaledVector(dir, f.dist); cam.up.copy(camera.up); cam.lookAt(f.target);
  const pr = renderer.getPixelRatio(); scene.remove(rig); scene.add(o.group);
  try { renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.render(scene, cam); x.drawImage(canvas, 0, 0); }
  finally { scene.remove(o.group); scene.add(rig); o.free(); renderer.setPixelRatio(pr); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); renderer.render(scene, camera); }
  if (withArt) { await document.fonts.load('780 110px Saira').catch(() => {}); x.fillStyle = t.ink; x.font = '780 118px Saira, sans-serif'; x.fontStretch = 'extra-condensed'; x.textBaseline = 'top'; x.fillText(state.name, 72, 58, W - 144); }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
// How the game should hold and aim this gun: metres, in the exported model's space (z forward, y up).
export function gameCard(st = state) {
  const g = gunOf(st.gun), h = g.hold, m = g.mounts, cm = v => +(v / 100).toFixed(4), sight = st.parts.sight;
  const line = sight && m.sight ? m.sight.y + SIGHT_LINE[sight] * (m.sight.s || 1) : h.line;
  return { v: 1, name: st.name, kind: g.kind, base: h.base, pose: h.pose, size: h.size, gripZ: cm(h.grip[0]), gripY: cm(h.grip[1]), sightY: cm(line), scope: SCOPES.includes(sight),
    sight: sight || '', muzzle: st.parts.muzzle || '', mag: st.parts.mag || '', under: st.parts.under || '', stock: st.parts.stock || '', state: JSON.stringify(st) };
}
const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
async function equip() {
  const b = $('equip'); if (b.disabled) return; b.disabled = true; b.lastChild.textContent = 'Fitting';
  try {
    await new Promise(r => setTimeout(r, 30)); // let the button show it is working
    const data = await base64(await makeGLB()), step = 400000;
    if (!game.begin(JSON.stringify({ ...gameCard(), id: gameGun?.id || '' }), data.length)) throw new Error('refused');
    for (let i = 0; i < data.length; i += step) if (!game.chunk(data.slice(i, i + step))) throw new Error('chunk');
    if (!game.finish()) throw new Error('not stored'); // the game closes this page now
  } catch (e) { console.error(e); toast('The gun did not reach the game. Try again.'); b.disabled = false; b.lastChild.textContent = 'Equip'; }
}
if (game) {
  $('equip').hidden = $('back').hidden = false; $('export').hidden = true;
  $('equip').onclick = equip; $('back').onclick = () => game.close();
}
$('export').onclick = () => { $('out-info').textContent = `${state.name} has ${triangles(rig).toLocaleString('en-IN')} triangles, light enough for a phone game.`; $('out').showModal(); };
const run = (id, fn) => { $(id).onclick = async () => { const b = $(id); b.disabled = true; try { await fn(); $('out').close(); } catch (e) { console.error(e); toast('Export failed. Close other tabs and try again.'); } b.disabled = false; }; };
run('out-glb', async () => give(await makeGLB(), fileName('.glb')));
run('out-poster', async () => give(await picture(true), fileName('.png')));
run('out-png', async () => give(await picture(false), fileName('_cutout.png')));
$('out').onclick = e => { if (e.target === $('out')) $('out').close(); };

/* ---------- start ---------- */
sync(); camera.position.copy(HOME).multiplyScalar(150);
new ResizeObserver(resize).observe($('stage')); resize(); open('guns', false);
requestAnimationFrame(frame);
// For checks from the console.
window.studio = { get state() { return state; }, set(s) { state = tidy(s); after('whole'); }, aim, makeGLB, picture, whole, GUNS, SLOTS, SKINS, fits, open, gameCard, camera, controls, render: () => renderer.render(scene, camera), jobs };
