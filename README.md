# Portfolio

Two versions of my portfolio in one site, reading from the same content.

**[abudora.netlify.app](https://abudora.netlify.app)**

- **The front page** shows my seven strongest projects, my background, and how to reach me. Each project has its own page at `/work/`.
- **Abudora Street**, at `/street/`, is a 3D shopping street in Lahore. You scroll to walk along it, and every shop is a piece of software I made. None of its code loads unless you go there.

## What is on the street

- Twelve shops, one for each main project. The trade on the sign is a hint: the video cutter is a tailor, the laptop checker is a clinic. Shutters roll up as you arrive and the real app is on display inside.
- A project page behind each door, written up as a cash memo, with what the app does, the hard part, and what it does not do yet.
- A wall of 40 posters, one for each of my small web projects.
- A tea stall at the end, with my contact details.
- A wall of signboards listing every project, with search and filters.

The light follows the real time in Lahore, including today's sunrise and sunset. The slider changes the hour. If you see a kite, click it.

## How it is made

| Part | How |
| --- | --- |
| Site | Next.js 16 as a static export, React 19, TypeScript, CSS modules |
| Street | three.js, with every building, prop and kite modelled in code |
| Signs and shutters | HTML and SVG in `art/`, painted to WebP by a script |
| Lettering | Anek Latin everywhere, Lalezar on the street, and Noto Nastaliq Urdu on the signs |

There are no model files. Each building is merged into a few meshes with colours stored on the vertices, so the whole street draws in about 40 calls and runs on integrated graphics. The camera uses lens shift, the way an architect's camera does, so the walls stay upright.

If a browser has no WebGL or no JavaScript, the same notices appear as a normal page with pictures. With reduced motion turned on, the camera, kites and shutters stop animating.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Writes the static site to `out/` |
| `npm run preview` | Builds, then serves `out/` on port 3000. Faster than dev |
| `npm run check` | House style, lint and types |
| `npm run paint` | Repaints the signs in `public/street/`. Needs Microsoft Edge. Add an id to repaint just that one |
| `npm run crop` | Cuts the close-ups from the full screenshots in `public/shots/` |

## Where things are

```
art/                     sign, shutter and poster artwork
scripts/                 the sign painter, screenshot cropper and house style checks
src/content/             project copy, the front page picks and my background
src/components/site/     the front page and project pages
src/components/street/   the page around the 3D scene
src/street/              the 3D scene
```

To change what the front page shows, edit `src/content/featured.ts`.

To add a shop, put its slug in `src/street/layout.ts`, its look in `src/street/buildings.ts`, its sign in `art/signs.js` and its story in `src/content/projects.ts`.
