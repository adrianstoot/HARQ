// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';
import { Parts, Y, Z, TAU, tint, unit } from './train-mesh.js';
import { finishes, label } from './train-finish.js';
import { cabin, motorman } from './train-cabin.js';
import { equipment, runningGear } from './train-running.js';

// Dimensions in metres from the centre of the shared bogie and the rail tops.
const HALF = 12.5, W = 1.24, END = .16, NOSE = 12.20;
const SILL = 1.015, BELT = 1.875, BROW = 3.085, SPRING = 3.225, RISE = .405;
const GREEN = 0x286648, CREAM = 0xf5dcb0, ENAMEL = 0x306b4e;
const NICKEL = 0xc3bfb0, GASKET = 0x181e1e, STEEL = 0x454843;
const SIGNS = [-1, 1];

// Three flat panes, two tangent corner rolls. The roof uses this same section,
// shrinking to the crown, so the nose has no seam under the specular highlight.
const ANGLE = .14, KNUCKLE = .493, R = .19;
const JOIN = W - R + R * Math.sin(ANGLE);
const bow = z => NOSE - Math.max(0, Math.abs(z) - KNUCKLE) * Math.tan(ANGLE);
const SIDE = bow(JOIN) - R * Math.cos(ANGLE);
const BAYS = [[END, 3.065, 3], [4.185, 9.065, 5], [10.185, 11.132, 1]];

function outline() {
  const half = [.248, .463, KNUCKLE, .535, .82, 1.055].map(z => {
    const a = z < KNUCKLE ? 0 : z === KNUCKLE ? ANGLE / 2 : ANGLE;
    return { x: bow(z), z, nx: Math.cos(a), nz: Math.sin(a) };
  });
  for (let i = 0; i <= 9; i++) {
    const a = ANGLE + (Math.PI / 2 - ANGLE) * i / 9;
    const nx = Math.cos(a), nz = Math.sin(a);
    half.push({ x: SIDE + nx * R, z: W - R + nz * R, nx, nz });
  }
  return [...half].reverse().concat({ x: NOSE, z: 0, nx: 1, nz: 0 },
    half.map(p => ({ ...p, z: -p.z, nz: -p.nz })));
}

function roof(b, m, contour) {
  let prev;
  for (let j = 0; j <= 14; j++) {
    const a = Math.PI / 2 * j / 14, u = j === 14 ? 0 : Math.cos(a), v = Math.sin(a);
    const y = SPRING + RISE * v, z = W * u;
    const dome = contour.map(p => [SIDE + (p.x - SIDE) * u, y, p.z * u]);
    const normals = contour.map(p => unit([p.nx * RISE * u,
      v * ((p.x - SIDE) * p.nx + p.z * p.nz), p.nz * RISE * u]));
    const back = [END, y, z], front = [SIDE, y, z], n = unit([0, W * v, RISE * u]);
    if (prev) {
      b.strip(m.paint, ENAMEL, prev.dome, dome, prev.normals, normals, false);
      for (const dir of SIGNS) {
        const s = b.side(dir);
        const panel = [prev.back, prev.front, front, back];
        s.face(j <= 4 ? m.paint : m.roof, j <= 4 ? ENAMEL : 0x62635c,
          panel, [prev.n, prev.n, n, n],
          panel.map(([x, y, z]) => [(x + dir * W) * .43, (y + W - z) * .43]));
        s.face(m.paint, GREEN, [[END, SPRING, 0], prev.back, back], [-1, 0, 0]);
        if (j === 4) {
          s.box(m.steel, 0x343c34, (END + SIDE) / 2, y, z, SIDE - END, .033, .046);
          s.rod(m.alloy, 0x788071, [END, y + .016, z + .018], [SIDE, y + .016, z + .018], .009, 6);
        }
        if (j > 4) {
          s.face(m.steel, 0x41433c, [
            [SIDE - .039, prev.back[1] + .004, prev.back[2] + .002],
            [SIDE, prev.back[1] + .004, prev.back[2] + .002],
            [SIDE, y + .004, z + .002], [SIDE - .039, y + .004, z + .002],
          ]);
        }
      }
    }
    prev = { dome, normals, back, front, n };
  }
}

// Actual openings, including the deep return behind the rubber. Small changes
// of slope in the two lights of a drop sash break up the sky reflection.
function glazing(b, m, x, y, w, h, kind) {
  const front = kind === 'windshield', sash = kind === 'sash';
  const radius = front ? .014 : sash ? .071 : .046;
  const steps = front ? 1 : 3;
  const rim = (mat, col, a, d) => b.rim(mat, col, x, y, w, h, a, d, steps);
  const lip = [.003, .001, radius];
  const bead = [.014, .009, radius * .83];
  const land = [.027, .006, radius * .66];
  const seat = [.035, -.031, radius * .54];
  rim(m.paint, CREAM, [0, 0, 0], lip);
  rim(front ? m.alloy : m.seal, front ? 0xc9b88f : GASKET, lip, bead);
  rim(m.alloy, front ? 0xd2c9b4 : 0x9a937e, bead, land);
  rim(m.seal, 0x222625, land, seat);
  rim(m.interior, 0x6e5a40, seat, [.031, -.071, radius * .62]);
  function pane(lo, hi, slope) {
    const n = (dx, dy) => unit([dx, slope + dy, 1]);
    const low = front ? 0x3b5055 : 0x485d5e, high = front ? 0x394956 : 0x56718a;
    b.panel(m.glass, [low, low, high, high], x, (lo + hi) * .5, -.032,
      w - .064, hi - lo, null, [n(-.011, -.01), n(.012, -.01), n(.01, .01), n(-.012, .01)]);
  }
  const bottom = y - h / 2 + .031, top = y + h / 2 - .031;
  if (!sash) {
    pane(bottom, top, front ? .014 : .033);
    return;
  }
  const split = 2.565;
  pane(bottom, split, -.003);
  pane(split, top, .067);
  b.box(m.seal, GASKET, x, split, -.018, w - .044, .047, .052);
  b.box(m.alloy, 0xb6a37e, x, split - .004, .009, w - .045, .019, .012);
  b.box(m.alloy, 0x776f5d, x, bottom + .006, -.016, w - .066, .018, .038);
  b.box(m.bright, NICKEL, x, split + .019, -.005, .087, .018, .025);
}

// The 300 series carries individually cast numbers, with a narrow nickel
// bevel over a dark sidewall. Draw the three punches once, without a font.
const punches = new Map();
function punch(digit) {
  if (punches.has(digit)) return punches.get(digit);
  const g = new THREE.Shape();
  if (digit === '0') {
    g.absellipse(0, .5, .405, .51, 0, TAU);
    const hole = new THREE.Path();
    hole.absellipse(0, .5, .181, .32, 0, TAU, true);
    g.holes.push(hole);
  } else if (digit === '3') {
    g.moveTo(-.398, .255);
    g.bezierCurveTo(-.368, .073, -.207, -.01, 0, -.01);
    g.bezierCurveTo(.282, -.01, .407, .117, .407, .298);
    g.bezierCurveTo(.407, .432, .328, .503, .231, .535);
    g.bezierCurveTo(.329, .576, .372, .652, .372, .742);
    g.bezierCurveTo(.372, .918, .214, 1.01, .007, 1.01);
    g.bezierCurveTo(-.208, 1.01, -.34, .925, -.378, .736);
    g.lineTo(-.158, .72);
    g.bezierCurveTo(-.122, .879, .143, .869, .143, .728);
    g.bezierCurveTo(.143, .632, .036, .602, -.081, .604);
    g.lineTo(-.081, .437);
    g.bezierCurveTo(.034, .446, .169, .423, .169, .308);
    g.bezierCurveTo(.169, .128, -.106, .105, -.168, .283);
  } else {
    g.moveTo(-.391, .252);
    g.bezierCurveTo(-.355, .066, -.186, -.01, 0, -.01);
    g.bezierCurveTo(.237, -.01, .401, .131, .401, .351);
    g.bezierCurveTo(.401, .605, .17, .769, -.119, .645);
    g.lineTo(-.09, .805);
    g.lineTo(.324, .805);
    g.lineTo(.324, 1);
    g.lineTo(-.281, 1);
    g.lineTo(-.355, .473);
    g.lineTo(-.151, .424);
    g.bezierCurveTo(-.041, .566, .17, .527, .17, .347);
    g.bezierCurveTo(.17, .131, -.106, .12, -.165, .286);
  }
  g.closePath();
  const geo = new THREE.ExtrudeGeometry(g, {
    depth: .072, curveSegments: 8, bevelThickness: .012, bevelSize: .011, bevelSegments: 1,
  });
  punches.set(digit, geo.attributes);
  return geo.attributes;
}

function serial(b, m, number, x, y, size) {
  const face = b.flipped ? b.at(x, y, .0015, Math.PI, -1) : b.at(x, y, .0015);
  const h = .116 * size;
  for (const [i, digit] of [...String(number)].entries()) {
    const { position: p, normal } = punch(digit);
    for (let j = 0; j < p.count; j += 3) {
      const nz = normal.getZ(j);
      if (nz < -.99) continue;
      const points = [j, j + 1, j + 2].map(k => [
        (p.getX(k) + (i - 1) * 1.04) * h, (p.getY(k) - .5) * h, p.getZ(k) * h,
      ]);
      face.face(nz > .99 ? m.paint : m.alloy, nz > .99 ? 0xfaf6e7 : nz > .1 ? NICKEL : 0x363c33, points);
    }
  }
}

function lamps(b, m, end) {
  const light = b.at(0, 1.525, 0);
  light.turn(m.paint, 0x214f37, [0, 0, 0], Z, [[-.012, .141], [.031, .134], [.06, .115]], 24);
  light.turn(m.seal, 0x212422, [0, 0, 0], Z, [[.038, .122], [.077, .113], [.083, .103]], 24, false);
  light.turn(m.bright, 0xc9c2b1, [0, 0, 0], Z, [[.072, .105], [.09, .101],
    [.093, .092], [.083, .084], [.063, .079]], 28, false);
  // Lens dome and a short half hood, both smaller than the cast mounting cup.
  const p = (r, a) => [r * Math.cos(a), r * Math.sin(a), .102 - 2.8 * r * r];
  const n = q => unit([q[0] * 5.6, q[1] * 5.6, 1]);
  const uv = q => [q[0] / .174 + .5, q[1] / .174 + .5];
  for (let j = 0; j < 24; j++) {
    const a = j / 24 * TAU, d = (j + 1) / 24 * TAU;
    const centre = [p(0, 0), p(.044, a), p(.044, d)];
    const edge = [p(.044, a), p(.086, a), p(.086, d), p(.044, d)];
    for (const points of [centre, edge]) light.face(end.head, 0xadaba0, points, points.map(n), points.map(uv));
  }
  const hood = z => Array.from({ length: 13 }, (_, i) => {
    const a = .41 + (Math.PI - .82) * i / 12;
    return [.131 * Math.cos(a), .131 * Math.sin(a), z * (.42 + .58 * Math.sin(a))];
  });
  light.strip(m.paint, 0x295839, hood(.004), hood(.144), null, null, false);
  light.pipe(m.alloy, STEEL, hood(.144), .0045, 5);
  for (const s of SIGNS) {
    light.rod(m.bright, NICKEL, [s * .114, -.014, .066], [s * .114, -.014, .078], .006, 6);
  }
  const tail = b.at(0, 1.292, 0);
  tail.casing(m.paint, 0x24543b, 0, 0, .026, .204, .144, .076, .034, .011, 3);
  tail.casing(m.seal, 0x171d18, 0, .003, .063, .163, .105, .038, .019, .006, 2);
  tail.casing(end.tail, 0x661a16, 0, .003, .083, .136, .072, .019, .012, .003, 2);
  tail.box(m.alloy, 0x818279, 0, .055, .085, .157, .009, .012);
}

function front(b, m, number, end) {
  const contour = outline();
  const row = (y, d = 0) => contour.map(p => [p.x + p.nx * d, y, p.z + p.nz * d]);
  const normals = contour.map(p => [p.nx, 0, p.nz]);
  const band = (c, y, top, d1 = 0, d2 = 0) => b.strip(m.paint, c, row(y, d1), row(top, d2),
    normals, normals, false);
  band(0x214d37, SILL, SILL + .013, -.013);
  band(GREEN, SILL + .013, BELT);
  band(CREAM, BELT, 1.969);
  band(CREAM, 2.951, BROW);
  band(ENAMEL, BROW, SPRING);
  const lower = row(1.969), upper = row(2.951);
  for (let j = 1; j < contour.length; j++) {
    const mid = Math.abs((contour[j].z + contour[j - 1].z) / 2);
    if (mid < .463 || (mid > .535 && mid < 1.055)) continue;
    const a = normals[j - 1], d = normals[j];
    b.face(m.paint, CREAM, [lower[j - 1], lower[j], upper[j], upper[j - 1]], [a, d, d, a]);
  }
  b.face(m.steel, 0x302f2a, row(SILL, -.013).reverse(), [0, -1, 0]);
  b.face(m.interior, 0x5c5849, row(1.13), Y);
  roof(b, m, contour);
  const f = b.at(NOSE, 0, 0, Math.PI / 2);
  glazing(f, m, 0, 2.46, .926, .982, 'windshield');
  for (const dir of SIGNS) {
    const z = dir * .795;
    const cheek = b.at(bow(z), 0, z, Math.PI / 2 - dir * ANGLE);
    glazing(cheek, m, 0, 2.46, .52 / Math.cos(ANGLE), .982, 'windshield');
    lamps(cheek, m, end);
    if (dir === -1) {
      // The guard's sun blind sits behind the right-hand glass.
      cheek.box(m.interior, 0x938e7d, 0, 2.785, -.092, .47, .284, .016);
      cheek.box(m.alloy, STEEL, 0, 2.64, -.08, .47, .018, .021);
      label(cheek, m.print, 'window', .07, 2.041, -.047, .12, .034);
    }
    cheek.box(m.alloy, 0xa89778, 0, 2.954, .007, .536, .016, .025);
    for (const y of [1.991, 2.927]) {
      for (const x of [-.247, .247]) cheek.rod(m.bright, NICKEL, [x, y, .002], [x, y, .014], .006, 6);
    }
  }
  // Parked pantograph wiper and spindle.
  f.turn(m.bright, 0x989387, [-.042, 1.984, 0], Z, [[0, .028], [.03, .026], [.042, .017]], 10);
  f.pipe(m.alloy, 0x605f54, [[-.042, 1.984, .036], [-.078, 2.065, .038], [-.248, 2.249, .026]], .009);
  f.rod(m.seal, 0x101412, [-.398, 2.362, .022], [-.108, 2.088, .022], .011, 6);
  f.rod(m.bright, 0xa6a293, [-.372, 2.349, .032], [-.128, 2.114, .032], .0045, 5);
  f.box(m.alloy, 0xac9a77, 0, 2.958, .009, .956, .015, .028);
  f.casing(m.paint, 0x1e4f37, 0, 1.761, .018, .797, .20, .05, .019, .007, 2);
  f.casing(m.steel, 0x202421, 0, 1.761, .045, .732, .177, .024, .012, .004);
  label(f, m.roll, 'route', 0, 1.761, .058, .694, .149);
  for (const x of [-.378, .378]) f.rod(m.bright, 0x918f7d, [x, 1.761, .034], [x, 1.761, .05], .008, 7);
  serial(f, m, number, 0, 1.453, 1);
}

function wall(b, m, x0, x1, y0, y1, color) {
  if (y1 !== BELT) {
    b.box(m.paint, color, (x0 + x1) / 2, (y0 + y1) / 2, -.036, x1 - x0, y1 - y0, .072);
    return;
  }
  const border = z => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  b.strip(m.paint, color, border(-.072), border(0));
  b.face(m.interior, 0x847250, border(-.072).reverse());
  // Broad pressed panels show a faint undulation in grazing light; grime
  // builds at the lower seam. Bake both into the skin, not offset decals.
  const columns = Math.ceil((x1 - x0) / .14);
  const heights = [y0, y0 + .028, y0 + .139, y0 + .483, y1 - .027, y1];
  let previous;
  for (let j = 0; j <= columns; j++) {
    const x = x0 + (x1 - x0) * j / columns;
    const dirt = .094 + .046 * Math.sin(8 * x) + .032 * Math.sin(35 * x);
    const row = heights.map((y, i) => ({
      p: [x, y, 0],
      c: tint(color, 1 - dirt * [2.45, 1.4, .45, 0, .16, .4][i]),
      n: unit([.01 * Math.cos(11 * x + 2 * y), .007 * Math.sin(9 * y + x), 1]),
    }));
    if (previous) {
      for (let i = 1; i < row.length; i++) {
        const quad = [previous[i - 1], row[i - 1], row[i], previous[i]];
        b.face(m.paint, quad.map(q => q.c), quad.map(q => q.p), quad.map(q => q.n));
      }
    }
    previous = row;
  }
}

function bay(b, m, left, right, count) {
  wall(b, m, left, right, SILL, BELT, GREEN);
  wall(b, m, left, right, BELT, 1.974, CREAM);
  wall(b, m, left, right, 2.927, BROW, CREAM);
  const stride = (right - left) / count, width = stride - .111;
  let last = left;
  for (let i = 0; i < count; i++) {
    const x = left + (i + .5) * stride;
    wall(b, m, last, x - width / 2, 1.974, 2.927, CREAM);
    last = x + width / 2;
    glazing(b, m, x, 2.4505, width, .953, 'sash');
    if (i === 0 && count === 3) label(b, m.print, 'priority', x + .251, 2.71, -.026, .118, .174);
    if (i === 0 && count === 1) label(b, m.print, 'window', x, 2.635, -.027, .32, .09);
    if (i > 0 && i % 2 === 0) {
      const seam = x - stride / 2;
      b.panel(m.paint, 0x244f3c, seam, 1.448, .0009, .004, .831);
      b.panel(m.paint, 0xcdb892, seam, 2.476, .0009, .004, 1.202);
    }
  }
  wall(b, m, last, right, 1.974, 2.927, CREAM);
  // Continuous chrome safety rail on standoffs, just outside the sash.
  b.rod(m.bright, 0x908f84, [left + .05, 2.135, .033], [right - .05, 2.135, .033], .011, 7);
  for (let i = 0; i <= count; i++) {
    const x = left + .047 + (right - left - .094) * i / count;
    b.rod(m.alloy, 0x737364, [x, 2.135, -.004], [x, 2.135, .044], .018, 7);
  }
  b.box(m.interior, 0x866641, (left + right) / 2, 1.969, -.079, right - left, .021, .056);
}

function door(b, m, left, right, crew = false) {
  const x = (left + right) / 2, width = right - left;
  const bottom = 1.094, top = crew ? 3.033 : 2.994;
  const z = crew ? -.012 : -.032;
  wall(b, m, left, right, SILL, bottom, 0x234e39);
  wall(b, m, left, right, top, BROW, CREAM);
  const p = b.at(x, 0, z);
  const a = .5 * width - .026, h = crew ? .214 : .32;
  const low = crew ? 1.978 : 1.952, high = crew ? 2.897 : 2.839;
  for (const s of SIGNS) {
    b.box(m.seal, GASKET, x + s * (a + .012), (bottom + top) / 2, -.036, .028, top - bottom, .069);
    p.box(m.alloy, 0x847862, s * (a - .007), (top + bottom) / 2, .002, .013, top - bottom, .009);
  }
  wall(p, m, -a, a, bottom, BELT, 0x2a6247);
  wall(p, m, -a, a, BELT, low, 0xebd1a5);
  wall(p, m, -a, -h, low, high, 0xebd1a5);
  wall(p, m, h, a, low, high, 0xebd1a5);
  wall(p, m, -a, a, high, top, 0xebd1a5);
  glazing(p, m, 0, (low + high) / 2, 2 * h, high - low, 'door');
  b.box(m.seal, 0x292820, x, top - .008, -.015, width - .01, .021, .035);
  b.box(m.alloy, 0xaba18a, x, top + .006, .012, width + .013, .014, .032);
  b.box(m.alloy, 0x898677, x, bottom, -.022, width, .038, .112);
  b.box(m.bright, 0xb3aa92, x, bottom + .012, .032, width - .04, .012, .014);
  p.casing(m.alloy, 0x998e77, a - .072, 1.748, .001, .058, .192, .018, .012, .004);
  p.box(m.seal, 0x23332d, a - .072, 1.746, .011, .034, .145, .005);
  p.rod(m.bright, NICKEL, [a - .064, 1.676, .016], [a - .064, 1.817, .016], .006, 6);
  if (crew) {
    label(p, m.print, 'crew', 0, 1.805, .002, .314, .083);
    for (const sign of SIGNS) {
      const edge = x + sign * (a + .054);
      b.pipe(m.bright, NICKEL, [[edge, 1.586, 0], [edge, 1.606, .033], [edge, 1.641, .04],
        [edge, 2.305, .04], [edge, 2.339, .033], [edge, 2.36, 0]], .01, 8);
      for (const y of [1.59, 2.35]) b.box(m.alloy, STEEL, edge, y, .004, .037, .061, .014);
    }
    for (const y of [1.281, 1.902, 2.77]) {
      p.rod(m.alloy, 0x77766a, [-a, y, .006], [-a, y + .102, .006], .015, 7);
    }
  } else {
    label(p, m.print, 'door', 0, 2.198, -.027, .142, .221);
    b.casing(m.paint, 0x234830, x - .4, 3.139, .01, .206, .078, .046, .018, .006, 2);
    b.casing(m.alloy, 0xc2833e, x - .4, 3.14, .036, .127, .051, .026, .014, .004, 2);
    b.box(m.steel, 0x373d36, x, 1.008, -.059, width + .022, .028, .13);
  }
}

function side(b, m, number) {
  const s = b.at(0, 0, W);
  for (const [left, right, count] of BAYS) bay(s, m, left, right, count);
  door(s, m, 3.065, 4.185);
  door(s, m, 9.065, 10.185);
  door(s, m, 11.132, 11.862, true);
  wall(s, m, 11.862, SIDE, SILL, BELT, GREEN);
  wall(s, m, 11.862, SIDE, BELT, BROW, CREAM);
  wall(s, m, END, SIDE, BROW, SPRING, ENAMEL);
  wall(s, m, END, SIDE, 1.002, SILL, 0x1d4834);
  serial(s, m, number, 7.925, 1.432, .94);
  label(s, m.print, 'emblem', 1.622, 1.432, .003, .218, .182, 0xc3c6ad);
  // Fresh-air intake and edge fasteners.
  s.casing(m.paint, 0x27553d, 6.72, 3.196, .003, .542, .169, .023, .016, .004);
  for (let i = 0; i < 5; i++) {
    s.box(m.steel, 0x29392f, 6.72, 3.136 + .028 * i, .014, .495, .012, .007);
  }
  for (const x of [.213, 3.006, 4.24, 8.996, 10.26, 11.061]) {
    for (const y of [1.06, 1.826, 3.148]) s.rod(m.paint, 0x376549, [x, y, 0], [x, y, .006], .008, 6);
  }
}

function shell(b, m, number, end) {
  front(b, m, number, end);
  for (const s of SIGNS) side(b.side(s), m, number);
  const cx = (SIDE + END) / 2;
  b.box(m.steel, 0x333431, cx, 1.052, 0, SIDE - END, .142, 2.353);
  b.box(m.interior, 0x625c4c, cx, 1.126, 0, SIDE - END, .012, 2.346);
  // End bulkhead around the open bellows; the aisle continues over the pivot.
  for (const s of SIGNS) {
    b.box(m.paint, 0x24583e, END + .032, 2.12, s * .816, .064, 2.21, .728);
  }
  b.box(m.paint, 0x24583e, END + .032, 3.068, 0, .064, .314, .91);
}

/** Origin at the articulation, y=0 on the rail heads. The owner moves root. */
export function createTrain() {
  const root = new THREE.Group();
  root.name = '江ノ電 305F';
  const m = finishes();
  for (const [index, number] of [305, 355].entries()) {
    const car = new THREE.Group();
    car.name = `江ノ電 ${number}`;
    car.rotation.y = index * Math.PI;
    const b = new Parts();
    shell(b, m, number, m.ends[index]);
    cabin(b, m, BAYS, index);
    equipment(b, m, index);
    b.finish(car);
    root.add(car);
  }
  const driver = motorman(root, m);
  const roll = runningGear(root, m);
  // Keep the light rig separate from the culled coaches so the materials
  // don't have to recompile when the last carriage leaves the scene.
  const beams = new THREE.Group();
  for (const side of SIGNS) {
    const beam = new THREE.SpotLight(0xffdeb1, 11.5, 17, .44, .73);
    beam.position.set(NOSE + .129, 1.525, .795 * side);
    beam.target.position.set(NOSE + 9, .43, .935 * side);
    beams.add(beam, beam.target);
  }
  let previousEnd = -1;
  function update(timeSeconds, direction = 1) {
    const leading = direction < 0 ? 1 : 0;
    if (leading !== previousEnd) {
      for (let i = 0; i < 2; i++) {
        m.ends[i].head.emissiveIntensity = i === leading ? 8.6 : 0;
        m.ends[i].tail.emissiveIntensity = i === leading ? 0 : 4.8;
      }
      beams.rotation.y = driver.rotation.y = leading * Math.PI;
      previousEnd = leading;
    }
    beams.position.x = root.position.x;
    if (root.visible) roll(root.position.x);
  }
  update(0, 1);
  return { root, beams, halfLength: HALF, update };
}
