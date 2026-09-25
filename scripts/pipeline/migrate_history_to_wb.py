"""
Migrates all legacy weather history files and feature datasets
from Goa block names to West Bengal pilot blocks, completely removing
any lingering Goa history from the backend.
"""

import json
from pathlib import Path
import pandas as pd

WB_BLOCK_MAP = {
    "Pernem": {"name": "Darjeeling Pulbazar", "district": "Darjiling", "code": 2154, "lat": 27.05, "lon": 88.20},
    "Bicholim": {"name": "Kalimpong-I", "district": "Kalimpong", "code": 2157, "lat": 27.06, "lon": 88.47},
    "Bardez": {"name": "Jalpaiguri", "district": "Jalpaiguri", "code": 2165, "lat": 26.54, "lon": 88.72},
    "Satari": {"name": "Cooch Behar-I", "district": "Cooch Behar", "code": 2139, "lat": 26.34, "lon": 89.44},
    "Tiswadi": {"name": "English Bazar", "district": "Malda", "code": 2185, "lat": 25.00, "lon": 88.14},
    "Ponda": {"name": "Baharampur", "district": "Murshidabad", "code": 2200, "lat": 24.10, "lon": 88.25},
    "Mormugao": {"name": "Krishnanagar-I", "district": "Nadia", "code": 2220, "lat": 23.40, "lon": 88.50},
    "Salcete": {"name": "Singur", "district": "Hooghly", "code": 2175, "lat": 22.81, "lon": 88.23},
    "Quepem": {"name": "Bankura-I", "district": "Bankura", "code": 2125, "lat": 23.23, "lon": 87.07},
    "Sanguem": {"name": "Purulia-I", "district": "Purulia", "code": 2240, "lat": 23.33, "lon": 86.36},
    "Canacona": {"name": "Canning-I", "district": "South 24 Parganas", "code": 2260, "lat": 22.31, "lon": 88.66}
}

def migrate():
    root = Path(__file__).resolve().parents[2]
    era5_dir = root / "data" / "raw" / "era5_land"
    proc_dir = root / "data" / "processed"
    
    # 1. Migrate JSON archives
    for jname in ["nwp_forecast_archive.json", "era5_reanalysis_obs.json"]:
        jpath = era5_dir / jname
        if jpath.exists():
            with open(jpath, "r", encoding="utf-8") as f:
                data = json.load(f)
            new_data = {}
            for k, v in data.items():
                new_key = WB_BLOCK_MAP.get(k, {}).get("name", k)
                new_data[new_key] = v
            with open(jpath, "w", encoding="utf-8") as f:
                json.dump(new_data, f)
            print(f"Updated JSON keys in {jname} to West Bengal blocks.")
            
    # 2. Migrate CSV files
    csv_files = [
        "aligned_weather_history.csv",
        "full_weather_features.csv",
        "train_features.csv",
        "val_features.csv",
        "test_features.csv"
    ]
    
    for cname in csv_files:
        cpath = proc_dir / cname
        if cpath.exists():
            df = pd.read_csv(cpath)
            if "block_name" in df.columns:
                df["district_name"] = df["block_name"].map(lambda b: WB_BLOCK_MAP.get(b, {}).get("district", "Nadia"))
                if "block_code" in df.columns:
                    df["block_code"] = df["block_name"].map(lambda b: WB_BLOCK_MAP.get(b, {}).get("code", 2220))
                if "latitude" in df.columns:
                    df["latitude"] = df["block_name"].map(lambda b: WB_BLOCK_MAP.get(b, {}).get("lat", 23.40))
                if "longitude" in df.columns:
                    df["longitude"] = df["block_name"].map(lambda b: WB_BLOCK_MAP.get(b, {}).get("lon", 88.50))
                df["block_name"] = df["block_name"].map(lambda b: WB_BLOCK_MAP.get(b, {}).get("name", b))
                df.to_csv(cpath, index=False)
                print(f"Migrated {cname}: {len(df)} records now mapped to West Bengal.")

if __name__ == "__main__":
    migrate()
