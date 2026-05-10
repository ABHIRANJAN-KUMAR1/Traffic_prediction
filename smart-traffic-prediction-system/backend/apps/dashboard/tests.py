from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from apps.prediction.models import PredictionHistory


class DashboardApiTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.admin = User.objects.create_user(
            username="admin_test",
            email="admin@test.com",
            password="StrongPass123",
            role="admin",
        )
        PredictionHistory.objects.create(
            user=self.admin,
            hour=9,
            weather="rainy",
            vehicle_count=180,
            avg_speed=22,
            day_type="weekday",
            road_condition="wet",
            prediction="high",
            confidence=88.5,
            estimated_delay=20,
            ai_insight="High congestion expected",
        )
        token = RefreshToken.for_user(self.admin)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token.access_token}")

    def test_admin_can_access_users_and_reports(self):
        users_response = self.client.get(reverse("users-list"))
        reports_response = self.client.get(reverse("reports"))
        self.assertEqual(users_response.status_code, status.HTTP_200_OK)
        self.assertEqual(reports_response.status_code, status.HTTP_200_OK)

    def test_alerts_endpoint(self):
        response = self.client.get(reverse("traffic-alerts"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("alerts", response.data)
