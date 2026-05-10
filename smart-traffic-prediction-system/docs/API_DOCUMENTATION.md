# Smart Traffic Prediction System - API Documentation

## Base URL
- Local: `http://localhost:8000/api`
- Production: `https://<render-backend-domain>/api`

## System Endpoints

### GET `/health/`
Service heartbeat for uptime checks.

### GET `/version/`
Returns deployed API version metadata.

### GET `/schema/`
OpenAPI schema JSON.

### GET `/docs/`
Interactive Swagger UI.

## Authentication

### POST `/auth/register/`
Registers a user.

Request:
```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "StrongPass123",
  "role": "user"
}
```

### POST `/auth/login/`
Returns JWT access and refresh tokens.

Request:
```json
{
  "username": "john",
  "password": "StrongPass123"
}
```

## Prediction

### POST `/predict/`
Predicts traffic congestion and stores result.

Request:
```json
{
  "hour": 8,
  "weather": "rainy",
  "vehicle_count": 150,
  "avg_speed": 26.5,
  "day_type": "weekday",
  "road_condition": "wet"
}
```

Response:
```json
{
  "message": "Prediction generated successfully",
  "result": {
    "id": 1,
    "prediction": "high",
    "confidence": 84.2,
    "estimated_delay": 17,
    "co2_emission_kg": 18.5,
    "is_anomaly": false,
    "ai_insight": "AI predicts HIGH congestion..."
  }
}
```

### GET `/weather/sync/`
Returns real-time (mocked) weather conditions for a city.
Query params: `city` (default: Hyderabad)

### GET `/history/`
Gets prediction history for current user. Admin sees all.
Supports query params:
- `q` (search text)
- `prediction`
- `weather`
- `day_type`

### GET `/analytics/`
Returns aggregated analytics:
- total predictions
- average confidence
- congestion distribution
- peak hours
- weather impact

### POST `/predict/explain/`
Returns SHAP-style explainability output for the input traffic state.

### POST `/predict/scenario/`
Runs what-if simulation using prediction pipeline and returns scenario result.

### POST `/route/recommend/`
Returns top route recommendations and **Public Transit Alternatives**.

Response includes:
- `routes`: Array of car routes
- `transit_options`: Array of public transport options (Metro/Bus) with CO2 savings

### POST `/signal/optimize/`
Returns adaptive traffic signal timing recommendations.

### GET/POST `/subscriptions/`
- `GET`: list user geofenced alert subscriptions
- `POST`: create a new subscription

### PATCH `/subscriptions/{subscription_id}/`
Toggle active/inactive status of a subscription.

### GET/POST `/incidents/`
- `GET`: list incidents with optional filters (`city`, `zone`, `active`)
- `POST`: create incident report

### PATCH `/incidents/{incident_id}/`
Update incident status / expected clearance time.

## Admin

### GET `/users/`
Admin-only user listing.

### GET `/reports/`
Admin-only report snapshot.

### POST `/reports/email/`
Queues a Celery task to send weekly summary report email.

### GET `/alerts/`
High-severity traffic alerts generated from recent high-congestion predictions.

## Utility

### POST `/dataset/upload/`
Uploads CSV dataset.

### GET `/simulation/live/`
Returns mocked real-time traffic feed.

### GET `/simulation/heatmap/`
Returns heatmap points with intensity (`low`/`medium`/`high`) for map rendering.

### GET `/powerbi/config/`
Returns Power BI embedding metadata.

### GET `/analytics/export/`
Downloads analytics data in CSV format.
