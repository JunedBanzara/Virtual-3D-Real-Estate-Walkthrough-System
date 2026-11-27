# ArchStudio 3D — Residential Architectural Planning & Interior Design Platform

> **Navrachana University · Computer Graphics & Image Processing (CGIP) Project**  
> A browser-based 3D architectural home planning, exterior/interior visualization, theme customization, interactive walkthrough, and live INR quotation platform built with **React 19**, **Three.js**, and **Vite**.

[![React 19](https://img.shields.io/badge/React-19.2.8-61dafb?style=flat&logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-v0.186.0-black?style=flat&logo=three.js)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.0-646cff?style=flat&logo=vite)](https://vitejs.dev/)
[![Oxlint](https://img.shields.io/badge/Linter-Oxlint%20v1.81-orange?style=flat)](https://oxc.rs/)

---

## 1. Project Overview

**ArchStudio 3D** transforms a room visualizer into a complete residential architectural and interior design platform. Users begin inside a **complete, spacious modern Indian 1BHK residence** (Living Room, Bedroom, Kitchen, and Entrance/Foyer — with realistic exterior architecture, roof/terrace pergola, concrete compound ground, and dedicated car parking), and can expand the home with drag-and-drop rooms, apply independent interior themes per room, customize every piece of furniture and PBR surface independently, explore the entire property in a **3D Home Walkthrough**, and generate an itemized **INR Quotation**.

---

## 2. Key Features

- **Spacious Default 1BHK Residence**: Opens directly into a connected, architecturally proportioned 1BHK property with generous walking clearances, exterior elevation, portico entrance, terrace structure, concrete courtyard, and car parking bay.
- **Realistic Exterior & Multi-View Viewport**:
  - **Exterior View**: Modern Indian stepped elevation, stucco & stone cladding pilasters, window sunshades (*chajjas*), entrance portico steps, terrace parapet/pergola, concrete courtyard, and carport with vehicle.
  - **Interior View**: Room-focused eye-level interior staging.
  - **Floor Plan View**: Interactive 2D architectural floor plan with grid snapping, magnetic wall alignment, overlap prevention, and door state toggles.
  - **3D Bird's-Eye View**: Isometric cutaway overview of all connected rooms.
  - **3D Home Walkthrough**: Walk from the exterior entrance pathway through the main door and every connected room.
- **Drag-and-Drop Room Management & Wall Connectivity**: Add rooms (`Living Room`, `Bedroom`, `Kitchen`, `Dining Room`, `Study Room`, `Guest Room`, `Utility Room`, `Entrance / Foyer`, `Custom Room`) onto the 2D Floor Plan or 3D Viewport. Shared walls are automatically detected and deduplicated, and connecting doors are generated automatically.
- **Room Themes & Styles Engine**: One-click independent transformation per room across **Modern Contemporary**, **Indo-Classic**, and **Traditional** themes (transforming furniture, flooring, wall finishes, ceilings, lighting, and colour palettes without locking customization).
- **Individual Object Inspector**: Click any furniture piece to customize its Wood, Fabric, Countertop, and Metal/Glass PBR finishes, apply custom colour tints, replace objects, edit coordinates/rotation/scale, duplicate, or delete.
- **Live Quotation & Cost Estimation Engine**: Real-time itemized INR billing by category and room, price sync with Admin CMS, optional 5% installation & 18% GST calculation, and printable/PDF quotation export.
- **Upgraded 4-Tab Admin Panel**: PIN-protected CMS to manage **Room Types**, **Themes**, **3D Furniture Assets** (procedural or `.glb`), and **PBR Materials**.
- **Strict Policy Exclusions**: No bathroom categories, bathroom fixtures, or curtains exist anywhere in the application.

---

## 3. Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React & ReactDOM | `^19.2.8` | Three-panel studio UI, Undo/Redo history, Modals, Admin CMS |
| **3D Engine** | Three.js | `^0.186.0` | `ACESFilmicToneMapping`, `RoomEnvironment` PMREM IBL, `GTAOPass`, `UnrealBloomPass`, `OrbitControls`, `PointerLockControls`, `TransformControls`, `GLTFLoader` / `DRACOLoader` / `KTX2Loader` / `MeshoptDecoder` |
| **Build Tool** | Vite | `^8.3.0` | Fast HMR dev server and production bundling |
| **Linter** | Oxlint | `^1.81.0` | Static code quality and React hook checks |
| **Persistence** | Browser `localStorage` | — | Client-side storage for active project, room catalog, themes, furniture catalog, and material specs |

---

## 4. Application Architecture

```text
src/
├── App.jsx                          # Master state, Undo/Redo history, project/catalog persistence
├── main.jsx                         # React entry point
├── components/
│   ├── TopToolbar.jsx               # Project title, Undo/Redo, View selector, Room selector, Units, Quotation, Admin
│   ├── LeftSidebar.jsx              # Home Structure: overview, mini floor plan, room CRUD, drag-and-drop room catalogue, exterior settings
│   ├── RightSidebar.jsx             # Contextual Editor: Object Inspector (when item selected) or Room Themes/Furniture/Materials/Walls/Ceiling
│   ├── Viewer3D.jsx                 # Three.js viewport: Exterior/Interior/Bird's-Eye/3D Walkthrough, GTAO/Bloom, Gizmo
│   ├── FloorPlanView.jsx            # Interactive 2D architectural Floor Plan with grid & magnetic wall snapping
│   ├── FurnitureGizmoToolbar.jsx    # Floating 3D Move / Rotate / Scale / +90° / Snap / Duplicate / Delete bar
│   ├── QuotationDrawerModal.jsx     # Live itemized Quotation drawer (by Category & Room-Wise breakdown)
│   ├── EstimatePrintModal.jsx       # Printable / PDF itemized INR quotation sheet
│   └── AdminCatalogModal.jsx        # PIN-protected 4-tab Admin CMS (Rooms, Themes, Furniture, Materials)
├── data/
│   ├── defaultHome.js               # Default spacious 1BHK residence (exact ft dimensions & coordinated furniture)
│   ├── roomCatalog.js               # Room catalogue types & storage persistence (Bathroom excluded)
│   ├── themes.js                    # Modern Contemporary, Indo-Classic, Traditional theme configurations
│   └── furnitureCatalog.js          # Furniture & Decor SKU catalogue + persistence (Bathroom & Curtains excluded)
├── geometry/
│   ├── roomLayoutSolver.js          # AABB bounds, overlap prevention, magnetic snapping, shared wall & door solver
│   ├── homeGenerator.js             # Unified home builder: deduplicated shared/exterior walls, doors, windows, ceilings
│   ├── exteriorGenerator.js         # Modern Indian elevation, portico, terrace pergola, concrete yard, car parking
│   ├── furnitureLibrary.js          # High-detail procedural PBR 3D furniture builders & material/color override engine
│   ├── modelLoader.js               # GLB/GLTF loader pipeline (Draco, KTX2, Meshopt) with procedural fallback
│   └── textureGenerator.js          # Seamless toroidal FBM PBR texture synthesis (Albedo, Normal, Roughness, AO)
├── materials/
│   └── pbrMaterialLibrary.js        # 6-category PBR material catalogue (Flooring, Wall, Wood, Countertop, Fabric, Metal/Glass)
├── rendering/
│   └── sceneEnvironment.js          # Daylight / Golden Hour / Evening sky gradients, PMREM IBL & shadow frustum fitting
├── utils/
│   ├── units.js                     # Canonical metre conversions (ft, m, cm, mm, in) & INR formatting
│   ├── quotationEngine.js           # Preserved quotation calculation engine (category + room-wise + GST + grand total)
│   ├── themeApplier.js              # Independent per-room theme applicator without duplicate quotation items
│   ├── thumbnailRenderer.js         # Offscreen WebGL 3/4 isometric thumbnail renderer
│   └── dragState.js                 # Drag-and-drop room template transfer helper
└── styles/
    └── app.css                      # Ivory, warm-white & muted slate-blue architectural UI stylesheet
```

---

## 5. Default 1BHK Configuration

Canonical internal geometry is stored in **metres** and displayed in **feet (`ft`)** by default (switchable anytime between `ft`, `m`, `cm`, `mm`, `in`):

| Room | Default Dimensions | Floor Area | Flooring | Theme |
| :--- | :--- | :--- | :--- | :--- |
| **Living Room** | `20 ft × 19 ft` (`6.10 m × 5.79 m`) | `380 sq ft` | Italian Marble | Modern Contemporary |
| **Bedroom** | `15 ft × 15 ft` (`4.57 m × 4.57 m`) | `225 sq ft` | Natural Oak Flooring | Modern Contemporary |
| **Kitchen** | `12 ft × 11 ft` (`3.66 m × 3.35 m`) | `132 sq ft` | Beige Vitrified Tiles | Modern Contemporary |
| **Entrance / Foyer** | `8 ft × 6 ft` (`2.44 m × 1.83 m`) | `48 sq ft` | Italian Marble | Modern Contemporary |

- **Connectivity**: Main entrance door (`1.25 m`) enters the Foyer from the covered front portico; interior doors connect Foyer ↔ Living Room (`1.35 m`), Living Room ↔ Bedroom (`1.05 m`), and Living Room ↔ Kitchen (`1.20 m`).
- **Exterior**: Stepped plinth, entrance granite steps, portico columns & canopy, window *chajjas*, terrace parapet + pergola, concrete courtyard, boundary planters, and dedicated carport with parked sedan.

---

## 6. Room Management & Connectivity

- **Add Rooms**: Drag any room from **Home Structure → Add Room** onto the **2D Floor Plan** or **3D Viewport**, or click **+ Add & Connect** to automatically snap to an available exterior wall.
- **Grid & Wall Snapping**: Rooms snap to a `0.5 ft` (`0.1524 m`) architectural module and magnetically align flush against neighboring room walls.
- **Overlap Prevention**: Overlapping placements highlight in red and are blocked from dropping.
- **Shared Wall Deduplication**: `solveBuildingWallSegments` merges touching walls into a single shared partition with independent interior finishes on each side, preventing duplicate geometry or z-fighting, and automatically generates synchronized connecting doors.

---

## 7. Theme System

Three independent room themes are included in `src/data/themes.js`:

1. **Modern Contemporary**: Neutral alabaster/greige palette, Italian marble / natural oak floors, fluted wood accent wall, tray ceiling with warm cove LEDs, minimalist furniture.
2. **Indo-Classic**: Warm sandstone/beige marble, teak wall panels & Venetian plaster, stepped ceiling, brass and velvet accents.
3. **Traditional**: Rich dark walnut & teak wood flooring, textured warm terracotta/ochre walls, heritage silhouettes, and woven rugs.

Applying a theme updates **only the selected room** (replacing that room's previous theme items cleanly so quotations never duplicate) and leaves every item fully editable.

---

## 8. 3D Home Walkthrough Controls

Switch to **Walkthrough** in the Top Navigation or 3D Viewport toolbar:

| Input | Action |
| :--- | :--- |
| **`W` / `Arrow Up`** | Walk forward |
| **`S` / `Arrow Down`** | Walk backward |
| **`A` / `D`** | Strafe left / right |
| **`Arrow Left` / `Arrow Right`** | Turn camera smoothly left / right |
| **Drag Mouse** (or **Lock Mouse**) | Look around (press `ESC` to release pointer lock) |
| **`Shift`** | Walk faster |
| **Room Navigation Pills** | Smoothly glide directly to `Exterior Entrance` or any connected room |

Collision detection blocks walking through walls, closed doors, and furniture while allowing smooth passage through open doorways.

---

## 9. 3D Asset Management & Material Catalogue

- **Procedural + GLB/GLTF Support**: All built-in furniture items render via sculpted procedural geometry (`RoundedBoxGeometry`, `LatheGeometry`, `TubeGeometry`) with synchronized PBR material slots (`wood`, `fabric`, `countertop`, `metal`). Custom `.glb`/`.gltf` URLs can be attached to any product in the Admin Panel via `src/geometry/modelLoader.js`.
- **6-Category PBR Library** (`src/materials/pbrMaterialLibrary.js`):
  - **A. Flooring** (Italian Marble, White Carrara, Statuario, Beige Marble, Wooden, Natural Oak, Walnut, Grey/Beige Vitrified Tiles, Concrete)
  - **B. Wall Finishes** (Matte Paint, Textured Paint, Venetian Plaster, Concrete, Wallpaper, Natural Stone Cladding, Wooden Panels, Fluted Wooden Panels)
  - **C. Wood Finishes** (Natural Oak, Dark Walnut, Teak, White Laminate, Matte Black Laminate, High-Gloss Laminate, Wood Veneer)
  - **D. Countertops** (Black Granite, White Quartz, Calacatta Marble, Grey Quartz, Solid Surface)
  - **E. Fabric & Upholstery** (Beige Linen, Velvet, Leather, Cotton, Textured Upholstery)
  - **F. Metal & Glass** (Brushed Gold, Chrome, Matte Black, Stainless Steel, Clear Glass, Frosted Glass)

---

## 10. Admin Panel & Security

Click **Admin** in the top navigation bar to manage:
1. **Room Types**: Add, edit, remove room types and default dimensions (Bathroom permanently disallowed).
2. **Themes**: Create, edit, and assign themes and material presets.
3. **Furniture & 3D Assets**: Add/edit/disable products, SKUs, dimensions, prices, and `.glb` URLs (Bathroom & Curtains permanently disallowed).
4. **PBR Materials**: Add/edit materials, roughness, metalness, preview colours, and per-sq-ft rates.

### Admin Authentication & Environment Variables
- The Admin Panel reads `VITE_ADMIN_PIN` from Vite environment variables (see `.env.example`).
- **Development-only fallback**: When `VITE_ADMIN_PIN` is not set in local development, the development PIN defaults to `admin123`.
- **Security Note**: Never commit real `.env` files or production credentials to version control. Configure `VITE_ADMIN_PIN` in your deployment environment before publishing.

---

## 11. Quotation Engine

Located in `src/utils/quotationEngine.js`, the quotation engine preserves all original pricing math:
- Aggregates furniture items by `productId` and calculates `unitPrice × quantity`.
- Provides both **By Category** and **Room-Wise Costing** views.
- Supports optional **Room Flooring Material Cost** calculation (`areaSqFt × pricePerSqFt`).
- Computes **Assembly & Installation (5%)** and **GST (18%)** on the taxable subtotal.
- Syncs unit prices directly with Admin Catalogue updates (`🔄 Sync Prices`) and exports to Print / PDF.

---

## 12. Installation, Development & Production Build

### Prerequisites
- **Node.js** `>= 18` and **npm** `>= 9`

### Environment Setup
Copy `.env.example` to `.env` (optional for local dev):
```bash
cp .env.example .env
```

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:5173)
npm run dev

# 3. Run static linter
npm run lint

# 4. Build for production (outputs to dist/)
npm run build

# 5. Preview production bundle locally
npm run preview
```
*(On Windows PowerShell if execution policy blocks `npm.ps1`, use `npm.cmd` e.g. `npm.cmd run dev`.)*

---

## 13. Known Limitations

- **Client-Side Persistence**: Projects and Admin CMS edits are saved to the browser's `localStorage` rather than a remote database; clearing browser storage resets to defaults (use **Export Project JSON** to back up designs).
- **Procedural vs. External GLB Meshes**: Built-in furniture models are generated procedurally in-browser for zero-latency offline loading; external photorealistic `.glb` models can be plugged into any SKU via the Admin Panel's GLB URL field.
- **Orthogonal Room Alignment**: Rooms align orthogonally (`0°`, `90°`, `180°`, `270°`) on the architectural grid so shared walls and connecting doors remain watertight without diagonal wall bevel artifacts.
