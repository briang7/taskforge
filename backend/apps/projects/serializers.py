from rest_framework import serializers
from .models import Project, Board, Column


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "team", "name", "slug", "description", "created_by", "created_at"]
        read_only_fields = ["id", "slug", "created_by", "created_at"]


class BoardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Board
        fields = ["id", "project", "name", "position", "created_at"]
        read_only_fields = ["id", "project", "position", "created_at"]


class ColumnSerializer(serializers.ModelSerializer):
    class Meta:
        model = Column
        fields = ["id", "board", "name", "position", "wip_limit"]
        read_only_fields = ["id", "board", "position"]
