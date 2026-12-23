import type { ShopSlug } from "@/street/layout";

export interface Shot {
  /** The whole window. */
  src: string;
  /** A readable part of it, for small places. */
  close: string;
  label: string;
}

export interface Project {
  slug: ShopSlug;
  name: string;
  /** What the sign says it sells. */
  trade: string;
  kind: "Windows app" | "Web app";
  /** One plain sentence for the handbill. */
  line: string;
  /** Ground colour of the shop sign. */
  sign: string;
  /** Handbill paper and the single ink printed on it. */
  paper: string;
  ink: string;
  what: string[];
  hard: { title: string; body: string[] };
  limits: string;
  particulars: [string, string][];
  shots: Shot[];
  site: string;
  repo?: string;
}

const github = (repo: string) => `https://github.com/Abudora-0/${repo}`;
const shots = (slug: ShopSlug, ...labels: [number, string][]) => labels.map(([n, label]): Shot => ({ src: `/shots/${slug}/${n}.webp`, close: `/shots/${slug}/${n}-close.webp`, label }));

export const PROJECTS: Project[] = [
  {
    slug: "quadra",
    name: "Quadra",
    trade: "Books & stationery",
    kind: "Windows app",
    line: "Code, databases, diagrams and a live web preview in one small window, made for university coursework.",
    sign: "#f4c21b",
    paper: "#ffdf5e",
    ink: "#1d1a12",
    what: [
      "A lab session usually needs an editor for each language, a database client, a diagram tool and a browser, plus an evening spent fixing PATH. Quadra puts that work in one window. Pick a language, write the code, press Run.",
      "It runs eight languages and steps through five of them in a debugger. It opens SQLite, MySQL, MongoDB and SQL Server, and draws the ER diagram of whichever database is open. Finished work exports as a PDF with your name and registration number at the top.",
    ],
    hard: {
      title: "Keeping it at 7\u00a0MB",
      body: [
        "Compilers and database servers are big. MongoDB alone is 874\u00a0MB. So they are separate packs, added only when a course needs them, and the app itself stays a 7\u00a0MB download.",
        "Each pack comes straight from its publisher and is checked against a pinned checksum before it is unpacked. If the PC already has a compiler, Quadra uses that one.",
      ],
    },
    limits: "SQL Server support has not been tried against a live server yet, and there is no language server, so completion is basic.",
    particulars: [
      ["Runs", "Python, C, C++, C#, Java, JavaScript, TypeScript, PHP"],
      ["Draws", "Nine kinds of diagram, from ER to Gantt"],
      ["Practice", "17 exercises that test your program"],
      ["Built with", "Tauri 2, Rust, Svelte 5"],
      ["Version", "0.2.2, December 2026"],
      ["Licence", "MIT"],
    ],
    shots: shots("quadra", [1, "Code"], [2, "Databases"], [3, "Diagrams"], [4, "Debugger"]),
    site: "https://quadra-desk.vercel.app",
    repo: github("Quadra"),
  },
  {
    slug: "fettle",
    name: "Fettle",
    trade: "Laptop clinic",
    kind: "Windows app",
    line: "Sits in the tray and looks after a laptop: battery wear, drive health, clean-up, disk space and backups.",
    sign: "#cfc6f5",
    paper: "#d9ceff",
    ink: "#2a2450",
    what: [
      "Fettle does five jobs, one tab each. It tracks battery wear by the month and warns you at the charge levels you pick. It reads drive health, clears out old files, maps what is filling a disk, and copies your folders somewhere safe.",
      "The cleaner always shows a dry run first, sends things to the Recycle Bin, and has an Undo. Nothing leaves the PC, and there is no account.",
    ],
    hard: {
      title: "Two megabytes, and no admin rights",
      body: [
        "A tool that watches your laptop should not slow it down. The window is created when you open it and destroyed when you close it, so only about 2\u00a0MB stays in memory.",
        "Charge limits and raw drive data need admin rights, so those jobs live in a separate helper program. It talks to the app over a pipe that only your account can open, and it quits after a minute.",
      ],
    },
    limits: "Charge limits depend on the laptop's firmware, and Dell is the only make tested so far.",
    particulars: [
      ["Watches", "Battery, drives, disk space"],
      ["Idle memory", "About 2\u00a0MB"],
      ["Installer", "2.4\u00a0MB"],
      ["Built with", "Tauri 2, Rust, React, TypeScript"],
      ["Version", "0.3.0"],
      ["Licence", "MIT"],
    ],
    shots: shots("fettle", [2, "Overview"], [1, "Disk space"], [3, "Battery"]),
    site: "https://fettle-sable.vercel.app",
    repo: github("Fettle"),
  },
  {
    slug: "jhalak",
    name: "Jhalak",
    trade: "Photo studio",
    kind: "Windows app",
    line: "One viewer for video, photos and PDF that only shows the controls for the file you opened. The name means glimpse.",
    sign: "#2a1348",
    paper: "#ffc4dd",
    ink: "#34144f",
    what: [
      "Open a video and Jhalak is a player. Open a photo and it is a photo viewer with a crop tool. Open a PDF and it turns light, with a toolbar for marking up and signing. There is no home screen and there are no tabs to choose from first.",
      "It handles subtitles, audio tracks, playlists, slideshows, photo edits, PDF forms and signatures, and all of it works offline.",
    ],
    hard: {
      title: "Three programs that feel like one",
      body: [
        "Video plays through libmpv, the library behind the mpv player. PDFs go through PDF.js. Photos have their own editor. The work was in making the three feel like one app, while each hides everything the other two need.",
      ],
    },
    limits: "Photo editing covers every format it opens except SVG. The installer is 35\u00a0MB, and most of that is the video library.",
    particulars: [
      ["Opens", "MKV, MP4, WebM, AVI, MOV, JPG, PNG, GIF, WebP, SVG, PDF"],
      ["Memory", "About 120\u00a0MB with a photo open"],
      ["Installer", "35\u00a0MB"],
      ["Built with", "Tauri 2, Rust, Svelte 5, libmpv, PDF.js"],
      ["Version", "1.2.0, December 2026"],
      ["Licence", "MIT"],
    ],
    shots: shots("jhalak", [1, "Video"], [2, "Photo"], [3, "PDF"], [4, "Editing"]),
    site: "https://jhalak-teal.vercel.app",
    repo: github("Jhalak"),
  },
  {
    slug: "darzi",
    name: "Darzi",
    trade: "Video tailor",
    kind: "Windows app",
    line: "Cuts, joins, converts and records video on your own PC. Darzi is Urdu for tailor.",
    sign: "#2b27d9",
    paper: "#e4f95a",
    ink: "#1a178f",
    what: [
      "Mark the parts you want and Darzi cuts them out. Drop in clips of any size or format and it joins them, fixing sideways phone video and missing sound on the way. It also converts between formats and records the screen, with instant replay for the moment you just missed.",
      "Nothing is uploaded and the original files are never changed.",
    ],
    hard: {
      title: "Exact cuts without ruining the video",
      body: [
        "Copying video without re-encoding is fast and lossless, but a copied cut can only start on a keyframe, so it lands a little early. Darzi shows you the real shift before you export.",
        "If you need the exact frame, it re-encodes only the edges of the cut and copies the middle. Where that is not reliable, it re-encodes the whole part and tells you why. Every joined file is checked afterwards, and if copying gave a bad result it starts again the slower way.",
      ],
    },
    limits: "Recording uses the normal Windows screen capture, so a game that records as black has to run in borderless windowed mode.",
    particulars: [
      ["Reads", "Almost anything FFmpeg can open"],
      ["Instant replay", "Last 15 seconds to 2 minutes"],
      ["Fits a size", "10, 16, 25, 50\u00a0MB or your own"],
      ["Built with", "Tauri, Rust, FFmpeg"],
      ["Runs on", "Windows 10 (2004) and 11"],
    ],
    shots: shots("darzi", [1, "Cut"], [2, "Join"], [3, "Convert"], [4, "Record"]),
    site: "https://darzi-sand.vercel.app",
  },
  {
    slug: "warren",
    name: "Warren",
    trade: "Property dealer for repos",
    kind: "Windows app",
    line: "Finds every Git repo on your PC, draws them on a map, and shows which ones have work you forgot to commit.",
    sign: "#a9d86e",
    paper: "#c3ea92",
    ink: "#231a4a",
    what: [
      "Warren scans the folders you pick and draws one circle for each repo, grouped by owner. You can see the branch, uncommitted changes, and how far each one is ahead or behind.",
      "Inside a repo you can read history, look at diffs, commit, and sync with GitHub. It turns a plain folder into a repo too, and shows you the Git commands before it runs them.",
    ],
    hard: {
      title: "Rewriting history safely",
      body: [
        "Warren can reword old commit messages, which is an easy way to lose work. So every rewrite saves a backup ref first and can be undone.",
        "If the commit was already pushed, it uses a push that only succeeds when the remote still holds what you last fetched. If a teammate pushed in between, nothing is overwritten. GitHub tokens stay in Windows Credential Manager and are scrubbed out of every error message.",
      ],
    },
    limits: "It uses the Git you already have and does not bundle its own, so Git has to be installed first.",
    particulars: [
      ["Notices changes", "Within about two seconds"],
      ["GitHub accounts", "Several, picked per repo"],
      ["Installer", "4.5\u00a0MB"],
      ["Built with", "Tauri 2, Rust, React, TypeScript"],
      ["Version", "1.1.0"],
    ],
    shots: shots("warren", [1, "The map"]),
    site: "https://warren-psi.vercel.app",
    repo: github("Warren"),
  },
  {
    slug: "wakaru",
    name: "Wakaru",
    trade: "Translation & old comics",
    kind: "Web app",
    line: "A translator that knows regional dialects, a dictionary, and a reader that translates raw manga pages in your browser.",
    sign: "#cf3a29",
    paper: "#ffb7a3",
    ink: "#3a0d08",
    what: [
      "Ask for Mexican Spanish and Wakaru swaps the words a Mexican reader would not use. Every change is listed under the translation with a reason, so nothing is altered behind your back. The dictionary covers 107 languages, with recordings by real speakers.",
      "Give it a raw Japanese, Korean or Chinese comic page and it finds the speech bubbles, reads them, translates them, and draws the result back in. A browser extension does the same on the page you are already reading.",
    ],
    hard: {
      title: "Free, with no keys and no sign-up",
      body: [
        "Everything runs on free sources, and free sources go down. Each one sits behind a circuit breaker, so a provider that stops answering is skipped instead of holding up the page. A cache keeps repeat lookups from using up anyone's quota.",
        "The comic reader does its text recognition inside your browser, so the page you open is never uploaded.",
      ],
    },
    limits: "Dialects are written by hand, one at a time, so there are only 38 so far.",
    particulars: [
      ["Languages", "107"],
      ["Dialects", "38"],
      ["Reads", "Japanese, Korean, Chinese pages"],
      ["Built with", "Next.js 16, Tesseract.js, browser extension"],
      ["Licence", "MIT"],
    ],
    shots: shots("wakaru", [1, "Comic reader"], [2, "Translate"], [3, "Dictionary"]),
    site: "https://wakaruu.vercel.app",
    repo: github("Wakaru"),
  },
  {
    slug: "aab-e-panah",
    name: "Aab-e-Panah",
    trade: "Flood relief office",
    kind: "Web app",
    line: "Finds a safe road to the nearest relief camp when a flood closes the usual one. A team project at UET Lahore.",
    sign: "#0b3c5d",
    paper: "#a8dcf2",
    ink: "#0a2f4a",
    what: [
      "Aab-e-Panah treats a flood zone as a road network. When a road floods, it finds another safe route to the nearest camp that still has room. It also tracks supplies and answers aid requests in a fair order.",
      "We built it as a team for our data structures course at UET Lahore, in the fall of 2026.",
    ],
    hard: {
      title: "Every data structure written by hand",
      body: [
        "The point of the course was to build the structures, so none of them come from a library. The queue, stack, linked list, min heap, area tree and graph are all our own code, and each one does a real job. The graph and the heap find the shortest safe road, the queue decides which aid request is served next, and the stack is the undo button.",
      ],
    },
    limits: "The flood data is for demonstration. It is a term project and not a live service.",
    particulars: [
      ["Made for", "Data Structures, UET Lahore"],
      ["Made by", "A student team"],
      ["Written by hand", "Queue, stack, list, heap, tree, graph"],
      ["Built with", "Python, Flask, MySQL, plain JavaScript"],
      ["Date", "Fall 2026"],
    ],
    shots: shots("aab-e-panah", [2, "Road network"], [1, "Relief camps"], [3, "Overview"]),
    site: "https://aab-e-panah.vercel.app",
    repo: github("Aab-e-Panah"),
  },
  {
    slug: "nonet",
    name: "Nonet",
    trade: "Public call office",
    kind: "Windows app",
    line: "Hold the middle mouse button for a wheel of tools, or dial a short number on the numpad to open anything.",
    sign: "#f6f3ea",
    paper: "#ffd2b0",
    ink: "#3d2496",
    what: [
      "Hold the middle button and a wheel opens under the pointer with search, clipboard history, screenshots, media keys and more. Tap 0 on the numpad and dial up to three digits, and Nonet opens the app, folder, file or website you gave that number.",
      "There are 819 numbers to give out. A lone 0 still types a 0.",
    ],
    hard: {
      title: "Always running, never noticed",
      body: [
        "Something that listens to every key press has to be close to free. The part that stays running is plain Rust, uses about 6\u00a0MB of memory, and takes no measurable CPU while idle. The wheel appears 20 to 70 milliseconds after it is called.",
        "It searches every drive through a small index it builds itself, and it never touches the network.",
      ],
    },
    limits: "Some touchpads need a Windows gesture turned off before a three-finger tap can open the wheel.",
    particulars: [
      ["Numbers", "819"],
      ["On the wheel", "16 tools, in any order"],
      ["Idle memory", "About 6\u00a0MB"],
      ["Built with", "Rust"],
      ["Version", "0.1.4"],
      ["Licence", "MIT"],
    ],
    shots: shots("nonet", [1, "The wheel"], [2, "Numpad codes"], [3, "Settings"]),
    site: "https://nonet-psi.vercel.app",
    repo: github("Nonet"),
  },
  {
    slug: "binbo",
    name: "Binbo",
    trade: "Storage for cloud drives",
    kind: "Windows app",
    line: "Google Drive, MEGA, pCloud and Box side by side, or joined into one big drive.",
    sign: "#1f5fcf",
    paper: "#ffd64f",
    ink: "#0f2f6e",
    what: [
      "Binbo is for people with a personal Drive, a university Drive and a work Drive who are tired of signing in and out. Each account gets a folder tab with its own free space. You can also show several of them as one drive with one list of files.",
      "It uploads, moves, previews and trashes files, and keeps folders on your PC in step with folders in the cloud.",
    ],
    hard: {
      title: "A sync that asks before it deletes",
      body: [
        "Sync tools are frightening because one wrong setting can empty a folder. Before a new pair syncs for the first time, Binbo does a dry run and lists every file it would add, change or remove.",
        "After that, if a sync would remove more than 20% of the files, it stops and makes you type a confirmation. Anything removed goes to the trash, on both sides.",
      ],
    },
    limits: "Google sign-in needs a Google app that you create yourself. It takes about ten minutes, once, and the app walks you through it.",
    particulars: [
      ["Works with", "Google Drive, MEGA, pCloud, Box"],
      ["Moves files with", "rclone"],
      ["Installer", "21.8\u00a0MB"],
      ["Built with", "Tauri 2, Rust, React 19"],
      ["Version", "1.4.0"],
      ["Licence", "MIT"],
    ],
    shots: shots("binbo", [1, "Files"], [2, "Sync review"]),
    site: "https://binbo-drive.vercel.app",
    repo: github("binbo"),
  },
  {
    slug: "cortex",
    name: "Cortex",
    trade: "Semester academy",
    kind: "Web app",
    line: "A whole UET semester in one place: marks, CGPA, timetable, assignments and attendance.",
    sign: "#8a1c3a",
    paper: "#ffcf9c",
    ink: "#5c0f26",
    what: [
      "Cortex works out your GPA and CGPA the way UET Lahore grades, which is relative to the class. A what-if lab lets you test marks you do not have yet. It also holds the timetable, assignments, notes and faculty contacts.",
      "The attendance page answers the question every student asks: how many classes can I still miss before I am barred from the exam?",
    ],
    hard: {
      title: "Getting marks out of the portal",
      body: [
        "The university portal blocks automated logins, and asking students for their password was never an option. So the sync is a bookmarklet. You click it on the portal while you are signed in, and it reads your results in your own browser and sends them to your Cortex account.",
        "Cortex never sees the password.",
      ],
    },
    limits: "It is built around UET Lahore's grading rules and portal, so it will not fit another university without changes.",
    particulars: [
      ["Made for", "UET Lahore students"],
      ["Exam bar line", "75% attendance"],
      ["Screenshots", "A demo student with made-up marks"],
      ["Built with", "Next.js 16, Prisma 7, Auth.js, Postgres"],
      ["Licence", "MIT"],
    ],
    shots: shots("cortex", [1, "Dashboard"], [2, "What-if lab"], [3, "Attendance"], [4, "Timetable"]),
    site: "https://cortexlms.vercel.app",
    repo: github("Cortex"),
  },
  {
    slug: "beacon",
    name: "Beacon",
    trade: "Dev server electrician",
    kind: "Windows app",
    line: "Finds every web project on your PC and starts its dev server with one click.",
    sign: "#0a63b6",
    paper: "#a5d6ff",
    ink: "#05355f",
    what: [
      "Beacon scans your folders, works out whether each project uses npm, pnpm, yarn or bun, and starts it for you. Then it shows the port, the output, and the CPU and memory each one is using.",
      "Close the window and the servers keep running in the tray. If a project crashes, it tells you and keeps the output so you can read why.",
    ],
    hard: {
      title: "Knowing what a dev server really costs",
      body: [
        "One npm command can start a whole family of processes. Measuring only the first one would show almost nothing, so Beacon adds up the entire process tree, and stopping a project stops all of it.",
        "When a port is already taken, it names the program holding it and offers to close it.",
      ],
    },
    limits: "It handles Node projects and plain HTML sites. Python and PHP servers are not picked up.",
    particulars: [
      ["Understands", "npm, pnpm, yarn, bun, monorepos"],
      ["Installer", "3.6\u00a0MB"],
      ["Updates", "Signed and automatic"],
      ["Built with", "Tauri 2, Rust, React 19"],
      ["Version", "1.4.0"],
      ["Licence", "MIT"],
    ],
    shots: shots("beacon", [1, "Light"], [2, "Dark"]),
    site: "https://beacondev.vercel.app",
    repo: github("Beacon"),
  },
  {
    slug: "hidayah",
    name: "Hidayah",
    trade: "Prayer times & the Quran",
    kind: "Web app",
    line: "Prayer times worked out on your own device, the Hijri calendar, and the full Quran with tafsir and recitation.",
    sign: "#1c9a96",
    paper: "#a4e4d4",
    ink: "#0b3a4a",
    what: [
      "Hidayah calculates prayer times on your device, using any of twelve authorities and both Asr conventions, so it works with no network. It shows the Hijri month beside the Gregorian one.",
      "All 114 surahs are there in Arabic, English and Urdu, with tafsir and seven reciters. You can study ayah by ayah, or read the Arabic as flowing text the way a printed copy does.",
    ],
    hard: {
      title: "An alarm that rings when the site is closed",
      body: [
        "Prayer times move every day, and the free hosting plan allows one scheduled job a day. So that one job works out the coming prayers for each subscriber and queues a message for each, pinned to its exact minute. The message arrives, and the notification goes out.",
        "It turned out more precise than checking every minute, because a late job only changes when the work is queued. Your location leaves your device only if you turn the alarm on, and turning it off deletes it.",
      ],
    },
    limits: "No adhan recording is included because of licensing. The alarm is a short chime made in the browser.",
    particulars: [
      ["Authorities", "12, with both Asr conventions"],
      ["Translations", "10 English, 8 Urdu"],
      ["Reciters", "7"],
      ["Built with", "Next.js 16, web push, QStash"],
      ["Licence", "MIT"],
    ],
    shots: shots("hidayah", [1, "Prayer times"], [3, "Quran"], [2, "Hijri calendar"]),
    site: "https://hidayyah.vercel.app",
    repo: github("Hidayah"),
  },
];

export const projectBySlug = (slug: string) => PROJECTS.find((s) => s.slug === slug);

export const FIRST_SHOTS = Object.fromEntries(PROJECTS.map((s) => [s.slug, s.shots[0].close])) as Record<ShopSlug, string>;
