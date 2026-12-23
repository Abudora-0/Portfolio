/** Where everything stands along the street, in metres. Shared by the scene and the page. */

export const SHOP_WIDTH = 5.6;

export const SHOP_ORDER = [
  "quadra",
  "fettle",
  "jhalak",
  "darzi",
  "warren",
  "wakaru",
  "aab-e-panah",
  "nonet",
  "binbo",
  "cortex",
  "beacon",
  "hidayah",
] as const;

export type ShopSlug = (typeof SHOP_ORDER)[number];

export type StopId = "start" | ShopSlug | "posters" | "chai";

export interface Stop {
  id: StopId;
  x: number;
  width: number;
}

const HERO_WIDTH = 9.4;
const POSTER_WIDTH = 10.4;
const STALL_WIDTH = 7.4;

// Alleys between neighbours, so the row is not one flat terrace.
const GAPS: Partial<Record<ShopSlug, number>> = {
  fettle: 0.02,
  jhalak: 1.5,
  darzi: 0.02,
  warren: 0.02,
  wakaru: 1.7,
  "aab-e-panah": 0.02,
  nonet: 1.4,
  binbo: 0.02,
  cortex: 1.6,
  beacon: 0.02,
  hidayah: 1.5,
};

function plan(): Stop[] {
  const stops: Stop[] = [{ id: "start", x: 0, width: HERO_WIDTH }];
  let edge = HERO_WIDTH / 2;
  const place = (id: StopId, width: number, gap: number) => {
    const x = edge + gap + width / 2;
    stops.push({ id, x, width });
    edge = x + width / 2;
  };
  SHOP_ORDER.forEach((slug) => place(slug, slug === "hidayah" ? 7 : SHOP_WIDTH, GAPS[slug] ?? 1.2));
  place("posters", POSTER_WIDTH, 0.6);
  place("chai", STALL_WIDTH, 1.2);
  return stops;
}

export const STOPS = plan();
export const STREET_START = -HERO_WIDTH / 2;
export const STREET_END = STOPS[STOPS.length - 1].x + STALL_WIDTH / 2;

export const stopIndex = (id: StopId) => STOPS.findIndex((s) => s.id === id);
