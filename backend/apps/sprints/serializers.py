from rest_framework import serializers
from .models import Sprint, SprintTask, BurndownSnapshot, Retrospective


class SprintSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()
    total_points = serializers.SerializerMethodField()
    completed_points = serializers.SerializerMethodField()

    class Meta:
        model = Sprint
        fields = [
            "id", "project", "name", "goal", "start_date", "end_date",
            "status", "task_count", "total_points", "completed_points",
        ]
        read_only_fields = ["id"]

    def get_task_count(self, obj):
        return obj.sprint_tasks.count()

    def get_total_points(self, obj):
        return sum(
            st.task.story_points or 0
            for st in obj.sprint_tasks.select_related("task").all()
        )

    def get_completed_points(self, obj):
        return sum(
            st.task.story_points or 0
            for st in obj.sprint_tasks.select_related("task").all()
            if st.task.column.name in ("Done", "Completed")
        )


class SprintTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = SprintTask
        fields = ["id", "sprint", "task", "added_at"]
        read_only_fields = ["id", "added_at"]


class BurndownSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = BurndownSnapshot
        fields = ["id", "sprint", "date", "total_points", "completed_points"]
        read_only_fields = ["id"]


class RetrospectiveSerializer(serializers.ModelSerializer):
    class Meta:
        model = Retrospective
        fields = ["id", "sprint", "went_well", "to_improve", "action_items"]
        read_only_fields = ["id", "sprint"]
