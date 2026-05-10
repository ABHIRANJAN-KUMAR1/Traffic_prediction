from django.db.models import Q
from rest_framework import status
from rest_framework.generics import ListAPIView, ListCreateAPIView
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AlertSubscription, IncidentReport, PredictionHistory
from .serializers import (
    AlertSubscriptionSerializer,
    IncidentReportSerializer,
    PredictionHistorySerializer,
    PredictionInputSerializer,
    RouteRecommendationSerializer,
    SignalOptimizationSerializer,
)
from .services import explain_prediction, run_prediction


class PredictTrafficView(APIView):
    def post(self, request):
        serializer = PredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data
        result = run_prediction(payload)

        history = PredictionHistory.objects.create(
            user=request.user,
            **payload,
            **result,
        )
        return Response(
            {
                "message": "Prediction generated successfully",
                "result": {
                    "id": history.id,
                    **result,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class PredictionHistoryView(ListAPIView):
    serializer_class = PredictionHistorySerializer

    def get_queryset(self):
        user = self.request.user
        queryset = PredictionHistory.objects.select_related("user")
        if user.role != "admin":
            queryset = queryset.filter(user=user)

        q = self.request.query_params.get("q")
        prediction = self.request.query_params.get("prediction")
        weather = self.request.query_params.get("weather")
        day_type = self.request.query_params.get("day_type")

        if q:
            queryset = queryset.filter(
                Q(user__username__icontains=q)
                | Q(weather__icontains=q)
                | Q(prediction__icontains=q)
                | Q(ai_insight__icontains=q)
            )
        if prediction:
            queryset = queryset.filter(prediction=prediction)
        if weather:
            queryset = queryset.filter(weather=weather)
        if day_type:
            queryset = queryset.filter(day_type=day_type)
        return queryset


class DatasetUploadView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request):
        try:
            import pandas as pd
        except ImportError:
            return Response({"error": "Pandas is required for dataset upload"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        upload = request.FILES.get("file")
        if not upload:
            return Response({"error": "CSV file is required"}, status=status.HTTP_400_BAD_REQUEST)
        df = pd.read_csv(upload)
        required_columns = {"hour", "weather", "vehicle_count", "avg_speed", "day_type", "congestion_level"}
        if not required_columns.issubset(df.columns):
            return Response({"error": "CSV does not contain required columns"}, status=status.HTTP_400_BAD_REQUEST)
        from django.conf import settings
        import os
        target_path = os.path.join(settings.BASE_DIR, "ml_model", "dataset", "uploaded_traffic.csv")
        df.to_csv(target_path, index=False)
        return Response({"message": "Dataset uploaded", "rows": len(df), "path": "ml_model/dataset/uploaded_traffic.csv"})


class PredictionExplainabilityView(APIView):
    def post(self, request):
        serializer = PredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        explanation = explain_prediction(serializer.validated_data)
        return Response(
            {
                "message": "Explainability generated successfully",
                "explanation": explanation,
            }
        )


class RouteRecommendationView(APIView):
    def post(self, request):
        serializer = RouteRecommendationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        weather_penalty = 10 if data["weather"] in {"rainy", "stormy", "foggy"} else 3
        base_routes = [
            {"route": "Route A", "distance_km": 12.5, "base_eta": 24},
            {"route": "Route B", "distance_km": 14.1, "base_eta": 21},
            {"route": "Route C", "distance_km": 11.8, "base_eta": 27},
        ]
        recommendations = []
        for idx, item in enumerate(base_routes):
            congestion_score = min(100, 35 + weather_penalty + idx * 8 + abs(12 - data["current_hour"]) * 1.3)
            eta = int(item["base_eta"] + congestion_score * 0.12)
            recommendations.append(
                {
                    "route": item["route"],
                    "distance_km": item["distance_km"],
                    "eta_minutes": eta,
                    "congestion_score": round(congestion_score, 1),
                }
            )
        recommendations.sort(key=lambda x: x["eta_minutes"])
        
        # Emergency Green-Wave Priority (Mocked)
        priority_route = None
        if request.data.get("emergency_priority"):
            priority_route = {
                "route": "EMERGENCY PRIORITY PATH",
                "eta_minutes": int(recommendations[0]["eta_minutes"] * 0.6),
                "is_priority": True,
                "note": "Signal preemption active"
            }

        # Public Transit Integration (Mocked)
        transit_options = [
            {"type": "Metro", "eta_minutes": 25, "carbon_saving_kg": 2.4, "status": "On Time"},
            {"type": "Bus", "eta_minutes": 45, "carbon_saving_kg": 1.8, "status": "Delayed"},
        ]
        
        return Response({
            "source": data["source"], 
            "destination": data["destination"], 
            "routes": recommendations,
            "priority_route": priority_route,
            "transit_options": transit_options
        })


class SignalOptimizationView(APIView):
    def post(self, request):
        serializer = SignalOptimizationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data

        baseline_green = 35
        adaptive_green = min(
            120,
            max(25, int(20 + payload["vehicle_count"] * 0.2 + max(0, 40 - payload["avg_speed"]) * 0.5)),
        )
        if payload["emergency_lane_enabled"]:
            adaptive_green += 8
        delay_reduction = max(0, int((adaptive_green - baseline_green) * 0.6))

        return Response(
            {
                "junction": payload["junction"],
                "recommended_green_seconds": adaptive_green,
                "baseline_green_seconds": baseline_green,
                "estimated_delay_reduction_seconds": delay_reduction,
                "confidence": round(min(95, 70 + payload["vehicle_count"] * 0.04), 2),
            }
        )


class IncidentListCreateView(ListCreateAPIView):
    serializer_class = IncidentReportSerializer

    def get_queryset(self):
        queryset = IncidentReport.objects.select_related("created_by")
        city = self.request.query_params.get("city")
        zone = self.request.query_params.get("zone")
        active = self.request.query_params.get("active")
        if city:
            queryset = queryset.filter(city__iexact=city)
        if zone:
            queryset = queryset.filter(zone__iexact=zone)
        if active in {"true", "false"}:
            queryset = queryset.filter(is_active=(active == "true"))
        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class IncidentUpdateStatusView(APIView):
    def patch(self, request, incident_id: int):
        incident = IncidentReport.objects.filter(id=incident_id).first()
        if not incident:
            return Response({"error": "Incident not found"}, status=status.HTTP_404_NOT_FOUND)
        incident.is_active = bool(request.data.get("is_active", incident.is_active))
        if "expected_clearance_minutes" in request.data:
            incident.expected_clearance_minutes = int(request.data["expected_clearance_minutes"])
        incident.save()
        return Response(IncidentReportSerializer(incident).data)


class AlertSubscriptionView(ListCreateAPIView):
    serializer_class = AlertSubscriptionSerializer

    def get_queryset(self):
        return AlertSubscription.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AlertSubscriptionToggleView(APIView):
    def patch(self, request, subscription_id: int):
        subscription = AlertSubscription.objects.filter(id=subscription_id, user=request.user).first()
        if not subscription:
            return Response({"error": "Subscription not found"}, status=status.HTTP_404_NOT_FOUND)
        subscription.is_active = bool(request.data.get("is_active", subscription.is_active))
        subscription.save()
        return Response(AlertSubscriptionSerializer(subscription).data)


class ScenarioSimulatorView(APIView):
    def post(self, request):
        serializer = PredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        simulated = run_prediction(serializer.validated_data)
        return Response({"scenario_result": simulated})


class WeatherSyncView(APIView):
    def get(self, request):
        city = request.query_params.get("city", "Hyderabad")
        from .services import get_weather_forecast
        return Response(get_weather_forecast(city))


class V2XFeedView(APIView):
    def get(self, request):
        from .services import get_v2x_feed
        return Response(get_v2x_feed())
