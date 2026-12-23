import * as THREE from "three";
import { Kit, random } from "./kit";
import { plant } from "./facade";
import type { ShopSlug } from "./layout";

const STEP = 0.3;

function stool(k: Kit, x: number, y: number, z: number, color: string) {
  k.cyl(0.2, 0.05, x, y + 0.42, z, color, 1, 12);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.bar([x + a * 0.12, y + 0.42, z + b * 0.12], [x + a * 0.18, y, z + b * 0.18], 0.018, color);
}

/** The white moulded plastic chair found outside every shop in Pakistan. */
export function chair(k: Kit, x: number, y: number, z: number, turn: number, color = "#efece2") {
  const c = Math.cos(turn), s = Math.sin(turn);
  const at = (dx: number, dz: number): [number, number] => [x + dx * c + dz * s, z - dx * s + dz * c];
  const [sx, sz] = at(0, 0);
  k.box(0.46, 0.04, 0.44, sx, y + 0.42, sz, color, [0, turn, 0]);
  const [bx, bz] = at(0, -0.22);
  k.box(0.46, 0.5, 0.04, bx, y + 0.46, bz, color, [-0.16, turn, 0]);
  for (const dx of [-0.2, 0.2]) {
    for (const dz of [-0.2, 0.2]) {
      const [lx, lz] = at(dx, dz);
      const [fx, fz] = at(dx * 1.15, dz * 1.2);
      k.bar([lx, y + 0.42, lz], [fx, y, fz], 0.02, color);
    }
    const [ax, az] = at(dx * 1.12, 0);
    k.box(0.05, 0.03, 0.42, ax, y + 0.64, az, color, [0, turn, 0]);
    const [ux, uz] = at(dx * 1.12, 0.19);
    k.bar([ux, y + 0.42, uz], [ux, y + 0.65, uz], 0.018, color);
  }
}

export function crate(k: Kit, x: number, y: number, z: number, s: number, color: string, turn = 0) {
  k.box(s, s * 0.7, s * 0.8, x, y, z, color, [0, turn, 0]);
  for (let i = 0; i < 3; i++) k.box(s * 1.02, s * 0.12, s * 0.82, x, y + s * (0.05 + i * 0.24), z, "#8c6237", [0, turn, 0]);
}

function sack(k: Kit, x: number, y: number, z: number, color: string, s = 1) {
  k.ball(0.27 * s, x, y + 0.24 * s, z, color, 0.95, 9);
  k.cyl(0.08 * s, 0.12 * s, x, y + 0.47 * s, z, color, 1.4, 7);
}

export function cat(k: Kit, x: number, y: number, z: number, color = "#d98b3e") {
  k.ball(0.15, x, y + 0.14, z, color, 1.15, 9);
  k.ball(0.1, x + 0.03, y + 0.36, z + 0.05, color, 0.92, 9);
  for (const s of [-1, 1]) k.cyl(0.035, 0.08, x + 0.03 + s * 0.055, y + 0.42, z + 0.05, color, 0, 4);
  k.ball(0.05, x + 0.04, y + 0.33, z + 0.13, "#fbf1e0", 0.8, 6);
  k.torus(0.13, 0.028, x - 0.12, y + 0.05, z + 0.06, color, [Math.PI / 2, 0, 0.4], 3.6, 10);
  for (const s of [-1, 1]) k.ball(0.04, x + 0.03 + s * 0.06, y + 0.03, z + 0.13, "#fbf1e0", 0.7, 6);
}

export function bicycle(k: Kit, x: number, y: number, z: number, color: string) {
  const r = 0.33, w = 0.54;
  for (const s of [-1, 1]) {
    k.torus(r, 0.022, x + s * w, y + r, z, "#1e1f24");
    k.torus(r - 0.03, 0.008, x + s * w, y + r, z, "#b9bcc2");
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      k.bar([x + s * w - Math.cos(a) * r, y + r - Math.sin(a) * r, z], [x + s * w + Math.cos(a) * r, y + r + Math.sin(a) * r, z], 0.004, "#b9bcc2", 3);
    }
  }
  const p = {
    back: [x - w, y + r, z], pedal: [x - 0.08, y + r - 0.03, z], seat: [x - 0.2, y + 0.82, z], head: [x + 0.36, y + 0.82, z], front: [x + w, y + r, z],
  } as Record<string, [number, number, number]>;
  for (const [a, b] of [["back", "pedal"], ["back", "seat"], ["pedal", "seat"], ["pedal", "head"], ["seat", "head"], ["head", "front"]]) k.bar(p[a], p[b], 0.018, color);
  k.box(0.26, 0.05, 0.14, x - 0.22, y + 0.86, z, "#2a1b14");
  k.bar([x + 0.35, y + 0.82, z], [x + 0.32, y + 0.98, z], 0.015, "#b9bcc2");
  k.bar([x + 0.32, y + 0.98, z - 0.24], [x + 0.32, y + 0.98, z + 0.24], 0.015, "#b9bcc2");
  k.box(0.4, 0.02, 0.16, x - w, y + 0.7, z, "#b9bcc2");
}

/** The seventies-style 70cc commuter bike, side on. */
export function motorbike(k: Kit, x: number, y: number, z: number, color: string) {
  const r = 0.3, w = 0.62;
  for (const s of [-1, 1]) {
    k.torus(r, 0.045, x + s * w, y + r, z, "#1b1c20");
    k.cyl(0.07, 0.12, x + s * w, y + r - 0.06, z, "#a9adb5", 1, 8, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI + 0.3;
      k.bar([x + s * w - Math.cos(a) * r, y + r - Math.sin(a) * r, z], [x + s * w + Math.cos(a) * r, y + r + Math.sin(a) * r, z], 0.005, "#c9ccd2", 3);
    }
    k.torus(r + 0.05, 0.02, x + s * w, y + r, z, color, [0, 0, 0.5], 2.1, 9);
  }
  k.ball(0.2, x + 0.14, y + 0.8, z, color, 0.62, 9);
  k.box(0.36, 0.13, 0.2, x + 0.08, y + 0.72, z, color);
  k.box(0.72, 0.1, 0.24, x - 0.38, y + 0.76, z, "#23211f");
  k.box(0.24, 0.24, 0.2, x, y + 0.32, z, "#8f939b");
  k.bar([x - w, y + r, z + 0.08], [x + 0.1, y + 0.68, z + 0.08], 0.02, "#8f939b");
  k.bar([x + 0.1, y + 0.34, z + 0.12], [x - 0.86, y + 0.3, z + 0.14], 0.035, "#c9ccd2", 7);
  k.bar([x + w, y + r, z], [x + 0.42, y + 0.98, z], 0.028, "#c9ccd2");
  k.bar([x + 0.38, y + 1.02, z - 0.3], [x + 0.38, y + 1.02, z + 0.3], 0.016, "#30333a");
  k.cyl(0.085, 0.08, x + 0.5, y + 0.86, z, "#f3f1e4", 1, 10, [0, 0, -Math.PI / 2]);
  k.bar([x - 0.1, y + 0.3, z + 0.1], [x - 0.2, y, z + 0.24], 0.014, "#30333a");
}

export function charpai(k: Kit, x: number, y: number, z: number, w = 1.9, d = 0.95) {
  const h = 0.4;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.045, h + 0.1, x + (sx * w) / 2, y, z + (sz * d) / 2, "#7a4425", 1.2, 8);
  for (const s of [-1, 1]) {
    k.bar([x - w / 2, y + h, z + (s * d) / 2], [x + w / 2, y + h, z + (s * d) / 2], 0.03, "#8c5230");
    k.bar([x + (s * w) / 2, y + h, z - d / 2], [x + (s * w) / 2, y + h, z + d / 2], 0.03, "#8c5230");
  }
  const weave = ["#e65c9c", "#f4c21b", "#1c9a96", "#fbf4df"];
  for (let i = 0; i < 13; i++) k.box(w / 13 - 0.02, 0.018, d - 0.06, x - w / 2 + (w / 13) * (i + 0.5), y + h, z, weave[i % 4]);
  k.cyl(0.1, d * 0.7, x - w / 2 + 0.24, y + h - d * 0.35 + 0.11, z, "#c2246f", 1, 10, [Math.PI / 2, 0, 0]);
}

function ladder(k: Kit, x: number, y: number, z: number, h: number, lean: number) {
  for (const s of [-0.2, 0.2]) k.bar([x + s, y, z], [x + s, y + h, z - lean], 0.025, "#a8763f");
  const n = Math.floor(h / 0.3);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    k.bar([x - 0.2, y + h * t, z - lean * t], [x + 0.2, y + h * t, z - lean * t], 0.018, "#a8763f");
  }
}

/** What each shopkeeper leaves out on the step. Local to the shop, x = 0 at its centre. */
export const PROPS: Record<ShopSlug, (k: Kit) => void> = {
  quadra(k) {
    const colors = ["#d7352a", "#1f5fcf", "#2f7d57", "#f3ead6", "#7a3d9a", "#f4c21b"];
    for (let i = 0; i < 7; i++) k.box(0.42 - (i % 3) * 0.03, 0.07, 0.3, -2.42, STEP + i * 0.07, 0.62, colors[i % 6], [0, (i % 4) * 0.09 - 0.12, 0]);
    for (let i = 0; i < 4; i++) k.box(0.36, 0.075, 0.28, -2.02, STEP + i * 0.075, 0.86, colors[(i + 3) % 6], [0, 0.2 - i * 0.12, 0]);
    k.cyl(0.2, 0.5, 2.42, STEP, 0.6, "#2f6d9e", 1.12, 12);
    for (let i = 0; i < 6; i++) k.bar([2.42 + (i - 2.5) * 0.045, STEP + 0.2, 0.6], [2.42 + (i - 2.5) * 0.1, STEP + 0.95 + (i % 3) * 0.1, 0.5 + (i % 2) * 0.14], 0.035, i % 2 ? "#f3ead6" : "#e8d9b5", 7);
    k.ball(0.2, 1.98, STEP + 0.42, 0.75, "#2f7fc0", 1, 12);
    k.torus(0.235, 0.014, 1.98, STEP + 0.42, 0.75, "#c9962e", [0, 0.4, 0.4], Math.PI * 1.3, 12);
    k.cyl(0.13, 0.17, 1.98, STEP, 0.75, "#7a4425", 0.3, 10);
    cat(k, -1.45, STEP, 0.95);
  },
  fettle(k) {
    k.box(1.3, 0.06, 0.38, -2.05, STEP + 0.42, 0.72, "#8c5230");
    k.box(1.3, 0.34, 0.05, -2.05, STEP + 0.56, 0.52, "#8c5230", [-0.1, 0, 0]);
    for (const s of [-0.55, 0.55]) k.box(0.06, 0.42, 0.34, -2.05 + s, STEP, 0.72, "#5f3520");
    k.box(0.42, 0.08, 0.5, 2.35, STEP, 0.7, "#2a2450");
    k.box(0.09, 1.15, 0.07, 2.35, STEP + 0.08, 0.5, "#cfc6f5");
    k.cyl(0.19, 0.09, 2.35, STEP + 1.28, 0.52, "#ffffff", 1, 16, [Math.PI / 2, 0, 0]);
    k.cyl(0.15, 0.1, 2.35, STEP + 1.28, 0.525, "#bde8d3", 1, 16, [Math.PI / 2, 0, 0]);
    k.box(0.02, 0.12, 0.01, 2.37, STEP + 1.32, 0.585, "#d7352a", [0, 0, -0.5]);
    plant(k, -2.62, STEP, 1.0, random(4), 1.5);
  },
  jhalak(k) {
    const x = 2.3, y = STEP + 1.12;
    for (const a of [0.4, 2.5, 4.6]) k.bar([x, y, 0.72], [x + Math.cos(a) * 0.36, STEP, 0.72 + Math.sin(a) * 0.32], 0.022, "#8c5230");
    k.box(0.36, 0.3, 0.3, x, y, 0.72, "#6b3c22");
    k.box(0.3, 0.26, 0.16, x, y + 0.02, 0.94, "#2a1b14");
    k.cyl(0.08, 0.14, x, y + 0.08, 1.06, "#c9962e", 1, 12, [Math.PI / 2, 0, 0]);
    k.box(0.44, 0.03, 0.36, x, y + 0.3, 0.72, "#1b1030");
    k.bar([-2.35, STEP, 0.62], [-2.35, STEP + 1.62, 0.62], 0.022, "#30333a");
    k.add(new THREE.ConeGeometry(0.5, 0.26, 10, 1, true), "#f7f3ea", [-2.24, STEP + 1.62, 0.8], [1, 1, 1], [-1.15, 0, -0.35]);
    k.cyl(0.26, 0.03, -2.35, STEP, 0.62, "#30333a", 1, 10);
    stool(k, -1.86, STEP, 0.92, "#c2246f");
  },
  darzi(k) {
    // Tailor's dummy with a half-finished waistcoat.
    k.cyl(0.2, 0.04, 2.36, STEP, 0.66, "#5f3520", 1, 12);
    k.bar([2.36, STEP, 0.66], [2.36, STEP + 0.85, 0.66], 0.026, "#5f3520");
    k.cyl(0.15, 0.3, 2.36, STEP + 0.78, 0.66, "#2b27d9", 1.25, 12);
    k.cyl(0.19, 0.28, 2.36, STEP + 1.08, 0.66, "#2b27d9", 0.86, 12);
    k.cyl(0.055, 0.12, 2.36, STEP + 1.35, 0.66, "#ead9b8", 1, 9);
    k.box(0.02, 0.5, 0.02, 2.36, STEP + 0.84, 0.86, "#dcf72c");
    for (let i = 0; i < 3; i++) k.ball(0.018, 2.4, STEP + 0.92 + i * 0.15, 0.87, "#dcf72c", 1, 5);
    // Treadle sewing machine.
    k.box(0.86, 0.05, 0.42, -2.18, STEP + 0.7, 0.72, "#8c5230");
    for (const s of [-0.34, 0.34]) for (const d of [-0.14, 0.14]) k.bar([-2.18 + s, STEP + 0.7, 0.72 + d], [-2.18 + s * 1.12, STEP, 0.72 + d * 1.2], 0.018, "#1e1f24");
    k.torus(0.2, 0.018, -1.98, STEP + 0.32, 0.9, "#1e1f24");
    k.box(0.46, 0.07, 0.15, -2.18, STEP + 0.75, 0.72, "#1e1f24");
    k.box(0.09, 0.27, 0.13, -2.0, STEP + 0.8, 0.72, "#1e1f24");
    k.box(0.42, 0.09, 0.11, -2.17, STEP + 1.02, 0.72, "#1e1f24");
    k.box(0.07, 0.22, 0.09, -2.36, STEP + 0.84, 0.72, "#1e1f24");
    k.torus(0.09, 0.02, -1.93, STEP + 1.02, 0.72, "#c9962e", [0, Math.PI / 2, 0], Math.PI * 2, 12);
    k.box(0.5, 0.012, 0.36, -2.34, STEP + 0.76, 0.8, "#c2246f", [0.05, 0.2, 0]);
  },
  warren(k) {
    chair(k, -2.3, STEP, 0.72, 0.5);
    chair(k, 2.35, STEP, 0.74, -0.45);
    // The landlord.
    const x = 1.62, z = 0.98;
    k.ball(0.16, x, STEP + 0.15, z, "#f3efe6", 1, 9);
    k.ball(0.105, x + 0.05, STEP + 0.36, z + 0.08, "#f3efe6", 1, 9);
    for (const s of [-1, 1]) {
      k.add(new THREE.SphereGeometry(0.04, 7, 6), "#f3efe6", [x + 0.05 + s * 0.05, STEP + 0.55, z + 0.05], [0.8, 3.2, 0.6], [0, 0, -s * 0.14]);
      k.add(new THREE.SphereGeometry(0.03, 6, 5), "#e9a3b4", [x + 0.05 + s * 0.05, STEP + 0.55, z + 0.075], [0.6, 2.8, 0.4], [0, 0, -s * 0.14]);
      k.ball(0.013, x + 0.05 + s * 0.045, STEP + 0.38, z + 0.175, "#1b1b1b", 1, 5);
    }
    k.ball(0.05, x - 0.15, STEP + 0.1, z - 0.02, "#ffffff", 1, 6);
  },
  wakaru(k) {
    const rnd = random(12);
    const covers = ["#cf3a29", "#f8ecd2", "#14110f", "#2b6fd1", "#f4c21b", "#e65c9c", "#4f9d86"];
    for (const s of [-1, 1]) {
      k.box(0.74, 0.9, 0.05, s * 2.28, STEP + 0.1, 0.62, "#6b3c22", [-0.24, 0, 0]);
      for (let r = 0; r < 3; r++) {
        k.box(0.74, 0.03, 0.08, s * 2.28, STEP + 0.16 + r * 0.28, 0.77 - r * 0.07, "#8c5230");
        for (let i = 0; i < 4; i++) k.box(0.155, 0.23, 0.02, s * 2.28 - 0.265 + i * 0.177, STEP + 0.19 + r * 0.28, 0.765 - r * 0.07, covers[Math.floor(rnd() * 7)], [-0.24, 0, 0]);
      }
    }
    for (let i = 0; i < 9; i++) k.box(0.24, 0.035, 0.18, -1.55, STEP + i * 0.035, 0.96, covers[Math.floor(rnd() * 7)], [0, rnd() * 0.4 - 0.2, 0]);
  },
  "aab-e-panah"(k) {
    // A relief boat pulled up on the step.
    const hull = new THREE.Shape();
    hull.moveTo(-1.02, 0.4);
    hull.quadraticCurveTo(-0.78, 0, -0.5, 0);
    hull.lineTo(0.55, 0);
    hull.quadraticCurveTo(0.86, 0.02, 1.08, 0.46);
    hull.lineTo(0.96, 0.44);
    hull.lineTo(-0.94, 0.38);
    hull.closePath();
    k.slab(hull, 0.52, -1.72, STEP + 0.02, 0.72, "#f2a33a");
    k.slab(hull, 0.02, -1.72, STEP + 0.1, 1.24, "#f3f7f4");
    k.box(1.7, 0.05, 0.42, -1.72, STEP + 0.34, 0.98, "#6b3c22");
    k.bar([-2.5, STEP + 0.42, 1.1], [-0.72, STEP + 0.62, 0.86], 0.02, "#a8763f");
    for (const [x, y] of [[2.42, 0], [2.0, 0], [2.24, 0.17]]) k.box(0.46, 0.17, 0.34, x, STEP + y, 0.78, "#c9b489", [0, x * 0.1, 0]);
    for (let i = 0; i < 8; i++) k.torus(0.24, 0.07, 2.36, STEP + 0.66, 0.7, i % 2 ? "#fbf4ea" : "#e0512c", [0, 0, (i * Math.PI) / 4], Math.PI / 4, 4);
  },
  nonet(k) {
    // Phone box.
    const x = -2.32, z = 0.72;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.06, 2.05, 0.06, x + sx * 0.36, STEP, z + sz * 0.3, "#e0312c");
    k.box(0.86, 0.26, 0.74, x, STEP + 2.05, z, "#e0312c");
    k.box(0.74, 0.16, 0.02, x, STEP + 2.1, z + 0.38, "#f6f3ea");
    k.box(0.78, 1.9, 0.03, x, STEP + 0.1, z - 0.29, "#f0e2b8");
    k.box(0.28, 0.42, 0.12, x, STEP + 1.05, z - 0.2, "#23252b");
    k.box(0.08, 0.3, 0.06, x - 0.1, STEP + 1.12, z - 0.11, "#5b3fc4");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) k.box(0.028, 0.028, 0.02, x + 0.02 + c * 0.042, STEP + 1.14 + r * 0.05, z - 0.13, "#f6f3ea");
    k.box(0.6, 0.04, 0.24, x, STEP + 0.92, z - 0.18, "#8c5230");
    stool(k, 2.3, STEP, 0.76, "#5b3fc4");
    stool(k, 1.82, STEP, 0.98, "#e0312c");
  },
  binbo(k) {
    crate(k, -2.34, STEP, 0.7, 0.62, "#b5854e");
    crate(k, -2.3, STEP + 0.44, 0.7, 0.5, "#c79a63", 0.2);
    crate(k, -1.74, STEP, 0.88, 0.46, "#c79a63", -0.15);
    sack(k, 2.42, STEP, 0.66, "#d9c9a3", 1.1);
    sack(k, 1.98, STEP, 0.8, "#cdbb91");
    sack(k, 2.22, STEP + 0.4, 0.72, "#e3d5b3", 0.9);
  },
  cortex(k) {
    // Blackboard on an easel.
    k.box(0.96, 0.68, 0.04, 2.14, STEP + 0.56, 0.68, "#6b3c22", [-0.14, 0, 0]);
    k.box(0.86, 0.58, 0.02, 2.14, STEP + 0.61, 0.72, "#24493c", [-0.14, 0, 0]);
    for (const [x, y, w] of [[1.92, 1.02, 0.3], [2.0, 0.92, 0.46], [1.9, 0.82, 0.26], [2.32, 0.76, 0.16]]) k.box(w, 0.018, 0.01, x + w * 0.15, STEP + y, 0.725 - (y - 0.56) * 0.12, "#eef3ea", [-0.14, 0, 0.02]);
    for (const s of [-0.38, 0.38]) k.bar([2.14 + s, STEP, 0.86], [2.14 + s * 0.8, STEP + 1.36, 0.56], 0.022, "#8c5230");
    k.box(0.74, 0.05, 0.36, -2.22, STEP + 0.6, 0.74, "#8c5230");
    for (const s of [-0.3, 0.3]) for (const d of [-0.12, 0.12]) k.bar([-2.22 + s, STEP + 0.6, 0.74 + d], [-2.22 + s, STEP, 0.74 + d], 0.018, "#30333a");
    ["#8a1c3a", "#e8a33d", "#23415f", "#2f7d57"].forEach((c, i) => k.box(0.32, 0.05, 0.24, -2.32, STEP + 0.65 + i * 0.05, 0.74, c, [0, i * 0.12 - 0.16, 0]));
    k.ball(0.055, -1.98, STEP + 0.7, 0.78, "#cf2f2f", 1, 7);
  },
  beacon(k) {
    ladder(k, 2.4, STEP, 0.98, 2.7, 0.78);
    for (let i = 0; i < 4; i++) k.torus(0.24 - (i % 2) * 0.02, 0.04, -2.3, STEP + 0.05 + i * 0.075, 0.74, ["#e0312c", "#191816", "#f4c21b", "#0a63b6"][i], [Math.PI / 2, 0, 0], Math.PI * 2, 16);
    k.cyl(0.21, 0.04, -1.78, STEP, 0.92, "#8c5230", 1, 12);
    k.cyl(0.1, 0.26, -1.78, STEP + 0.04, 0.92, "#c9753a", 1, 12);
    k.cyl(0.21, 0.04, -1.78, STEP + 0.3, 0.92, "#8c5230", 1, 12);
    k.box(0.5, 0.36, 0.2, 1.72, STEP, 0.72, "#8f939b");
    k.cyl(0.13, 0.03, 1.72, STEP + 0.17, 0.83, "#30333a", 1, 14, [Math.PI / 2, 0, 0]);
  },
  hidayah(k) {
    for (const s of [-1, 1]) {
      k.cyl(0.24, 0.42, s * 2.72, STEP, 0.86, "#f1ead6", 1.25, 8);
      k.cyl(0.26, 1.5, s * 2.72, STEP + 0.42, 0.86, "#2c5e3a", 0.08, 9);
      k.cyl(0.29, 0.8, s * 2.72, STEP + 0.42, 0.86, "#35703f", 0.4, 9);
    }
  },
};

export { ladder };
