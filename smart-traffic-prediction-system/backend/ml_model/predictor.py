from pathlib import Path
try:
    import joblib
except ImportError:  # pragma: no cover - environment fallback
    joblib = None
try:
    import numpy as np
except ImportError:  # pragma: no cover - environment fallback
    np = None
try:
    import pandas as pd
except ImportError:  # pragma: no cover - environment fallback
    pd = None

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "traffic_model.pkl"

MODEL = None
if MODEL_PATH.exists() and joblib is not None:
    try:
        MODEL = joblib.load(MODEL_PATH)
    except Exception:
        MODEL = None


def _heuristic_prediction(features: dict) -> tuple[str, float]:
    score = features["vehicle_count"] * 0.45 + max(0, 60 - features["avg_speed"]) * 1.5
    if features["weather"] in {"rainy", "stormy", "foggy"}:
        score += 12
    if features["day_type"] == "weekday":
        score += 8
    if score < 55:
        return "low", 72.0
    if score < 95:
        return "medium", 78.0
    return "high", 84.0


def predict_traffic(features: dict) -> tuple[str, float]:
    if MODEL is None or pd is None or np is None:
        return _heuristic_prediction(features)

    frame = pd.DataFrame(
        [
            {
                "hour": features["hour"],
                "weather": features["weather"],
                "vehicle_count": features["vehicle_count"],
                "avg_speed": features["avg_speed"],
                "day_type": features["day_type"],
            }
        ]
    )
    prediction = MODEL.predict(frame)[0]
    probabilities = MODEL.predict_proba(frame)[0]
    confidence = float(np.max(probabilities) * 100)
    return str(prediction), round(confidence, 2)


def get_loaded_model():
    return MODEL


def build_feature_frame(features: dict):
    if pd is None:
        return None
    return pd.DataFrame(
        [
            {
                "hour": features["hour"],
                "weather": features["weather"],
                "vehicle_count": features["vehicle_count"],
                "avg_speed": features["avg_speed"],
                "day_type": features["day_type"],
            }
        ]
    )
