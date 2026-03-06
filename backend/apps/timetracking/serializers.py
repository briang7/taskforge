from rest_framework import serializers
from .models import TimeEntry


class TimeEntrySerializer(serializers.ModelSerializer):
    duration_seconds = serializers.ReadOnlyField()

    class Meta:
        model = TimeEntry
        fields = [
            "id", "task", "user", "started_at", "ended_at",
            "description", "duration_seconds",
        ]
        read_only_fields = ["id", "user"]
