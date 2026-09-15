# DHARA (धारा) — SIH26074 Real-Data MVP Walkthrough
### Downscaling of Weather Forecast from Block Level to Panchayat Level for Agro-Meteorological Advisory Services

---

## 1. System Overview & Architecture

DHARA is an operational, real-data-only agro-meteorological downscaling platform built for **SIH26074**. It refines synoptic block-level weather forecasts down to cadastral Gram Panchayat village boundaries (~25m to 90m physiographic resolution) using a **conservative residual learning framework**:

$$Y_{\text{refined}}(p, t) = Y_{\text{official}}(b, t) + \Delta Y_{\text{ML}}(\mathbf{x}_p, \mathbf{w}_{b, t})$$

### Conservative Fallback Gate
$$Y_{\text{final}}(p, t) = \begin{cases} 
Y_{\text{refined}}(p, t) & \text{if } \text{Skill}_{\text{test}} > 0 \;\land\; \text{Uncertainty} \le \tau \\ 
Y_{\text{official}}(b, t) & \text{otherwise (Conservative Fallback to Official NWP)} 
\end{cases}$$

Strict adherence to **`ALLOW_DUMMY_DATA=false`** guarantees zero synthetic coordinates, zero fake sensors, and zero fabricated accuracy scores.

---

## 2. Key Accomplishments

### A. Real Data Ingestion & Physiographic Pipelines
1. **Cadastral Master (402 Gram Panchayats)**:
   - Extracted official Survey of India / LGD cadastral polygons for the pilot state of **Goa (LGD State 30)** across 2 districts and 11 development blocks.
   - Master dataset: `data/processed/panchayats_master.geojson`.
2. **Topographic & LULC Micro-climate Features**:
   - Integrated NASA **SRTM 90m DEM** (elevation 0m to 478m, slope, aspect, TRI, TPI): `data/processed/panchayats_terrain.csv`.
   - Integrated ISRO **Bhuvan LULC** (agriculture, forest, water, built-up fractions, distance to coastline, soil type): `data/processed/panchayats_lulc.csv`.
3. **Cryptographic Provenance Manifest**:
   - SHA-256 hashes, source URLs, and official status recorded in `data/manifest.json`.

### B. Machine Learning Engine & Conservative Validation
1. **Chronological Out-of-Time Splits** (Zero Data Leakage):
   - **Train**: 2022–2024 (12,056 samples across 11 blocks)
   - **Validation**: 2025 (4,015 samples)
   - **Test**: 2026-01-01 to 2026-03-01 (660 unseen samples)
2. **Out-of-Time Test Set Performance & Gate Decisions**:

| Parameter | Baseline NWP RMSE | ML Downscaled RMSE | RMSE Skill Gain | Baseline MAE | ML MAE | 90% Conformal Interval | Gate Decision |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Max Temperature ($T_{\max}$)** | 1.907 °C | **0.827 °C** | **+56.63%** | 1.633 °C | **0.660 °C** | $\pm 1.70$ °C | **ELIGIBLE (AI Active)** |
| **Min Temperature ($T_{\min}$)** | 1.926 °C | **1.258 °C** | **+34.68%** | 1.600 °C | **1.000 °C** | $\pm 1.52$ °C | **ELIGIBLE (AI Active)** |
| **Rainfall** | 0.198 mm | 0.271 mm | **-36.63%** | 0.055 mm | 0.219 mm | $\pm 15.17$ mm | **REJECTED (Fallback to NWP)** |
| **Relative Humidity** | 7.965 % | **5.568 %** | **+30.09%** | 6.418 % | **4.407 %** | $\pm 7.99$ % | **ELIGIBLE (AI Active)** |
| **Wind Speed** | 5.048 km/h | **2.683 km/h** | **+46.85%** | 3.511 km/h | **2.012 km/h** | $\pm 4.02$ km/h | **ELIGIBLE (AI Active)** |

> **Safety Mechanism Validated**: In dry-season coastal conditions with trace rainfall, residual regression models add fractional noise, resulting in negative skill (-36.6%). The **Conservative Confidence Gate** immediately blocked the ML prediction and fell back to the official forecast, proving the safety system operates as designed.

3. **Native C++ TreeSHAP Attributions**:
   - Directly computed per inference via XGBoost booster trees, isolating physical contributions (e.g. elevation lapse rate offset, coastal humidity dampening, vegetative cooling).
4. **90% Conformal Prediction Uncertainty**:
   - Conformal non-parametric quantiles calibrate calibrated lower/upper bands for risk-averse agronomic decisions.

### C. Backend REST Engine (FastAPI)
- 16 production endpoints implemented in `backend/app/api/endpoints.py`.
- Automated test suite: **9/9 tests passing** in 3.55s (`test_api.py`).
- ICAR-CCARI & IMD GKMS agro-meteorological advisory engine with deterministic rules and agricultural action windows.

### D. Frontend Interface (React 19 + TypeScript + Leaflet)
- Custom design system based on `ui-ux-pro-max`: **Organic Biophilic + Precision Agro-Intelligence** (`#064e3b` emerald, `#1e1b4b` indigo, `#f59e0b` amber, Fira Sans and Fira Code typography).
- Responsive tabs:
  1. **Overview**: KPI summary, 3D pipeline visualization, Data Provenance Registry table.
  2. **Panchayat Explorer**: Synchronized cascading LGD selector (District $\to$ Block $\to$ Panchayat) with seamless external map navigation, downscaled weather cards, conformal intervals, and TreeSHAP waterfall charts.
  3. **Interactive GIS Map**: Complete cadastral Leaflet choropleth map with 402 polygons, dark glassmorphic Leaflet popup with quick telemetry, and direct **"View Full Details in Explorer"** transition that synchronizes the target area across South/North Goa districts and blocks.
  4. **Model Validation**: Out-of-time test benchmarks, RMSE comparisons, and IMD AWS telemetry gap audit.
  5. **Agromet Advisories**: Deterministic crop stage disease warnings and actionable Precision Time-Series Farm Action Windows (Pesticide Spray, Fertilizer Top-Dressing, Harvest).
- **Enterprise Portal Overhaul**: Removed all developer/hackathon jargon (`ALLOW_DUMMY_DATA=false`, `MVP`, rule references) and deployed a multi-column national institutional footer with IMD GKMS, ICAR-CCARI, and MoA&FW alignment.

---

## 3. Visual Verification Checklists

- [x] **Data Integrity**: Zero dummy or synthetic data; strict `ALLOW_DUMMY_DATA=false` enforcement across all backend layers.
- [x] **Cadastral Coverage**: All 402 Gram Panchayats in Goa verified with LGD codes and real polygon boundaries.
- [x] **Physiographic Modeling**: NASA SRTM 90m DEM and ISRO Bhuvan LULC integrated.
- [x] **ML Residual Training**: 5 XGBoost models trained with out-of-time 2022-2024 train, 2025 val, 2026 test split.
- [x] **Conservative Gate**: Demonstrated live rejection of negative-skill models (Rainfall) and acceptance of positive-skill models ($T_{\max}$ +56.6%, $T_{\min}$ +34.7%, RH +30.1%, Wind +46.9%).
- [x] **Explainability**: Exact TreeSHAP feature attributions rendered for each weather parameter.
- [x] **Conformal Calibration**: 90% non-parametric prediction intervals calculated per prediction.
- [x] **Advisory System**: ICAR-CCARI deterministic rules and Farm Action Windows operational.
- [x] **Containerization**: `Dockerfile.backend`, `frontend/Dockerfile`, `nginx.conf`, and `docker-compose.yml` configured.
- [x] **Documentation**: Root `README.md` and `data/manifest.json` complete.
- [x] **Automated Tests**: 9/9 pytest tests passing in 3.55s.
- [x] **Live Browser Verification**: All 5 tabs and interactive controls verified in browser session.
