"""
Model Lab Route: GET /api/model-lab
Serves the trained model comparison metrics, GridSearchCV best parameters,
Learning Curve points, and top learned TF-IDF weights per job category.
"""

import json
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api", tags=["ML Model Lab"])

METRICS_PATH = (
    Path(__file__).resolve().parent.parent.parent.parent
    / "ml"
    / "artifacts"
    / "model_metrics.json"
)


@router.get("/model-lab")
def get_model_lab_metrics() -> dict:
    """Return exported ML evaluation metrics and role keywords."""
    if not METRICS_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="model_metrics.json not found. Run ml/src/train_models.py first.",
        )
    with open(METRICS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
