from datetime import datetime, timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.tasks.models import Task
from .models import SyncLog
from .serializers import PushChangeSerializer, SyncLogSerializer


class SyncPushView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        changes = request.data.get("changes", [])
        applied = []
        conflicts = []

        for change_data in changes:
            ser = PushChangeSerializer(data=change_data)
            if not ser.is_valid():
                continue

            data = ser.validated_data
            client_ts = datetime.fromtimestamp(data["timestamp"] / 1000, tz=timezone.utc)

            if data["entity_type"] == "tasks" and data["action"] == "update":
                try:
                    task = Task.objects.get(pk=data["entity_id"])
                except Task.DoesNotExist:
                    continue

                if task.version == data["base_version"]:
                    # No conflict, apply directly
                    field = data.get("field", "")
                    if field and hasattr(task, field):
                        old_val = str(getattr(task, field))
                        setattr(task, field, data.get("value", ""))
                        task.version += 1
                        task.save()

                        log = SyncLog.objects.create(
                            user=request.user,
                            entity_type=data["entity_type"],
                            entity_id=data["entity_id"],
                            field_name=field,
                            old_value=old_val,
                            new_value=data.get("value", ""),
                            base_version=data["base_version"],
                            client_timestamp=client_ts,
                            status=SyncLog.Status.APPLIED,
                        )
                        applied.append(change_data.get("id", log.id))
                else:
                    # Version mismatch — check field-level
                    field = data.get("field", "")
                    log = SyncLog.objects.create(
                        user=request.user,
                        entity_type=data["entity_type"],
                        entity_id=data["entity_id"],
                        field_name=field,
                        old_value="",
                        new_value=data.get("value", ""),
                        base_version=data["base_version"],
                        client_timestamp=client_ts,
                        status=SyncLog.Status.CONFLICTED,
                    )
                    conflicts.append({
                        "id": log.id,
                        "entity_type": data["entity_type"],
                        "entity_id": data["entity_id"],
                        "field": field,
                        "your_value": data.get("value", ""),
                        "server_version": task.version,
                    })

        return Response({"applied": applied, "conflicts": conflicts})


class SyncPullView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        since = request.query_params.get("since", "1970-01-01T00:00:00Z")
        logs = SyncLog.objects.filter(
            server_timestamp__gt=since,
            status=SyncLog.Status.APPLIED,
        ).order_by("server_timestamp")[:500]
        return Response(SyncLogSerializer(logs, many=True).data)


class SyncConflictResolveView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            log = SyncLog.objects.get(pk=pk, user=request.user)
        except SyncLog.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        resolution = request.data.get("resolution")  # "mine" or "theirs"
        if resolution == "mine":
            # Apply the user's value
            if log.entity_type == "tasks":
                try:
                    task = Task.objects.get(pk=log.entity_id)
                    if hasattr(task, log.field_name):
                        setattr(task, log.field_name, log.new_value)
                        task.version += 1
                        task.save()
                except Task.DoesNotExist:
                    pass
            log.status = SyncLog.Status.APPLIED
        else:
            log.status = SyncLog.Status.REJECTED

        log.save()
        return Response(SyncLogSerializer(log).data)
