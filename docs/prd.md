# DHARA (धारा) — Product Requirements Document (PRD)

**Project Name:** DHARA — Operational Agro-Meteorological Microclimate Downscaling Network  
**Problem Statement ID:** SIH26074  
**Target Ministry:** Ministry of Agriculture & Farmers Welfare / India Meteorological Department (IMD) — Gramin Krishi Mausam Sewa (GKMS)  
**Document Version:** 1.2.0  
**Status:** Operational / Pilot Deployment  

---

## 1. Executive Summary & Product Vision

### 1.1 The Core Challenge
Official Numerical Weather Prediction (NWP) models (e.g., GFS, NCMRWF Unified Model) operate at synoptic and mesoscale grid spacings of 12 km to 50 km. In operational agrometeorology, these forecasts are aggregated and disseminated at the **District** or **Block / Taluka** scale.

However, localized microclimates at the **Gram Panchayat (village cadastral)** scale (~1–5 km) deviate substantially from block forecasts due to:
- **Topographic Anomalies**: Elevation differentials, hill ridges, river valleys, and aspect-driven thermal radiation.
- **Surface Roughness & Land Use**: Soil moisture gradients, vegetative canopy cover, and urban heat/cooling interfaces.
- **Maritime Proximity**: Coastal sea-breeze penetration and estuary humidity pockets.

A uniform block forecast often advises spraying or harvesting when a constituent Gram Panchayat is undergoing an unpredicted rainfall event or thermal inversion, leading to severe crop loss, fungal infestation, or wasted chemical inputs.

### 1.2 The DHARA Solution
**DHARA (धारा)** provides an automated, physics-guided machine learning downscaling mesh that refines block forecasts down to individual Gram Panchayats. By predicting localized residual corrections ($\Delta Y_{\text{ML}}$) using SRTM 30m digital elevation, Bhuvan land use land cover (LULC), and coastal proximity features, DHARA produces hyper-local weather predictions and actionable agromet advisories adhering to ICAR and IMD-GKMS protocols.

---

## 2. Target Personas & User Journeys

| Persona | Role | Key Objectives & Needs | Primary Product Surface |
|---|---|---|---|
| **Kisan / Smallholder Farmer** | Primary Producer | - Needs immediate weather forecast for their specific Gram Panchayat.<br>- Needs unambiguous "Do / Don't" advisory for regional crops (Paddy, Jute, Potato, Mustard).<br>- Requires audio/voice support in their native language (Bengali, Hindi, English). | **Farmer Dashboard (`/dashboard`)** |
| **Agromet Extension Officer (AASO)** | Field Advisor / Krishi Vigyan Kendra (KVK) | - Needs to understand *why* the AI altered the block forecast.<br>- Needs feature attribution (TreeSHAP) in clear environmental terms.<br>- Needs confidence verification before issuing government advisories. | **Telemetry Inspector & Panchayat Explorer** |
| **District / State Agromet Director** | Policy & Disaster Manager | - Needs synoptic-to-cadastral geospatial visibility across entire administrative layers.<br>- Needs aggregate KPI metrics (downscaling skill, conformal coverage rate).<br>- Needs choropleth inspection to identify climate-vulnerable blocks. | **Admin GIS Command Center (`/map`)** |

---

## 3. Scope & Administrative Hierarchy

DHARA operates across standard Indian Administrative Boundaries governed by Local Government Directory (LGD) codes:

```mermaid
graph TD
    State[State: West Bengal LGD 19] --> District[Districts: Nadia, Paschim Bardhaman, Coochbehar, etc.]
    District --> Block[CD Block / Taluk Layer: ~20-50 km²]
    Block --> GP[Constituent Gram Panchayats: ~1-10 km² Cadastral Polygons]
    GP --> Crop[Hyper-Local Agromet Advisory: Crop Protection Windows]
```

---

## 4. Functional Requirements (FR)

### Module 1: High-Resolution Downscaling Mesh
- **FR-1.1**: The system shall downscale five continuous meteorological variables from official NWP baselines to the Gram Panchayat level:
  1. Maximum Temperature ($T_{\text{max}}$, °C)
  2. Minimum Temperature ($T_{\text{min}}$, °C)
  3. Relative Humidity ($RH$, %)
  4. Wind Speed ($W_{\text{spd}}$, km/h)
  5. 24-Hour Precipitation Sum ($P_{\text{sum}}$, mm)
- **FR-1.2**: Downscaling shall use a **Two-Stage Conservative Formulation**:
  $$Y_{\text{refined}}(p, t) = Y_{\text{official}}(b, t) + \Delta Y_{\text{ML}}(\mathbf{x}_p, \mathbf{w}_{b, t})$$
- **FR-1.3**: The system shall compute **90% Conformal Prediction Intervals** for every prediction to guarantee statistically calibrated coverage bounds.
- **FR-1.4 (Conservative Safety Gate)**: If model test RMSE exceeds baseline RMSE or if uncertainty width exceeds safety thresholds, the system shall automatically reject the AI residual and revert to the official block baseline ($Y_{\text{final}} = Y_{\text{official}}$).

### Module 2: Geospatial GIS Command Center
- **FR-2.1**: Interactive full-bleed map rendered using Leaflet, supporting dynamic choropleth layers:
  - AI Refined Temperature Max
  - Official NWP Baseline
  - Temperature Anomaly Residual ($\Delta Y$)
  - Relative Humidity Mesh
  - Elevation & Topographic Relief
- **FR-2.2**: Administrative cascading selection ribbon: `[State]` $\rightarrow$ `[District]` $\rightarrow$ `[Block]` $\rightarrow$ `[Gram Panchayat]`.
- **FR-2.3**: Level of Detail (LOD) zooming: Clicking any CD Block zooms smoothly into its constituent Gram Panchayat cadastral boundaries.
- **FR-2.4**: Side Inspector Panel displaying geomorphometry (SRTM elevation, slope, TRI), Bhuvan soil profile, dominant crop rotations, and telemetry modal launcher.
- **FR-2.5**: Expandable Bottom Data Table displaying live sortable and searchable comparisons of all active polygons.

### Module 3: Farmer Crop Advisory Engine
- **FR-3.1**: Automated agro-epidemiological threshold evaluation based on ICAR-CRIJAF & IMD-GKMS rules.
- **FR-3.2**: Regional crop risk calculation for major cropping systems:
  - *Rice (Aman & Boro)*: Brown Plant Hopper (BPH), Blast, and Stem Borer.
  - *Jute*: Stem Rot and Yellow Mite.
  - *Potato*: Late Blight (*Phytophthora infestans*) microclimate tracking (RH $\ge 80\%$, $14^\circ\text{C} \le T \le 25^\circ\text{C}$).
  - *Mustard*: Aphid infestation and Alternaria leaf blight.
- **FR-3.3**: Actionable **Pesticide Spray Window Calculator** detecting low-wind (< 15 km/h) and rain-free morning intervals (07:00 AM – 10:00 AM).
- **FR-3.4**: Extreme weather warnings (Heatwave, Severe Thunderstorm, Cold Wave) adhering to MoES 3-color alert standards (Normal Green, Warning Amber, Alert Red).

### Module 4: Explainable AI (TreeSHAP)
- **FR-4.1**: Extension-officer friendly environmental attributions converting TreeSHAP vectors into plain-language adjustment drivers (*e.g., "Terrain Elevation & Relief: -0.38°C", "Vegetation Canopy Cooling: -0.09°C"*).
- **FR-4.2**: Advanced mathematical breakdown toggle showing base value, net delta, and raw feature attributions.

### Module 5: Multilingual Voice & Accessibility
- **FR-5.1**: Complete localization across 3 primary languages: English (`en-IN`), Hindi (`hi-IN`), and Bengali (`bn-IN`).
- **FR-5.2**: Text-to-Speech (TTS) integration using Web Speech API for auditory reading of live agromet advisories to illiterate or low-vision farmers.

### Module 6: Offline Pitch Resilience & Demo Mode
- **FR-6.1**: Instant client-side cached master GeoJSON (`west_bengal_panchayats.geojson`) ensuring zero network latency and complete pitch safety during offline or flaky stadium environments.

---

## 5. Non-Functional Requirements (NFR)

| ID | Category | Requirement | Validation Method |
|---|---|---|---|
| **NFR-1** | **Latency** | Single Panchayat forecast retrieval $\le 150\text{ ms}$; full block polygon render $\le 300\text{ ms}$. | Automated HTTP benchmarks / Lighthouse |
| **NFR-2** | **Availability** | 99.9% uptime with offline static fallback cache available 100% of the time. | Chaos mock test with backend terminated |
| **NFR-3** | **Accuracy** | ML RMSE must be strictly lower than Baseline NWP RMSE across all evaluated validation points (Skill Score $> 0\%$). | Model metrics validation suite (`model_metrics.json`) |
| **NFR-4** | **Calibration** | Conformal prediction intervals must achieve $\ge 90.0\%$ empirical test coverage. | Split-conformal validation evaluation |
| **NFR-5** | **Responsiveness** | Mobile-first touch compatibility (320px viewport up to 4K ultra-wide monitors). | Chrome DevTools emulation |
| **NFR-6** | **FOSS Compliance** | Zero dependency on proprietary map services (Mapbox, Google Maps API key requirements). | Pure Leaflet + OpenStreetMap tiles |
| **NFR-7** | **Safety** | Zero speculation rule: under missing or invalid coordinates, safe fallback defaults must prevent application crashes. | Strict TypeScript type-checking & ErrorBoundary |

---

## 6. Release Criteria & Milestones

1. **Milestone 1**: Static Physiographic Mesh & GeoJSON Cadastral Integration — *Completed*
2. **Milestone 2**: XGBoost Residual Model Training & Conformal Calibration — *Completed*
3. **Milestone 3**: Dual Persona Interface (Farmer View + Admin GIS Command Center) — *Completed*
4. **Milestone 4**: Multilingual TTS Voice & ICAR Crop Advisory Rules — *Completed*
5. **Milestone 5**: Production Readiness & Defensive Error Boundary Shielding — *Completed*
6. **Milestone 6**: Pan-India Administrative Boundary Scale-Out — *Post-Pilot Roadmap*
