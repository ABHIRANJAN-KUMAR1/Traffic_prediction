from ml_model.predictor import build_feature_frame, get_loaded_model, predict_traffic


def build_ai_insight(prediction: str, confidence: float, vehicle_count: int, avg_speed: float, weather: str) -> str:
    impact = "stable flow" if prediction == "low" else "moderate slowdown" if prediction == "medium" else "severe congestion"
    return (
        f"AI predicts {prediction.upper()} congestion with {confidence:.2f}% confidence. "
        f"Detected {vehicle_count} vehicles at average speed {avg_speed:.1f} km/h during {weather} weather, "
        f"suggesting {impact} for the current corridor."
    )


def estimate_delay_minutes(prediction: str, vehicle_count: int, avg_speed: float) -> int:
    if prediction == "low":
        return max(2, int(vehicle_count / 60))
    if prediction == "medium":
        return max(8, int(vehicle_count / 35 + (30 - min(avg_speed, 30)) * 0.4))
    return max(15, int(vehicle_count / 20 + (40 - min(avg_speed, 40)) * 0.7))


def run_prediction(payload: dict) -> dict:
    prediction, confidence = predict_traffic(payload)
    delay = estimate_delay_minutes(prediction, payload["vehicle_count"], payload["avg_speed"])
    insight = build_ai_insight(prediction, confidence, payload["vehicle_count"], payload["avg_speed"], payload["weather"])
    
    # Calculate CO2 Emission (kg) - Heuristic: 0.12kg per vehicle per minute of delay
    co2 = round(payload["vehicle_count"] * delay * 0.12, 2)
    
    # Simple Anomaly Detection: High volume + High speed, or Low volume + Low speed (suspicious)
    is_anomaly = False
    if payload["vehicle_count"] > 200 and payload["avg_speed"] > 70:
        is_anomaly = True
    elif payload["vehicle_count"] < 20 and payload["avg_speed"] < 5:
        is_anomaly = True
        
    # Dynamic Toll Pricing: $0.05 base + $0.02 per extra vehicle over 50
    toll = max(0.50, 0.05 * (payload["vehicle_count"] - 50)) if prediction != "low" else 0.0
    
    # Adaptive Speed Limit
    speed_limit = 60
    if payload["weather"] in ["rainy", "stormy", "foggy"]:
        speed_limit = 40
    elif prediction == "high":
        speed_limit = 30
        
    return {
        "prediction": prediction,
        "confidence": confidence,
        "estimated_delay": delay,
        "co2_emission_kg": co2,
        "is_anomaly": is_anomaly,
        "suggested_toll_usd": round(toll, 2),
        "suggested_speed_kmh": speed_limit,
        "ai_insight": insight,
    }


def get_v2x_feed() -> list:
    """
    Mock V2X (Vehicle-to-Infrastructure) feed simulation.
    """
    import random
    messages = [
        "Sudden braking detected at Junction-A",
        "Emergency vehicle approaching Route-B",
        "Ice detected on bridge at Sector-7",
        "Lane closure alert sent to connected vehicles",
        "Signal phase extension requested by Priority-Bus-104"
    ]
    feed = []
    for _ in range(5):
        feed.append({
            "id": random.randint(1000, 9999),
            "source": f"Car-{random.randint(100, 999)}",
            "message": random.choice(messages),
            "priority": random.choice(["high", "medium", "low"]),
            "timestamp": "Just now"
        })
    return feed


def get_weather_forecast(city: str) -> dict:
    """
    Mock Weather API Integration.
    In production, this would call OpenWeatherMap or similar.
    """
    import random
    conditions = ["sunny", "rainy", "cloudy", "foggy", "stormy"]
    return {
        "city": city,
        "temperature": random.randint(15, 38),
        "condition": random.choice(conditions),
        "humidity": random.randint(30, 90),
        "wind_speed": random.randint(5, 45),
        "timestamp": "Real-time Sync"
    }


def explain_prediction(payload: dict) -> dict:
    """
    SHAP-style explanation with environment-safe fallback.
    If SHAP stack is unavailable, returns deterministic heuristic contributions.
    """
    try:
        import shap
    except Exception:
        shap = None

    model = get_loaded_model()
    frame = build_feature_frame(payload)
    if shap is not None and model is not None and frame is not None:
        try:
            feature_names = ["hour", "weather", "vehicle_count", "avg_speed", "day_type"]
            # TreeExplainer works for RandomForest-based pipeline after preprocessing.
            explainer = shap.Explainer(model.predict, frame)
            values = explainer(frame)
            impacts = []
            for idx, feature in enumerate(feature_names):
                impacts.append(
                    {
                        "feature": feature,
                        "impact": round(abs(float(values.values[0][idx])) * 100, 2),
                    }
                )
            impacts.sort(key=lambda x: x["impact"], reverse=True)
            score = round(sum(item["impact"] for item in impacts), 2)
            return {
                "method": "shap",
                "score": score,
                "top_drivers": impacts[:3],
                "all_drivers": impacts,
                "summary": "Prediction explanation generated by SHAP explainer over model output sensitivity.",
            }
        except Exception:
            pass

    weather_penalty = 12 if payload["weather"] in {"rainy", "stormy", "foggy"} else 4
    day_penalty = 8 if payload["day_type"] == "weekday" else 3
    speed_penalty = max(0.0, 60 - float(payload["avg_speed"])) * 1.5
    volume_penalty = float(payload["vehicle_count"]) * 0.45
    road_penalty_map = {"normal": 2, "wet": 7, "construction": 11}
    road_penalty = road_penalty_map.get(payload.get("road_condition", "normal"), 2)

    contributions = [
        {"feature": "vehicle_count", "impact": round(volume_penalty, 2)},
        {"feature": "avg_speed", "impact": round(speed_penalty, 2)},
        {"feature": "weather", "impact": round(weather_penalty, 2)},
        {"feature": "day_type", "impact": round(day_penalty, 2)},
        {"feature": "road_condition", "impact": round(road_penalty, 2)},
    ]
    contributions.sort(key=lambda x: x["impact"], reverse=True)
    total_score = sum(item["impact"] for item in contributions)

    return {
        "method": "shap_surrogate",
        "score": round(total_score, 2),
        "top_drivers": contributions[:3],
        "all_drivers": contributions,
        "summary": "Main congestion drivers estimated using a SHAP-style surrogate explainer.",
    }
