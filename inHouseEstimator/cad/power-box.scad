// Player Tracker seat module, part 1: the power box. OpenSCAD source (mm).
// Render one part:  openscad -D part=1 -o power-box-tray.stl power-box.scad   (1 tray, 2 plate, 3 front, 0 all)
// x = length (0 = front, the Apple cube end), y = width, z = up. Sizes from Israel's cardboard mock-up (1/4 in grid).
//
// How it goes together: the plate screws to the underside of the table (4 x #6 pan-head wood screws) with 4 M3 nuts
// in its hex pockets, trapped against the wood. The tray hangs open-side-up against the plate and 4 M3 x 10 Phillips
// pan-head screws go up through its ears into those nuts. The front panel drops in (2 bottom tabs into the floor) and
// 2 M3 x 10 screws go through its top corners and the front brace into M3 nuts dropped in the brace's slots.
// Every screw head sits flush in a counterbore.

part = 1;
$fn = 48;
e = 0.01;

// ---------- sizes ----------
WALL = 2.5;  FLOOR = 2.5;
IL = 158;  IW = 55;  IH = 40;                 // inside
OL = IL + 2*WALL;  OW = IW + 2*WALL;  OH = FLOOR + IH;

M3 = 3.4;                                     // M3 clearance hole
HEAD_D = 6.2;  HEAD_H = 2.6;                  // counterbore for M3 pan heads (5.5 x 2.4)
NUT_AF = 5.7;  NUT_H = 2.6;                   // M3 nut pocket: across flats (5.5 + clearance), depth

// front panel
PT = 5;  PC = 0.25;                           // thickness, side clearance
SLOT_W = 26;  SLOT_H = 28;                    // USB-C slot up from the bottom, centered
TAB_W = 6;  TAB_D = 2;  TAB_H = 3;  TAB_C = 0.2;
TAB_Y = [WALL + PC + 4.5, OW - WALL - PC - 4.5];
FINGER_W = 28;  FINGER_L = 25;                // finger hole in the floor under the slot
SCREW_Z = OH - 5;
SCREW_Y = [WALL + 5, OW - WALL - 5];      // far enough in that the counterbores stay inside the panel

// braces
BR_X0 = PT + 0.2;  BR_T = 6;  BR_Z0 = 32;     // front brace (panel screws + nuts)
NUT_X0 = BR_X0 + 1.7;
CUBE_L = 41.5;
SB_X1 = PT + 1 + CUBE_L - 0.2;  SB_X0 = SB_X1 - 6;  SB_Z0 = FLOOR + 27 + 1.5;   // strip brace, above the Apple cube

// openings
CORD_X = 108;  CORD_W = 12;  CORD_D = 16;     // flat-cord notch, cord side (y = 0), from the top
CAB_Y = OW - WALL - 3.5;  CAB_W = 5;  CAB_D = 21;   // back drop-in slot for the USB-C cable, USB-side corner

// sensor (laser) box: on the back end, same width, hangs below the floor so the sensor sees the player under the tray
SEN_L = 38;  SEN_DROP = 19;                  // length past the back, drop below the floor
// GY-906 (MLX90614) IR heat sensor board: drops in from the top, lens pokes out a round window facing the player
GY_W = 11.5;  GY_H = 16.5;  GY_T = 1.6;       // board
CAP_D = 10;  CAP_L = 8;  CAP_UP = 1.5;        // black lens cap: diameter, length, how far above board center
GY_C = 0.3;                                   // slide clearance
GY_Z0 = FLOOR - SEN_DROP;                     // board stands on the sensor box floor
CAP_Z = GY_Z0 + GY_H/2 + CAP_UP;              // lens center height
SEN_WIN = CAP_D + 0.4;                        // round window
// Seeed XIAO ESP32-C3 Wi-Fi board: stands on the sensor box back wall, USB-C up, toward the cord side
XB_L = 21;  XB_W = 17.8;  XB_T = 1.2;         // board (long side runs up)
XW_X = OL + SEN_L - WALL;                     // inside face of the back wall (board's back sits on it)
XB_Y = 20;  XB_Z0 = -1;                       // board center across, bottom edge height
XB_ZC = XB_Z0 + XB_L/2;
// pads, USB end up: row D0..D6 (side -1, toward the cable slot) and row 5V, GND, 3V3, D10, D9, D8, D7 (side +1)
function xpad(side, n) = [XW_X - XB_T, XB_Y - side*7.62, XB_ZC + 7.62 - n*2.54];
function gypin(i) = [OL + GY_T, OW/2 - 3.81 + i*2.54, GY_Z0 + 1.6];   // VIN GND SCL SDA (back of the sensor board)
WIRE_D = 1.3;  WIRE_Z = GY_Z0 + 6.5;           // wire thickness, height the wires run at
ANT_W = 22;  ANT_H = 10;                      // flat antenna, stuck inside the sensor box back wall

// ears + plate
EAR_X = [25, OL - 25];  EAR_OUT = 12;  EAR_W = 16;  EAR_T = 7;  HOLE_OUT = 8.7;
PLATE_T = 6;
WOOD = 4.2;  WOOD_HEAD = 8.6;  WOOD_CB = 3;
WOOD_XY = [[12, OW/2 - 15], [12, OW/2 + 15], [OL - 12, OW/2 - 15], [OL - 12, OW/2 + 15]];

// ---------- helpers ----------
module hexagon(af, h) { cylinder(d = af / cos(30), h = h, $fn = 6); }
module ycyl(d, l) { rotate([-90, 0, 0]) cylinder(d = d, h = l); }
module xcyl(d, l) { rotate([0, 90, 0]) cylinder(d = d, h = l); }
// a notch cut down from the top edge with a round bottom
module notch_y(cx, w, depth, wallt) {      // through a wall that runs along x (cut along y)
    translate([cx - w/2, -1, OH - depth + w/2]) cube([w, wallt + 2, depth]);
    translate([cx, -1, OH - depth + w/2]) ycyl(w, wallt + 2);
}

// ---------- tray ----------
module ear(cx, side) {                     // side -1: y < 0, +1: y > OW
    y0 = side < 0 ? -EAR_OUT : OW;
    difference() {
        union() {
            translate([cx - EAR_W/2, y0, OH - EAR_T]) cube([EAR_W, EAR_OUT, EAR_T]);
            // two 45-degree gussets under the ear, with a gap between them for the screw head and driver
            for (gx = [cx - EAR_W/2, cx + 4])
                translate([gx, side < 0 ? 0 : OW, OH - EAR_T])
                    rotate([0, 90, 0]) linear_extrude(EAR_W/2 - 4)
                        polygon(side < 0 ? [[0, 0], [EAR_OUT, 0], [0, -EAR_OUT]] : [[0, 0], [EAR_OUT, 0], [0, EAR_OUT]]);
        }
        hy = side < 0 ? -HOLE_OUT : OW + HOLE_OUT;
        translate([cx, hy, OH - EAR_T - 1]) cylinder(d = M3, h = EAR_T + 2);
        translate([cx, hy, OH - EAR_T - EAR_OUT - 1]) cylinder(d = HEAD_D, h = EAR_OUT + 1 + HEAD_H);   // counterbore (also clears the gussets)
    }
}

module sensor_guides() {                   // two drop-in channels that hold the board edges against the front wall
    for (s = [-1, 1]) {
        yi = OW/2 + s*(GY_W/2 + GY_C);  yo = yi + s*2;  yl = OW/2 + s*(GY_W/2 - 1.2);
        translate([OL - e, min(yi, yo), GY_Z0]) cube([GY_T + GY_C + 1.5 + e, 2, 22]);                      // side post
        translate([OL + GY_T + GY_C, min(yl, yo), GY_Z0]) cube([1.5, abs(yo - yl), 22]);                  // back lip
    }
}
module gy906_board() {
    difference() {
        translate([OL, OW/2 - GY_W/2, GY_Z0]) cube([GY_T, GY_W, GY_H]);
        for (s = [-1, 1]) translate([OL - 1, OW/2 + s*3.5, GY_Z0 + GY_H - 2.5]) xcyl(2.6, GY_T + 2);     // mounting holes
        for (i = [0:3]) translate([OL - 1, OW/2 - 3.81 + i*2.54, GY_Z0 + 1.6]) xcyl(1, GY_T + 2);       // VIN GND SCL SDA
    }
}
module gy906_cap() {
    difference() {
        translate([OL, OW/2, CAP_Z]) rotate([0, -90, 0]) cylinder(d = CAP_D, h = CAP_L);
        translate([OL - CAP_L - 1, OW/2, CAP_Z]) xcyl(3.5, 3);
    }
}

module xiao_holder() {                     // drop-in pocket on the back wall: side posts + a short front lip at the bottom
    c = GY_C;  d = XB_T + c + 1.5;
    for (s = [-1, 1]) translate([XW_X - d, XB_Y + s*(XB_W/2 + c) + (s < 0 ? -2 : 0), XB_Z0 - 2]) cube([d + e, 2, XB_L + 2]);   // side posts
    translate([XW_X - d, XB_Y - XB_W/2 - c - 2, XB_Z0 - 2]) cube([d + e, XB_W + 2*c + 4, 2]);                              // ledge
    translate([XW_X - d, XB_Y - XB_W/2 - c - 2, XB_Z0 - 2]) cube([1.5, XB_W + 2*c + 4, 4]);                                // front lip
}
module xiao_board() {
    translate([XW_X - XB_T, XB_Y - XB_W/2, XB_Z0]) difference() {
        cube([XB_T, XB_W, XB_L]);
        for (sy = [0, XB_W], n = [0:6]) translate([-1, sy, XB_L/2 + 7.62 - n*2.54]) xcyl(1.2, 3);   // castellated pads
    }
    translate([XW_X - XB_T - 2.5 + e, XB_Y - 6, XB_ZC - 6.5]) cube([2.5, 12, 10]);                // shield can
    translate([XW_X - XB_T - 3.2 + e, XB_Y - 4.5, XB_Z0 + XB_L - 6.3]) cube([3.2, 9, 7.3]);       // USB-C socket, opening up
}
module tube(pts, d) { for (i = [0:len(pts) - 2]) hull() { translate(pts[i]) sphere(d = d, $fn = 16); translate(pts[i + 1]) sphere(d = d, $fn = 16); } }
// wire runs, sensor pin -> XIAO pad
function wire_path(i, pad) = [gypin(i), [OL + 5, gypin(i)[1], WIRE_Z], [XW_X - 6, gypin(i)[1], WIRE_Z], [XW_X - 6, pad[1], WIRE_Z], [XW_X - 6, pad[1], pad[2]], pad];
WIRES = [ xpad(1, 2),      // VIN -> 3V3
          xpad(1, 1),      // GND -> GND
          xpad(-1, 5),     // SCL -> D5 (GPIO7)
          xpad(-1, 4) ];   // SDA -> D4 (GPIO6)
module wire(i) { tube(wire_path(i, WIRES[i]), WIRE_D); }
module antenna() {
    translate([XW_X - 0.3, 31, -13]) cube([0.3, ANT_W, ANT_H]);                             // flat antenna on the back wall, below the labels
    tube([[XW_X - XB_T - 0.8, XB_Y + 4, XB_Z0 + 3], [XW_X - 3, XB_Y + 4, XB_Z0 - 4], [XW_X - 2, 34, -6], [XW_X - 0.8, 36, -8]], 1.1);   // coax from the U.FL plug
}

// solder-point labels: on the sensor board's back above its pins, and on the floor beside each XIAO pad
LBL = ["VIN", "GND", "SCL", "SDA"];
XLBL = [[1, 2, "3V3"], [1, 1, "GND"], [-1, 5, "D5"], [-1, 4, "D4"]];
module labels() {
    for (i = [0:3]) translate([OL + GY_T - e, gypin(i)[1], GY_Z0 + 8]) rotate([90, 0, 90]) rotate([0, 0, 90])
        linear_extrude(0.25) text(LBL[i], size = 1.1, halign = "left", valign = "center", font = "Liberation Sans:style=Bold");
    for (l = XLBL) translate([XW_X + e, XB_Y - l[0]*11.5, xpad(l[0], l[1])[2]]) rotate([90, 0, -90])     // on the back wall beside each pad
        linear_extrude(0.3) text(l[2], size = 1.3, halign = l[0] < 0 ? "right" : "left", valign = "center", font = "Liberation Sans:style=Bold");
}

module tray() {
    sensor_guides();
    xiao_holder();
    difference() {
        union() {
            difference() {
                cube([OL, OW, OH]);
                translate([-1, WALL, FLOOR]) cube([OL - WALL + 1, IW, IH + 1]);      // open top and open front (panel goes there)
            }
            // front brace: wall to wall behind the panel
            translate([BR_X0, WALL - e, BR_Z0]) cube([BR_T, IW + 2*e, OH - BR_Z0]);
            // strip brace: wall to wall above the Apple cube, just in front of the strip
            translate([SB_X0, WALL - e, SB_Z0]) cube([SB_X1 - SB_X0, IW + 2*e, OH - SB_Z0]);
            for (cx = EAR_X, s = [-1, 1]) ear(cx, s);
            translate([OL - WALL, 0, -SEN_DROP]) cube([SEN_L + WALL, OW, OH + SEN_DROP]);   // sensor box
        }
        // sensor box: open top, hollow down to its own floor, window in the face below the tray floor
        translate([OL, WALL, -SEN_DROP + FLOOR]) cube([SEN_L - WALL, IW, OH + SEN_DROP]);
        translate([OL - WALL - 1, OW/2, CAP_Z]) xcyl(SEN_WIN, WALL + 2);
        // back cable slot carries on through the sensor box's back wall
        translate([OL + SEN_L - WALL - 1, CAB_Y - CAB_W/2, OH - CAB_D + CAB_W/2]) cube([WALL + 2, CAB_W, CAB_D]);
        translate([OL + SEN_L - WALL - 1, CAB_Y, OH - CAB_D + CAB_W/2]) xcyl(CAB_W, WALL + 2);
        // finger hole + tab holes in the floor
        translate([-1, OW/2 - FINGER_W/2, -1]) cube([FINGER_L + 1, FINGER_W, FLOOR + 2]);
        for (ty = TAB_Y) translate([(PT - TAB_D)/2 - TAB_C, ty - TAB_W/2 - TAB_C, -1]) cube([TAB_D + 2*TAB_C, TAB_W + 2*TAB_C, FLOOR + 2]);
        // front brace: screw holes (along x) and drop-in nut slots from the top
        for (sy = SCREW_Y) {
            translate([BR_X0 - 1, sy, SCREW_Z]) xcyl(M3, BR_T + 2);
            translate([NUT_X0, sy - NUT_AF/2, SCREW_Z - NUT_AF/(2*cos(30))]) cube([NUT_H, NUT_AF, OH]);
        }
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
        translate([-1, OW/2 - SLOT_W/2, FLOOR - 1]) cube([PT + 2, SLOT_W, SLOT_H - FLOOR + 1]);
        for (sy = SCREW_Y) {
            translate([-1, sy, SCREW_Z]) xcyl(M3, PT + 2);
            translate([-1, sy, SCREW_Z]) xcyl(HEAD_D, HEAD_H + 1);      // counterbore, head flush with the face
        }
    }
}

// ---------- plate (printed table side up; z = 0 is the face the tray screws to) ----------
module plate() {
    difference() {
        translate([0, -EAR_OUT, 0]) cube([OL + SEN_L, OW + 2*EAR_OUT, PLATE_T]);   // runs over the sensor box too
        for (cx = EAR_X, hy = [-HOLE_OUT, OW + HOLE_OUT]) {
            translate([cx, hy, -1]) cylinder(d = M3, h = PLATE_T + 2);
            translate([cx, hy, PLATE_T - NUT_H]) rotate([0, 0, 30]) hexagon(NUT_AF, NUT_H + 1);
        }
        for (p = WOOD_XY) {
            translate([p[0], p[1], -1]) cylinder(d = WOOD, h = PLATE_T + 2);
            translate([p[0], p[1], -1]) cylinder(d = WOOD_HEAD, h = WOOD_CB + 1);
        }
    }
}

if (part == 1) tray();
else if (part == 2) plate();
else if (part == 3) front();
else if (part == 4) gy906_board();            // reference only (not printed)
else if (part == 5) gy906_cap();
else if (part == 6) xiao_board();             // reference only
else if (part == 7) antenna();
else if (part >= 8 && part <= 11) wire(part - 8);   // 8 VIN, 9 GND, 10 SCL, 11 SDA
else if (part == 12) labels();
else { tray(); front(); translate([0, 0, OH + 10]) plate(); }
