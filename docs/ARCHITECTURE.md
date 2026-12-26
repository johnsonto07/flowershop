# Flower Shop: Phase 1 Architecture

## Goals for Phase 1

Working end-to-end loop with placeholder geometry: daily bouquet, storefront,
interior, flower selection, bouquet workbench, memory calendar, and a local
sender simulation. Every visual asset must be swappable later without touching
logic.

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│ ui/        React DOM overlays (panels, buttons, calendar)     │
│ scene/     React Three Fiber components (rendering only)      │
├──────────────────────────────────────────────────────────────┤
│ state/     Zustand store: wires UI + scene to services        │
├──────────────────────────────────────────────────────────────┤
│ core/      Pure TypeScript: no React, no three, no storage    │
│            navigation machine, daily generator, arrangement,  │
│            serialization + migrations, calendar logic         │
├──────────────────────────────────────────────────────────────┤
│ data/      Storage adapters + BouquetRepository               │
│            (memory, IndexedDB; Supabase sync stub)            │
├──────────────────────────────────────────────────────────────┤
│ assets/    Config only: flower registry data, environment     │
│            models, materials, lighting, cameras, animations,  │
│            sounds. Binary files live in public/.              │
└──────────────────────────────────────────────────────────────┘
```

Rules:

- `core/` imports nothing from `scene/`, `ui/`, `state/` or `data/`. It is
  what the unit tests cover.
- `scene/` reads config from `assets/` and data from the store. It never
  touches storage.
- `data/` knows nothing about rendering. Bouquets are stored as plain JSON
  (`BouquetRecord`), preview images under a separate key.

## Scene navigation state machine

`core/navigation/machine.ts` is a pure transition table:

```
daily ──VISIT_SHOP──▶ exterior ──ENTER──▶ interior
                         ▲                   │ ├─GO_SELECTION──▶ selection ──GO_WORKBENCH──▶ workbench
                         └──────EXIT─────────┘ ├─GO_CALENDAR───▶ calendar ──OPEN_BOUQUET──▶ viewer
                                               └─GO_WORKBENCH──▶ workbench
BACK returns to the parent state (selection→interior, workbench→selection,
viewer→calendar, calendar→interior with the camera pulled to the entrance).
SHOW_DAILY returns to the daily bouquet from exterior.
```

Each state names a camera shot (`assets/cameras.ts`). The camera rig damps
position and look-target toward the current shot every frame, so a new
target simply redirects motion from wherever the camera is. That makes every
transition interruptible. Some transitions add waypoints (exterior→interior
goes through the doorway).

Each state also declares which environments must be mounted. Environments are
`React.lazy` chunks; when a state no longer needs one it unmounts and R3F
disposes its geometries and materials. GLB models are cleared from the loader
cache on unmount.

## Data models (`core/types.ts`)

```ts
FlowerDefinition   // registry entry: id, species, role (focal/secondary/filler),
                   // colors[], model { path?, placeholder, scale },
                   // stem { defaultLength, min, max, radius },
                   // bloom { radius, height }, anchors { stemBase, bloomCenter },
                   // arrangement { ring, weight }
ColorVariant       // id, name, hex, tags (used for palette matching)
StemPlacement      // id, flowerId, colorId, position [x,y,z], rotation [x,y,z],
                   // stemLength
Arrangement        // schemaVersion, stems[], wrap { paperId, ribbonId }, spin
BouquetRecord      // id, kind 'daily' | 'created', dateKey 'YYYY-MM-DD',
                   // author 'system' | 'sender' | 'recipient', arrangement,
                   // message?, favorite, saved, createdAt, hasPreview
```

Arrangement JSON stores only IDs and numbers, never model paths or colors as
hex. A model or color update therefore changes how old bouquets look but
cannot break them. Unknown IDs are kept on load and rendered with a fallback
placeholder. `schemaVersion` plus `core/bouquet/serialize.ts` migrations
handle format changes.

## Daily bouquet

`generateDailyBouquet(dateKey, registry)` seeds a PRNG with the date, picks a
palette from `core/flowers/palettes.ts`, then picks a focal flower, one or two
secondary flowers and an optional filler whose color tags fit the palette, and
runs auto-arrange. Resolution order for a day:

1. A sender gift scheduled for that date (overrides generation).
2. The record already stored for that date (stable across restarts and
   registry changes).
3. Generate, store, return.

## Persistence

`StorageAdapter` is a small async key-value interface. Implementations:
`MemoryStorage` (tests), `IndexedDbStorage` (browser + Electron, large quota
for preview images). `BouquetRepository` sits on top and owns indexing by date.
A `SupabaseSync` stub documents the future cloud path; nothing requires cloud
credentials.

## Roles

`role: 'recipient' | 'sender'` lives in the store. A dev toggle switches roles.
Sender mode adds a panel to schedule gifts (generated or composed in the
workbench) for any date, with a message. Recipients never see future gifts.

## Directory structure

```
electron/            main.cjs, preload.cjs
public/models/       optional GLB files (flowers/, environment/)
public/textures/     optional textures
public/sounds/       optional sound files
src/
  assets/            flowers.ts, environments.ts, materials.ts, lighting.ts,
                     cameras.ts, animations.ts, sounds.ts, messages.ts
  core/              types.ts, date.ts, rng.ts, ids.ts
    flowers/         registry.ts, palettes.ts
    bouquet/         generateDaily.ts, arrange.ts, geometry.ts, serialize.ts,
                     summary.ts
    calendar/        calendar.ts
    navigation/      machine.ts
  data/              storage.ts, memoryStorage.ts, indexedDbStorage.ts,
                     repository.ts, dailyService.ts, supabaseSync.ts
  state/             store.ts, captureService.ts, sound.ts, fade.ts
  scene/             Stage.tsx, CameraRig.tsx, Interactable.tsx, Lighting.tsx,
                     ModelSlot.tsx, assetLifecycle.ts, materialCache.ts,
                     useCaptureFraming.ts
    flowers/         FlowerModel.tsx, placeholders.ts
    bouquet/         BouquetView.tsx, Wrap.tsx
    environments/    DailyStage.tsx, Exterior.tsx, Interior.tsx,
                     FlowerDisplays.tsx, Box.tsx
  ui/                Overlay.tsx + one panel per scene, styles.css
tests/               vitest suites for core/, data/ and the store
```

## The Corner Florist (`public/shop/`)

A separate static app served at `/shop/`, outside the React layers above. It
shares only the origin (and so `localStorage`) with the 3D app, using its own
keys. Vite copies it without processing; the dev and preview servers rewrite
`/shop/` to `/shop/index.html` and redirect `/shop` to `/shop/`, which is what
static hosts do. See the README for its files and data.

## Milestones

1. Scaffold: Vite + React + TS, Electron dev config, Vitest.
2. Core logic: registry, palettes, RNG, daily generation, auto-arrange,
   serialization, calendar, navigation machine. Tests.
3. Data layer: storage adapters, repository. Tests.
4. Store + scene shell: stage, camera rig, lighting, environment placeholders,
   navigation overlays (daily → exterior → interior).
5. Flower selection and workbench builder with capture.
6. Memory calendar, viewer, favorites.
7. Sender simulation.
8. README, final test pass, Electron smoke check.
