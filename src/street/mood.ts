import * as THREE from "three";
import { sunTimes } from "./clock";

export interface Mood {
  skyTop: THREE.Color;
  skyLow: THREE.Color;
  sun: THREE.Color;
  sunPower: number;
  ambientSky: THREE.Color;
  ambientGround: THREE.Color;
  ambientPower: number;
  /** 0 by day, 1 once the shops have switched their lights on. */
  lamps: number;
  stars: number;
}

type Key = [skyTop: string, skyLow: string, sun: string, sunPower: number, ambSky: string, ambGround: string, ambPower: number, lamps: number, stars: number];

const NIGHT: Key = ["#0b1233", "#2a2b52", "#9fb2ee", 0.8, "#7583c8", "#6a4c63", 1.55, 1, 1];
const DAWN: Key = ["#6f86bd", "#f6b79a", "#ffb489", 1.5, "#a9b3dd", "#a5837d", 1.5, 0.55, 0.12];
const MORNING: Key = ["#5fa3d3", "#e9e2cd", "#ffe6bf", 3.1, "#c9dcf0", "#b99a80", 1.75, 0, 0];
const NOON: Key = ["#4b9ad2", "#dbe7e6", "#fff4de", 3.3, "#d3e4f2", "#bfa489", 1.9, 0, 0];
const GOLDEN: Key = ["#6d97bf", "#fbcf8d", "#ffc06d", 3.2, "#cdc6d8", "#b98a6c", 1.55, 0.15, 0];
const DUSK: Key = ["#3f3d78", "#f08a5d", "#ff8f5e", 1.2, "#9a8cc4", "#8f6168", 1.35, 0.9, 0.25];

function mix(a: Key, b: Key, t: number): Mood {
  const c = (i: 0 | 1 | 2 | 4 | 5) => new THREE.Color(a[i]).lerp(new THREE.Color(b[i]), t);
  const f = (i: 3 | 6 | 7 | 8) => a[i] + (b[i] - a[i]) * t;
  return { skyTop: c(0), skyLow: c(1), sun: c(2), sunPower: f(3), ambientSky: c(4), ambientGround: c(5), ambientPower: f(6), lamps: f(7), stars: f(8) };
}

export function moodAt(hour: number, times = sunTimes()): Mood {
  const { sunrise: r, sunset: s } = times;
  const keys: [number, Key][] = [
    [0, NIGHT],
    [r - 1.1, NIGHT],
    [r, DAWN],
    [r + 1.6, MORNING],
    [(r + s) / 2, NOON],
    [s - 2.2, MORNING],
    [s - 0.7, GOLDEN],
    [s + 0.25, DUSK],
    [s + 1.3, NIGHT],
    [24, NIGHT],
  ];
  const i = Math.max(1, keys.findIndex(([h]) => h >= hour));
  const [h0, k0] = keys[i - 1];
  const [h1, k1] = keys[i];
  return mix(k0, k1, (hour - h0) / (h1 - h0 || 1));
}

/** Direction towards the sun by day and the moon by night. The street faces south. */
export function lightDirection(hour: number, times = sunTimes(), out = new THREE.Vector3()) {
  const { sunrise: r, sunset: s } = times;
  const day = hour > r - 0.4 && hour < s + 0.4;
  const t = day ? (hour - r) / (s - r) : (((hour - s + 24) % 24) / (24 - (s - r)));
  const across = THREE.MathUtils.clamp(t, 0, 1) * 2 - 1;
  // Kept off the horizon so shadows stay on the facades.
  return out.set(across * 1.25, day ? 1.45 - across * across * 0.85 : 1.5, 1.15).normalize();
}
