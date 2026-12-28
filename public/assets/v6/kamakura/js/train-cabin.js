// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';
import { Parts, TAU, Y, Z, unit } from './train-mesh.js';
import { label } from './train-finish.js';

const SIDES = [-1, 1];
const RAIL = 0xb2aa97;

function bench(s, m, start, stop, count) {
  const a = start + .087, b = stop - .087, length = b - a, cx = .5 * (a + b);
  s.box(m.interior, 0x635344, cx, 1.284, .961, length, .315, .409);
  s.box(m.alloy, 0x7e7a70, cx, 1.441, .903, length, .029, .489);
  const cushion = [[1.445, .664], [1.525, .664], [1.559, .693], [1.565, .747],
    [1.543, 1.037], [1.575, 1.048], [1.865, 1.093], [1.916, 1.113], [1.93, 1.163]];
  for (let j = 1; j < cushion.length; j++) {
    const [y, z] = cushion[j - 1], [ny, nz] = cushion[j];
    s.face(m.seat, count === 3 ? 0x334646 : 0x6c3631, [
      [a, y, z], [a, ny, nz], [b, ny, nz], [b, y, z],
    ]);
  }
  s.rod(m.bright, RAIL, [a, 2.999, .646], [b, 2.999, .646], .018);
  s.rod(m.alloy, 0x907c60, [a, 2.963, 1.09], [b, 2.963, 1.09], .012, 6);
  for (const x of [a, b]) {
    s.box(m.interior, 0x72573c, x, 1.651, .928, .038, .431, .462);
    s.pipe(m.bright, RAIL, [[x, 1.428, 1.111], [x, 1.902, 1.111], [x, 1.943, 1.059],
      [x, 1.943, .729], [x, 1.897, .66], [x, 1.473, .66]], .018, 6);
    s.rod(m.bright, RAIL, [x, 1.78, .66], [x, 3.189, .66], .015);
    s.rod(m.alloy, RAIL, [x, 2.997, .66], [x, 2.997, 1.149], .015, 6);
  }
  // Straps sit behind the nearest sash, not on the glass. The slight variation
  // in yaw is intentional: from eye level each ring catches a different glint.
  const n = Math.round(length / .523);
  for (let j = 0; j < n; j++) {
    const x = a + length * (j + .5) / n;
    const h = s.at(x, 2.747, .646, Math.sin(8.67 * x) * .57);
    h.box(m.interior, 0xb0a286, 0, .155, 0, .028, .207, .012);
    h.box(m.alloy, 0x9a8665, 0, .065, 0, .039, .022, .02);
    const ring = Array.from({ length: 12 }, (_, k) =>
      [.056 * Math.cos(TAU * k / 12), .056 * Math.sin(TAU * k / 12), 0]);
    h.pipe(m.interior, 0xe1d2b1, ring, .0095, 5, true);
  }
}

function ceiling(b, m) {
  for (const dir of SIDES) {
    const s = b.side(dir);
    const arc = [[0, 3.303], [.474, 3.269], [.85, 3.178], [1.119, 3.064], [1.17, 2.931]];
    for (let i = 1; i < arc.length; i++) {
      const [z, y] = arc[i - 1], [z2, y2] = arc[i];
      s.face(m.interior, [0xd7bf91, 0xd7bf91, 0xb29a71, 0xb29a71],
        [[.176, y, z], [11.97, y, z], [11.97, y2, z2], [.176, y2, z2]]);
    }
    for (const x of [1.109, 3.059, 5.009, 6.959, 8.909, 10.717]) {
      const len = x > 10 ? 1.288 : 1.678;
      s.box(m.interior, 0x937e61, x, 3.249, .414, len + .079, .065, .192);
      s.box(m.tubes, 0xe1d6bf, x, 3.198, .414, len, .041, .129);
      for (const end of SIDES) {
        s.box(m.alloy, 0x867d66, x + end * len * .5, 3.202, .414, .027, .05, .143);
      }
    }
    for (const x of [2.17, 6.53, 10.065]) {
      const board = s.at(x, 3.029, 1.059, Math.PI);
      board.box(m.interior, 0x675846, 0, 0, 0, 1.215, .216, .021);
      label(board, m.print, 'line', 0, 0, .012, 1.16, .204);
    }
  }
}

function controls(b, m) {
  // Cab partition, sliding centre door, driver seat and instrument bench.
  b.box(m.interior, 0x48483c, 11.082, 1.541, 0, .061, .82, 2.315);
  b.box(m.interior, 0x48483c, 11.082, 3.021, 0, .061, .33, 2.315);
  for (const z of [-1.025, -.387, .387, 1.025]) {
    b.box(m.interior, 0x494d41, 11.076, 2.419, z, .075, .942, .129);
  }
  label(b.at(11.045, 3.031, 0, -Math.PI / 2), m.print, 'ticket', 0, 0, 0, .513, .134);
  b.box(m.alloy, 0x736c58, 11.119, 1.945, 0, .018, .038, 2.257);
  b.box(m.interior, 0x292f29, 11.924, 1.603, 0, .292, .941, 1.977);
  b.box(m.interior, 0x3a3931, 11.925, 2.036, 0, .313, .054, 2.022);
  b.box(m.interior, 0x3a3931, 12.113, 2.036, 0, .063, .054, 1.039);
  b.box(m.seat, 0x2c3834, 11.442, 1.615, -.122, .404, .108, .431);
  b.box(m.seat, 0x252f2d, 11.239, 1.806, -.122, .09, .398, .431);
  b.rod(m.steel, 0x383b36, [11.42, 1.135, -.122], [11.42, 1.585, -.122], .064);
  const desk = b.at(11.913, 0, 0, Math.PI / 2);
  desk.casing(m.interior, 0x73756b, -.766, 2.421, 0, .344, .72, .176, .026, .009);
  for (let i = 0; i < 8; i++) desk.panel(m.seal, 0x222824, -.766, 2.463 + i * .027, .09, .255, .011);
  for (let i = 0; i < 3; i++) {
    const y = 2.168 + i * .113;
    desk.turn(m.alloy, 0x393d34, [-.736, y, .086], Z, [[0, .041], [.02, .038]], 10);
    desk.rod(m.seal, 0x121513, [-.736, y, .106], [-.736, y, .134], .021);
    desk.panel(m.interior, 0xc0ae8b, -.84, y, .09, .068, .026);
  }
  desk.box(m.interior, 0x141a17, 0, 2.827, -.018, .83, .139, .025);
  desk.box(m.interior, 0x353c31, 0, 2.043, .092, .816, .117, .201);
  desk.rod(m.alloy, 0x857963, [.305, 2.086, .045], [.32, 2.169, -.101], .014);
  desk.rod(m.seal, 0x191c19, [.261, 2.169, -.101], [.362, 2.169, -.101], .021);
  desk.turn(m.bright, 0x736756, [-.137, 2.068, .029], Y, [[0, .065], [.075, .064], [.08, .056]], 12);
  label(desk, m.print, 'maker', .751, 2.088, .13, .268, .071);
}

// Small, asymmetric profiles read as figures in the shaded interior. The
// cross sections below are [height, half breadth, half depth, fore/aft].
function form(b, mat, color, rows, n = 9) {
  let prev;
  for (const [j, [y, w, d, at]] of rows.entries()) {
    const lo = rows[Math.max(j - 1, 0)], hi = rows[Math.min(j + 1, rows.length - 1)];
    const [dy, dw, dd, shift] = hi.map((v, k) => v - lo[k]);
    const normals = [], points = [];
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n, u = Math.cos(a), v = Math.sin(a);
      points.push([w * u, y, at - d * v]);
      normals.push(unit([d * u, (w * v * (shift - dd * v) - d * dw * u * u) / dy, -w * v]));
    }
    if (prev) b.strip(mat, color, prev.points, points, prev.normals, normals);
    else b.face(mat, color, [...points].reverse(), [0, -1, 0]);
    prev = { points, normals };
  }
  b.face(mat, color, prev.points, Y);
}

function figure(b, mat, coat, style, standing = false) {
  const uniform = style === 'driver', long = style === 'long';
  const hair = style === 'grey' ? 0x484640 : 0x19191a;
  const face = uniform ? 0x8e6751 : long ? 0x946e54 : 0x795742;
  form(b, mat, coat, [[1.575, .172, .117, 0], [1.882, .196, .129, -.014],
    [2.031, .215, .121, -.026], [2.092, .17, .107, -.033], [2.131, .084, .086, -.04]]);
  const head = b.at(0, 0, -.047, uniform ? -.077 : .27);
  form(head, mat, face, [[2.1, .06, .055, .003], [2.173, .065, .082, -.026],
    [2.25, .087, .099, -.021], [2.332, .083, .095, -.012], [2.362, .062, .078, 0]], 12);
  form(head, mat, hair, [[2.21, .065, .048, .051], [2.279, .096, .072, .029],
    [2.332, .098, .114, -.009], [2.385, .078, .094, -.011], [2.406, .031, .039, -.008]], 12);
  for (const d of SIDES) {
    head.rod(mat, 0x382a23, [d * .019, 2.276, -.116], [d * .049, 2.28, -.096], .004, 5);
    head.rod(mat, 0x342922, [d * .017, 2.294, -.112], [d * .055, 2.296, -.088], .005, 5);
    head.rod(mat, face, [d * .084, 2.216, -.004], [d * .084, 2.26, .004], .012, 6);
  }
  if (long) {
    form(head, mat, hair, [[2.052, .129, .077, .103], [2.209, .11, .084, .077], [2.336, .089, .078, .032]]);
  }
  if (uniform) {
    head.turn(mat, 0x17232c, [0, 2.335, -.006], Y, [[0, .102], [.033, .102], [.072, .13], [.091, .117]], 12);
    head.rod(mat, 0x68644b, [0, 2.36, -.006], [0, 2.365, -.006], .104, 12);
    head.box(mat, 0x121719, 0, 2.342, -.102, .196, .018, .131);
    head.rod(mat, 0xc6ad68, [0, 2.383, -.117], [0, 2.383, -.133], .017, 8);
    const cloth = [[.075, -.062], [.048, -.119], [0, -.137], [-.048, -.119], [-.075, -.062]];
    const top = cloth.map(([x, z]) => [x, 2.265 - Math.abs(x) * .34, z]);
    const bottom = cloth.map(([x, z]) => [x, 2.154 + Math.abs(x) * .41, z + .019]);
    head.strip(mat, 0x98afad, bottom, top, null, null, false);
    head.pipe(mat, 0xc3cbc3, top, .0023, 5);
    for (const d of SIDES) {
      head.pipe(mat, 0xb6b6a7, [[d * .075, 2.24, -.062], [d * .09, 2.262, -.002],
        [d * .084, 2.193, -.045]], .0024, 5);
    }
    b.box(mat, 0xd6d0bc, -.117, 2.008, -.137, .058, .025, .014);
  } else {
    head.rod(mat, face, [0, 2.276, -.113], [0, 2.232, -.134], .012, 6);
  }
  for (const d of SIDES) {
    const wrist = [d * .19, uniform ? 2.023 : 1.736, uniform ? -.305 : -.226];
    b.pipe(mat, coat, [[d * .163, 2.043, -.015], [d * .216, 1.812, -.066], wrist], .061, 7);
    b.rod(mat, uniform ? 0xd4cdb9 : face, wrist, [wrist[0], wrist[1] + .023, wrist[2] - .087], .044, 6);
    if (standing) {
      b.rod(mat, 0x272a2c, [d * .09, .745, 0], [d * .079, 1.627, 0], .082, 7);
    } else {
      b.pipe(mat, 0x2d2c2a, [[d * .088, 1.615, 0], [d * .09, 1.581, -.36],
        [d * .092, 1.171, -.404]], .087, 7);
    }
  }
}

export function cabin(b, m, bays, index) {
  ceiling(b, m);
  controls(b, m);
  for (const side of SIDES) {
    const s = b.side(side);
    for (const [a, z, n] of bays) bench(s, m, a, z, n);
  }
  const riders = index === 0
    ? [[8.357, -1, 0x384044, 'short'], [5.57, 1, 0x473938, 'long'], [1.64, -1, 0x383631, 'grey']]
    : [[.75, 1, 0x434336, 'short'], [5.816, -1, 0x29383c, 'long'], [7.494, 1, 0x514735, 'short']];
  for (const [x, side, coat, style] of riders) {
    figure(b.side(side).at(x, 0, .917, .3 * Math.sin(x * 3)), m.people, coat, style);
  }
  if (index) figure(b.at(3.73, .393, -.304, 2.21), m.people, 0x243338, 'short', true);
}

export function motorman(root, m) {
  const group = new THREE.Group();
  group.name = '乗務員';
  const b = new Parts();
  figure(b.at(11.514, .10, -.11, -Math.PI / 2), m.driver, 0x182433, 'driver');
  b.finish(group);
  root.add(group);
  return group;
}
