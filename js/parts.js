// 40 accessories in 6 groups. Each build(k, m) draws at 0,0 of its mount; m holds the gun's mount sizes.
import { Kit, slot } from './kit.js';

const TAU = Math.PI * 2;
const ring = (n, fn) => { for (let i = 0; i < n; i++) fn(i * TAU / n, i); };

/* ---------- muzzle: starts at x 0, goes to +X. m.r = barrel radius ---------- */
const nut = (k, r) => k.turn('metal', [[-0.6, 0], [-0.6, r + 0.25], [0.5, r + 0.25], [0.7, r + 0.05], [0.7, 0]], { seg: 8 });
const muzzle = {
  birdcage: ['Birdcage', (k, { r }) => {
    nut(k, r); const R = r + 0.3;
    k.tube('add', R, r * 0.62, 0.5, 5.2);
    ring(6, a => k.at({ rx: a }, () => k.box('void', 1.7, 4.4, R - 0.12, R + 0.02, 0.42, { b: 0, r: 0.2 })));
  }],
  comp: ['Compensator', (k, { r }) => {
    nut(k, r); const R = r + 0.45;
    k.prism('add', [[-R, -R * 0.55, 0.3], [-R * 0.55, -R, 0.3], [R * 0.55, -R, 0.3], [R, -R * 0.55, 0.3], [R, R * 0.55, 0.3], [R * 0.55, R, 0.3], [-R * 0.55, R, 0.3], [-R, R * 0.55, 0.3]], 0.4, 6.4, { b: 0.18 });
    for (let i = 0; i < 3; i++) { k.pair('void', [[1.4 + i * 1.6, -0.5, 0.15], [2.2 + i * 1.6, -0.5, 0.15], [2.6 + i * 1.6, 0.6, 0.15], [1.8 + i * 1.6, 0.6, 0.15]], 0.1, R, { b: 0.02 }); k.box('void', 1.6 + i * 1.6, 2.3 + i * 1.6, R - 0.06, R + 0.03, 1, { b: 0 }); }
    k.disc('void', r * 0.7, 6.43);
  }],
  tank: ['Tank brake', (k, { r }) => {
    nut(k, r); const h = r + 0.35, w = r * 2 + 2.6;
    k.box('add', 0.5, 9.2, -h, h, r * 2 + 0.5, { b: 0.25, r: 0.3 });
    for (const x of [1.4, 4.1, 6.8]) k.plate('add', [[x, -h - 0.1, 0.2], [x + 1.3, -h - 0.1, 0.2], [x + 1.9, h + 0.1, 0.2], [x + 0.6, h + 0.1, 0.2]], w, { b: 0.2 });
    k.disc('void', r * 0.7, 9.23);
  }],
  silencerS: ['Short silencer', (k, { r }) => {
    nut(k, r); const R = r + 1.05;
    k.tube('add', R, r * 0.6, 0.4, 11.5, { seg: 28, deep: 0.8 });
    k.rod('rubber', R + 0.06, 1.4, 2.6, { seg: 28 }); k.rod('trim', R + 0.05, 10, 10.4, { seg: 28, c: 0.04 });
  }],
  silencer: ['Long silencer', (k, { r }) => {
    nut(k, r); const R = r + 1.15;
    k.tube('add', R, r * 0.6, 0.4, 18.5, { seg: 28, deep: 0.8 });
    k.rod('metal', R + 0.08, 0.6, 2.4, { seg: 28 });
    ring(10, a => k.at({ rx: a }, () => k.box('void', 3.4, 9, R - 0.05, R + 0.03, 0.3, { b: 0 })));
    k.rod('trim', R + 0.05, 16.8, 17.2, { seg: 28, c: 0.04 });
  }],
  hex: ['Hex silencer', (k, { r }) => {
    nut(k, r); const R = r + 1.35, p = []; for (let i = 0; i < 6; i++) p.push([R * Math.cos(i * TAU / 6), R * Math.sin(i * TAU / 6), 0.35]);
    k.prism('add', p, 0.4, 15, { b: 0.3, seg: 2 });
    const q = p.map(([a, b, c]) => [a * 1.05, b * 1.05, c]);
    for (const x of [1.4, 7.3, 13.2]) k.prism('metal', q, x, x + 0.8, { b: 0.1 });
    k.disc('void', r * 0.7, 15.03);
  }],
  cone: ['Flash cone', (k, { r }) => {
    nut(k, r);
    k.turn('add', [[0.4, 0], [0.4, r + 0.3], [2, r + 0.3], [6.2, r + 1.5], [6.4, r + 1.4], [6.4, r + 1.15], [2.6, r * 0.5]], { seg: 24 });
    k.turn('void', [[2.62, r * 0.52], [2.6, 0]], { seg: 24 });
    k.rod('trim', r + 0.36, 0.9, 1.3, { seg: 24, c: 0.04 });
  }],
  crown: ['Thread cap', (k, { r }) => {
    k.tube('add', r + 0.35, r * 0.6, -0.8, 2, { seg: 24 });
    ring(12, a => k.at({ rx: a }, () => k.box('metal', -0.5, 1.6, r + 0.3, r + 0.45, 0.2, { b: 0 })));
  }],
};

/* ---------- sight: stands on the rail, y 0 = rail top ---------- */
const clamp = (k, x0, x1, y = 1) => {
  k.plate('metal', [[x0, -0.55, 0.2], [x1, -0.55, 0.2], [x1, 0.1], [x1 - 0.4, y, 0.2], [x0 + 0.4, y, 0.2], [x0, 0.1]], 2.7, { b: 0.18 });
  k.pin('metal', (x0 + x1) / 2, -0.2, 1.35, 0.42, 0.4);
};
const scopeRings = (k, xs, y, R) => xs.forEach(x => {
  k.box('metal', x, x + 1.5, -0.5, y, 2.1, { b: 0.15 });
  k.rod('metal', R + 0.25, x, x + 1.5, { y, seg: 22 });
  k.pin('metal', x + 0.75, y, R + 0.35, 0.3, 0.35);
});
const scope = (k, { x0, x1, y, tube, eye, bell, eyeL, bellL }) => {
  k.turn('add', [[x0, eye - 0.35], [x0, eye], [x0 + eyeL, eye], [x0 + eyeL + 1.6, tube], [x1 - bellL - 2.4, tube], [x1 - bellL, bell], [x1, bell], [x1, bell - 0.35], [x1 - 0.7, bell - 0.4]], { y, seg: 28 });
  k.turn('add', [[x0 + 0.6, eye - 0.4], [x0, eye - 0.35]], { y, seg: 28 });
  k.disc('glass', bell - 0.36, x1 - 0.55, y); k.at({ x: x0 + 0.5, y, ry: Math.PI }, () => k.disc('glass', eye - 0.36, 0.001));
  k.rod('rubber', eye + 0.08, x0 + 0.6, x0 + eyeL - 0.5, { y, seg: 28 });
  const c = (x0 + eyeL + x1 - bellL) / 2;
  k.box('add', c - 1.3, c + 1.3, y - tube - 0.25, y + tube + 0.25, tube * 2 + 0.5, { b: 0.35, r: 0.5, seg: 2 });
  k.at({ x: c, y: y + tube, rz: Math.PI / 2 }, () => { k.rod('metal', 0.85, 0, 1.5, { seg: 16 }); k.rod('trim', 0.88, 1.05, 1.3, { seg: 16, c: 0.03 }); });
  k.at({ x: c, y, z: tube, ry: -Math.PI / 2 }, () => k.rod('metal', 0.85, 0, 1.4, { seg: 16 }));
};
const sight = {
  iron: ['Flip-up irons', (k, m) => {
    const f = (m.front ?? 10) - m.x, b = (m.back ?? -6) - m.x;
    k.at({ x: f }, () => { clamp(k, -1.3, 1.3, 0.8); k.pair('add', [[-0.5, 0.5], [0.8, 0.5], [0.5, 3.6, 0.4], [-0.3, 3.6, 0.4]], 0.4, 1, { b: 0.1 }); k.box('add', -0.4, 0.6, 0.6, 1.5, 2, { b: 0.1 }); k.box('metal', -0.05, 0.25, 1.4, 3.2, 0.3, { b: 0.03 }); k.ball('glow', 0.17, 0.1, 3.25, 0); });
    k.at({ x: b }, () => { clamp(k, -1.3, 1.3, 0.8); k.box('add', -0.4, 0.5, 0.6, 2.4, 1.9, { b: 0.15 }); k.at({ y: 3 }, () => k.turn('add', [[-0.3, 0.45], [-0.3, 0.9], [0.3, 0.9], [0.3, 0.45], [-0.3, 0.45]], { seg: 20 })); });
  }],
  reflex: ['Open reflex', k => {
    clamp(k, -2.2, 2.2, 0.8);
    k.plate('add', [[-2.4, 0.7, 0.3], [2.4, 0.7, 0.3], [2.4, 1.5, 0.4], [-0.8, 1.5, 0.3], [-2.4, 1.9, 0.5]], 2.7, { b: 0.2 });
    k.at({ x: 1.4, rz: -0.12 }, () => {
      k.prism('add', [[-1.55, 1.2], [1.55, 1.2], [1.55, 3.6, 0.9], [0.8, 4.5, 0.7], [-0.8, 4.5, 0.7], [-1.55, 3.6, 0.9]], -0.35, 0.35, { b: 0.1, holes: [[[-1.2, 1.6, 0.3], [1.2, 1.6, 0.3], [1.2, 3.5, 0.8], [0.65, 4.15, 0.6], [-0.65, 4.15, 0.6], [-1.2, 3.5, 0.8]]] });
      k.prism('glass', [[-1.2, 1.6, 0.3], [1.2, 1.6, 0.3], [1.2, 3.5, 0.8], [0.65, 4.15, 0.6], [-0.65, 4.15, 0.6], [-1.2, 3.5, 0.8]], -0.05, 0.05, { b: 0 });
      k.ball('glow', 0.1, -0.12, 2.9, 0);
    });
    k.box('glow', -1.9, -1.5, 1.7, 1.95, 0.5, { b: 0.05 });
  }],
  reddot: ['Red dot', k => {
    clamp(k, -2, 2, 1.3); const y = 2.9;
    k.box('add', -1.4, 1.4, 0.9, 1.9, 1.9, { b: 0.2 });
    k.turn('add', [[-3, 1.35], [-3, 1.75], [-1.8, 1.75], [-1.5, 1.6], [1.5, 1.6], [1.8, 1.8], [3.2, 1.8], [3.2, 1.4], [2.6, 1.35]], { y, seg: 28 });
    k.turn('add', [[2.6, 1.35], [-2.4, 1.3], [-3, 1.35]], { y, seg: 28 });
    k.disc('glass', 1.36, 2.6, y); k.at({ x: -2.5, y, ry: Math.PI }, () => k.disc('glass', 1.32, 0.001));
    k.ball('glow', 0.13, 0.4, y, 0);
    k.at({ x: 0, y: y + 1.5, rz: Math.PI / 2 }, () => k.rod('metal', 0.65, 0, 0.7, { seg: 14 }));
    k.at({ x: 0, y, z: 1.5, ry: -Math.PI / 2 }, () => k.rod('trim', 0.85, 0, 0.9, { seg: 14 }));
  }],
  holo: ['Holo sight', k => {
    clamp(k, -3.4, 3.4, 0.8);
    k.plate('add', [[-3.6, 0.6, 0.4], [3.6, 0.6, 0.4], [3.6, 1.9, 0.5], [-3.6, 1.9, 0.5]], 3.4, { b: 0.35, seg: 2 });
    const hood = [[-1.95, 1.4], [1.95, 1.4], [1.95, 4.4, 0.6], [1.5, 4.9, 0.5], [-1.5, 4.9, 0.5], [-1.95, 4.4, 0.6]], win = [[-1.45, 1.95, 0.3], [1.45, 1.95, 0.3], [1.45, 4.2, 0.4], [1.2, 4.45, 0.3], [-1.2, 4.45, 0.3], [-1.45, 4.2, 0.4]];
    k.prism('add', hood, -0.9, 3.3, { b: 0.18, holes: [win] });
    k.prism('glass', win, 2.4, 2.5, { b: 0 });
    k.at({ x: 2.3, y: 3.2 }, () => k.turn('glow', [[0, 0.62], [0, 0.7], [0.03, 0.7], [0.03, 0.62], [0, 0.62]], { seg: 28 })); k.ball('glow', 0.07, 2.3, 3.2, 0);
    k.pair('rubber', slot(-3, -1.6, 1.25, 0.6), 0.25, 1.75, { b: 0.08 }); k.pin('metal', 2.6, 1.25, 1.75, 0.35);
  }],
  prism4: ['4x prism', k => {
    clamp(k, -3, 3, 1); const y = 3.1;
    k.plate('add', [[-3.6, 0.8, 0.6], [3.4, 0.8, 0.6], [4.2, 2, 0.6], [4.2, 4.6, 0.8], [2.6, 5, 0.6], [-2.6, 4.6, 0.8], [-3.8, 4, 0.8], [-3.8, 1.8, 0.8]], 3.3, { b: 0.6, seg: 3 });
    k.turn('add', [[3.8, 1.3], [3.8, 1.9], [6, 1.9], [6, 1.55], [5.4, 1.5]], { y, seg: 26 }); k.disc('glass', 1.54, 5.45, y);
    k.turn('rubber', [[-6, 1.2], [-6, 1.6], [-3.4, 1.5], [-3.4, 1]], { y, seg: 26 }); k.turn('add', [[-5.4, 1.2], [-6, 1.2]], { y, seg: 26 }); k.at({ x: -5.5, y, ry: Math.PI }, () => k.disc('glass', 1.25, 0.001));
    k.box('trim', -2.2, 2.6, 4.75, 5.05, 0.6, { b: 0.1 }); k.pin('metal', 0.4, 3.2, 1.65, 0.7, 0.5);
  }],
  variable: ['3-9x scope', k => { scopeRings(k, [-4.6, 3.2], 2.9, 1.25); scope(k, { x0: -12, x1: 13, y: 2.9, tube: 1.25, eye: 1.85, bell: 2.1, eyeL: 5, bellL: 5 }); }],
  sniper: ['12x long scope', k => { scopeRings(k, [-5.2, 4], 3.5, 1.5); scope(k, { x0: -14.5, x1: 18.5, y: 3.5, tube: 1.5, eye: 2.15, bell: 2.85, eyeL: 5.6, bellL: 7.4 }); }],
  thermal: ['Thermal box', k => {
    clamp(k, -3.6, 3.6, 0.9);
    k.plate('add', [[-5.4, 0.7, 0.6], [5.2, 0.7, 0.6], [6.2, 1.8, 0.6], [6.2, 4.8, 0.6], [5, 5.6, 0.6], [-4.4, 5.6, 0.8], [-5.4, 4.6, 0.8]], 4.4, { b: 0.5, seg: 2 });
    k.at({ y: 3.2 }, () => { k.turn('metal', [[5.8, 1.3], [5.8, 1.75], [7.2, 1.75], [7.2, 1.4], [6.8, 1.3]], { seg: 26 }); k.disc('glow', 1.32, 6.75); });
    k.box('rubber', -6.6, -5.2, 1.9, 4.6, 3.2, { b: 0.35, r: 0.5, seg: 2 });
    for (let i = 0; i < 3; i++) k.box(i === 1 ? 'trim' : 'rubber', -3 + i * 2.2, -1.6 + i * 2.2, 5.5, 5.85, 1.2, { b: 0.1, r: 0.2 });
    k.pair('rubber', [[-3.6, 1.7, 0.4], [3.8, 1.7, 0.4], [3.8, 4.4, 0.4], [-3.6, 4.4, 0.4]], 0.3, 2.2, { b: 0.1 });
  }],
};

/* ---------- under the fore-end: y 0 = rail, goes down ---------- */
const foot = (k, x0, x1) => { k.box('metal', x0, x1, -0.7, 0.55, 2.7, { b: 0.18, r: 0.2 }); k.pin('metal', (x0 + x1) / 2, 0, 1.35, 0.35, 0.3); };
const lamp = (k, x0, x1, y, r, lens) => {
  k.turn('add', [[x0, 0], [x0, r * 0.8], [x0 + 0.3, r * 0.9], [x1 - 2.4, r * 0.9], [x1 - 1.6, r * 1.2], [x1, r * 1.2], [x1, r * 1.02], [x1 - 0.4, r]], { y, seg: 22 });
  k.disc(lens, r, x1 - 0.35, y); k.rod('rubber', r * 0.96, x0 + 0.9, x0 + 1.9, { y, seg: 22 });
};
const under = {
  vertical: ['Vertical grip', k => {
    foot(k, -2, 2);
    k.plate('add', [[-1.7, -0.5], [1.7, -0.5], [1.4, -2.6, 1], [1.5, -8.6, 0.8], [1.1, -9.6, 0.5], [-1.1, -9.6, 0.5], [-1.5, -8.6, 0.8], [-1.4, -2.6, 1]], 2.8, { b: 0.8, seg: 3 });
    for (let i = 0; i < 6; i++) k.box('rubber', -1.6, 1.6, -3.4 - i * 0.95, -3 - i * 0.95, 3, { b: 0.15, r: 0.1 });
  }],
  angled: ['Angled grip', k => {
    foot(k, -4, 5);
    k.plate('add', [[-4.4, -0.4, 0.3], [5.4, -0.4, 0.3], [5, -1.4, 0.8], [0.4, -2.4, 2], [-2.8, -5.8, 1], [-4.6, -5.6, 0.9], [-4.2, -2.6, 1]], 2.7, { b: 0.7, seg: 3 });
    k.at({ x: -0.8, y: -2.6, rz: 0.72 }, () => { for (let i = 0; i < 4; i++) k.box('rubber', -2.2 + i * 1.2, -1.6 + i * 1.2, -0.95, -0.3, 2.3, { b: 0.12, r: 0.1 }); });
  }],
  stubby: ['Stubby grip', k => {
    foot(k, -1.9, 1.9);
    k.plate('add', [[-1.7, -0.5], [1.7, -0.5], [1.5, -2, 0.8], [2, -4.8, 0.9], [1.2, -5.6, 0.8], [-1.2, -5.6, 0.8], [-2, -4.8, 0.9], [-1.5, -2, 0.8]], 3, { b: 0.8, seg: 3 });
    k.box('trim', -1.95, 1.95, -4.9, -4.5, 3.1, { b: 0.15, r: 0.15 });
  }],
  stop: ['Hand stop', k => {
    foot(k, -2.6, 2.6);
    k.plate('add', [[-3, -0.4, 0.2], [3, -0.4, 0.2], [2.6, -1.2, 0.5], [0.8, -1.5, 1], [-0.9, -3.4, 0.6], [-2.2, -3.3, 0.7], [-3, -1.6, 0.8]], 2.2, { b: 0.4, seg: 2, holes: [[[-2, -1.1, 0.3], [-0.6, -1.1, 0.3], [-1.3, -2.5, 0.3], [-1.9, -2.4, 0.3]]] });
  }],
  bipod: ['Bipod', k => {
    foot(k, -1.8, 1.8); k.box('add', -1.5, 1.5, -1.9, -0.5, 3.8, { b: 0.3, r: 0.4, seg: 2 });
    for (const s of [1, -1]) k.at({ y: -1.3, z: s * 1.5, rx: -s * 0.42, rz: 0.1 }, () => {
      k.at({ rz: -Math.PI / 2 }, () => { k.rod('add', 0.72, 0, 9.5, { seg: 14 }); k.rod('metal', 0.5, 9, 17.5, { seg: 14 }); k.rod('trim', 0.8, 8.7, 9.6, { seg: 14 }); k.rod('rubber', 0.95, 17, 19, { seg: 14, c: 0.3 }); });
    });
  }],
  torchlaser: ['Torch and laser', k => {
    foot(k, -2.4, 2.2); k.box('add', -2.6, 2.6, -3.2, -0.5, 2.9, { b: 0.4, r: 0.5, seg: 2 });
    lamp(k, -1, 4.4, -1.95, 1.15, 'lamp'); k.rod('add', 0.55, 1, 3.6, { y: -3.4, seg: 14 }); k.disc('glow', 0.32, 3.63, -3.4);
    k.box('rubber', -3.3, -2.4, -2.4, -1, 2.3, { b: 0.2, r: 0.2 });
  }],
  launcher: ['Tube launcher', k => {
    foot(k, -7, 7); k.tube('add', 2.5, 2.05, -5, 14, { y: -3.1, seg: 28, deep: 5 });
    for (const x of [-3, 2, 7, 11.4]) k.rod('rubber', 2.62, x, x + 1.4, { y: -3.1, seg: 28 });
    k.box('add', -9, -4.4, -5, -0.6, 3.4, { b: 0.5, r: 0.8, seg: 2 });
    k.plate('add', [[-9.4, -4], [-6.4, -4], [-7.4, -9.2, 0.6], [-10.2, -9, 0.8]], 2.5, { b: 0.6, seg: 2 });
    k.plate('trim', [[-5.6, -4.6], [-4.8, -4.6], [-4.7, -6.6, 0.3], [-5.3, -6.7, 0.2]], 0.7, { b: 0.12 }); k.rod('trim', 2.56, 13.2, 13.6, { y: -3.1, seg: 28, c: 0.03 });
  }],
};

/* ---------- side: z 0 = side of the fore-end, goes to +Z ---------- */
const sideMount = (k, x0, x1) => { k.box('metal', x0, x1, -0.7, 0.7, 0.9, { z: 0.25, b: 0.15, r: 0.3 }); };
const side = {
  torch: ['Torch', k => { sideMount(k, -1.4, 1.4); k.at({ z: 1.75 }, () => lamp(k, -4.4, 5.6, 0, 1.1, 'lamp')); }],
  laser: ['Laser box', k => {
    sideMount(k, -1.4, 1.4); k.box('add', -3, 3.4, -1.15, 1.15, 2, { z: 1.4, b: 0.3, r: 0.4, seg: 2 });
    k.at({ z: 1.4 }, () => { k.tube('metal', 0.55, 0.4, 3, 4.1, { deep: 0.4 }); k.disc('glow', 0.36, 3.95); }); k.box('trim', -1, 1, 1, 1.32, 0.8, { z: 1.4, b: 0.1, r: 0.2 });
  }],
  combo: ['Twin laser pod', k => {
    sideMount(k, -2.2, 2.2); k.plate('add', [[-4, -1.5, 0.6], [3.6, -1.5, 0.5], [4.4, -0.8, 0.4], [4.4, 1, 0.4], [3, 1.6, 0.5], [-4, 1.6, 0.7]], 2.3, { z: 1.55, b: 0.4, seg: 2 });
    for (const [y, l, r] of [[0.7, 'glow', 0.42], [-0.55, 'lamp', 0.6]]) k.at({ y, z: 1.6 }, () => { k.tube('metal', r + 0.12, r, 4.2, 5.2, { deep: 0.5 }); k.disc(l, r - 0.03, 4.95); });
    k.plate('rubber', slot(-3, 0.6, 0.1, 1.6), 0.3, { z: 2.75, b: 0.1 });
  }],
  shells: ['Shell holder', k => {
    k.box('add', -4.4, 4.4, -1, 1, 0.8, { z: 0.35, b: 0.2, r: 0.3 });
    for (let i = 0; i < 5; i++) k.at({ x: -3.5 + i * 1.75, y: -2.4, z: 1.35, rz: Math.PI / 2 }, () => { k.rod('trim', 0.74, 0.9, 5, { seg: 14, c: 0.2 }); k.rod('brass', 0.8, 0, 1.1, { seg: 14, c: 0.08 }); });
  }],
  charm: ['Lucky charm', k => {
    k.pin('metal', 0, 0.2, 0.15, 0.6, 0.4);
    for (let i = 0; i < 4; i++) k.at({ x: 0, y: -0.7 - i * 0.75, z: 0.8, ry: i % 2 ? 1.57 : 0 }, () => k.plate('brass', slot(-0.3, 0.3, 0, 1.05), 0.16, { b: 0.03, holes: [slot(-0.14, 0.14, 0, 0.7)] }));
    // a small brass lamp
    k.at({ x: 0, y: -3.8, z: 0.8, rz: -Math.PI / 2 }, () => { k.turn('brass', [[0, 0], [0.1, 0.5], [0.5, 0.3], [0.8, 0.35], [1.1, 1.1], [1.5, 1.35], [1.8, 1.1], [2, 0.4], [2.7, 0.35], [2.9, 0.9], [3.1, 0]], { seg: 18 }); });
    k.ball('glow', 0.32, 0.9, -4.75, 0.8);
  }],
};

/* ---------- magazine: starts inside the well, goes down ---------- */
const magPath = (len, h, curve, n = 7) => {
  const f = [], b = []; let x = 0, y = 0, a = 0;
  for (let i = 0; i <= n; i++) {
    const nx = Math.cos(a) * len / 2, ny = Math.sin(a) * len / 2;
    f.push([x + nx, y + ny]); b.push([x - nx, y - ny]);
    a += curve / n; x += Math.sin(a) * h / n; y -= Math.cos(a) * h / n;
  }
  const lastA = a - curve / n;
  return { pts: [...f, ...b.reverse()], x: x - Math.sin(a) * h / n, y: y + Math.cos(a) * h / n, a: lastA };
};
const box = (k, m, { h = m.h, zone = 'add', curve = m.curve * h / m.h, ribs = 3, base = 'metal', x = 0 } = {}) => k.at({ x }, () => {
  const p = magPath(m.len, h, curve);
  k.plate(zone, p.pts, m.d, { b: 0.25, seg: 2 });
  if (ribs && !m.inside) for (let i = 0; i < ribs; i++) {
    const w = m.len / ribs, off = -m.len / 2 + w * (i + 0.5), q = magPath(w * 0.42, h * 0.9, curve * 0.9);
    k.at({ x: off, y: -h * 0.03 }, () => k.pair(zone, q.pts, 0.25, m.d / 2, { b: 0.08 }));
  }
  k.at({ x: p.x, y: p.y, rz: p.a }, () => k.box(base, -m.len / 2 - 0.25, m.len / 2 + 0.35, -0.9, 0.15, m.d + 0.45, { b: 0.22, r: 0.25 }));
  return p;
});
const mag = {
  standard: ['Standard', (k, m) => box(k, m)],
  short: ['Short', (k, m) => box(k, m, { h: m.inside ? m.h * 0.94 : m.h * 0.62, base: 'trim' })],
  extended: ['Extended', (k, m) => box(k, m, { h: m.h * 1.42 })],
  clear: ['See-through', (k, m) => {
    const h = m.h * (m.inside ? 1.3 : 1.05), curve = m.curve * 1.05; box(k, m, { h, zone: 'clear', ribs: 0 });
    const n = Math.floor(h / 1.25); let x = 0, y = 0, a = 0;
    for (let i = 0; i < n; i++) { k.at({ x, y: y - 0.7, z: i % 2 ? 0.28 : -0.28, rz: a + 0.06 }, () => k.turn('brass', [[-m.len * 0.4, 0], [-m.len * 0.4, 0.46], [m.len * 0.14, 0.46], [m.len * 0.22, 0.32], [m.len * 0.4, 0]], { seg: 10 })); a += curve / n; x += Math.sin(a) * h / n * 0.96; y -= Math.cos(a) * h / n * 0.96; }
  }],
  drum: ['Drum', (k, m) => {
    const h = m.inside ? m.h + 0.5 : m.h * 0.38, R = m.inside ? 3.6 : 5.4, d = m.d + 2.6; box(k, m, { h, ribs: 0, curve: 0 });
    k.at({ y: -h - R * 0.72 }, () => {
      for (const z of [0]) k.at({ z, ry: Math.PI / 2 }, () => { k.turn('add', [[-d / 2, 0], [-d / 2, R - 0.9], [-d / 2 + 0.7, R], [d / 2 - 0.7, R], [d / 2, R - 0.9], [d / 2, 0]], { seg: 32 }); k.turn('trim', [[-d / 2 - 0.15, 0], [-d / 2 - 0.15, R * 0.26], [d / 2 + 0.15, R * 0.26], [d / 2 + 0.15, 0]], { seg: 20 }); });
      ring(8, a => k.at({ rz: a }, () => k.pair('metal', [[R * 0.36, -0.28, 0.2], [R * 0.76, -0.28, 0.2], [R * 0.76, 0.28, 0.2], [R * 0.36, 0.28, 0.2]], 0.2, d / 2 + 0.02, { b: 0.06 })));
    });
  }],
  twin: ['Taped pair', (k, m) => {
    box(k, m, { curve: m.curve * 0.6 });
    if (m.inside) return void k.at({ y: -m.h - 0.6 }, () => k.box('trim', -m.len / 2 - 0.4, m.len / 2 + 0.6, -1.4, 0, m.d + 0.7, { b: 0.2, r: 0.3 }));
    const h = m.h; k.at({ x: m.len + 0.5, y: -h * 1.24, rz: Math.PI, ry: Math.PI }, () => box(k, m, { curve: m.curve * 0.6 }));
    k.box('trim', -m.len / 2 - 0.3 + h * m.curve * 0.2, m.len * 1.5 + 0.9, -h * 0.72, -h * 0.55, m.d + 0.7, { b: 0.15, r: 0.2 });
  }],
};

/* ---------- stock: x 0 = back of the receiver, goes to -X ---------- */
const tubeArm = (k, l, y = -0.2) => { k.rod('metal', 1.45, -l, 0.4, { y, seg: 22 }); k.turn('metal', [[-1.2, 0], [-1.2, 1.9], [0.2, 1.9], [0.2, 0]], { y, seg: 12 }); };
const stock = {
  classic: ['Classic', k => {
    k.plate('furn', [[0.4, 1.8, 0.3], [0.4, -3.2, 0.5], [-5, -3.6, 3], [-20.6, -9.6, 0.7], [-23, -9.6, 0.4], [-23, 1.6, 0.5], [-9, 1.9, 4]], 3.5, { b: 1, seg: 3, curve: 6 });
    k.plate('rubber', [[-22.8, -9.9, 0.5], [-24.4, -9.5, 0.6], [-24.2, 1.4, 0.6], [-22.8, 1.8, 0.4]], 3.6, { b: 0.4, seg: 2 });
    k.pin('metal', -19.6, -6.6, 1.72, 0.5);
  }],
  tactical: ['Tactical', k => {
    tubeArm(k, 17);
    k.plate('furn', [[-7, 1.7, 0.6], [-7, -2, 0.6], [-10, -3, 1], [-15.4, -4.2, 3], [-18.6, -9.6, 0.7], [-21.2, -9.6, 0.6], [-21.2, 2.1, 0.8], [-9, 2.1, 0.9]], 3.9, { b: 0.7, seg: 3, holes: [[[-13.8, -2.2, 0.5], [-18.6, -2.2, 0.5], [-18.6, -6.4, 0.7], [-17.6, -6.4, 0.6]]] });
    k.pair('furn', slot(-18.8, -8.8, -0.3, 1.6), 0.4, 1.95, { b: 0.15 });
    k.plate('rubber', [[-21, -10, 0.4], [-22.3, -9.6, 0.5], [-22.3, 2, 0.6], [-21, 2.3, 0.3]], 3.9, { b: 0.35, seg: 2 });
    k.plate('trim', [[-9.4, -2.6, 0.2], [-13.4, -3.6, 0.4], [-13.2, -4.4, 0.3], [-9.4, -3.6, 0.3]], 1.4, { b: 0.15 });
  }],
  skeleton: ['Skeleton', k => {
    tubeArm(k, 4);
    k.plate('furn', [[-2.8, 1.5, 0.6], [-2.8, -2.2, 0.6], [-6, -3.4, 1], [-19.4, -9.6, 0.8], [-21.6, -9.6, 0.5], [-21.6, 1.7, 0.6]], 2.4, { b: 0.45, seg: 2, holes: [[[-6.4, 0.2, 0.5], [-6.6, -1.9, 0.6], [-11.2, -4, 0.5], [-12.6, 0.2, 0.5]], [[-14.2, 0.2, 0.5], [-13, -4.7, 0.5], [-19.6, -7.9, 0.7], [-19.6, 0.2, 0.6]]] });
    k.box('rubber', -22.7, -21.4, -9.9, 1.9, 3.1, { b: 0.35, r: 0.5, seg: 2 }); k.box('trim', -19.4, -8, 1.5, 2.2, 2.2, { b: 0.25, r: 0.3 });
  }],
  wire: ['Folding wire', k => {
    k.box('metal', -1.8, 0.4, -2.2, 1.8, 3, { b: 0.3, r: 0.4, seg: 2 });
    for (const y of [0.9, -1.4]) k.rod('metal', 0.45, -18.4, -1, { y, seg: 12 });
    k.at({ x: -18.2, y: -0.2, rz: 0 }, () => { k.box('furn', -1.2, 0.8, -5.4, 2.2, 2.6, { b: 0.45, r: 0.6, seg: 3 }); k.box('rubber', -1.9, -0.9, -5.6, 2.4, 2.7, { b: 0.35, r: 0.4, seg: 2 }); });
    k.box('trim', -9.6, -7.8, -1.9, 1.4, 1.3, { b: 0.2, r: 0.3 });
  }],
  pdw: ['Short PDW', k => {
    k.box('metal', -2.2, 0.4, -2, 1.9, 3.5, { b: 0.35, r: 0.4, seg: 2 });
    for (const s of [1, -1]) k.box('metal', -11.4, -1, 0.1, 1.1, 0.6, { z: s * 1.3, b: 0.12, r: 0.2 });
    k.plate('furn', [[-10.6, 1.9, 0.5], [-10.4, -4.2, 0.8], [-11.6, -5.4, 0.7], [-13, -5.4, 0.5], [-13, 1.9, 0.5]], 3.7, { b: 0.5, seg: 2 });
    k.box('rubber', -14, -12.8, -5.6, 2, 3.8, { b: 0.35, r: 0.4, seg: 2 });
  }],
  precision: ['Precision', k => {
    k.plate('furn', [[0.6, 1.4, 0.3], [0.6, -2.6, 0.5], [-4, -3.2, 1.6], [-9.6, -3.4, 2], [-16, -8.6, 1.4], [-21.4, -8.8, 0.6], [-21.4, 1.5, 0.6]], 3.5, { b: 0.7, seg: 3, holes: [[[-13, -2.2, 0.6], [-18.6, -2.2, 0.6], [-18.6, -6.2, 0.6], [-16.4, -6.2, 0.8]]] });
    k.plate('furn', [[-5.4, 2, 0.6], [-6.2, 3.3, 0.8], [-17, 3.5, 0.8], [-17.6, 2, 0.6]], 3.3, { b: 0.7, seg: 3 });
    for (const x of [-8.4, -14.6]) k.at({ x, y: 1, rz: Math.PI / 2 }, () => k.rod('metal', 0.4, 0, 1.6, { seg: 12 }));
    k.at({ x: -11.5, y: 0.2, z: 1.6, ry: -Math.PI / 2 }, () => k.rod('trim', 0.8, 0, 0.7, { seg: 14 }));
    for (const y of [-6.4, -1]) k.rod('metal', 0.5, -23, -21, { y, seg: 12 });
    k.plate('rubber', [[-22.6, -9.4, 0.6], [-24, -9.2, 0.6], [-24.2, 2.4, 0.7], [-22.6, 2.2, 0.4]], 3.8, { b: 0.45, seg: 2 });
  }],
};

// Height of the aiming point above the rail (cm). Scopes also switch the game to its scope view.
export const SIGHT_LINE = { iron: 3.15, reflex: 2.9, reddot: 2.9, holo: 3.2, prism4: 3.1, variable: 2.9, sniper: 3.5, thermal: 3.2 };
export const SCOPES = ['prism4', 'variable', 'sniper', 'thermal'];
const SMALL = { sight: ['reflex', 'reddot'], under: ['torchlaser', 'stop'], stock: ['wire', 'pdw'] };

export const SLOTS = [
  { id: 'sight', name: 'Sights', items: sight, none: true },
  { id: 'muzzle', name: 'Muzzle', items: muzzle, none: true },
  { id: 'mag', name: 'Magazine', items: mag },
  { id: 'under', name: 'Under grip', items: under, none: true },
  { id: 'side', name: 'Side', items: side, none: true },
  { id: 'stock', name: 'Stock', items: stock, none: true },
];
export const PART_COUNT = SLOTS.reduce((n, s) => n + Object.keys(s.items).length, 0);

// Which accessories fit this gun.
export function fits(gun, slotId) {
  const m = gun.mounts[slotId]; if (!m) return [];
  const all = Object.keys(SLOTS.find(s => s.id === slotId).items);
  return m.small && SMALL[slotId] ? all.filter(i => SMALL[slotId].includes(i)) : all;
}

export function buildPart(gun, slotId, id) {
  const m = gun.mounts[slotId], s = SLOTS.find(q => q.id === slotId), k = new Kit();
  s.items[id][1](k, m);
  const g = k.done(s.id[0].toUpperCase() + s.id.slice(1));
  g.position.set(m.x, m.y, m.z || 0);
  g.rotation.z = m.tilt || 0;
  g.scale.setScalar(m.s || 1);
  g.userData.slot = slotId;
  return g;
}
