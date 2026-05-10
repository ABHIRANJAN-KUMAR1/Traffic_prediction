from django.conf import settings
from django.db import models


class TrafficData(models.Model):
    class WeatherType(models.TextChoices):
        SUNNY = "sunny", "Sunny"
        RAINY = "rainy", "Rainy"
        CLOUDY = "cloudy", "Cloudy"
        FOGGY = "foggy", "Foggy"
        STORMY = "stormy", "Stormy"

    class CongestionLevel(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"

    timestamp = models.DateTimeField(auto_now_add=True)
    weather = models.CharField(max_length=20, choices=WeatherType.choices)
    vehicle_count = models.PositiveIntegerField()
    avg_speed = models.FloatField()
    congestion_level = models.CharField(max_length=20, choices=CongestionLevel.choices)
    typical_vehicle_count = models.PositiveIntegerField(default=100)

    def __str__(self) -> str:
        return f"{self.timestamp} - {self.congestion_level}"


class PredictionHistory(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="predictions")
    hour = models.PositiveSmallIntegerField()
    weather = models.CharField(max_length=20)
    vehicle_count = models.PositiveIntegerField()
    avg_speed = models.FloatField()
    day_type = models.CharField(max_length=20)
    road_condition = models.CharField(max_length=20, default="normal")
    prediction = models.CharField(max_length=20)
    confidence = models.FloatField()
    estimated_delay = models.PositiveIntegerField(default=0)
    co2_emission_kg = models.FloatField(default=0.0)
    is_anomaly = models.BooleanField(default=False)
    suggested_toll_usd = models.FloatField(default=0.0)
    suggested_speed_kmh = models.PositiveIntegerField(default=60)
    ai_insight = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user.username} - {self.prediction} ({self.confidence:.2f})"


class IncidentReport(models.Model):
    class Severity(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"
        CRITICAL = "critical", "Critical"

    class IncidentType(models.TextChoices):
        ACCIDENT = "accident", "Accident"
        ROADWORK = "roadwork", "Roadwork"
        CLOSURE = "closure", "Closure"
        EVENT = "event", "Event"

    city = models.CharField(max_length=60, default="default-city")
    zone = models.CharField(max_length=60, default="central")
    title = models.CharField(max_length=120)
    incident_type = models.CharField(max_length=30, choices=IncidentType.choices)
    severity = models.CharField(max_length=20, choices=Severity.choices)
    expected_clearance_minutes = models.PositiveIntegerField(default=30)
    latitude = models.FloatField(default=17.385)
    longitude = models.FloatField(default=78.4867)
    is_verified = models.BooleanField(default=False)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="incidents")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.incident_type} - {self.severity}"

    class Meta:
        ordering = ["-created_at"]


class GeofenceZone(models.Model):
    name = models.CharField(max_length=50)
    latitude = models.FloatField()
    longitude = models.FloatField()
    radius_meters = models.PositiveIntegerField(default=1000)
    is_active = models.BooleanField(default=True)
    alert_message = models.CharField(max_length=200)

    def __str__(self) -> str:
        return self.name


class TickerMessage(models.Model):
    content = models.CharField(max_length=255)
    priority = models.CharField(max_length=20, default="normal")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.content


class AlertSubscription(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="alert_subscriptions")
    city = models.CharField(max_length=60, default="default-city")
    zone = models.CharField(max_length=60)
    threshold = models.CharField(max_length=20, default="high")
    channel = models.CharField(max_length=20, default="email")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "city", "zone", "channel")
        ordering = ["-created_at"]
