"""Rebuild HARQ's original interpretative SVG studies. Diagram units are arbitrary."""

from math import cos, sin, pi, sqrt, hypot
from pathlib import Path
from random import Random
from xml.etree import ElementTree

OUT = Path(__file__).resolve().parents[2] / "public/assets/studies"
INK, DARK, SLATE, GLASS = "#11161a", "#1a2024", "#29343a", "#354349"
FOG, GREY, PAPER = "#607076", "#a4ada8", "#fff1d2"
OCHRE, BRASS, GOLD = "#655339", "#ba9057", "#f7ca7b"
svg = []


def samples(n):
    return (i / n for i in range(n + 1))


def mix(a, b, t):
    return tuple(i + (j-i) * t for i, j in zip(a, b))


def path(points, color=GREY, width=1.2, alpha=1, fill=None, dash=""):
    d = "M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in points)
    if fill:
        d += "Z"
    extra = f' stroke-dasharray="{dash}"' if dash else ""
    svg.append(f'<path d="{d}" fill="{fill or "none"}" stroke="{color}" '
               f'stroke-width="{width}" opacity="{alpha}"{extra}/>')


def line(a, b, *args, **kwargs):
    path([a, b], *args, **kwargs)


def ring(p, r, color=BRASS, width=1.2, alpha=1, fill="none"):
    svg.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{r:.1f}" fill="{fill}" '
               f'stroke="{color}" stroke-width="{width}" opacity="{alpha}"/>')


def arc(center, r, start, end, color=BRASS):
    x, y = center
    points = [(x+r*cos(a), y+r*sin(a)) for a in (mix((start,), (end,), t)[0] for t in samples(90))]
    path(points, color, 1, .6, dash="15 6 2 6")
    for angle in [start, end]:
        ring((x+r*cos(angle), y+r*sin(angle)), 3, color, 1, 1, INK)


def dimension(a, b):
    dx, dy = b[0]-a[0], b[1]-a[1]
    length = hypot(dx, dy)
    k = (8*(dx-dy)/length, 8*(dy+dx)/length)
    line(mix(a, b, -.06), mix(a, b, 1.06), BRASS, 1, .9)
    for x, y in (a, b):
        line((x-k[0], y-k[1]), (x+k[0], y+k[1]), GOLD, 2)


def project(x0, y0, a, b, c, d):
    return lambda x, y, z=0: (x0+a*x+c*y, y0+b*x+d*y-z)


def plane(p, x, y, w, d, z=0):
    return [p(x, y, z), p(x+w, y, z), p(x+w, y+d, z), p(x, y+d, z)]


def box(p, x, y, w, d, z, h, top=GLASS, face=DARK, edge=GREY, weight=1.4):
    low, high = (plane(p, x, y, w, d, level) for level in [z, z+h])
    i = 1 if high[2][0] > high[1][0] else 3
    j = 2 if i == 1 else 0
    path([low[i], low[j], high[j], high[i]], edge, weight, fill=INK)
    path([low[0], low[1], high[1], high[0]], edge, weight, fill=face)
    path(high, edge, weight, fill=top)


def ground(p, x, y, w, d, nx, ny):
    for t in samples(nx):
        line(p(x+t*w, y), p(x+t*w, y+d), FOG, 1, .45)
    for t in samples(ny):
        line(p(x, y+t*d), p(x+w, y+t*d), FOG, 1, .45)


def person(origin, height, ink=GOLD, direction=1):
    def at(x, y):
        return origin[0]+x*height*direction, origin[1]-y*height
    ring(at(.01, .93), .06*height, ink, 1, 1, ink)
    path([at(-.11, 0), at(-.04, .38), at(-.09, .78), at(0, .85),
          at(.08, .8), at(.12, .53), at(.06, .48), at(.12, .01),
          at(.07, .01), at(0, .35), at(-.07, 0)], ink, .6, fill=ink)


def pravda():
    p = project(661, 835, 1, -.21, -.76, -.39)
    ground(p, -210, -160, 660, 600, 11, 10)
    dimension(p(0, -88), p(270, -88))
    for z in [0, 105, 525]:
        line(p(-80, 0, z), p(479, 0, z), FOG, 1, .8, dash="16 4 3 4")
    dimension(p(420, 0), p(420, 0, 525))
    arc((704, 450), 349, -3.27, -1.92)
    arc((704, 450), 349, -.61, .8)
    for i in range(3):
        box(p, -46+i*10, -45+i*11, 368-i*24, 305-i*24, 6*i-18, 6)
    box(p, 0, 0, 270, 218, 0, 525, GLASS, SLATE)
    # Corner glazing, recessed floor plates and external stair.
    for i in range(5):
        z = 105*i
        path([p(7, 0, z+4), p(266, 0, z+4), p(266, 0, z+96), p(7, 0, z+96)],
             FOG, 1.5, fill=GLASS if i % 2 else SLATE)
        for x in [18, 96, 169]:
            for u in [0, 6, 11, 22]:
                line(p(x+u, 0, z+4), p(x+u+57, 0, z+96), GREY, 1, .28)
        for y in [12, 72]:
            for j in range(9):
                a = y+6*j if y == 12 else y+54-6*j
                line(p(-12, a, z+5*j+(0 if y == 12 else 52)),
                     p(-12, a+6, z+5*j+(0 if y == 12 else 52)), GREY, 1.6)
        path([p(-12, 12, z), p(-12, 126, z+52), p(-12, 12, z+105)], GOLD, 2.4)
        path([p(-12, 12, z+16), p(-12, 126, z+68), p(-12, 12, z+121)], BRASS, 1)
        line(p(0, 0, z+71), p(270, 0, z+71), GREY, 1.6)
        box(p, -7, -5, 283, 228, z+96, 9, SLATE, DARK, PAPER, 1.8)
    for x in range(0, 271, 18):
        line(p(x, 0), p(x, 0, 525), PAPER, 3.3 if x % 90 == 0 else 1.05)
    for y in [0, 52, 126, 218]:
        line(p(0, y), p(0, y, 525), PAPER, 2.4)
    box(p, -24, 148, 50, 64, 0, 561, OCHRE, INK, GOLD, 2.4)
    for z in [42, 367]:
        box(p, -28, 146, 54, 68, z, 63, BRASS, OCHRE, GOLD)
    for h in range(0, 544, 32):
        line(p(-24, 148, h), p(-24, 212, h+31), BRASS)
    box(p, -14, -33, 224, 36, 0, 12, OCHRE, INK, GOLD, 2)
    box(p, -12, -38, 295, 43, 82, 23, DARK, OCHRE, GOLD, 2)
    box(p, -8, -9, 285, 16, 462, 55, DARK, INK, GOLD, 2.5)
    for x in range(4, 275, 9):
        line(p(x, -10, 473), p(x, -10, 506), GOLD, 1.8, .76)
    box(p, 21, 97, 112, 88, 525, 46, OCHRE, DARK, PAPER)
    for x in [26, 129]:
        line(p(x, 124, 573), p(63, 130, 682), BRASS)
    line(p(63, 130, 570), p(63, 130, 696), GOLD, 3)
    path([p(63, 130, 681), p(153, 130, 674), p(129, 130, 661),
          p(155, 130, 649), p(63, 130, 656)], GOLD, fill=OCHRE)
    line(p(218, 53, 525), p(218, 53, 615), GREY, 3)
    for z, k in [(569, 1), (604, -1)]:
        x, y = p(218, 53, z)
        path([(x, y-3), (x+45*k, y-21), (x+45*k, y+9), (x, y+3)], PAPER, 2, fill=OCHRE)
    center = p(319, -2, 392)
    path([p(265, -2, 355), p(327, -2, 355), p(265, -2, 436)], GOLD, 2.6)
    ring(center, 43, PAPER, 3, 1, INK)
    for i in range(12):
        a = i*pi/6
        line((center[0]+32*cos(a), center[1]+32*sin(a)),
             (center[0]+38*cos(a), center[1]+38*sin(a)), GOLD, 2)
    path([(center[0]-17, center[1]-8), center, (center[0]+9, center[1]-26)], PAPER, 3)
    person(p(45, -42, -8), 45)
    person(p(93, -47, -8), 43, PAPER)


def broadacre():
    p = project(696, 836, 1, -.49, -.94, -.65)
    rng = Random(35)
    ground(p, -68, -68, 752, 752, 16, 16)
    box(p, 0, 0, 616, 616, -18, 15, SLATE, DARK)
    dimension(p(0, -39), p(616, -39))
    dimension(p(-39, 0), p(-39, 616))
    for x in (0, 154, 308, 462, 616):
        for y in (-10, 626):
            line(p(x, y), p(x, y+(-67 if y < 0 else 67)), GREY, 1, .8, dash="6 4")
            line(p(y, x), p(y+(-67 if y < 0 else 67), x), GREY, 1, .8, dash="6 4")
    # Cultivated strips, orchards and detached garden houses.
    for j in reversed(range(4)):
        for i in reversed(range(4)):
            for b in reversed(range(2)):
                for a in reversed(range(2)):
                    x = i*154+12+a*67
                    y = j*154+12+b*67
                    use = rng.random()
                    path(plane(p, x, y, 63, 63), GREY, 1, fill=OCHRE if use < .26 else DARK)
                    if use < .26:
                        for k in range(4, 62, 5):
                            line(p(x+k, y+2), p(x+k, y+61), GOLD, 1.4, .75)
                    elif use < .42:
                        for u in range(9, 62, 14):
                            for v in range(9, 62, 14):
                                ring(p(x+u, y+v), 3, GREY, .8, 1, FOG)
                    else:
                        u, v = x+rng.randrange(6, 28), y+rng.randrange(7, 28)
                        for _ in range(5):
                            ring(p(x+rng.randrange(6, 59), y+rng.randrange(5, 57)),
                                 rng.uniform(2, 6), BRASS, 1, 1, OCHRE)
                        line(p(u+10, v, 1), p(u+10, y-5, 1), FOG, 3)
                        box(p, u, v, 12, 24, 0, 8, BRASS, DARK, PAPER, 1)
                        box(p, u, v, 29, 13, 0, 9, GOLD, DARK, PAPER, 1.2)
    for swap in [False, True]:
        for k in [154, 462, 308]:
            road = [p(k, x) if swap else p(x, k) for x in [-35, 657]]
            wide = k == 308
            for c, width in [(BRASS if wide else FOG, 19 if wide else 8), (INK, 15 if wide else 6)]:
                path(road, c, width)
            path(road, PAPER, 1, .85, dash="7 7")
    for r in [66, 94]:
        path([p(308+r*cos(t*2*pi), 308+r*sin(t*2*pi)) for t in samples(100)], GOLD, 1.4)
    for i, j in [(3, 3), (1, 3), (3, 1), (2, 2)]:
        x, y = 154*i+19, 154*j+22
        box(p, x, y, 46, 34, 0, 12, OCHRE, DARK, GOLD)
        for n in range(6 if i == j else 4):
            box(p, x+8, y+6, 21, 22, 12+n*10, 10, GLASS, SLATE, PAPER, 1)
            box(p, x+3, y+1, 31, 32, 21+n*10, 2, GOLD, DARK, PAPER, 1)


def soviets():
    p = project(212, 642, 1, .17, .58, -.35)
    ground(p, -124, -146, 1152, 712, 18, 12)
    box(p, -40, -76, 951, 492, -11, 11)

    def hall(x0, y0, size):
        def q(x, y, z=0):
            return p(x0+x*size, y0+y*size, z*size)
        def arch(t, dy=0, dz=0):
            return q(-42+724*t, 175+dy, (498+dz)*4*t*(1-t))
        def rim(t, side=0, z=0):
            return q(44+552*t, 350*side+(2*side-1)*50*sin(pi*t),
                     193+25*cos(pi*t*2)+z)
        angles = list(samples(48))
        for t in samples(16):
            line(arch(.135+.73*t), rim(t, 1), BRASS, 1.6)
        for side in [0, 1]:
            edge = [rim(t, side, -18) for t in angles]
            floor = [q(96+448*t, 61+228*side) for t in angles]
            if side:
                path([edges[-1], edge[-1], floor[-1], floors[-1]], GREY, 2, fill=INK)
            else:
                edges, floors = edge, floor
                path(edge+floor[::-1], PAPER, 2, fill=SLATE)
        for t in samples(42):
            line(q(96+448*t, 61), rim(t, 0, -18), GREY, 1.1)
        for h in [.18, .24, .39, .87]:
            path([mix(a, b, h) for a, b in zip(floors, edges)], PAPER, 1.5)
        for t in samples(14):
            line(q(96+448*t, 61), rim(t, 0, -18), PAPER, 2.4)
        for t in samples(18):
            line(q(544, 61+228*t), mix(rim(1, 0, -18), rim(1, 1, -18), t), FOG, 1.3)
        front = [rim(t) for t in angles]
        back = [rim(t, 1) for t in angles]
        path(front+edges[::-1], GOLD, 2, fill=OCHRE)
        path([front[-1], back[-1], rim(1, 1, -18), edges[-1]], GOLD, 2, fill=OCHRE)
        path(front+back[::-1], PAPER, 2, fill=GLASS)
        for t in samples(28):
            line(rim(t), rim(t, 1), GREY, 1.2)
        for t in samples(9):
            path([mix(a, b, t) for a, b in zip(front, back)], GREY, 1)
        for t in samples(16):
            line(arch(.135+.73*t), rim(t), GOLD, 2)
            ring(rim(t), 2.5, GOLD, 1, 1, INK)
        path([arch(t, 19, 10) for t in angles]+[arch(t) for t in angles[::-1]], GOLD, 2, fill=BRASS)
        path([arch(t) for t in angles]+[arch(t, 0, -19) for t in angles[::-1]], PAPER, 2.4, fill=OCHRE)
        for t in samples(36):
            line(arch(t), arch(t, 0, -19), GOLD, 1.2)
        for x in [-42, 682]:
            box(q, x-18, 151, 36, 57, 0, 14, OCHRE, DARK, GOLD)
        for dx in [0, 1]:
            ramp = [q(x, y, h) for x, y, h in [(285, -12, 72), (285, -54, 72),
                     (11, -54, 0), (11, -12, 0)]]
            if dx:
                ramp = [q(618-x, y, h) for x, y, h in [(285, -12, 72), (285, -54, 72),
                        (11, -54, 0), (11, -12, 0)]]
            path(ramp, PAPER, 2, fill=SLATE)
            line(ramp[1], ramp[2], GOLD, 4)

    dimension(p(-42, -139), p(682, -139))
    line(p(320, 175, 0), p(320, 175, 570), BRASS, 1, dash="9 5")
    arc(p(320, 175), 533, -2.25, -.88)
    hall(664, 228, .42)
    hall(0, 0, 1)
    for i in [153, 170, 403, 580, 621]:
        person(p(i, -85), 19)


def algiers():
    rng = Random(31)

    def ribbon(t, dy=0):
        return (139+1162*t, 439-268*t+85*sin(t*2.83*pi-.66)+dy)

    def shore(t, dy=0):
        return (90+1260*t, 818-192*t+55*sin(t*7-.9)+dy)

    for n in range(32):
        path([(86+t*1268, 177+16*n+39*sin(13*t+1.23*sin(n*.18))+17*cos(26*t+n*.04)
               -82*t+6*cos(41*t+n*.23)) for t in samples(155)], FOG, 1, .45)
    for i in range(13):
        path([shore(t, i*9+3*sin(t*36+i*.3)) for t in samples(103)],
             GREY, 1 if i else 2.1, .9-i*.056)
    # The smaller buildings follow the bay, independent of the megastructure.
    for _ in range(124):
        t, dy = rng.uniform(.04, .94), rng.uniform(8, 202)
        x, y = shore(t, -dy)
        p = project(x, y, 1, .21, .56, -.37)
        box(p, 0, 0, rng.uniform(10, 44), rng.uniform(12, 42), 0,
            rng.uniform(9, 53), SLATE, DARK, FOG, .86)
    p = project(954, 464, 1, -.21, -.76, -.37)
    box(p, -30, -20, 138, 94, 0, 35, GLASS, SLATE, GREY)
    box(p, 0, 0, 67, 51, 35, 229, OCHRE, SLATE, PAPER)
    for n in range(20):
        path([p(0, 51, 41+n*11), p(0, 0, 41+n*11), p(67, 0, 41+n*11)], GREY, 1)
    for t in samples(52):
        line(ribbon(t, 104), ribbon(t, 160), INK, 8)
        line(ribbon(t, 105), ribbon(t, 160), PAPER, 1.65)
    ts = list(samples(178))
    def curve(h):
        return [ribbon(t, h) for t in ts]
    path(curve(0)+curve(114)[::-1], PAPER, 2, fill=SLATE)
    for i in range(9):
        y = 6+12*i
        path(curve(y), PAPER, 1.7)
        path(curve(y+3), FOG, 1)
    for i in range(105):
        line(ribbon(i/104), ribbon(i/104, 114), GREY if i % 4 else PAPER, 1.2)
        for j in range(8):
            if rng.random() < .18 and i < 104:
                line(ribbon(i/104, 13+12*j), ribbon((i+1)/104, 13+12*j),
                     BRASS if j % 3 else GOLD, 6)
    path(curve(114), PAPER, 2.5)
    path(curve(0)+curve(-47)[::-1], GOLD, 3.2, fill=OCHRE)
    for y in [-4, -23.5, -43]:
        path(curve(y), PAPER, 1.6)
    for y in [-13, -34]:
        path(curve(y), GOLD, 1.9, dash="10 9")
    for t in [.14, .26, .29, .45, .49, .52, .69, .81, .93]:
        y = rng.choice([-8, -29, -39])
        line(ribbon(t, y), ribbon(t+.009, y), PAPER, 4)
    dimension(ribbon(0, -47), ribbon(0, 160))


def cement():
    p = project(212, 663, 1, .225, .86, -.418)
    ground(p, -94, -137, 864, 676, 12, 10)
    dimension(p(0, -103), p(660, -103))
    line(p(330, 0), p(330, 0, 526), BRASS, 1, dash="12 6")
    box(p, -40, -42, 740, 481, -11, 11)

    def arch(t, y, h):
        return p(t*660, y, 4*t*(1-t)*h)

    ts = list(samples(66))
    path([arch(t, 396, 411) for t in ts], GREY, 2, fill=DARK)
    for t in samples(27):
        line(p(t*660, 396), arch(t, 396, 411), FOG)
    for h in range(32, 404, 32):
        half = 330*sqrt(1-h/411)
        line(p(330-half, 396, h), p(330+half, 396, h), FOG)
    for i in reversed(range(12)):
        # Alternate folds. The darker half is the underside of the shell.
        a = [arch(t, 33*i, 411+26*(i % 2)) for t in ts]
        b = [arch(t, 33*(i+1), 437-26*(i % 2)) for t in ts]
        path(a[:31]+b[30::-1], BRASS, 1.4, fill=INK if i % 2 else SLATE)
        path(a[30:]+b[:29:-1], PAPER, 1.6, fill=OCHRE if i % 2 else GLASS)
        for j in range(2, 66, 2):
            line(a[j], b[j], GREY, 1, .68)
    path([arch(t, 0, 411) for t in ts], GOLD, 6)
    path([arch(t, 0, 411) for t in ts], PAPER, 2)
    path([arch(t, 0, 460) for t in ts], BRASS, 1, .9, dash="12 4 2 4")
    for x in [0, 660]:
        box(p, x-18, -15, 36, 424, 0, 16, OCHRE, DARK, GOLD)
    box(p, 162, 85, 228, 86, 0, 45, GLASS, SLATE, GREY)
    for i in range(5):
        box(p, 173+41*i, 98, 25, 28, 45, i*10+12, OCHRE, DARK, PAPER)
    for x, y in [(135, 24), (163, 13), (414, -11), (469, 11)]:
        person(p(x, y), 66, GOLD if x % 2 else PAPER)


def recoletos():
    p = project(185, 657, 1, .244, .72, -.366)
    ground(p, -70, -103, 735, 876, 11, 13)
    dimension(p(0, -73), p(591, -73))
    dimension(p(643, 0), p(643, 672))
    box(p, -16, -16, 623, 704, -11, 11)
    box(p, 0, 659, 591, 13, 0, 149, SLATE, DARK)
    box(p, 0, 0, 12, 660, 0, 145, SLATE, DARK)
    path(plane(p, 33, 22, 319, 608), GOLD, 2, fill=DARK)
    for j in range(13):
        line(p(33, 32+49*j), p(49 if j % 4 else 352, 32+49*j), GOLD, 1.7)
    for i in range(12):
        box(p, 375+18*i, 7, 18, 650, 0, 12+i*9, GLASS, DARK, GREY, 1.1)
    person(p(121, 127), 32)
    person(p(254, 303), 32)

    def shell(center, radius, start, end, lights):
        def q(t, y):
            a = start+(end-start)*t
            return p(center-radius*cos(a), y, 145+radius*sin(a))
        ts = list(samples(56))
        path([q(t, 672) for t in ts], GREY, 2, fill=DARK)
        path([q(0, 0), q(0, 672), q(.5, 672), q(.5, 0)], FOG, 1, fill=SLATE)
        path([q(t, 0) for t in ts]+[q(t, 672) for t in ts[::-1]], PAPER, 2, fill=GLASS)
        for t in samples(30):
            line(q(t, 0), q(t, 672), GREY, 1, .7)
        for y in range(0, 673, 56):
            path([q(t, y) for t in ts], GREY, 1.2)
        a, b = lights
        path([q(a, 0), q(b, 0), q(b, 672), q(a, 672)], GOLD, 2.5, fill=OCHRE)
        for i in range(16):
            path([q(a, i*42), q(b, i*42+21), q(a, i*42+42)], GOLD, 1.8)
        path([q(t, 0) for t in ts], PAPER, 5)
        for t in [0, 1]:
            ring(q(t, 0), 5, GOLD, 2, 1, INK)
    shell(210, 210, 0, 2.819, (.82, .97))
    shell(488, 103, .702, pi, (.52, .69))


def house():
    p = project(334, 593, .99, .21, .63, -.44)
    ground(p, -111, -339, 981, 748, 18, 14)
    rng = Random(39)

    def branch(x, y, h, angle, n):
        end = x+h*sin(angle), y-h*cos(angle)
        line((x, y), end, GREY if n > 2 else FOG, .52+(.18*n*n), .83)
        if n:
            for a in [-1, 1]:
                branch(*end, h*rng.uniform(.56, .87), angle+a*rng.uniform(.22, .71), n-1)
        else:
            ring(end, rng.uniform(9, 21), FOG, .8, .49)

    for x, y, h in [(-120, 115, 126), (-53, 249, 86), (466, 277, 120), (704, 235, 161), (809, 182, 98)]:
        branch(*p(x, y), h, .02, 5)
    box(p, -20, -245, 746, 468, -9, 9)
    ground(p, -20, -245, 746, 468, 14, 9)
    for k in range(3):
        box(p, 224, -171+k*17, 282, 176-k*17, k*5, 5, SLATE, DARK, GREY)
    box(p, 0, 0, 666, 195, 0, 136, SLATE, GLASS)
    for i in range(19):
        x = i*37
        line(p(x, 0), p(x, 0, 136), PAPER, 2.1)
        for dx in [0, 4, 12]:
            line(p(x+dx, 0, 17), p(x+dx+27, 0, 98), GREY, 1, .46)
    line(p(0, 0, 106), p(666, 0, 106), GOLD, 2.2)
    box(p, 0, -209, 195, 209, 0, 133, GLASS, OCHRE, BRASS)
    for z in range(6, 100, 8):
        line(p(0, -209, z), p(195, -209, z), BRASS, 1.3)
        line(p(195, -209, z), p(195, 0, z), BRASS, 1.1)
    for x in range(0, 196, 15):
        line(p(x, -209, 105), p(x, -209, 133), PAPER, 2)
    for y in range(-209, 1, 19):
        line(p(195, y, 105), p(195, y, 133), PAPER, 2)
    box(p, -52, -34, 816, 266, 134, 16, SLATE, OCHRE, GOLD, 2.4)
    box(p, -52, -267, 281, 233, 134, 16, SLATE, OCHRE, GOLD, 2.4)
    box(p, 111, 6, 348, 171, 150, 43, GLASS, INK, PAPER)
    for x in range(111, 459, 12):
        line(p(x, 6, 150), p(x, 6, 193), BRASS, 1.5)
    box(p, 62, -23, 445, 222, 193, 13, GLASS, OCHRE, GOLD, 2)
    box(p, 133, 34, 89, 49, 206, 80, GOLD, OCHRE, PAPER)
    for z in range(211, 286, 6):
        path([p(133, 34, z), p(222, 34, z), p(222, 83, z)], BRASS, 1.1)
    dimension(p(0, -312), p(666, -312))
    person(p(360, -97, 15), 85)
    person(p(412, -85, 15), 79, PAPER)


def cosmic():
    p = project(199, 681, 1, .25, .75, -.4)
    ground(p, -74, -114, 728, 821, 12, 14)
    dimension(p(0, -80), p(580, -80))
    dimension(p(636, 0), p(636, 610))
    for y in [573, 305, 37]:
        for x in [76, 504]:
            box(p, x-12, y-12, 24, 24, 0, 119, OCHRE, DARK, PAPER)
    box(p, 8, 8, 564, 594, 108, 12, GLASS, DARK, PAPER, 2)
    box(p, 30, 30, 520, 550, 120, 98, GLASS, SLATE, GREY)
    for i in range(21):
        line(p(30+i*26, 30, 120), p(30+i*26, 30, 218), GREY)
        line(p(550, 30+i*27, 120), p(550, 30+i*27, 218), GREY)
    for i in range(14):
        box(p, 91+16*i, -49, 16, 57, 0, (i+1)*120/14, GLASS, DARK, PAPER, 1)
    person(p(374, -25), 75)
    # Each saddle is a difference of squares. Its two ruling families are straight.
    for k in [1, 0]:
        def q(u, v):
            return p(290+290*u, 305*k+152.5*(1+v), 355+69*v*v-175*u*u)
        ts = [2*t-1 for t in samples(54)]
        if not k:
            path([q(u, -1) for u in ts]+[p(580, 0, 120), p(0, 0, 120)], GREY, 1.7, fill=DARK)
            for u in ts[::2]:
                line(p(290+290*u, 0, 120), q(u, -1), FOG, 1.5)
            path([p(227, 0, 120), p(227, 0, 228), p(353, 0, 228), p(353, 0, 120)],
                 GOLD, 2, fill=OCHRE)
        path([q(u, -1) for u in ts]+[q(1, v) for v in ts]+
             [q(u, 1) for u in ts[::-1]]+[q(-1, v) for v in ts[::-1]], PAPER, 2, fill=GLASS)
        slope = sqrt(175/69)
        for sign in [-1, 1]:
            for t in ts:
                c = t*(1+slope)
                u0, u1 = max(-1, (c-1)/slope), min(1, (c+1)/slope)
                line(q(u0, sign*(slope*u0-c)), q(u1, sign*(slope*u1-c)),
                     GREY if sign < 0 else GOLD, 1.2)
        for v in [-1, 1]:
            path([q(u, v) for u in ts], PAPER, 4)
        path([q(1, v) for v in ts], GOLD, 4)


def draw(name, study):
    svg.clear()
    svg.append('<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" '
               'viewBox="0 0 1440 960" stroke-linejoin="round" stroke-linecap="round">')
    svg.append('<defs><radialGradient id="light"><stop stop-color="#23292c"/>'
               '<stop offset="1" stop-color="#0e1216"/></radialGradient></defs>'
               '<rect width="1440" height="960" fill="#14191c"/>'
               '<rect width="1440" height="960" fill="url(#light)"/>')
    for i in range(1, 36):
        a = .16 if i % 4 == 2 else .072
        line((i*40, 0), (i*40, 960), FOG, 1, a)
    for i in range(1, 24):
        a = .16 if i % 4 == 0 else .072
        line((0, i*40), (1440, i*40), FOG, 1, a)
    for x in (80, 1360):
        for y in (80, 880):
            line((x-10, y), (x+10, y), BRASS)
            line((x, y-10), (x, y+10), BRASS)
    study()
    svg.append("</svg>")
    data = "\n".join(svg)+"\n"
    ElementTree.fromstring(data)
    (OUT / f"{name}.svg").write_text(data, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    draw("sede-pravda", pravda)
    draw("broadacre-city", broadacre)
    draw("palacio-soviets", soviets)
    draw("plan-argel", algiers)
    draw("pabellon-cemento", cement)
    draw("fronton-recoletos", recoletos)
    draw("casa-winkler-goetsch", house)
    draw("rayos-cosmicos", cosmic)
