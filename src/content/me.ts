import type { ShopSlug } from "@/street/layout";

export const EMAIL = "abudora.dev@gmail.com";

export const PROFILES = [
  ["GitHub", "https://github.com/Abudora-0"],
  ["LinkedIn", "https://www.linkedin.com/in/m-abdullah-94367b3a1"],
  ["X", "https://x.com/Abudora0"],
  ["Instagram", "https://www.instagram.com/abudora0"],
] as const;

export const BACKGROUND = [
  {
    when: "2025 to 2029",
    what: "BS Computer Science",
    where: "University of Engineering and Technology, Lahore",
    note: "Programming, object-oriented design, data structures and algorithms, databases.",
  },
  {
    when: "Nov to Dec 2025",
    what: "Intern",
    where: "Al-Khawarizmi Institute of Computer Science, UET Lahore",
    note: "Helped with day-to-day technical work in a research computing group.",
  },
  {
    when: "2024 to 2025",
    what: "Freelance web and tech support",
    where: "Lahore",
    note: "Set up websites and social pages for shops and small businesses, and fixed their technical problems on site.",
  },
];

/** Tools, with the projects on the front page that use them. */
export const TOOLS: [string, ShopSlug[]][] = [
  ["React and TypeScript", ["cortex", "wakaru", "hidayah", "binbo", "fettle"]],
  ["Next.js", ["cortex", "wakaru", "hidayah"]],
  ["Postgres, Prisma and Auth.js", ["cortex"]],
  ["Python, Flask and MySQL", ["aab-e-panah"]],
  ["Rust and Tauri", ["quadra", "binbo", "fettle"]],
  ["Svelte", ["quadra"]],
  ["Browser extensions", ["wakaru"]],
  ["Web push and job queues", ["hidayah"]],
];

export const ALSO_USED = "Node.js, MongoDB, Supabase, C++, Java, PHP, Tailwind CSS, Docker, Figma";
