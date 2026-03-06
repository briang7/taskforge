from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Project, Board, Column
from .serializers import ProjectSerializer, BoardSerializer, ColumnSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ProjectSerializer

    def get_queryset(self):
        return Project.objects.filter(
            team__memberships__user=self.request.user
        ).distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class BoardViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = BoardSerializer

    def get_queryset(self):
        return Board.objects.filter(
            project_id=self.kwargs["project_pk"],
            project__team__memberships__user=self.request.user,
        ).distinct()

    def perform_create(self, serializer):
        project = Project.objects.get(pk=self.kwargs["project_pk"])
        position = project.boards.count()
        serializer.save(project=project, position=position)


class ColumnViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ColumnSerializer

    def get_queryset(self):
        return Column.objects.filter(
            board_id=self.kwargs["board_pk"],
            board__project__team__memberships__user=self.request.user,
        ).distinct()

    def perform_create(self, serializer):
        board = Board.objects.get(pk=self.kwargs["board_pk"])
        position = board.columns.count()
        serializer.save(board=board, position=position)
