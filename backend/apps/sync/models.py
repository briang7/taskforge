from django.db import models
from apps.accounts.models import User


class SyncLog(models.Model):
    class Status(models.TextChoices):
        APPLIED = "applied"
        CONFLICTED = "conflicted"
        REJECTED = "rejected"

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    entity_type = models.CharField(max_length=50)
    entity_id = models.IntegerField()
    field_name = models.CharField(max_length=100)
    old_value = models.TextField(blank=True)
    new_value = models.TextField(blank=True)
    base_version = models.IntegerField()
    client_timestamp = models.DateTimeField()
    server_timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.APPLIED)

    class Meta:
        ordering = ["-server_timestamp"]
