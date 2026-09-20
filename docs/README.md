# DHARA Documentation Index

Welcome to the comprehensive technical, architectural, and operational documentation suite for **DHARA (धारा)** — Operational Agro-Meteorological Microclimate Downscaling Network.

---

## Document Sitemap

| Document | Purpose |
|---|---|
| 📋 [**PRD (Product Requirements Document)**](file:///c:/Users/kumar/Desktop/Dhara/docs/prd.md) | Problem statement (SIH26074), user personas, 12 functional requirements, performance SLAs, and release criteria. |
| 🏛️ [**System Architecture**](file:///c:/Users/kumar/Desktop/Dhara/docs/architecture.md) | High-level topology, two-stage residual downscaling mathematics ($Y_{\text{refined}} = Y_{\text{official}} + \Delta Y_{\text{ML}}$), 90% conformal calibration, safety gates, and spatial vector data mesh. |
| 🎨 [**UI/UX Design System**](file:///c:/Users/kumar/Desktop/Dhara/docs/design.md) | Daylight and Dark Mode color tokens, official MoES 3-color agromet alert standard, typography scales, Leaflet GIS styling, and multilingual voice synthesis guidelines. |
| 📏 [**Engineering Rules & Guidelines**](file:///c:/Users/kumar/Desktop/Dhara/docs/rules.md) | Mandatory `.toFixed()` defensive null-checks, conservative confidence gate constraints, modal error boundaries, Leaflet tooltip crash workarounds, and clean UTF-8 encoding. |
| 📝 [**Task Backlog & Roadmap**](file:///c:/Users/kumar/Desktop/Dhara/docs/tasks.md) | Audited checklist of completed milestones (Phases 1–5) and active sprints for Phase 6 (AWS real-time assimilation, Damini lightning alerts, PWA offline mode, and Pan-India scale-out). |
| 💡 [**Architecture Decision Records (ADR)**](file:///c:/Users/kumar/Desktop/Dhara/docs/decisions.md) | 6 formal ADRs covering two-stage residual formulation, conservative confidence gate, FOSS Leaflet over Mapbox, offline pitch demo cache, TreeSHAP environmental adjustments, and Web Speech API. |
| 🧠 [**Project Memory & Operational Knowledge**](file:///c:/Users/kumar/Desktop/Dhara/docs/memory.md) | SIH26074 background, critical bug fixes (Leaflet tooltip crash, `.toFixed()` undefined coordinates, world-wrapping, character encodings), and key file/port mapping. |
| 🧪 [**Quality Assurance & Test Plan**](file:///c:/Users/kumar/Desktop/Dhara/docs/TEST_Plan.md) | IEEE 829 multi-tier testing strategy covering meteorological validation benchmarks, Pytest backend integration, frontend type safety, manual GIS verification matrix, and pitch resilience chaos testing. |
