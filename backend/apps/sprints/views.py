from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Sprint, SprintTask, BurndownSnapshot, Retrospective
from .serializers import (
    SprintSerializer, SprintTaskSerializer,
    BurndownSnapshotSerializer, RetrospectiveSerializer,
)


class SprintViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SprintSerializer

    def get_queryset(self):
        return Sprint.objects.filter(
            project__team__memberships__user=self.request.user
        ).distinct()

    @action(detail=True, methods=["get", "post", "delete"])
    def tasks(self, request, pk=None):
        sprint = self.get_object()
        if request.method == "GET":
            qs = SprintTask.objects.filter(sprint=sprint)
            return Response(SprintTaskSerializer(qs, many=True).data)
        elif request.method == "POST":
            task_id = request.data.get("task_id")
            st, created = SprintTask.objects.get_or_create(sprint=sprint, task_id=task_id)
            return Response(
                SprintTaskSerializer(st).data,
                status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
            )
        elif request.method == "DELETE":
            task_id = request.data.get("task_id")
            SprintTask.objects.filter(sprint=sprint, task_id=task_id).delete()
            return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get"])
    def burndown(self, request, pk=None):
        sprint = self.get_object()
        snapshots = BurndownSnapshot.objects.filter(sprint=sprint).order_by("date")
        return Response(BurndownSnapshotSerializer(snapshots, many=True).data)

    @action(detail=True, methods=["get", "put"])
    def retrospective(self, request, pk=None):
        sprint = self.get_object()
        if request.method == "GET":
            retro, _ = Retrospective.objects.get_or_create(sprint=sprint)
            return Response(RetrospectiveSerializer(retro).data)
        else:
            retro, _ = Retrospective.objects.get_or_create(sprint=sprint)
            ser = RetrospectiveSerializer(retro, data=request.data, partial=True)
            ser.is_valid(raise_exception=True)
            ser.save()
            return Response(ser.data)
