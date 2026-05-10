"""
Bonus module scaffold: LSTM forecasting for time-series congestion prediction.
Can be trained on historical hourly aggregates for future horizon planning.
"""


def forecast_congestion(sequence: list) -> dict:
    """
    Mock implementation of LSTM time-series forecasting.
    In production, this would use a trained TensorFlow/PyTorch model.
    """
    import random
    
    # sequence is expected to be a list of historical congestion levels or vehicle counts
    if not sequence:
        sequence = [random.randint(20, 100) for _ in range(12)]
        
    # Simulate a 3-hour forecast horizon
    forecast = []
    last_val = sequence[-1]
    for i in range(1, 4):
        next_val = max(0, last_val + random.randint(-15, 15))
        forecast.append({
            "hour_plus": i,
            "predicted_volume": next_val,
            "confidence": round(random.uniform(0.8, 0.95), 2)
        })
        last_val = next_val
        
    return {
        "horizon": "3h",
        "forecast": forecast,
        "trend": "increasing" if forecast[-1]["predicted_volume"] > sequence[-1] else "decreasing"
    }
