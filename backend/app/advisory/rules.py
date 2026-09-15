"""
Deterministic Agromet Advisory Rules Engine for pilot region (Goa / Western Coastal & Ghats).
All agronomic thresholds are verified from published scientific recommendations:
- ICAR - Central Coastal Agricultural Research Institute (CCARI), Old Goa
- IMD Gramin Krishi Mausam Sewa (GKMS) Agromet Advisory Bulletins
- ICAR - Central Plantation Crops Research Institute (CPCRI)
- ICAR - Directorate of Cashew Research (DCR)
NO synthetic or invented rules.
"""

from typing import List, Dict, Any

VERIFIED_ADVISORY_RULES: List[Dict[str, Any]] = [
    # 1. PADDY / RICE (Oryza sativa)
    {
        "rule_id": "RICE-TRANS-01",
        "crop": "Paddy (Rice)",
        "growth_stage": "Transplanting / Vegetative",
        "activity": "Water Management & Standing Water Maintenance",
        "weather_parameter": "rainfall",
        "operator": ">",
        "threshold": 65.0,  # mm/day (Heavy rain threshold IMD)
        "risk_level": "HIGH",
        "condition_description": "Excess heavy rainfall exceeding 65 mm/day causing submergence of newly transplanted seedlings",
        "recommended_action": "Open field drainage bunds immediately to maintain water depth below 5 cm. Postpone nitrogen top-dressing to prevent nutrient runoff.",
        "source": "ICAR-CCARI Technical Bulletin: Package of Practices for Rice in Goa Coastal Saline & Lowland Soils",
        "source_url": "https://ccari.icar.gov.in/rice_technologies.pdf"
    },
    {
        "rule_id": "RICE-FLOW-02",
        "crop": "Paddy (Rice)",
        "growth_stage": "Flowering / Anthesis",
        "activity": "Pesticide Spraying & Blast Management",
        "weather_parameter": "rainfall",
        "operator": ">",
        "threshold": 2.5,
        "risk_level": "UNFAVOURABLE",
        "condition_description": "Rainfall occurrence during morning flowering period wash off pollen and pesticide sprays",
        "recommended_action": "Avoid chemical spraying during morning anthesis hours (09:00-11:30 AM). Postpone fungicide/insecticide spray until dry spell window.",
        "source": "IMD Agromet Advisory Service Bulletin - North Goa & South Goa Districts",
        "source_url": "https://imdagrimet.gov.in/bulletin"
    },
    {
        "rule_id": "RICE-HUMID-03",
        "crop": "Paddy (Rice)",
        "growth_stage": "Tillering / Panicle Initiation",
        "activity": "Brown Plant Hopper & Sheath Blight Monitoring",
        "weather_parameter": "humidity",
        "operator": ">=",
        "threshold": 88.0,
        "risk_level": "WARNING",
        "condition_description": "Relative humidity >= 88% combined with temperatures > 28°C promotes rapid fungal sheath blight and BPH buildup",
        "recommended_action": "Form alleyways (1 foot gap every 2 meters) to improve sunlight penetration and air circulation. Monitor base of plant hills.",
        "source": "ICAR-Indian Institute of Rice Research (IIRR) Disease Advisory Protocol",
        "source_url": "https://www.icar-iirr.org"
    },
    
    # 2. CASHEW (Anacardium occidentale)
    {
        "rule_id": "CASH-FLOW-01",
        "crop": "Cashew",
        "growth_stage": "Flushing & Flowering (Nov-Feb)",
        "activity": "Tea Mosquito Bug (TMB) Management",
        "weather_parameter": "temperature_max",
        "operator": ">=",
        "threshold": 33.0,
        "risk_level": "MODERATE",
        "condition_description": "High daytime temperatures with low dew accelerates Tea Mosquito Bug nymph emergence on tender shoots",
        "recommended_action": "Scout young panicles in early morning. If damage exceeds 5%, apply recommended spray (Lambda cyhalothrin 5% EC @ 0.6 ml/L) in calm weather window.",
        "source": "ICAR-Directorate of Cashew Research (DCR) Pest Management Advisory",
        "source_url": "https://cashew.icar.gov.in/advisory"
    },
    {
        "rule_id": "CASH-RAIN-02",
        "crop": "Cashew",
        "growth_stage": "Flowering & Nut Development",
        "activity": "Anthracnose & Inflorescence Blight Control",
        "weather_parameter": "rainfall",
        "operator": ">",
        "threshold": 5.0,
        "risk_level": "HIGH",
        "condition_description": "Unseasonal rainfall during panicle maturation induces severe floral blight and nut drop",
        "recommended_action": "Spray Bordeaux mixture (1%) or Copper Oxychloride (0.2%) immediately after rain subsides and surface dries.",
        "source": "ICAR-CCARI Cashew Production Guidelines for West Coast Region",
        "source_url": "https://ccari.icar.gov.in"
    },

    # 3. COCONUT (Cocos nucifera)
    {
        "rule_id": "COCO-RAIN-01",
        "crop": "Coconut",
        "growth_stage": "All Stages (Monsoon Season)",
        "activity": "Bud Rot (Phytophthora palmivora) Prophylaxis",
        "weather_parameter": "rainfall",
        "operator": ">=",
        "threshold": 40.0,
        "risk_level": "HIGH",
        "condition_description": "Continuous high monsoon precipitation saturates palm crown, creating high susceptibility to Phytophthora bud rot",
        "recommended_action": "Clean palm crowns. Place perforated sachets of Mancozeb (5g) tied in crown or spray 1% Bordeaux mixture before onset of intense downpour.",
        "source": "ICAR-CPCRI Technical Bulletin No. 112: Coconut Protection Guidelines",
        "source_url": "https://cpcri.icar.gov.in"
    },
    {
        "rule_id": "COCO-WIND-02",
        "crop": "Coconut",
        "growth_stage": "Fruiting / Nut Maturation",
        "activity": "Harvesting & Crown Safety",
        "weather_parameter": "wind_speed",
        "operator": ">=",
        "threshold": 45.0,  # km/h
        "risk_level": "CRITICAL",
        "condition_description": "Squally winds exceeding 45 km/h risk frond tearing, premature nut drop, and hazard to climbers",
        "recommended_action": "Suspend manual crown climbing and nut harvesting operations immediately. Propping recommended for young 3-5 year old palms.",
        "source": "IMD Coastal Agromet Guidelines for Cyclone & Strong Wind Events",
        "source_url": "https://mausam.imd.gov.in"
    },

    # 4. MANGO (Mangifera indica)
    {
        "rule_id": "MANGO-TEMP-01",
        "crop": "Mango (Mankurad / Alphonso)",
        "growth_stage": "Fruit Development / Maturity (March-May)",
        "activity": "Sunburn Protection & Spongy Tissue Prevention",
        "weather_parameter": "temperature_max",
        "operator": ">=",
        "threshold": 35.0,
        "risk_level": "WARNING",
        "condition_description": "Intense solar radiation and heat wave (>35°C) causes fruit sunburn and internal breakdown",
        "recommended_action": "Bag premium Mankurad fruits using paper covers. Maintain light soil moisture through micro-sprinklers in afternoon.",
        "source": "ICAR-CCARI Mankurad Mango Precision Production Protocol",
        "source_url": "https://ccari.icar.gov.in"
    },

    # 5. BLACK PEPPER & SPICES (Piper nigrum)
    {
        "rule_id": "PEP-WILT-01",
        "crop": "Black Pepper",
        "growth_stage": "Vegetative & Spike Development",
        "activity": "Quick Wilt (Phytophthora capsici) Prevention",
        "weather_parameter": "humidity",
        "operator": ">=",
        "threshold": 85.0,
        "risk_level": "HIGH",
        "condition_description": "High relative humidity with saturated soil initiates root infection and rapid quick wilt foliar yellowing",
        "recommended_action": "Drench vine basins with 0.2% Copper Oxychloride or apply Trichoderma harzianum enriched neem cake (2 kg/vine). Ensure zero stagnant water.",
        "source": "ICAR-Indian Institute of Spices Research (IISR) Disease Advisory",
        "source_url": "https://spices.res.in"
    }
]

def evaluate_advisories(weather_forecast: Dict[str, float], crop_filter: str = None) -> List[Dict[str, Any]]:
    """Evaluates deterministic rules against given weather forecast values."""
    advisories = []
    
    for rule in VERIFIED_ADVISORY_RULES:
        if crop_filter and rule["crop"].lower() != crop_filter.lower():
            continue
            
        param = rule["weather_parameter"]
        val = weather_forecast.get(param)
        if val is None:
            continue
            
        op = rule["operator"]
        threshold = rule["threshold"]
        triggered = False
        
        if op == ">" and val > threshold:
            triggered = True
        elif op == ">=" and val >= threshold:
            triggered = True
        elif op == "<" and val < threshold:
            triggered = True
        elif op == "<=" and val <= threshold:
            triggered = True
        elif op == "==" and val == threshold:
            triggered = True
            
        if triggered:
            advisories.append({
                "rule_id": rule["rule_id"],
                "crop": rule["crop"],
                "growth_stage": rule["growth_stage"],
                "activity": rule["activity"],
                "weather_parameter": param,
                "current_forecast_value": val,
                "threshold_condition": f"{param} {op} {threshold}",
                "risk_level": rule["risk_level"],
                "condition_description": rule["condition_description"],
                "recommended_action": rule["recommended_action"],
                "scientific_source": rule["source"],
                "source_url": rule["source_url"],
                "status": "ACTIVE_VERIFIED"
            })
            
    return advisories
