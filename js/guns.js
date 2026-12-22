// The five base guns. All are original designs with invented names.
// k = the body, m = the part that slides (slide, bolt, charging handle), p = the pump. Room Wars moves m and p when it reloads.
// Every gun lists its mounts, so any accessory knows where to sit and how big to be.
import { Group } from '../vendor/three.js';
import { Kit, slot } from './kit.js';

/* ---------- shared pieces ---------- */

function grip(k, x, y, { len = 10, lean = 0.32, w = 3.1, deep = 4.6, zone = 'furn' } = {}) {
  k.at({ x, y, rz: -lean }, () => {
    k.plate(zone, [
      [0.2, 0.6, 0.6], [0.1, -2.2, 1.2], [0.55, -4.2, 1.2], [0.0, -6.2, 1.4], [0.35, -len + 0.7, 0.8], [0.1, -len, 0.5],
      [-deep + 0.1, -len, 0.8], [-deep - 0.25, -len * 0.6, 2.4], [-deep + 0.35, -2.2, 1.6], [-deep - 0.7, 0.6, 0.6],
    ], w, { b: 0.75, seg: 3, curve: 5 });
    // textured side panels
    k.pair('rubber', [[-0.75, -1.6, 0.6], [-0.65, -len + 1.5, 0.6], [-deep + 0.75, -len + 1.5, 0.6], [-deep + 0.95, -2, 0.6]], 0.3, w / 2 - 0.02, { b: 0.1 });
    for (let i = 0; i < 5; i++) k.pair(zone, slot(-deep + 1.2, -1.05, -2.7 - i * (len - 4.6) / 4, 0.32), 0.2, w / 2 + 0.14, { b: 0.05, curve: 2 });
  });
}

function trigger(k, x0, x1, y, { drop = 3.4, zone = 'body' } = {}) {
  // guard ring
  k.plate(zone, [[x0 - 0.4, y + 0.9], [x0, y - drop + 0.6, 1.3], [x1 - 1.4, y - drop, 1.2], [x1 + 0.1, y - drop + 1.6, 1], [x1 + 0.5, y + 0.9]], 1.5, {
    b: 0.18, holes: [[[x0 + 0.35, y + 0.05], [x1 - 0.1, y + 0.05], [x1 - 0.45, y - drop + 1.8, 0.8], [x1 - 1.6, y - drop + 0.55, 0.9], [x0 + 0.65, y - drop + 1.05, 0.9]]],
  });
  const m = x0 + (x1 - x0) * 0.42;
  k.plate('trim', [[m - 0.4, y + 0.3], [m + 0.6, y + 0.3], [m + 0.35, y - 1, 0.8], [m + 0.85, y - 2.35, 0.2], [m + 0.45, y - 2.4, 0.2], [m - 0.25, y - 1.1, 0.9]], 0.8, { b: 0.15 });
}

// Eight-sided hollow fore-end with side windows.
function handguard(k, x0, x1, { w = 4.2, h = 5, y = 0, zone = 'furn', win = 3, t = 0.45 } = {}) {
  const a = w / 2, b = h * 0.27, c = w * 0.27, e = h / 2, len = x1 - x0;
  const cap = s => k.prism(zone, [[-a, s * b], [-c, s * e], [c, s * e], [a, s * b], [a - t, s * b], [c - t * 0.4, s * (e - t)], [-c + t * 0.4, s * (e - t)], [-a + t, s * b]], x0, x1, { b: 0.12, y });
  cap(1); cap(-1);
  const holes = [], step = (len - 2) / win;
  for (let i = 0; i < win; i++) holes.push(slot(x0 + 1.5 + i * step, x0 + 1 + (i + 1) * step - 0.5, y, h * 0.24));
  k.pair(zone, [[x0, y - b - 0.05], [x1, y - b - 0.05], [x1, y + b + 0.05], [x0, y + b + 0.05]], t, a - t / 2, { b: 0.1, holes });
}

const stripes = (k, zone, x0, n, step, y0, y1, z, { lean = 0.4, w = 0.45, h = 0.2 } = {}) => {
  for (let i = 0; i < n; i++) k.pair(zone, [[x0 + i * step, y0], [x0 + i * step + w, y0], [x0 + i * step + w + lean, y1], [x0 + i * step + lean, y1]], h, z, { b: 0.05 });
};

/* ---------- assault rifle ---------- */
function kestrel(k, m, p) {
  // barrel and gas block
  k.rod('metal', 1.05, 13, 41); k.rod('metal', 0.85, 40, 51.4);
  k.plate('metal', [[42, -0.6, 0.3], [45, -0.6, 0.3], [45, 1.5, 0.4], [43.6, 2.5, 0.5], [42, 2.5, 0.3]], 1.7, { b: 0.2 });
  // upper receiver
  k.plate('body', [[-13, -1.6], [14.4, -1.6, 0.3], [14.4, 1.7, 0.5], [13.4, 2.6, 0.4], [-11.6, 2.6, 0.4], [-13, 1.6, 0.5]], 3.7, { b: 0.45, seg: 2 });
  k.pair('body', [[-10.6, -0.9, 0.3], [1.6, -0.9, 0.3], [2.6, 0.2, 0.3], [2.6, 1.7, 0.3], [-9.8, 1.7, 0.4], [-10.6, 0.9, 0.4]], 0.35, 1.86, { b: 0.14 });
  k.plate('void', slot(4, 10.4, 0.55, 1.9), 0.3, { z: 1.74, b: 0.02 });
  k.plate('metal', [[4.3, -0.15, 0.2], [10, -0.15, 0.2], [10, 1.2, 0.2], [4.3, 1.2, 0.2]], 0.3, { z: 1.8, b: 0.08 });
  k.plate('body', [[3.2, -1.5], [11.4, -1.5], [11, -0.75, 0.2], [3.6, -0.75, 0.2]], 0.5, { z: 1.95, b: 0.12 });
  k.plate('body', [[1.4, -0.2, 0.3], [3.3, 0.2, 0.2], [3.3, 1.7, 0.2], [1.9, 1.7, 0.4]], 0.7, { z: 2.1, b: 0.2 });
  k.plate('metal', [[-14.6, 1, 0.3], [-12.4, 1, 0.2], [-12.4, 2.3, 0.2], [-14.6, 2.3, 0.4]], 4.6, { b: 0.2 });
  k.rail('body', -11.4, 13.6, 3.3);
  // charging handle on the left, in its slot
  k.plate('void', slot(3.4, 13, 0.75, 0.75), 0.3, { z: -1.74, b: 0.02 });
  m.plate('metal', [[10.6, 0.3, 0.2], [12.7, 0.3, 0.2], [12.7, 1.2, 0.2], [10.6, 1.2, 0.2]], 0.8, { z: -2.1, b: 0.12 });
  m.plate('trim', [[10.9, 0.05, 0.4], [12.5, 0.05, 0.4], [12.3, 1.45, 0.4], [11.1, 1.45, 0.4]], 1.7, { z: -3.1, b: 0.3, seg: 2 });
  // lower receiver and magazine well
  k.plate('body', [[-13, -1.5], [-13, -3.2, 0.8], [-10, -4.6, 0.8], [-2.6, -4.9, 0.3], [4.2, -4.9, 0.5], [4.7, -7.6, 0.4], [11.9, -8.1, 0.5], [12.7, -3.2, 0.8], [13.6, -1.5, 0.3]], 3.3, { b: 0.35, seg: 2 });
  k.pair('body', [[4.7, -7.8, 0.3], [12.1, -8.3, 0.3], [12.15, -7, 0.2], [4.75, -6.5, 0.2]], 0.4, 1.7, { b: 0.15 });
  k.pair('body', [[6, -6.1, 0.4], [11.2, -6.4, 0.4], [11.6, -3, 0.5], [6, -2.8, 0.5]], 0.25, 1.68, { b: 0.1 });
  k.pin('metal', 12, -2.3, 1.7); k.pin('metal', -10.6, -2.3, 1.7); k.pin('metal', 0.6, -3.4, 1.65, 0.3); k.pin('metal', -2, -2.6, 1.65, 0.3);
  k.pair('trim', [[-7.4, -3.2, 0.4], [-4.6, -2.8, 0.3], [-4.6, -2.2, 0.3], [-7.4, -2.3, 0.4]], 0.4, 1.8, { b: 0.12 }); k.pin('metal', -7, -2.75, 1.95, 0.55);
  k.plate('metal', slot(3.1, 4.9, -3.6, 1), 0.5, { z: 1.8, b: 0.15 });
  trigger(k, -2.6, 4.4, -4.8);
  grip(k, -3.6, -4.2);
  // fore-end
  handguard(k, 14.4, 40, { win: 4 });
  k.rail('furn', 14.6, 39.8, 3.3); k.rail('furn', 17, 39, -3.05, -1);
  k.plate('furn', [[12.9, -2.6, 0.4], [15.4, -2.75, 0.3], [15.4, 2.75, 0.3], [12.9, 2.4, 0.4]], 4.4, { b: 0.3 });
  k.pin('metal', 38.6, 0, 2.05, 0.35);
}

/* ---------- compact SMG ---------- */
function hornet(k, m, p) {
  k.rod('metal', 0.95, 12, 25.4);
  k.prism('body', [[-1.8, -2.2, 0.3], [1.8, -2.2, 0.3], [1.95, 0.6, 0.6], [1.2, 2.5, 0.8], [-1.2, 2.5, 0.8], [-1.95, 0.6, 0.6]], -11, 12.6, { b: 0.35, seg: 2 });
  k.pair('body', [[-9.6, -1.6, 0.3], [0.4, -1.6, 0.3], [1.4, -0.4, 0.4], [-8.6, -0.4, 0.4]], 0.3, 1.95, { b: 0.12 });
  k.plate('void', slot(2.4, 7.2, 0.1, 1.7), 0.3, { z: 1.78, b: 0.02 });
  k.plate('metal', slot(2.7, 6.9, 0, 1.1), 0.3, { z: 1.86, b: 0.08 });
  // charging slot on the left
  k.plate('void', slot(1, 11, 1, 0.6), 0.3, { z: -1.72, b: 0.02 });
  m.plate('trim', [[8, 0.6, 0.3], [9.7, 0.6, 0.3], [9.4, 1.5, 0.3], [8.3, 1.5, 0.3]], 1.8, { z: -2.3, b: 0.25, seg: 2 });
  k.rail('body', -9.6, 12, 3.1);
  k.plate('body', [[-11, -2], [-11, -3.3, 0.8], [-8.6, -4.4, 0.8], [4, -4.4, 0.4], [4.4, -7.2, 0.4], [9.4, -7.6, 0.5], [10, -4.2, 1], [12.6, -3, 0.6], [12.6, -2]], 3.1, { b: 0.35, seg: 2 });
  k.pair('body', [[4.4, -7.4, 0.3], [9.6, -7.8, 0.3], [9.7, -6.6, 0.2], [4.4, -6.2, 0.2]], 0.35, 1.6, { b: 0.13 });
  k.pin('metal', 11, -3, 1.6); k.pin('metal', -9.4, -2.7, 1.6); k.pin('metal', 0.6, -3.2, 1.55, 0.3);
  k.pair('trim', [[-6.6, -3.4, 0.4], [-4.2, -3, 0.3], [-4.2, -2.4, 0.3], [-6.6, -2.5, 0.4]], 0.4, 1.68, { b: 0.12 }); k.pin('metal', -6.2, -2.95, 1.85, 0.5);
  trigger(k, -2.6, 4, -4.3);
  grip(k, -3.4, -3.8, { len: 9.4, w: 2.9 });
  // vented shroud
  handguard(k, 12.4, 22.6, { w: 3.8, h: 4.8, win: 3, y: -0.1 });
  k.rail('furn', 12.6, 22.4, 3.1); k.rail('furn', 13, 22.2, -3.05, -1);
  k.plate('metal', [[22.2, -1.9, 0.6], [23.4, -1.5, 0.6], [23.4, 1.5, 0.6], [22.2, 1.9, 0.6]], 3, { b: 0.3, seg: 2 });
}

/* ---------- marksman rifle ---------- */
function longbow(k, m, p) {
  // fluted barrel
  k.turn('metal', [[14, 0], [14, 1.45], [24, 1.4], [32, 1.05], [71.4, 0.95], [71.5, 0]], { seg: 24 });
  for (let i = 0; i < 6; i++) k.at({ rx: i * Math.PI / 3 }, () => k.box('void', 46, 68, 0.86, 1, 0.45, { b: 0, r: 0.2 }));
  // round action
  k.turn('metal', [[-12, 0], [-12, 1.4], [-11.6, 1.75], [15, 1.75], [15.3, 1.5], [15.3, 0]], { seg: 24, y: 0.2 });
  k.plate('void', slot(2.6, 10, 0.9, 1.5), 0.4, { z: 1.52, b: 0.02 });
  k.rail('metal', -11, 15, 3.2);
  k.box('metal', -11, 15, 1.4, 2.6, 1.7, { b: 0.1 });
  // bolt handle
  m.turn('metal', [[-15.4, 0], [-15.4, 0.8], [-14.8, 1.2], [-3, 1.2], [-3, 0]], { y: 0.2 });
  k.plate('void', slot(-10.6, -4.6, 0.1, 1.1), 0.5, { z: 1.6, b: 0.02 });
  m.at({ x: -6.4, y: -0.1, z: 1.4, ry: -Math.PI / 2 + 0.25, rz: -0.55 }, () => { m.rod('metal', 0.48, 0, 4.4); m.turn('trim', [[4, 0], [4, 0.7], [4.6, 1.05], [6, 1.05], [6.6, 0.6], [6.6, 0]], { seg: 14 }); });
  // chassis
  k.plate('body', [[-14, 0.2, 0.4], [-14, -3.6, 1], [-10, -4.8, 1], [3, -4.8, 0.4], [3.6, -6.4, 0.5], [11.8, -6.4, 0.6], [13, -4.2, 1.2], [21, -3.5, 1], [24, -3.3, 0.4], [24, -0.7, 0.4], [16, -0.4, 0.4], [15, 0.2, 0.3]], 4.1, { b: 0.55, seg: 2 });
  k.pair('body', [[-1, -4, 0.4], [2.8, -4, 0.4], [4.4, -5.6, 0.4], [11, -5.6, 0.5], [12.4, -2.6, 0.5], [12, -1.2, 0.4], [-1, -1.2, 0.5]], 0.3, 2.05, { b: 0.12 });
  k.pair('furn', [[14.4, -2.9, 0.4], [22.6, -2.8, 0.4], [22.6, -1.4, 0.4], [14.6, -1.2, 0.4]], 0.3, 2.05, { b: 0.12 });
  k.pin('metal', 12.8, -3.4, 2.1); k.pin('metal', -9.6, -3.4, 2.1); k.pin('metal', 0.4, -2.6, 2.2, 0.35);
  trigger(k, -2.6, 3.4, -4.7);
  grip(k, -3.8, -4.1, { lean: 0.18, len: 10.4, deep: 4.9 });
  // long free-float fore-end
  handguard(k, 24, 46, { w: 4.1, h: 4.6, y: -0.6, win: 5 });
  k.rail('furn', 24.6, 45.6, -3.3, -1);
  k.plate('furn', [[22.4, -3, 0.4], [25, -3.1, 0.3], [25, 1.6, 0.4], [22.4, 1, 0.8]], 4.3, { b: 0.3 });
}

/* ---------- magazine-fed shotgun ---------- */
function mastiff(k, m, p) {
  k.tube('metal', 1.35, 0.95, 12, 47.4);
  k.rod('metal', 1.15, 12, 41, { y: -2.75 });
  k.turn('trim', [[40.6, 0], [40.6, 1.35], [41.6, 1.35], [42.3, 0.8], [42.3, 0]], { y: -2.75 });
  // barrel clamp and rib
  k.prism('metal', [[-0.7, -4.2, 0.6], [0.7, -4.2, 0.6], [1.75, -2.8, 0.8], [1.5, -1.4, 0.4], [1.8, 0, 1], [0.8, 1.7, 0.5], [-0.8, 1.7, 0.5], [-1.8, 0, 1], [-1.5, -1.4, 0.4], [-1.75, -2.8, 0.8]], 37.4, 39.6, { b: 0.2 });
  k.box('metal', 15, 46, 1.2, 1.75, 0.8, { b: 0.1 });
  for (let i = 0; i < 9; i++) k.box('void', 17 + i * 3, 18.8 + i * 3, 1.3, 1.6, 0.86, { b: 0 });
  // receiver
  k.plate('body', [[-13, -3.4, 0.8], [-9, -4.9, 0.8], [4, -4.9, 0.4], [4.4, -7.1, 0.4], [12.6, -7.1, 0.5], [13.2, -4.6, 0.6], [14.6, -4, 0.4], [14.6, 1.9, 0.5], [13.4, 2.6, 0.5], [-10.4, 2.6, 0.6], [-13, 1.4, 0.9]], 4.1, { b: 0.6, seg: 3 });
  k.pair('body', [[-9.6, -3, 0.5], [1.4, -3, 0.5], [2.8, -1.2, 0.5], [2.8, 0.2, 0.5], [-9.6, 0.2, 0.8]], 0.35, 2.05, { b: 0.14 });
  k.plate('void', slot(4.4, 12.4, 0.1, 2.4), 0.35, { z: 1.94, b: 0.02 });
  k.plate('metal', slot(4.8, 12, -0.1, 1.6), 0.35, { z: 2, b: 0.1 });
  k.plate('void', slot(3.6, 11.4, -0.1, 0.7), 0.35, { z: -1.94, b: 0.02 });
  m.plate('trim', [[9.4, -0.6, 0.3], [10.8, -0.6, 0.3], [10.6, 0.4, 0.3], [9.6, 0.4, 0.3]], 1.7, { z: -2.8, b: 0.22, seg: 2 });
  k.rail('body', -9.6, 13.6, 3.3);
  k.pin('metal', 2.4, -3.9, 2.05); k.pin('metal', -8.6, -3.9, 2.05); k.pin('metal', 13, -3.2, 2.05);
  k.pair('body', [[4.4, -7.4, 0.3], [12.8, -7.4, 0.3], [12.8, -6, 0.3], [4.4, -6, 0.3]], 0.4, 1.95, { b: 0.15 });
  trigger(k, -2.6, 4, -4.8);
  grip(k, -3.6, -4.3, { w: 3.3 });
  // pump
  p.prism('furn', [[-1.2, -5.1, 0.8], [1.2, -5.1, 0.8], [2.5, -3.6, 1], [2.35, -1.6, 0.8], [1.5, -1, 0.3], [-1.5, -1, 0.3], [-2.35, -1.6, 0.8], [-2.5, -3.6, 1]], 18, 33.6, { b: 0.45, seg: 2 });
  for (let i = 0; i < 8; i++) k.prism('rubber', [[-1.3, -5.3, 0.8], [1.3, -5.3, 0.8], [2.68, -3.6, 1], [2.5, -1.9, 0.7], [-2.5, -1.9, 0.7], [-2.68, -3.6, 1]], 19.6 + i * 1.6, 20.5 + i * 1.6, { b: 0.12, curve: 3 });
  k.rail('furn', 20, 32, -5.75, -1);
}

/* ---------- pistol ---------- */
function adder(k, m, p) {
  // slide
  m.prism('body', [[-1.35, -1.25], [1.35, -1.25], [1.4, 0.7, 0.5], [0.85, 1.75, 0.4], [-0.85, 1.75, 0.4], [-1.4, 0.7, 0.5]], -7.6, 12, { b: 0.22, seg: 2 });
  m.plate('void', [[-0.6, 0.35, 0.2], [3.8, 0.35, 0.2], [3.8, 1.8], [-0.6, 1.8]], 0.5, { z: 1.16, b: 0.02 });
  m.plate('metal', [[-0.3, 0.45, 0.2], [3.5, 0.45, 0.2], [3.5, 1.78], [-0.3, 1.78]], 1.9, { z: 0.32, b: 0.12 });
  stripes(m, 'void', -6.8, 6, 0.7, -0.9, 1.1, 1.36, { w: 0.3, h: 0.12 });
  stripes(m, 'void', 7.8, 4, 0.7, -0.9, 1.1, 1.36, { w: 0.3, h: 0.12 });
  k.tube('metal', 0.72, 0.45, 10, 12.7);
  k.rod('metal', 0.4, 11, 12.2, { y: -0.95 });
  // sights
  m.plate('metal', [[10.4, 1.7], [11.6, 1.7], [11.3, 2.35, 0.1], [10.7, 2.35, 0.1]], 0.4, { b: 0.05 });
  m.pair('metal', [[-7.2, 1.7], [-5.6, 1.7], [-6, 2.4, 0.1], [-7.2, 2.4, 0.1]], 0.6, 0.55, { b: 0.05 });
  m.disc('glow', 0.13, -5.98, 2.15, 0.55);
  // frame
  k.plate('furn', [[-7.8, -1.2], [-8.6, -1.6, 0.4], [-8, -2.8, 0.8], [4.4, -3.1, 0.6], [11.2, -2.9, 0.4], [11.4, -1.2]], 2.6, { b: 0.3, seg: 2 });
  k.pair('metal', slot(-1.5, 1.8, -1.75, 0.6), 0.3, 1.34, { b: 0.1 });
  k.pin('metal', 0.9, -2.3, 1.28, 0.28); k.pin('metal', -4.6, -2.2, 1.28, 0.25);
  k.rail('furn', 5.6, 10.9, -3.15, -1, 1.9);
  trigger(k, -2.4, 4.2, -2.8, { drop: 3.1, zone: 'furn' });
  grip(k, -2.6, -2.5, { len: 9.6, w: 2.9, deep: 4.4, lean: 0.3 });
}

// hold = how Room Wars puts the gun in the player's hands: which hand pose, the size in the game, where the right palm
// sits on the grip (cm), the game weapon whose sound and strength it has, and the sight line when no sight is fitted.
const HOLD = {
  kestrel: { pose: 'rifle', base: 'rifle', size: 0.85, grip: [-6.7, -6.4], line: 3.8 },
  hornet: { pose: 'rifle', base: 'smg', size: 0.88, grip: [-6.4, -6.0], line: 3.6 },
  longbow: { pose: 'rifle', base: 'dmr', size: 0.85, grip: [-6.5, -6.6], line: 3.7 },
  mastiff: { pose: 'shotgun', base: 'shotgun', size: 0.88, grip: [-6.6, -6.2], line: 3.8 },
  adder: { pose: 'pistol', base: 'pistol', size: 0.98, grip: [-5.3, -3.9], line: 2.3 },
};
const G = (id, name, kind, build, mounts, start) => ({ id, name, kind, build, mounts, start, hold: HOLD[id] });

export const GUNS = [
  G('kestrel', 'Kestrel 7', 'Assault rifle', kestrel, {
    muzzle: { x: 51.2, y: 0, r: 0.85 }, sight: { x: -1, y: 3.3, front: 37.5, back: -10 }, under: { x: 27, y: -3.05 },
    side: { x: 33, y: 0, z: 2.1 }, mag: { x: 8.4, y: -5.6, tilt: 0.04, len: 6.1, d: 2.3, h: 14, curve: 0.34 }, stock: { x: -13, y: 0 },
  }, { muzzle: 'birdcage', sight: 'reddot', under: 'angled', side: null, mag: 'standard', stock: 'tactical' }),
  G('hornet', 'Hornet 9', 'SMG', hornet, {
    muzzle: { x: 25.2, y: 0, r: 0.95 }, sight: { x: 1, y: 3.1, front: 20.5, back: -8.2 }, under: { x: 17.6, y: -3.05, s: 0.9 },
    side: { x: 18.4, y: 0, z: 1.9 }, mag: { x: 7, y: -5, tilt: 0.1, len: 4, d: 2, h: 17, curve: 0.12 }, stock: { x: -11, y: -0.4 },
  }, { muzzle: 'silencer', sight: 'holo', under: 'stubby', side: 'torch', mag: 'standard', stock: 'wire' }),
  G('longbow', 'Longbow 50', 'Marksman rifle', longbow, {
    muzzle: { x: 71.2, y: 0, r: 0.95 }, sight: { x: 1, y: 3.2, front: 14, back: -10 }, under: { x: 41.6, y: -3.3 },
    side: { x: 36, y: -0.6, z: 2.05 }, mag: { x: 7.6, y: -4, tilt: 0, len: 6.6, d: 2.5, h: 8, curve: 0 }, stock: { x: -14, y: -1.4 },
  }, { muzzle: 'tank', sight: 'sniper', under: 'bipod', side: null, mag: 'standard', stock: 'precision' }),
  G('mastiff', 'Mastiff 12', 'Shotgun', mastiff, {
    muzzle: { x: 47.2, y: 0, r: 1.35 }, sight: { x: 0, y: 3.3, front: 12.2, back: -8.4 }, under: { x: 26, y: -5.75 },
    side: { x: -3.4, y: -1.4, z: 2.25 }, mag: { x: 8.5, y: -5, tilt: 0.03, len: 7, d: 2.9, h: 12, curve: 0.1 }, stock: { x: -13, y: -0.8 },
  }, { muzzle: 'comp', sight: 'iron', under: null, side: 'shells', mag: 'standard', stock: 'classic' }),
  G('adder', 'Adder 9', 'Pistol', adder, {
    muzzle: { x: 12.5, y: 0, r: 0.72 }, sight: { x: -3.2, y: 1.95, s: 0.72, small: true }, under: { x: 8.2, y: -3.15, s: 0.72, small: true },
    side: null, mag: { x: -5.1, y: -5, tilt: -0.3, len: 3.3, d: 1.9, h: 7, curve: 0, inside: true }, stock: { x: -8, y: -1.2, small: true },
  }, { muzzle: null, sight: null, under: 'torchlaser', side: null, mag: 'standard', stock: null }),
];

export const shapes = { grip, trigger, handguard, stripes };
export const buildGun = g => {
  const k = new Kit(), m = new Kit(), p = new Kit(), all = new Group(); g.build(k, m, p); all.name = 'Body-all';
  all.add(k.done('Body'), m.done('Slide')); if (Object.keys(p.zones).length) all.add(p.done('Pump'));
  return all;
};
