import random
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.prediction.models import PredictionHistory


class Command(BaseCommand):
    help = "Seed realistic prediction history data for dashboards and analytics."

    def add_arguments(self, parser):
        parser.add_argument("--rows", type=int, default=120)

    def handle(self, *args, **options):
        rows = options["rows"]
        User = get_user_model()
        user, _ = User.objects.get_or_create(
            username="demo_admin",
            defaults={"email": "admin@example.com", "role": "admin"},
        )
        if not user.check_password("Admin@123"):
            user.set_password("Admin@123")
            user.save()

        choices = ["low", "medium", "high"]
        weather_types = ["sunny", "cloudy", "rainy", "foggy", "stormy"]
        day_types = ["weekday", "weekend"]
        roads = ["normal", "wet", "construction"]

        created = 0
        for _ in range(rows):
            vehicle_count = random.randint(20, 260)
            avg_speed = round(random.uniform(12, 75), 2)
            prediction = random.choices(choices, weights=[4, 4, 2])[0]
            confidence = round(random.uniform(68, 96), 2)
            delay = 5 if prediction == "low" else 11 if prediction == "medium" else 19
            insight = (
                f"AI forecast indicates {prediction} congestion with {confidence}% confidence "
                f"for approximately {vehicle_count} vehicles."
            )
            PredictionHistory.objects.create(
                user=user,
                hour=random.randint(0, 23),
                weather=random.choice(weather_types),
                vehicle_count=vehicle_count,
                avg_speed=avg_speed,
                day_type=random.choice(day_types),
                road_condition=random.choice(roads),
                prediction=prediction,
                confidence=confidence,
                estimated_delay=delay,
                ai_insight=insight,
            )
            created += 1

        self.stdout.write(self.style.SUCCESS(f"Created {created} prediction rows."))
