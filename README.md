# DHARA (धारा) — SIH26074
### Downscaling Weather Forecasts from Block Level to Gram Panchayat Level for Precision Agro-Meteorological Advisory Services

[![SIH 2026](https://img.shields.io/badge/SIH--2026-Problem__SIH26074-emerald.svg)](https://sih.gov.in/)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![React 19](https://img.shields.io/badge/React-19.2%2B-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7%2B-3178C6.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38BDF8.svg)](https://tailwindcss.com/)
[![XGBoost](https://img.shields.io/badge/XGBoost-TreeSHAP-orange.svg)](https://xgboost.readthedocs.io/)
[![Demo Cache](https://img.shields.io/badge/Offline_Resilience-Demo_Cache_Active-success.svg)](#7-offline-demo-cache--pitch-resilience)

---

## 📌 Problem Statement Details (SIH26074)

- **Problem ID**: `SIH26074`
- **Title**: Downscaling of Weather Forecast from Block Level to Panchayat Level for Agro-Meteorological Advisory Services.
- **Organization / Ministry**: Ministry of Agriculture & Farmers Welfare / India Meteorological Department (IMD) — Gramin Krishi Mausam Sewa (GKMS).
- **Domain**: Agriculture, Rural Development & Geospatial AI.
- **Core Challenge**: Official NWP weather forecasts issued by IMD/NWP operate at the Block/District scale (~25–50 km grid resolution). However, localized terrain topography (elevation anomalies, ridges, valleys, slopes), distance to ocean coastlines, and vegetation/soil moisture create microclimates that vary drastically within a single block. Farmers at the Gram Panchayat (village) level need hyper-local downscaled forecasts to prevent crop damage, schedule irrigation, and time pesticide/fungicide applications.

---

## 🚀 Executive Summary & System Highlights

**DHARA (धारा)** is an operational, physical-statistical microclimate downscaling network and full-bleed geospatial command center for Indian agriculture.

### Key Capabilities:
1. **Panchayat-Level Downscaling**: Learns non-linear microclimate residual corrections ($\Delta Y_{\text{ML}}$) to downscale official block forecasts to individual Gram Panchayats.
2. **402 Cadastral Polygons (Goa Pilot)**: Fully interactive Leaflet GIS map rendering 100% of Goa's Gram Panchayats across all 11 Talukas / Blocks (*Pernem, Bicholim, Bardez, Satari, Tiswadi, Ponda, Mormugao, Salcete, Quepem, Sanguem, Canacona*).
3. **Full-Bleed Command Center UI**: Modern, dark-mode Ocean Garuda design (`bg-slate-950`) built with React 19, TypeScript, and Tailwind CSS v4, providing edge-to-edge visualization, live search auto-complete, choropleth layer switches, and dynamic telemetry panels.
4. **Extension Officer Friendly TreeSHAP**: Simplifies complex SHAP feature attributions into intuitive environmental adjustments (*e.g., "Terrain Elevation & Relief: -0.38°C adjustment"*), with an optional toggle for advanced mathematical views.
5. **Conservative Confidence Gate**: Rejects ML corrections if test skill score $< 0\%$ or conformal uncertainty exceeds safety thresholds, automatically preserving official block forecasts (e.g., dry-season zero-rainfall safeguard).
6. **Agromet Advisory Engine**: Automates ICAR-CCARI & IMD GKMS rules to generate crop protection alerts, pesticide spray windows, heat stress warnings, and actionable advice.
7. **Offline Demo Cache Resilience**: Includes an instant client-side static cache (`panchayats_master.geojson`) with a visual `🟢 Demo Cache Active` status badge, ensuring 100% pitch safety even without internet or backend availability.

---

## 🧮 Mathematical Formulation & Conservative Gate

To maintain strict physical validity and prevent hallucinations, DHARA adopts a **Two-Stage Residual Correction Architecture**:

$$Y_{\text{refined}}(p, t) = Y_{\text{official}}(b, t) + \Delta Y_{\text{ML}}(\mathbf{x}_{p}, \mathbf{w}_{b, t})$$

Where:
- $Y_{\text{official}}(b, t)$ is the official block forecast issued by IMD/NWP for block $b$ at time $t$.
- $\Delta Y_{\text{ML}}$ is the non-linear microclimate residual predicted by XGBoost ensemble regressors.
- $\mathbf{x}_{p}$ represents static local physiography for Panchayat $p$ (SRTM elevation anomaly $\Delta z$, slope, aspect, terrain ruggedness index TRI, topographic position index TPI, distance to coastline, LULC fractions).
- $\mathbf{w}_{b, t}$ represents synoptic meteorological state at the block level (temperature, humidity, wind speed, rainfall, solar radiation).

### Conservative Confidence Gate Decision Rule
An incorrect agricultural downscaling decision can cause crop failure. DHARA enforces a safety gate before outputting predictions:

$$Y_{\text{final}}(p, t) = \begin{cases} 
Y_{\text{refined}}(p, t) & \text{if } \text{Skill}_{\text{test}} > 0 \;\land\; \text{Uncertainty}_{\text{conformal}} \le \tau \\ 
Y_{\text{official}}(b, t) & \text{otherwise (Conservative Baseline Fallback)} 
\end{cases}$$

If downscaling skill is negative or conformal uncertainty bounds are wide, the system **never outputs speculative values**—it automatically reverts to the official government block forecast with transparent badges.

---

## 📊 Model Performance & Validation Gate (Unseen 2026 Test Set)

Models are evaluated on an out-of-time unseen 2026 test set (660 samples across all pilot blocks) with zero data leakage:

| Weather Parameter | Official Block RMSE | ML Downscaled RMSE | Skill Score ($\Delta$ %) | Gate Status | Operational Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Max Temperature ($T_{\max}$)** | 1.907 °C | **0.827 °C** | **+56.63%** | `PASSED` | **ML Refined Active** |
| **Min Temperature ($T_{\min}$)** | 1.926 °C | **1.258 °C** | **+34.68%** | `PASSED` | **ML Refined Active** |
| **Relative Humidity (RH)** | 7.965 % | **5.568 %** | **+30.09%** | `PASSED` | **ML Refined Active** |
| **Wind Speed** | 5.048 km/h | **2.683 km/h** | **+46.85%** | `PASSED` | **ML Refined Active** |
| **Rainfall Amount** | 0.198 mm | 0.271 mm | **-36.63%** | `REJECTED` | **Official Baseline Retained** |

> **Why did Rainfall get rejected?**
> In the dry post-monsoon/winter season, rain occurs in near-zero trace amounts. ML residual models can predict small fractional noise (0.08mm) when actual rainfall is 0.0mm. The **Conservative Gate** detected negative skill score (-36.6%) and automatically preserved the official forecast (0.0mm), demonstrating operational safety!

---

## 🗺️ Verified Data Architecture & Sources

| Dataset Layer | Resolution / Coverage | Source Entity / Portal | Purpose |
| :--- | :--- | :--- | :--- |
| **LGD Cadastral Boundaries** | 402 Gram Panchayats | Ministry of Panchayati Raj / LGD | Polygon geometry & administrative code mapping |
| **NASA SRTM DEM** | 90m (3 arc-sec grid) | USGS / NASA Earthdata Shuttle Radar | Elevation ($0\text{m} - 478\text{m}$), Slope, TRI, TPI |
| **ISRO Bhuvan LULC** | Vector / Fractional | ISRO National Remote Sensing Centre | Crop cover, forest canopy, water bodies, soil type |
| **NWP GFS Forecasts** | 0.25° grid (~25 km) | NOAA NCEP / Open-Meteo API | Synoptic baseline forecast input |
| **ERA5-Land Reanalysis** | 0.1° grid (~9 km) | ECMWF Copernicus Climate Data Store | High-resolution ground truth weather target |

---

## 🏛️ Agromet Advisory Engine (ICAR-CCARI Protocols)

Downscaled microclimate fields pass directly into agronomic rule engines aligned with **ICAR-Central Coastal Agricultural Research Institute**:

1. **Pesticide / Fungicide Spraying Window**:
   - Safe only when $\text{Wind Speed} \le 15\,\text{km/h}$, $\text{Rainfall} < 1\,\text{mm}$, and $\text{RH} < 85\%$.
   - Advises optimal morning spray window (`07:00 AM - 11:00 AM`).
2. **Cashew Crop Protection (Tea Mosquito Bug)**:
   - Alert triggered when downscaled $T_{\max} \in [30^\circ\text{C}, 33^\circ\text{C}]$ and $\text{RH} > 75\%$.
   - Recommends targeted spray of Lambda-cyhalothrin (0.6 ml/L).
3. **Rice Blast / Heat Stress Warnings**:
   - Fungal alert when $\text{RH} > 85\%$ and $20^\circ\text{C} < T_{\min} < 26^\circ\text{C}$.

---

## 💻 Tech Stack & Architecture

```
                                  +------------------------------------+
                                  |    Official Real Datasets          |
                                  | LGD, NASA SRTM, ISRO Bhuvan, ERA5  |
                                  +-----------------+------------------+
                                                    |
                                                    v
                                  +------------------------------------+
                                  |  Feature Engineering & Pipelines   |
                                  | (Terrain, Slope, LULC, NWP Baseline)|
                                  +-----------------+------------------+
                                                    |
                                                    v
+-------------------------------+ +------------------------------------+
|  Frontend Command Center      | |      FastAPI Core REST Gateway     |
|  - React 19 + TypeScript 5 font| |  - Two-Stage XGBoost Regressors   |
|  - Tailwind CSS v4 (Full Bleed)| |  - Conservative Skill Safety Gate |
|  - Leaflet GIS Polygons (402) | |  - TreeSHAP & Conformal Engine   |
|  - Offline Demo Cache (<10ms)  | |  - ICAR Agromet Advisory Rules   |
+---------------+---------------+ +-----------------+------------------+
                ^                                   |
                |                                   v
                +-----------------------+------------------------------+
                                        |  PostgreSQL 16 + PostGIS     |
                                        |  (or SQLite Local Fallback)  |
                                        +------------------------------+
```

- **Backend**: Python 3.12+, FastAPI, Scikit-learn, XGBoost, GeoPandas, Shapely, NumPy, SQLAlchemy.
- **Frontend**: React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, Leaflet GIS, Lucide Icons.
- **Design System**: Ocean Garuda Dark Theme (`#070c14` / `bg-slate-950`), full-bleed edge-to-edge layout (`w-full px-4 lg:px-6`).

---

## ⚡ Offline Demo Cache & Pitch Resilience

During live hackathon judging or pitch demonstrations, internet access or government API gateways may experience downtime:
- **Instant Client-Side Cache**: All 402 Goa Panchayat polygons, coordinates, and weather predictions are pre-rendered in `frontend/public/panchayats_master.geojson`.
- **Automatic Fallback**: If backend API fetch exceeds 1.5–3.0 seconds, the frontend switches to client-side demo cache in **<10ms**.
- **Live Visual Badge**: Top navigation bar renders a green pulsing badge `🟢 Demo Cache Active` for complete transparency.

---

## 🛠️ Quickstart Guide

### Prerequisites
- Python 3.11+
- Node.js 20+ & npm
- Git

### 1. Clone Project
```bash
git clone https://github.com/your-org/dhara-sih26074.git
cd dhara-sih26074
```

### 2. Setup Backend (FastAPI)
```bash
# Create & activate virtual environment
python -m venv venv

# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

# Install Python requirements
pip install -r requirements.txt

# Start FastAPI backend server
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation will be live at `http://127.0.0.1:8000/docs`.

### 3. Setup Frontend (React 19 + Vite + Tailwind CSS v4)
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173/` in your browser.

---

## 🌐 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | System status, total Panchayats count, and active models |
| `GET` | `/states` | List pilot states (Goa LGD State 30) |
| `GET` | `/districts/{state_id}` | List districts (North Goa 585, South Goa 586) |
| `GET` | `/blocks/{district_id}` | List blocks / talukas for district |
| `GET` | `/panchayats/{block_id}` | List Gram Panchayats in a block |
| `GET` | `/panchayat/{lgd_code}` | Full terrain, soil, and crop profile for single Panchayat |
| `GET` | `/forecast/{lgd_code}/comparison` | Official vs ML Refined vs Final Forecast with gate decision |
| `GET` | `/forecast/{lgd_code}/reliability` | Forecast reliability score (0–100) & conformal width |
| `GET` | `/model/explanations/{lgd_code}` | TreeSHAP feature attributions explaining local corrections |
| `GET` | `/advisory/{lgd_code}` | ICAR-CCARI crop advisories and farm spray action windows |
| `GET` | `/geojson/panchayats` | Complete master GeoJSON (402 Panchayat polygons) for Leaflet |
| `GET` | `/datasets/status` | Registered operational dataset sources and metadata |

---

## 📚 Project Documentation Suite

Comprehensive engineering, architectural, and governance documents are available in the [`docs/`](file:///c:/Users/kumar/Desktop/Dhara/docs/README.md) directory:
- [**Product Requirements Document (PRD)**](file:///c:/Users/kumar/Desktop/Dhara/docs/prd.md)
- [**System Architecture**](file:///c:/Users/kumar/Desktop/Dhara/docs/architecture.md)
- [**UI/UX Design System**](file:///c:/Users/kumar/Desktop/Dhara/docs/design.md)
- [**Engineering Rules & Guidelines**](file:///c:/Users/kumar/Desktop/Dhara/docs/rules.md)
- [**Task Backlog & Roadmap**](file:///c:/Users/kumar/Desktop/Dhara/docs/tasks.md)
- [**Architecture Decision Records (ADR)**](file:///c:/Users/kumar/Desktop/Dhara/docs/decisions.md)
- [**Project Memory & Operational Knowledge**](file:///c:/Users/kumar/Desktop/Dhara/docs/memory.md)
- [**Quality Assurance & Test Plan**](file:///c:/Users/kumar/Desktop/Dhara/docs/TEST_Plan.md)

---

## 📜 License & Acknowledgments

Developed for **Smart India Hackathon (SIH 2026)** — Problem Statement **SIH26074**.
- **Data Acknowledgments**: Ministry of Panchayati Raj (LGD Cadastral boundaries), NASA JPL / USGS (SRTM 90m DEM), ISRO NRSC (Bhuvan LULC), ECMWF (ERA5-Land Reanalysis), NOAA NCEP (GFS NWP), ICAR-CCARI & IMD GKMS (Agromet advisories).
