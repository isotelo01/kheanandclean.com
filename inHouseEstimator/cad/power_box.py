# Player Tracker seat module, part 1: open-top tray for the SUPERDANNY SDCP09 strip + Apple 20 W cube,
# plus the mount plate that screws to the table. Sizes in mm, from Israel's cardboard mock-up (1/4 in grid).
# x = length (0 = cube end), y = width, z = up. All flat faces and 90-degree corners.
# Plate screws to the table (4 x #6 pan-head wood screws) with 4 M3 nuts dropped into its pockets first,
# trapped against the wood. Tray hangs open side up against the plate (plate = lid); 4 M3 x 10 mm screws go up
# through the tray's ears into those nuts. Undo the 4 M3 screws to remove the tray; wood screws stay put.
import struct

WALL, FLOOR = 2.5, 2.5
IL, IW, IH = 158, 60, 40       # 60 inside (65 outside) so the strip and Apple cube sit centered
OL, OW, OH = IL + 2*WALL, IW + 2*WALL, FLOOR + IH
E = 0.2

PORT_Y = WALL + 0.5 + 24       # the Apple cube's USB-C port lines up with the strip's center (see parts.py)
USBC = dict(y=(OW/2-13, OW/2+13), z=(0, 28))   # front: 26 mm wide slot up from the bottom, centered so the panel is symmetrical
FINGER = dict(y=(OW/2-14, OW/2+14), x=25)      # finger hole in the tray floor under the slot: 28 wide, 25 deep, to pull the panel out
CORD = dict(x=(100, 112), z=(OH-16, OH))              # strip's flat cord: notch centered 106 mm from the front (measured on the cardboard with the mm ruler), cord side (y = 0)
WIFI = dict(y=(OW-WALL-6, OW-WALL-1), z=(OH-21, OH))  # back: drop-in slot from the top for the USB-C cable, USB-side corner

EAR_X = (25, OL - 25); EAR_OUT, EAR_W, EAR_T = 12, 16, 7
CB, CB_D = 6.2, 2.6        # counterbore for M3 pan heads (5.5 x 2.4) so every screw head sits flush
HOLE, HOLE_OUT = 3.4, 8.7
PLATE_T, NUT, NUT_D = 6, 5.8, 2.6
WOOD, WOOD_HEAD, WOOD_CB = 4.2, 8.5, 3
WOOD_XY = [(12, OW/2-15), (12, OW/2+15), (OL-12, OW/2-15), (OL-12, OW/2+15)]

def slab(x0, x1, y0, y1, z0, z1, holes=()):
    xs = sorted({x0, x1, *[c for h in holes for c in h[:2] if x0 < c < x1]})
    ys = sorted({y0, y1, *[c for h in holes for c in h[2:] if y0 < c < y1]})
    out = []
    for i in range(len(xs)-1):
        for j in range(len(ys)-1):
            cx, cy = (xs[i]+xs[i+1])/2, (ys[j]+ys[j+1])/2
            if any(h[0] < cx < h[1] and h[2] < cy < h[3] for h in holes): continue
            out.append((xs[i]-E/2, ys[j]-E/2, z0, xs[i+1]+E/2, ys[j+1]+E/2, z1))
    return out
def sq(cx, cy, s): return (cx - s/2, cx + s/2, cy - s/2, cy + s/2)

y0, y1 = USBC['y']; z1 = USBC['z'][1]
# Removable front panel: no fixed front wall. The floor gets two holes the panel's bottom tabs drop into;
# the panel sits between the side walls with its top under the plate. Tilt the top out, lift, and it's off.
PT, PC = 5, 0.25                     # panel thickness, side clearance
TAB_W, TAB_D, TAB_H, HC = 6, 2, 3, 0.2
TAB_Y = (WALL + PC + 4.5, OW - WALL - PC - 4.5)   # tabs out near the edges, clear of the wide slot
holes = [(-1, FINGER['x'], *FINGER['y'])] + [((PT-TAB_D)/2 - HC, (PT+TAB_D)/2 + HC, ty - TAB_W/2 - HC, ty + TAB_W/2 + HC) for ty in TAB_Y]
T = slab(0, OL, 0, OW, 0, FLOOR + E, holes)                                     # floor: front slot + 2 tab holes
FRONT = slab(0, PT, WALL + PC, OW - WALL - PC, FLOOR, z1, [(-1, PT+1, y0, y1)]) + slab(0, PT, WALL + PC, OW - WALL - PC, z1, OH)
for ty in TAB_Y:
    FRONT += slab((PT-TAB_D)/2, (PT+TAB_D)/2, ty - TAB_W/2, ty + TAB_W/2, FLOOR - TAB_H, FLOOR + E)
# Two screws at the top: through the panel's top corners (M3 clearance) into bosses inside the side walls
# (2.5 mm pilot for M3 x 8 Phillips screws, self-tapping into the plastic). Undo 2 screws, tilt, lift.
SCREW_Z, BOSS_D, BOSS_W, BOSS_H, PILOT = OH - 5, 6, 5, 10, 2.5
SCREW_Y = (WALL + 5, OW - WALL - 5)
def x_hole_block(x0, x1, y0, y1, z0, z1, cy, cz, d):
    h = d/2
    return [(x0, y0, z0, x1, y1, cz - h + E), (x0, y0, cz + h - E, x1, y1, z1),
            (x0, y0, cz - h, x1, cy - h + E, cz + h), (x0, cy + h - E, cz - h, x1, y1, cz + h)]
panel_top = []
for b in FRONT[:]:
    pass
FRONT = [b for b in FRONT if not (b[5] == OH and b[2] >= z1)]   # rebuild the panel's top band with the 2 holes
band_y = sorted({WALL + PC, OW - WALL - PC, *[c for sy in SCREW_Y for c in (sy - HOLE/2, sy + HOLE/2)]})
PY0, PY1_ = WALL + PC, OW - WALL - PC
cbs = [(-1, CB_D, sy - CB/2, sy + CB/2) for sy in SCREW_Y]
clr = [(-1, PT + 1, sy - HOLE/2, sy + HOLE/2) for sy in SCREW_Y]
FRONT += slab(0, PT, PY0, PY1_, z1, SCREW_Z - CB/2)
FRONT += slab(0, PT, PY0, PY1_, SCREW_Z - CB/2 - E, SCREW_Z - HOLE/2, cbs)
FRONT += slab(0, PT, PY0, PY1_, SCREW_Z - HOLE/2 - E, SCREW_Z + HOLE/2 + E, cbs + clr)
FRONT += slab(0, PT, PY0, PY1_, SCREW_Z + HOLE/2, SCREW_Z + CB/2 + E, cbs)
FRONT += slab(0, PT, PY0, PY1_, SCREW_Z + CB/2, OH)
# Support brace across the top front, wall to wall, right behind the panel. Each screw goes through the panel
# and the brace into an M3 nut dropped into a slot from the top of the brace (the plate above keeps it in).
BR_X0, BR_T, BR_H = PT + 0.2, 6, 8
BR_X1 = BR_X0 + BR_T
NUT_X0 = BR_X0 + 1.7; NUT_X1 = NUT_X0 + 2.6          # nut slot 2.6 thick, 5.8 wide, open at the top
nut_slots = [(NUT_X0, NUT_X1, sy - 2.9, sy + 2.9) for sy in SCREW_Y]
clear = [(BR_X0 - 1, BR_X1 + 1, sy - HOLE/2, sy + HOLE/2) for sy in SCREW_Y]
by0, by1 = WALL - E, OW - WALL + E
T += slab(BR_X0, BR_X1, by0, by1, OH - BR_H, SCREW_Z - 2.9)
T += slab(BR_X0, BR_X1, by0, by1, SCREW_Z - 2.9, SCREW_Z - HOLE/2, nut_slots)
T += slab(BR_X0, BR_X1, by0, by1, SCREW_Z - HOLE/2, SCREW_Z + HOLE/2, nut_slots + clear)
T += slab(BR_X0, BR_X1, by0, by1, SCREW_Z + HOLE/2, OH, nut_slots)
y0, y1 = WIFI['y']; z0 = WIFI['z'][0]
T += slab(OL-WALL, OL, 0, OW, 0, z0) + slab(OL-WALL, OL, 0, OW, z0, OH, [(OL-WALL-1, OL+1, y0, y1)])
a, b = CORD['x']; z0 = CORD['z'][0]
T += slab(0, OL, 0, WALL, 0, z0) + slab(0, OL, 0, WALL, z0, OH, [(a, b, -1, WALL+1)])
T += slab(0, OL, OW-WALL, OW, 0, OH)
# Strip brace: a second bar wall to wall, up top just in front of the strip's front end and above the Apple cube.
# Pulling the cube out can't drag the strip forward, it stiffens the walls, and it stays clear of the end outlet.
SB_X1 = PT + 1 + 41.5 - 0.2          # strip front face (cube front + cube depth), minus a little clearance
SB_X0, SB_Z0 = SB_X1 - 6, FLOOR + 27 + 1.5
T += slab(SB_X0, SB_X1, WALL - E, OW - WALL + E, SB_Z0, OH)
for cx in EAR_X:
    for side in (-1, 1):
        base = 0 if side < 0 else OW
        Y = (lambda o0, o1: (base - o1, base - o0 + E)) if side < 0 else (lambda o0, o1: (base + o0 - E, base + o1))
        ya, yb = Y(0, EAR_OUT); hy = base + side * HOLE_OUT
        T += slab(cx - EAR_W/2, cx + EAR_W/2, ya, yb, OH - EAR_T, OH - EAR_T + CB_D, [sq(cx, hy, CB)])
        T += slab(cx - EAR_W/2, cx + EAR_W/2, ya, yb, OH - EAR_T + CB_D - E, OH, [sq(cx, hy, HOLE)])
        for k in range(1, 7):
            ya, yb = Y(0, EAR_OUT - 2*(k-1)); zt = OH - EAR_T - 2*(k-1)
            T += slab(cx - EAR_W/2, cx - 4, ya, yb, zt - 2, zt + E) + slab(cx + 4, cx + EAR_W/2, ya, yb, zt - 2, zt + E)

PY0, PY1 = -EAR_OUT, OW + EAR_OUT
nuts = [(cx, s) for cx in EAR_X for s in (-HOLE_OUT, OW + HOLE_OUT)]
P = slab(0, OL, PY0, PY1, 0, WOOD_CB, [sq(x, y, WOOD_HEAD) for x, y in WOOD_XY] + [sq(x, y, HOLE) for x, y in nuts])
P += slab(0, OL, PY0, PY1, WOOD_CB, PLATE_T - NUT_D, [sq(x, y, WOOD) for x, y in WOOD_XY] + [sq(x, y, HOLE) for x, y in nuts])
P += slab(0, OL, PY0, PY1, PLATE_T - NUT_D, PLATE_T, [sq(x, y, WOOD) for x, y in WOOD_XY] + [sq(x, y, NUT) for x, y in nuts])

def write_stl(path, blocks):
    def tris(b):
        x0, y0, z0, x1, y1, z1 = b
        v = [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        for f in [(0,2,1),(0,3,2),(4,5,6),(4,6,7),(0,1,5),(0,5,4),(1,2,6),(1,6,5),(2,3,7),(2,7,6),(3,0,4),(3,4,7)]:
            yield [v[i] for i in f]
    tri = [t for b in blocks for t in tris(b)]
    with open(path, 'wb') as fh:
        fh.write(b'Player Tracker power box'.ljust(80)); fh.write(struct.pack('<I', len(tri)))
        for p, q, r in tri:
            u = [q[i]-p[i] for i in range(3)]; w = [r[i]-p[i] for i in range(3)]
            n = (u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]); m = sum(c*c for c in n)**.5 or 1
            fh.write(struct.pack('<3f', *[c/m for c in n]))
            for v in (p, q, r): fh.write(struct.pack('<3f', *v))
            fh.write(b'\0\0')

write_stl('power-box-tray.stl', T)
write_stl('power-box-plate.stl', P)
write_stl('power-box-front.stl', FRONT)
write_stl('assembly.stl', T + FRONT + [(b[0], b[1], b[2] + OH + 10, b[3], b[4], b[5] + OH + 10) for b in P])
print('ok')
