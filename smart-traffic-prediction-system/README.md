# Smart Traffic Prediction System

Production-ready full-stack AI platform to predict road congestion using Django, React, PostgreSQL, and machine learning.

## Tech Stack
- Frontend: React + Vite, Tailwind CSS, React Router, Axios, Context API
- Backend: Django, Django REST Framework, JWT (SimpleJWT), Django ORM
- Database: PostgreSQL
- ML: Pandas, NumPy, Scikit-learn, RandomForestClassifier, joblib
- Analytics: Power BI embedding
- Deployment: Vercel (frontend), Render (backend), Cloud PostgreSQL

## Project Structure
```text
smart-traffic-prediction-system/
├── frontend/
├── backend/
├── powerbi/
├── dataset/
├── docs/
└── README.md
```

## Core Features
- JWT authentication with role-based access (admin/user)
- Congestion prediction (`low` / `medium` / `high`)
- Confidence scoring + estimated delay + AI insight
- Prediction history and analytics endpoints
- Admin users/reports endpoints
- CSV dataset upload
- Real-time traffic simulation feed
- Google Maps embedding
- Power BI report embedding
- OpenAPI schema + Swagger docs
- CI pipeline for backend/frontend validation
- SHAP-style prediction explainability endpoint
- Celery-based weekly report email automation
- Interactive real map heat layer with `react-leaflet`
- Route recommendation engine
- Traffic signal optimization engine
- Geofenced alert subscriptions
- Incident management workflow
- What-if scenario simulator

## Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
set USE_SQLITE=True
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Note: For full ML dependencies, Python 3.11/3.12 is recommended. On Python 3.14, the platform automatically falls back to heuristic prediction if scientific wheels are unavailable.

## ML Training
```bash
cd backend
python ml_model/train_model.py
```
This creates `ml_model/traffic_model.pkl`. If missing, the API uses fallback heuristic predictions.

## Frontend Setup
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## API Endpoints
- `GET /api/health/`
- `GET /api/version/`
- `GET /api/schema/`
- `GET /api/docs/`
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/predict/`
- `POST /api/predict/explain/`
- `POST /api/predict/scenario/`
- `GET /api/history/`
- `POST /api/route/recommend/`
- `POST /api/signal/optimize/`
- `GET/POST /api/subscriptions/`
- `PATCH /api/subscriptions/{id}/`
- `GET/POST /api/incidents/`
- `PATCH /api/incidents/{id}/`
- `GET /api/analytics/`
- `GET /api/users/` (admin)
- `GET /api/reports/` (admin)
- `POST /api/reports/email/` (admin)
- `GET /api/alerts/`
- `POST /api/dataset/upload/`
- `GET /api/simulation/live/`
- `GET /api/simulation/heatmap/`
- `GET /api/powerbi/config/`
- `GET /api/analytics/export/`

Full API docs: `docs/API_DOCUMENTATION.md`

## Database Design
### Users
- `id`, `username`, `email`, `password`, `role`, `created_at`

### TrafficData
- `id`, `timestamp`, `weather`, `vehicle_count`, `avg_speed`, `congestion_level`

### PredictionHistory
- `id`, `user`, `hour`, `weather`, `vehicle_count`, `avg_speed`, `day_type`, `road_condition`, `prediction`, `confidence`, `estimated_delay`, `ai_insight`, `created_at`

## Security
- JWT auth with bearer tokens
- Hashed passwords via Django auth
- Environment-based config
- CORS configuration
- Input validation via DRF serializers
- HTTPS-ready proxy configuration
- Controlled pagination defaults to reduce large payload risk

## Deployment
Follow `docs/DEPLOYMENT_GUIDE.md`.

## Seed and Test
```bash
cd backend
set USE_SQLITE=True
python manage.py migrate
python manage.py seed_traffic_data --rows 150
python manage.py test
python manage.py runserver
```

Celery worker (for background report emails):
```bash
cd backend
celery -A traffic_backend worker -l info
```

Celery beat (for weekly scheduled reports):
```bash
cd backend
celery -A traffic_backend beat -l info
```

```bash
cd frontend
npm install
npm run test
npm run build
```

## CI
- GitHub Actions workflow: `.github/workflows/ci.yml`
- Runs backend tests/migrations and frontend tests/build on push and PR.

## Frontend-Backend Integration Status
- Verified via end-to-end API checks:
  - register/login
  - route recommendation
  - signal optimization
  - scenario simulation
  - subscription creation
  - incident creation
  - alerts fetch

## Bonus AI Feature Roadmap
- OpenCV/YOLO vehicle detection microservice
- LSTM time-series forecasting for future horizon prediction
- Smart traffic signal optimization using reinforcement learning
- Streaming ingestion from IoT traffic sensors
