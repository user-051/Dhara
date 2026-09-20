# DHARA (धारा) — Quality Assurance & Test Plan

**Document:** Comprehensive Master Test Plan  
**System:** DHARA Agro-Meteorological Downscaling Network (SIH26074)  
**Standard:** IEEE 829 Software Test Documentation Standard  
**Version:** 2.0.0  

---

## 1. Test Strategy Overview

DHARA employs a **Multi-Tier Quality Assurance Framework** ensuring meteorological scientific accuracy, API reliability, geospatial stability, and pitch resilience:

```mermaid
graph TD
    Tier1["Tier 1: Meteorological & ML Model Validation<br>(Skill Scores, Conformal Coverage, Residuals)"]
    Tier2["Tier 2: Backend API & Schema Integration Tests<br>(FastAPI, Pytest, Contract Verification)"]
    Tier3["Tier 3: Frontend Type Safety & Component Tests<br>(TypeScript NoEmit, Component Smoke Tests)"]
    Tier4["Tier 4: Geospatial & Visual Verification<br>(LOD Drilldown, Tooltip Safety, Theme Verification)"]
    Tier5["Tier 5: Offline Chaos & Pitch Resilience<br>(Backend Disconnect, Demo Cache Verification)"]

    Tier1 --> Tier2
    Tier2 --> Tier3
    Tier3 --> Tier4
    Tier4 --> Tier5
```

---

## 2. Tier 1: Meteorological Skill & Model Acceptance Criteria

Every serialized ML model (`ml/models/*.joblib`) must pass strict meteorological validation criteria defined in `ml/models/model_metrics.json` prior to deployment.

### 2.1 Formal Acceptance Formula
$$\text{Skill Score} = \left(1 - \frac{\text{RMSE}_{\text{ML}}}{\text{RMSE}_{\text{NWP Baseline}}}\right) \times 100\% > 0\%$$

### 2.2 Validation Benchmarks Table

| Target Variable | Baseline RMSE | Target ML RMSE | Achieved ML RMSE | Achieved Skill | 90% Conformal Range ($q_{90}$) | Gate Status |
|---|---|---|---|---|---|---|
| **Temperature Max ($T_{\text{max}}$)** | $1.907^\circ\text{C}$ | $< 1.90^\circ\text{C}$ | **$0.827^\circ\text{C}$** | **$+56.62\%$** | $\pm 1.70^\circ\text{C}$ | `PASSED (ELIGIBLE)` |
| **Temperature Min ($T_{\text{min}}$)** | $1.540^\circ\text{C}$ | $< 1.50^\circ\text{C}$ | **$1.005^\circ\text{C}$** | **$+34.74\%$** | $\pm 0.75^\circ\text{C}$ | `PASSED (ELIGIBLE)` |
| **Relative Humidity ($RH$)** | $8.920\%$ | $< 8.50\%$ | **$6.230\%$** | **$+30.16\%$** | $\pm 4.85\%$ | `PASSED (ELIGIBLE)` |
| **Wind Speed ($W_{\text{spd}}$)** | $2.840\text{ km/h}$ | $< 2.50\text{ km/h}$ | **$1.508\text{ km/h}$** | **$+46.90\%$** | $\pm 2.15\text{ km/h}$ | `PASSED (ELIGIBLE)` |
| **Rainfall ($P_{\text{sum}}$)** | $4.120\text{ mm}$ | $< 4.00\text{ mm}$ | **$3.040\text{ mm}$** | **$+26.21\%$** | $\pm 2.40\text{ mm}$ | `PASSED (ELIGIBLE)` |

### 2.3 Physical Bound Sanity Checks
- Maximum Temperature: $-5.0^\circ\text{C} \le T_{\text{max}} \le 55.0^\circ\text{C}$
- Minimum Temperature: $-15.0^\circ\text{C} \le T_{\text{min}} \le 40.0^\circ\text{C}$ and $T_{\text{min}} \le T_{\text{max}}$
- Relative Humidity: $5\% \le RH \le 100\%$
- Wind Speed: $0.0\text{ km/h} \le W_{\text{spd}} \le 150.0\text{ km/h}$
- Rainfall: $P_{\text{sum}} \ge 0.0\text{ mm}$ (strictly non-negative)

---

## 3. Tier 2: Backend API & Schema Integration Tests

Automated testing using `pytest` located in `backend/tests/test_api.py`.

### 3.1 Test Cases

| Test Case ID | Endpoint | Test Description | Expected Result |
|---|---|---|---|
| **API-001** | `GET /health` | Service health and model status check. | Status `200 OK`, `status: "healthy"`, models marked `loaded`. |
| **API-002** | `GET /geojson/panchayats` | GeoJSON cadastral polygon collection retrieval. | Status `200 OK`, `features` array with $> 100$ items, valid polygon coordinates. |
| **API-003** | `GET /forecast/{lgd}/comparison` | Downscaled comparison matrix for valid LGD code. | Status `200 OK`, contains `variables` map with `temperature_max`, gate status `PASSED`. |
| **API-004** | `GET /forecast/{lgd}/shap` | TreeSHAP feature attributions. | Status `200 OK`, contains `thematic_attributions` with signed numerical adjustments. |
| **API-005** | `GET /forecast/{lgd}/reliability` | Conformal reliability score retrieval. | Status `200 OK`, `reliability_score` between 0 and 100. |
| **API-006** | `GET /advisory/{lgd}` | ICAR/IMD agromet rules output. | Status `200 OK`, contains crop risk alerts and spray window. |
| **API-007** | `GET /forecast/INVALID_CODE/comparison` | Error handling for invalid LGD. | Graceful fallback or structured 404 error without 500 crash. |

### Execution Command:
```powershell
pytest backend/tests/test_api.py -v
```

---

## 4. Tier 3: Frontend Type Safety & Defensive Checks

### 4.1 Automated TypeScript Compilation
Ensures complete type compliance and zero unhandled interface mismatches:
```powershell
npx tsc --noEmit --project frontend/tsconfig.app.json
```
- **Success Criteria**: 0 errors, 0 warnings.

### 4.2 Production Bundle Verification
Validates bundle splitting, asset compilation, and tree-shaking:
```powershell
npm --prefix frontend run build
```
- **Success Criteria**: Exit code 0, bundle size under reasonable thresholds (`dist/index.html` generated).

---

## 5. Tier 4: Geospatial & Visual Verification

### 5.1 Manual / E2E Verification Matrix

| Step | User Action | Expected System Response | Status |
|---|---|---|---|
| **UI-01** | Open application at `http://localhost:5173/` | Page loads in $< 1\text{ s}$; active Gram Panchayat displayed in navbar. | ✅ Passed |
| **UI-02** | Toggle Theme (Sun / Moon icon) | Colors switch seamlessly between Daylight Mode and Dark Slate without text loss. | ✅ Passed |
| **UI-03** | Switch Language to Bengali (`bn-IN`) | All navigation labels, badges, and advisories translate to Bengali script. | ✅ Passed |
| **UI-04** | Click Audio Speaker button on crop advisory | Web Speech API reads advisory aloud; speaker icon pulses with audio waves. | ✅ Passed |
| **UI-05** | Navigate to Admin GIS Command Center | Full-bleed Leaflet map renders with administrative cascading ribbon. | ✅ Passed |
| **UI-06** | Click a CD Block on map | Map zooms into block (LOD Level 2) and reveals constituent Gram Panchayats. | ✅ Passed |
| **UI-07** | Hover over Gram Panchayat polygon | Border highlights with yellow glow (`#facc15`); tooltip displays refined temperature. | ✅ Passed |
| **UI-08** | Click **"View Full Telemetry Details →"** | Telemetry modal opens smoothly with coordinates, terrain cards, and downscaling matrix table. | ✅ Passed |
| **UI-09** | Close Telemetry Modal (via `✕` or `Done`) | Modal closes instantly; map and inspector panel remain fully responsive. | ✅ Passed |
| **UI-10** | Inspect Data Drawer table | Table displays sortable list of all active panchayats with delta residual columns. | ✅ Passed |

---

## 6. Tier 5: Pitch Resilience & Offline Chaos Testing

### 6.1 Disconnected Backend Test
1. Terminate the FastAPI backend server (`Ctrl+C`).
2. Refresh the browser at `http://localhost:5173/`.
3. **Expected Behavior**:
   - The frontend automatically activates the offline demo cache.
   - The map displays all Gram Panchayat cadastral boundaries from `west_bengal_panchayats.geojson`.
   - The status pill displays `🟢 Demo Cache Active`.
   - Clicking "View Full Telemetry Details →" loads the built-in deterministic fallback dataset.
   - **Zero error screens, zero blank white views.**
