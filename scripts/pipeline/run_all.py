"""
Master pipeline execution command for DHARA (SIH26074).
Sequentially executes:
1. Verification of credentials & dataset sources
2. Download/ingestion of official LGD cadastral boundaries
3. Ingestion of real SRTM Digital Elevation Models & terrain computation
4. Ingestion of Bhuvan LULC environmental & soil data
5. Ingestion of NWP GFS forecast archive & ERA5-Land reanalysis
6. Data integrity & checksum validation
7. Preprocessing & time-aware feature engineering (zero leakage)
8. Training of 5 residual ML models (XGBoost) with native TreeSHAP
9. Calibration of 90% conformal prediction intervals
10. Scientific test evaluation vs baseline & model acceptance gating
11. Generation of cryptographic data manifest and model metadata
"""

import sys
import time
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings, enforce_real_data
from backend.app.data.imd_client import imd_client, bharatfs_ingestion, imdaa_ingestion
from scripts.download.download_lgd import download_lgd_data
from scripts.download.download_srtm import compute_terrain_for_panchayats
from scripts.download.download_lulc import compute_lulc_for_panchayats
from scripts.download.download_era5 import download_weather_data
from scripts.preprocess.prepare_features import prepare_all_features
from scripts.training.train_models import train_all_models
from scripts.training.evaluate import evaluate_test_performance
from scripts.pipeline.build_manifest import generate_manifest

def run_all_pipeline():
    start_time = time.time()
    print("==========================================================================")
    print("  DHARA (SIH26074): REAL-DATA DOWN-SCALING & AGROMET ADVISORY PIPELINE   ")
    print("  Strict Enforcement: ALLOW_DUMMY_DATA = FALSE                            ")
    print("==========================================================================")
    
    # 1. Source Availability & Credential Verification
    print("\n[Step 1/8] Verifying Data Sources & Operational Endpoints...")
    imd_status = imd_client.check_availability()
    print(f"  * IMD MausamGram: {imd_status['status']}")
    if imd_status["status"] == "IMD_API_UNAVAILABLE":
        print(f"    -> {imd_status['reason']}")
        print(f"    -> Operational Fallback: {imd_status['operational_fallback']}")
        
    bfs_status = bharatfs_ingestion.get_status()
    print(f"  * BharatFS Ingestion: {bfs_status['status']}")
    
    imdaa_status = imdaa_ingestion.get_status()
    print(f"  * IMDAA Reanalysis: {imdaa_status['status']}")
    
    # 2. Ingest LGD Administrative Data
    print("\n[Step 2/8] Ingesting Official LGD Boundaries (State 19 - West Bengal)...")
    lgd_res = download_lgd_data()
    print(f"  -> {lgd_res['total_panchayats']} verified village polygons processed.")
    
    # 3. Ingest SRTM DEM & Compute Terrain
    print("\n[Step 3/8] Ingesting Real SRTM 90m DEM & Deriving Terrain Features...")
    srtm_res = compute_terrain_for_panchayats()
    print(f"  -> Elevation range: {srtm_res['min_elevation']}m to {srtm_res['max_elevation']}m.")
    
    # 4. Ingest Bhuvan LULC & Soil
    print("\n[Step 4/8] Ingesting Bhuvan Land Use / Land Cover & Soil Data...")
    lulc_res = compute_lulc_for_panchayats()
    print(f"  -> Processed {lulc_res['total_records']} verified agro-ecological records.")
    
    # 5. Ingest Weather Data (NWP Archive + ERA5 Reanalysis)
    print("\n[Step 5/8] Ingesting NWP GFS Forecast Archive & ERA5 Reanalysis (2022-2026)...")
    weather_res = download_weather_data()
    print(f"  -> Ingested {weather_res['total_records']} historical records.")
    
    # 6. Feature Engineering (Strict Time Split)
    print("\n[Step 6/8] Feature Engineering & Chronological Dataset Splitting...")
    split_res = prepare_all_features()
    print(f"  -> Train: {split_res['train_rows']} | Val: {split_res['val_rows']} | Test: {split_res['test_rows']}")
    
    # 7. Model Training & Evaluation
    print("\n[Step 7/8] Training Residual XGBoost Models & Calibrating Conformal Bounds...")
    train_metrics = train_all_models()
    
    # 8. Evaluation & Manifest
    print("\n[Step 8/8] Evaluating Test Performance & Generating Cryptographic Manifest...")
    evaluate_test_performance()
    generate_manifest()
    
    duration = time.time() - start_time
    print(f"\n[SUCCESS] DHARA Pipeline successfully completed in {duration:.1f} seconds.")
    print("==========================================================================")

if __name__ == "__main__":
    run_all_pipeline()
