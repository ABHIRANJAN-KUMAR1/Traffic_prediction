from django.urls import path
from .views import (
    AlertSubscriptionToggleView,
    AlertSubscriptionView,
    DatasetUploadView,
    IncidentListCreateView,
    IncidentUpdateStatusView,
    PredictTrafficView,
    PredictionExplainabilityView,
    PredictionHistoryView,
    RouteRecommendationView,
    ScenarioSimulatorView,
    SignalOptimizationView,
    V2XFeedView,
    WeatherSyncView,
)

urlpatterns = [
    path("predict/", PredictTrafficView.as_view(), name="predict"),
    path("predict/explain/", PredictionExplainabilityView.as_view(), name="predict-explain"),
    path("predict/scenario/", ScenarioSimulatorView.as_view(), name="predict-scenario"),
    path("weather/sync/", WeatherSyncView.as_view(), name="weather-sync"),
    path("v2x/feed/", V2XFeedView.as_view(), name="v2x-feed"),
    path("history/", PredictionHistoryView.as_view(), name="history"),
    path("route/recommend/", RouteRecommendationView.as_view(), name="route-recommend"),
    path("signal/optimize/", SignalOptimizationView.as_view(), name="signal-optimize"),
    path("incidents/", IncidentListCreateView.as_view(), name="incident-list-create"),
    path("incidents/<int:incident_id>/", IncidentUpdateStatusView.as_view(), name="incident-update"),
    path("subscriptions/", AlertSubscriptionView.as_view(), name="subscriptions"),
    path("subscriptions/<int:subscription_id>/", AlertSubscriptionToggleView.as_view(), name="subscription-toggle"),
    path("dataset/upload/", DatasetUploadView.as_view(), name="dataset-upload"),
]
