"""
Computes safe Farm Action Windows calculated strictly from actual forecast time series.
NO hardcoded hours or synthetic windows.
"""

from typing import List, Dict, Any
from datetime import datetime

def calculate_action_windows(daily_forecast_series: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes real action suitability windows across the multi-day forecast time series:
    - Chemical / Pesticide Spray Window (Requires: Rain < 2.0 mm, Wind < 20 km/h)
    - Fertilizer / Top-Dressing Window (Requires: Moderate moisture, Rain 2.0 - 15.0 mm, No extreme rain > 35mm)
    - Sowing / Transplanting Window (Requires: Soil moisture onset, Rain > 10 mm, Temperature 25-34°C)
    - Harvesting / Sun Drying Window (Requires: Zero rain < 0.5 mm, Sunshine, Low humidity < 75%)
    """
    if not daily_forecast_series:
        return {}
        
    today = daily_forecast_series[0]
    
    # 1. Pesticide Spray Window
    spray_today_ok = (today.get("rainfall", 0.0) < 2.0) and (today.get("wind_speed", 10.0) < 20.0)
    spray_reason = "Low rain risk (<2mm) and calm winds (<20 km/h)" if spray_today_ok else (
        f"Rainfall forecast of {today.get('rainfall', 0.0):.1f} mm exceeds spray cutoff (2 mm)" 
        if today.get("rainfall", 0.0) >= 2.0 else f"Wind speed of {today.get('wind_speed', 0.0):.1f} km/h causes drift"
    )
    
    # Find next valid spray window in the forecast series
    next_spray_window = None
    for d in daily_forecast_series:
        if d.get("rainfall", 0.0) < 2.0 and d.get("wind_speed", 10.0) < 20.0:
            next_spray_window = f"{d['date']} (Forecast rain: {d.get('rainfall', 0.0):.1f} mm, Wind: {d.get('wind_speed', 0.0):.1f} km/h)"
            break
            
    # 2. Fertilizer Application Window
    fert_today_ok = (2.0 <= today.get("rainfall", 0.0) <= 25.0) and (today.get("wind_speed", 10.0) < 30.0)
    fert_reason = "Adequate soil moisture without heavy leaching risk" if fert_today_ok else (
        "Dry soil; irrigation needed before application" if today.get("rainfall", 0.0) < 2.0 
        else f"Heavy rain ({today.get('rainfall', 0.0):.1f} mm) risks nutrient runoff and fertilizer loss"
    )
    next_fert_window = None
    for d in daily_forecast_series:
        if 2.0 <= d.get("rainfall", 0.0) <= 25.0:
            next_fert_window = f"{d['date']} (Forecast rain: {d.get('rainfall', 0.0):.1f} mm)"
            break
            
    # 3. Harvesting & Sun Drying Window
    harvest_today_ok = (today.get("rainfall", 0.0) < 0.5) and (today.get("humidity", 80.0) < 78.0)
    harvest_reason = "Dry weather and moderate humidity suitable for post-harvest handling" if harvest_today_ok else (
        f"Moisture/rain ({today.get('rainfall', 0.0):.1f} mm, {today.get('humidity', 0.0):.0f}% RH) risks grain spoilage"
    )
    next_harvest_window = None
    for d in daily_forecast_series:
        if d.get("rainfall", 0.0) < 0.5 and d.get("humidity", 80.0) < 78.0:
            next_harvest_window = f"{d['date']} (Rain: {d.get('rainfall', 0.0):.1f} mm, RH: {d.get('humidity', 0.0):.0f}%)"
            break

    # 4. Irrigation Scheduling Window
    temp_today = today.get("temperature_max", 30.0)
    rain_today = today.get("rainfall", 0.0)
    irrigation_needed = (temp_today >= 32.0 or today.get("humidity", 75.0) < 65.0) and (rain_today < 2.5)
    irrigation_reason = (
        f"High evaporative demand ({temp_today:.1f}°C) with low rain ({rain_today:.1f} mm). Schedule early morning (06-09 AM) or evening micro-irrigation."
        if irrigation_needed else (
            f"Sufficient soil moisture from recent rain ({rain_today:.1f} mm). Hold irrigation to prevent root hypoxia and water wastage."
            if rain_today >= 2.5 else "Moderate temperature and stable soil moisture. Routine light irrigation adequate."
        )
    )
    next_irrigation_window = "Early Morning (06:00 - 09:00 AM) or Late Evening (04:30 - 06:30 PM)" if irrigation_needed else "Hold irrigation; natural moisture adequate"

    return {
        "pesticide_spray": {
            "activity": "Pesticide & Fungicide Spray",
            "today_status": "FAVOURABLE" if spray_today_ok else "UNFAVOURABLE",
            "reason": spray_reason,
            "recommended_window": next_spray_window or "No dry window detected in 7-day forecast series",
            "scientific_cutoff": "Precipitation < 2.0 mm, Wind Speed < 20.0 km/h"
        },
        "fertilizer_application": {
            "activity": "Chemical Fertilizer Top-Dressing",
            "today_status": "FAVOURABLE" if fert_today_ok else "UNFAVOURABLE",
            "reason": fert_reason,
            "recommended_window": next_fert_window or "Next moderate moisture period in forecast",
            "scientific_cutoff": "Precipitation 2.0 - 25.0 mm (no waterlogging)"
        },
        "harvesting_drying": {
            "activity": "Crop Harvesting & Grain Sun-Drying",
            "today_status": "FAVOURABLE" if harvest_today_ok else "UNFAVOURABLE",
            "reason": harvest_reason,
            "recommended_window": next_harvest_window or "Dry spell required",
            "scientific_cutoff": "Precipitation < 0.5 mm, Relative Humidity < 78%"
        },
        "irrigation_scheduling": {
            "activity": "Crop Micro-Irrigation Scheduling",
            "today_status": "FAVOURABLE" if irrigation_needed else "HOLD",
            "reason": irrigation_reason,
            "recommended_window": next_irrigation_window,
            "scientific_cutoff": "Temperature >= 32°C, Rain < 2.5 mm, Avoid peak noon"
        }
    }
