import * as THREE from "three";
import { gateway, mural, posterWall, shop, teaStall, type Building } from "./buildings";
import { STOPS, stopIndex, type ShopSlug, type StopId } from "./layout";
import { Paints } from "./materials";
import { lahoreHour, sunTimes } from "./clock";
import { lightDirection, moodAt } from "./mood";
import { ground, kites, overhead, rickshaw, sky, skyline } from "./world";

interface Pose {
  x: number;
  y: number;
  /** Distance from the shopfronts. */
  d: number;
  /** Lens shift, in half-screens. Keeps verticals vertical, like an architect's camera. */
  sx: number;
  sy: number;
}

const FOV = 30;
const SPAN = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const SHADOW_BLOCK = 4;

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  calm: boolean;
  /** The screenshot each shop puts out first. */
  shots: Record<ShopSlug, string>;
  onReady: () => void;
  /** Camera position along the street and pixels per metre at the shopfronts. */
  onMove: (x: number, scale: number) => void;
}

export type Target = { kind: "kite"; index: number } | { kind: "stop"; id: StopId };

export class StreetEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 140);
  private paints: Paints;
  private buildings = new Map<StopId, Building>();
  private opened = new Map<StopId, number>();
  private sun = new THREE.DirectionalLight("#fff", 1);
  private ambient = new THREE.HemisphereLight("#fff", "#fff", 1);
  /** Street lamps on the facades, without the cost of real point lights. */
  private lampGlow = new THREE.DirectionalLight("#ffb163", 0);
  private sky = sky();
  private skyline = skyline();
  private kites = kites();
  private overhead: ReturnType<typeof overhead>;
  private rickshaw: ReturnType<typeof rickshaw>;

  private progress = 0;
  private detail: ShopSlug | null = null;
  private pose: Pose = { x: 0, y: 3, d: 19, sx: 0, sy: 0 };
  private settled = false;
  private pointer = { x: 0, y: 0 };
  private lean = { x: 0, y: 0 };
  private rideX = STOPS[0].x - 6;

  private hour = lahoreHour();
  private hourTarget: number | null = null;
  private lastMoodHour = -1;
  private light = new THREE.Vector3();
  private shadowX = Infinity;
  private nextStock = 0;
  private ndc = new THREE.Vector2();

  private frame = 0;
  private last = 0;
  private lastDraw = 0;
  private visible = true;
  private dirty = true;
  private ready = false;
  private born = performance.now();
  private slow = 0;
  /** Resolution when standing still, and the one the machine can manage while walking. */
  private sharp: number;
  private pace: number;
  private dpr: number;
  private walkedAt = 0;
  private screens = new Map<string, THREE.Texture>();

  constructor(private options: EngineOptions) {
    const { canvas } = options;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.sharp = this.pace = this.dpr = Math.min(window.devicePixelRatio, 2);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const loaded = (texture: THREE.Texture) => {
      this.renderer.initTexture(texture);
      this.dirty = true;
    };
    this.paints = new Paints(loaded, Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    const c = this.sun.shadow.camera;
    c.left = -14; c.right = 14; c.top = 12; c.bottom = -9; c.near = 1; c.far = 60;
    this.scene.fog = new THREE.Fog("#fff", 26, 118);
    this.lampGlow.position.set(0.25, -0.12, 1);
    this.scene.add(this.sun, this.sun.target, this.ambient, this.lampGlow, this.sky.object, this.skyline.group, this.kites.group);

    this.scene.add(ground(this.paints));
    this.overhead = overhead(this.paints);
    this.rickshaw = rickshaw(this.paints);
    this.scene.add(this.overhead.group, this.rickshaw.group);

    STOPS.forEach((stop, i) => {
      const b =
        stop.id === "start" ? mural(this.paints)
        : stop.id === "posters" ? posterWall(this.paints)
        : stop.id === "chai" ? teaStall(this.paints)
        : stop.id === "hidayah" ? gateway(this.paints)
        : shop(stop.id, i + 2, this.paints);
      b.group.position.x = stop.x;
      this.buildings.set(stop.id, b);
      this.opened.set(stop.id, 0);
      this.scene.add(b.group);
    });
    this.resize();
    this.pose = this.targetPose();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** Position along the street as a fractional stop index. */
  setProgress(value: number, jump = false) {
    this.progress = THREE.MathUtils.clamp(value, 0, STOPS.length - 1);
    this.settled = false;
    if (jump) this.snap();
  }

  setDetail(slug: ShopSlug | null, jump = false) {
    this.detail = slug;
    if (slug) this.progress = stopIndex(slug);
    this.settled = false;
    if (jump) this.snap();
  }

  /** `null` goes back to the live time in Lahore. */
  setHour(hour: number | null) {
    this.hourTarget = hour;
    this.settled = false;
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  /** What is under a point, given in normalised device coordinates. */
  pick(x: number, y: number): Target | null {
    const { camera, pose } = this;
    const kite = this.kites.hit(camera, this.ndc.set(x, y), camera.aspect);
    if (kite >= 0 && !this.options.calm) return { kind: "kite", index: kite };
    const half = (SPAN / 2) * pose.d;
    const worldX = pose.x + (x + pose.sx) * half * camera.aspect;
    const worldY = pose.y + (y + pose.sy) * half;
    if (worldY < 0.2 || worldY > 7.4) return null;
    const stop = STOPS.find((s) => Math.abs(s.x - worldX) < s.width / 2);
    return stop ? { kind: "stop", id: stop.id } : null;
  }

  cutKite(index: number) {
    this.kites.cut(index);
  }

  setVisible(visible: boolean) {
    if (visible === this.visible) return;
    this.visible = visible;
    this.last = 0;
    cancelAnimationFrame(this.frame);
    if (visible) this.frame = requestAnimationFrame(this.tick);
  }

  /** Puts a screenshot on display in a shop. */
  show(slug: ShopSlug, src: string) {
    const screen = this.buildings.get(slug)?.screen;
    if (!screen || screen.userData.src === src) return;
    screen.userData.src = src;
    const known = this.screens.get(src);
    const texture = known ?? this.paints.texture(src, () => apply());
    this.screens.set(src, texture);
    const apply = () => {
      if (screen.userData.src !== src) return;
      screen.material.map = texture;
      screen.material.color.set("#ffffff");
      screen.material.needsUpdate = true;
    };
    if (known?.image) {
      apply();
      this.dirty = true;
    }
  }

  resize() {
    const { canvas } = this.options;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // On a phone the rickshaw waits on the open road below the wall.
    this.rickshaw.group.position.z = w > h ? 3.3 : 12;
    this.dirty = true;
    this.settled = false;
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.visible = false;
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points || o instanceof THREE.LineSegments) o.geometry.dispose();
    });
    this.paints.dispose();
    this.renderer.dispose();
  }

  private snap() {
    this.pose = this.targetPose();
    this.rideX = this.rideTarget();
    this.buildings.forEach((b, id) => {
      const o = this.wantOpen(id);
      this.opened.set(id, o);
      b.setOpen?.(o);
    });
    this.dirty = true;
  }

  private poseFor(i: number): Pose {
    const stop = STOPS[i];
    const aspect = this.camera.aspect;
    const wide = aspect > 1.05;
    const fit = (metres: number, share: number) => metres / share / (SPAN * aspect);
    if (this.detail && stop.id === this.detail) {
      return wide
        ? { x: stop.x, y: 2.1, d: Math.max(8.2, fit(5.5, 0.5)), sx: -0.5, sy: 0.02 }
        : { x: stop.x, y: 2.1, d: Math.max(9, fit(5.1, 1)), sx: 0, sy: -0.4 };
    }
    if (stop.id === "start") {
      return wide
        ? { x: stop.x, y: 2.9, d: Math.max(17.4, fit(9.6, 0.6)), sx: -0.3, sy: 0.12 }
        : { x: stop.x, y: 2.9, d: fit(9.5, 1), sx: 0, sy: 0.02 };
    }
    if (stop.id === "posters") {
      return wide ? { x: stop.x, y: 2.4, d: Math.max(12.4, fit(10.4, 0.64)), sx: -0.32, sy: 0.16 } : { x: stop.x, y: 2.4, d: fit(10.4, 1.04), sx: 0, sy: -0.2 };
    }
    if (stop.id === "chai") {
      return wide ? { x: stop.x, y: 2.4, d: Math.max(13.4, fit(9.4, 0.6)), sx: -0.3, sy: 0.05 } : { x: stop.x, y: 2.4, d: fit(6.6, 1), sx: 0, sy: -0.25 };
    }
    const w = stop.id === "hidayah" ? 7 : 5.6;
    return wide
      ? { x: stop.x, y: 2.2, d: Math.max(stop.id === "hidayah" ? 13.8 : 11, fit(w, 0.55)), sx: -0.28, sy: stop.id === "hidayah" ? 0.3 : 0.03 }
      : { x: stop.x, y: 2.2, d: fit(w, 1), sx: 0, sy: stop.id === "hidayah" ? -0.1 : -0.24 };
  }

  private targetPose(): Pose {
    if (this.detail) return this.poseFor(stopIndex(this.detail));
    const i = Math.min(Math.floor(this.progress), STOPS.length - 2);
    const f = this.progress - i;
    const t = smooth(f);
    const a = this.poseFor(i), b = this.poseFor(i + 1);
    const mix = (k: keyof Pose) => a[k] + (b[k] - a[k]) * t;
    // Step back a little between shops, so the upper floors come into view.
    const back = Math.sin(t * Math.PI) * 1.5;
    return { x: mix("x"), y: mix("y") + back * 0.12, d: mix("d") + back, sx: mix("sx"), sy: mix("sy") + back * 0.05 };
  }

  private rideTarget() {
    const i = Math.min(Math.floor(this.progress), STOPS.length - 2);
    const spot = (k: number) => {
      const s = STOPS[k];
      return s.id === "start" ? s.x - (this.camera.aspect > 1.05 ? 6.6 : 2.4) : s.x + s.width / 2 + 1.7;
    };
    return spot(i) + (spot(i + 1) - spot(i)) * smooth(Math.min(1, (this.progress - i) * 1.15));
  }

  private wantOpen(id: StopId) {
    if (this.detail) return id === this.detail ? 1 : 0;
    const away = Math.abs(this.progress - stopIndex(id));
    return away < 0.56 ? 1 : 0;
  }

  private updateLight() {
    if (Math.abs(this.hour - this.lastMoodHour) < 0.004) return false;
    this.lastMoodHour = this.hour;
    const times = sunTimes();
    const mood = moodAt(this.hour, times);
    lightDirection(this.hour, times, this.light);
    this.sun.color.copy(mood.sun);
    this.sun.intensity = mood.sunPower;
    this.ambient.color.copy(mood.ambientSky);
    this.ambient.groundColor.copy(mood.ambientGround);
    this.ambient.intensity = mood.ambientPower;
    (this.scene.fog as THREE.Fog).color.copy(mood.skyLow);
    this.sky.set(mood, this.light);
    this.skyline.set(mood);
    this.kites.set(mood);
    this.overhead.set(mood);
    this.paints.setLamps(mood.lamps);
    this.lampGlow.intensity = mood.lamps * 0.85;
    this.shadowX = Infinity;
    return true;
  }

  private tick = (now: number) => {
    if (!this.visible) return;
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now;
    const time = now / 1000;
    const { calm } = this.options;

    // Time of day, taking the short way round midnight.
    const live = this.hourTarget ?? lahoreHour();
    const gap = ((live - this.hour + 36) % 24) - 12;
    this.hour = Math.abs(gap) < 0.003 || calm ? live : (this.hour + gap * (1 - Math.exp(-3.2 * dt)) + 24) % 24;
    const relit = this.updateLight();

    // Camera.
    const goal = this.targetPose();
    const rate = calm ? 60 : this.detail ? 3.4 : 7;
    let moving = 0;
    (Object.keys(goal) as (keyof Pose)[]).forEach((k) => {
      const next = damp(this.pose[k], goal[k], rate, dt);
      moving = Math.max(moving, Math.abs(next - this.pose[k]));
      this.pose[k] = next;
    });
    if (!calm) {
      this.lean.x = damp(this.lean.x, this.pointer.x, 3, dt);
      this.lean.y = damp(this.lean.y, this.pointer.y, 3, dt);
    }

    // Shutters.
    this.buildings.forEach((b, id) => {
      if (!b.setOpen) return;
      const want = this.wantOpen(id);
      const had = this.opened.get(id)!;
      if (had === want) return;
      const speed = want ? 1.25 : 1.9;
      const next = calm ? want : THREE.MathUtils.clamp(had + Math.sign(want - had) * speed * dt, 0, 1);
      this.opened.set(id, next);
      b.setOpen(smooth(next));
      moving = 1;
    });

    const ride = damp(this.rideX, this.rideTarget(), calm ? 60 : 3.2, dt);
    const riding = Math.abs(ride - this.rideX) > 0.0004;
    this.rideX = ride;

    const walking = moving >= 0.0004 || riding;
    this.settled = !walking && !relit;
    if (walking) this.walkedAt = now;
    this.setResolution(now - this.walkedAt < 180 ? this.pace : this.sharp);
    // Full rate while something is happening, a gentle tick for the kites otherwise.
    const idle = this.settled && !this.dirty && this.ready;
    const rest = this.pace < this.sharp ? 64 : 32;
    if (idle && (calm || now - this.lastDraw < rest)) return;
    if (walking && this.ready) this.watchPace(now - this.lastDraw);
    this.lastDraw = now;
    this.dirty = false;
    this.draw(time, dt);
    if (idle && now > this.nextStock) this.stockAhead(now);
  };

  private stock(b: Building) {
    b.stock?.();
    if (b.slug && !b.screen?.userData.src) this.show(b.slug, this.options.shots[b.slug]);
    b.group.userData.stocked = true;
  }

  /** While nothing moves, get the next shop down the street ready. */
  private stockAhead(now: number) {
    this.nextStock = now + 350;
    const next = STOPS.map((s) => this.buildings.get(s.id)!).find((b) => !b.group.userData.stocked);
    if (!next) return void (this.nextStock = Infinity);
    this.stock(next);
  }

  /** Lowers the walking resolution if the machine cannot keep up. */
  private watchPace(ms: number) {
    if (ms > 400) return;
    this.slow = this.slow * 0.94 + (ms > 22 ? 1 : 0) * 0.06;
    if (this.slow > 0.45 && this.pace > 0.8) {
      this.pace = Math.max(0.8, this.pace - 0.2);
      this.slow = 0;
    }
  }

  private setResolution(dpr: number) {
    if (dpr === this.dpr) return;
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.dirty = true;
  }

  private draw(time: number, dt: number) {
    const { pose, camera, lean } = this;
    camera.position.set(pose.x + lean.x * 0.28, pose.y - lean.y * 0.12, pose.d);
    camera.rotation.set(0, -lean.x * 0.012, 0);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = pose.sx;
    camera.projectionMatrix.elements[9] = pose.sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    const cx = camera.position.x - (pose.sx * SPAN * camera.aspect * pose.d) / -2;
    this.sky.object.position.set(camera.position.x, 0, -72);
    this.skyline.group.position.x = camera.position.x * 0.86;
    this.kites.group.position.x = camera.position.x * 0.8;
    if (!this.options.calm || !this.ready) this.kites.update(time, dt);
    this.rickshaw.drive(this.rideX, time);

    // The shadow map covers more than the view, so it only needs redrawing every few metres.
    const block = Math.round(cx / SHADOW_BLOCK) * SHADOW_BLOCK;
    if (block !== this.shadowX) {
      this.shadowX = block;
      this.sun.target.position.set(block, 3, 0);
      this.sun.position.copy(this.sun.target.position).addScaledVector(this.light, 28);
      this.sun.target.updateMatrixWorld();
      this.renderer.shadowMap.needsUpdate = true;
    }

    // Paint shops shortly before they are needed.
    this.buildings.forEach((b, id) => {
      const away = Math.abs(STOPS[stopIndex(id)].x - camera.position.x);
      if (away < 24) this.stock(b);
      b.group.visible = away < 34;
    });

    this.renderer.render(this.scene, camera);
    this.options.onMove(camera.position.x, this.options.canvas.clientWidth / (SPAN * camera.aspect * pose.d));
    if (!this.ready && (this.paints.pending === 0 || performance.now() - this.born > 8000)) {
      this.ready = true;
      this.options.onReady();
    }
  }
}
