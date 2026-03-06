from django.db.models import Sum, F, ExpressionWrapper, DurationField
from django.db.models.functions import TruncDate
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import TimeEntry
from .serializers import TimeEntrySerializer


class TimeEntryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = TimeEntrySerializer

    def get_queryset(self):
        qs = TimeEntry.objects.filter(
            task__column__board__project__team__memberships__user=self.request.user
        ).distinct()
        task_id = self.request.query_params.get("task")
        if task_id:
            qs = qs.filter(task_id=task_id)
        user_id = self.request.query_params.get("user")
        if user_id:
            qs = qs.filter(user_id=user_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["get"])
    def report(self, request):
        qs = self.get_queryset().filter(ended_at__isnull=False)
        report = (
            qs.annotate(date=TruncDate("started_at"))
            .values("date", "user__display_name", "task__title")
            .annotate(
                total_duration=Sum(
                    ExpressionWrapper(
                        F("ended_at") - F("started_at"),
                        output_field=DurationField(),
                    )
                )
            )
            .order_by("date")
        )
        results = [
            {
                "date": str(r["date"]),
                "user": r["user__display_name"],
                "task": r["task__title"],
                "total_seconds": r["total_duration"].total_seconds() if r["total_duration"] else 0,
            }
            for r in report
        ]
        return Response(results)
