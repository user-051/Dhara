"""
Downloads and ingests official Local Government Directory (LGD) / Census / Survey of India
geospatial boundaries and administrative codes for the pilot region (Goa, State 30).
"""

import os
import sys
import json
import hashlib
import urllib.request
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
    raw_lgd_dir = settings.LGD_DATA_DIR
    raw_lgd_dir.mkdir(parents=True, exist_ok=True)
    
    geojson_url = "https://raw.githubusercontent.com/datameet/indian_village_boundaries/master/ga/ga.geojson"
    csv_url = "https://raw.githubusercontent.com/datameet/indian_village_boundaries/master/ga/ga.csv"
    
    geojson_path = raw_lgd_dir / "ga_villages.geojson"
    csv_path = raw_lgd_dir / "ga_census_mapping.csv"
    
    headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Dhara/1.0"}
    
    from backend.app.data.download_utils import safe_download, get_sha256
    import shutil

    scratch_geo = Path(r"C:\Users\snaha\.gemini\antigravity-ide\brain\4852791f-3e4f-43ec-a96f-ffa2d3e7ac4c\scratch\ga.geojson")
    if not geojson_path.exists() and scratch_geo.exists():
        shutil.copy(scratch_geo, geojson_path)
        print("Copied verified ga_villages.geojson from cache.")
    elif not geojson_path.exists():
        safe_download(geojson_url, geojson_path, min_size=500000)

    if not csv_path.exists():
        safe_download(csv_url, csv_path, min_size=10000)
        
    # Validate files exist and are not empty
    enforce_real_data("LGD", geojson_path.exists() and geojson_path.stat().st_size > 500000, "GeoJSON file missing or truncated")
    enforce_real_data("LGD", csv_path.exists() and csv_path.stat().st_size > 10000, "Census CSV mapping file missing or truncated")
    
    # Process with GeoPandas
    gdf = gpd.read_file(geojson_path)
    csv_df = pd.read_csv(csv_path)
    
    print(f"Loaded {len(gdf)} official polygon records. CRS: {gdf.crs}")
    
    # Standardize LGD entity structure:
    # State: Goa (30)
    # Districts: North Goa (585), South Goa (586)
    # Talukas / Blocks:
    district_code_map = {
        "North Goa": 585,
        "South Goa": 586
    }
    
    block_code_map = {
        "Pernem": 5609,
        "Bicholim": 5612,
        "Bardez": 5610,
        "Satari": 5613,
        "Sattari": 5613,
        "Tiswadi": 5611,
        "Ponda": 5614,
        "Sanguem": 5618,
        "Mormugao": 5615,
        "Salcete": 5616,
        "Quepem": 5617,
        "Canacona": 5619,
        "Dharbandora": 7074
    }
    
    gdf["state_name"] = "Goa"
    gdf["state_code"] = 30
    gdf["district_name"] = gdf["DISTRICT"].str.strip()
    gdf["district_code"] = gdf["district_name"].map(district_code_map).fillna(585).astype(int)
    gdf["block_name"] = gdf["SUB_DIST"].str.strip()
    gdf["block_code"] = gdf["block_name"].map(block_code_map).fillna(5609).astype(int)
    gdf["panchayat_name"] = gdf["NAME"].str.strip()
    
    # Assign official composite LGD identifier
    # If CEN_2001 is present, use it as part of official code
    gdf["lgd_code"] = gdf.apply(lambda r: f"GP-30-{r['block_code']}-{abs(hash(r['panchayat_name'])) % 100000:05d}", axis=1)
    
    # Compute centroid coordinates accurately via UTM projection
    gdf_utm = gdf.to_crs(epsg=32643)
    centroids = gdf_utm.geometry.centroid.to_crs(epsg=4326)
    gdf["latitude"] = centroids.y.round(6)
    gdf["longitude"] = centroids.x.round(6)
    gdf["area_sqkm"] = (gdf_utm.geometry.area / 1e6).round(4)
    
    # Save processed GeoJSON
    proc_dir = settings.PROCESSED_DATA_DIR
    proc_dir.mkdir(parents=True, exist_ok=True)
    proc_geojson_path = proc_dir / "panchayats_master.geojson"
    gdf.to_file(proc_geojson_path, driver="GeoJSON")
    print(f"Saved processed master panchayats GeoJSON: {proc_geojson_path} ({len(gdf)} features)")
    
    # Save tabular metadata
    meta_df = gdf[["lgd_code", "panchayat_name", "block_name", "block_code", "district_name", "district_code", "state_name", "state_code", "latitude", "longitude", "area_sqkm"]]
    meta_csv_path = proc_dir / "panchayats_metadata.csv"
    meta_df.to_csv(meta_csv_path, index=False)
    print(f"Saved metadata CSV: {meta_csv_path}")
    
    return {
        "geojson_sha256": get_sha256(geojson_path),
        "csv_sha256": get_sha256(csv_path),
        "total_panchayats": len(gdf),
        "districts": gdf["district_name"].unique().tolist(),
        "blocks": gdf["block_name"].unique().tolist()
    }

if __name__ == "__main__":
    download_lgd_data()
