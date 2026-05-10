# Deployment Guide

## Backend on Render
1. Create a new Web Service in Render.
2. Root directory: `backend`
3. Build command:
   - `pip install -r requirements.txt && python manage.py migrate`
4. Start command:
   - `gunicorn traffic_backend.wsgi:application --bind 0.0.0.0:$PORT`
5. Add environment variables from `backend/.env.example`.
6. Set `DEBUG=False`, add Render URL to `ALLOWED_HOSTS`.
7. Health check URL:
   - `/api/health/`
8. For async email/report jobs, provision Redis and run Celery worker:
   - `celery -A traffic_backend worker -l info`
9. Enable periodic jobs with Celery Beat:
   - `celery -A traffic_backend beat -l info`

## Frontend on Vercel
1. Import Git repository into Vercel.
2. Root directory: `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables from `frontend/.env.example`.
6. Set `VITE_API_BASE_URL` to Render backend URL + `/api`.

## PostgreSQL Cloud
1. Provision PostgreSQL in Render/Neon/Supabase.
2. Put DB connection values in backend env vars.
3. Run migrations:
   - `python manage.py migrate`

## Production Hardening
- Use HTTPS-only endpoints.
- Rotate `SECRET_KEY`.
- Enable strict CORS in production.
- Use a managed object storage for media in production.
- Configure SMTP provider and update `EMAIL_BACKEND` + `DEFAULT_FROM_EMAIL`.
- Keep Celery broker and backend on managed Redis (Render/Upstash/Redis Cloud).

## CI/CD
GitHub Actions workflow is included at:
- `.github/workflows/ci.yml`

It validates:
- backend migrate + tests
- frontend tests + production build
