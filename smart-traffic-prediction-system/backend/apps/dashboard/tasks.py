from celery import shared_task
from django.contrib.auth import get_user_model
from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Avg, Count

from apps.prediction.models import PredictionHistory


@shared_task
def send_weekly_traffic_report_email(recipient_email: str) -> dict:
    total = PredictionHistory.objects.count()
    avg_confidence = PredictionHistory.objects.aggregate(v=Avg("confidence"))["v"] or 0
    high_count = PredictionHistory.objects.filter(prediction="high").count()
    congestion_distribution = list(
        PredictionHistory.objects.values("prediction").annotate(total=Count("id")).order_by("-total")
    )

    body = (
        "Smart Traffic Weekly Report\n\n"
        f"Total Predictions: {total}\n"
        f"Average Confidence: {avg_confidence:.2f}%\n"
        f"High Congestion Cases: {high_count}\n"
        f"Distribution: {congestion_distribution}\n"
    )

    send_mail(
        subject="Smart Traffic Weekly Report",
        message=body,
        from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "traffic-ai@example.com"),
        recipient_list=[recipient_email],
        fail_silently=False,
    )

    return {"recipient": recipient_email, "total_predictions": total}


@shared_task
def send_weekly_reports_to_admins() -> dict:
    User = get_user_model()
    admins = User.objects.filter(role="admin").exclude(email="").values_list("email", flat=True)
    sent = 0
    for email in admins:
        send_weekly_traffic_report_email.delay(email)
        sent += 1
    return {"queued_reports": sent}
