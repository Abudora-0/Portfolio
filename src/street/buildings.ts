import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Kit, Shade, random } from "./kit";
import { archShape, awning, roofline, shelves, upperFloor, type FacadeColors, type Goods, type Upper } from "./facade";
import { decal, type Paints } from "./materials";
import { PROPS, chair, charpai, crate, ladder } from "./props";
import { SHOP_WIDTH, type ShopSlug } from "./layout";

export const SCREEN = { w: 3.72, h: 2.325, y: 1.9, z: -0.42 };

const OPEN_W = 4.94;
const FLOOR = 0.3;
const OPEN_TOP = 3.12;
const UPPER = 4.72;

interface ShopSpec extends FacadeColors {
  brick?: boolean;
  upper: Upper;
  storeys?: 1 | 2;
  awning?: [string, string];
  goods: Goods;
  room: string;
  decals?: (parts: THREE.BufferGeometry[]) => void;
}

const SHOPS: Record<Exclude<ShopSlug, "hidayah">, ShopSpec> = {
  quadra: { wall: "#e2c07c", trim: "#f5ead0", wood: "#2f6b62", upper: "jharokha", awning: ["#d7352a", "#f8f1de"], goods: "books", room: "#f0d9a4", decals: (d) => d.push(decal("street", 1.15, -2.02, 5.02, 0.03)) },
  fettle: { wall: "#a9c7bb", trim: "#f3eee0", wood: "#5b4a8c", upper: "louvres", awning: ["#8f7ae0", "#f6f3ff"], goods: "bottles", room: "#dfeee6" },
  jhalak: { wall: "#cf8d92", trim: "#f6e3cf", wood: "#3a1c56", upper: "arches", goods: "frames", room: "#7d5aa6", decals: (d) => d.push(decal("basant", 0.52, 2.62, 1.75, 0.14)) },
  darzi: { wall: "#d9b9a0", trim: "#fff3dd", wood: "#27468c", upper: "balcony", awning: ["#2b27d9", "#dcf72c"], goods: "bolts", room: "#f2dcb8", decals: (d) => d.push(decal("credit", 0.66, 1.45, 0.53, -0.2)) },
  warren: { wall: "#ffffff", brick: true, trim: "#f3e6c6", wood: "#4a7a36", upper: "louvres", goods: "files", room: "#e6def5", decals: (d) => d.push(decal("dealer", 1.2, 1.95, 5.0, 0.03)) },
  wakaru: { wall: "#7fa9a6", trim: "#f2e8d0", wood: "#8a2a1f", upper: "jharokha", awning: ["#cf3a29", "#14110f"], goods: "books", room: "#e8cfa3" },
  "aab-e-panah": { wall: "#e9e2d0", trim: "#5b8fae", wood: "#0b3c5d", upper: "arches", goods: "boxes", room: "#cfe3ea" },
  nonet: { wall: "#b7a3cf", trim: "#f7f1e4", wood: "#c8472f", upper: "balcony", goods: "phones", room: "#efe6cf", decals: (d) => d.push(decal("pco", 0.62, -2.02, 5.22, 0.03)) },
  binbo: { wall: "#ffffff", brick: true, trim: "#e9d9b0", wood: "#1f5fcf", upper: "arches", awning: ["#1f5fcf", "#f2b705"], goods: "boxes", room: "#ecd9a8" },
  cortex: { wall: "#dcc58f", trim: "#fff6e2", wood: "#8a1c3a", upper: "balcony", awning: ["#8a1c3a", "#f2cf8a"], goods: "files", room: "#f3e2c0" },
  beacon: { wall: "#8db4c8", trim: "#f5efdc", wood: "#a8672c", upper: "louvres", goods: "bulbs", room: "#fff0c2", decals: (d) => d.push(decal("parking", 0.6, 2.42, 5.2, 0.03)) },
};

export interface Building {
  group: THREE.Group;
  slug?: ShopSlug;
  /** 0 closed, 1 fully rolled up. */
  setOpen?: (open: number) => void;
  screen?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** Loads the textures this building needs. Safe to call repeatedly. */
  stock?: () => void;
}

function mesh(g: THREE.BufferGeometry, m: THREE.Material, cast = true, receive = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = receive;
  return o;
}

function hollowFront(solid: Kit, brick: Kit | null, spec: ShopSpec, height: number) {
  const W = SHOP_WIDTH;
  const wall = brick ?? solid;
  const wc = spec.wall;
  const side = (W - OPEN_W) / 2;
  for (const s of [-1, 1]) {
    wall.box(side, OPEN_TOP, 0.5, s * (W / 2 - side / 2), 0, -0.25, wc);
    solid.box(side + 0.06, 0.34, 0.6, s * (W / 2 - side / 2), 0, -0.22, spec.trim);
    solid.box(side + 0.04, 0.12, 0.58, s * (W / 2 - side / 2), OPEN_TOP - 0.2, -0.22, spec.trim);
  }
  wall.box(W, height - OPEN_TOP, 0.5, 0, OPEN_TOP, -0.25, wc);
  wall.box(W, height, 3, 0, 0, -4.4, wc);
  for (const s of [-1, 1]) wall.box(0.2, height, 2.6, s * (W / 2 - 0.1), 0, -1.7, wc);
  solid.box(W, 0.2, 5, 0, height - 0.2, -2.8, "#9c8f7c");
}

function step(solid: Kit, W: number, color: string) {
  solid.box(W, FLOOR, 1.5, 0, 0, 0.62, color);
  solid.box(W + 0.06, 0.06, 0.1, 0, FLOOR - 0.05, 1.36, "#d9cdb5");
  solid.box(1.7, 0.15, 0.36, 0, 0, 1.54, color);
}

export function shop(slug: Exclude<ShopSlug, "hidayah">, seed: number, paints: Paints): Building {
  const spec = SHOPS[slug];
  const W = SHOP_WIDTH;
  const group = new THREE.Group();
  const solid = new Kit();
  const brick = spec.brick ? new Kit(0.5) : null;
  const panes = new Kit();
  const inside = new Kit();
  const shade = new Shade();

  const roof = UPPER + 3.35;
  hollowFront(solid, brick, spec, roof);
  step(solid, W, "#b7a78e");
  solid.box(W, 0.13, 0.3, 0, UPPER - 0.2, 0.06, spec.trim);
  upperFloor(spec.upper, W, UPPER, spec, seed, solid, panes, shade);
  roofline(W, roof, spec, seed, solid);
  for (const s of [-1, 1]) solid.box(0.16, roof - UPPER, 0.09, s * (W / 2 - 0.1), UPPER, 0.03, spec.trim);
  solid.bar([W / 2 - 0.26, roof, 0.09], [W / 2 - 0.26, 0.4, 0.09], 0.045, "#8b8a83", 7);

  // Shutter housing and sign bracket.
  solid.box(OPEN_W + 0.16, 0.3, 0.34, 0, OPEN_TOP - 0.06, 0.02, "#6f7278");
  if (spec.awning) awning(W - 0.35, 3.46, 0.95, spec.awning, solid);
  PROPS[slug](solid);

  // The room, painted with its own light: brightest under the lamp, dim at the floor.
  const light = (y: number) => 0.55 + 0.5 * Math.min(1, Math.max(0, (y - 0.3) / 2.4));
  const room = new THREE.Color(spec.room);
  const tone = (k: number) => room.clone().multiplyScalar(k);
  inside.box(OPEN_W + 0.1, OPEN_TOP - FLOOR, 0.05, 0, FLOOR, -1.5, tone(0.62));
  inside.box(OPEN_W + 0.1, 0.02, 1.5, 0, FLOOR, -0.75, "#5d4a3c");
  inside.box(OPEN_W + 0.1, 0.02, 1.5, 0, OPEN_TOP, -0.75, tone(0.95));
  for (const s of [-1, 1]) {
    inside.box(0.04, OPEN_TOP - FLOOR, 1.5, s * (OPEN_W / 2 + 0.03), FLOOR, -0.75, tone(0.5));
    shelves(spec.goods, s < 0 ? -OPEN_W / 2 + 0.02 : SCREEN.w / 2 + 0.1, s < 0 ? -SCREEN.w / 2 - 0.1 : OPEN_W / 2 - 0.02, FLOOR + 0.46, OPEN_TOP - 0.22, -0.62, seed * 3 + s, inside, light);
  }
  // Counter below, tube light above, and a frame for the screen.
  const counter = new THREE.Color(spec.wood);
  inside.box(OPEN_W, 0.44, 0.32, 0, FLOOR, SCREEN.z + 0.02, counter.clone().multiplyScalar(0.8));
  for (let i = 0; i < 7; i++) inside.box(0.6, 0.3, 0.01, -OPEN_W / 2 + 0.38 + i * 0.697, FLOOR + 0.07, SCREEN.z + 0.185, counter.clone().multiplyScalar(1.12));
  inside.box(OPEN_W, 0.035, 0.38, 0, FLOOR + 0.44, SCREEN.z + 0.03, "#caa273");
  inside.box(SCREEN.w + 0.14, SCREEN.h + 0.14, 0.05, 0, SCREEN.y - SCREEN.h / 2 - 0.07, SCREEN.z - 0.04, "#1a1715");
  inside.box(1.5, 0.045, 0.05, 0, OPEN_TOP - 0.09, SCREEN.z + 0.16, "#ffffff");

  // Grime and contact shadows.
  shade
    .wall(-W / 2, 0.3, W / 2, 0.75, 0.008, [0.4, 0.4, 0, 0])
    .ground(-W / 2, 0.02, W / 2, 0.75, FLOOR + 0.004, [0, 0, 0.42, 0.42])
    .ground(-W / 2 - 0.1, 1.37, W / 2 + 0.1, 1.95, 0.012, [0, 0, 0.5, 0.5])
    .wall(-W / 2, UPPER - 0.62, W / 2, UPPER - 0.2, 0.01, [0, 0, 0.42, 0.42]);

  group.add(mesh(solid.build(), paints.solid), mesh(panes.build(), paints.panes, false));
  if (brick) group.add(mesh(brick.build(), paints.brick));
  group.add(mesh(inside.build(), paints.inside, false, false), mesh(shade.build(), paints.shade, false, false));

  if (spec.decals) {
    const parts: THREE.BufferGeometry[] = [];
    spec.decals(parts);
    group.add(mesh(mergeGeometries(parts), paints.decals, false));
  }

  // Sign board, leaning out a little so the lettering catches the light.
  const board = new Kit().box(W - 0.22, 1.16, 0.09, 0, 0, -0.06, "#3d2c22").build();
  const sign = new THREE.Group();
  sign.add(mesh(board, paints.solid));
  sign.position.set(0, 3.44, 0.24);
  sign.rotation.x = 0.07;
  group.add(sign);

  const screenMaterial = new THREE.MeshBasicMaterial({ color: "#1a1715" });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMaterial);
  screen.position.set(0, SCREEN.y, SCREEN.z);
  group.add(screen);

  const shutterGeometry = new THREE.PlaneGeometry(OPEN_W, 1).translate(0, -0.5, 0);
  const shutter = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(shutterGeometry, paints.solid);
  shutter.position.set(0, OPEN_TOP - 0.05, -0.06);
  shutter.receiveShadow = true;
  shutter.visible = false;
  group.add(shutter);
  const handle = mesh(new Kit().box(OPEN_W, 0.07, 0.06, 0, -0.07, 0.02, "#4b4e55").box(0.5, 0.05, 0.05, 0, 0.03, 0.05, "#c9ccd2").build(), paints.solid, false);
  handle.position.set(0, FLOOR, -0.06);
  group.add(handle);

  let livery: THREE.Texture | null = null;
  let stocked = false;
  let open = 0;

  const setOpen = (value: number) => {
    open = value;
    const drop = (OPEN_TOP - 0.05 - FLOOR) * (1 - open);
    shutter.visible = drop > 0.04;
    shutter.scale.y = Math.max(drop, 0.001);
    handle.position.y = OPEN_TOP - 0.05 - drop + 0.05;
    if (livery) livery.repeat.set(1, 1 - open);
  };

  const stock = () => {
    if (stocked) return;
    stocked = true;
    const face = mesh(new THREE.PlaneGeometry(W - 0.26, (W - 0.26) * (300 / 1400)).translate(0, 0.58, 0), paints.board(`/street/sign-${slug}.webp`));
    sign.add(face);
    const m = paints.board(`/street/shutter-${slug}.webp`, 0.3);
    livery = m.map;
    if (m.map) m.map.wrapT = THREE.ClampToEdgeWrapping;
    shutter.material = m;
    setOpen(open);
  };

  setOpen(0);
  return { group, slug, setOpen, screen, stock };
}

/** Hidayah gets a tiled gateway rather than a shopfront, with a prayer times board. */
export function gateway(paints: Paints): Building {
  const group = new THREE.Group();
  const solid = new Kit();
  const tile = new Kit(0.42);
  const brick = new Kit(0.5);
  const inside = new Kit();
  const shade = new Shade();
  const W = 7, H = 8.2;
  const white = "#f1ead6", gold = "#d9a93f", stone = "#d8c3a0";

  brick.box(W, H, 3, 0, 0, -3.1, "#ffffff");
  // Iwan: a wall with a pointed arch cut out of it.
  const wall = new THREE.Shape();
  wall.moveTo(-W / 2, 0);
  wall.lineTo(W / 2, 0);
  wall.lineTo(W / 2, H);
  wall.lineTo(-W / 2, H);
  wall.closePath();
  const arch = archShape(4.7, 5.5, 2.5);
  wall.holes.push(new THREE.Path(arch.getPoints(14)));
  tile.slab(wall, 0.5, 0, 0, -0.5, "#ffffff", [0, 0, 0], 14);
  const rim = archShape(5.0, 5.72, 2.6);
  rim.holes.push(new THREE.Path(archShape(4.66, 5.48, 2.5).getPoints(14)));
  solid.slab(rim, 0.1, 0, 0, 0, gold, [0, 0, 0], 14);
  for (const s of [-1, 1]) {
    solid.box(0.16, H, 0.12, s * (W / 2 - 0.08), 0, 0.02, white);
    solid.box(0.1, H - 0.4, 0.08, s * (W / 2 - 0.42), 0.2, 0.02, gold);
  }
  solid.box(W + 0.1, 0.2, 0.2, 0, H - 0.1, 0.02, white);
  solid.box(W - 0.8, 0.09, 0.08, 0, 7.72, 0.02, gold);
  solid.box(W - 0.8, 0.09, 0.08, 0, 6.02, 0.02, gold);
  for (let i = 0; i < 11; i++) solid.slab(archShape(0.52, 0.66), 0.14, -W / 2 + 0.36 + i * 0.628, H + 0.1, -0.1, i % 2 ? white : "#14508c", [0, 0, 0], 5);
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.12);
    solid.cyl(0.34, H + 1.3, x, 0, -0.1, stone, 0.82, 12);
    for (let i = 0; i < 6; i++) solid.cyl(0.38, 0.09, x, 1 + i * 1.35, -0.1, i % 2 ? "#1c9a96" : "#14508c", 1, 12);
    solid.cyl(0.46, 0.16, x, H + 1.2, -0.1, white, 1, 12);
    for (let i = 0; i < 6; i++) solid.cyl(0.035, 0.7, x + Math.cos((i * Math.PI) / 3) * 0.3, H + 1.36, -0.1 + Math.sin((i * Math.PI) / 3) * 0.3, white, 1, 6);
    solid.cyl(0.44, 0.1, x, H + 2.04, -0.1, white, 1, 12);
    solid.ball(0.36, x, H + 2.36, -0.1, white, 1.1, 14);
    solid.cyl(0.03, 0.42, x, H + 2.7, -0.1, gold, 0.2, 6);
  }
  solid.cyl(1.5, 0.7, 0, H, -3, stone, 1, 20);
  solid.ball(1.6, 0, H + 1.25, -3, white, 1.02, 22);
  solid.cyl(0.09, 1, 0, H + 2.7, -3, gold, 0.2, 8);
  solid.torus(0.16, 0.035, 0, H + 3.75, -3, gold, [0, 0, 0.9], Math.PI * 1.5, 12);

  step(solid, W, "#cdbfa5");
  PROPS.hidayah(solid);
  // Recess.
  inside.box(4.9, 5.7, 0.05, 0, FLOOR, -1.55, "#e9d3a2");
  inside.box(4.9, 0.02, 1.2, 0, FLOOR, -1, "#8a5a3c");
  for (const s of [-1, 1]) inside.box(0.04, 5.6, 1.2, s * 2.42, FLOOR, -1, "#a98c5e");
  for (let i = 0; i < 7; i++) for (let r = 0; r < 3; r++) inside.slab(archShape(0.62, 0.5), 0.12 + r * 0.05, (i - 3) * 0.66 + (r % 2) * 0.33, 3.72 + r * 0.42, -1.52, r % 2 ? "#d9b36a" : "#f3e4bf", [0, 0, 0], 5);
  inside.box(SCREEN.w + 0.3, SCREEN.h + 0.3, 0.08, 0, SCREEN.y - SCREEN.h / 2 - 0.15, SCREEN.z - 0.7, "#c9962e");
  inside.box(SCREEN.w + 0.14, SCREEN.h + 0.14, 0.09, 0, SCREEN.y - SCREEN.h / 2 - 0.07, SCREEN.z - 0.7, "#1a1715");
  inside.box(SCREEN.w + 0.5, 0.42, 0.3, 0, FLOOR, SCREEN.z - 0.72, "#14508c");
  shade
    .ground(-W / 2, 0.02, W / 2, 0.8, FLOOR + 0.004, [0, 0, 0.4, 0.4])
    .ground(-W / 2 - 0.1, 1.37, W / 2 + 0.1, 1.95, 0.012, [0, 0, 0.5, 0.5]);

  group.add(mesh(brick.build(), paints.brick), mesh(tile.build(), paints.tile), mesh(solid.build(), paints.solid));
  group.add(mesh(inside.build(), paints.inside, false, false), mesh(shade.build(), paints.shade, false, false));

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ color: "#1a1715" }));
  screen.position.set(0, SCREEN.y, SCREEN.z - 0.64);
  group.add(screen);

  let stocked = false;
  const stock = () => {
    if (stocked) return;
    stocked = true;
    const bw = W - 0.9;
    const band = mesh(new THREE.PlaneGeometry(bw, bw * (300 / 1400)), paints.board("/street/band-hidayah.webp", 0.6), false);
    band.position.set(0, 6.86, 0.03);
    group.add(band);
  };
  return { group, slug: "hidayah", screen, stock, setOpen: () => {} };
}

/** The end wall with the painted advertisement that opens the page. */
export function mural(paints: Paints): Building {
  const group = new THREE.Group();
  const solid = new Kit();
  const brick = new Kit(0.5);
  const panes = new Kit();
  const shade = new Shade();
  const W = 9.4, H = 7.4;
  brick.box(W, H, 5, 0, 0, -2.5, "#ffffff");
  solid.box(W + 0.12, 0.5, 0.16, 0, 0, 0, "#8d7f6d");
  solid.box(W + 0.16, 0.16, 0.34, 0, H - 0.02, 0.02, "#dccba6");
  for (let i = 0; i < 13; i++) brick.slab(archShape(0.6, 0.72), 0.24, -W / 2 + 0.36 + i * 0.723, H + 0.14, -0.2, "#ffffff", [0, 0, 0], 5);
  // Brick piers at either end.
  for (const s of [-1, 1]) brick.box(0.42, H, 0.22, s * (W / 2 - 0.2), 0, 0.05, "#f0dccf");
  solid.box(1.7, 1.9, 1.6, 2.6, H, -2.6, "#cdb48c");
  solid.box(1.9, 0.12, 1.8, 2.6, H + 1.9, -2.6, "#e8dcc0");
  panes.box(0.6, 0.8, 0.04, 2.6, H + 0.8, -1.79, "#2c3b4f");
  solid.cyl(0.55, 1.1, -2.6, H + 0.4, -2, "#2a6fb0", 0.92, 14);
  solid.box(1.4, 0.4, 1.3, -2.6, H, -2, "#a09584");
  charpai(solid, 0, H, -1.6);
  solid.box(W, FLOOR * 0.6, 1.4, 0, 0, 0.72, "#b7a78e");
  chair(solid, 3.7, FLOOR * 0.6, 0.8, -0.3);
  crate(solid, -3.9, FLOOR * 0.6, 0.72, 0.6, "#b5854e", 0.2);
  shade
    .wall(-W / 2, 0.18, W / 2, 1.1, 0.055, [0.45, 0.45, 0, 0])
    .ground(-W / 2, 0.02, W / 2, 0.7, FLOOR * 0.6 + 0.004, [0, 0, 0.4, 0.4])
    .ground(-W / 2 - 0.1, 1.42, W / 2 + 0.1, 1.95, 0.012, [0, 0, 0.5, 0.5]);
  group.add(mesh(brick.build(), paints.brick), mesh(solid.build(), paints.solid), mesh(panes.build(), paints.panes), mesh(shade.build(), paints.shade, false, false));
  const ad = paints.board("/street/wall-hero.webp", 0.62);
  ad.transparent = true;
  const face = mesh(new THREE.PlaneGeometry(8.05, 8.05 * (1560 / 2048)), ad, false);
  face.position.set(0, 3.98, 0.02);
  group.add(face);
  // Two lamps leaning over the wall.
  const lamps = new Kit();
  for (const x of [-2.4, 2.4]) {
    lamps.bar([x, H - 0.1, 0.1], [x, H + 0.1, 0.9], 0.03, "#30333a");
    lamps.cyl(0.24, 0.2, x, H - 0.12, 0.95, "#1f5c50", 0.35, 12);
  }
  group.add(mesh(lamps.build(), paints.solid));
  return { group };
}

/** A long wall pasted with the forty small web projects. */
export function posterWall(paints: Paints): Building {
  const group = new THREE.Group();
  const brick = new Kit(0.5);
  const solid = new Kit();
  const shade = new Shade();
  const W = 10.4, H = 5.9;
  brick.box(W, H, 0.6, 0, 0, -0.3, "#ffffff");
  solid.box(W + 0.14, 0.2, 0.76, 0, H, -0.3, "#dccba6");
  solid.box(W, 0.4, 0.14, 0, 0, 0, "#8d7f6d");
  solid.box(W, FLOOR * 0.6, 1.4, 0, 0, 0.72, "#b7a78e");
  ladder(solid, 4.3, 0.18, 1.05, 3.9, 0.9);
  solid.cyl(0.18, 0.3, 3.55, 0.18, 0.9, "#8f939b", 1.15, 12);
  solid.bar([3.55, 0.4, 0.9], [3.75, 1.0, 0.85], 0.02, "#a8763f");
  charpai(solid, -3.4, 0.18, 0.85);
  shade.wall(-W / 2, 0.18, W / 2, 0.9, 0.012, [0.45, 0.45, 0, 0]).ground(-W / 2, 1.42, W / 2, 1.95, 0.012, [0, 0, 0.5, 0.5]);
  group.add(mesh(brick.build(), paints.brick), mesh(solid.build(), paints.solid), mesh(shade.build(), paints.shade, false, false));
  let stocked = false;
  const stock = () => {
    if (stocked) return;
    stocked = true;
    const m = paints.board("/street/wall-posters.webp", 0.55);
    m.transparent = true;
    const face = mesh(new THREE.PlaneGeometry(9.6, 4.8), m, false);
    face.position.set(0, 3.2, 0.02);
    group.add(face);
  };
  return { group, stock };
}

/** Where the street ends: a tea stall, a bench and somewhere to talk. */
export function teaStall(paints: Paints): Building {
  const group = new THREE.Group();
  const solid = new Kit();
  const brick = new Kit(0.5);
  const inside = new Kit();
  const shade = new Shade();
  const W = 5.2;
  const green = "#0d5b45", red = "#e23b2e", cream = "#fbf4df";
  brick.box(9.6, 2.6, 0.4, 0.6, 0, -2.6, "#ffffff");
  solid.box(9.7, 0.12, 0.52, 0.6, 2.6, -2.6, "#dccba6");
  solid.box(W + 1.4, 0.2, 3.6, 0, 0, -0.3, "#b7a78e");
  for (const s of [-1, 1]) for (const z of [0.7, -1.7]) solid.box(0.12, 3.2, 0.12, (s * W) / 2, 0.2, z, green);
  // Corrugated roof.
  for (let i = 0; i < 28; i++) solid.cyl(0.11, 3.3, -W / 2 - 0.26 + i * 0.212, 1.98, -0.42, i % 2 ? "#9aa0a6" : "#b9bec3", 1, 6, [Math.PI / 2 + 0.1, 0, 0]);
  inside.box(W, 1.0, 0.7, 0, 0.2, 0.3, green);
  for (let i = 0; i < 9; i++) inside.box(0.46, 0.7, 0.02, -W / 2 + 0.36 + i * 0.56, 0.34, 0.66, i % 2 ? red : "#f4c21b");
  inside.box(W + 0.1, 0.06, 0.84, 0, 1.2, 0.3, "#caa273");
  inside.box(W, 2.1, 0.05, 0, 1.2, -1.66, "#d8b271");
  for (let r = 0; r < 3; r++) {
    inside.box(W - 0.4, 0.04, 0.3, 0, 1.62 + r * 0.5, -1.5, "#7a4d2c");
    for (let i = 0; i < 17; i++) inside.cyl(0.075, 0.24 + ((i * 7) % 5) * 0.03, -W / 2 + 0.42 + i * 0.273, 1.66 + r * 0.5, -1.48, [red, "#f4c21b", cream, "#1c9a96", "#e65c9c"][(i * 3 + r) % 5], 0.9, 8);
  }
  // Kettle, stove, cups.
  inside.box(0.7, 0.16, 0.5, -1.5, 1.26, 0.3, "#30333a");
  inside.cyl(0.26, 0.3, -1.5, 1.42, 0.3, "#c9ccd2", 0.62, 14);
  inside.ball(0.05, -1.5, 1.76, 0.3, "#30333a", 1, 6);
  inside.torus(0.17, 0.02, -1.5, 1.72, 0.3, "#30333a", [0, 0, 0], Math.PI, 10);
  inside.bar([-1.28, 1.5, 0.3], [-1.04, 1.72, 0.34], 0.035, "#c9ccd2", 7);
  for (let i = 0; i < 7; i++) {
    inside.cyl(0.055, 0.13, 0.1 + i * 0.19, 1.26, 0.42 + (i % 2) * 0.12, cream, 1.2, 9);
    inside.cyl(0.056, 0.015, 0.1 + i * 0.19, 1.37, 0.42 + (i % 2) * 0.12, "#a9683a", 1, 9);
  }
  inside.box(0.62, 0.36, 0.34, 1.95, 1.26, 0.2, "#e9dfc6");
  for (let i = 0; i < 4; i++) inside.cyl(0.11, 0.05, 1.78 + (i % 2) * 0.3, 1.62 + Math.floor(i / 2) * 0.05, 0.2, "#c98a45", 1, 9);
  charpai(solid, -4.1, 0, 1.3, 2.1, 1);
  chair(solid, 3.5, 0, 1.0, -0.6);
  chair(solid, 4.35, 0, 1.5, -1.2, "#c2246f");
  solid.cyl(0.32, 0.05, 3.75, 0.52, 1.75, "#1c9a96", 1, 14);
  solid.cyl(0.03, 0.52, 3.75, 0, 1.75, "#30333a", 1, 6);
  solid.cyl(0.05, 0.12, 3.68, 0.57, 1.72, cream, 1.2, 8);
  solid.cyl(0.05, 0.12, 3.88, 0.57, 1.8, cream, 1.2, 8);
  shade
    .ground(-W / 2 - 0.7, 0.66, W / 2 + 0.7, 1.4, 0.215, [0, 0, 0.45, 0.45])
    .ground(-5.3, 0.7, -2.95, 1.95, 0.014, [0.32, 0.32, 0.32, 0.32])
    .ground(-W / 2 - 0.8, 1.5, W / 2 + 0.8, 2.0, 0.012, [0, 0, 0.45, 0.45]);

  // Neem tree over the stall.
  const rnd = random(77);
  solid.cyl(0.34, 3.6, 4.6, 0, -1.3, "#5a4030", 0.7, 9, [0, 0, 0.05]);
  solid.bar([4.5, 3.3, -1.3], [3.1, 5.2, -1.1], 0.14, "#5a4030", 7);
  solid.bar([4.5, 3.3, -1.3], [5.9, 5.3, -1.6], 0.14, "#5a4030", 7);
  const leaves = ["#2f6437", "#3f7a3e", "#548d45", "#6ba04c"];
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2, r = rnd() * 2.2;
    solid.ball(0.5 + rnd() * 0.5, 4.4 + Math.cos(a) * r * 1.15, 5.6 + rnd() * 1.9 - r * 0.2, -1.3 + Math.sin(a) * r * 0.6, leaves[i % 4], 0.8, 7);
  }

  group.add(mesh(brick.build(), paints.brick), mesh(solid.build(), paints.solid), mesh(inside.build(), paints.inside), mesh(shade.build(), paints.shade, false, false));
  const menu = mesh(decal("menu", 0.9, 2.05, 2.55, 0.78), paints.decals);
  const flower = mesh(mergeGeometries([decal("flower", 0.9, -2.05, 2.42, 0.78), decal("prayer", 1.5, 0, 2.98, -1.6)]), paints.decals);
  group.add(menu, flower);
  let stocked = false;
  const stock = () => {
    if (stocked) return;
    stocked = true;
    const face = mesh(new THREE.PlaneGeometry(5.4, 5.4 * (300 / 1400)), paints.board("/street/sign-chai.webp"));
    face.position.set(0, 4.05, 1.0);
    group.add(face);
    const back = mesh(new Kit().box(5.5, 1.24, 0.08, 0, 0, 0, "#3d2c22").build(), paints.solid);
    back.position.set(0, 3.43, 0.95);
    group.add(back);
  };
  return { group, stock };
}
