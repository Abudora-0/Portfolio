import * as THREE from "three";

type Vec = [number, number, number];

const tmp = new THREE.Matrix4();
const euler = new THREE.Euler();
const quat = new THREE.Quaternion();
const v = new THREE.Vector3();
const n = new THREE.Vector3();
const col = new THREE.Color();

const unitBox = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const cylinders = new Map<string, THREE.BufferGeometry>();

function cylinder(top: number, segments: number) {
  const key = `${top}/${segments}`;
  let g = cylinders.get(key);
  if (!g) {
    g = new THREE.CylinderGeometry(top, 1, 1, segments).toNonIndexed();
    cylinders.set(key, g);
  }
  return g;
}

/**
 * Collects coloured primitives and bakes them into one mesh, so a whole
 * building costs a single draw call. UVs are world-scaled, which lets every
 * surface share one grime texture.
 */
export class Kit {
  private position: number[] = [];
  private normal: number[] = [];
  private color: number[] = [];
  private uv: number[] = [];

  constructor(private uvScale = 0.25) {}

  get empty() {
    return this.position.length === 0;
  }

  add(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, at: Vec, scale: Vec = [1, 1, 1], rot: Vec = [0, 0, 0]) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const p = g.getAttribute("position");
    const q = g.getAttribute("normal");
    tmp.compose(v.set(...at), quat.setFromEuler(euler.set(...rot)), n.set(...scale));
    const normalMatrix = new THREE.Matrix3().getNormalMatrix(tmp);
    col.set(color);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(tmp);
      n.fromBufferAttribute(q, i).applyMatrix3(normalMatrix).normalize();
      this.position.push(v.x, v.y, v.z);
      this.normal.push(n.x, n.y, n.z);
      this.color.push(col.r, col.g, col.b);
      const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      if (az >= ax && az >= ay) this.uv.push(v.x * this.uvScale, v.y * this.uvScale);
      else if (ax >= ay) this.uv.push(v.z * this.uvScale, v.y * this.uvScale);
      else this.uv.push(v.x * this.uvScale, v.z * this.uvScale);
    }
    return this;
  }

  /** Box centred on x and z, standing on y. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, rot: Vec = [0, 0, 0]) {
    return this.add(unitBox, color, [x, y + h / 2, z], [w, h, d], rot);
  }

  /** Cylinder or cone standing on y. `taper` is top radius over bottom radius. */
  cyl(r: number, h: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, taper = 1, segments = 10, rot: Vec = [0, 0, 0]) {
    return this.add(cylinder(taper, segments), color, [x, y + h / 2, z], [r, h, r], rot);
  }

  /** Thin bar between two points, for wires, rails and frames. */
  bar(a: Vec, b: Vec, r: number, color: THREE.ColorRepresentation, segments = 5) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const dir = to.clone().sub(from);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    const mid = from.add(to).multiplyScalar(0.5);
    return this.add(cylinder(1, segments), color, [mid.x, mid.y, mid.z], [r, len, r], [e.x, e.y, e.z]);
  }

  /** Sagging cable between two points. */
  wire(a: Vec, b: Vec, sag: number, r: number, color: THREE.ColorRepresentation, steps = 8) {
    let prev = a;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const next: Vec = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      this.bar(prev, next, r, color, 4);
      prev = next;
    }
    return this;
  }

  torus(r: number, tube: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, rot: Vec = [0, 0, 0], arc = Math.PI * 2, segments = 18) {
    return this.add(new THREE.TorusGeometry(r, tube, 6, segments, arc), color, [x, y, z], [1, 1, 1], rot);
  }

  ball(r: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, squash = 1, detail = 10) {
    return this.add(new THREE.SphereGeometry(r, detail, Math.max(4, Math.round(detail * 0.7))), color, [x, y, z], [1, squash, 1]);
  }

  /** Flat outline pushed out along z. */
  slab(shape: THREE.Shape, depth: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, rot: Vec = [0, 0, 0], curve = 10) {
    return this.add(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: curve }), color, [x, y, z], [1, 1, 1], rot);
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

/**
 * Soft darkening painted onto a surface: contact shadows and the grime under
 * awnings. Each quad takes an alpha for its bottom and top edge.
 */
export class Shade {
  private position: number[] = [];
  private color: number[] = [];

  /** Upright quad facing the road. Alphas run bottom left, bottom right, top right, top left. */
  wall(x0: number, y0: number, x1: number, y1: number, z: number, a: [number, number, number, number]) {
    return this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], a);
  }

  /** Quad lying on the ground, z0 nearest the building. */
  ground(x0: number, z0: number, x1: number, z1: number, y: number, a: [number, number, number, number]) {
    return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], a);
  }

  quad(a: Vec, b: Vec, c: Vec, d: Vec, alpha: [number, number, number, number]) {
    const p = [a, b, c, a, c, d];
    const k = [0, 1, 2, 0, 2, 3];
    p.forEach((q, i) => {
      this.position.push(...q);
      this.color.push(0.05, 0.03, 0.06, alpha[k[i]]);
    });
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 4));
    return g;
  }
}

/** Repeatable randomness, so the street is the same on every visit. */
export function random(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s & 0xfffffff) / 0xfffffff;
  };
}
