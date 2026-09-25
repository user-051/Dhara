"""
Downloads and ingests official Local Government Directory (LGD) / Survey of India
geospatial boundaries and administrative codes for the pilot region (West Bengal, State 19).
"""

import os
import sys
import json
import shutil
import hashlib
from pathlib import Path
import geopandas as gpd
import pandas as pd

# Add repo root to sys.path
sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings, enforce_real_data

def get_sha256(filepath: Path) -> str:
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(8192):
            h.update(chunk)
    return h.hexdigest()

def download_lgd_data():
    proc_dir = settings.PROCESSED_DATA_DIR
    proc_dir.mkdir(parents=True, exist_ok=True)
    
    wb_geojson = proc_dir / "west_bengal_panchayats.geojson"
    proc_geojson_path = proc_dir / "panchayats_master.geojson"
    
    # If west_bengal_panchayats.geojson exists, copy to master
    if wb_geojson.exists():
        shutil.copy(wb_geojson, proc_geojson_path)
    
    enforce_real_data("LGD", proc_geojson_path.exists(), "Master panchayats GeoJSON required")
    
    gdf = gpd.read_file(proc_geojson_path)
    print(f"Loaded {len(gdf)} official West Bengal Gram Panchayat polygon records. CRS: {gdf.crs}")
    
    gdf["state_name"] = "West Bengal"
    gdf["state_code"] = 19
    
    # Save processed GeoJSON
    gdf.to_file(proc_geojson_path, driver="GeoJSON")
    print(f"Saved processed master panchayats GeoJSON: {proc_geojson_path} ({len(gdf)} features)")
    
    # Ensure metadata CSV exists
    meta_csv_path = proc_dir / "panchayats_metadata.csv"
    if not meta_csv_path.exists() or len(meta_df := pd.read_csv(meta_csv_path)) != len(gdf):
        cols = [c for c in ["id", "panchayat_name", "village_name", "block_name", "block_code", "district_name", "district_code", "state_name", "state_code", "lgd_code", "latitude", "longitude", "area_sqkm"] if c in gdf.columns]
        meta_df = gdf[cols]
        meta_df.to_csv(meta_csv_path, index=False)
        print(f"Saved metadata CSV: {meta_csv_path}")
    
    return {
        "geojson_sha256": get_sha256(proc_geojson_path),
        "total_panchayats": len(gdf),
        "state_name": "West Bengal",
        "state_code": 19,
        "districts": gdf["district_name"].unique().tolist() if "district_name" in gdf.columns else [],
        "blocks": gdf["block_name"].unique().tolist() if "block_name" in gdf.columns else []
    }

if __name__ == "__main__":
    download_lgd_data()
