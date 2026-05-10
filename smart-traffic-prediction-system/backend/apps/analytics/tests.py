from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from apps.prediction.models import PredictionHistory


class AnalyticsApiTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            username="ana",
            email="ana@example.com",
            password="StrongPass123",
            role="user",
        )
        PredictionHistory.objects.create(
            user=self.user,
            hour=8,
            weather="sunny",
            vehicle_count=100,
            avg_speed=35,
            day_type="weekday",
            road_condition="normal",
            prediction="medium",
            confidence=81.0,
            estimated_delay=12,
            ai_insight="test insight",
        )
        token = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token.access_token}")

    def test_analytics_endpoint(self):
        response = self.client.get(reverse("analytics-overview"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("total_predictions", response.data)

    def test_analytics_export_endpoint(self):
        response = self.client.get(reverse("analytics-export"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response["Content-Type"], "text/csv")
