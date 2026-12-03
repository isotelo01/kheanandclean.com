# Israel's USB-C cable, modeled from his photos (1/4 in grid): flat black cord 5.5 x 1.6 mm, about 4.5 in plug to plug,
# a right-angle USB-C plug on each end sticking straight out of the cord's flat face (the two plugs on opposite faces).
# End A: strip's C2 port (side of the strip). End B: pushed straight down into the XIAO's USB-C on the back panel.
# Tray coordinates (mm), same as power-box.scad. Writes parts-usbc-cable.stl (black) and parts-usbc-cable-metal.stl.
import struct, numpy as np
from scipy.spatial import ConvexHull
import power_box as pb

def write(path, tris):
    with open(path, 'wb') as fh:
        fh.write(b'cable'.ljust(80)); fh.write(struct.pack('<I', len(tris)))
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

def stadium(w, t, n=10):
    """2D outline (u along width, v along thickness) of a flat rounded section, w x t."""
    r = t / 2; c = w / 2 - r; pts = []
    for k in range(n + 1): a = -np.pi/2 + np.pi * k / n; pts.append((c + r*np.cos(a), r*np.sin(a)))
    for k in range(n + 1): a = np.pi/2 + np.pi * k / n; pts.append((-c + r*np.cos(a), r*np.sin(a)))
    return np.array(pts)

def section(o, U, V, w, t, n=10):
    """3D ring of a stadium section at point o, width along U, thickness along V."""
    return [tuple(np.asarray(o) + u*np.asarray(U) + v*np.asarray(V)) for u, v in stadium(w, t, n)]

def rblock(c, U, V, N, lu, lv, ln, r=1.2, n=6):
    """Rounded block centered at c, sizes lu x lv x ln along unit axes U, V, N."""
    pts = []
    for su in (-1, 1):
        for sv in (-1, 1):
            for sn in (-1, 1):
                cc = np.asarray(c) + su*(lu/2 - r)*np.asarray(U) + sv*(lv/2 - r)*np.asarray(V) + sn*(ln/2 - r)*np.asarray(N)
                for i in range(n + 1):
                    th = np.pi * i / n
                    for j in range(2 * n):
                        ph = np.pi * j / n
                        pts.append(cc + r*(np.sin(th)*np.cos(ph)*np.asarray(U) + np.sin(th)*np.sin(ph)*np.asarray(V) + np.cos(th)*np.asarray(N)))
    return hull(pts)

def catmull(P, step=0.5):
    """Centripetal Catmull-Rom through P, sampled about every `step` mm."""
    P = np.asarray(P, float); Q = np.vstack([2*P[0] - P[1], P, 2*P[-1] - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i-1:i+3]
        t0 = 0; t1 = t0 + np.linalg.norm(p1 - p0)**0.5; t2 = t1 + np.linalg.norm(p2 - p1)**0.5; t3 = t2 + np.linalg.norm(p3 - p2)**0.5
        m = max(2, int(np.linalg.norm(p2 - p1) / step))
        for t in np.linspace(t1, t2, m, endpoint=False):
            a1 = (t1-t)/(t1-t0)*p0 + (t-t0)/(t1-t0)*p1; a2 = (t2-t)/(t2-t1)*p1 + (t-t1)/(t2-t1)*p2; a3 = (t3-t)/(t3-t2)*p2 + (t-t2)/(t3-t2)*p3
            b1 = (t2-t)/(t2-t0)*a1 + (t-t0)/(t2-t0)*a2; b2 = (t3-t)/(t3-t1)*a2 + (t-t1)/(t3-t1)*a3
            out.append((t2-t)/(t2-t1)*b1 + (t-t1)/(t2-t1)*b2)
    out.append(P[-1]); return np.array(out)

def sweep(C, keys, w, t):
    """Flat cord along centerline C. keys = [(index, thickness-axis vector, exact)]: the thickness axis is carried along
    without twisting (parallel transport) and turned between keys so it matches each one. exact=False lets the key
    flip sign (either face is fine there); exact=True holds the face (used at the far plug so the plugs end up on opposite faces)."""
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = [np.asarray(keys[0][1], float)]; N[0] = N[0] - np.dot(N[0], T[0])*T[0]; N[0] /= np.linalg.norm(N[0])
    for i in range(1, len(C)):
        v = N[-1] - np.dot(N[-1], T[i]) * T[i]; N.append(v / np.linalg.norm(v))
    def ang_at(i, v):
        v = np.asarray(v, float) - np.dot(v, T[i])*T[i]; v /= np.linalg.norm(v)
        return np.arctan2(np.dot(np.cross(N[i], v), T[i]), np.dot(N[i], v))
    ks, ang = [], []
    for idx, v, exact in keys:
        a = ang_at(idx, v)
        prev = ang[-1] if ang else 0.0
        cands = [a + 2*np.pi*m for m in (-2, -1, 0, 1, 2)]
        if not exact: cands += [a + np.pi + 2*np.pi*m for m in (-2, -1, 0, 1, 2)]
        ks.append(idx); ang.append(min(cands, key=lambda c: abs(c - prev)))
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    A = np.interp(s, s[ks], ang)
    rings = []
    for i, c in enumerate(C):
        n0 = N[i]; b0 = np.cross(T[i], n0)
        nn = n0*np.cos(A[i]) + b0*np.sin(A[i]); ww = np.cross(T[i], nn)
        rings.append(section(c, ww, nn, w, t))
    tris = []; k = len(rings[0])
    for i in range(len(rings) - 1):
        for j in range(k):
            a0, a1, b0, b1 = rings[i][j], rings[i][(j+1) % k], rings[i+1][j], rings[i+1][(j+1) % k]
            tris += [(a0, b0, a1), (a1, b0, b1)]
    for ring, c, flip in ((rings[0], C[0], True), (rings[-1], C[-1], False)):
        for j in range(k):
            a, b = ring[j], ring[(j+1) % k]
            tris.append((tuple(c), b, a) if flip else (tuple(c), a, b))
    return tris, s[-1]

W_, T_ = 5.5, 1.6                       # cord section
PL_W, PL_T, PL_L = 8.25, 2.4, 6.6        # USB-C plug metal: width, thickness, length out of the head
HD_W, HD_L, HD_T = 9.5, 6.0, 5.5         # T head (from the photos): across the cord (the crossbar), along the cord, thickness (along the plug)
RL = 3.0                                 # tapered neck from head to cord
# Each end is a T: the cord comes into the middle of a crossbar head, and the plug sticks straight out of the head's
# flat side, lying across the cord (its wide side along the crossbar). The two plugs point opposite ways.
ex, ey, ez = np.eye(3)

# ---- end A: strip's C2 port on the strip's side face (y = SY), port stands vertical; plug goes in along -y, cord leaves toward the back (+x)
W = pb.WALL; cy = W + 0.5 + 24; SX0 = pb.PT + 1 + 41.5; SY = cy + 24; PZ = 21
ax = SX0 + 67.7
A_hd = np.array([ax, SY + HD_T/2, PZ])
metal = hull(section([ax, SY - PL_L, PZ], ez, ex, PL_W, PL_T) + section([ax, SY + 0.6, PZ], ez, ex, PL_W, PL_T))
black = rblock(A_hd, ez, ex, ey, HD_W, HD_L, HD_T)                   # crossbar stands vertical with the port
a0 = A_hd + ex*HD_L/2; a1 = a0 + ex*RL
black += hull(section(a0, ez, ey, 7.0, 3.2) + section(a1, ez, ey, W_, T_))

# ---- end B: XIAO USB-C on the back panel, opening up; plug goes straight down, cord leaves straight out from the panel (-x)
SEN_L, PNT, RIB, PN_C, XB_T, XB_Y, XB_Z0, XB_L = 38, 3, 1.5, 0.15, 1.2, 26, -1, 21
XW = pb.OL + SEN_L - RIB - PNT + PN_C
bx, by, bz = XW - XB_T - 1.58, XB_Y, XB_Z0 + XB_L + 1.3   # socket center x, y; top of the socket opening (z)
B_hd = np.array([XW - 0.15 - HD_L/2, by, bz + HD_T/2])      # head stops just short of the panel
metal += hull(section([bx, by, bz - PL_L], ey, ex, PL_W, PL_T) + section([bx, by, bz + 0.6], ey, ex, PL_W, PL_T))
black += rblock(B_hd, ey, ex, ez, HD_W, HD_L, HD_T)
b0 = B_hd - ex*HD_L/2; b1 = b0 - ex*RL
black += hull(section(b0, ey, ez, 7.0, 3.2) + section(b1, ey, ez, W_, T_))

# ---- the cord: straight back along the strip side, on edge through the back slot, then into the sensor box
# and around to come straight at the Wi-Fi board from the front. Plug A points -y, so plug B (pointing -z) must be on the
# other face: thickness axis +y at A, -z at B (exact), turning in between.
slot_y = pb.OW - pb.WALL - 3.5; slot_z = pb.OH - 21 + 2.5 + W_/2 + 0.4
P = [a1, a1 + ex*3, (pb.OL - 6, slot_y, slot_z), (pb.OL + 3, slot_y, slot_z),
     (pb.OL + 10, slot_y - 6, slot_z - 2), (b1[0] - 9, by + 7, bz + 1), b1 - ex*3, b1]
C = catmull(P)
def near(p): return int(np.argmin(np.linalg.norm(C - np.asarray(p), axis=1)))
keys = [(0, ey, True), (near((pb.OL - 6, slot_y, slot_z)), ey, False), (near((pb.OL + 3, slot_y, slot_z)), ey, False),
        (len(C) - 1, -ez, True)]
cord, L = sweep(C, keys, W_, T_)
black += cord
tip = L + 2*(HD_L + RL)
print(f'cord {L:.0f} mm, head to head {tip:.0f} mm ({tip/25.4:.2f} in)')
write('parts-usbc-cable.stl', black)
write('parts-usbc-cable-metal.stl', metal)
