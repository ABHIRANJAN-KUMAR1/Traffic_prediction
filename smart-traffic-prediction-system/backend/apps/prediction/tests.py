from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()

class TrafficPredictionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="testuser", password="password123", email="test@example.com")
        self.client.force_authenticate(user=self.user)

    def test_predict_traffic_success(self):
        url = reverse("predict")
        data = {
            "hour": 9,
            "weather": "sunny",
            "vehicle_count": 150,
            "avg_speed": 25,
            "day_type": "weekday"
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("prediction", response.data["result"])
        self.assertIn("suggested_speed_kmh", response.data["result"])

    def test_weather_sync_mock(self):
        url = reverse("weather-sync")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("condition", response.data)
        self.assertIn("temperature", response.data)
