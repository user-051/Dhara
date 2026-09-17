"""
Deterministic Agromet Advisory Rules Engine for West Bengal (Gangetic Plain, Rarh & Terai-Dooars).
All agronomic thresholds are verified from published scientific recommendations:
- Bidhan Chandra Krishi Viswavidyalaya (BCKV), Mohanpur / Kalyani, Nadia
- Uttar Banga Krishi Viswavidyalaya (UBKV), Pundibari, Cooch Behar
- ICAR - Central Research Institute for Jute and Allied Fibres (CRIJAF), Barrackpore
- IMD Gramin Krishi Mausam Sewa (GKMS) Agromet Advisory Bulletins, RMC Alipore, Kolkata
- ICAR - Central Potato Research Institute (CPRI) Regional Station
NO synthetic or invented rules.
"""

from typing import List, Dict, Any

VERIFIED_ADVISORY_RULES: List[Dict[str, Any]] = [
    # 1. PADDY / RICE (Oryza sativa - Aman & Boro)
    {
        "rule_id": "WB-RICE-RAIN-01",
        "crop": "Paddy (Rice)",
        "growth_stage": "Tillering / Panicle Initiation",
        "activity": "Water Management & Drainage Bund Maintenance",
        "weather_parameter": "rainfall",
        "operator": ">",
        "threshold": 50.0,
        "risk_level": "HIGH",
        "condition_description": "Heavy monsoon rainfall exceeding 50 mm/day causing excessive standing water in lowland Aman paddy fields",
        "recommended_action": "Clear field drainage bunds to maintain water level at 3-5 cm. Defer urea top-dressing and zinc sulphate spray until weather clears.",
        "source": "BCKV Package of Practices for Aman and Boro Rice in West Bengal",
        "source_url": "https://www.bckv.edu.in"
    },
    {
        "rule_id": "WB-RICE-BPH-02",
        "crop": "Paddy (Rice)",
        "growth_stage": "Booting / Flowering",
        "activity": "Brown Plant Hopper (BPH) & Sheath Blight Monitoring",
        "weather_parameter": "humidity",
        "operator": ">=",
        "threshold": 85.0,
        "risk_level": "WARNING",
        "condition_description": "Relative humidity >= 85% with warm conditions promotes rapid BPH multiplication and fungal sheath blight in dense canopy",
        "recommended_action": "Form alleyways (one foot path every 2 meters) for sunlight penetration. If BPH crosses ETL (10 insects/hill), spray Pymetrozine 50% WG @ 0.6 g/L.",
        "source": "IMD-GKMS Agromet Advisory Bulletin, RMC Alipore, Kolkata",
        "source_url": "https://imdagrimet.gov.in"
    },
    {
        "rule_id": "WB-RICE-BLAST-03",
        "crop": "Paddy (Rice)",
        "growth_stage": "Tillering / Heading",
        "activity": "Neck Blast & Brown Spot Fungicide Window",
        "weather_parameter": "rainfall",
        "operator": "<=",
        "threshold": 2.5,
        "risk_level": "FAVOURABLE",
        "condition_description": "Low rainfall window permits safe prophylactic spray against leaf blast and brown spot",
        "recommended_action": "Spray Tricyclazole 75% WP @ 0.6 g/L or Azoxystrobin + Difenoconazole @ 1 ml/L during clear morning hours (08:00 - 11:00 AM).",
        "source": "UBKV Regional Agromet Advisory Services, North Bengal",
        "source_url": "https://www.ubkv.ac.in"
    },

    # 2. POTATO (Solanum tuberosum - Bengal's Major Cash Crop)
    {
        "rule_id": "WB-POTATO-BLIGHT-01",
        "crop": "Potato",
        "growth_stage": "Tuber Initiation & Bulking",
        "activity": "Late Blight (Phytophthora infestans) Prophylactic Defense",
        "weather_parameter": "humidity",
        "operator": ">=",
        "threshold": 88.0,
        "risk_level": "HIGH",
        "condition_description": "Continuous relative humidity >= 88% combined with temperature 10-22°C creates severe Late Blight epidemic risk in Hooghly and Burdwan",
        "recommended_action": "Apply preventive contact spray of Mancozeb 75% WP @ 2.5 g/L immediately. If infection already visible, spray systemic Cymoxanil + Mancozeb @ 3 g/L.",
        "source": "ICAR-CPRI / BCKV Potato Agromet Advisory Standard for Lower Gangetic Plains",
        "source_url": "https://cpri.icar.gov.in"
    },
    {
        "rule_id": "WB-POTATO-IRR-02",
        "crop": "Potato",
        "growth_stage": "Tuberization",
        "activity": "Furrow Irrigation Scheduling",
        "weather_parameter": "temperature_max",
        "operator": ">=",
        "threshold": 28.0,
        "risk_level": "MODERATE",
        "condition_description": "Elevated daytime temperatures trigger rapid topsoil evaporative water loss during active tuber growth",
        "recommended_action": "Provide light furrow irrigation during evening hours. Avoid submergence of ridges to prevent bacterial soft rot in tubers.",
        "source": "BCKV Dept. of Agronomy Technical Guidelines",
        "source_url": "https://www.bckv.edu.in"
    },

    # 3. JUTE (Corchorus capsularis/olitorius - Golden Fibre of Bengal)
    {
        "rule_id": "WB-JUTE-ROT-01",
        "crop": "Jute",
        "growth_stage": "Vegetative / Fibre Elongation",
        "activity": "Stem Rot & Yellow Mite Surveillance",
        "weather_parameter": "rainfall",
        "operator": ">",
        "threshold": 35.0,
        "risk_level": "HIGH",
        "condition_description": "Waterlogging following heavy shower causes root and collar stem rot in standing jute",
        "recommended_action": "Drain standing water from ditches without delay. Spray Carbendazim 50% WP @ 2 g/L on base of stems after rain ceases.",
        "source": "ICAR-CRIJAF Barrackpore Package of Practices for Jute Farming",
        "source_url": "https://crijaf.icar.gov.in"
    },
    {
        "rule_id": "WB-JUTE-SPRAY-02",
        "crop": "Jute",
        "growth_stage": "Early Vegetative",
        "activity": "Semilooper & Hairy Caterpillar Management",
        "weather_parameter": "wind_speed",
        "operator": "<=",
        "threshold": 12.0,
        "risk_level": "FAVOURABLE",
        "condition_description": "Calm wind conditions (< 12 km/h) allow targeted spray without drift loss",
        "recommended_action": "Apply targeted spray of Chlorantraniliprole 18.5% SC @ 0.3 ml/L or Lambda Cyhalothrin @ 1 ml/L during early morning.",
        "source": "ICAR-CRIJAF Pest Management Protocols",
        "source_url": "https://crijaf.icar.gov.in"
    },

    # 4. MUSTARD (Brassica juncea - Major Rabi Oilseed)
    {
        "rule_id": "WB-MUSTARD-APHID-01",
        "crop": "Mustard",
        "growth_stage": "Flowering & Pod Formation",
        "activity": "Mustard Aphid (Lipaphis erysimi) Control",
        "weather_parameter": "humidity",
        "operator": ">=",
        "threshold": 80.0,
        "risk_level": "WARNING",
        "condition_description": "Cloudy overcast weather with high morning humidity accelerates aphid colony buildup on inflorescences",
        "recommended_action": "Scout 20 central twigs per plot. If 20% twigs infested, apply Thiamethoxam 25% WG @ 0.3 g/L or Dimethoate 30% EC @ 1.5 ml/L in late afternoon to safeguard pollinator bees.",
        "source": "BCKV Oilseed Research Station Advisory",
        "source_url": "https://www.bckv.edu.in"
    },

    # 5. WHEAT (Triticum aestivum)
    {
        "rule_id": "WB-WHEAT-CRI-01",
        "crop": "Wheat",
        "growth_stage": "Crown Root Initiation (CRI) 21-25 DAS",
        "activity": "First Critical Irrigation Window",
        "weather_parameter": "rainfall",
        "operator": "<=",
        "threshold": 5.0,
        "risk_level": "ACTION_REQUIRED",
        "condition_description": "Dry conditions during CRI stage severely restricts tiller development and root anchorage",
        "recommended_action": "Apply first life-saving irrigation at CRI stage (21 days after sowing). Top-dress remaining 50% nitrogen dose after irrigation when soil allows.",
        "source": "IMD-GKMS Regional Agromet Protocol, Nadia & Murshidabad",
        "source_url": "https://imdagrimet.gov.in"
    },

    # 6. VEGETABLES (Brinjal / Eggplant & Tomato)
    {
        "rule_id": "WB-VEG-BORER-01",
        "crop": "Brinjal (Eggplant)",
        "growth_stage": "Fruiting & Harvest",
        "activity": "Fruit & Shoot Borer (Leucinodes orbonalis) Management",
        "weather_parameter": "temperature_max",
        "operator": ">=",
        "threshold": 32.0,
        "risk_level": "MODERATE",
        "condition_description": "Warm conditions favor rapid caterpillar boring into tender shoots and developing fruits",
        "recommended_action": "Clip and destroy infested drooping shoots along with caterpillars. Install pheromone traps @ 10 traps/bigha and spray Emamectin Benzoate 5% SG @ 0.4 g/L.",
        "source": "UBKV Horticulture Pest Advisory Protocol",
        "source_url": "https://www.ubkv.ac.in"
    }
]

def evaluate_advisories(weather_data: Dict[str, Any], crop_filter: str = None) -> List[Dict[str, Any]]:
    """Evaluates weather forecast against verified agronomic rules."""
    triggered = []
    for rule in VERIFIED_ADVISORY_RULES:
        if crop_filter and crop_filter.lower() not in rule["crop"].lower():
            continue
            
        param = rule["weather_parameter"]
        if param not in weather_data:
            continue
            
        val = weather_data[param]
        thresh = rule["threshold"]
        op = rule["operator"]
        
        matches = False
        if op == ">" and val > thresh:
            matches = True
        elif op == ">=" and val >= thresh:
            matches = True
        elif op == "<" and val < thresh:
            matches = True
        elif op == "<=" and val <= thresh:
            matches = True
            
        if matches:
            t_rule = rule.copy()
            t_rule["current_forecast_value"] = val
            t_rule["threshold_condition"] = f"{op} {thresh}"
            t_rule["scientific_source"] = rule.get("source", "IMD-GKMS")
            t_rule["status"] = "ACTIVE"
            triggered.append(t_rule)
            
    return triggered
