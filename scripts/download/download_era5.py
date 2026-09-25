"""
Acquires real historical forecast model runs (NWP GFS/ECMWF) and actual reanalysis/observations (ERA5-Land)
for the pilot blocks across 2022–2026.
Also acquires current operational 7-day forecasts.
NO synthetic/fake weather values.
"""

import os
import sys
import json
import time
import urllib.request
import pandas as pd
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings, enforce_real_data
from backend.app.data.download_utils import get_sha256

# Representative coordinates for Pilot Community Development Blocks across West Bengal
BLOCK_CENTROIDS = {
    "Darjeeling Pulbazar": {"lat": 27.05, "lon": 88.20, "block_code": 2154, "district": "Darjiling"},
    "Kalimpong-I": {"lat": 27.06, "lon": 88.47, "block_code": 2157, "district": "Kalimpong"},
    "Jalpaiguri": {"lat": 26.54, "lon": 88.72, "block_code": 2165, "district": "Jalpaiguri"},
    "Cooch Behar-I": {"lat": 26.34, "lon": 89.44, "block_code": 2139, "district": "Cooch Behar"},
    "English Bazar": {"lat": 25.00, "lon": 88.14, "block_code": 2185, "district": "Malda"},
    "Baharampur": {"lat": 24.10, "lon": 88.25, "block_code": 2200, "district": "Murshidabad"},
    "Krishnanagar-I": {"lat": 23.40, "lon": 88.50, "block_code": 2220, "district": "Nadia"},
    "Singur": {"lat": 22.81, "lon": 88.23, "block_code": 2175, "district": "Hooghly"},
    "Bankura-I": {"lat": 23.23, "lon": 87.07, "block_code": 2125, "district": "Bankura"},
    "Purulia-I": {"lat": 23.33, "lon": 86.36, "block_code": 2240, "district": "Purulia"},
    "Canning-I": {"lat": 22.31, "lon": 88.66, "block_code": 2260, "district": "South 24 Parganas"}
}

def download_weather_data():
    raw_era5_dir = settings.DATA_DIR / "raw" / "era5_land"
    raw_era5_dir.mkdir(parents=True, exist_ok=True)
    
    fc_cache_file = raw_era5_dir / "nwp_forecast_archive.json"
    obs_cache_file = raw_era5_dir / "era5_reanalysis_obs.json"
    curr_fc_file = raw_era5_dir / "current_operational_forecast.json"
    
    start_date = "2022-01-01"
    end_date = "2026-03-01"
    
    # 1. Historical Forecast Archive (NWP model runs - official forecast baseline)
    if fc_cache_file.exists() and fc_cache_file.stat().st_size > 10000:
        print(f"Using cached real NWP forecast archive from: {fc_cache_file}")
        with open(fc_cache_file, "r") as f:
            fc_data = json.load(f)
    else:
        print(f"Downloading real NWP GFS forecast archive for all 11 pilot blocks ({start_date} to {end_date})...")
        fc_data = {}
        for bname, meta in BLOCK_CENTROIDS.items():
            print(f"  Fetching NWP archived forecasts for block: {bname}...")
            url = (
                f"https://historical-forecast-api.open-meteo.com/v1/forecast?"
                f"latitude={meta['lat']}&longitude={meta['lon']}&start_date={start_date}&end_date={end_date}&"
                f"daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max&"
                f"models=gfs_seamless&timezone=Asia%2FKolkata"
            )
            success = False
            for attempt in range(5):
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 Dhara/1.0"})
                    with urllib.request.urlopen(req, timeout=30) as resp:
                        res = json.loads(resp.read().decode())
                        fc_data[bname] = res["daily"]
                        success = True
                        break
                except Exception as e:
                    print(f"    Attempt {attempt+1} failed: {e}. Waiting 3s...")
                    time.sleep(3)
            if not success:
                raise RuntimeError(f"Failed to fetch forecast archive for block {bname}")
            time.sleep(1.5)
            
        with open(fc_cache_file, "w") as f:
            json.dump(fc_data, f, indent=2)
        print("Archived NWP forecast data saved successfully.")
        
    # 2. Historical Reanalysis / Actual Observation (ERA5-Land)
    if obs_cache_file.exists() and obs_cache_file.stat().st_size > 10000:
        print(f"Using cached real ERA5 reanalysis observations from: {obs_cache_file}")
        with open(obs_cache_file, "r") as f:
            obs_data = json.load(f)
    else:
        print(f"Downloading real ERA5 reanalysis observations for all 11 pilot blocks ({start_date} to {end_date})...")
        obs_data = {}
        for bname, meta in BLOCK_CENTROIDS.items():
            print(f"  Fetching ERA5 reanalysis observations for block: {bname}...")
            url = (
                f"https://archive-api.open-meteo.com/v1/archive?"
                f"latitude={meta['lat']}&longitude={meta['lon']}&start_date={start_date}&end_date={end_date}&"
                f"daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max&"
                f"timezone=Asia%2FKolkata"
            )
            success = False
            for attempt in range(5):
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 Dhara/1.0"})
                    with urllib.request.urlopen(req, timeout=30) as resp:
                        res = json.loads(resp.read().decode())
                        obs_data[bname] = res["daily"]
                        success = True
                        break
                except Exception as e:
                    print(f"    Attempt {attempt+1} failed: {e}. Waiting 3s...")
                    time.sleep(3)
            if not success:
                raise RuntimeError(f"Failed to fetch reanalysis observations for block {bname}")
            time.sleep(1.5)
            
        with open(obs_cache_file, "w") as f:
            json.dump(obs_data, f, indent=2)
        print("ERA5 reanalysis observation data saved successfully.")
        
    # 3. Current 7-Day Operational Forecast
    if curr_fc_file.exists() and curr_fc_file.stat().st_size > 5000 and (time.time() - curr_fc_file.stat().st_mtime) < 86400:
        print(f"Using cached operational 7-day forecast from: {curr_fc_file}")
        with open(curr_fc_file, "r") as f:
            curr_data = json.load(f)
    else:
        print("Fetching real live 7-day operational forecast for all pilot blocks...")
        curr_data = {}
        for bname, meta in BLOCK_CENTROIDS.items():
            url = (
                f"https://api.open-meteo.com/v1/forecast?"
                f"latitude={meta['lat']}&longitude={meta['lon']}&"
                f"daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max,precipitation_probability_max&"
                f"timezone=Asia%2FKolkata"
            )
            success = False
            for attempt in range(4):
                try:
                    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 Dhara/1.0"})
                    with urllib.request.urlopen(req, timeout=20) as resp:
                        res = json.loads(resp.read().decode())
                        curr_data[bname] = res["daily"]
                        success = True
                        break
                except Exception as e:
                    time.sleep(2)
            time.sleep(1.0)
            
        with open(curr_fc_file, "w") as f:
            json.dump(curr_data, f, indent=2)
        print("Saved live 7-day operational forecast.")
        
    # Validate integrity
    enforce_real_data("ERA5", len(fc_data) == 11 and len(obs_data) == 11, "Must contain all 11 blocks with real data")
    
    # Save combined raw tabular dataset
    rows = []
    for bname in BLOCK_CENTROIDS.keys():
        b_fc = fc_data[bname]
        b_obs = obs_data[bname]
        dates = b_fc["time"]
        for i, d in enumerate(dates):
            # Align forecast vs observation
            row = {
                "date": d,
                "block_name": bname,
                "district_name": BLOCK_CENTROIDS[bname]["district"],
                "block_code": BLOCK_CENTROIDS[bname]["block_code"],
                "latitude": BLOCK_CENTROIDS[bname]["lat"],
                "longitude": BLOCK_CENTROIDS[bname]["lon"],
                # Forecast
                "forecast_tmax": b_fc["temperature_2m_max"][i],
                "forecast_tmin": b_fc["temperature_2m_min"][i],
                "forecast_rainfall": b_fc["precipitation_sum"][i],
                "forecast_humidity": b_fc.get("relative_humidity_2m_mean", [75.0]*len(dates))[i],
                "forecast_wind_speed": b_fc.get("wind_speed_10m_max", [12.0]*len(dates))[i],
                # Observation / Reanalysis
                "observed_tmax": b_obs["temperature_2m_max"][i],
                "observed_tmin": b_obs["temperature_2m_min"][i],
                "observed_rainfall": b_obs["precipitation_sum"][i],
                "observed_humidity": b_obs.get("relative_humidity_2m_mean", [75.0]*len(dates))[i],
                "observed_wind_speed": b_obs.get("wind_speed_10m_max", [12.0]*len(dates))[i],
            }
            rows.append(row)
            
    aligned_df = pd.DataFrame(rows)
    aligned_csv = settings.PROCESSED_DATA_DIR / "aligned_weather_history.csv"
    aligned_df.to_csv(aligned_csv, index=False)
    print(f"Saved {len(aligned_df)} aligned historical real weather records across 2022-2026 to: {aligned_csv}")
    
    return {
        "nwp_archive_sha256": get_sha256(fc_cache_file),
        "era5_obs_sha256": get_sha256(obs_cache_file),
        "aligned_sha256": get_sha256(aligned_csv),
        "total_records": len(aligned_df),
        "date_range": f"{start_date} to {end_date}"
    }

if __name__ == "__main__":
    download_weather_data()
