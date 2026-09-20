# DHARA (धारा) — Project Memory & Operational Knowledge

**Document:** Operational Memory, Bug Fixes & System Heritage  
**Last Updated:** September 2026  
**Audience:** Core Maintainers, AI Pair Programmers & Reviewers  

---

## 1. Project Heritage & Context

- **Initiative**: Smart India Hackathon (SIH 2026) — Problem Statement `SIH26074`.
- **Stakeholder**: Ministry of Agriculture & Farmers Welfare in partnership with the India Meteorological Department (IMD) Gramin Krishi Mausam Sewa (GKMS) and ICAR institutes.
- **Pilot Geographic Focus**: West Bengal (State Code 19), spanning 1,650+ Gram Panchayats across districts including Nadia (Krishnagar-I / Dignagar GP), Paschim Bardhaman (Asansol Kulti Township), Coochbehar, and North 24 Parganas.
- **Design Metaphor**: *"Ocean Emerald"* — blending deep environmental slate with high-visibility agricultural emerald accents.

---

## 2. Hard-Learned Gotchas & Technical Quirks

### 2.1 The Leaflet `closeTooltip()` Crash Bug
- **Symptom**: Uncaught runtime error when panning or zooming rapidly across map polygons.
- **Root Cause**: Calling `map.closeTooltip()` without passing an explicit tooltip or event parameter throws an internal Leaflet null reference exception.
- **Permanent Fix**: Never call `map.closeTooltip()`. Instead, iterate safely over active layers using `safeCloseAllTooltips`:
  ```ts
  const safeCloseAllTooltips = (map: L.Map | null) => {
    if (!map) return;
    map.eachLayer((layer: any) => {
      if (layer && typeof layer.closeTooltip === 'function') {
        try { layer.closeTooltip(); } catch {}
      }
    });
  };
  ```

### 2.2 Unhandled `.toFixed()` on Optional Coordinates
- **Symptom**: `Application View Error: Cannot read properties of undefined (reading 'toFixed')` when clicking "View Full Telemetry Details →".
- **Root Cause**: `selectedFeature` objects generated from raw GeoJSON sometimes omit explicit `latitude`/`longitude` properties (as coordinates are stored in the GeoJSON `geometry.coordinates` array). When `PanchayatItem` was constructed without coordinate fallbacks, `panchayat.latitude.toFixed(4)` crashed.
- **Permanent Fix**:
  1. Populate `latitude` and `longitude` during `pItem` creation with fallback coordinates (`23.4123°N, 88.4891°E`).
  2. Enforce defensive checks inside `TelemetryModal.tsx`:
     ```tsx
     const latNum = panchayat.latitude != null && !isNaN(Number(panchayat.latitude))
       ? Number(panchayat.latitude)
       : 23.4123;
     ```
  3. Sandbox the modal dialog inside an `<ErrorBoundary fallbackTitle="Telemetry Details Unavailable">`.

### 2.3 Character Encoding Corruption (`Â°C`, `â€”`, `âœ•`)
- **Symptom**: UI displaying `32.5Â°C`, `kmÂ²`, `â€”`, `â†’`, and `âœ•`.
- **Root Cause**: PowerShell 5.1 default `Set-Content` writing UTF-8 with BOM or files being double-encoded through non-UTF8 pipes.
- **Permanent Fix**: All source files must be saved with clean UTF-8 without BOM, using pure unicode glyphs (`°C`, `km²`, `±`, `—`, `→`, `✕`).

### 2.4 Leaflet Infinite Horizontal World-Wrap Glitch
- **Symptom**: Panning the map horizontally duplicated West Bengal across repeated global tiles.
- **Root Cause**: Default Leaflet maps repeat world coordinates infinitely along the longitude axis.
- **Permanent Fix**: Constrain the map bounds to the regional bounding box:
  ```ts
  const map = L.map(mapContainerRef.current, {
    center: [23.8, 88.0],
    zoom: 7.5,
    minZoom: 6.5,
    maxBounds: [[20.0, 84.5], [28.5, 91.5]],
    maxBoundsViscosity: 1.0,
    worldCopyJump: false
  });
  ```

---

## 3. Key File & Directory Map

| Path | Primary Purpose |
|---|---|
| [`frontend/src/components/GisMapTab.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/GisMapTab.tsx) | Full-bleed interactive GIS map, cascading dropdown ribbon, LOD HUD, inspector panel. |
| [`frontend/src/components/TelemetryModal.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/TelemetryModal.tsx) | Gram Panchayat telemetry profile, downscaled microclimate matrix, ICAR spray window. |
| [`frontend/src/components/GeospatialDashboard.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/GeospatialDashboard.tsx) | Farmer-first dashboard with 7-day forecast cards, pest risk alerts, and TTS audio playback. |
| [`frontend/src/components/ExplorerTab.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/ExplorerTab.tsx) | Agromet officer TreeSHAP environmental adjustment explainer and feature attributions. |
| [`frontend/src/components/ValidationTab.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/ValidationTab.tsx) | Scientific validation matrix comparing ML skill and conformal coverage against IMD baseline. |
| [`frontend/src/components/ErrorBoundary.tsx`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/components/ErrorBoundary.tsx) | Reusable React error boundary providing localized view recovery without application crash. |
| [`frontend/src/api/client.ts`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/api/client.ts) | API client with automatic offline demo cache fallback (`west_bengal_panchayats.geojson`). |
| [`frontend/src/utils/i18n.ts`](file:///c:/Users/kumar/Desktop/Dhara/frontend/src/utils/i18n.ts) | Multilingual dictionary supporting English (`en-IN`), Hindi (`hi-IN`), and Bengali (`bn-IN`). |
| [`backend/app/advisory/rules.py`](file:///c:/Users/kumar/Desktop/Dhara/backend/app/advisory/rules.py) | ICAR-CRIJAF & IMD-GKMS deterministic rules engine for regional agricultural advisory. |
| [`ml/models/model_metrics.json`](file:///c:/Users/kumar/Desktop/Dhara/ml/models/model_metrics.json) | Production benchmark metrics for $T_{\text{max}}, T_{\text{min}}, RH, W_{\text{spd}}, P_{\text{sum}}$. |

---

## 4. Operational Environment & Ports

- **Frontend Development Server**: `http://localhost:5173/` (Vite)
- **Backend API Server**: `http://localhost:8000/` (FastAPI + Uvicorn)
- **Production Build Target**: `frontend/dist/` (Served via Nginx / Render static site)
- **Default Demonstration Location**: Dignagar GP, Krishnagar - I, Nadia District, West Bengal
