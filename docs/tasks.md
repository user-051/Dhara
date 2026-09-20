# DHARA (धारा) — Task Backlog & Implementation Milestones

**Tracking System:** Project Milestones & Feature Backlog  
**Last Updated:** September 2026  
**Status Legend:**
- [x] **Done** (Tested & Verified)
- [/] **In Progress**
- [ ] **Backlog / Planned**

---

## Completed Milestones

### Phase 1: Ingestion & Physiographic Pipeline
- [x] Integrate SRTM GL3 30m Digital Elevation Model for terrain feature extraction.
- [x] Calculate geomorphometric indices: topographic elevation anomaly ($\Delta z$), slope angle ($\theta_{\text{slope}}$), aspect ($\phi_{\text{aspect}}$), Terrain Ruggedness Index (TRI), Topographic Position Index (TPI).
- [x] Ingest ISRO Bhuvan 1:50k Land Use Land Cover (LULC) dataset to compute canopy, agricultural, water, and built-up fractions.
- [x] Calculate geodesic distance to Indian ocean coastline ($d_{\text{coast}}$) to model maritime sea-breeze microclimates.
- [x] Ingest Ministry of Panchayati Raj Local Government Directory (LGD) codes for administrative hierarchical binding.

### Phase 2: Machine Learning & Conformal Calibration
- [x] Train XGBoost residual ensemble regressors on historical ERA5 and IMD observation data.
- [x] Implement two-stage additive formulation: $Y_{\text{refined}} = Y_{\text{official}} + \Delta Y_{\text{ML}}$.
- [x] Implement Split-Conformal Prediction interval generator at 90% finite-sample confidence ($q_{90}$).
- [x] Build Conservative Confidence Gate: automatically reject ML corrections with negative skill or high uncertainty.
- [x] Implement TreeSHAP attribution pipeline and translate SHAP vectors into intuitive environmental adjustments.
- [x] Export audited model weights and performance benchmarks into `ml/models/model_metrics.json`.

### Phase 3: Geospatial Command Center & Farmer Dashboard
- [x] Build full-bleed interactive GIS map in React 19 using Leaflet with custom dark/light tiles.
- [x] Implement administrative cascading dropdowns: `[State]` $\rightarrow$ `[District]` $\rightarrow$ `[Block]` $\rightarrow$ `[Layer]`.
- [x] Implement dynamic choropleth shaders (Refined Temperature, NWP Baseline, Residual Anomaly, Humidity).
- [x] Build Level of Detail (LOD) zooming: clicking a CD Block smoothly zooms into constituent Gram Panchayats.
- [x] Build smallholder farmer dashboard displaying 7-day downscaled forecasts, pest alerts, and spray windows.
- [x] Implement offline demo resilience via `west_bengal_panchayats.geojson` static client cache.

### Phase 4: Multilingual Voice & Advisory Engine
- [x] Implement ICAR-CRIJAF & IMD-GKMS deterministic rules engine for regional crops (Paddy, Jute, Potato, Mustard).
- [x] Implement late blight microclimate tracker ($RH \ge 80\%$, $14^\circ\text{C} \le T \le 25^\circ\text{C}$).
- [x] Implement optimal pesticide spray window detector (morning 07:00–10:00 AM, wind $< 15\text{ km/h}$).
- [x] Implement complete vernacular localization in English (`en-IN`), Hindi (`hi-IN`), and Bengali (`bn-IN`).
- [x] Integrate Web Speech API Text-to-Speech (TTS) with visual playback wave animations.

### Phase 5: Hardening & Defensive Fault Isolation
- [x] Safeguard all numerical formatting: eliminate unhandled `.toFixed()` exceptions on undefined coordinates.
- [x] Isolate modal dialogs (`TelemetryModal`, `CropAdvisoryModal`) within dedicated `<ErrorBoundary>` wrappers.
- [x] Clean double-encoded characters across all files (`°C`, `km²`, `±`, `—`, `→`, `✕`).
- [x] Unify Light Mode and Dark Mode styling across all administrative dropdowns, HUD banners, tables, and modal cards.
- [x] Prevent Leaflet world-wrap glitches via geographic bounds constraint (`maxBounds`).

---

## Active & Upcoming Roadmap (Phase 6)

### Sprint 6.1: Real-Time IoT & Station Assimilation
- [ ] **Task 6.1.1**: Connect to IMD AWS (Automated Weather Station) real-time observation feeds for real-time residual ground truthing.
- [ ] **Task 6.1.2**: Implement dynamic Kalman filter adjustment to update XGBoost model biases on 15-minute intervals.
- [ ] **Task 6.1.3**: Add AWS sensor observation gap badges on the map to visualize distance to the nearest physical sensor.

### Sprint 6.2: Early Warning Network Integrations
- [ ] **Task 6.2.1**: Integrate Damini Lightning Warning API to trigger real-time audio lightning alerts for field workers.
- [ ] **Task 6.2.2**: Integrate Meghdoot API for official IMD agro-bulletin synchronization.
- [ ] **Task 6.2.3**: Build automated SMS gateway connector using government CDAC mobile seva for feature phone notifications.

### Sprint 6.3: Progressive Web App (PWA) & Offline Field Mode
- [ ] **Task 6.3.1**: Implement Service Worker caching with Workbox for 100% offline standalone PWA installation.
- [ ] **Task 6.3.2**: Add IndexedDB persistence for offline advisory playback when farmer is in zero-reception fields.
- [ ] **Task 6.3.3**: Add GPS geolocation auto-centering on the farmer's immediate Gram Panchayat polygon.

### Sprint 6.4: Pan-India Administrative Expansion
- [ ] **Task 6.4.1**: Ingest TopoJSON/GeoJSON cadastral datasets for additional pilot states (Goa, Maharashtra, Punjab, Bihar).
- [ ] **Task 6.4.2**: Implement vector tile pipeline (MVT) using Martin/Tilezen server to handle all 250,000+ Indian Gram Panchayats with sub-100ms response times.
- [ ] **Task 6.4.3**: Integrate Sentinel-2 10m NDVI real-time vegetative anomaly layers.
