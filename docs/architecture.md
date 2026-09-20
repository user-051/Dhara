# DHARA (धारा) — System Architecture Document

**System:** Operational Physical-Statistical Agro-Meteorological Downscaling Mesh  
**Architecture Version:** 2.1.0  
**Target Infrastructure:** Hybrid Cloud / Edge Server / FOSS-Compliant Indian Gov Stack  

---

## 1. System Topology Overview

DHARA implements a layered, micro-service-ready architecture separating **Inference & Downscaling Core**, **Geospatial Processing Mesh**, **Advisory Engine**, and **Full-Bleed Client Presentation**:

```mermaid
flowchart TB
    subgraph DataSources["External Data Ingestion"]
        NWP["Official Block NWP (IMD GFS / Open-Meteo)"]
        SRTM["SRTM GL3 30m Topography DEM"]
        Bhuvan["ISRO Bhuvan 1:50k LULC"]
        LGD["Ministry of Panchayati Raj (LGD Directory)"]
    end

    subgraph FeatureEngineering["Physiographic Feature Pipeline"]
        TopoExtract["Terrain Anomaly Δz, Slope, Aspect, TRI, TPI"]
        LulcExtract["Land Cover Fractions (Canopy, Water, Agri, Urban)"]
        CoastExtract["Geodesic Distance to Coastline (km)"]
        CyclicExtract["Cyclic Calendar Features (sin/cos DOY, Month)"]
    end

    subgraph MLCore["Physics-Guided ML Core"]
        XGBoost["XGBoost Residual Ensemble Regressors"]
        TreeSHAP["TreeSHAP Attribution Explainer"]
        Conformal["Split-Conformal Uncertainty Calibrator (90%)"]
        Gate["Conservative Confidence Safety Gate"]
    end

    subgraph BackendAPI["Backend API Gateway (FastAPI)"]
        GeoJSONRouter["/geojson (Cadastral GeoJSON Boundaries)"]
        ForecastRouter["/forecast (Downscaling & Telemetry)"]
        AdvisoryRouter["/advisory (ICAR/IMD GKMS Rules Engine)"]
        ReliabilityRouter["/reliability (Conformal & Terrain Validation)"]
    end

    subgraph ClientApp["Full-Bleed Frontend (React 19 + Vite)"]
        subgraph Views["User Perspectives"]
            FarmerView["Farmer Home View (Mobile Optimized)"]
            AdminView["Admin GIS Command Center"]
            ExplorerView["Panchayat Telemetry Explorer"]
            ValidationView["Scientific Model Validation Matrix"]
        end
        StateMgmt["Local Cache & Regional Hierarchy State"]
        SpeechAPI["Web Speech API (Multilingual Bengali/Hindi TTS)"]
        LeafletGIS["Leaflet GIS Vector Layer Renderer"]
    end

    DataSources --> FeatureEngineering
    FeatureEngineering --> MLCore
    MLCore --> BackendAPI
    BackendAPI --> ClientApp
```

---

## 2. Mathematical Formulation & Downscaling Mechanics

### 2.1 Two-Stage Conservative Residual Correction
Traditional purely statistical or black-box neural networks often violate mass conservation and lapse-rate thermodynamics, occasionally hallucinating unrealistic precipitation in cloud-free skies or extreme temperature spikes.

To preserve physical validity, DHARA formulates the Gram Panchayat forecast as an additive perturbation around the synoptic government baseline:

$$Y_{\text{refined}}(p, t) = Y_{\text{official}}(b, t) + \Delta Y_{\text{ML}}(\mathbf{x}_p, \mathbf{w}_{b, t})$$

Where:
- $Y_{\text{official}}(b, t)$ is the official block-scale forecast issued by IMD/NWP for block $b$ at time $t$.
- $\Delta Y_{\text{ML}}$ is the non-linear microclimate residual predicted by gradient-boosted trees.
- $\mathbf{x}_p \in \mathbb{R}^{14}$ is the static physiographic vector for Gram Panchayat $p$:
  $$\mathbf{x}_p = \left[ z_p, \Delta z_{p, b}, \theta_{\text{slope}}, \phi_{\text{aspect}}, \text{TRI}_p, \text{TPI}_p, d_{\text{coast}}, f_{\text{agri}}, f_{\text{canopy}}, f_{\text{water}}, f_{\text{urban}}, \phi_{\text{lat}}, \lambda_{\text{lon}} \right]$$
- $\mathbf{w}_{b, t} \in \mathbb{R}^6$ is the synoptic weather vector for block $b$:
  $$\mathbf{w}_{b, t} = \left[ T_{\text{max}}, T_{\text{min}}, RH, W_{\text{spd}}, P_{\text{sum}}, \text{Rad}_{\text{solar}} \right]$$

### 2.2 Conformal Prediction Framework (90% Finite-Sample Guarantee)
For every target variable $Y$, DHARA calculates finite-sample, distribution-free prediction intervals using inductive split-conformal prediction:

1. A calibration set $\mathcal{D}_{\text{cal}} = \{(\mathbf{x}_i, y_i)\}_{i=1}^N$ is evaluated to compute absolute non-conformity scores:
   $$s_i = |y_i - \hat{\mu}(\mathbf{x}_i)|$$
2. The $(1 - \alpha)$ empirical quantile is determined:
   $$\hat{q}_{1-\alpha} = \text{Quantile}\left( s_1, \dots, s_N; \frac{\lceil(N+1)(1-\alpha)\rceil}{N} \right)$$
3. For target coverage $1 - \alpha = 0.90$, the guaranteed interval for a new test Gram Panchayat is:
   $$C_{0.90}(\mathbf{x}_{p}) = \left[ \hat{Y}_{\text{refined}}(p) - \hat{q}_{0.90}, \; \hat{Y}_{\text{refined}}(p) + \hat{q}_{0.90} \right]$$
   $$\mathbb{P}\left( Y_{\text{true}} \in C_{0.90}(\mathbf{x}_p) \right) \ge 0.90$$

### 2.3 Conservative Confidence Gate
To ensure agromet safety, predictions must pass the **Confidence Gate**:

$$Y_{\text{final}}(p, t) = \begin{cases} 
Y_{\text{refined}}(p, t) & \text{if } \text{RMSE}_{\text{ML}} < \text{RMSE}_{\text{NWP}} \;\land\; \text{Skill} > 0\% \;\land\; 2\hat{q}_{0.90} \le \tau_{\text{var}} \\ 
Y_{\text{official}}(b, t) & \text{otherwise (Fallback to Government NWP Baseline)}
\end{cases}$$

- **Zero-Speculation Safeguard for Rainfall**: In dry periods where synoptic $P_{\text{sum}} = 0\text{ mm}$, if the model predicts small residual noise ($< 0.1\text{ mm}$), the gate strictly snaps to $0.0\text{ mm}$ unless moisture and convective atmospheric conditions warrant localized orographic precipitation.

---

## 3. Data Architecture & Ingestion Pipeline

### 3.1 Spatial Vector Hierarchy
- **Cadastral Layer**: GeoJSON FeatureCollections containing precise multi-polygons for all constituent Gram Panchayats.
- **Properties Schema**:
  ```json
  {
    "id": 1647,
    "lgd_code": "GP-19-16471",
    "panchayat_name": "Asansol Kulti Township North",
    "block_name": "Asansol Kulti Township",
    "district_name": "Paschim Bardhaman",
    "latitude": 23.73418,
    "longitude": 86.85772,
    "area_sqkm": 64.18,
    "elevation_m": 11.7,
    "slope_deg": 1.0,
    "terrain_ruggedness_tri": 2.1,
    "soil_type": "Gangetic Deep Silt Loam (Entisol)",
    "dominant_crop": "Aman & Boro Paddy, Jute, Potato, Mustard",
    "official_tmax": 32.5,
    "refined_tmax": 31.88,
    "correction_tmax": -0.62,
    "reliability": "HIGH"
  }
  ```

### 3.2 Dual Data Ingestion Modes
1. **Live Synchronous Mode**: Pulls live atmospheric NWP data from Open-Meteo GFS endpoints for real-time inference.
2. **Offline Pitch Demo Cache**: Loads local static bundle (`west_bengal_panchayats.geojson`) immediately on client start, ensuring complete pitch resilience during venue network disruptions.

---

## 4. Component Structure & API Contracts

### 4.1 Backend Architecture (`backend/app/`)
- `main.py`: FastAPI server configuration, CORS middleware, lifespan events.
- `api/endpoints.py`:
  - `GET /health`: Microservice readiness & model registry health check.
  - `GET /geojson/panchayats`: Serves cadastral multi-polygons.
  - `GET /forecast/{lgd_code}/comparison`: Downscaling matrix ($Y_{\text{official}}$, $\Delta Y_{\text{ML}}$, $Y_{\text{refined}}$, Conformal Range).
  - `GET /forecast/{lgd_code}/shap`: TreeSHAP attribution payloads.
  - `GET /forecast/{lgd_code}/reliability`: Reliability classification & conformal width.
  - `GET /advisory/{lgd_code}`: ICAR-CRIJAF / IMD-GKMS deterministic advisory rules.
- `advisory/rules.py`: Crop disease models (Late Blight, BPH, Aphid) and spray window evaluation.
- `validation/reliability.py`: Real-time conformal range and terrain ruggedness scoring.

### 4.2 Frontend Architecture (`frontend/src/`)
- `components/Navbar.tsx`: Administrative/Farmer persona toggle, active GP indicator, multilingual language switcher, light/dark theme switch.
- `components/GeospatialDashboard.tsx`: Smallholder farmer view featuring 7-day forecast cards, pest alerts, and spray windows.
- `components/GisMapTab.tsx`: Full-bleed interactive Leaflet GIS command center with administrative cascading filters, LOD HUD, and telemetry inspector.
- `components/TelemetryModal.tsx`: Physics-guided residual matrix modal with geomorphometric telemetry cards and ICAR agronomic guidance.
- `components/ExplorerTab.tsx`: TreeSHAP environmental adjustment inspector for agromet extension officers.
- `components/ValidationTab.tsx`: Model evaluation metrics dashboard verifying ML skill scores against IMD baselines.
- `components/ErrorBoundary.tsx`: Defensive fault isolation protecting the viewport from unhandled render exceptions.

---

## 5. Security, Resilience & Error Isolation

1. **Defensive Value Coercion**: All numerical formatting explicitly verifies `value != null && !isNaN(Number(value))` before invoking `.toFixed()`, with fallback defaults (e.g., coordinates `23.4123°N, 88.4891°E`).
2. **Modal Error Sandboxing**: The telemetry modal dialog is wrapped in an isolated `<ErrorBoundary fallbackTitle="Telemetry Details Unavailable">`, guaranteeing that a modal rendering fault will never unmount or crash the main GIS Command Center.
3. **FOSS-First Compliance**: Avoids proprietary Google Maps / Mapbox tokens, ensuring full operational freedom for sovereign government deployment on National Informatics Centre (NIC) cloud instances.
