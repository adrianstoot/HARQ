// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';
import { Parts, TAU, X, Y, Z } from './train-mesh.js';
import { label } from './train-finish.js';

const SIDES = [-1, 1];
const TRACK = .5335, TYRE = .375, AXLE = .855, TRUCK = 9.61;
const CAST = 0x474641, OIL = 0x292b29, STEEL = 0x76746b, WIRE = 0x222624;

// Both wheels and the axle rotate as a single part. The tyre runs on the
// railhead; only the inboard flange projects 16 mm below it.
function wheelset(root, m) {
  const b = new Parts();
  b.rod(m.wheel, 0x4c4b46, [0, 0, -.841], [0, 0, .841], .084, 12);
  for (const sign of SIDES) {
    const w = b.side(sign).at(0, 0, TRACK);
    const segments = 36;
    const ring = (c, profile) => w.turn(m.wheel, c, [0, 0, 0], Z, profile, segments, false);
    ring(0x454541, [[-.074, .341], [-.068, .385], [-.06, .391], [-.049, .391], [-.037, TYRE]]);
    ring(0xbcb7a9, [[-.037, TYRE], [.052, TYRE], [.064, .365]]);
    ring(0x655f56, [[.064, .365], [.067, .347], [.067, .324], [.049, .304]]);
    ring(0x393a35, [[.049, .304], [.026, .216], [.046, .169], [.061, .143]]);
    w.turn(m.wheel, 0x605c53, [0, 0, 0], Z, [[-.074, .341], [-.061, .33], [-.045, .145],
      [.061, .143], [.098, .134], [.11, .12]], segments);
    for (let i = 0; i < 8; i++) {
      const a = TAU * i / 8;
      const x = .235 * Math.cos(a), y = .235 * Math.sin(a);
      w.rod(m.wheel, 0x1d211e, [x, y, .028], [x, y, .046], .043, 7);
    }
  }
  const x = [-TRUCK, 0, TRUCK].flatMap(t => [t - AXLE, t + AXLE]);
  const [wheels] = b.finish(root, x.length);
  wheels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const matrix = new THREE.Matrix4();
  let last;
  return distance => {
    if (distance === last) return;
    last = distance;
    matrix.makeRotationZ(-distance / TYRE);
    for (let i = 0; i < x.length; i++) {
      matrix.setPosition(x[i], TYRE, 0);
      wheels.setMatrixAt(i, matrix);
    }
    wheels.instanceMatrix.needsUpdate = true;
  };
}

function spring(s, m, x) {
  const path = [];
  for (let i = 0; i <= 36; i++) {
    const a = TAU * i / 8;
    path.push([x + .084 * Math.sin(a), .447 + .252 * i / 36, .904 + .084 * Math.cos(a)]);
  }
  s.pipe(m.gear, 0x544d41, path, .021, 6);
  s.rod(m.steel, OIL, [x, .423, .904], [x, .704, .904], .046, 8);
  for (const y of [.411, .699]) s.rod(m.steel, 0x57554d, [x, y, .904], [x, y + .038, .904], .12, 10);
}

function truck(b, m) {
  b.box(m.steel, 0x30312e, 0, .687, 0, .585, .272, 1.83);
  b.turn(m.steel, OIL, [0, .791, 0], Y, [[0, .428], [.069, .421], [.079, .367], [.219, .367]], 16);
  for (const dir of SIDES) {
    const s = b.side(dir);
    s.casing(m.steel, 0x3e403b, 0, .752, .777, 2.57, .243, .244, .069, .013);
    s.box(m.gear, 0x565249, 0, .826, .914, 2.324, .034, .052);
    s.casing(m.steel, CAST, 0, .598, .897, .536, .431, .124, .061, .014);
    s.casing(m.gear, 0x605e56, 0, .6, .973, .369, .285, .074, .048, .01);
    s.box(m.steel, OIL, 0, .606, 1.012, .263, .146, .018);
    s.rod(m.gear, STEEL, [-.151, .576, 1.029], [.151, .576, 1.029], .019, 7);
    // Stacked leaves below the central bolster.
    for (let j = 0; j < 5; j++) {
      const span = .582 - j * .049, y = .34 - j * .022;
      s.pipe(m.steel, j % 2 ? 0x3e3e37 : 0x635d52, [
        [-span, y + .063, .908], [-span / 2, y + .015, .908], [0, y, .908],
        [span / 2, y + .015, .908], [span, y + .063, .908],
      ], .014, 4);
    }
    s.box(m.steel, 0x44433e, 0, .316, .905, .156, .198, .14);
    for (const sign of SIDES) {
      const x = sign * AXLE;
      spring(s, m, sign * .466);
      s.casing(m.steel, 0x454641, x, .48, .825, .362, .48, .223, .05, .011);
      s.casing(m.gear, 0x595751, x, TYRE, .939, .329, .294, .101, .044, .012);
      s.turn(m.gear, 0x6c665c, [x, TYRE, .982], Z, [[0, .133], [.031, .129],
        [.042, .108], [.055, .094]], 12);
      s.rod(m.steel, CAST, [x, TYRE, 1.035], [x, TYRE, 1.058], .061, 8);
      for (const dx of SIDES) {
        for (const dy of SIDES) {
          s.rod(m.gear, 0x878174, [x + dx * .116, TYRE + dy * .103, .981],
            [x + dx * .116, TYRE + dy * .103, 1.007], .014, 6);
        }
      }
      s.box(m.steel, 0x353633, sign * 1.234, .397, .537, .091, .258, .144);
      s.rod(m.gear, STEEL, [sign * 1.192, .709, .837], [sign * 1.231, .315, .616], .029, 6);
      s.rod(m.steel, CAST, [sign * 1.23, .315, .557], [sign * 1.23, .315, .909], .032, 7);
      s.rod(m.gear, 0x6e6a61, [sign * .547, .231, .94], [sign * 1.23, .315, .909], .019, 7);
      s.pipe(m.hose, 0x272824, [[x, TYRE, 1.027], [x + sign * .156, .436, 1.064],
        [sign * 1.159, .674, 1.026], [sign * 1.006, .804, .994], [sign * .445, .878, .866]], .012);
    }
    s.pipe(m.gear, 0x836b51, [[-1.119, .632, .912], [-1.02, .749, .949],
      [.68, .749, .949], [1.17, .791, .94]], .011);
  }
}

function articulation(b, m) {
  b.box(m.interior, 0x655e51, 0, 1.098, 0, .334, .064, .985);
  b.box(m.hose, 0x242822, 0, 3.075, 0, .348, .346, 1.563);
  for (const d of SIDES) {
    const s = b.side(d);
    s.box(m.interior, 0x483f33, 0, 2.012, .482, .334, 1.81, .064);
    s.box(m.hose, 0x181f1b, 0, 2.144, .749, .339, 2.197, .116);
    for (let i = 0; i < 7; i++) {
      const x = -.135 + i * .045;
      s.box(m.hose, 0x383933, x, 2.164, .824, .023, 2.23, .062);
      s.box(m.hose, 0x383933, x, 3.266, .414, .023, .057, .828);
    }
    s.rod(m.steel, STEEL, [-.177, 1.253, .963], [.177, 1.434, .963], .025);
    s.rod(m.steel, STEEL, [.177, 1.253, .988], [-.177, 1.434, .988], .025);
    s.pipe(m.hose, WIRE, [[-.401, 3.551, .678], [-.19, 3.452, .698], [0, 3.39, .751],
      [.197, 3.454, .694], [.401, 3.551, .678]], .022);
  }
}

export function runningGear(root, m) {
  const b = new Parts();
  for (const x of [-TRUCK, 0, TRUCK]) truck(b.at(x, 0, 0), m);
  articulation(b, m);
  b.finish(root);
  return wheelset(root, m);
}

function airTank(s, m, x, width, y) {
  const left = x - .5 * width;
  s.turn(m.gear, 0x615d55, [left, y, .812], X, [[0, .108], [.041, .179], [.104, .209],
    [width - .104, .209], [width - .041, .179], [width, .108]], 14);
  for (const d of SIDES) {
    const a = x + d * .293 * width;
    s.rod(m.steel, 0x393934, [a - .023, y, .812], [a + .023, y, .812], .222, 14);
    s.box(m.steel, CAST, a, y + .206, .886, .066, .294, .079);
  }
  s.pipe(m.gear, 0x836951, [[left, y, .813], [left - .052, y, .813], [left - .075, y + .187, .841],
    [left + .111, y + .316, .882], [x, y + .316, .882]], .018);
}

function cabinet(s, m, x, width, height, mode) {
  const y = .903 - height / 2, depth = .976 + .051 * Math.sin(x * 18);
  const f = s.at(x, y, depth), w = width - .066, h = height - .065;
  const steel = [0x5c5b55, 0x716d63, 0x464741, 0x57554f][mode];
  f.casing(m.steel, 0x383a35, 0, 0, -.251, width, height, .502, .035, .009);
  f.casing(m.gear, steel, 0, 0, .008, w, h, .042, .018, .006);
  for (const dir of SIDES) {
    const a = dir * (w * .5 - .038);
    f.box(m.steel, 0x4e4a43, a, height * .25, -.081, .052, height * .5 + .182, .113);
    f.box(m.gear, 0x79766c, a, 0, .036, .028, h - .017, .023);
    for (const j of SIDES) f.rod(m.gear, 0x9b9280, [a, j * (h * .5 - .04), .039],
      [a, j * (h * .5 - .04), .056], .011, 6);
  }
  if (mode === 0) {
    f.panel(m.hose, 0x252621, 0, 0, .03, w - .161, h - .082);
    for (let i = 0; i < 9; i++) {
      f.box(m.gear, 0x757166, 0, (.5 - i / 8) * (h - .112), .043, w - .164, .015, .023);
    }
    f.box(m.gear, STEEL, 0, 0, .056, .022, h - .052, .024);
  } else if (mode === 1) {
    f.box(m.steel, 0x353431, 0, 0, .03, .007, h - .01, .009);
    for (const d of SIDES) {
      const a = d * .059;
      f.pipe(m.gear, 0x9f9889, [[a, -.088, .027], [a, -.071, .065],
        [a, .048, .065], [a, .065, .027]], .011, 5);
      f.box(m.steel, 0x4a4640, d * (w * .5 - .068), .048, .049, .054, .121, .023);
    }
    label(f, m.print, 'maker', -.231 * w, h * .293, .031, .169, .044);
  } else if (mode === 2) {
    for (let j = 0; j < 12; j++) {
      f.box(m.gear, 0x6d6960, (.5 - j / 11) * (w - .17), 0, .056, .026, h - .066, .071);
    }
    for (const d of SIDES) f.box(m.gear, 0x5e5a50, 0, d * h * .245, .091, w - .048, .025, .02);
  } else {
    f.casing(m.gear, 0x6d695e, 0, .042, .056, w - .19, h * .57, .081, .023, .006);
    for (const d of SIDES) {
      f.turn(m.steel, OIL, [d * .143, -.113, .029], Z, [[0, .071], [.053, .071], [.092, .058]], 9);
      f.pipe(m.hose, WIRE, [[d * .143, -.113, .12], [d * .124, -.213, .135],
        [d * .083, -.288, .106], [d * .053, -.307, -.068], [0, -.232, -.235]], .019, 6);
    }
  }
}

function underfloor(b, m, index) {
  for (let i = 0; i < 14; i++) b.box(m.steel, 0x353530, .293 + i * .877, .953, 0, .089, .092, 2.222);
  for (const sign of SIDES) {
    const s = b.side(sign);
    s.box(m.steel, 0x353532, 6.09, .945, .443, 11.81, .126, .124);
    s.box(m.steel, 0x3d3b35, 6.09, .969, 1.11, 11.81, .062, .079);
    s.rod(m.gear, 0x675b49, [.181, .93, 1.086], [11.861, .93, 1.086], .017);
    s.rod(m.hose, WIRE, [.181, .906, .983], [11.861, .906, .983], .021);
    const other = (sign > 0) !== !!index;
    cabinet(s, m, 2.079, 1.104, .543, other ? 0 : 1);
    if (other) {
      airTank(s, m, 3.418, 1.226, .592);
      cabinet(s, m, 4.563, .853, .586, 2);
    } else {
      cabinet(s, m, 3.29, 1.076, .476, 3);
      cabinet(s, m, 4.437, 1.018, .535, 0);
    }
    cabinet(s, m, 5.777, 1.31, .564, 1);
    if (other) {
      cabinet(s, m, 6.947, .843, .498, 3);
      cabinet(s, m, 7.815, .762, .558, 1);
    } else {
      airTank(s, m, 7.276, 1.472, .599);
    }
    s.pipe(m.gear, 0x49443b, [[5.063, .895, .889], [5.063, .336, .944], [5.153, .264, .976],
      [6.481, .264, .976], [6.51, .407, .947], [6.51, .811, .939]], .021);
    s.casing(m.steel, 0x393a33, 11.457, .799, .913, .771, .271, .245, .037, .009);
    for (const y of [.717, .906]) s.box(m.gear, STEEL, 11.465, y, 1.084, .687, .032, .148);
  }
}

function coupler(b, m) {
  const f = b.at(12, 0, 0, Math.PI / 2);
  f.box(m.steel, 0x33322e, 0, .865, -.092, 2.08, .221, .255);
  f.casing(m.gear, 0x585850, 0, .428, .071, 1.655, .095, .145, .017, .007);
  f.casing(m.steel, 0x363431, 0, .61, .097, .34, .255, .55, .042, .01);
  f.casing(m.gear, 0x59544a, 0, .602, .355, .262, .232, .181, .033, .012);
  f.casing(m.steel, 0x3e3d36, -.063, .616, .457, .162, .197, .086, .023, .008);
  f.box(m.steel, OIL, .074, .627, .454, .116, .122, .042);
  f.rod(m.gear, 0x84745c, [.095, .468, .38], [.095, .754, .38], .022, 9);
  f.turn(m.gear, 0x767163, [-.231, .255, .131], X, [[0, .067], [.027, .096], [.415, .096], [.449, .073]], 14);
  for (const sign of SIDES) {
    const x = .714 * sign;
    f.casing(m.gear, 0x706e66, x, .825, .048, .191, .311, .186, .021, .009);
    f.box(m.steel, 0x484742, x, .667, .064, .216, .032, .216);
    f.box(m.gear, 0x595750, x, .551, .041, .117, .218, .128);
    for (const dx of SIDES) {
      f.rod(m.gear, STEEL, [x + .087 * dx, .649, .092], [x + .045 * dx, .448, .092], .017, 6);
    }
    f.rod(m.gear, 0x57554b, [.23 * sign, .504, -.132], [.23 * sign, .504, .248], .026, 8);
    f.rod(m.gear, 0x6c675c, [.23 * sign, .245, .136], [.23 * sign, .509, .136], .023, 6);
    f.turn(m.gear, 0x6c5944, [.458 * sign, .793, -.023], Z, [[0, .061], [.1, .061], [.139, .041]], 9);
    const drop = sign > 0 ? .208 : .28;
    f.pipe(m.hose, 0x252524, [[.458 * sign, .791, .11], [.514 * sign, .66, .181],
      [.526 * sign, drop + .13, .197], [.616 * sign, drop + .016, .122],
      [.826 * sign, drop, .061], [.986 * sign, drop + .156, -.024],
      [1.004 * sign, .63, -.225], [.932 * sign, .838, -.4]], .024, 8);
    f.rod(m.gear, 0x735943, [.506 * sign, .691, .171], [.523 * sign, .614, .182], .037, 8);
  }
}

function cooling(b, m, x, length) {
  const a = x - length / 2, z = x + length / 2;
  const outline = [[a, 3.546], [z, 3.546], [z, 3.705], [z - .167, 3.866],
    [z - .224, 3.883], [a + .164, 3.883], [a, 3.778]];
  const side = d => outline.map(([u, v]) => [u, v, d]);
  b.strip(m.roof, 0x676860, side(-.72), side(.72));
  for (const d of SIDES) {
    const s = b.side(d);
    s.face(m.roof, 0x6a6961, side(.72), Z);
    s.box(m.steel, 0x464944, x, 3.543, .718, length + .09, .053, .098);
    for (const k of SIDES) {
      const tx = x + k * length * .244, w = length * .342;
      s.panel(m.hose, 0x222522, tx, 3.7, .723, w, .186);
      for (let j = 0; j < 6; j++) {
        s.box(m.roof, 0x65645e, tx, 3.62 + j * .032, .731, w + .007, .013, .021);
      }
      s.box(m.roof, 0x85847b, tx, 3.705, .743, .02, .21, .016);
    }
    s.box(m.steel, 0x4d4e48, x, 3.714, .726, .009, .327, .012);
    const cx = x + d * length * .221;
    b.turn(m.roof, 0x42453f, [cx, 3.88, 0], Y, [[0, .411], [.033, .397], [.043, .362]], 20);
    b.rod(m.steel, 0x272a26, [cx, 3.92, 0], [cx, 3.927, 0], .35, 20);
    for (let j = -6; j <= 6; j++) {
      const p = j * .051, chord = Math.sqrt(.354 ** 2 - p ** 2);
      b.box(m.gear, STEEL, cx + p, 3.934, 0, .014, .014, chord * 2);
    }
    b.rod(m.roof, STEEL, [cx, 3.928, 0], [cx, 3.96, 0], .092, 12);
  }
}

function pantograph(b, m) {
  const p = b.at(10.471, 0, 0);
  for (const d of SIDES) {
    const s = p.side(d);
    s.box(m.steel, OIL, 0, 3.793, .439, 1.678, .064, .062);
    for (const end of SIDES) {
      const x = .742 * end;
      s.turn(m.alloy, 0x564538, [x, 3.564, .44], Y,
        [[0, .084], [.067, .081], [.088, .05], [.103, .077], [.131, .047],
          [.146, .07], [.176, .043], [.201, .043]], 9);
      s.box(m.steel, 0x373934, x, 3.626, .44, .231, .029, .236);
      const bottom = [end * .292, 3.837, .43];
      const hinge = [end * 1.018, 4.309, .467];
      const apex = [end * .102, 4.752, .397];
      s.rod(m.steel, 0x313530, bottom, hinge, .022, 9);
      s.rod(m.steel, 0x333731, hinge, apex, .017, 9);
      s.rod(m.gear, 0x514f45, [hinge[0], hinge[1], .439], [hinge[0], hinge[1], .499], .041);
      s.rod(m.gear, STEEL, [apex[0], apex[1], .387], [apex[0], apex[1], .431], .029);
      s.rod(m.steel, OIL, [end * .481, 3.961, .434], [end * .749, 4.444, .433], .009, 6);
      s.rod(m.steel, OIL, [end * .867, 4.392, .465], [end * .257, 4.68, -.401], .009, 6);
      s.rod(m.gear, STEEL, [end * .409, 3.913, .44], [end * .868, 4.21, -.461], .009, 6);
      s.box(m.steel, OIL, end * .102, 4.775, .386, .055, .093, .032);
    }
    s.rod(m.gear, CAST, [-.68, 3.855, .339], [.602, 3.855, .339], .022);
    s.rod(m.steel, OIL, [-.403, 3.855, .339], [.019, 3.855, .339], .041);
    s.box(m.gear, STEEL, 0, 4.757, .395, .287, .026, .041);
  }
  for (const sign of SIDES) {
    const x = sign * .102;
    p.rod(m.steel, OIL, [sign * .292, 3.837, -.46], [sign * .292, 3.837, .46], .035);
    p.rod(m.steel, CAST, [sign * 1.018, 4.309, -.478], [sign * 1.018, 4.309, .478], .016);
    p.pipe(m.steel, 0x272a26, [[x, 4.615, -.926], [x, 4.736, -.871], [x, 4.79, -.792],
      [x, 4.808, -.688], [x, 4.808, .688], [x, 4.79, .792], [x, 4.736, .871],
      [x, 4.615, .926]], .016, 8);
    // Top surface of the two carbon contact strips: exactly 4.85 m.
    p.box(m.gear, 0x393a34, x, 4.835, 0, .051, .03, 1.353);
  }
}

function rooftop(b, m, index) {
  cooling(b, m, 2.397, 3.104);
  cooling(b, m, index ? 7.509 : 6.885, index ? 3.453 : 3.027);
  if (!index) pantograph(b, m);
  else {
    b.casing(m.roof, 0x74736b, 10.208, 3.662, 0, 1.138, .171, .982, .05, .011);
    b.box(m.steel, 0x52534c, 10.208, 3.747, 0, 1.028, .014, .949);
  }
  for (const d of SIDES) {
    const s = b.side(d);
    s.rod(m.gear, 0x494b43, [.439, 3.485, .978], [10.991, 3.485, .978], .014, 6);
    s.pipe(m.hose, WIRE, [[.241, 3.57, .624], [.51, 3.522, .947], [8.811, 3.522, .947],
      [9.191, 3.603, .743], [9.802, 3.658, .433], [10.911, 3.658, .433]], .018);
    for (let j = 0; j < 11; j++) s.box(m.roof, 0x555650, .553 + j * 1.023, 3.483, .928, .044, .086, .139);
    s.box(m.steel, 0x4a4b44, 4.603, 3.637, .524, .895, .157, .406);
    for (let j = 0; j < 8; j++) {
      s.box(m.roof, 0x747568, 4.253 + .102 * j, 3.707, .524, .058, .04, .427);
    }
    s.pipe(m.gear, 0x383933, [[11.165, 3.602, .572], [11.428, 3.669, .327],
      [11.665, 3.675, .237], [11.666, 3.676, .063]], .021);
  }
  b.turn(m.gear, 0x615f53, [11.629, 3.615, 0], Y, [[0, .163], [.034, .164], [.05, .132],
    [.254, .139], [.262, .146], [.273, .145]], 18);
  b.turn(m.gear, 0x575446, [11.427, 3.695, -.464], X, [[0, .034], [.147, .041],
    [.239, .084], [.259, .087]], 12);
  b.rod(m.hose, 0x181b18, [11.685, 3.695, -.464], [11.688, 3.695, -.464], .071, 12);
}

export function equipment(b, m, index) {
  underfloor(b, m, index);
  coupler(b, m);
  rooftop(b, m, index);
}
