import type { ShopSlug } from "@/street/layout";
import { projectBySlug } from "./projects";

/** The projects on the front page, strongest first. */
const PICKS: {
  slug: ShopSlug;
  /** What it is, in a few words. */
  short: string;
  /** The one thing worth knowing about how it is built. */
  proof: string;
  wide?: boolean;
  /** Which of its two colours fills the panel. */
  ground: "ink" | "paper";
}[] = [
  {
    slug: "cortex",
    short: "Semester planner for UET",
    proof: "The university portal blocks automated logins, so marks come in through a bookmarklet that runs in the student's own browser. Cortex never sees the password.",
    wide: true,
    ground: "ink",
  },
  {
    slug: "wakaru",
    short: "Translator and manga reader",
    proof: "Text recognition runs inside your browser, so the page you open is never uploaded. If a translation source goes down, it is skipped and the next one answers.",
    ground: "paper",
  },
  {
    slug: "hidayah",
    short: "Prayer times and the Quran",
    proof: "The prayer alarm rings on the exact minute with the site closed, on a hosting plan that allows one scheduled job a day.",
    ground: "ink",
  },
  {
    slug: "quadra",
    short: "Coding workbench for students",
    proof: "Eight languages, four databases and a debugger in a 7\u00a0MB download. Compilers come as separate packs, each checked against a pinned checksum before it is unpacked.",
    wide: true,
    ground: "paper",
  },
  {
    slug: "aab-e-panah",
    short: "Safe routes in a flood",
    proof: "The graph, heap, tree, queue and undo stack are all our own code, with nothing from a library. We built it as a team for our data structures course.",
    ground: "paper",
  },
  {
    slug: "binbo",
    short: "Four cloud drives in one app",
    proof: "A new sync starts with a dry run that lists every change. If a later one would remove more than 20% of the files, it stops and asks.",
    ground: "ink",
  },
  {
    slug: "fettle",
    short: "Laptop care from the tray",
    proof: "The window is destroyed when you close it, so only about 2\u00a0MB stays in memory. Jobs that need admin rights live in a separate helper that quits after a minute.",
    wide: true,
    ground: "ink",
  },
];

export const FEATURED = PICKS.map((pick) => ({ ...pick, project: projectBySlug(pick.slug)! }));

export type Feature = (typeof FEATURED)[number];
