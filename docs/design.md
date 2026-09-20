# DHARA (धारा) — UI/UX Design System & Specification

**Document:** Design System & Component Guidelines  
**Category:** Agro-Meteorological Intelligence / Geospatial Command Center  
**Theme:** Ocean Emerald / Slate Dark & Crisp Daylight Mode  
**Version:** 2.0.0  

---

## 1. Design Philosophy

DHARA marries two distinct user interface requirements:
1. **The Executive / Agromet Officer Experience (High Data Density)**: Full-bleed geospatial visualization, instant choropleth toggling, granular geomorphometric telemetry tables, and scientific TreeSHAP confidence bounds.
2. **The Smallholder Farmer Experience (Accessibility & Urgency)**: Large legible typography, high-contrast MoES status badges, zero-jargon iconography, actionable crop protection advisories, and one-tap multilingual Text-to-Speech (TTS) audio.

---

## 2. Color Palette & Token System

### 2.1 Core Semantic Tokens

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `--color-bg-canvas` | `#f8fafc` (`slate-50`) | `#070c14` (Deep Night Canvas) | Main application background |
| `--color-bg-surface` | `#ffffff` (`white`) | `#0f172a` (`slate-900`) | Cards, panels, ribbon containers |
| `--color-bg-elevated` | `#f1f5f9` (`slate-100`) | `#020617` (`slate-950`) | Nested KPI metric wells, tables |
| `--color-border-subtle` | `#e2e8f0` (`slate-200`) | `#1e293b` (`slate-800`) | Separators, container outlines |
| `--color-border-focus` | `#10b981` (`emerald-500`) | `#34d399` (`emerald-400`) | Hovered polygons, selected inputs |
| `--color-text-primary` | `#0f172a` (`slate-900`) | `#f8fafc` (`slate-50`) | Card titles, primary values |
| `--color-text-secondary` | `#475569` (`slate-600`) | `#94a3b8` (`slate-400`) | Metric labels, metadata subtext |
| `--color-text-mono` | `#0284c7` (`sky-600`) | `#38bdf8` (`sky-400`) | Coordinates, LGD codes, elevation |

### 2.2 Ministry of Earth Sciences (MoES) 3-Color Standard

DHARA strictly adheres to the official MoES / IMD agromet alert palette:

| Level | Badge Hex | CSS Classes | Agronomic Meaning |
|---|---|---|---|
| **Green (Normal)** | `#10b981` | `bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400` | Normal seasonal conditions; safe window for planting, irrigation, or fertilizer application. |
| **Amber (Watch)** | `#f59e0b` | `bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400` | Microclimate anomaly detected; elevated fungal/pest risk; plan defensive action. |
| **Red (Alert)** | `#ef4444` | `bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400` | Critical extreme threshold breached (Heatwave $T_{\text{max}} \ge 40^\circ\text{C}$, Gale wind $> 40\text{ km/h}$, Heavy downpour); immediate preventive intervention required. |

---

## 3. Typography Hierarchy

DHARA pairs clean sans-serif typography for rapid legibility with monospace fonts for high-precision geospatial coordinates and temperatures:

- **Primary Interface Font:** `Inter`, `Roboto`, `system-ui, -apple-system, sans-serif`
- **Numerical & Telemetry Font:** `ui-monospace`, `SFMono-Regular`, `Menlo`, `Monaco`, `Consolas`, `monospace`
- **Heading Scales:**
  - `Display / Topbar Header`: 24px–28px, Font-Black (`900`), Tracking-Tight (`-0.025em`)
  - `Section / Modal Header`: 20px–22px, Font-Extrabold (`800`)
  - `Card / Component Header`: 14px–16px, Font-Bold (`700`)
  - `Metadata / KPI Label`: 10px–11px, Font-Semibold (`600`), Uppercase Tracking-Wider (`0.05em`)
  - `Coordinate / Telemetry Metric`: 12px–14px, Font-Mono Bold (`700`)

---

## 4. Component Design System

### 4.1 Global Navigation Bar (`Navbar.tsx`)
- **Left**: Emerald DHARA emblem with pulsing radar indicator and active Gram Panchayat location pill.
- **Center**: Navigation switchers between Farmer View and Admin GIS Command Center.
- **Right**:
  - Vernacular Language Selector dropdown (English, Hindi, Bengali).
  - Theme Toggle icon (Sun / Moon) with smooth CSS background transitions.
  - Admin Role Authentication button.

### 4.2 Administrative Cascading Control Ribbon (`GisMapTab.tsx`)
- Encased in a floating container at the top of the map view.
- Provides synchronous cascading dropdowns: `[State: West Bengal]` $\rightarrow$ `[District]` $\rightarrow$ `[Block]` $\rightarrow$ `[Active Layer Selector]`.
- Features an aggregate Data Drawer toggle button showing total mapped polygons with active counter.

### 4.3 Level of Detail (LOD) HUD Banner
- Floating status pill directly above the map indicating the active geospatial resolution:
  - **LOD Level 1 (Block Synoptic Scale)**: Green pulsating beacon indicating district-wide block view.
  - **LOD Level 2 (Gram Panchayat Cadastral Scale)**: Sky blue indicator showing active block zoom with a **"← Back to Blocks"** button.

### 4.4 Geospatial Polygon Styles
- **Default State**: Boundary stroke 1.2px (`#38bdf8`), fill opacity 0.70.
- **Hover State**: Boundary stroke 3.5px glowing yellow (`#facc15`), fill opacity 0.95, immediate floating tooltip displaying Panchayat name, village, and AI refined temperature.
- **Selected State**: Highlighted polygon with locked camera bounds and synced sidebar inspector.

### 4.5 Gram Panchayat Telemetry Modal (`TelemetryModal.tsx`)
- Framed in a high-elevation dialog (`z-[9999]`) over a frosted backdrop (`bg-slate-950/80 backdrop-blur-md`).
- **Header**: Official LGD Code pill, state designation, constituent Block/District labels, and calculated cadastral area.
- **Top 4 Geomorphometry Cards**:
  1. *SRTM Elevation & Slope*: `XX m`, `X.X°`
  2. *Cadastral Coordinates*: `XX.XXXX°N, XX.XXXX°E`
  3. *Soil Classification*: Bhuvan 1:50k LULC soil order
  4. *Reliability Score*: 90% conformal calibration rating `/ 100`
- **Two-Stage Downscaling Matrix**: Clear tabular comparison of Official NWP, AI Residual ($\Delta Y$), AI Refined value, Gate Status badge, and 90% conformal uncertainty interval.
- **Agronomic Recommendations Footer**: ICAR-CRIJAF spray window guidance and dominant crop rotation profile.

---

## 5. Accessibility & Multilingual Voice Synthesis

1. **High-Contrast Text Guarantee**: Minimum contrast ratio of 4.5:1 across both Light Mode and Dark Mode surfaces.
2. **Text-to-Speech (TTS) Pulse**: Audio speaker buttons feature dynamic animation waves during active speech playback, alerting illiterate farmers that the advisory is being read aloud.
3. **Touch Targets**: All primary interactive buttons (spray window details, telemetry modal open/close, language selectors) exceed $44\times 44\text{ px}$ minimum touch targets for rural smartphones.
4. **Resilient Typography Fallbacks**: Full UTF-8 support for Devanagari (Hindi) and Eastern Nagari (Bengali) scripts, avoiding font clipping or glyph distortion.
