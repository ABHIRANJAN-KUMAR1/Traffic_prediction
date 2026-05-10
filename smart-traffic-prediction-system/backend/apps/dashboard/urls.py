from django.urls import path
from .views import (
    PowerBIConfigView,
    ReportsView,
    SimulationView,
    SimulationHeatmapView,
    TrafficAlertsView,
    TriggerWeeklyReportEmailView,
    UserListView,
)

urlpatterns = [
    path("users/", UserListView.as_view(), name="users-list"),
    path("reports/", ReportsView.as_view(), name="reports"),
    path("reports/email/", TriggerWeeklyReportEmailView.as_view(), name="reports-email"),
    path("simulation/live/", SimulationView.as_view(), name="simulation-live"),
    path("simulation/heatmap/", SimulationHeatmapView.as_view(), name="simulation-heatmap"),
    path("alerts/", TrafficAlertsView.as_view(), name="traffic-alerts"),
    path("powerbi/config/", PowerBIConfigView.as_view(), name="powerbi-config"),
]
