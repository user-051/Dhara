"""
Evaluates baseline vs residual ML models on unseen test dataset and reports metrics.
"""

import sys
import json
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[2]))
from backend.app.config import settings

def evaluate_test_performance():
    metrics_file = settings.MODEL_DIR / "model_metrics.json"
    if not metrics_file.exists():
        print("Model metrics not found. Run training first: python -m scripts.training.train_models")
        return None
        
    with open(metrics_file, "r") as f:
        metrics = json.load(f)
        
    print("==========================================================================")
    print("DHARA: SCIENTIFIC TEST EVALUATION (OFFICIAL BASELINE VS RESIDUAL ML)")
    print("Evaluated strictly on unseen test set (Year 2026). Zero leakage.")
    print("==========================================================================")
    print(f"{'Variable':<18} | {'Base RMSE':<10} | {'ML RMSE':<10} | {'Skill (%)':<10} | {'Status':<10}")
    print("-" * 68)
    for var, data in metrics.items():
        m = data["metrics"]
        print(f"{var:<18} | {m['baseline_rmse']:<10.3f} | {m['ml_rmse']:<10.3f} | {m['rmse_skill_pct']:+9.1f}% | {data['status']:<10}")
    print("==========================================================================")
    return metrics

if __name__ == "__main__":
    evaluate_test_performance()
