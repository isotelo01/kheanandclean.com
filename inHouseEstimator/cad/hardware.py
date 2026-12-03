# Hardware in the page's layout (plate drawn 55 mm up). M4 square nuts (7 mm, 3.2 thick); earlier M3 notes below. Real-shaped M3 hex nuts (5.5 mm across flats, 2.4 thick,
# chamfered corners, 2.5 mm threaded hole), M3 x 10 Phillips pan-head screws (domed head, cross recess),
# M3 x 10 pan heads + nuts on the 6 ears, #6 x 3/4 in flat-head (countersunk) wood screws through the plate into the table. Plain triangles, mm.
import math, struct
import numpy as np
import power_box as pb
PZ = 55
T = []
N = 36

def frame(axis):
    # returns function mapping (u, v, w) local -> world, w along the axis
    if axis == 'z': return lambda c, u, v, w: (c[0] + u, c[1] + v, c[2] + w)
    return lambda c, u, v, w: (c[0] + w, c[1] + u, c[2] + v)          # axis x

def lathe(c, axis, outer, inner=None):
    """Surface of revolution-ish: outer = list of (w, r(theta) function); inner = list of (w, r) or None."""
    f = frame(axis)
    th = [2*math.pi*i/N for i in range(N)]
    rings = [[f(c, rf(t)*math.cos(t), rf(t)*math.sin(t), w) for t in th] for w, rf in outer]
    for a, b in zip(rings, rings[1:]):
        for i in range(N):
            j = (i + 1) % N
            T.append((a[i], b[i], a[j])); T.append((a[j], b[i], b[j]))
    if inner:
        irings = [[f(c, r*math.cos(t), r*math.sin(t), w) for t in th] for w, r in inner]
        for a, b in zip(irings, irings[1:]):
            for i in range(N):
                j = (i + 1) % N
                T.append((a[i], a[j], b[i])); T.append((a[j], b[j], b[i]))
        for o, ir, flip in ((rings[0], irings[0], True), (rings[-1], irings[-1], False)):
            for i in range(N):
                j = (i + 1) % N
                q = [(o[i], ir[i], o[j]), (o[j], ir[i], ir[j])]
                for t in q: T.append((t[0], t[2], t[1]) if not flip else t)
    else:
        for ring, w, flip in ((rings[0], outer[0][0], True), (rings[-1], outer[-1][0], False)):
            cen = f(c, 0, 0, w)
            for i in range(N):
                j = (i + 1) % N
                T.append((cen, ring[j], ring[i]) if flip else (cen, ring[i], ring[j]))

def const(r): return lambda t: r
def hexr(af):
    return lambda t: (af/2) / math.cos(((t + math.pi/6) % (math.pi/3)) - math.pi/6)

def nut(c, axis, dirn=1):
    af, h, ch = 5.5, 2.4, 0.35
    s = dirn
    lathe(c, axis, [(0, const(af/2)), (s*ch, hexr(af)), (s*(h - ch), hexr(af)), (s*h, const(af/2))],
          inner=[(0, 1.25), (s*h, 1.25)])

def square_nut(c, axis, side=7.0, h=3.2, hole_r=1.75):
    """M4 square nut: flat square plate centered on the axis, starting at c and going +axis for h."""
    f = frame(axis); a = side/2
    box_tris([f(c, u, v, w) for u in (-a, a) for v in (-a, a) for w in (0, h)])

def pan_screw(c, axis, s, length, head_d=8.0, head_h=2.8, shank_r=2.0):
    """Head starts at c and grows toward -s; shank goes +s for `length`. Domed head with a Phillips cross."""
    dome = [(0, const(head_d/2)), (-s*head_h*0.55, const(head_d/2)), (-s*head_h*0.85, const(head_d*0.38)), (-s*head_h, const(head_d*0.2))]
    lathe(c, axis, dome)
    lathe(c, axis, [(0, const(shank_r)), (s*(length - 0.5), const(shank_r)), (s*length, const(shank_r*0.6))])
    # Phillips cross: two thin bars sunk into the dome top
    f = frame(axis); w0, w1 = -s*head_h - 0.05*s, -s*head_h*0.55
    for (du, dv) in ((1.9, 0.35), (0.35, 1.9)):
        pts = [f(c, u, v, w) for u in (-du, du) for v in (-dv, dv) for w in (w0, w1)]
        box_tris(pts)

def box_tris(p):
    # p: 8 corners ordered (u-,v-,w0),(u-,v-,w1),(u-,v+,w0),(u-,v+,w1),(u+,v-,w0),(u+,v-,w1),(u+,v+,w0),(u+,v+,w1)
    faces = [(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6),(0,1,3,2),(4,6,7,5)]
    for a, b, c_, d in faces:
        T.append((p[a], p[b], p[c_])); T.append((p[a], p[c_], p[d]))

def flat_screw(c, length, head_d, shank_r, cs=90):
    """Flat (countersunk, beveled) head wood screw pointing up (+z): head face at c, cone up to the shank, pointed tip,
    Phillips cross sunk into the head face."""
    hh = (head_d/2 - shank_r) / math.tan(math.radians(cs/2))
    lathe(c, 'z', [(0, const(head_d/2)), (hh, const(shank_r)), (length - 2.5, const(shank_r)), (length, const(0.2))])
    f = frame('z')
    for (du, dv) in ((head_d*0.3, 0.35), (0.35, head_d*0.3)):
        box_tris([f(c, u, v, w) for u in (-du, du) for v in (-dv, dv) for w in (-0.05, 0.8)])

SEN_L = 38
EAR_X = (25, pb.OL - 25, pb.OL + SEN_L/2)                         # 6 ears: 2 along the strip + 1 at the sensor box, each side
# sizes that match power-box.scad (M4 hardware)
EAR_T, EAR_OUT, HOLE_OUT, PLATE_T = 7.5, 16, 10, 6
SCREW_Y = (pb.WALL + 6, pb.OW - pb.WALL - 6); SCREW_Z = pb.OH - 5.5; NUT_X0 = 5 + 0.2 + 2.5
ear_bot = pb.OH - EAR_T
for x in EAR_X:
    for y in (-HOLE_OUT, pb.OW + HOLE_OUT):
        square_nut((x, y, PZ + PLATE_T - 3.3), 'z')                 # M4 square nut in the plate pocket
        pan_screw((x, y, ear_bot + 3.4), 'z', 1, 10)               # M4 x 10 JIS pan head, flush in the ear counterbore
X_END = pb.OL + SEN_L; PY = EAR_OUT + 5                             # plate reaches 21 mm past each side wall
for x, y in [(7, -PY + 7), (7, pb.OW + PY - 7), (X_END - 7, -PY + 7), (X_END - 7, pb.OW + PY - 7), (X_END/2, pb.OW/2)]:
    pan_screw((x, y, PZ + 3), 'z', 1, 19.05, head_d=8.0, head_h=3.0, shank_r=2.0)   # 3/4 in round-head wood screw into the table, head in the plate recess
for sy in SCREW_Y:
    square_nut((NUT_X0 + 0.2, sy, SCREW_Z), 'x')                  # M4 square nut in the corner block slot
    pan_screw((2.4, sy, SCREW_Z), 'x', 1, 10)                     # M4 x 10 through the panel, head flush
# bracket screw: #4 x 3/8 in coarse-thread pan head up through the sensor box floor into the bracket post
pan_screw((pb.OL + 20, pb.OW/2, -24 + 2.4), 'z', 1, 9.5, head_d=5.6, head_h=2.1, shank_r=1.4)

with open('parts-hardware.stl', 'wb') as fh:
    fh.write(b'hardware'.ljust(80)); fh.write(struct.pack('<I', len(T)))
    for p, q, r in T:
        n = np.cross(np.subtract(q, p), np.subtract(r, p)); m = np.linalg.norm(n) or 1
        fh.write(struct.pack('<3f', *(n/m))); [fh.write(struct.pack('<3f', *v)) for v in (p, q, r)]; fh.write(b'\0\0')
print(len(T))
