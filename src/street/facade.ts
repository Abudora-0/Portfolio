import * as THREE from "three";
import { Kit, Shade, random } from "./kit";

/** Pointed arch standing on y = 0, centred on x = 0. */
export function archShape(w: number, h: number, rise = w * 0.62) {
  const s = new THREE.Shape();
  const r = w / 2;
  const spring = h - rise;
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, spring);
  s.bezierCurveTo(r, spring + rise * 0.62, r * 0.5, spring + rise * 0.8, 0, h);
  s.bezierCurveTo(-r * 0.5, spring + rise * 0.8, -r, spring + rise * 0.62, -r, spring);
  s.closePath();
  return s;
}

export type Upper = "jharokha" | "louvres" | "balcony" | "arches";

export interface FacadeColors {
  wall: string;
  trim: string;
  wood: string;
}

const PANE = ["#2c3b4f", "#34465c", "#27364a"];
const STAINED = ["#1c6f8f", "#c9962e", "#a83232", "#2f7d57"];
const LAUNDRY = ["#e8e2d2", "#c2246f", "#2b6fd1", "#f0b32c", "#4f9d86", "#d2502f"];
const POTS = ["#b5563a", "#c8643f", "#2f6d9e"];

function archWindow(solid: Kit, panes: Kit, x: number, y: number, w: number, h: number, frame: string, glass: string, z = 0) {
  solid.slab(archShape(w + 0.22, h + 0.18), 0.09, x, y - 0.05, z, frame);
  panes.slab(archShape(w, h), 0.03, x, y, z + 0.08, glass, [0, 0, 0], 6);
  solid.box(0.04, h * 0.98, 0.03, x, y, z + 0.11, frame);
  solid.box(w, 0.05, 0.03, x, y + h * 0.56, z + 0.11, frame);
  solid.box(w + 0.34, 0.08, 0.2, x, y - 0.1, z + 0.08, frame);
}

function airConditioner(solid: Kit, x: number, y: number, z: number) {
  solid.box(0.78, 0.52, 0.34, x, y, z + 0.2, "#d8d3c6");
  solid.cyl(0.19, 0.03, x + 0.14, y + 0.245, z + 0.375, "#6d6a64", 1, 14, [Math.PI / 2, 0, 0]);
  solid.cyl(0.05, 0.04, x + 0.14, y + 0.24, z + 0.385, "#d8d3c6", 1, 8, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) solid.box(0.16, 0.02, 0.01, x - 0.24, y + 0.14 + i * 0.07, z + 0.375, "#8d8980");
  solid.bar([x - 0.42, y + 0.2, z + 0.06], [x - 0.46, y - 1.1, z + 0.06], 0.02, "#c9c3b4");
}

function plant(solid: Kit, x: number, y: number, z: number, rnd: () => number, size = 1) {
  solid.cyl(0.11 * size, 0.2 * size, x, y, z, POTS[Math.floor(rnd() * 3)], 1.3, 8);
  const greens = ["#3f7a3e", "#5a9446", "#2f6437"];
  for (let i = 0; i < 4; i++) {
    solid.ball((0.1 + rnd() * 0.07) * size, x + (rnd() - 0.5) * 0.2 * size, y + (0.28 + rnd() * 0.2) * size, z + (rnd() - 0.5) * 0.16, greens[i % 3], 1.1, 6);
  }
}

function railing(solid: Kit, x0: number, x1: number, y: number, z: number, h: number, color: string) {
  solid.box(x1 - x0, 0.05, 0.05, (x0 + x1) / 2, y + h, z, color);
  solid.box(x1 - x0, 0.04, 0.04, (x0 + x1) / 2, y + 0.06, z, color);
  const count = Math.round((x1 - x0) / 0.19);
  for (let i = 0; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    solid.bar([x, y + 0.05, z], [x, y + h, z], 0.012, color, 4);
    if (i % 3 === 1) solid.torus(0.065, 0.01, x, y + h * 0.55, z, color, [0, 0, 0], Math.PI * 2, 8);
  }
}

/** Everything above the shop sign. `y` is the floor line of the upper storey. */
export function upperFloor(style: Upper, w: number, y: number, c: FacadeColors, seed: number, solid: Kit, panes: Kit, shade: Shade) {
  const rnd = random(seed);
  const glass = () => PANE[Math.floor(rnd() * PANE.length)];

  if (style === "jharokha") {
    // The carved timber bay that hangs over old Lahore streets.
    const bw = 2.7, depth = 0.85, bh = 2.25, by = y + 0.55;
    solid.box(bw + 0.24, 0.16, depth + 0.16, 0, by - 0.16, depth / 2, c.wood);
    for (const s of [-1, 0, 1]) solid.add(new THREE.ConeGeometry(0.2, 0.62, 6), c.wood, [s * bw * 0.36, by - 0.44, 0.24], [1, 1, 1.2], [Math.PI, 0, 0]);
    solid.box(bw, 0.75, depth, 0, by, depth / 2, c.wood);
    for (let i = 0; i < 5; i++) solid.box(0.4, 0.5, 0.04, -bw / 2 + 0.27 + i * ((bw - 0.54) / 4), by + 0.12, depth + 0.01, c.trim);
    solid.box(bw, bh - 0.75, depth - 0.12, 0, by + 0.75, depth / 2 - 0.06, "#2a1c17");
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.88;
      solid.slab(archShape(0.86, 1.36), 0.05, x, by + 0.75, depth - 0.1, c.wood);
      panes.slab(archShape(0.64, 1.18), 0.03, x, by + 0.78, depth - 0.05, i === 1 ? STAINED[seed % 4] : glass(), [0, 0, 0], 6);
      solid.box(0.03, 1.1, 0.02, x, by + 0.78, depth, c.wood);
    }
    for (let i = 0; i < 4; i++) solid.cyl(0.055, 1.42, -bw / 2 + 0.05 + (i * (bw - 0.1)) / 3, by + 0.75, depth + 0.01, c.trim, 0.8, 8);
    solid.box(bw + 0.5, 0.07, 0.75, 0, by + bh - 0.02, depth - 0.05, c.wood, [0.34, 0, 0]);
    solid.box(bw + 0.2, 0.2, depth + 0.1, 0, by + bh, depth / 2, c.wood);
    for (const s of [-1, 1]) {
      archWindow(solid, panes, s * 2.08, y + 1.15, 0.6, 1.4, c.trim, glass());
      shade.wall(s * 2.08 - 0.4, y + 0.55, s * 2.08 + 0.4, y + 1.05, 0.012, [0, 0, 0.3, 0.3]);
    }
    shade.wall(-bw / 2 - 0.1, by - 1.1, bw / 2 + 0.1, by - 0.1, 0.012, [0, 0, 0.5, 0.5]);
  }

  if (style === "louvres") {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.75;
      solid.box(1.02, 1.68, 0.07, x, y + 0.86, 0.02, c.trim);
      panes.box(0.8, 1.46, 0.03, x, y + 0.97, 0.06, glass());
      solid.box(0.04, 1.46, 0.03, x, y + 0.97, 0.08, c.trim);
      for (const s of [-1, 1]) {
        const open = rnd() > 0.35;
        const px = x + s * (open ? 0.7 : 0.21);
        const pw = 0.42;
        solid.box(pw, 1.48, 0.05, px, y + 0.96, open ? 0.06 : 0.1, c.wood);
        for (let k = 0; k < 9; k++) solid.box(pw - 0.09, 0.075, 0.03, px, y + 1.04 + k * 0.15, open ? 0.095 : 0.135, c.wood, [0.6, 0, 0]);
      }
      solid.box(1.24, 0.08, 0.26, x, y + 0.78, 0.1, c.trim);
      solid.box(1.3, 0.06, 0.42, x, y + 2.62, 0.18, c.trim, [0.2, 0, 0]);
      shade.wall(x - 0.55, y + 0.2, x + 0.55, y + 0.78, 0.012, [0, 0, 0.35, 0.35]);
    }
    airConditioner(solid, rnd() > 0.5 ? 0.88 : -0.88, y + 0.12, 0);
  }

  if (style === "balcony") {
    const d = 0.95;
    solid.box(w - 0.3, 0.16, d, 0, y + 0.2, d / 2, c.trim);
    for (const s of [-2.1, -0.7, 0.7, 2.1]) solid.box(0.14, 0.3, 0.7, s, y - 0.08, 0.35, c.trim);
    railing(solid, -w / 2 + 0.2, w / 2 - 0.2, y + 0.36, d - 0.05, 0.86, "#2b2f36");
    solid.box(1.16, 2.16, 0.07, -1.15, y + 0.36, 0.02, c.trim);
    solid.box(0.46, 2, 0.05, -1.4, y + 0.36, 0.06, c.wood);
    solid.box(0.46, 2, 0.05, -0.9, y + 0.36, 0.06, c.wood);
    for (const dx of [-1.4, -0.9]) for (const dy of [0.2, 1.1]) solid.box(0.3, 0.7, 0.02, dx, y + 0.36 + dy, 0.09, c.trim);
    archWindow(solid, panes, 1.25, y + 1.05, 0.95, 1.5, c.trim, glass());
    for (const px of [-2.35, 0.25, 2.3]) plant(solid, px, y + 0.36, d - 0.28, rnd, 1.2);
    // Washing day.
    solid.wire([-2.5, y + 2.42, d - 0.2], [2.5, y + 2.42, d - 0.2], 0.05, 0.008, "#30343c", 6);
    let lx = -2.1;
    while (lx < 2.1) {
      const cw = 0.34 + rnd() * 0.42, ch = 0.5 + rnd() * 0.5;
      if (rnd() > 0.3) solid.box(cw, ch, 0.015, lx + cw / 2, y + 2.37 - ch, d - 0.2, LAUNDRY[Math.floor(rnd() * 6)], [0.04, 0, (rnd() - 0.5) * 0.05]);
      lx += cw + 0.12;
    }
    shade.wall(-w / 2 + 0.15, y - 0.75, w / 2 - 0.15, y + 0.2, 0.012, [0, 0, 0.5, 0.5]);
  }

  if (style === "arches") {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.26;
      archWindow(solid, panes, x, y + 0.85, 0.8, 1.75, c.trim, i % 2 ? glass() : STAINED[(i + seed) % 4]);
      solid.box(0.86, 0.5, 0.05, x, y + 0.34, 0.04, c.wood);
      shade.wall(x - 0.45, y - 0.1, x + 0.45, y + 0.34, 0.012, [0, 0, 0.28, 0.28]);
    }
    solid.box(w - 0.1, 0.12, 0.2, 0, y + 0.18, 0.08, c.trim);
    solid.box(w - 0.1, 0.1, 0.3, 0, y + 2.82, 0.12, c.trim);
  }
}

/** Parapet and rooftop clutter. */
export function roofline(w: number, y: number, c: FacadeColors, seed: number, solid: Kit) {
  const rnd = random(seed + 50);
  solid.box(w, 0.14, 0.42, 0, y, 0.1, c.trim);
  const kind = seed % 3;
  if (kind === 0) {
    solid.box(w, 0.7, 0.2, 0, y + 0.14, -0.1, c.wall);
    for (let i = 0; i < 7; i++) solid.slab(archShape(0.36, 0.5), 0.03, -w / 2 + 0.55 + (i * (w - 1.1)) / 6, y + 0.22, 0, c.trim, [0, 0, 0], 5);
    solid.box(w, 0.08, 0.3, 0, y + 0.84, -0.08, c.trim);
  } else if (kind === 1) {
    for (let i = 0; i < 9; i++) solid.slab(archShape(0.5, 0.62), 0.16, -w / 2 + 0.31 + (i * (w - 0.62)) / 8, y + 0.14, -0.16, c.wall, [0, 0, 0], 5);
  } else {
    solid.box(w, 0.22, 0.2, 0, y + 0.14, -0.1, c.wall);
    for (let i = 0; i < 22; i++) solid.box(0.1, 0.4, 0.1, -w / 2 + 0.14 + (i * (w - 0.28)) / 21, y + 0.36, -0.1, c.trim);
    solid.box(w, 0.1, 0.24, 0, y + 0.76, -0.1, c.trim);
  }
  const tx = (rnd() - 0.5) * (w - 2.4);
  solid.box(1.3, 0.5, 1.2, tx, y + 0.1, -1.5, "#a09584");
  solid.cyl(0.52, 1.05, tx, y + 0.6, -1.5, "#2a6fb0", 0.92, 14);
  solid.cyl(0.2, 0.12, tx, y + 1.65, -1.5, "#1f5488", 1, 10);
  const ax = tx > 0 ? -w / 2 + 0.7 : w / 2 - 0.7;
  solid.bar([ax, y, -0.8], [ax, y + 2.2, -0.8], 0.025, "#7b7d82");
  for (let i = 0; i < 4; i++) solid.bar([ax - 0.42 + i * 0.05, y + 1.45 + i * 0.2, -0.8], [ax + 0.42 - i * 0.05, y + 1.45 + i * 0.2, -0.8], 0.013, "#7b7d82", 4);
}

/** Striped cloth awning with a scalloped edge, fixed at y and reaching out over the step. */
export function awning(w: number, y: number, reach: number, colors: [string, string], solid: Kit) {
  const stripes = Math.round(w / 0.36);
  const sw = w / stripes;
  const drop = reach * 0.32;
  const len = Math.hypot(reach, drop);
  const tilt = Math.atan2(drop, reach);
  const flap = new THREE.Shape();
  flap.moveTo(-sw / 2, 0);
  flap.lineTo(sw / 2, 0);
  flap.lineTo(sw / 2, -0.1);
  flap.absarc(0, -0.1, sw / 2, 0, -Math.PI, true);
  flap.closePath();
  for (let i = 0; i < stripes; i++) {
    const x = -w / 2 + sw * (i + 0.5);
    const c = colors[i % 2];
    solid.box(sw, 0.025, len, x, y - drop / 2, reach / 2, c, [tilt, 0, 0]);
    solid.slab(flap, 0.015, x, y - drop + 0.02, reach, c, [0, 0, 0], 5);
  }
  for (const s of [-1, 1]) solid.bar([s * (w / 2 - 0.04), y - drop, reach - 0.03], [s * (w / 2 - 0.04), y - 0.85, 0.02], 0.018, "#3a3d44");
}

export type Goods = "books" | "bottles" | "frames" | "bolts" | "boxes" | "bulbs" | "phones" | "files";

const SETS: Record<Goods, string[]> = {
  books: ["#d7352a", "#1f5fcf", "#f4c21b", "#2f7d57", "#f3ead6", "#7a3d9a"],
  bottles: ["#7cc4a4", "#e9e4f7", "#8f7ae0", "#f2b8c6", "#ffffff"],
  frames: ["#c9962e", "#1b1030", "#7cf0c4", "#ffc3e1"],
  bolts: ["#c2246f", "#dcf72c", "#2b27d9", "#f0b32c", "#1c9a96", "#e8e2d2"],
  boxes: ["#c79a63", "#b5854e", "#d8ae78", "#2f6fdb", "#f2b705"],
  bulbs: ["#fff1b8", "#ffd034", "#e8eef4", "#0a63b6"],
  phones: ["#e0312c", "#191816", "#5b3fc4", "#f4c21b"],
  files: ["#8a1c3a", "#e8a33d", "#fff6e6", "#23415f", "#a9d86e"],
};

/** Stocked shelves in the strip of shop you can see either side of the screen. */
export function shelves(goods: Goods, x0: number, x1: number, y0: number, y1: number, z: number, seed: number, inside: Kit, light: (y: number) => number) {
  const rnd = random(seed);
  const set = SETS[goods];
  const lit = (c: string, y: number) => new THREE.Color(c).multiplyScalar(light(y));
  const rows = 5;
  const step = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * step;
    inside.box(x1 - x0, 0.035, 0.34, (x0 + x1) / 2, y, z, lit("#7a4d2c", y));
    let x = x0 + 0.03;
    while (x < x1 - 0.05) {
      const c = lit(set[Math.floor(rnd() * set.length)], y);
      const room = step - 0.09;
      if (goods === "books" || goods === "files") {
        const bw = goods === "files" ? 0.085 : 0.035 + rnd() * 0.045;
        inside.box(bw, room * (0.66 + rnd() * 0.3), 0.22, x + bw / 2, y + 0.035, z, c, [0, 0, rnd() > 0.9 ? 0.12 : 0]);
        x += bw + 0.004;
      } else if (goods === "bottles" || goods === "bulbs") {
        inside.cyl(0.048, room * 0.6, x + 0.06, y + 0.035, z + 0.05, c, 1, 8);
        if (goods === "bulbs") inside.ball(0.07, x + 0.06, y + 0.06 + room * 0.6, z + 0.05, lit("#fff1b8", y), 1, 7);
        else inside.cyl(0.022, room * 0.2, x + 0.06, y + 0.035 + room * 0.6, z + 0.05, c, 1, 6);
        x += 0.135;
      } else if (goods === "bolts") {
        inside.cyl(0.072, 0.3, x + 0.075, y - 0.04, z, c, 1, 9, [Math.PI / 2, 0, 0]);
        inside.cyl(0.072, 0.3, x + 0.075, y + 0.1, z, lit(set[Math.floor(rnd() * set.length)], y), 1, 9, [Math.PI / 2, 0, 0]);
        x += 0.155;
      } else if (goods === "frames") {
        inside.box(0.24, room * 0.82, 0.03, x + 0.13, y + 0.035, z + 0.05, c, [-0.12, 0, 0]);
        inside.box(0.17, room * 0.58, 0.01, x + 0.13, y + 0.085, z + 0.075, lit("#8fb8cf", y), [-0.12, 0, 0]);
        x += 0.27;
      } else if (goods === "phones") {
        inside.box(0.2, 0.09, 0.2, x + 0.12, y + 0.035, z, c);
        inside.box(0.24, 0.05, 0.07, x + 0.12, y + 0.15, z, c);
        x += 0.27;
      } else {
        const bw = 0.18 + rnd() * 0.1;
        inside.box(bw, room * (0.5 + rnd() * 0.42), 0.26, x + bw / 2, y + 0.035, z, c);
        x += bw + 0.02;
      }
    }
  }
}

export { airConditioner, plant, railing };
