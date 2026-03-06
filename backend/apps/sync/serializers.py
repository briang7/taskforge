from rest_framework import serializers
from .models import SyncLog


class SyncLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SyncLog
        fields = [
            "id", "user", "entity_type", "entity_id", "field_name",
            "old_value", "new_value", "base_version",
            "client_timestamp", "server_timestamp", "status",
        ]
        read_only_fields = ["id", "user", "server_timestamp", "status"]


class PushChangeSerializer(serializers.Serializer):
    entity_type = serializers.CharField()
    entity_id = serializers.IntegerField()
    action = serializers.ChoiceField(choices=["create", "update", "delete"])
    field = serializers.CharField(required=False, allow_blank=True)
    value = serializers.CharField(required=False, allow_blank=True)
    base_version = serializers.IntegerField()
    timestamp = serializers.FloatField()
