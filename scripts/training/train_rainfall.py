"""Train rainfall residual model."""
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parents[2]))
from scripts.training.train_models import train_all_models

if __name__ == "__main__":
    print("Training rainfall residual model...")
    train_all_models()
