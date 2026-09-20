# DHARA (धारा) — Engineering Rules & Contribution Guidelines

**Scope:** Frontend, Backend API, Machine Learning Pipeline, and Geospatial Data Mesh  
**Status:** Mandatory Coding Standards  
**Enforcement:** Pre-commit hooks, CI/CD linting, and automated review gates  

---

## 1. Core Engineering Principles

1. **Agronomic Safety Above All**: A flawed meteorological recommendation can cause total crop failure, fungal epidemics, or wasted agrochemical expenditure. Precision and conservatism always override speculative AI novelty.
2. **Defensive Value Coercion**: Never assume an external API or GeoJSON property exists, is non-null, or is of expected type.
3. **FOSS-First Sovereignty**: The entire stack must remain deployable on sovereign Indian government servers (NIC/MeitY) without proprietary foreign cloud tokens (e.g., no Mapbox, no Google Maps API keys).

---

## 2. Critical Implementation Constraints

### 2.1 The Defensive `.toFixed()` Rule
> [!CAUTION]
> **NEVER invoke `.toFixed()` directly on an unchecked property.**
> Calling `val.toFixed()` when `val` is `undefined` or `null` will throw an unhandled `TypeError` that crashes the entire React component tree.

**Forbidden:**
```tsx
// NEVER DO THIS
<div>{panchayat.latitude.toFixed(4)}°N</div>
<div>{forecast.official_tmax.toFixed(1)}°C</div>
```

**Mandatory Pattern:**
```tsx
// ALWAYS DO THIS
const lat = panchayat.latitude != null && !isNaN(Number(panchayat.latitude))
  ? Number(panchayat.latitude)
  : 23.4123;
<div>{lat.toFixed(4)}°N</div>
```

### 2.2 Conservative Confidence Gate Discipline
- In the ML pipeline, predictions must pass the **Confidence Gate**:
  - Test RMSE of ML model must be strictly lower than baseline NWP RMSE.
  - Test skill score must be positive ($\text{Skill} > 0\%$).
  - Conformal uncertainty interval width must not exceed the parameter threshold.
- If any check fails, the system **must revert to the official baseline** and display the `BASELINE_ONLY` or `REJECTED` badge.
- Never output speculative non-zero rainfall when synoptic conditions indicate complete drought or dry season.

### 2.3 Modal & Dynamic View Error Sandboxing
- All interactive modals (e.g., `TelemetryModal`, `CropAdvisoryModal`) must be wrapped in their own dedicated `<ErrorBoundary>`:
  ```tsx
  {telemetryModalPanchayat && (
    <ErrorBoundary fallbackTitle="Telemetry Details Unavailable">
      <TelemetryModal
        panchayat={telemetryModalPanchayat}
        isOpen={Boolean(telemetryModalPanchayat)}
        onClose={() => setTelemetryModalPanchayat(null)}
        language={language}
        theme={theme}
      />
    </ErrorBoundary>
  )}
  ```
- An error within an auxiliary modal must never unmount the main GIS Command Center or Farmer Dashboard.

### 2.4 Leaflet Tooltip & World-Wrap Protocol
- Never call unparameterized `map.closeTooltip()`, which crashes Leaflet in certain lifecycle states.
- Always use the safe iterator utility:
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
- Always set `maxBounds: [[20.0, 84.5], [28.5, 91.5]]` and `worldCopyJump: false` to eliminate infinite horizontal world-wrapping glitches.

### 2.5 Character Encoding Standards
- All source files must be saved with clean **UTF-8 without BOM**.
- Never paste or generate double-encoded characters. Always use direct unicode:
  - Degree Celsius: `°C` (NOT `Â°C`)
  - Square Kilometers: `km²` (NOT `kmÂ²`)
  - Plus-Minus: `±` (NOT `Â±`)
  - Em Dash: `—` (NOT `â€”`)
  - Right Arrow: `→` (NOT `â†’`)
  - Close X: `✕` (NOT `âœ•`)

---

## 3. Technology Stack Standards

### 3.1 Frontend (React 19 + TypeScript + Vite)
- **TypeScript**: Strict mode enabled (`"strict": true` in `tsconfig.json`). Explicitly type props with shared interfaces in `src/types/index.ts`.
- **Styling**: Tailwind CSS v4. All components must support both `light` and `dark` modes via `theme === 'light'` checks or Tailwind dark variants.
- **Icons**: Lucide React only (`lucide-react`). Keep icon sizes consistent (`w-3.5 h-3.5` for inline, `w-4 h-4` for labels, `w-6 h-6` for headers).

### 3.2 Backend (FastAPI + Python 3.12+)
- **Type Annotations**: Mandatory Pydantic v2 schemas (`schemas.py`) for all incoming payloads and outgoing responses.
- **CORS**: Explicit whitelist in `config.py` including localhost dev ports and deployed Render/NIC domains.
- **Error Handling**: All endpoints must return standard JSON error structures (`{"detail": "message", "status_code": 404}`).

### 3.3 Machine Learning (XGBoost + TreeSHAP + Scikit-Learn)
- **Model Serialization**: `.joblib` format with pinned version tags stored in `ml/models/`.
- **Validation Audit**: Retain `model_metrics.json` tracking baseline vs ML RMSE, MAE, Pearson $r$, and conformal $q_{90}$ quantiles.

---

## 4. Git & Commit Conventions

Follow Conventional Commits format:
```
<type>(<scope>): <short description>
```

- **`feat`**: New user-facing capability (e.g., `feat(voice): add Bengali speech synthesis for crop advisories`)
- **`fix`**: Bug fix (e.g., `fix(telemetry): guard toFixed against undefined coordinates`)
- **`perf`**: Performance enhancement (e.g., `perf(gis): optimize polygon simplification in master GeoJSON`)
- **`docs`**: Documentation updates (e.g., `docs(arch): update two-stage downscaling equations`)
- **`refactor`**: Code reorganization without functional change
