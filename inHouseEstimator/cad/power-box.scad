// Player Tracker seat module, part 1: the power box. OpenSCAD source (mm).
// Render one part:  openscad -D part=1 -o power-box-tray.stl power-box.scad   (1 tray, 2 plate, 3 front, 0 all)
// x = length (0 = front, the Apple cube end), y = width, z = up. Sizes from Israel's cardboard mock-up (1/4 in grid).
//
// How it goes together: the plate screws to the underside of the table (5 x 3/4 in round-head wood screws) with M4 square nuts
// in its square pockets, trapped against the wood. The tray hangs open-side-up against the plate and 4 M4 x 10 Phillips
// pan-head screws go up through its ears into those nuts. The front panel drops in (2 bottom tabs into the floor) and
// 2 M4 x 10 screws go through its top corners and the front brace into M4 square nuts dropped in the brace's slots.
// Every screw head sits flush in a counterbore.

part = 1;
$fn = 48;
e = 0.01;

// ---------- sizes ----------
WALL = 2.5;  FLOOR = 2.5;
IL = 158;  IW = 60;  IH = 40;                 // inside
OL = IL + 2*WALL;  OW = IW + 2*WALL;  OH = FLOOR + IH;

M4 = 4.5;                                     // M4 clearance hole
HEAD_D = 8.8;  HEAD_H = 3.4;                  // counterbore for M4 JIS pan heads (8 x 2.8), sized on the big side
NUT_S = 7.4;  NUT_H = 3.6;                    // M4 square nut pocket: side (7 + clearance), depth (3.2 thick + clearance)
PANEL_HEAD_H = 2.4;                           // front panel recess is shallower (head sits ~0.4 proud) so 2.6 mm of panel stays under the head
BS_D = 3.2;  BS_HD = 6.4;  BS_HH = 2.4;  BS_PILOT = 2.2;   // bracket screw: #4 x 3/8 in coarse-thread pan head (hole, head counterbore, pilot)

// front panel
PT = 5;  PC = 0.25;                           // thickness, side clearance
SLOT_W = 26;  SLOT_H = 24;                    // USB-C slot up from the bottom, centered (cube port is at 16 mm; room for the top vents above)
TAB_W = 6;  TAB_D = 2;  TAB_H = 3;  TAB_C = 0.2;
TAB_Y = [WALL + PC + 4.5, OW - WALL - PC - 4.5];
FINGER_W = 28;  FINGER_L = 25;                // finger hole in the floor under the slot
SCREW_Z = OH - 5.5;
SCREW_Y = [WALL + 6, OW - WALL - 6];      // far enough in that the counterbores stay inside the panel

// braces
BR_X0 = PT + 0.2;  BR_T = 8.5;  BR_Z0 = 32;     // front brace (panel screws + nuts)
NUT_X0 = BR_X0 + 2.5;
CUBE_L = 41.5;
SB_X1 = PT + 1 + CUBE_L - 0.2;  SB_X0 = SB_X1 - 6;  SB_Z0 = FLOOR + 27 + 1.5;   // strip brace, above the Apple cube

// openings
CORD_X = 106;   CORD_W = 12 + 3.2;  CORD_D = 16 + 3.2;   // flat-cord notch, cord side (y = 0), from the top; +1/8 in for the round collar at the cord base
CAB_Y = OW - WALL - 3.5;  CAB_W = 5;  CAB_D = 25;   // back drop-in slot for the USB-C cable, USB-side corner

// sensor box: on the back end, same width, hangs below the floor so the sensor sees the player under the tray
SEN_L = 38;  SEN_DROP = 24;  SEN_FL = 4;      // length past the back, drop below the floor, its floor (thick for the bracket screw)
SEN_FZ = SEN_FL - SEN_DROP;                   // top of the sensor box floor
X_END = OL + SEN_L;                           // back end
// back wall = slide-in panel (carries the Wi-Fi board), drops in between ribs in front and lips behind
PNT = 3;  PN_C = 0.25;  RIB = 1.5;            // panel slot width, clearance per side, rib/lip size
PN_X0 = X_END - RIB - PNT;                    // front face of the panel slot

// GY-906 (MLX90614) IR heat sensor board, in its own drop-in L bracket, tilted 15 degrees down, lens recessed behind the window
GY_W = 11.5;  GY_H = 16.5;  GY_T = 1.6;       // board
CAP_D = 10;  CAP_L = 8;  CAP_UP = 1.5;        // black lens cap: diameter, length, how far off board center (toward the pins)
GY_C = 0.3;                                   // slide clearance
TILT = 15;                                    // lens pitched down this much
BR_BT = 5;  BR_W = 22;  BR_L = 26;            // bracket base: thickness, width, length
BR_TOP = SEN_FZ + BR_BT;                      // top of the bracket base
RECESS = 1.5;                                 // lens tip sits this far behind the inside of the front wall
CAP_C = GY_H/2 - CAP_UP;                      // lens center, up the board from its bottom edge (board flipped: pins on top)
// board frame: origin = bottom edge of the board's front face; local -x = lens direction, local z = up the board
GQX = OL + RECESS + CAP_L*cos(TILT) + CAP_C*sin(TILT);   // so the lens tip lands RECESS behind the wall
GQ = [GQX, OW/2, BR_TOP];
module gframe() { translate(GQ) rotate([0, -TILT, 0]) children(); }
function gpt(p) = GQ + [p[0]*cos(TILT) - p[2]*sin(TILT), p[1], p[0]*sin(TILT) + p[2]*cos(TILT)];
TIP = gpt([-CAP_L, 0, CAP_C]);                // lens tip (world)
SEN_WIN = CAP_D + 6;                          // round window, along the tilted lens axis
BR_SX = OL + 20;                              // bracket screw (#4 x 3/8 in coarse thread from below, head flush in the floor)
// Seeed XIAO ESP32-C3 Wi-Fi board: on the inside of the back panel, USB-C up, toward the cord side
XB_L = 21;  XB_W = 17.8;  XB_T = 1.2;         // board (long side runs up)
XW_X = PN_X0 + PN_C;                          // inside face of the panel (board's back sits on it)
XB_Y = 32;  XB_Z0 = -1;                       // board center across, bottom edge height
XB_ZC = XB_Z0 + XB_L/2;
// pads, USB end up: row D0..D6 (side -1, toward the cable slot) and row 5V, GND, 3V3, D10, D9, D8, D7 (side +1)
function xpad(side, n) = [XW_X - XB_T, XB_Y - side*7.62, XB_ZC + 7.62 - n*2.54];
function gypin(i) = gpt([GY_T, 3.81 - i*2.54, GY_H - 1.6]);   // VIN GND SCL SDA (back of the sensor board, top edge - flipped)
WIRE_D = 1.3;  WIRE_Z = 3;                    // wire thickness, height the wires run at
ANT_W = 22;  ANT_H = 10;  ANT_Y = 52;         // flat antenna, stuck under the sensor box floor; lead drops through a floor slot

// ears + plate
// 6 ears (2 along the power strip each side + 1 at the sensor box each side): M4 x 10 Phillips pan-head screws go up
// through each ear (head flush in a round counterbore underneath) into M4 square nuts in square pockets in the plate.
EAR_X = [25, OL - 25, OL + SEN_L/2];  EAR_OUT = 16;  EAR_W = 16;  EAR_T = 7.5;  HOLE_OUT = 10;
PLATE_T = 6;  PLATE_R = 6;  PLATE_M = 5;      // plate thickness, rounded corners, extra plate past the ears (room around the nuts)
PLATE_Y = EAR_OUT + PLATE_M;                  // plate reaches this far past each side wall
// guide pins: on top of the 4 corner ears, beside the wall; they drop into blind holes in the plate so the box locates itself
PIN_X = [EAR_X[0], EAR_X[2]];  PIN_OUT = 3;  PIN_D = 4;  PIN_H = 3;  PIN_C = 0.6;   // PIN_C = hole oversize
// plate to table: 5 x 3/4 in round (pan) head wood screws, 4 corners + 1 middle; heads drop into flat recesses on the tray side
WOOD = 4.5;  WOOD_HD = 8.8;  WOOD_HH = 3;     // shank hole, head recess diameter, recess depth (fits a #6 or #8 round head)
WOOD_XY = [[7, -PLATE_Y + 7], [7, OW + PLATE_Y - 7], [OL + SEN_L - 7, -PLATE_Y + 7], [OL + SEN_L - 7, OW + PLATE_Y - 7], [(OL + SEN_L)/2, OW/2]];

// ---------- helpers ----------
module hexagon(af, h) { cylinder(d = af / cos(30), h = h, $fn = 6); }
module ycyl(d, l) { rotate([-90, 0, 0]) cylinder(d = d, h = l); }
module xcyl(d, l) { rotate([0, 90, 0]) cylinder(d = d, h = l); }
// box with the outside edges rounded (vertical edges and bottom edges); the top stays flat to sit against the plate
EDGE_R = 2;
module rbox(p, sz, r = EDGE_R) hull() for (x = [p[0] + r, p[0] + sz[0] - r], y = [p[1] + r, p[1] + sz[1] - r]) {
    translate([x, y, p[2] + r]) sphere(r = r, $fn = 24);
    translate([x, y, p[2] + r]) cylinder(r = r, h = sz[2] - r, $fn = 24);   // full-height cylinders keep the flat sides exactly on size
}
// vents for the power strip: tall slots in the top half of both side walls, the same on both sides (mirror image),
// in evenly spaced groups that sit centered in the open stretches between the strip brace, cord notch, ear and back wall
VENT_W = 3;  VENT_Z = [23, 35];  VENT_STEP = 7;
function vgroup(a, b) = let(n = floor((b - a - VENT_W) / VENT_STEP) + 1, c = (a + b)/2)
    [for (i = [0 : n - 1]) c + (i - (n - 1)/2) * VENT_STEP];
VENT_X = concat(vgroup(SB_X1 + 3, CORD_X - CORD_W/2 - 3),            // strip brace .. cord notch
                vgroup(CORD_X + CORD_W/2 + 3, OL - 25 - EAR_W/2 - 1),  // cord notch .. ear
                vgroup(OL - 25 + EAR_W/2 + 1, OL - WALL - 2));       // ear .. back wall
// strip bumpers: low pads on both side walls (mirrored) that fill the 6 mm gap beside the strip, 0.5 mm play per side.
// Kept below the USB ports and the cable plug (ports start 14 mm up), and below the vents. Sloped top guides the strip in.
BUMP_X = [62, 104, 146];  BUMP_L = 8;  BUMP_H = 11;  BUMP_T = (IW - 48)/2 - 0.5;
module bumper(x, side) {
    mirror_y = side == 1;
    translate([0, mirror_y ? OW : 0, 0]) mirror([0, mirror_y ? 1 : 0, 0]) hull() {
        translate([x - BUMP_L/2, WALL - e, FLOOR - e]) cube([BUMP_L, 1, BUMP_H - 3 + e]);
        for (dx = [-BUMP_L/2 + 1, BUMP_L/2 - 1])              // rounded front and back edges
            translate([x + dx, WALL + BUMP_T - 1, FLOOR - e]) cylinder(r = 1, h = BUMP_H - 3 + e, $fn = 16);
        translate([x - BUMP_L/2, WALL - e, FLOOR + BUMP_H - e]) cube([BUMP_L, 1, e]);   // lead-in slope back to the wall
    }
}
// top supports: one pad high on each side wall at the ear (no vents there), touching the strip's flat side
// between 31 and 36.5 mm up (the strip's top edge rounds off above that). Undersides slope 45 degrees back to the wall
// so they print without supports, and they clear the USB-C cable running along the USB side below them.
TOP_X = OL - 25;  TOP_L = 12;  TOP_Z = [31, 38];
module top_support(x, side) {
    mirror_y = side == 1;
    translate([0, mirror_y ? OW : 0, 0]) mirror([0, mirror_y ? 1 : 0, 0]) hull() {
        translate([x - TOP_L/2, WALL - e, TOP_Z[0] - BUMP_T]) cube([TOP_L, 1, e]);                // underside meets the wall
        for (dx = [-TOP_L/2 + 1, TOP_L/2 - 1])                                                     // rounded front and back edges
            translate([x + dx, WALL + BUMP_T - 1, TOP_Z[0]]) cylinder(r = 1, h = TOP_Z[1] - TOP_Z[0], $fn = 16);
        translate([x - TOP_L/2, WALL - e, OH - 1.5]) cube([TOP_L, 1, e]);                            // lead-in slope back to the wall
    }
}
// cord hook on the outside of the sensor box, cord side: a peg that sticks out with a lip on the end,
// so the strip's flat cord (10 x 3.5) drops over it and can't slide off. The underside slopes 45 degrees
// back to the wall and the lip stands straight up, so it prints with no supports.
HK_X = 180;  HK_B = 9;      // along the box: center, width of the hook
HK_OUT = 16;                // how far it sticks out from the wall
HK_LIP = 3;                 // lip thickness
HK_Z = -4;                  // crook floor (top of the peg)
HK_TOP = 2;                 // top of the lip
module cord_hook() multmatrix([[0, 0, 1, HK_X - HK_B/2], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]])
    linear_extrude(HK_B) polygon([
        [0, HK_Z - HK_OUT],                      // 45-degree underside, down to the bottom of the sensor box
        [-HK_OUT, HK_Z - 4],
        [-HK_OUT, HK_TOP],                       // outer face of the lip
        [-HK_OUT + HK_LIP, HK_TOP],
        [-HK_OUT + HK_LIP, HK_Z],                // inner face of the lip
        [0, HK_Z] ]);                            // crook floor, 13 mm deep: the cord lies in here
// a notch cut down from the top edge with a round bottom
module notch_y(cx, w, depth, wallt) {      // through a wall that runs along x (cut along y)
    translate([cx - w/2, -1, OH - depth + w/2]) cube([w, wallt + 2, depth]);
    translate([cx, -1, OH - depth + w/2]) ycyl(w, wallt + 2);
}

// ---------- tray ----------
module ear2d(cx, side) {                   // ear outline seen from above (rounded outer corners)
    yo = side < 0 ? -EAR_OUT + EDGE_R : OW + EAR_OUT - EDGE_R;
    hull() {
        for (x = [cx - EAR_W/2 + EDGE_R, cx + EAR_W/2 - EDGE_R]) translate([x, yo]) circle(r = EDGE_R, $fn = 24);
        translate([cx - EAR_W/2, side < 0 ? 0 : OW - 1]) square([EAR_W, 1]);
    }
}
module ear(cx, side) {                     // side -1: y < 0, +1: y > OW
    y0 = side < 0 ? -EAR_OUT : OW;
    difference() {
        union() {
            // ear: outer corners rounded, flat underneath so the gussets fuse to it as one piece
            yo = side < 0 ? -EAR_OUT + EDGE_R : OW + EAR_OUT - EDGE_R;   // centers of the rounded outer corners
            translate([0, 0, OH - EAR_T]) hull() {
                for (x = [cx - EAR_W/2 + EDGE_R, cx + EAR_W/2 - EDGE_R]) translate([x, yo, 0]) cylinder(r = EDGE_R, h = EAR_T, $fn = 24);
                translate([cx - EAR_W/2, side < 0 ? 0 : OW - 1, 0]) cube([EAR_W, 1, EAR_T]);   // reaches 1 mm into the wall
            }
            // two 45-degree gussets under the ear, with a gap between them for the screw head and driver
            // top edge follows the ear's rounded outer corners, so no sharp tip sticks out past them
            for (gx = [cx - EAR_W/2, cx + 4]) hull() {
                translate([0, 0, OH - EAR_T - e]) linear_extrude(e) intersection() {
                    ear2d(cx, side);
                    translate([gx, -EAR_OUT - 1]) square([EAR_W/2 - 4, OW + 2*EAR_OUT + 2]);
                }
                translate([gx, side < 0 ? 0 : OW - 1, OH - EAR_T - EAR_OUT]) cube([EAR_W/2 - 4, 1, e]);   // foot, 1 mm into the wall
            }
        }
        hy = side < 0 ? -HOLE_OUT : OW + HOLE_OUT;
        translate([cx, hy, OH - EAR_T - 1]) cylinder(d = M4, h = EAR_T + 2);
        translate([cx, hy, OH - EAR_T - EAR_OUT - 1]) cylinder(d = HEAD_D, h = EAR_OUT + 1 + HEAD_H);   // counterbore (also clears the gussets)
    }
}

module gy906_board() {
    gframe() difference() {
        translate([0, -GY_W/2, 0]) cube([GY_T, GY_W, GY_H]);
        for (s = [-1, 1]) translate([-1, s*3.5, 2.5]) xcyl(2.6, GY_T + 2);            // mounting holes (bottom - board is flipped)
        for (i = [0:3]) translate([-1, 3.81 - i*2.54, GY_H - 1.6]) xcyl(1, GY_T + 2); // VIN GND SCL SDA (top)
    }
}
module gy906_cap() {
    gframe() difference() {
        translate([0, 0, CAP_C]) rotate([0, -90, 0]) cylinder(d = CAP_D, h = CAP_L);
        translate([-CAP_L - 1, 0, CAP_C]) xcyl(3.5, 3);
    }
}
// L bracket: thick base on the sensor box floor (screw from below into its post), two tilted drop-in rails for the board
module sensor_bracket() {
    yo = GY_W/2 + GY_C;                                       // rail inner face (local y)
    module rail(s) gframe() {
        translate([-1.2, s < 0 ? -yo - 2 : yo, -2.5]) cube([GY_T + GY_C + 3.2, 2, GY_H + 1]);                        // post
        translate([-1.2, s < 0 ? -yo - 2 : GY_W/2 - 0.6, -2.5]) cube([1.2, yo + 2 - GY_W/2 + 0.6, GY_H + 1]);        // front lip (clears the lens cap)
        translate([GY_T + GY_C, s < 0 ? -yo - 2 : GY_W/2 - 1, -2.5]) cube([2, yo + 2 - GY_W/2 + 1, GY_H + 1]);       // back lip
    }
    difference() {
        union() {
            translate([OL + RECESS + 0.5, OW/2 - BR_W/2, SEN_FZ]) cube([BR_L, BR_W, BR_BT]);                         // base
            for (s = [-1, 1]) {
                rail(s);
                hull() {                                                                                             // side gusset
                    gframe() translate([GY_T + GY_C + 1.9, s < 0 ? -yo - 2 : yo, -2.5]) cube([0.1, 2, GY_H * 0.8]);
                    translate([BR_SX - 4, OW/2 + (s < 0 ? -yo - 2 : yo), BR_TOP - e]) cube([0.1, 2, 0.1]);
                }
            }
            translate([BR_SX, OW/2, SEN_FZ]) cylinder(d = 9, h = 11);                                                // screw post
        }
        translate([BR_SX, OW/2, SEN_FZ - 1]) cylinder(d = BS_PILOT, h = 10);                                               // #4 pilot, 9 deep
        gframe() translate([-GY_C, -GY_W/2 - GY_C, -0.4]) cube([GY_T + 2*GY_C, GY_W + 2*GY_C, GY_H + 5]);           // board slot
        gframe() translate([-1.5, -CAP_D/2 - 0.3, 0.3]) cube([1.6, CAP_D + 0.6, GY_H + 5]);                           // lens cap clear
        gframe() translate([0.1, 0, CAP_C]) rotate([0, -90, 0]) cylinder(d = CAP_D + 1, h = CAP_L + 4);              // room under the lens cap
        translate([0, 0, SEN_FZ - 20]) cube([X_END, OW, 20]);                                                         // flat bottom
    }
}
// two pieces that lock together snug: the bracket has a tongue along the floor; the back panel drops down over it
TG_W = 14;  TG_H = 3;  TG_IN = 2;  SNUG = 0.2;     // tongue width, height, how far it goes into the panel, fit gap
module tongue() { translate([OL + RECESS + BR_L - 1, OW/2 - TG_W/2, SEN_FZ]) cube([PN_X0 + PN_C + TG_IN - (OL + RECESS + BR_L - 1), TG_W, TG_H]); }
module bracket_piece() { sensor_bracket(); tongue(); }
// back panel: slides down into the slot at the back of the sensor box; Wi-Fi board pocket on its inside; notch over the tongue
module back_panel() {
    difference() {
        translate([PN_X0 + PN_C, WALL + PN_C, SEN_FZ]) cube([PNT - 2*PN_C, IW - 2*PN_C, OH - SEN_FZ]);
        translate([PN_X0 + PN_C - 1, OW/2 - TG_W/2 - SNUG, SEN_FZ - 1]) cube([TG_IN + SNUG + 1, TG_W + 2*SNUG, TG_H + SNUG + 1]);
    }
    xiao_holder();
}
module xiao_holder() {                     // drop-in pocket on the back wall: side posts + a short front lip at the bottom
    c = GY_C;  d = XB_T + c + 1.5;
    for (s = [-1, 1]) translate([XW_X - d, XB_Y + s*(XB_W/2 + c) + (s < 0 ? -2 : 0), XB_Z0 - 2]) cube([d + e, 2, XB_L + 2]);   // side posts
    translate([XW_X - d, XB_Y - XB_W/2 - c - 2, XB_Z0 - 2]) cube([d + e, XB_W + 2*c + 4, 2]);                              // ledge
    translate([XW_X - d, XB_Y - XB_W/2 - c - 2, XB_Z0 - 2]) cube([1.5, XB_W + 2*c + 4, 3.5]);                              // front lip
}
// Seeed XIAO ESP32-C3, modeled in its own frame (x across 0..17.8, y along 0..21 with USB-C at y = 21, z up off the back),
// then stood on the back panel: back of the board on the panel, parts facing into the box, USB-C up.
module xframe() { multmatrix([[0, 0, -1, XW_X], [1, 0, 0, XB_Y - XB_W/2], [0, 1, 0, XB_Z0], [0, 0, 0, 1]]) children(); }
UFL = [14.3, 3.4];                                          // U.FL antenna socket, bottom corner (left, looking at the parts)
module xiao_pcb() xframe() difference() {                   // black board, castellated half-holes on the long edges
    hull() for (cx = [0.6, XB_W - 0.6], cy = [0.6, XB_L - 0.6]) translate([cx, cy, 0]) cylinder(r = 0.6, h = XB_T, $fn = 16);
    for (sx = [0, XB_W], n = [0:6]) translate([sx, XB_L/2 + 7.62 - n*2.54, -1]) cylinder(d = 1.0, h = XB_T + 2, $fn = 16);
}
module xiao_gold() xframe() for (sx = [0, XB_W], n = [0:6], z = [XB_T, -0.03]) translate([sx, XB_L/2 + 7.62 - n*2.54, z]) difference() {
    translate([sx == 0 ? 0 : -1.6, -0.75, 0]) cube([1.6, 1.5, 0.03]);                       // gold pad, both faces
    translate([0, 0, -1]) cylinder(d = 1.0, h = 2, $fn = 16);
}
module xiao_metal() xframe() {
    translate([XB_W/2 - 6.25, 5.0, XB_T]) difference() {                                        // ESP32-C3 shield can
        cube([12.5, 9.7, 2.3]);
        translate([0.6, 0.6, 2.3 - 0.05]) cube([11.3, 8.5, 0.1]);                                // pressed lid edge
    }
    translate([XB_W/2, XB_L + 1.3 - 7.35, XB_T]) hull() for (sx = [-4.47 + 1.58, 4.47 - 1.58])  // USB-C socket, overhangs the end
        translate([sx, 0, 1.58]) rotate([-90, 0, 0]) cylinder(r = 1.58, h = 7.35, $fn = 24);
    translate([UFL[0] - 1.5, UFL[1] - 1.5, XB_T]) cube([3, 3, 0.5]);                            // U.FL socket base
    translate([UFL[0], UFL[1], XB_T]) difference() { cylinder(d = 2, h = 1.25, $fn = 24); cylinder(d = 1.3, h = 2, $fn = 24); }
}
module xiao_parts() xframe() {
    translate([XB_W/2, XB_L + 1.3 - 0.3, XB_T + 1.58]) rotate([-90, 0, 0]) hull()               // dark opening of the USB-C
        for (sx = [-3.4, 3.4]) translate([sx, 0, 0]) cylinder(r = 0.85, h = 0.4, $fn = 16);
    for (bx = [1.4, XB_W - 4.4]) translate([bx, XB_L - 4.8, XB_T]) {                            // BOOT (left) and RESET buttons
        cube([3, 2.2, 0.8]);
        translate([1.5, 1.1, 0.8]) cylinder(d = 1.2, h = 0.5, $fn = 16);
    }
    translate([XB_W - 1.9, XB_L - 7.0, XB_T]) cube([1, 0.6, 0.4]);                            // charge LED
}
module xiao_board() { xiao_pcb(); xiao_metal(); xiao_parts(); xiao_gold(); }
module tube(pts, d) { for (i = [0:len(pts) - 2]) hull() { translate(pts[i]) sphere(d = d, $fn = 16); translate(pts[i + 1]) sphere(d = d, $fn = 16); } }
// wire runs, sensor pin -> XIAO pad
function wire_path(i, pad) = [gypin(i), gypin(i) + [2, 0, 2], [XW_X - 6, gypin(i)[1], WIRE_Z], [XW_X - 6, pad[1], WIRE_Z], [XW_X - 6, pad[1], pad[2]], pad];
WIRES = [ xpad(1, 2),      // VIN -> 3V3
          xpad(1, 1),      // GND -> GND
          xpad(-1, 5),     // SCL -> D5 (GPIO7)
          xpad(-1, 4) ];   // SDA -> D4 (GPIO6)
module wire(i) { tube(wire_path(i, WIRES[i]), WIRE_D); }
module antenna() {
    translate([OL + 23, OW - 2 - ANT_W, -SEN_DROP - 0.3]) cube([ANT_H, ANT_W, 0.3]);       // flat antenna stuck under the sensor box floor
    tube([[XW_X - XB_T - 1.6, XB_Y - XB_W/2 + UFL[0], XB_Z0 + UFL[1]], [XW_X - 4, XB_Y - XB_W/2 + UFL[0], XB_Z0 + UFL[1]], [XW_X - 4, XB_Y + 8, XB_Z0 - 6], [XW_X - 2.5, ANT_Y, SEN_FZ + 2],
          [XW_X - 2.5, ANT_Y, -SEN_DROP - 1.2], [OL + 30, ANT_Y, -SEN_DROP - 0.8]], 1.1);   // coax from the U.FL plug, down through the floor slot
}

// solder-point labels: on the sensor board's back above its pins, and on the back panel beside each XIAO pad
LBL = ["VIN", "GND", "SCL", "SDA"];
XLBL = [[1, 2, "3V3"], [1, 1, "GND"], [-1, 5, "D5"], [-1, 4, "D4"]];
module labels() {
    for (i = [0:3]) gframe() translate([GY_T - e, 3.81 - i*2.54, GY_H - 7.5]) rotate([90, 0, 90]) rotate([0, 0, 90])
        linear_extrude(0.25) text(LBL[i], size = 1.1, halign = "left", valign = "center", font = "Liberation Sans:style=Bold");
    for (l = XLBL) translate([XW_X + e, XB_Y - l[0]*11.5, xpad(l[0], l[1])[2]]) rotate([90, 0, -90])     // on the back wall beside each pad
        linear_extrude(0.3) text(l[2], size = 1.3, halign = l[0] < 0 ? "right" : "left", valign = "center", font = "Liberation Sans:style=Bold");
}

module sensor_box_extras() {               // panel slot (ribs in front, lips behind) + 2 ridges that hold the bracket top
    for (x0 = [PN_X0 - RIB, X_END - RIB]) {
        for (y0 = [WALL - e, OW - WALL - RIB + e]) translate([x0, y0, SEN_FZ - e]) cube([RIB, RIB, OH - SEN_FZ + e]);
        if (x0 == X_END - RIB) difference() {     // floor lip at the back only (the bracket tongue crosses the front), gap for the antenna lead
            translate([x0, WALL - e, SEN_FZ - e]) cube([RIB, IW + 2*e, RIB]);
            translate([x0 - 1, ANT_Y - 1.5, SEN_FZ - 1]) cube([RIB + 2, 3, RIB + 2]);
        }
    }
    yo = GY_W/2 + GY_C + 2 + 0.3;                 // just outside the bracket rails
    for (s = [-1, 1]) translate([OL - e, OW/2 + (s < 0 ? -yo - 2 : yo), 0]) hull() {   // underside slopes 45 degrees back to the wall: prints without support
        translate([0, 0, -13]) cube([e, 2, 15]);
        translate([0, 0, 1]) cube([14, 2, 1]);
    }
}

// a corner block that carries one front-panel screw and its nut: rounded free edge, sloped underneath into the wall
// (prints without support) and a rib behind it along the wall for strength
BLK_W = 12;  BLK_Z0 = 31.5;                    // block width out from the wall, bottom of its square part
module screw_block(s) {                       // s = -1: wall at y = 0, +1: wall at y = OW
    wy = s < 0 ? WALL - e : OW - WALL + e;    // inside face of the wall
    module plan(w) hull() {                   // footprint: square on the wall side, rounded on the free side
        translate([BR_X0, s < 0 ? wy : wy - w]) square([BR_T, w - EDGE_R + e]);
        translate([BR_X0 + EDGE_R, wy - s*(w - EDGE_R)]) circle(r = EDGE_R, $fn = 24);
        translate([BR_X0 + BR_T - EDGE_R, wy - s*(w - EDGE_R)]) circle(r = EDGE_R, $fn = 24);
    }
    hull() {
        translate([0, 0, BLK_Z0]) linear_extrude(OH - BLK_Z0) plan(BLK_W);
        translate([BR_X0, s < 0 ? wy : wy - 1, BLK_Z0 - BLK_W + 1]) cube([BR_T, 1, e]);   // 45-degree slope down into the wall
    }
    hull() {                                  // rib behind the block, along the wall
        translate([BR_X0 + BR_T - e, s < 0 ? wy : wy - 2.5, OH - e]) cube([8, 2.5, e]);
        translate([BR_X0 + BR_T - e, s < 0 ? wy : wy - 2.5, OH - 9]) cube([e, 2.5, 9]);
    }
}
// floor finger hole outline: open at the front edge, rounded inside corners at the back, rounded where it meets the front
FINGER_R = 4;
module finger_shape() {
    y0 = OW/2 - FINGER_W/2;  y1 = OW/2 + FINGER_W/2;
    hull() {
        translate([-1, y0]) square([1, FINGER_W]);
        for (y = [y0 + FINGER_R, y1 - FINGER_R]) translate([FINGER_L - FINGER_R, y]) circle(r = FINGER_R, $fn = 32);
    }
    for (y = [y0, y1]) translate([0, y]) difference() {   // round off the two floor corners at the opening
        translate([-1, (y == y0 ? -EDGE_R : 0)]) square([EDGE_R + 1, EDGE_R]);
        translate([EDGE_R, y == y0 ? -EDGE_R : EDGE_R]) circle(r = EDGE_R, $fn = 24);
    }
}

module tray() {
    sensor_box_extras();
    difference() {
        union() {
            difference() {
                rbox([0, 0, 0], [OL + 10, OW, OH]);   // runs 10 mm into the sensor box so the side walls flow into it with no seam
                translate([-1, WALL, FLOOR]) cube([OL - WALL + 1, IW, IH + 1]);      // open top and open front (panel goes there)
            }
            // front screw blocks: one reinforced block in each top corner behind the panel (no crossbar)
            for (s = [-1, 1]) screw_block(s);
            // strip brace: wall to wall above the Apple cube, just in front of the strip
            translate([SB_X0, WALL - e, SB_Z0]) cube([SB_X1 - SB_X0, IW + 2*e, OH - SB_Z0]);
            for (cx = EAR_X, s = [-1, 1]) ear(cx, s);
            for (cx = PIN_X, s = [-1, 1]) translate([cx, s < 0 ? -PIN_OUT : OW + PIN_OUT, OH - e]) {   // guide pins: find the plate's holes so the screws line up
                cylinder(d = PIN_D, h = PIN_H/2 + e, $fn = 32);
                translate([0, 0, PIN_H/2]) cylinder(d1 = PIN_D, d2 = PIN_D - 1.6, h = PIN_H/2, $fn = 32);
            }
            for (x = BUMP_X, side = [0, 1]) bumper(x, side);   // keep the strip from sliding side to side
            for (side = [0, 1]) top_support(TOP_X, side);       // upper pair, at the ear
            rbox([OL - WALL, 0, -SEN_DROP], [SEN_L + WALL, OW, OH + SEN_DROP]);   // sensor box
            cord_hook();                          // cord hook on the outside, cord side
        }
        // sensor box: open top and open back (the panel closes it), hollow down to its floor
        translate([OL, WALL, SEN_FZ]) cube([SEN_L + 1, IW, OH - SEN_FZ + 1]);
        // window along the tilted lens axis
        translate(TIP) rotate([0, -TILT, 0]) rotate([0, -90, 0]) translate([0, 0, -6]) cylinder(d = SEN_WIN, h = WALL + 12);   // starts well inside so the tilted hole clears the inner face all round
        // bracket screw: through the floor, head flush in a counterbore from below
        translate([BR_SX, OW/2, -SEN_DROP - 1]) cylinder(d = BS_D, h = SEN_FL + 2);
        translate([BR_SX, OW/2, -SEN_DROP - 1]) cylinder(d = BS_HD, h = BS_HH + 1);
        // antenna lead slot through the floor, open at the back so it drops in with the panel
        translate([XW_X - 6, ANT_Y - 1.5, -SEN_DROP - 1]) cube([X_END - XW_X + 7, 3, SEN_FL + RIB + 2]);
        // finger hole (open at the front, rounded corners) + tab holes in the floor
        translate([0, 0, -1]) linear_extrude(FLOOR + 2) finger_shape();
        for (ty = TAB_Y) translate([(PT - TAB_D)/2 - TAB_C, ty - TAB_W/2 - TAB_C, -1]) cube([TAB_D + 2*TAB_C, TAB_W + 2*TAB_C, FLOOR + 2]);
        // front brace: screw holes (along x) and drop-in nut slots from the top
        for (sy = SCREW_Y) {
            translate([BR_X0 - 1, sy, SCREW_Z]) xcyl(M4, BR_T + 2);
            translate([NUT_X0, sy - NUT_S/2, SCREW_Z - NUT_S/2]) cube([NUT_H, NUT_S, OH]);   // square nut drops in from the top
        }
        // power strip vents, mirrored on both side walls
        for (x = VENT_X, side = [0, 1])
            hull() for (z = [VENT_Z[0] + VENT_W/2, VENT_Z[1] - VENT_W/2])
                translate([x, side == 0 ? -1 : OW - WALL - 1, z]) ycyl(VENT_W, WALL + 2);
        // cord notch (cord side) and back cable slot (USB-side corner)
        notch_y(CORD_X, CORD_W, CORD_D, WALL);
        translate([OL - WALL - 1, CAB_Y - CAB_W/2, OH - CAB_D + CAB_W/2]) cube([WALL + 2, CAB_W, CAB_D]);
        translate([OL - WALL - 1, CAB_Y, OH - CAB_D + CAB_W/2]) xcyl(CAB_W, WALL + 2);
    }
}

// ---------- front panel ----------
module front() {
    y0 = WALL + PC;  w = OW - 2*(WALL + PC);
    difference() {
        union() {
            translate([0, y0, FLOOR]) cube([PT, w, OH - FLOOR]);
            for (ty = TAB_Y) translate([(PT - TAB_D)/2, ty - TAB_W/2, FLOOR - TAB_H]) cube([TAB_D, TAB_W, TAB_H + e]);
        }
        // USB-C opening: rounded top corners, rounded where it meets the bottom edge, 1 mm rounded-off lip on both faces
        slot_x(-1, PT + 2, 0);
        hull() { slot_x(-e, e, SLOT_CH, false); slot_x(SLOT_CH, e, 0, false); }   // front face lip
        hull() { slot_x(PT - e, e, SLOT_CH, false); slot_x(PT - SLOT_CH, e, 0, false); }   // back face lip
        for (sy = SCREW_Y) {
            translate([-1, sy, SCREW_Z]) xcyl(M4, PT + 2);
            translate([-1, sy, SCREW_Z]) xcyl(HEAD_D, PANEL_HEAD_H + 1);      // counterbore, head flush with the face
        }
        // 2 vents near the top, side by side at the same height, mirrored about the center, between the screws
        for (s = [-1, 1]) hull() for (dy = [PV_GAP/2 + PV_H/2, PV_GAP/2 + PV_L - PV_H/2])
            translate([-1, OW/2 + s*dy, PV_Z]) xcyl(PV_H, PT + 2);
    }
}
SLOT_R = 3;  SLOT_CH = 1;                       // USB-C opening: corner radius, edge lip
module slot2d(o, legs = true) {                              // opening outline in the panel face (u across, v up), grown by o
    y0 = OW/2 - SLOT_W/2;  y1 = OW/2 + SLOT_W/2;
    hull() {
        translate([y0 - o, FLOOR - 5]) square([SLOT_W + 2*o, 1]);
        for (u = [y0 + SLOT_R, y1 - SLOT_R]) translate([u, SLOT_H - SLOT_R]) circle(r = SLOT_R + o, $fn = 32);
    }
    if (legs) for (u = [y0, y1]) difference() {        // round the two bottom corners of the panel at the opening
        translate([u == y0 ? u - EDGE_R : u, FLOOR - 1]) square([EDGE_R, EDGE_R + 1]);
        translate([u == y0 ? u - EDGE_R : u + EDGE_R, FLOOR + EDGE_R]) circle(r = EDGE_R, $fn = 24);
    }
}
module slot_x(x0, len, o, legs = true) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(len) slot2d(o, legs);
PV_H = 4;  PV_L = 13;  PV_GAP = 6;              // front panel top vents: height, length, gap between them at the center
PV_Z = (SLOT_H + BR_Z0) / 2;                    // centered between the top of the USB-C slot and the brace behind the panel

// ---------- plate (printed table side up; z = 0 is the face the tray screws to; table screw heads sit flush in it) ----------
module plate() {
    difference() {
        hull() for (x = [PLATE_R, X_END - PLATE_R], y = [-PLATE_Y + PLATE_R, OW + PLATE_Y - PLATE_R])   // rounded corners, runs over the sensor box too
            translate([x, y, 0]) cylinder(r = PLATE_R, h = PLATE_T, $fn = 64);
        for (cx = EAR_X, hy = [-HOLE_OUT, OW + HOLE_OUT]) {
            translate([cx, hy, -1]) cylinder(d = M4, h = PLATE_T + 2);
            translate([cx - NUT_S/2, hy - NUT_S/2, PLATE_T - NUT_H]) cube([NUT_S, NUT_S, NUT_H + 1]);     // M4 square nut pocket, table side
        }
        for (cx = PIN_X, hy = [-PIN_OUT, OW + PIN_OUT]) translate([cx, hy, -1]) cylinder(d = PIN_D + PIN_C, h = PIN_H + 0.6 + 1, $fn = 32);   // blind holes for the guide pins
        for (p = WOOD_XY) {
            translate([p[0], p[1], -1]) cylinder(d = WOOD, h = PLATE_T + 2);
            translate([p[0], p[1], -1]) cylinder(d = WOOD_HD, h = WOOD_HH + 1);                       // flat-bottom recess for the round head, tray side
        }
    }
}

if (part == 1) tray();
else if (part == 2) plate();
else if (part == 3) front();
else if (part == 4) gy906_board();            // reference only (not printed)
else if (part == 5) gy906_cap();
else if (part == 6) xiao_pcb();               // reference only: XIAO board (black)
else if (part == 15) xiao_metal();            // XIAO shield can, USB-C socket, U.FL (silver)
else if (part == 16) xiao_gold();             // XIAO pads (gold)
else if (part == 17) xiao_parts();            // XIAO buttons, LED, USB opening (dark)
else if (part == 7) antenna();
else if (part >= 8 && part <= 11) wire(part - 8);   // 8 VIN, 9 GND, 10 SCL, 11 SDA
else if (part == 12) labels();
else if (part == 13) bracket_piece();         // printed: heat sensor bracket (tongue locks into the back panel)
else if (part == 14) back_panel();            // printed: back panel with the Wi-Fi board pocket, drops over the tongue
else { tray(); front(); translate([0, 0, OH + 10]) plate(); }
