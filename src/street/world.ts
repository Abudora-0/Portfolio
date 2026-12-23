import * as THREE from "three";
import { Kit, Shade, random } from "./kit";
import { archShape } from "./facade";
import { decal, type Paints } from "./materials";
import { bicycle, motorbike } from "./props";
import { STOPS, STREET_END, STREET_START } from "./layout";
import type { Mood } from "./mood";

function mesh(g: THREE.BufferGeometry, m: THREE.Material, cast = false, receive = false) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = receive;
  return o;
}

/* Sky ------------------------------------------------------------------ */

const SKY_W = 260;
const SKY_H = 120;

export function sky() {
  const material = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color() },
      low: { value: new THREE.Color() },
      disc: { value: new THREE.Color() },
      sun: { value: new THREE.Vector2() },
      stars: { value: 0 },
    },
    vertexShader: `varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 p; uniform vec3 top, low, disc; uniform vec2 sun; uniform float stars;
      float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float h = clamp(p.y / 46.0, 0.0, 1.0);
        vec3 c = mix(low, top, pow(h, 0.62));
        float d = distance(p, sun);
        c += disc * (smoothstep(26.0, 0.0, d) * 0.22);
        c = mix(c, disc * 1.15 + 0.08, smoothstep(3.0, 2.7, d));
        vec2 cell = floor(p * 0.9), f = fract(p * 0.9) - 0.5;
        float s = step(0.972, hash(cell)) * smoothstep(0.16, 0.02, length(f - (hash(cell + 7.0) - 0.5) * 0.5));
        c += s * stars * h * 1.2;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(SKY_W, SKY_H).translate(0, SKY_H / 2 - 24, 0), material);
  o.renderOrder = -10;
  o.frustumCulled = false;
  return {
    object: o,
    set(mood: Mood, light: THREE.Vector3) {
      const u = material.uniforms;
      u.top.value.copy(mood.skyTop);
      u.low.value.copy(mood.skyLow);
      u.disc.value.copy(mood.sun);
      u.stars.value = mood.stars;
      u.sun.value.set(light.x * 34 - 8, 8 + Math.max(0, light.y - 0.28) * 46);
    },
  };
}

/* Skyline -------------------------------------------------------------- */

export function skyline() {
  const far = new Kit();
  const near = new Kit();
  const lights: number[] = [];
  const rnd = random(31);

  // Badshahi Mosque: sandstone body, three marble domes, four minarets.
  const mx = -16;
  const sand = "#b98071", marble = "#e9dfd6";
  far.box(21, 4.4, 2, mx, 0, -34, sand);
  far.box(6.4, 7, 2.2, mx, 0, -34, sand);
  far.slab(archShape(3.4, 5.6), 0.1, mx, 0, -32.9, "#8e5b52");
  for (let i = 0; i < 10; i++) if (Math.abs(i - 4.5) > 1.6) far.slab(archShape(1.2, 2.9), 0.1, mx - 9 + i * 2, 0.4, -32.95, "#94625a");
  for (const [dx, r, y] of [[-5.6, 2, 4.4], [0, 2.7, 7], [5.6, 2, 4.4]]) {
    far.cyl(r * 0.86, 1, mx + dx, y, -34, marble, 1, 18);
    far.ball(r, mx + dx, y + 1 + r * 0.62, -34, marble, 0.98, 20);
    far.cyl(0.16, 1.7, mx + dx, y + 1 + r * 1.5, -34, marble, 0.1, 6);
  }
  for (const dx of [-12.4, 12.4]) {
    far.cyl(1, 12.6, mx + dx, 0, -34, sand, 0.72, 10);
    for (const y of [4.4, 8.4, 12]) far.cyl(1.05, 0.34, mx + dx, y, -34, "#cf9c8c", 1, 10);
    far.cyl(0.72, 1.5, mx + dx, 12.4, -34, marble, 1, 8);
    far.ball(0.84, mx + dx, 14.3, -34, marble, 1, 12);
  }
  // Minar-e-Pakistan with its petal base.
  const px = 8;
  for (let i = 0; i < 9; i++) far.add(new THREE.ConeGeometry(1.3, 4.6, 5), "#dcd3cb", [px + (i - 4) * 0.72, 2.6, -36 + Math.abs(i - 4) * 0.2], [0.7, 1, 0.5], [0, 0, -(i - 4) * 0.1]);
  far.cyl(1.25, 14.4, px, 1, -36, "#e6ddd4", 0.52, 12);
  for (const y of [6, 9.6, 13]) far.cyl(1.3 - y * 0.03, 0.4, px, y, -36, "#f1e9e0", 1, 12);
  far.ball(0.86, px, 15.8, -36, "#f1e9e0", 1.1, 12);
  far.cyl(0.08, 1.7, px, 16.6, -36, "#f1e9e0", 0.2, 5);

  // Jumbled rooftops in the middle distance.
  let x = -46;
  while (x < 46) {
    const w = 2.4 + rnd() * 3.4;
    const h = 3.6 + rnd() * 3.8;
    const c = ["#b98f7e", "#c9a88b", "#a98b83", "#bfa39a", "#a7796a"][Math.floor(rnd() * 5)];
    near.box(w, h, 2, x + w / 2, 0, -16, c);
    near.box(w + 0.16, 0.2, 2.2, x + w / 2, h, -16, "#d6bda6");
    if (rnd() > 0.45) near.cyl(0.5, 1, x + w * 0.3, h + 0.2, -16, rnd() > 0.5 ? "#4d7ea3" : "#8f8d8a", 0.92, 9);
    if (rnd() > 0.5) near.box(w * 0.42, 1.5, 1.4, x + w * 0.7, h, -16.4, c);
    if (rnd() > 0.55) near.bar([x + w * 0.6, h, -16], [x + w * 0.6, h + 2.3, -16], 0.04, "#6c625f", 4);
    for (let i = 0; i < w - 1; i++) {
      for (let j = 1; j < h - 1.2; j += 1.5) {
        near.box(0.56, 0.84, 0.05, x + 0.9 + i * 1.05, j + 0.4, -14.98, "#6d5a5e");
        if (rnd() > 0.52) lights.push(x + 0.9 + i * 1.05, j + 0.82, -14.9);
      }
    }
    x += w + 0.08 + (rnd() > 0.8 ? 1.2 : 0);
  }

  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ vertexColors: true });
  group.add(mesh(far.build(), material), mesh(near.build(), material));
  const lit = new THREE.BufferGeometry();
  lit.setAttribute("position", new THREE.Float32BufferAttribute(lights, 3));
  const lamp = new THREE.PointsMaterial({ color: "#ffcf87", size: 0.62, transparent: true, opacity: 0 });
  group.add(new THREE.Points(lit, lamp));
  group.traverse((o) => (o.frustumCulled = false));

  const tint = new THREE.Color();
  return {
    group,
    set(mood: Mood) {
      tint.copy(mood.ambientSky).lerp(mood.sun, 0.35);
      material.color.copy(tint).multiplyScalar(0.34 + mood.sunPower * 0.21 * (1 - mood.stars * 0.7));
      lamp.opacity = mood.lamps * 0.95;
      lamp.visible = mood.lamps > 0.02;
    },
  };
}

/* Kites ---------------------------------------------------------------- */

const KITE_COLORS = ["#e23b2e", "#f4c21b", "#c2246f", "#1c9a96", "#2b6fd1", "#f7f1df", "#6bbf3c", "#f07c2a"];

export function kites(count = 15) {
  const shape = new Kit();
  const s = new THREE.Shape();
  s.moveTo(0, 0.72);
  s.quadraticCurveTo(0.42, 0.42, 0.74, 0);
  s.lineTo(0, -0.72);
  s.lineTo(-0.74, 0);
  s.quadraticCurveTo(-0.42, 0.42, 0, 0.72);
  shape.slab(s, 0.012, 0, 0, 0, "#ffffff");
  const t = new THREE.Shape();
  t.moveTo(0, -0.62);
  t.lineTo(0.2, -0.98);
  t.lineTo(-0.2, -0.98);
  t.closePath();
  shape.slab(t, 0.012, 0, 0, 0.004, "#d6d2c8");
  shape.box(0.025, 1.42, 0.016, 0, -0.71, 0.012, "#5b4632");

  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: "#ffffff", emissiveIntensity: 0.08 });
  const flock = new THREE.InstancedMesh(shape.build(), material, count);
  flock.frustumCulled = false;
  const rnd = random(5);
  const home = Array.from({ length: count }, (_, i) => ({
    x: -19 + (i * 38) / count + rnd() * 2,
    y: 6.6 + rnd() * 6.4,
    z: -4 - rnd() * 9,
    speed: 0.35 + rnd() * 0.5,
    phase: rnd() * 6.28,
    size: 0.62 + rnd() * 0.42,
  }));
  /** Seconds since each kite was cut loose, or null while it flies. */
  const loose: (number | null)[] = home.map(() => null);
  home.forEach((_, i) => flock.setColorAt(i, new THREE.Color(KITE_COLORS[i % KITE_COLORS.length])));

  const strings = new Float32Array(count * 6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute("position", new THREE.BufferAttribute(strings, 3));
  const lineMaterial = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.4 });
  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
  lines.frustumCulled = false;

  const group = new THREE.Group();
  group.add(flock, lines);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), k = new THREE.Vector3();

  return {
    group,
    set(mood: Mood) {
      group.visible = mood.stars < 0.85;
      lineMaterial.opacity = 0.4 * (1 - mood.stars);
    },
    /** Nearest flying kite within `reach` of a point on screen, or -1. */
    hit(camera: THREE.Camera, ndc: THREE.Vector2, aspect: number, reach = 0.07) {
      let best = -1, near = reach;
      home.forEach((_, i) => {
        if (loose[i] !== null || !group.visible) return;
        flock.getMatrixAt(i, m);
        p.setFromMatrixPosition(m).add(group.position).project(camera);
        const away = Math.hypot((p.x - ndc.x) * aspect, p.y - ndc.y);
        if (away < near) {
          near = away;
          best = i;
        }
      });
      return best;
    },
    cut(i: number) {
      loose[i] = 0;
    },
    update(time: number, dt: number) {
      home.forEach((h, i) => {
        const a = time * h.speed + h.phase;
        p.set(h.x + Math.sin(a) * 1.3, h.y + Math.sin(a * 1.7) * 0.55, h.z);
        e.set(-0.25, 0.2 * Math.sin(a * 1.3), Math.cos(a) * 0.55 + Math.sin(a * 5.1) * 0.05);
        let size = h.size;
        const cut = loose[i];
        if (cut !== null) {
          const t = cut + dt;
          loose[i] = t > 9 ? null : t;
          // Drifts off on the wind, then a new one goes up in its place.
          const gone = Math.min(t, 6);
          p.x += gone * 1.5 + Math.sin(gone * 3) * 0.5;
          p.y -= gone * gone * 0.22 + gone * 0.25;
          e.z += Math.sin(gone * 4) * 1.1;
          size *= t < 5 ? 1 : t < 6 ? 6 - t : 0;
          if (t > 6) p.set(h.x, h.y, h.z);
          if (t > 8) size = h.size * (t - 8);
        }
        m.compose(p, q.setFromEuler(e), k.setScalar(Math.max(size, 0.0001)));
        flock.setMatrixAt(i, m);
        if (cut === null) strings.set([p.x, p.y, p.z, p.x - 7 * Math.sign(h.x || 1), p.y - 13, p.z + 3], i * 6);
        else strings.fill(0, i * 6, i * 6 + 6);
      });
      flock.instanceMatrix.needsUpdate = true;
      lineGeometry.attributes.position.needsUpdate = true;
    },
  };
}

/* Ground, poles, wires ------------------------------------------------- */

/** Middle of every alley, where the poles and parked bikes go. */
function gaps() {
  const out: { x: number; width: number }[] = [];
  for (let i = 1; i < STOPS.length; i++) {
    const a = STOPS[i - 1], b = STOPS[i];
    const x0 = a.x + a.width / 2, x1 = b.x - b.width / 2;
    if (x1 - x0 > 1) out.push({ x: (x0 + x1) / 2, width: x1 - x0 });
  }
  return out;
}

export function ground(paints: Paints) {
  const group = new THREE.Group();
  const x0 = STREET_START - 40, x1 = STREET_END + 40;
  const mid = (x0 + x1) / 2, len = x1 - x0;
  const road = new Kit(0.22);
  road.box(len, 0.1, 60, mid, -0.1, 31, "#8d8782");
  road.box(len, 0.1, 8, mid, -0.11, -3, "#9c8b78");
  const solid = new Kit();
  // Kerb in municipal black and yellow.
  for (let i = 0; i < len / 0.8; i++) solid.box(0.8, 0.13, 0.16, x0 + 0.4 + i * 0.8, 0, 2.05, i % 2 ? "#e9b824" : "#2a2a2c");
  solid.box(len, 0.06, 0.62, mid, 0, 1.68, "#a99c8a");
  const rnd = random(9);
  for (let x = x0 + 4; x < x1; x += 11 + rnd() * 5) {
    solid.cyl(0.36, 0.015, x, 0, 3.2 + rnd() * 1.6, "#57524e", 1, 18);
    solid.torus(0.36, 0.02, x, 0.012, 3.2 + rnd() * 0.01, "#3f3b38", [Math.PI / 2, 0, 0], Math.PI * 2, 18);
  }
  // Low wall on the open ground to the left, so the skyline has something to stand on.
  const brick = new Kit(0.5);
  brick.box(26, 1.9, 0.4, STREET_START - 13, 0, -4.4, "#ffffff");
  solid.box(26, 0.14, 0.54, STREET_START - 13, 1.9, -4.4, "#dccba6");
  brick.box(30, 1.9, 0.4, STREET_END + 15.4, 0, -4.4, "#ffffff");
  solid.box(30, 0.14, 0.54, STREET_END + 15.4, 1.9, -4.4, "#dccba6");
  // Back walls closing the alleys.
  for (const g of gaps()) {
    brick.box(g.width + 0.5, 4.4, 0.3, g.x, 0, -3.4, "#d9c0b2");
    solid.box(g.width + 0.5, 0.1, 5, g.x, 0, -1, "#8f8170");
  }

  // Peepal tree at the corner.
  const t = random(21);
  const tx = STREET_START - 5.4;
  solid.cyl(0.5, 3.4, tx, 0, -2.4, "#5a4030", 0.66, 10, [0, 0, -0.06]);
  solid.bar([tx + 0.1, 3.1, -2.4], [tx - 1.5, 4.8, -2.2], 0.17, "#5a4030", 7);
  solid.bar([tx + 0.1, 3.1, -2.4], [tx + 1.3, 5, -2.7], 0.17, "#5a4030", 7);
  solid.cyl(1.15, 0.5, tx, 0, -2.4, "#cdbfa5", 1, 16);
  const leaves = ["#2f6437", "#3f7a3e", "#548d45", "#6ba04c"];
  for (let i = 0; i < 32; i++) {
    const a = t() * Math.PI * 2, r = t() * 1.9;
    solid.ball(0.46 + t() * 0.46, tx + Math.cos(a) * r * 1.2, 5 + t() * 1.7 - r * 0.24, -2.4 + Math.sin(a) * r * 0.6, leaves[i % 4], 0.82, 7);
  }

  const parked = gaps();
  parked.forEach((g, i) => {
    if (i % 3 === 0) motorbike(solid, g.x + 0.1, 0.06, 1.55, ["#c8202c", "#1a1b20", "#1f4fa3"][i % 3]);
    if (i % 3 === 1) bicycle(solid, g.x, 0.06, 1.55, "#1f5c50");
    if (i % 3 === 2) motorbike(solid, g.x, 0.06, 1.55, "#1a1b20");
  });
  group.add(mesh(road.build(), paints.road, false, true), mesh(solid.build(), paints.solid, true, true), mesh(brick.build(), paints.brick, true, true));
  return group;
}

export function overhead(paints: Paints) {
  const group = new THREE.Group();
  const solid = new Kit();
  const poles = gaps().map((g) => g.x - g.width * 0.28);
  poles.unshift(STREET_START - 0.7);
  poles.push(STREET_END + 0.6);
  const lampAt: [number, number, number][] = [];
  const Z = 1.72;
  poles.forEach((x, i) => {
    solid.cyl(0.11, 8.8, x, 0, Z, "#8c8a86", 0.72, 8);
    for (const y of [7.4, 8]) solid.box(1.5, 0.08, 0.09, x, y, Z, "#6b5a49");
    for (const y of [7.48, 8.08]) for (const dx of [-0.65, -0.25, 0.25, 0.65]) solid.cyl(0.045, 0.13, x + dx, y, Z, "#e6e2d6", 0.6, 6);
    solid.box(0.34, 0.5, 0.22, x, 2.5, Z + 0.12, "#7b7f86");
    if (i % 2) {
      solid.cyl(0.27, 0.72, x + 0.36, 6.3, Z, "#7f858c", 1, 10);
      solid.cyl(0.29, 0.06, x + 0.36, 7, Z, "#6a7077", 1, 10);
    }
    solid.bar([x, 6, Z], [x, 6.4, Z + 1.05], 0.03, "#6a7077");
    solid.box(0.22, 0.08, 0.42, x, 6.34, Z + 1.15, "#d7d4cb");
    lampAt.push([x, 6.3, Z + 1.18]);
  });
  const rnd = random(3);
  for (let i = 1; i < poles.length; i++) {
    const a = poles[i - 1], b = poles[i];
    for (const y of [7.6, 8.2]) for (const dx of [-0.65, -0.25, 0.25, 0.65]) solid.wire([a + dx, y, Z], [b + dx, y, Z], 0.35 + rnd() * 0.35, 0.012, "#26272b", 7);
    // Keep the name on the first wall and the Hidayah gate clear.
    if (i === 1 || i === 7) continue;
    // The unofficial connections.
    for (let k = 0; k < 4; k++) solid.wire([a, 5.6 + rnd() * 1.2, Z], [b, 5.6 + rnd() * 1.2, Z], 0.25 + rnd() * 0.4, 0.014, k === 1 ? "#5a1f1f" : "#1d1e22", 8);
    for (let k = 0; k < 3; k++) {
      const hx = a + (b - a) * (0.2 + rnd() * 0.6);
      solid.wire([a, 6.6 + rnd(), Z], [hx, 5.6 + rnd() * 2, 0.05], 0.4 + rnd() * 0.4, 0.011, "#1d1e22", 6);
    }
    // Pigeons.
    if (i % 2 === 1) {
      const n = 3 + Math.floor(rnd() * 4);
      for (let k = 0; k < n; k++) {
        const px = a + (b - a) * (0.38 + k * 0.035);
        const sag = 4 * 0.35 * ((px - a) / (b - a)) * (1 - (px - a) / (b - a));
        solid.ball(0.075, px, 8.28 - sag * 1.2, Z, k % 3 ? "#7d8492" : "#e9e6de", 0.85, 7);
        solid.ball(0.04, px + 0.06, 8.37 - sag * 1.2, Z, "#59606e", 1, 6);
      }
    }
  }
  group.add(mesh(solid.build(), paints.solid, false, false));
  group.children[0].frustumCulled = false;

  // Festoon bulbs strung between the shopfronts.
  const bulbs: THREE.Vector3[] = [];
  const cord = new Kit();
  const posts: number[] = [];
  STOPS.filter((s) => s.id !== "start" && s.id !== "posters").forEach((s) => posts.push(s.x - s.width / 2, s.x + s.width / 2));
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i - 1], b = posts[i];
    if (b - a < 0.5) continue;
    const sag = Math.min(0.5, (b - a) * 0.075);
    cord.wire([a, 5.36, 1.5], [b, 5.36, 1.5], sag, 0.009, "#26272b", 8);
    const n = Math.max(2, Math.round((b - a) / 0.46));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      bulbs.push(new THREE.Vector3(a + (b - a) * t, 5.36 - sag * 4 * t * (1 - t) - 0.09, 1.5));
    }
  }
  group.add(mesh(cord.build(), paints.solid));
  const bulbMaterial = new THREE.MeshBasicMaterial();
  const bulbMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.062, 1), bulbMaterial, bulbs.length);
  const colors = ["#ffd98a", "#ff6f59", "#7fd6a4", "#ffd98a", "#78b7ff", "#ff8ac0"].map((c) => new THREE.Color(c));
  const m = new THREE.Matrix4();
  const glowColor: number[] = [], glowAt: number[] = [];
  bulbs.forEach((b, i) => {
    bulbMesh.setMatrixAt(i, m.setPosition(b));
    bulbMesh.setColorAt(i, colors[i % 6]);
    glowAt.push(b.x, b.y, b.z + 0.05);
    glowColor.push(...colors[i % 6].toArray());
  });
  lampAt.forEach((l) => {
    glowAt.push(...l);
    glowColor.push(1, 0.82, 0.55);
  });
  bulbMesh.frustumCulled = false;
  group.add(bulbMesh);

  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const ctx = glow.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,.5)");
  g.addColorStop(0.5, "rgba(255,255,255,.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const halo = new THREE.BufferGeometry();
  halo.setAttribute("position", new THREE.Float32BufferAttribute(glowAt, 3));
  halo.setAttribute("color", new THREE.Float32BufferAttribute(glowColor, 3));
  const haloMaterial = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(glow), vertexColors: true, size: 1.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const halos = new THREE.Points(halo, haloMaterial);
  halos.frustumCulled = false;
  group.add(halos);

  // Warm pools of light spilling onto the road.
  const at: number[] = [], shade: number[] = [];
  const pool = (cx: number, cz: number, rx: number, rz: number, c: THREE.Color, y: number) => {
    const N = 20;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2;
      at.push(cx, y, cz, cx + Math.cos(b) * rx, y, cz + Math.sin(b) * rz, cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz);
      shade.push(c.r, c.g, c.b, 0, 0, 0, 0, 0, 0);
    }
  };
  STOPS.forEach((s) => pool(s.x, 1.9, s.width * 0.62, 2.7, new THREE.Color("#ffb05a").multiplyScalar(0.5), 0.14));
  lampAt.forEach(([x]) => pool(x, 3.4, 2.6, 1.9, new THREE.Color("#ffc67d").multiplyScalar(0.34), 0.145));
  const pools = new THREE.BufferGeometry();
  pools.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  pools.setAttribute("color", new THREE.Float32BufferAttribute(shade, 3));
  const poolMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const poolMesh = new THREE.Mesh(pools, poolMaterial);
  poolMesh.frustumCulled = false;
  group.add(poolMesh);

  return {
    group,
    set(mood: Mood) {
      const on = mood.lamps;
      bulbMaterial.color.setScalar(0.5 + on * 0.7);
      haloMaterial.opacity = on;
      poolMaterial.opacity = on;
      halos.visible = poolMesh.visible = on > 0.02;
    },
  };
}

/* Rickshaw ------------------------------------------------------------- */

export function rickshaw(paints: Paints) {
  const group = new THREE.Group();
  const k = new Kit();
  const green = "#16735a", yellow = "#f4c21b", dark = "#22242a", red = "#e23b2e";
  const body = new THREE.Shape();
  body.moveTo(-1.28, 0.34);
  body.lineTo(0.42, 0.34);
  body.lineTo(0.42, 0.5);
  body.lineTo(-0.1, 0.5);
  body.lineTo(-0.1, 0.92);
  body.lineTo(-1.34, 0.98);
  body.quadraticCurveTo(-1.42, 0.62, -1.28, 0.34);
  k.slab(body, 1.16, 0, 0, -0.58, green);
  const nose = new THREE.Shape();
  nose.moveTo(0.42, 0.34);
  nose.lineTo(1.08, 0.36);
  nose.quadraticCurveTo(1.3, 0.62, 1.06, 0.98);
  nose.lineTo(0.92, 1.02);
  nose.quadraticCurveTo(0.96, 0.56, 0.42, 0.5);
  nose.closePath();
  k.slab(nose, 0.92, 0, 0, -0.46, green);
  const roof = new THREE.Shape();
  roof.moveTo(-1.42, 1.62);
  roof.quadraticCurveTo(-1.36, 1.86, -0.9, 1.88);
  roof.lineTo(0.5, 1.84);
  roof.quadraticCurveTo(0.86, 1.8, 0.96, 1.62);
  roof.lineTo(0.84, 1.6);
  roof.lineTo(-1.42, 1.56);
  roof.closePath();
  k.slab(roof, 1.24, 0, 0, -0.62, dark);
  for (const z of [-0.6, 0.6]) {
    k.box(2.3, 0.05, 0.03, -0.24, 1.55, z, yellow);
    k.bar([0.9, 1.6, z * 0.8], [1.04, 1, z * 0.78], 0.03, yellow);
    k.bar([-0.12, 1.58, z], [-0.12, 0.9, z], 0.028, yellow);
    k.bar([-1.34, 1.58, z], [-1.34, 0.96, z], 0.04, dark);
    for (let i = 0; i < 9; i++) k.add(new THREE.ConeGeometry(0.075, 0.14, 4), i % 2 ? red : yellow, [-1.2 + i * 0.25, 1.49, z], [1, 1, 0.3], [Math.PI, 0, 0]);
  }
  k.box(0.02, 0.56, 0.86, 0.98, 1.02, 0, "#b9d3da", [0, 0, 0.24]);
  k.box(0.5, 0.12, 0.96, -0.72, 0.92, 0, red);
  k.box(0.12, 0.5, 0.96, -1.16, 0.96, 0, red);
  k.box(0.36, 0.1, 0.5, 0.18, 0.78, 0, dark);
  k.cyl(0.1, 0.08, 1.19, 0.66, 0, "#fff3c9", 1, 12, [0, 0, -Math.PI / 2]);
  k.bar([0.78, 1.02, -0.3], [0.78, 1.02, 0.3], 0.018, dark);
  k.torus(0.3, 0.035, 1.02, 0.27, 0.16, yellow, [0, 0, 0.3], 2.4, 10);
  // Plate and garland.
  for (let i = 0; i < 9; i++) k.ball(0.035, 1.12 + Math.sin((i / 8) * Math.PI) * 0.03, 0.98 - Math.sin((i / 8) * Math.PI) * 0.12, -0.34 + i * 0.085, i % 2 ? "#f07c2a" : yellow, 1, 6);
  const shell = mesh(k.build(), paints.solid);
  group.add(shell);
  // A painted shadow, so the real shadow map can stay still while it drives.
  const under = new Shade().ground(-1.5, -0.75, 1.35, 0, 0.006, [0.5, 0.45, 0.1, 0.15]).ground(-1.5, 0, 1.35, 0.8, 0.006, [0, 0.05, 0.45, 0.5]);
  group.add(mesh(under.build(), paints.shade));
  const art = new THREE.Mesh(mergeDecals([decal("flower", 0.68, -0.72, 0.68, 0.592), decal("prayer", 1.0, -0.62, 1.7, 0.632)]), paints.decals);
  group.add(art);

  const wheel = new Kit().torus(0.22, 0.06, 0, 0, 0, "#1b1c20").cyl(0.17, 0.05, 0, -0.025, 0, "#c9ccd2", 1, 12, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) wheel.box(0.06, 0.3, 0.06, 0, -0.15, 0, red, [0, 0, (i * Math.PI) / 4]);
  const wheelGeometry = wheel.build();
  const wheels = [[-0.95, 0.56], [-0.95, -0.56], [1.02, 0]].map(([x, z]) => {
    const w = mesh(wheelGeometry, paints.solid);
    w.position.set(x, 0.27, z);
    group.add(w);
    return w;
  });
  group.scale.setScalar(0.98);

  let last: number | null = null;
  return {
    group,
    /** Rolls the wheels by however far the rickshaw has moved. */
    drive(x: number, time: number) {
      const moved = last === null ? 0 : x - last;
      last = x;
      group.position.x = x;
      wheels.forEach((w) => (w.rotation.z -= moved / 0.27));
      shell.position.y = art.position.y = Math.abs(moved) > 0.002 ? Math.sin(time * 38) * 0.009 : 0;
    },
  };
}

function mergeDecals(parts: THREE.BufferGeometry[]) {
  const position: number[] = [], normal: number[] = [], uv: number[] = [];
  for (const p of parts) {
    const g = p.toNonIndexed();
    position.push(...g.attributes.position.array);
    normal.push(...g.attributes.normal.array);
    uv.push(...g.attributes.uv.array);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
