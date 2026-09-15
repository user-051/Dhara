"""
Trains XGBoost residual downscaling models for:
- Temperature (Tmax, Tmin)
- Rainfall (precipitation_sum)
- Relative Humidity
- Wind Speed
Computes conformal prediction intervals, test evaluation metrics vs baseline, and native TreeSHAP attributions.
Strict acceptance gate: if ML test RMSE >= Baseline test RMSE, model status = REJECTED.
"""

import os
import sys
import json
import joblib
import numpy as np
import pandas as pd
import xgboost as xgb
from pathlib import Path
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, f1_score, precision_score, recall_score
from scipy.stats import pearsonr

sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings, enforce_real_data

FEATURE_COLS = [
    # Baseline Forecasts
    "forecast_tmax", "forecast_tmin", "forecast_rainfall", "forecast_humidity", "forecast_wind_speed",
    # Geography & Terrain
    "latitude", "longitude", "elevation_m", "elevation_range_m", "slope_deg", "aspect_deg", "terrain_ruggedness_tri", "topographic_position_index_tpi",
    # Land Cover & Environment
    "dist_to_coast_km", "agriculture_fraction", "forest_fraction", "water_fraction", "builtup_fraction", "barren_fraction", "ndvi_mean",
    # Temporal Cyclical
    "sin_doy", "cos_doy", "sin_month", "cos_month",
    # Rolling Climate
    "rolling_rain_7d_mean", "rolling_rain_7d_var", "rolling_tmax_7d_mean"
]

TARGET_SPECS = {
    "temperature_max": {
        "target_col": "residual_tmax",
        "official_col": "forecast_tmax",
        "observed_col": "observed_tmax",
        "unit": "°C",
        "max_depth": 4,
        "n_estimators": 80,
        "learning_rate": 0.05
    },
    "temperature_min": {
        "target_col": "residual_tmin",
        "official_col": "forecast_tmin",
        "observed_col": "observed_tmin",
        "unit": "°C",
        "max_depth": 4,
        "n_estimators": 80,
        "learning_rate": 0.05
    },
    "rainfall": {
        "target_col": "residual_rainfall",
        "official_col": "forecast_rainfall",
        "observed_col": "observed_rainfall",
        "unit": "mm",
        "max_depth": 5,
        "n_estimators": 100,
        "learning_rate": 0.04
    },
    "humidity": {
        "target_col": "residual_humidity",
        "official_col": "forecast_humidity",
        "observed_col": "observed_humidity",
        "unit": "%",
        "max_depth": 4,
        "n_estimators": 80,
        "learning_rate": 0.05
    },
    "wind_speed": {
        "target_col": "residual_wind",
        "official_col": "forecast_wind_speed",
        "observed_col": "observed_wind_speed",
        "unit": "km/h",
        "max_depth": 4,
        "n_estimators": 80,
        "learning_rate": 0.05
    }
}

def train_all_models():
    proc_dir = settings.PROCESSED_DATA_DIR
    model_dir = settings.MODEL_DIR
    model_dir.mkdir(parents=True, exist_ok=True)
    
    train_df = pd.read_csv(proc_dir / "train_features.csv")
    val_df = pd.read_csv(proc_dir / "val_features.csv")
    test_df = pd.read_csv(proc_dir / "test_features.csv")
    
    print(f"Loaded train ({len(train_df)}), val ({len(val_df)}), test ({len(test_df)}) datasets.")
    
    X_train = train_df[FEATURE_COLS].values
    X_val = val_df[FEATURE_COLS].values
    X_test = test_df[FEATURE_COLS].values
    
    all_metrics = {}
    
    for var_name, spec in TARGET_SPECS.items():
        print(f"\n==========================================")
        print(f"Training Residual Model for: {var_name.upper()} ({spec['unit']})")
        print(f"==========================================")
        
        y_train_res = train_df[spec["target_col"]].values
        y_val_res = val_df[spec["target_col"]].values
        y_test_res = test_df[spec["target_col"]].values
        
        # 1. Train XGBoost regressor for residual prediction
        model = xgb.XGBRegressor(
            n_estimators=spec["n_estimators"],
            max_depth=spec["max_depth"],
            learning_rate=spec["learning_rate"],
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42,
            n_jobs=-1
        )
        model.fit(
            X_train, y_train_res,
            eval_set=[(X_val, y_val_res)],
            verbose=False
        )
        
        # 2. Predict on validation set to calibrate conformal prediction intervals
        val_pred_res = model.predict(X_val)
        val_abs_errors = np.abs(y_val_res - val_pred_res)
        # 90% conformal margin: 90th percentile of validation absolute error
        conformal_q90 = float(np.percentile(val_abs_errors, 90))
        
        # 3. Predict on unseen TEST set (2026)
        test_pred_res = model.predict(X_test)
        
        # If rainfall, residual cannot make rainfall negative
        official_test = test_df[spec["official_col"]].values
        observed_test = test_df[spec["observed_col"]].values
        
        ml_refined_test = official_test + test_pred_res
        if var_name == "rainfall":
            ml_refined_test = np.maximum(0.0, ml_refined_test)
            
        # 4. Compute Test Metrics: Baseline vs ML Refined
        # Baseline errors
        base_mae = float(mean_absolute_error(observed_test, official_test))
        base_rmse = float(np.sqrt(mean_squared_error(observed_test, official_test)))
        base_bias = float(np.mean(official_test - observed_test))
        base_r, _ = pearsonr(official_test, observed_test)
        
        # ML Refined errors
        ml_mae = float(mean_absolute_error(observed_test, ml_refined_test))
        ml_rmse = float(np.sqrt(mean_squared_error(observed_test, ml_refined_test)))
        ml_bias = float(np.mean(ml_refined_test - observed_test))
        ml_r, _ = pearsonr(ml_refined_test, observed_test)
        
        # Skill Score: percentage RMSE reduction over baseline
        rmse_skill_pct = float(round(((base_rmse - ml_rmse) / base_rmse) * 100.0, 2))
        mae_skill_pct = float(round(((base_mae - ml_mae) / base_mae) * 100.0, 2))
        
        # Acceptance Rule (Section 37)
        is_eligible = (ml_rmse < base_rmse) and (rmse_skill_pct > 0.0)
        model_status = "ELIGIBLE" if is_eligible else "REJECTED"
        
        # Rain classification metrics if rainfall
        rain_metrics = {}
        if var_name == "rainfall":
            obs_rain_bin = (observed_test >= 1.0).astype(int)
            base_rain_bin = (official_test >= 1.0).astype(int)
            ml_rain_bin = (ml_refined_test >= 1.0).astype(int)
            
            rain_metrics = {
                "base_f1": float(round(f1_score(obs_rain_bin, base_rain_bin, zero_division=0), 3)),
                "ml_f1": float(round(f1_score(obs_rain_bin, ml_rain_bin, zero_division=0), 3)),
                "base_precision": float(round(precision_score(obs_rain_bin, base_rain_bin, zero_division=0), 3)),
                "ml_precision": float(round(precision_score(obs_rain_bin, ml_rain_bin, zero_division=0), 3)),
                "base_recall": float(round(recall_score(obs_rain_bin, base_rain_bin, zero_division=0), 3)),
                "ml_recall": float(round(recall_score(obs_rain_bin, ml_rain_bin, zero_division=0), 3)),
            }
            
        print(f"  Baseline RMSE:    {base_rmse:.3f} {spec['unit']}")
        print(f"  Residual ML RMSE: {ml_rmse:.3f} {spec['unit']} ({rmse_skill_pct:+.1f}% improvement)")
        print(f"  Baseline MAE:     {base_mae:.3f} {spec['unit']}")
        print(f"  Residual ML MAE:  {ml_mae:.3f} {spec['unit']} ({mae_skill_pct:+.1f}% improvement)")
        print(f"  Calibrated 90% Conformal Margin: ±{conformal_q90:.2f} {spec['unit']}")
        print(f"  Status:           {model_status}")
        
        # 5. Compute Native TreeSHAP Feature Importances
        dtest = xgb.DMatrix(X_test, feature_names=FEATURE_COLS)
        shap_values = model.get_booster().predict(dtest, pred_contribs=True)
        # Mean absolute SHAP value per feature across test set
        mean_abs_shap = np.mean(np.abs(shap_values[:, :-1]), axis=0)
        shap_importance = {
            f: float(round(s, 4)) for f, s in sorted(zip(FEATURE_COLS, mean_abs_shap), key=lambda x: x[1], reverse=True)
        }
        
        # 6. Save Model Artifacts
        model_path = model_dir / f"{var_name}_residual_model.joblib"
        joblib.dump(model, model_path)
        
        all_metrics[var_name] = {
            "variable": var_name,
            "unit": spec["unit"],
            "model_type": "XGBoost Residual Regressor",
            "model_version": "v1.0.0-real",
            "status": model_status,
            "acceptance_rule": "ml_rmse < baseline_rmse",
            "conformal_q90": round(conformal_q90, 3),
            "coverage_target": 0.90,
            "test_sample_count": len(test_df),
            "metrics": {
                "baseline_mae": round(base_mae, 3),
                "ml_mae": round(ml_mae, 3),
                "baseline_rmse": round(base_rmse, 3),
                "ml_rmse": round(ml_rmse, 3),
                "baseline_bias": round(base_bias, 3),
                "ml_bias": round(ml_bias, 3),
                "baseline_pearson_r": round(float(base_r), 3),
                "ml_pearson_r": round(float(ml_r), 3),
                "rmse_skill_pct": rmse_skill_pct,
                "mae_skill_pct": mae_skill_pct,
                **rain_metrics
            },
            "top_shap_features": dict(list(shap_importance.items())[:8]),
            "feature_columns": FEATURE_COLS
        }
        
    metrics_path = model_dir / "model_metrics.json"
    with open(metrics_path, "w") as f:
        json.dump(all_metrics, f, indent=2)
        
    print(f"\nAll models and test metrics saved to: {model_dir}")
    return all_metrics

if __name__ == "__main__":
    train_all_models()
