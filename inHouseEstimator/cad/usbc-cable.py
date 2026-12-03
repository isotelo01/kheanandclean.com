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

def sweep(C, n_start, n_end, w, t, twist_from):
    """Flat cord along centerline C. Thickness axis starts as n_start, is carried along without twisting
    (parallel transport), and the leftover turn to reach n_end is spread over the part after arc length `twist_from`."""
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = [np.asarray(n_start, float)]
    for i in range(1, len(C)):
        v = N[-1] - np.dot(N[-1], T[i]) * T[i]; N.append(v / np.linalg.norm(v))
    end = np.asarray(n_end, float); end -= np.dot(end, T[-1]) * T[-1]; end /= np.linalg.norm(end)
    ang = np.arctan2(np.dot(np.cross(N[-1], end), T[-1]), np.dot(N[-1], end))
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    f = np.clip((s - twist_from) / (s[-1] - twist_from), 0, 1); f = f*f*(3 - 2*f)        # smooth start and stop
    rings = []
    for i, c in enumerate(C):
        a = ang * f[i]; n0 = N[i]; b0 = np.cross(T[i], n0)
        nn = n0*np.cos(a) + b0*np.sin(a); ww = np.cross(T[i], nn)          # thickness axis, width axis
        rings.append(section(c, ww, nn, w, t))
    tris = []
    k = len(rings[0])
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
PL_W, PL_T, PL_L = 8.25, 2.4, 6.6        # USB-C plug metal: width, thickness, length out of the overmold
OM_L, OM_W, OM_T = 13.0, 7.0, 5.0        # overmold: along the cord, across, thickness (along the plug)
RL = 3.0                                 # strain relief length

ex, ey, ez = np.eye(3)

# ---- end A: strip's C2 port, on the strip's side face (y = SY), plug goes in along -y, cord leaves toward the back (+x)
W = pb.WALL; cy = W + 0.5 + 24; SX0 = pb.PT + 1 + 41.5; SY = cy + 24; PZ = 21
ax = SX0 + 67.7                                                      # port center x
A_om = np.array([ax + 1.5, SY + OM_T/2, PZ])                         # overmold center (plug sits 1.5 mm from its front end)
metal = hull(section([ax, SY - PL_L, PZ], ex, ez, PL_W, PL_T) + section([ax, SY + 0.6, PZ], ex, ez, PL_W, PL_T))
black = rblock(A_om, ex, ez, ey, OM_L, OM_W, OM_T)
a0 = A_om + ex*OM_L/2; a1 = a0 + ex*RL
black += hull(section(a0, ez, ey, OM_W - 0.6, 3.2) + section(a1, ez, ey, W_, T_))   # strain relief, cord on edge (width up)

# ---- end B: XIAO USB-C on the back panel, socket opening facing up; plug goes straight down, cord leaves toward the slot (+y)
SEN_L, PNT, RIB, PN_C, XB_T, XB_Y, XB_Z0, XB_L = 38, 3, 1.5, 0.15, 1.2, 20, -1, 21
XW = pb.OL + SEN_L - RIB - PNT + PN_C                                # panel face
bx, by, bz = XW - XB_T - 1.58, XB_Y, XB_Z0 + XB_L + 1.3   # socket center x, y; top of the socket opening (z)
OMB_W = 5.4                                                          # across (x): just clears the panel behind the board
B_om = np.array([bx, by + 1.5, bz + OM_T/2])
metal += hull(section([bx, by, bz - PL_L], ey, ex, PL_W, PL_T) + section([bx, by, bz + 0.6], ey, ex, PL_W, PL_T))
black += rblock(B_om, ey, ex, ez, OM_L, OMB_W, OM_T)
b0 = B_om + ey*OM_L/2; b1 = b0 + ey*RL
black += hull(section(b0, ex, ez, OMB_W - 0.2, 3.2) + section(b1, ex, ez, W_, T_))  # strain relief, cord lying flat

# ---- the cord: along the strip on edge, up through the back slot, then a gentle dip in the sensor box and a turn
# over flat into end B. Thickness axis: y at A (flat face against the strip), z at B (lying flat).
slot_y = pb.OW - pb.WALL - 3.5; slot_z = pb.OH - 21 + 2.5 + W_/2 + 0.4         # cord sits on the bottom of the slot, on edge
P = [a1, a1 + ex*4, (pb.OL - 14, slot_y - 0.3, slot_z - 3), (pb.OL - 4, slot_y, slot_z), (pb.OL + 4, slot_y, slot_z),
     (pb.OL + 13, slot_y - 4, slot_z - 5), (pb.OL + 22, by + 20, bz - 5), (bx - 1, by + 13, bz - 1), b1 + ey*3, b1]
C = catmull(P)
s_slot = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])[np.argmin(np.abs(C[:, 0] - (pb.OL + 4)))]
cord, L = sweep(C, ey, ez, W_, T_, s_slot)
black += cord
total = L + 2*(OM_L/2 + RL + 1.5 + PL_W/2*0)
print(f'cord {L:.0f} mm, plug to plug about {L + 2*(OM_L - 1.5 + RL):.0f} mm ({(L + 2*(OM_L - 1.5 + RL))/25.4:.1f} in)')
write('parts-usbc-cable.stl', black)
write('parts-usbc-cable-metal.stl', metal)
