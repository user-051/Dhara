# DHARA (धारा) — Architecture Decision Records (ADR)

**Document:** Architecture Decision Records (ADRs)  
**Status:** Accepted & Implemented  
**Standards:** Michael Nygard ADR Format  

---

## ADR-001: Two-Stage Residual Formulation vs. End-to-End Deep Learning

### Context
Official Numerical Weather Prediction (NWP) models (IMD GFS, NCMRWF-UM) solve Navier-Stokes atmospheric fluid dynamics and thermodynamics equations on supercomputers. However, their grid resolution (~12–50 km) is too coarse to capture village-scale microclimates. Two competing machine learning paradigms were evaluated:
1. **End-to-End Deep Learning (CNN/U-Net/Transformer)**: Feeding raw satellite and synoptic grids directly into a deep neural network to predict raw Gram Panchayat weather values.
2. **Two-Stage Physical-Statistical Residual Formulation**: Retaining the official block NWP forecast as a physically valid baseline ($Y_{\text{official}}$) and training gradient-boosted decision trees strictly to predict localized microclimate residuals ($\Delta Y_{\text{ML}}$).

### Decision
We adopted the **Two-Stage Physical-Statistical Residual Formulation**:
$$Y_{\text{refined}}(p, t) = Y_{\text{official}}(b, t) + \Delta Y_{\text{ML}}(\mathbf{x}_p, \mathbf{w}_{b, t})$$

### Consequences
- **Positive**:
  - *Physical Mass & Energy Preservation*: The base forecast guarantees realistic synoptic dynamics; the ML model only learns localized physiographic perturbations.
  - *Zero Hallucination Risk*: The model cannot invent extreme heat anomalies or storms in completely calm synoptic conditions.
  - *Extremely Fast Inference*: XGBoost computes residual inference in $< 5\text{ ms}$ on standard CPUs without requiring costly GPU infrastructure.
- **Negative**:
  - Requires synchronous access to the baseline block forecast as an input feature.

---

## ADR-002: Conservative Confidence Gate with Government Baseline Fallback

### Context
In operational agriculture, an inaccurate forecast can lead to severe real-world harm (e.g., spraying fungicide before an unpredicted storm leads to chemical runoff into waterways and total fungal destruction). Machine learning models occasionally experience localized drift in rare weather conditions.

### Decision
We implemented a hard **Conservative Confidence Gate Rule**:
$$Y_{\text{final}}(p, t) = \begin{cases} 
Y_{\text{refined}}(p, t) & \text{if } \text{RMSE}_{\text{ML}} < \text{RMSE}_{\text{NWP}} \;\land\; \text{Skill} > 0\% \;\land\; 2\hat{q}_{0.90} \le \tau \\ 
Y_{\text{official}}(b, t) & \text{otherwise (Fallback to Government NWP Baseline)}
\end{cases}$$

### Consequences
- **Positive**:
  - Guarantees that DHARA will **never perform worse than the official government baseline**.
  - Provides complete transparency to extension officers via `PASSED` or `REJECTED (BASELINE RETAINED)` status badges.
  - Builds institutional confidence with the India Meteorological Department (IMD).
- **Negative**:
  - In highly volatile transition periods where conformal uncertainty widens, the system sacrifices downscaling resolution in favor of safety.

---

## ADR-003: Choice of Leaflet GIS over Mapbox GL / Google Maps

### Context
DHARA is designed for institutional deployment by the Ministry of Agriculture and State Panchayati Raj departments. These entities mandate sovereign data control, deployment on National Informatics Centre (NIC) cloud instances, and zero recurring foreign SaaS API billing.

### Decision
We selected **Leaflet 1.9** with OpenStreetMap / CartoDB tile layers rather than Mapbox GL JS or Google Maps Platform.

### Consequences
- **Positive**:
  - 100% Free and Open Source Software (FOSS).
  - No API key requirements, zero usage limits, and zero credit card dependencies.
  - Full offline capability when bundled with local vector GeoJSON.
- **Negative**:
  - Requires manual DOM tooltip lifecycle management (`safeCloseAllTooltips`) to prevent Leaflet unparameterized crash edge cases.

---

## ADR-004: Dual-Tier Offline Demo Cache Strategy

### Context
Live hackathon pitches, ministry presentations, and field demonstrations in rural India frequently suffer from flaky Wi-Fi, mobile hotspot drops, or backend cold starts. A blank or crashing map during an executive pitch destroys evaluator confidence.

### Decision
We engineered a **Dual-Tier Offline Demo Resilience Strategy**:
1. Client boots instantly by loading bundled static master GeoJSON (`west_bengal_panchayats.geojson`).
2. If backend API is reachable, it seamlessly hydrates live weather telemetry; if unreachable, it gracefully engages static downscaled residuals with a clear `🟢 Demo Cache Active` badge.
3. Auxiliary dialogs (`TelemetryModal`) include internal deterministic fallback datasets in case of network timeout.

### Consequences
- **Positive**:
  - 100% pitch resilience; the application boots instantly even in Airplane Mode.
  - Zero initial render latency (0ms network roundtrip on launch).
- **Negative**:
  - Requires maintaining the static GeoJSON bundle in `frontend/public/` whenever administrative schemas evolve.

---

## ADR-005: TreeSHAP Environmental Adjustment Attribution

### Context
Extension officers (AASOs) and KVK scientists need to understand why DHARA modified a block forecast. Raw SHAP output is a high-dimensional vector of mathematical gradients ($\phi_j$), which is unintelligible to agricultural field workers.

### Decision
We built an aggregation layer that synthesizes raw SHAP values into three intuitive, signed environmental adjustments:
- **Terrain Elevation & Relief**: $-\frac{\Delta z}{100} \times \Gamma_{\text{lapse}}$
- **Coastal Distance & Sea Breeze**: Proximity dampening
- **Vegetation Canopy Cover**: Evapotranspirative microclimate cooling

### Consequences
- **Positive**:
  - Transforms "black-box AI" into clear environmental reasoning (*e.g., "Elevation anomaly (-14m) and coastal breeze reduce temperature by -0.65°C"*).
  - Enhances farmer and agronomist trust.
- **Negative**:
  - Requires mapping new physiographic features to thematic buckets as the feature pipeline expands.

---

## ADR-006: Web Speech API for Vernacular Audio Synthesis

### Context
Over 40% of smallholder farmers in targeted agro-climatic zones have low literacy or visual impairments. Relying solely on textual advisories limits adoption. Using cloud TTS APIs (Google Cloud TTS, AWS Polly) introduces network latency, per-character billing, and failure points in low-connectivity fields.

### Decision
We adopted the browser-native **Web Speech API (`window.speechSynthesis`)** with explicit language tag matching:
- English: `en-IN`
- Hindi: `hi-IN`
- Bengali: `bn-IN`

### Consequences
- **Positive**:
  - Zero cost, zero latency, and zero cloud API dependency.
  - Runs entirely client-side on mobile devices.
  - Visual pulsing speaker animation provides immediate multi-sensory feedback.
- **Negative**:
  - Speech synthesis voice quality depends on the user's browser and operating system voice packs.
