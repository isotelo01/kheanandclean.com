# Reference parts in the tray (tray coordinates, mm), each its own file, with real rounded corners:
#   power strip (SUPERDANNY SDCP09 112.5 x 48 x 39, ~5 mm corner radius) + its flat cord, Apple 20 W cube
#   (42.5 x 27 port face x 41.5, ~6 mm radius), and the USB-C cable to the Wi-Fi board: a thin round cable
#   (~3.5 mm, like a shoelace) with its own right-angle plug in the strip's C2 port, out the back slot.
import struct, numpy as np
from scipy.spatial import ConvexHull
import power_box as pb
F, W = pb.FLOOR, pb.WALL

def write(path, tris):
    with open(path, 'wb') as fh:
        fh.write(b'parts'.ljust(80)); fh.write(struct.pack('<I', len(tris)))
        for p, q, r in tris:
            n = np.cross(np.subtract(q, p), np.subtract(r, p)); m = np.linalg.norm(n) or 1
            fh.write(struct.pack('<3f', *(n / m))); [fh.write(struct.pack('<3f', *v)) for v in (p, q, r)]; fh.write(b'\0\0')

def hull(pts):
    pts = np.asarray(pts, float); h = ConvexHull(pts); c = pts.mean(0); out = []
    for s in h.simplices:
        a, b, d = pts[s]
        if np.dot(np.cross(b - a, d - a), a - c) < 0: b, d = d, b
        out.append((tuple(a), tuple(b), tuple(d)))
    return out

def rbox(x0, x1, y0, y1, z0, z1, r, n=6):
    """Box with all edges and corners rounded to radius r (hull of corner spheres)."""
    pts = []
    for cx in (x0 + r, x1 - r):
        for cy in (y0 + r, y1 - r):
            for cz in (z0 + r, z1 - r):
                for i in range(n + 1):
                    th = np.pi * i / n
                    for j in range(2 * n):
                        ph = np.pi * j / n
                        pts.append((cx + r*np.sin(th)*np.cos(ph), cy + r*np.sin(th)*np.sin(ph), cz + r*np.cos(th)))
    return hull(pts)

def box(x0, x1, y0, y1, z0, z1):
    return hull([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)])

def tube(path, r, n=14, samples=12, rb=None, twist=None):
    """Round cable along a smooth curve through the points."""
    P = np.asarray(path, float)
    # Catmull-Rom through the points
    pts = []
    Q = np.vstack([P[0], P, P[-1]])
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, samples, endpoint=False):
            p0, p1, p2, p3 = Q[i-1], Q[i], Q[i+1], Q[i+2]
            pts.append(0.5 * ((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t*t + (-p0 + 3*p1 - 3*p2 + p3)*t**3))
    pts.append(P[-1]); pts = np.array(pts)
    tris, rings = [], []
    up = np.array([0, 0, 1.0])
    for i, p in enumerate(pts):
        t = pts[min(i+1, len(pts)-1)] - pts[max(i-1, 0)]; t /= np.linalg.norm(t)
        a = np.cross(t, up); a = a / np.linalg.norm(a) if np.linalg.norm(a) > 1e-6 else np.array([1.0, 0, 0])
        b = np.cross(t, a)
        if twist:                                  # twist=(start fraction, degrees at the end): flat cord turns over
            f = i / (len(pts) - 1); th = np.radians(twist[1] * min(1, max(0, (f - twist[0]) / (1 - twist[0]))))
            a, b = a*np.cos(th) + b*np.sin(th), -a*np.sin(th) + b*np.cos(th)
        rings.append([p + r*np.cos(2*np.pi*k/n)*a + (rb or r)*np.sin(2*np.pi*k/n)*b for k in range(n)])
    for i in range(len(rings) - 1):
        for k in range(n):
            a0, a1, b0, b1 = rings[i][k], rings[i][(k+1) % n], rings[i+1][k], rings[i+1][(k+1) % n]
            tris += [(tuple(a0), tuple(b0), tuple(a1)), (tuple(a1), tuple(b0), tuple(b1))]
    for ring, c, flip in ((rings[0], pts[0], True), (rings[-1], pts[-1], False)):
        for k in range(n):
            a, b = ring[k], ring[(k+1) % n]
            tris.append((tuple(c), tuple(b), tuple(a)) if flip else (tuple(c), tuple(a), tuple(b)))
    return tris

# ---- layout ----
cy = pb.OW / 2              # strip and Apple cube centered in the tray (cube port lines up with the centered USB-C slot)
CUBE = (pb.PT + 1, pb.PT + 1 + 41.5, cy - 21.25, cy + 21.25, F, F + 27)
SX0 = CUBE[1]
STRIP = (SX0, SX0 + 112.5, cy - 24, cy + 24, F, F + 39)
x0, x1, y0, y1, z0, z1 = STRIP

strip = rbox(*STRIP, 5)
cube = rbox(*CUBE, 6)

# Dark details, read off Israel's photos (label: SUPERDANNY SDCP09, 4-OUTLET 4-USB POWER STRIP):
#   - 4 USB ports in a row on one long side face, near the cord end, marked A1 A2 C1 C2
#   - 4 AC outlets along the face next to it (blade slots + round ground), 1 more on the near end face
#     where the Apple cube plugs in
#   - the other face has 4 rubber feet and 2 keyhole wall-mount slots
# The strip lies on its side in the box, so the USB ports stand vertical.
strip_dark, cube_dark, strip_feet = [], [], []
PZ = 21                      # USB row height
BLADE, GND_DOWN = 12.7, 11.9                      # NEMA 5-15R: blade slots apart, ground below them

USB = [(39.8, 'A'), (48, 'A'), (57.6, 'C'), (67.7, 'C')]      # A1 nearest the cube ... C2 farthest
for d, kind in USB:
    w, h = (13.5, 6) if kind == 'A' else (9, 3.4)
    strip_dark += box(x0 + d - h/2, x0 + d + h/2, y1 - 0.6, y1 + 0.2, PZ - w/2, PZ + w/2)

def outlet_top(xc):          # outlet on the top face: 2 blade slots + round ground
    out = []
    for d, h in ((-BLADE/2, 8.0), (BLADE/2, 9.0)):
        out += box(xc + d - 1.0, xc + d + 1.0, cy - h/2, cy + h/2, z1 - 0.6, z1 + 0.2)
    return out + tube([(xc + GND_DOWN, cy, z1 - 0.6), (xc + GND_DOWN, cy, z1 + 0.2)], 2.5, n=16)

def outlet_end():            # outlet on the near end face, where the Apple cube plugs in
    out = []
    for d, h in ((-BLADE/2, 8.0), (BLADE/2, 9.0)):
        out += box(x0 - 0.6, x0 + 0.2, cy + d - 1.0, cy + d + 1.0, PZ + 4 - h/2, PZ + 4 + h/2)
    return out + tube([(x0 - 0.6, cy, PZ + 4 - GND_DOWN), (x0 + 0.2, cy, PZ + 4 - GND_DOWN)], 2.5, n=16)

for xc in (x0 + 16, x0 + 41, x0 + 66, x0 + 91):
    strip_dark += outlet_top(xc)
strip_dark += outlet_end()

for fx in (x0 + 9, x1 - 9):                        # 4 rubber feet on the bottom face
    for fy in (cy - 17, cy + 17):
        strip_feet += tube([(fx, fy, z0 - 1.2), (fx, fy, z0 + 0.2)], 5.0, n=20)
for kx in (x0 + 28, x1 - 28):                      # 2 keyhole wall-mount slots
    strip_feet += tube([(kx, cy, z0 - 0.2), (kx, cy, z0 + 0.6)], 4.0, n=20)
    strip_feet += box(kx - 9, kx, cy - 1.6, cy + 1.6, z0 - 0.2, z0 + 0.6)
strip_dark += strip_feet

ccz = (CUBE[4] + CUBE[5]) / 2
cube_dark += box(CUBE[0] - 0.2, CUBE[0] + 0.6, cy - 4.5, cy + 4.5, ccz - 1.6, ccz + 1.6)

# strip's own flat power cord: grommet on the cord side, flat cord out through the side notch
gx = sum(pb.CORD['x']) / 2
cord = rbox(gx - 6, gx + 6, y0 - 4, y0 + 1, 27, 39, 2.5)           # grommet
for k in range(4):                                                  # flat cord = 4 round conductors side by side
    zk = 30.5 + k * 2.1
    cord += tube([(gx, y0 - 3, zk), (gx, -6, zk), (gx - 4, -25, zk - 4), (gx - 18, -45, zk - 10)], 1.15, n=10)

# USB-C cable to the Wi-Fi board (Israel's cable): ~4.5 in flat cord (5.5 x 1.6 mm), a right-angle plug on each end,
# the two plugs sticking out of opposite faces of the cord. One end in the strip's C2 port, the other down into the XIAO.
c2x = x0 + 67.7
slot_y = sum(pb.WIFI['y']) / 2
SEN_L = 38
ux, uy, uz = pb.OL + SEN_L - 1.5 - 3 + 0.15 - 1.2 - 1.6, 20, 21   # XIAO socket opening (top) on the back panel, matches power-box.scad
plug_metal = box(c2x - 4.15, c2x + 4.15, y1 - 6.5, y1 + 0.2, PZ - 1.25, PZ + 1.25)                # strip end: metal plug in the port
plug = rbox(c2x - 4.5, c2x + 12, y1, y1 + 4, PZ - 3.5, PZ + 3.5, 1.5)                             # overmold, cord leaves toward the back
plug_metal += box(ux - 1.25, ux + 1.25, uy - 4.15, uy + 4.15, uz - 6.5, uz + 0.2)                 # XIAO end: metal plug down in the socket
plug += rbox(ux - 4.6, ux + 2.4, uy - 4.5, uy + 12, uz, uz + 4, 1.5)                               # overmold lying flat, cord leaves toward the slot side
# path: along the strip on edge, up through the back slot, then twist flat and dip down in a U before coming
# back up level into the plug, which sits flat on top of the XIAO with the cord leaving toward the slot side
CP = [(c2x + 11, y1 + 2, PZ), (c2x + 30, slot_y, PZ + 4), (pb.OL - 6, slot_y, pb.OH - 10), (pb.OL + 1, slot_y, pb.OH - 12),
      (pb.OL + 9, slot_y - 3, pb.OH - 22), (ux - 3, uy + 26, uz - 14), (ux - 1, uy + 17, uz - 4), (ux - 1, uy + 12, uz + 2)]
cable = tube(CP, 0.8, n=16, rb=2.75, twist=(0.45, 90))
L = sum(np.linalg.norm(np.subtract(a, b)) for a, b in zip(CP[:-1], CP[1:]))
print('cord length (straight-line sum) mm:', round(L))

write('parts-strip.stl', strip + cord)
write('parts-strip-ports.stl', strip_dark)
write('parts-cube.stl', cube)
write('parts-cube-port.stl', cube_dark)
print('ok')   # the USB-C cable is in cable.py now
