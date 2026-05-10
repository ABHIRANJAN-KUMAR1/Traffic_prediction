# Power BI Integration

## Recommended Reports
- Traffic congestion trends
- Peak traffic hours
- Area-wise traffic comparison
- Vehicle density analysis
- Prediction accuracy trend
- Weather vs traffic impact
- KPI cards (total predictions, avg confidence, high congestion ratio)

## Data Source
Use one of:
- Exported PostgreSQL views
- CSV extracts from `PredictionHistory`
- Direct API ingestion from `/api/analytics/`

## Frontend Embedding
1. Publish Power BI report.
2. Generate embed URL.
3. Save to backend env:
   - `POWER_BI_EMBED_URL`
   - `POWER_BI_REPORT_ID`
   - `POWER_BI_GROUP_ID`
4. Frontend `AnalyticsPage` loads URL from `/api/powerbi/config/`.

## Enterprise Note
For secure embedding in production, use Azure AD + Power BI Embedded token flow.
