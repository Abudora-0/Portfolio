import * as THREE from "three";

/** One loader for everything, so textures can be released together. */
export class Paints {
  // Bitmaps decode off the main thread, so a shop coming into view does not stall the walk.
  private loader = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  private textures = new Set<THREE.Texture>();
  readonly grime: THREE.Texture;
  readonly solid: THREE.MeshLambertMaterial;
  readonly brick: THREE.MeshLambertMaterial;
  readonly road: THREE.MeshLambertMaterial;
  readonly tile: THREE.MeshLambertMaterial;
  readonly shade: THREE.MeshBasicMaterial;
  /** Shop interiors. Lit by hand through vertex colours, no real lamps needed. */
  readonly inside: THREE.MeshBasicMaterial;
  /** Window panes that turn warm after dark. */
  readonly panes: THREE.MeshLambertMaterial;
  readonly decals: THREE.MeshLambertMaterial;
  /** Boards and murals that need lighting up at night. */
  readonly lit: THREE.MeshLambertMaterial[] = [];
  private lamps = 0;
  /** Textures still on their way. */
  pending = 0;

  constructor(private onLoad: (texture: THREE.Texture) => void, private anisotropy: number) {
    this.grime = this.tiling("/street/grime.webp");
    this.solid = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.grime });
    this.brick = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.tiling("/street/brick.webp") });
    this.road = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.tiling("/street/road.webp") });
    this.tile = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.tiling("/street/gate-hidayah.webp") });
    this.shade = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    this.inside = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.panes = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#ffb65c", emissiveIntensity: 0 });
    this.decals = this.board("/street/decals.webp", 0.25);
  }

  texture(url: string, then?: () => void) {
    const t = new THREE.Texture();
    this.pending++;
    const done = (image?: ImageBitmap) => {
      this.pending--;
      if (!image) return;
      t.image = image;
      t.needsUpdate = true;
      this.onLoad(t);
      then?.();
    };
    this.loader.load(url, done, undefined, () => done());
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = this.anisotropy;
    this.textures.add(t);
    return t;
  }

  private tiling(url: string) {
    const t = this.texture(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  /** A painted surface that glows a little once the lamps come on. */
  board(url: string, glow = 0.75, alphaTest = 0) {
    const map = this.texture(url);
    const m = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: "#ffe2b8", emissiveIntensity: this.lamps * glow, alphaTest });
    m.userData.glow = glow;
    this.lit.push(m);
    return m;
  }

  setLamps(level: number) {
    this.lamps = level;
    this.panes.emissiveIntensity = level * 0.95;
    for (const m of this.lit) m.emissiveIntensity = level * m.userData.glow;
    this.inside.color.setScalar(0.72 + level * 0.28);
  }

  dispose() {
    this.textures.forEach((t) => t.dispose());
    [this.solid, this.brick, this.road, this.tile, this.shade, this.inside, this.panes, ...this.lit].forEach((m) => m.dispose());
  }
}

/**
 * A shop's screen. It keeps the colours of the app, whatever the light outside,
 * and samples a slightly sharper mip than usual so small text holds together.
 */
export function display() {
  const m = new THREE.MeshBasicMaterial({ color: "#1a1715", toneMapped: false });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "#ifdef USE_MAP\n  diffuseColor *= texture2D(map, vMapUv, -0.8);\n#endif",
    );
  };
  return m;
}

/** Cells of public/street/decals.webp, in pixels from the top left of a 1024 sheet. */
const DECALS = {
  credit: [0, 0, 512, 256],
  pco: [512, 0, 256, 256],
  parking: [768, 0, 256, 256],
  menu: [0, 256, 256, 384],
  basant: [256, 256, 256, 384],
  flower: [512, 256, 512, 384],
  prayer: [0, 640, 512, 192],
  plate: [512, 640, 512, 192],
  street: [0, 832, 512, 192],
  dealer: [512, 832, 512, 192],
} as const;

export type DecalName = keyof typeof DECALS;

export function decal(name: DecalName, width: number, x: number, y: number, z: number, turn = 0) {
  const [px, py, pw, ph] = DECALS[name];
  const g = new THREE.PlaneGeometry(width, (width * ph) / pw);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (px + uv.getX(i) * pw) / 1024, 1 - (py + (1 - uv.getY(i)) * ph) / 1024);
  g.rotateY(turn);
  g.translate(x, y, z);
  return g;
}
