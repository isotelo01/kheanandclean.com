# Hardware in the page's layout (plate drawn 55 mm up). Real-shaped M3 hex nuts (5.5 mm across flats, 2.4 thick,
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

def pan_screw(c, axis, s, length, head_d=5.5, head_h=2.4, shank_r=1.5):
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
ear_bot = pb.OH - pb.EAR_T
for x in EAR_X:
    for y in (-pb.HOLE_OUT, pb.OW + pb.HOLE_OUT):
        nut((x, y, PZ + pb.PLATE_T - 2.5), 'z')                    # M3 nut in the plate pocket
        pan_screw((x, y, ear_bot + 2.5), 'z', 1, 10)               # M3 x 10, head flush in the ear counterbore
X_END = pb.OL + SEN_L; PY = 14 + 5                                  # plate reaches 19 mm past each side wall
for x, y in [(7, -PY + 7), (7, pb.OW + PY - 7), (X_END - 7, -PY + 7), (X_END - 7, pb.OW + PY - 7), (X_END/2, pb.OW/2)]:
    flat_screw((x, y, PZ), 19.05, 8.2, 1.75)                        # #6 x 3/4 in flat-head wood screw into the table, head flush in the plate
for sy in pb.SCREW_Y:
    nut((pb.NUT_X0 + 0.1, sy, pb.SCREW_Z), 'x')                   # M3 nut in the brace slot
    pan_screw((2.5, sy, pb.SCREW_Z), 'x', 1, 10)                  # M3 x 10 through the panel, head flush

with open('parts-hardware.stl', 'wb') as fh:
    fh.write(b'hardware'.ljust(80)); fh.write(struct.pack('<I', len(T)))
    for p, q, r in T:
        n = np.cross(np.subtract(q, p), np.subtract(r, p)); m = np.linalg.norm(n) or 1
        fh.write(struct.pack('<3f', *(n/m))); [fh.write(struct.pack('<3f', *v)) for v in (p, q, r)]; fh.write(b'\0\0')
print(len(T))
