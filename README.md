# Flower Shop

A small 3D flower shop for a MacBook. Each day a new bouquet waits on a table.
From there you can walk into the shop, pick flowers from the buckets, arrange
them at the workbench, and keep everything in a memory calendar.

This is **Phase 1**: everything works end to end, but the visuals are
placeholder geometry. The code is set up so artwork can be swapped in later
without touching the logic.

The site also hosts **The Corner Florist** at `/shop/`: a painted, finished
version of the shop with its own bouquet workbench. It is a standalone static
app; see [The Corner Florist](#the-corner-florist) below.

Stack: Electron, React 19, TypeScript, Three.js via React Three Fiber, Zustand,
IndexedDB for local storage, Vitest. Supabase sync is stubbed for later.

## Setup

Requires Node 20 or newer.

```bash
npm install
```

Run in a browser (fastest for development):

```bash
npm run dev
```

Then open http://127.0.0.1:5173.

Run as a desktop app with hot reload (starts Vite and Electron together):

```bash
npm run electron:dev
```

Build and open the production version in Electron:

```bash
npm run electron:start
```

Tests and type checking:

```bash
npm test
```

```bash
npm run typecheck
```

### Making a Mac app

Packaging is not set up yet. When you want a double-clickable `.app`, add
`electron-builder` and run it against the built `dist/`:

```bash
npm install --save-dev electron-builder
```

```bash
npm run build && npx electron-builder --mac --dir
```

## Using the app

1. **Today's bouquet.** Opens first. Save it to the calendar, then press
   *Visit Flower Shop*. The bouquet is the same all day, including after a
   restart.
2. **Storefront.** Click the door (or *Enter the shop*).
3. **Inside.** Move the cursor to look around. Hover to highlight; click the
   buckets, the workbench, the calendar on the back wall, the florist, or the
   door.
4. **Flower displays.** Click a bucket or card to inspect a variety, choose a
   color, set quantities, then go to the workbench.
5. **Workbench.** Your picks are arranged automatically. Click a bloom to
   select it and drag it sideways; use the sliders for stem length, tilt and
   bloom rotation; add or remove stems from the tray; *Arrange for me* redoes
   the layout; drag empty space to turn the bouquet; choose paper and ribbon;
   name it, add a note, and finish. A photo is taken for the calendar.
6. **Memory calendar.** Month view plus a Polaroid wall. Each day holds one
   daily bouquet and any number you made. Favorite them, open them in 3D,
   remake a copy at the workbench, or delete ones you made. *Close* takes the
   camera back toward the entrance.

### Sender test mode

Switch *Viewing as* (top right) to **Sender (local test)**. A *Gifts* panel
lets you:

- pick a date and write a note,
- have the shop pick a bouquet (shuffle until you like it) or arrange one by
  hand in the shop (the workbench's finish button becomes *Schedule gift*),
- schedule it. A gift for today replaces today's bouquet right away; future
  gifts stay hidden from the recipient until their day,
- cancel upcoming gifts.

Both roles share the same local storage on this computer, which stands in for
syncing between two machines.

## Project structure

```
electron/            Electron main + preload (plain CommonJS, no build step)
public/              Static files copied as-is: models/, textures/, sounds/
  shop/              The Corner Florist static app (served at /shop/)
docs/ARCHITECTURE.md Architecture plan, data models, milestones
src/
  assets/            Replaceable content and tuning, config only
    flowers.ts         flower registry data (6 varieties)
    materials.ts       wrap papers, ribbons, surface materials
    environments.ts    environment GLB slots + bouquet anchor points
    lighting.ts        lighting presets per environment
    cameras.ts         camera shots, transitions, capture framing
    animations.ts      timing and motion constants
    sounds.ts          sound effect paths
    messages.ts        default notes for daily bouquets
  core/              Pure TypeScript logic, no React/three/storage
    types.ts           data models
    flowers/           FlowerRegistry, color palettes
    bouquet/           daily generator, auto-arrange, stem geometry,
                       serialization + migrations, summaries
    calendar/          month grid, visibility rules, polaroid wall
    navigation/        scene state machine
  data/              Storage adapters (memory, IndexedDB), BouquetRepository,
                     daily resolution and gifts, Supabase stub
  state/             Zustand store, capture service, sound, fade
  scene/             React Three Fiber rendering only
    flowers/           procedural placeholder blooms, FlowerModel (GLB or placeholder)
    bouquet/           BouquetView (stems, drag, turntable), Wrap
    environments/      DailyStage, Exterior, Interior, FlowerDisplays
    CameraRig.tsx      interruptible camera transitions
    ModelSlot.tsx      GLB-or-placeholder for environment pieces
    assetLifecycle.ts  lazy GLB loading, ref counting, disposal
  ui/                DOM panels for each scene
tests/               Vitest suites
```

The layers only depend downward: `ui` and `scene` use `state`; `state` uses
`core` and `data`; `core` depends on nothing in the app. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full plan.

## The Corner Florist

`public/shop/` holds The Corner Florist, a standalone static app (plain HTML,
CSS and JavaScript with WebGL, no build step). Vite copies it unchanged into
`dist/shop/`, so on the live site it is at `https://flowershop.johnsonto.com/shop/`.
The existing app links to it from the daily bouquet card.

Run it with the rest of the site:

```bash
npm run dev
```

Then open http://127.0.0.1:5173/shop/. `npm run preview` serves the
production build the same way. Use HTTP rather than opening the file
directly: the shop page and the workbench iframe must share an origin.

| File | What it is |
| --- | --- |
| `index.html` | Shop layout, scene styling, bucket shelf and Polaroid album |
| `shop.js` | Clock and light preview, front door and bell, basket (up to 15 stems), navigation, album |
| `bench.html` | Workbench UI and styles; loads `meshes.js` before `workbench.js` |
| `workbench.js` | WebGL arranging, settling, gathering, wrapping, ribbon and Polaroid export |
| `meshes.js` | Packed mesh data for peony, rose, tulip, daisy, lavender, stalk and leaf. Treat as a binary asset |
| `outer.png`, `inner.png`, `bins.png` | Painted backgrounds. Some labels and controls are part of the art, so hotspots are positioned as percentages of the 1672×941 images |

The shop sets `window.carryIn` and calls the workbench's `receiveBunch` when
you take a bunch to the bench; the workbench calls `parent.backToBuckets` and
`parent.savePrint`. Stems are matched by flower type, so going back for more
keeps edits to stems you already had.

Data stays in the browser's `localStorage` under `florist-bench-v1` (the
bench draft), `shop.bunch` (the basket) and `shop.photos` (up to 12 album
thumbnails). These keys don't overlap with the 3D app's IndexedDB data. The
bench can also save and open an editable `.json` copy.

`tests/cornerFlorist.test.ts` checks that every file the two pages reference
exists and that the shop-to-bench handoff is still wired on both sides.

## Replacing assets

Every visual piece is looked up by ID from a config file in `src/assets/`, and
falls back to a placeholder if the real file is missing or fails to load. All
paths are relative to `public/` with **no leading slash** (for example
`models/flowers/peony.glb`), so they resolve both in the browser and inside
Electron's `file://` build.

### Flower models

1. Export a GLB from Blender with the bloom centered at the origin and the
   stem direction along **+Y** (the bloom faces up). Leave the stem out: stems
   are drawn by the app so stem length stays adjustable.
2. Name the petal material or mesh, e.g. `petals`. Anything whose material
   name contains `stem` or `leaf` keeps its own color; everything else is
   tinted with the chosen color variant unless you set `tintTarget`.
3. Put the file in `public/models/flowers/` and set the flower's
   `model.path` (and `model.scale`, `model.tintTarget` if needed) in
   `src/assets/flowers.ts`.

### Adding a new flower

Append a `FlowerDefinition` to `FLOWER_DEFINITIONS` in
`src/assets/flowers.ts`: stable `id`, colors (each with a stable `id`, hex and
tags; the first tag is the hue family used for palette matching), stem and
bloom dimensions, `role` (focal, secondary, filler) and arrangement ring. The
bucket, selection card, inspector, workbench, generator and calendar pick it up
automatically. Pick a `placeholder` shape until you have a model.

### Environment models

`src/assets/environments.ts` lists one slot per piece (storefront, street,
interior shell, flower stand, bucket, workbench, register, florist, calendar
board, daily table). Set a slot's `path` to replace the placeholder. World
slots use the listed position, rotation and scale; slots marked *local* in that
file are already placed by their parent, so export them centered on their own
origin and only `scale` applies.

The storefront also has empty `slot:pedestrians`, `slot:vehicles` and
`slot:decorations` groups in `Exterior.tsx`; the passing car is a placeholder
example of a street animation.

### Materials and textures

Wrap paper, ribbon and surface colors live in `src/assets/materials.ts`.
Each entry has optional `map` and `normalMap` fields for texture paths under
`public/textures/`; the placeholder components do not load textures yet, so
wiring them in is the first step once real textures exist.

### Lighting, cameras, animation, sound

- `lighting.ts`: ambient, hemisphere, directional and point lights per scene.
- `cameras.ts`: every camera shot (position, look target, field of view,
  cursor parallax) and the transition rules between scenes (fly, fade, or fly
  through waypoints such as the doorway).
- `animations.ts`: camera damping, fade timing, sway, hover glow, street
  traffic, turntable speed.
- `sounds.ts`: set a path under `public/sounds/` to enable an effect. Missing
  sounds are silent.

## Data and compatibility

- Bouquets are stored as `BouquetRecord` JSON in IndexedDB (key
  `bouquet:<id>`), with preview images stored separately (`preview:<id>`).
  In Electron the database lives in the app's user-data folder.
- An arrangement stores only IDs and numbers: flower ID, color ID, position,
  rotation, stem length, paper ID, ribbon ID. Never model paths or hex colors.
  Updating a model or a color changes how old bouquets look but cannot break
  them.
- Unknown flower or color IDs (for example after removing a flower) are kept
  and render as a neutral placeholder, so nothing is lost.
- `schemaVersion` plus `ARRANGEMENT_MIGRATIONS` in
  `src/core/bouquet/serialize.ts` handle format changes. When you change the
  format, bump `ARRANGEMENT_SCHEMA_VERSION` and add a migration from the old
  version.
- Daily bouquets: a sender gift for the date wins; otherwise the stored record
  for the date; otherwise one is generated from the date (deterministic) and
  stored with the fixed ID `daily-YYYY-MM-DD`.

## Supabase sync (later)

`src/data/supabaseSync.ts` holds the planned interface. The intended shape is a
`bouquets` table (`id`, `couple_id`, `record jsonb`, `updated_at`) plus a
`previews` storage bucket, syncing by `updatedAt` with last-writer-wins. The
app never requires credentials; with none set it runs locally.

## Tests

`npm test` runs:

- `dailyGeneration.test.ts`: determinism, variety over 120 days, palette
  compatibility, registry limits, extending the registry with a new flower.
- `serialization.test.ts`: round trips, unknown IDs preserved, validation,
  migrations, tray accounting.
- `persistence.test.ts`: repository on memory and IndexedDB storage, restart
  stability, concurrent daily creation, sender gift override and cancel.
- `calendarAndNavigation.test.ts`: month grids, visibility rules per role,
  polaroid wall, state machine transitions and path finding.
- `store.test.ts`: the store's workbench-to-calendar flow, favorites, remake,
  gifts and deletion against in-memory storage.
- `cornerFlorist.test.ts`: The Corner Florist's static files and handoff.

## Known gaps in Phase 1

- All art is placeholder geometry; textures are not loaded yet.
- No sound files are included (the hooks are in place).
- The florist NPC only says hello.
- No packaging config; see *Making a Mac app* above.
- Sync between two computers is not implemented.
- The Corner Florist needs HTTP to run. Inside the Electron window, which
  loads `file://` pages, the shop cannot hand flowers to the workbench.
