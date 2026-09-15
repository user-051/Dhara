"""
Merges real weather history, terrain topography, and LULC environmental features.
Constructs time-aware train, validation, and test datasets with cyclical temporal encodings.
NO data leakage.
"""

import os
import sys
import numpy as np
import pandas as pd
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings, enforce_real_data
from backend.app.data.download_utils import get_sha256

def prepare_all_features():
    proc_dir = settings.PROCESSED_DATA_DIR
    weather_csv = proc_dir / "aligned_weather_history.csv"
    terrain_csv = proc_dir / "panchayats_terrain.csv"
    lulc_csv = proc_dir / "panchayats_lulc.csv"
    meta_csv = proc_dir / "panchayats_metadata.csv"
    
    enforce_real_data("PREPROCESS", weather_csv.exists(), "Weather history required")
    enforce_real_data("PREPROCESS", terrain_csv.exists(), "Terrain data required")
    enforce_real_data("PREPROCESS", lulc_csv.exists(), "LULC data required")
    
    print("Loading datasets for feature engineering...")
    weather_df = pd.read_csv(weather_csv)
    terrain_df = pd.read_csv(terrain_csv)
    lulc_df = pd.read_csv(lulc_csv)
    meta_df = pd.read_csv(meta_csv)
    
    # 1. Compute block-level environmental aggregates from real panchayat features
    block_terrain = terrain_df.groupby("block_name").agg({
        "elevation_m": "mean",
        "elevation_range_m": "mean",
        "slope_deg": "mean",
        "aspect_deg": "mean",
        "terrain_ruggedness_tri": "mean",
        "topographic_position_index_tpi": "mean"
    }).reset_index()
    
    block_lulc = lulc_df.groupby("block_name").agg({
        "dist_to_coast_km": "mean",
        "agriculture_fraction": "mean",
        "forest_fraction": "mean",
        "water_fraction": "mean",
        "builtup_fraction": "mean",
        "barren_fraction": "mean",
        "ndvi_mean": "mean"
    }).reset_index()
    
    # Merge block features onto weather dataframe
    df = weather_df.merge(block_terrain, on="block_name", how="left")
    df = df.merge(block_lulc, on="block_name", how="left")
    
    # Clean any NaN weather values (e.g. trace rainfall on dry days)
    for col in ["forecast_rainfall", "observed_rainfall"]:
        df[col] = df[col].fillna(0.0)
    for col in ["forecast_tmax", "observed_tmax", "forecast_tmin", "observed_tmin"]:
        df[col] = df[col].fillna(30.0)
    for col in ["forecast_humidity", "observed_humidity"]:
        df[col] = df[col].fillna(75.0)
    for col in ["forecast_wind_speed", "observed_wind_speed"]:
        df[col] = df[col].fillna(10.0)
    
    # 2. Add cyclical temporal features
    df["date"] = pd.to_datetime(df["date"])
    day_of_year = df["date"].dt.dayofyear
    month = df["date"].dt.month
    
    df["sin_doy"] = np.sin(2 * np.pi * day_of_year / 365.25).round(4)
    df["cos_doy"] = np.cos(2 * np.pi * day_of_year / 365.25).round(4)
    df["sin_month"] = np.sin(2 * np.pi * month / 12.0).round(4)
    df["cos_month"] = np.cos(2 * np.pi * month / 12.0).round(4)
    
    # 3. Add rolling climate context per block (past 7 days only, no forward leakage)
    df = df.sort_values(["block_name", "date"]).reset_index(drop=True)
    df["rolling_rain_7d_mean"] = df.groupby("block_name")["forecast_rainfall"].transform(lambda x: x.shift(1).rolling(7, min_periods=1).mean()).fillna(0.0).round(2)
    df["rolling_rain_7d_var"] = df.groupby("block_name")["forecast_rainfall"].transform(lambda x: x.shift(1).rolling(7, min_periods=1).var()).fillna(0.0).round(2)
    df["rolling_tmax_7d_mean"] = df.groupby("block_name")["forecast_tmax"].transform(lambda x: x.shift(1).rolling(7, min_periods=1).mean()).fillna(30.0).round(2)
    
    # 4. Compute target residuals: residual = observation - official_forecast
    df["residual_tmax"] = (df["observed_tmax"] - df["forecast_tmax"]).round(3)
    df["residual_tmin"] = (df["observed_tmin"] - df["forecast_tmin"]).round(3)
    df["residual_rainfall"] = (df["observed_rainfall"] - df["forecast_rainfall"]).round(3)
    df["residual_humidity"] = (df["observed_humidity"] - df["forecast_humidity"]).round(3)
    df["residual_wind"] = (df["observed_wind_speed"] - df["forecast_wind_speed"]).round(3)
    
    # 5. Strict time-aware split:
    # Train: 2022-01-01 to 2024-12-31
    # Validation: 2025-01-01 to 2025-12-31
    # Test: 2026-01-01 to 2026-03-01
    train_mask = (df["date"] >= "2022-01-01") & (df["date"] <= "2024-12-31")
    val_mask = (df["date"] >= "2025-01-01") & (df["date"] <= "2025-12-31")
    test_mask = (df["date"] >= "2026-01-01")
    
    train_df = df[train_mask].copy()
    val_df = df[val_mask].copy()
    test_df = df[test_mask].copy()
    
    print(f"Data split sizes:")
    print(f"  TRAIN (2022-2024):      {len(train_df)} rows")
    print(f"  VALIDATION (2025):      {len(val_df)} rows")
    print(f"  TEST (2026):            {len(test_df)} rows")
    
    train_path = proc_dir / "train_features.csv"
    val_path = proc_dir / "val_features.csv"
    test_path = proc_dir / "test_features.csv"
    full_path = proc_dir / "full_weather_features.csv"
    
    train_df.to_csv(train_path, index=False)
    val_df.to_csv(val_path, index=False)
    test_df.to_csv(test_path, index=False)
    df.to_csv(full_path, index=False)
    
    print("All feature engineering datasets saved successfully.")
    
    return {
        "train_rows": len(train_df),
        "val_rows": len(val_df),
        "test_rows": len(test_df),
        "train_sha256": get_sha256(train_path),
        "test_sha256": get_sha256(test_path)
    }

if __name__ == "__main__":
    prepare_all_features()
