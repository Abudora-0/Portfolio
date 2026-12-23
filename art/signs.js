/* Every painted surface on the street. Rendered to WebP by scripts/paint.mjs. */

const M = {
  book: `<path d="M8 22c16-8 30-8 42 2 12-10 26-10 42-2v54c-16-8-30-8-42 2-12-10-26-10-42-2z" fill="var(--b)"/><path d="M50 24v54" stroke="var(--a)" stroke-width="4"/><path d="M18 36c9-3 17-2 24 1M18 48c9-3 17-2 24 1M58 37c7-3 15-4 24-1M58 49c7-3 15-4 24-1" stroke="var(--a)" stroke-width="4" fill="none"/>`,
  cross: `<circle cx="50" cy="50" r="42" fill="var(--b)"/><path d="M41 22h18v19h19v18H59v19H41V59H22V41h19z" fill="var(--c)"/>`,
  camera: `<path d="M12 30h20l7-11h24l7 11h18v48H12z" fill="var(--b)"/><circle cx="50" cy="53" r="18" fill="var(--a)"/><circle cx="50" cy="53" r="10" fill="var(--c)"/><rect x="74" y="36" width="8" height="6" fill="var(--a)"/>`,
  scissors: `<g fill="none" stroke="var(--b)" stroke-width="8" stroke-linecap="round"><circle cx="24" cy="26" r="13"/><circle cx="24" cy="74" r="13"/><path d="M35 34 90 74M35 66 90 26"/></g><circle cx="55" cy="50" r="4" fill="var(--c)"/>`,
  house: `<path d="M50 12 92 48H80v40H20V48H8z" fill="var(--b)"/><path d="M41 88V64a9 9 0 0 1 18 0v24z" fill="var(--a)"/><circle cx="32" cy="56" r="5" fill="var(--a)"/><circle cx="68" cy="56" r="5" fill="var(--a)"/>`,
  bubble: `<path d="M50 10c26 0 42 14 42 32S76 74 52 74L34 92l2-20C18 68 8 58 8 42 8 24 24 10 50 10z" fill="var(--b)"/><text x="50" y="59" font-size="44" text-anchor="middle" fill="var(--c)" font-family="'Yu Mincho','MS Mincho',serif" font-weight="700">分</text>`,
  boat: `<path d="M10 56h80L76 78H26z" fill="var(--b)"/><path d="M48 12v40H22zM54 20v32h24z" fill="var(--c)"/><path d="M4 86c8-6 15-6 23 0s15 6 23 0 15-6 23 0 15 6 23 0" fill="none" stroke="var(--b)" stroke-width="6"/>`,
  phone: `<path d="M10 40c0-30 80-30 80 0v10H68V38H32v12H10z" fill="var(--b)"/><path d="M30 46h40l12 40H18z" fill="var(--b)"/><circle cx="50" cy="65" r="13" fill="var(--a)"/><circle cx="50" cy="65" r="4" fill="var(--b)"/>`,
  box: `<path d="M10 36h80v50H10z" fill="var(--b)"/><path d="M18 36V18h20v18M40 36V10h20v26M62 36V20h20v16" fill="var(--c)" stroke="var(--a)" stroke-width="3"/><rect x="36" y="52" width="28" height="10" rx="5" fill="var(--a)"/>`,
  cap: `<path d="M50 18 96 40 50 62 4 40z" fill="var(--b)"/><path d="M24 52v18c14 12 38 12 52 0V52L50 65z" fill="var(--b)"/><path d="M88 43v28" stroke="var(--c)" stroke-width="5"/><circle cx="88" cy="75" r="6" fill="var(--c)"/>`,
  bulb: `<g stroke="var(--c)" stroke-width="6" stroke-linecap="round"><path d="M50 4v10M12 18l8 8M88 18l-8 8M2 50h11M98 50H87"/></g><path d="M50 20c17 0 28 12 28 27 0 14-12 18-13 31H35C34 65 22 61 22 47c0-15 11-27 28-27z" fill="var(--b)"/><path d="M37 84h26M41 92h18" stroke="var(--b)" stroke-width="6"/><path d="M42 72 38 48l12 8 12-8-4 24" fill="none" stroke="var(--a)" stroke-width="4"/>`,
};

// a: board, b: main paint, c: second paint, s: letter shadow
const SIGNS = [
  { id: "quadra", en: "Quadra", ur: "کواڈرا", t: "Books & stationery", tu: "کتابیں اور اسٹیشنری", m: "book", f: "Bowlby One", fs: 118, a: "#f4c21b", b: "#191816", c: "#d7352a", s: "#d7352a", edge: "stripe" },
  { id: "fettle", en: "Fettle", ur: "فیٹل", t: "Laptop clinic", tu: "لیپ ٹاپ کلینک", m: "cross", f: "Galada", fs: 150, a: "#cfc6f5", b: "#2a2450", c: "#bde8d3", s: "#ffffff", edge: "double" },
  { id: "jhalak", en: "Jhalak", ur: "جھلک", t: "Photo studio", tu: "فوٹو اسٹوڈیو", m: "camera", f: "Shrikhand", fs: 128, a: "#2a1348", b: "#7cf0c4", c: "#ffc3e1", s: "#0d0520", edge: "bulbs" },
  { id: "darzi", en: "Darzi", ur: "درزی", t: "Video tailor", tu: "ویڈیو کی کٹائی سلائی", m: "scissors", f: "Rakkas", fs: 168, a: "#2b27d9", b: "#dcf72c", c: "#ffffff", s: "#12105f", edge: "stitch" },
  { id: "warren", en: "Warren", ur: "وارن", t: "Property dealer for repos", tu: "پراپرٹی ڈیلر", m: "house", f: "Chango", fs: 104, a: "#a9d86e", b: "#231a4a", c: "#d6456b", s: "#f7f2dc", edge: "double" },
  { id: "wakaru", en: "Wakaru", ur: "واکارو", t: "Translation & old comics", tu: "ترجمہ اور پرانی کتابیں", m: "bubble", f: "Yatra One", fs: 136, a: "#cf3a29", b: "#f8ecd2", c: "#14110f", s: "#6d140b", edge: "stripe" },
  { id: "aab-e-panah", en: "Aab-e-Panah", ur: "آبِ پناہ", t: "Flood relief office", tu: "سیلاب امدادی دفتر", m: "boat", f: "Anek Latin", fs: 98, a: "#0b3c5d", b: "#f3f7f4", c: "#f2a33a", s: "#06243a", edge: "double" },
  { id: "nonet", en: "Nonet", ur: "نونیٹ", t: "Public call office", tu: "پبلک کال آفس", m: "phone", f: "Bungee", fs: 122, a: "#f6f3ea", b: "#5b3fc4", c: "#e0312c", s: "#cfc5f0", edge: "stripe" },
  { id: "binbo", en: "Binbo", ur: "بنبو", t: "Storage for cloud drives", tu: "گودام", m: "box", f: "Baloo Bhaijaan 2", fs: 150, a: "#1f5fcf", b: "#fff7dc", c: "#f2b705", s: "#0f2f6e", edge: "double" },
  { id: "cortex", en: "Cortex", ur: "کورٹیکس", t: "Semester academy", tu: "اکیڈمی", m: "cap", f: "Rozha One", fs: 138, a: "#8a1c3a", b: "#f2cf8a", c: "#fff6e6", s: "#4b0c1e", edge: "double" },
  { id: "beacon", en: "Beacon", ur: "بیکن", t: "Dev server electrician", tu: "الیکٹرک اسٹور", m: "bulb", f: "Lalezar", fs: 168, a: "#0a63b6", b: "#fffbe9", c: "#ffd034", s: "#05355f", edge: "bulbs" },
];

const el = (id, w, h, html, style = "") =>
  `<section id="${id}" style="width:${w}px;height:${h}px;${style}">${html}</section>`;

const edge = (s) =>
  ({
    stripe: `<i class="e" style="inset:0;border:16px solid ${s.b}"></i><i class="e" style="inset:22px;border:5px solid ${s.c}"></i>`,
    double: `<i class="e" style="inset:8px;border:9px solid ${s.b}"></i><i class="e" style="inset:23px;border:3px solid ${s.b}"></i>`,
    stitch: `<i class="e" style="inset:0;border:12px solid ${s.b}"></i><i class="e" style="inset:22px;border:5px dashed ${s.b}"></i>`,
    bulbs: `<i class="e" style="inset:0;border:26px solid ${s.s}"></i><svg class="e" style="inset:0;width:100%;height:100%"><rect x="13" y="13" width="1374" height="274" fill="none" stroke="${s.c}" stroke-width="13" stroke-dasharray="0 34.3" stroke-linecap="round"/></svg>`,
  })[s.edge];

const sign = (s) =>
  el(
    `sign-${s.id}`, 1400, 300,
    `${edge(s)}<div class="paint">
      <svg class="motif" viewBox="0 0 100 100">${M[s.m]}</svg>
      <div class="lat"><b style="font-family:'${s.f}';font-size:${s.fs}px;text-shadow:5px 5px 0 ${s.s},6px 6px 0 ${s.s},7px 7px 0 ${s.s}">${s.en}</b><span>${s.t}</span></div>
      <div class="urdu"><b style="color:${s.c === s.a ? s.b : s.b}">${s.ur}</b><span>${s.tu}</span></div>
    </div><i class="wear"></i>`,
    `--a:${s.a};--b:${s.b};--c:${s.c};background:${s.a};color:${s.b}`,
  );

// The same livery on a roller shutter. Slat shading is drawn into the texture.
const shutter = (s) =>
  el(
    `shutter-${s.id}`, 784, 448,
    `<div class="paint sh"><svg viewBox="0 0 100 100">${M[s.m]}</svg><b style="font-family:'Noto Nastaliq Urdu'">${s.ur}</b></div><i class="slats"></i><i class="wear"></i>`,
    `--a:${s.a};--b:${s.b};--c:${s.c};background:${s.a};color:${s.b}`,
  );

const hero = el(
  "wall-hero", 2048, 1560,
  `<div class="wash"></div>
   <div class="paint hw">
     <b class="u">عبداللہ اکبر</b>
     <b class="n1">Abdullah</b><b class="n2">Akbar</b>
     <div class="ribbon">Windows apps &amp; web apps, made in Lahore</div>
     <div class="row"><span>Each shop on this street is something I built.</span></div>
   </div>`,
  "background:transparent",
);

const stall = el(
  "sign-chai", 1400, 300,
  `<i class="e" style="inset:0;border:16px solid #0d5b45"></i><i class="e" style="inset:21px;border:4px solid #e23b2e"></i>
   <div class="paint" style="justify-content:space-between;padding:0 84px">
     <div class="lat"><b style="font-family:Shrikhand;font-size:112px;color:#e23b2e;text-shadow:5px 5px 0 #f4c21b">Abudora</b><span style="color:#0d5b45">Tea stall. Come and sit down.</span></div>
     <div class="urdu" style="color:#0d5b45"><b>چائے خانہ</b><span>تشریف رکھیں</span></div>
   </div><i class="wear"></i>`,
  "background:#fbf4df;--b:#0d5b45",
);

const gate = el(
  "gate-hidayah", 1024, 1024,
  `<svg viewBox="0 0 1024 1024" width="1024" height="1024">
    <defs>
      <pattern id="gt" width="128" height="128" patternUnits="userSpaceOnUse">
        <rect width="128" height="128" fill="#14508c"/>
        <g fill="none" stroke="#f1ead6" stroke-width="5"><path d="M64 0 79 49 128 64 79 79 64 128 49 79 0 64 49 49z"/><path d="M0 0l34 34M128 0 94 34M0 128l34-34M128 128 94 94"/></g>
        <path d="M64 30 72 56 98 64 72 72 64 98 56 72 30 64 56 56z" fill="#1c9a96"/><circle cx="64" cy="64" r="8" fill="#f0b63c"/>
        <g fill="#1c9a96"><circle cx="0" cy="0" r="16"/><circle cx="128" cy="0" r="16"/><circle cx="0" cy="128" r="16"/><circle cx="128" cy="128" r="16"/></g>
      </pattern>
    </defs>
    <rect width="1024" height="1024" fill="url(#gt)"/>
  </svg><i class="wear"></i>`,
);

const band = el(
  "band-hidayah", 1400, 300,
  `<i class="e" style="inset:0;border:14px solid #1c9a96"></i><i class="e" style="inset:20px;border:4px solid #e8b84a"></i>
   <div class="paint" style="justify-content:center;gap:110px;color:#efc765">
   <div class="lat" style="align-items:center"><b style="font-family:Rakkas;font-size:120px">Hidayah</b><span style="color:#fff">Prayer times &amp; the Quran</span></div>
   <div class="urdu"><b style="font-size:82px">ہدایہ</b><span style="color:#fff">اوقاتِ نماز اور قرآن</span></div></div><i class="wear" style="opacity:.35"></i>`,
  "background:#0d2f5c;--b:#efc765",
);

const THUMBS = window.THUMBS || [];
const posters = el(
  "wall-posters", 2048, 1024,
  THUMBS.map((t, i) => {
    const c = i % 10, r = Math.floor(i / 10), j = ((i * 7919) % 13) - 6, k = ((i * 104729) % 11) - 5;
    const p = ["#f4c21b", "#e23b2e", "#f8f3e4", "#1c9a96", "#e65c9c", "#2b6fd1"][(i * 5 + r) % 6];
    return `<div class="poster" style="left:${c * 203 + 10 + j}px;top:${r * 252 + 8 + k}px;background:${p};transform:rotate(${j / 5}deg)"><img src="${t.src}"><b style="${p === "#f4c21b" || p === "#f8f3e4" ? "color:#1b1b1b" : ""}">${t.name}</b></div>`;
  }).join(""),
  "background:transparent",
);

const flat = (id, w, h, html, style) => el(id, w, h, `<div class="paint" style="flex-direction:column;justify-content:center;text-align:center;padding:0 14px;gap:0">${html}</div><i class="wear"></i>`, style);
const atlas = el(
  "decals", 1024, 1024,
  [
    // left, top, w, h. Keep in step with DECALS in src/street/decals.ts
    [0, 0, 512, 256, flat("d1", 512, 256, `<b style="font:400 58px/2 'Noto Nastaliq Urdu';color:#fff">ادھار محبت کی قینچی ہے</b>`, "background:#b3231c;outline:8px solid #f4c21b;outline-offset:-20px")],
    [512, 0, 256, 256, flat("d2", 256, 256, `<b style="font:800 84px/1 'Anek Latin';color:#e0312c">PCO</b><b style="font:700 34px/1.1 'Anek Latin';color:#191816">Local<br>Nationwide</b>`, "background:#f4c21b")],
    [768, 0, 256, 256, flat("d3", 256, 256, `<b style="font:800 50px/1 'Anek Latin';color:#fff">No<br>parking</b><b style="font:400 28px/2 'Noto Nastaliq Urdu';color:#fff">گاڑی کھڑی کرنا منع ہے</b>`, "background:#14508c")],
    [0, 256, 256, 384, flat("d4", 256, 384, `<b style="font:400 44px/2 'Noto Nastaliq Urdu';color:#0d5b45">چائے</b><b style="font:700 32px/1.35 'Anek Latin';color:#191816">Doodh patti<br>Kashmiri<br>Kahwa<br>Biscuit</b>`, "background:#fbf4df;outline:6px solid #0d5b45;outline-offset:-14px")],
    [256, 256, 256, 384, flat("d5", 256, 384, `<b style="font:400 92px/1 Shrikhand;color:#f4c21b">Basant</b><svg viewBox="0 0 100 100" width="170"><path d="M50 4 92 50 50 96 8 50z" fill="#f4c21b"/><path d="M50 4v92M8 50q42-30 84 0" stroke="#7b1046" stroke-width="3" fill="none"/><path d="M50 96l-9 14h18z" fill="#fff"/></svg>`.replace("92px", "58px"), "background:#c2246f")],
    [512, 256, 512, 384, el("d6", 512, 384, `<svg viewBox="0 0 512 384" width="512" height="384"><rect width="512" height="384" fill="#0d5b45"/><rect x="14" y="14" width="484" height="356" fill="none" stroke="#f4c21b" stroke-width="10"/><g transform="translate(256 180)"><g fill="#e23b2e">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse rx="34" ry="62" cy="-70" transform="rotate(${a})"/>`).join("")}</g><g fill="#f4c21b">${[22, 67, 112, 157, 202, 247, 292, 337].map((a) => `<ellipse rx="16" ry="38" cy="-62" transform="rotate(${a})"/>`).join("")}</g><circle r="30" fill="#fbf4df"/><circle r="15" fill="#14508c"/></g><g fill="#e65c9c"><path d="M40 40h80L40 120zM472 40h-80l80 80zM40 344h80l-80-80zM472 344h-80l80-80z"/></g></svg><i class="wear"></i>`)],
    [0, 640, 512, 192, flat("d7", 512, 192, `<b style="font:400 52px/1.9 'Noto Nastaliq Urdu';color:#f4c21b">ماں کی دعا، جنت کی ہوا</b>`, "background:#7b1046;outline:6px solid #1c9a96;outline-offset:-14px")],
    [512, 640, 512, 192, flat("d8", 512, 192, `<b style="font:400 84px/1 'Bowlby One';color:#191816;letter-spacing:4px">LEA 0025</b>`, "background:#f4c21b")],
    [0, 832, 512, 192, flat("d9", 512, 192, `<b style="font:400 66px/1 Rakkas;color:#fff;white-space:nowrap">Abudora Street</b><b style="font:400 32px/1.8 'Noto Nastaliq Urdu';color:#fff">ابودورا بازار</b>`, "background:#14508c;outline:6px solid #fff;outline-offset:-14px")],
    [512, 832, 512, 192, flat("d10", 512, 192, `<b style="font:800 58px/1 'Anek Latin';color:#191816;white-space:nowrap">Property dealer</b><b style="font:600 44px/1.2 'Anek Latin';color:#d6456b">40 repos to let</b>`, "background:#f7f2dc")],
  ].map(([x, y, w, h, html]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden">${html}</div>`).join(""),
  "background:#888",
);

document.body.insertAdjacentHTML("beforeend", SIGNS.map(sign).join("") + SIGNS.map(shutter).join("") + hero + stall + gate + band + posters + atlas);
