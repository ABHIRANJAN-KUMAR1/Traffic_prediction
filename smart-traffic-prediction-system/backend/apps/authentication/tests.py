from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AuthApiTests(APITestCase):
    def test_user_can_register_and_login(self):
        register_payload = {
            "username": "tester",
            "email": "tester@example.com",
            "password": "StrongPass123",
            "role": "user",
        }
        register = self.client.post(reverse("register"), register_payload, format="json")
        self.assertEqual(register.status_code, status.HTTP_201_CREATED)

        login = self.client.post(
            reverse("login"),
            {"username": "tester", "password": "StrongPass123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("access", login.data)
