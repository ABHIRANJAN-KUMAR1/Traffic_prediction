import os
import random
from datetime import datetime

from django.contrib.auth import get_user_model
from django.db.models import Count
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.generics import ListAPIView

from apps.prediction.models import PredictionHistory
from apps.prediction.models import AlertSubscription, IncidentReport
from apps.prediction.permissions import IsAdminRole
from apps.users.serializers import UserSerializer
from .tasks import send_weekly_traffic_report_email

User = get_user_model()


class UserListView(ListAPIView):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = UserSerializer

    def get_queryset(self):
        queryset = User.objects.all().order_by("-date_joined")
        q = self.request.query_params.get("q")
        role = self.request.query_params.get("role")
        if q:
            queryset = queryset.filter(username__icontains=q)
        if role:
            queryset = queryset.filter(role=role)
        return queryset


class ReportsView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        by_role = list(User.objects.values("role").annotate(total=Count("id")))
        by_prediction = list(PredictionHistory.objects.values("prediction").annotate(total=Count("id")))
        return Response(
            {
                "generated_at": datetime.utcnow().isoformat(),
                "user_distribution": by_role,
                "prediction_distribution": by_prediction,
            }
        )


class SimulationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        feed = []
        for i in range(10):
            vehicle_count = random.randint(30, 220)
            avg_speed = round(random.uniform(10, 70), 2)
            feed.append(
                {
                    "segment": f"Corridor-{i+1}",
                    "vehicle_count": vehicle_count,
                    "avg_speed": avg_speed,
                    "weather": random.choice(["sunny", "rainy", "cloudy", "foggy"]),
                    "timestamp": datetime.utcnow().isoformat(),
                }
            )
        return Response(feed)


class SimulationHeatmapView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        points = []
        base_lat = 17.385
        base_lng = 78.4867
        for idx in range(12):
            speed = round(random.uniform(12, 70), 2)
            density = random.randint(20, 230)
            intensity = "high" if speed < 25 or density > 170 else "medium" if speed < 45 else "low"
            points.append(
                {
                    "id": idx + 1,
                    "segment": f"Zone-{idx + 1}",
                    "lat": round(base_lat + random.uniform(-0.04, 0.04), 6),
                    "lng": round(base_lng + random.uniform(-0.05, 0.05), 6),
                    "speed": speed,
                    "density": density,
                    "intensity": intensity,
                }
            )
        return Response({"points": points})


class PowerBIConfigView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "embed_url": os.getenv("POWER_BI_EMBED_URL", ""),
                "report_id": os.getenv("POWER_BI_REPORT_ID", ""),
                "group_id": os.getenv("POWER_BI_GROUP_ID", ""),
            }
        )


class TrafficAlertsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = PredictionHistory.objects.all()
        if request.user.role != "admin":
            queryset = queryset.filter(user=request.user)

        high_risk = queryset.filter(prediction="high").order_by("-created_at")[:10]
        active_incidents = IncidentReport.objects.filter(is_verified=True).order_by("-created_at")[:5]
        subscriptions = AlertSubscription.objects.filter(user=request.user, is_active=True)
        subscribed_zones = {sub.zone.lower() for sub in subscriptions}
        alerts = []
        for item in high_risk:
            zone = random.choice(["central", "north", "east", "south", "west"])
            if subscribed_zones and zone.lower() not in subscribed_zones and request.user.role != "admin":
                continue
            alerts.append(
                {
                    "id": item.id,
                    "severity": "high",
                    "message": f"High congestion expected due to {item.weather} weather and {item.vehicle_count} vehicles.",
                    "estimated_delay": item.estimated_delay,
                    "zone": zone,
                    "created_at": item.created_at.isoformat(),
                }
            )
        for incident in active_incidents:
            alerts.append(
                {
                    "id": f"incident-{incident.id}",
                    "severity": incident.severity,
                    "zone": incident.zone,
                    "message": f"Incident reported: {incident.title} ({incident.incident_type})",
                    "estimated_delay": incident.expected_clearance_minutes,
                    "created_at": incident.created_at.isoformat(),
                }
            )
        return Response({"total_alerts": len(alerts), "alerts": alerts})


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "service": "smart-traffic-api"})


class VersionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"version": "1.0.0", "environment": "production-ready"})


class TriggerWeeklyReportEmailView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request):
        recipient = request.data.get("email")
        if not recipient:
            return Response({"error": "email is required"}, status=400)
        task = send_weekly_traffic_report_email.delay(recipient)
        return Response({"message": "Weekly report task queued", "task_id": task.id})
