from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from apps.projects.models import Column
from .models import Task, Label, Subtask, Comment, Attachment
from .serializers import (
    TaskSerializer, TaskMoveSerializer, LabelSerializer,
    SubtaskSerializer, CommentSerializer, AttachmentSerializer,
)
from .filters import TaskFilter


class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = TaskSerializer
    filterset_class = TaskFilter

    def get_queryset(self):
        return Task.objects.filter(
            column__board__project__team__memberships__user=self.request.user
        ).select_related("assignee", "column").prefetch_related(
            "labels", "subtasks",
        ).distinct()

    def perform_create(self, serializer):
        column = Column.objects.get(pk=self.request.data.get("column"))
        position = column.tasks.count()
        serializer.save(reporter=self.request.user, position=position)

    @action(detail=True, methods=["post"])
    def move(self, request, pk=None):
        task = self.get_object()
        ser = TaskMoveSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        task.column_id = ser.validated_data["column_id"]
        task.position = ser.validated_data["position"]
        task.version += 1
        task.save()
        return Response(TaskSerializer(task).data)


class LabelViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = LabelSerializer

    def get_queryset(self):
        return Label.objects.filter(
            project__team__memberships__user=self.request.user
        ).distinct()


class SubtaskViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SubtaskSerializer

    def get_queryset(self):
        return Subtask.objects.filter(task_id=self.kwargs["task_pk"])

    def perform_create(self, serializer):
        task = Task.objects.get(pk=self.kwargs["task_pk"])
        position = task.subtasks.count()
        serializer.save(task=task, position=position)


class CommentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CommentSerializer

    def get_queryset(self):
        return Comment.objects.filter(task_id=self.kwargs["task_pk"])

    def perform_create(self, serializer):
        task = Task.objects.get(pk=self.kwargs["task_pk"])
        serializer.save(task=task, author=self.request.user)


class AttachmentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AttachmentSerializer

    def get_queryset(self):
        return Attachment.objects.filter(task_id=self.kwargs["task_pk"])

    def perform_create(self, serializer):
        task = Task.objects.get(pk=self.kwargs["task_pk"])
        serializer.save(task=task, uploaded_by=self.request.user)
