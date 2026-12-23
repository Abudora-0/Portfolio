import { PROJECTS } from "./projects";

export interface Entry {
  name: string;
  line: string;
  kind: "windows" | "web";
  /** Page on this site, for the twelve that have a shop. */
  page?: string;
  site?: string;
  repo?: string;
}

const github = (repo: string) => `https://github.com/Abudora-0/${repo}`;

const shops: Entry[] = PROJECTS.map((s) => ({
  name: s.name,
  line: s.line,
  kind: s.kind === "Windows app" ? "windows" : "web",
  page: `/street/${s.slug}/`,
  site: s.site,
  repo: s.repo,
}));

const others: Entry[] = [
  { name: "Emend", kind: "windows", line: "Edits saved games from Ren'Py, RPG Maker and Unity. Takes a backup first and checks its own work after.", site: "https://emend-theta.vercel.app", repo: github("Emend") },
  { name: "Pluck", kind: "windows", line: "Adds a search panel beside every Windows Open and Save dialog, so you stop hunting for folders.", site: "https://pluck-ochre.vercel.app", repo: github("Pluck") },
  { name: "Aviso", kind: "windows", line: "A mail client for people with a lot of Gmail accounts. Search works across all of them, offline.", site: "https://aviso-liart.vercel.app" },
  { name: "Veloci", kind: "windows", line: "A download manager for videos, large files and whole pages, with a browser extension.", site: "https://velocii.vercel.app", repo: github("Veloci") },
  { name: "Hush", kind: "windows", line: "Closes the apps you choose when a game starts, and puts them back when it ends.", site: "https://hush-for-windows.vercel.app" },
  { name: "Hopper", kind: "windows", line: "When one AI account hits its limit, it opens the next one that is ready.", site: "https://hopperr.vercel.app" },
  { name: "Ribbon", kind: "windows", line: "Reads your visual novel save folders and keeps the library shelf up to date by itself.", site: "https://ribbon-shelf.vercel.app" },
  { name: "Nodex", kind: "windows", line: "Maps every choice in a visual novel save, compares playthroughs and repairs broken files.", repo: github("Nodex") },
  { name: "Chronos", kind: "windows", line: "Runs, schedules and watches your backup and clean-up scripts from one dashboard.", repo: github("Chronos") },
  { name: "Dead-Shooter", kind: "windows", line: "A 2D zombie arcade shooter in C# and Windows Forms.", repo: github("Dead-Shooter") },

  { name: "Shiori", kind: "web", line: "Tracks the anime, manga and manhwa you follow. No account, everything stays in your browser.", site: "https://shiorii.vercel.app", repo: github("Shiori") },
  { name: "Dish It", kind: "web", line: "An animated recipe kitchen. Browse by flavour or mood and cook along with real timers.", site: "https://dish-itt.vercel.app", repo: github("Dish-It") },
  { name: "Omnikit", kind: "web", line: "43 tools for images, PDFs and everyday jobs, most of them running inside the browser.", site: "https://omniikit.vercel.app", repo: github("Omnikit") },
  { name: "DarazSmart", kind: "web", line: "Compares prices on Daraz.pk, collects coupons and tells you when something gets cheaper.", site: "https://darazsmart.vercel.app", repo: github("DarazSmart") },
  { name: "Tessera", kind: "web", line: "Draws a wallpaper from a seed and exports it pixel perfect for any screen.", site: "https://tesseera.vercel.app", repo: github("Tessera") },
  { name: "Cadence", kind: "web", line: "Typing practice to a beat, with a ghost race against your past self.", site: "https://cadencce.vercel.app", repo: github("Cadence") },
  { name: "Wanderlens", kind: "web", line: "Spin the globe, pick anywhere on Earth, and see what is worth visiting there.", repo: github("Wanderlens") },
  { name: "Bento", kind: "web", line: "A bookmark manager you host yourself. The extension saves your tabs, the site lays them out.", site: "https://bentto.vercel.app", repo: github("Bento") },
  { name: "Morphly", kind: "web", line: "Paste raw text and export a real Word, Excel or PowerPoint file.", site: "https://morphlyy.vercel.app", repo: github("Morphly") },
  { name: "Preface", kind: "web", line: "Drop in a project and get a well organised README out.", site: "https://prefacee.vercel.app", repo: github("Preface") },
  { name: "Roleify", kind: "web", line: "A CV maker that changes its look to match your profession.", site: "https://roleify.vercel.app", repo: github("Roleify") },
  { name: "Typeset", kind: "web", line: "Type any GitHub username and get a portfolio page for it, with nothing to set up.", site: "https://typedset.vercel.app", repo: github("Typeset") },
  { name: "Kernal", kind: "web", line: "Charts your public GitHub activity: streaks, languages and contribution graphs.", site: "https://kernall.vercel.app", repo: github("Kernal") },
  { name: "Dossier", kind: "web", line: "A drag and drop board for tracking job applications from first email to offer.", site: "https://dosssier.vercel.app", repo: github("Dossier") },
  { name: "Nexus", kind: "web", line: "Upload PDFs and ask them questions. Can run entirely on your own machine.", site: "https://nexus-chatboot.vercel.app", repo: github("Nexus") },
  { name: "CODEREVIEW.SYS", kind: "web", line: "Scores a piece of code and points out bugs, security holes and slow spots.", site: "https://codereview-sys.vercel.app", repo: github("CODEREVIEW.SYS") },
  { name: "Kanzen", kind: "web", line: "One dashboard for the anime, manga, books and films you are getting through.", site: "https://kanzenn.vercel.app", repo: github("Kanzen") },
  { name: "Aetheria", kind: "web", line: "Schedules posts to several social networks and shows how they did.", site: "https://aetheriia.vercel.app", repo: github("Aetheria") },
  { name: "Nebula", kind: "web", line: "A password manager with no server. Everything stays in your browser.", site: "https://nebuula.vercel.app", repo: github("Nebula") },
  { name: "Deez Nutz", kind: "web", line: "A loud arcade for downloading memes and gifs, all drawn on the fly.", site: "https://deez-nutzz.vercel.app", repo: github("Deez-Nutz") },
  { name: "iDO", kind: "web", line: "A plain task list with priorities and a running count.", site: "https://ido-it.vercel.app", repo: github("iDO") },
  { name: "DeLinks", kind: "web", line: "Makes short links with names you choose. No account needed.", site: "https://delink.netlify.app", repo: github("DeLinks") },
  { name: "Get Me a Chai", kind: "web", line: "Lets fans support a creator through JazzCash or EasyPaisa.", site: "https://get-me-a-chaii.netlify.app", repo: github("Get-Me-a-Chai") },
  { name: "Linktree Clone", kind: "web", line: "One page, one handle, all your links.", site: "https://linkedtreee.netlify.app", repo: github("Linktree-Clone") },
  { name: "Hamnawa", kind: "web", line: "A document reader made for visually impaired students.", repo: github("Hamnawa") },
  { name: "Binge", kind: "web", line: "A video site with channels, comments and moderators, in Node and MySQL.", repo: github("Binge") },
  { name: "Web Projects", kind: "web", line: "Forty small sites and games in plain JavaScript. They are the posters on the wall.", site: "https://abudora-web.vercel.app", repo: github("Web-Projects") },
];

export const DIRECTORY = [...shops, ...others];
