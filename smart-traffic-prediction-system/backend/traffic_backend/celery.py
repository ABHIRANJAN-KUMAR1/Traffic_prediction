import os

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "traffic_backend.settings")

app = Celery("traffic_backend")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
