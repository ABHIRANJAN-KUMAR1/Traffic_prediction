from django.urls import path
from .views import AnalyticsExportCsvView, AnalyticsOverviewView

urlpatterns = [
    path("analytics/", AnalyticsOverviewView.as_view(), name="analytics-overview"),
    path("analytics/export/", AnalyticsExportCsvView.as_view(), name="analytics-export"),
]
