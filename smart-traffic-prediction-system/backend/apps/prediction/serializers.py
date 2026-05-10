from rest_framework import serializers
from .models import AlertSubscription, IncidentReport, PredictionHistory, TrafficData


class PredictionInputSerializer(serializers.Serializer):
    hour = serializers.IntegerField(min_value=0, max_value=23)
    weather = serializers.ChoiceField(choices=["sunny", "rainy", "cloudy", "foggy", "stormy"])
    vehicle_count = serializers.IntegerField(min_value=0)
    avg_speed = serializers.FloatField(min_value=0.0)
    day_type = serializers.ChoiceField(choices=["weekday", "weekend"])
    road_condition = serializers.ChoiceField(choices=["normal", "wet", "construction"], required=False, default="normal")


class PredictionHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PredictionHistory
        fields = "__all__"
        read_only_fields = ("id", "user", "prediction", "confidence", "estimated_delay", "co2_emission_kg", "is_anomaly", "ai_insight", "created_at")


class TrafficDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrafficData
        fields = "__all__"


class RouteRecommendationSerializer(serializers.Serializer):
    source = serializers.CharField(max_length=120)
    destination = serializers.CharField(max_length=120)
    current_hour = serializers.IntegerField(min_value=0, max_value=23, required=False, default=8)
    weather = serializers.ChoiceField(choices=["sunny", "rainy", "cloudy", "foggy", "stormy"], required=False, default="sunny")


class SignalOptimizationSerializer(serializers.Serializer):
    junction = serializers.CharField(max_length=120)
    vehicle_count = serializers.IntegerField(min_value=0)
    avg_speed = serializers.FloatField(min_value=0.0)
    emergency_lane_enabled = serializers.BooleanField(required=False, default=False)


class IncidentReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = IncidentReport
        fields = "__all__"
        read_only_fields = ("id", "created_by", "created_at")


class AlertSubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlertSubscription
        fields = "__all__"
        read_only_fields = ("id", "user", "created_at")
