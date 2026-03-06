from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from .models import Task, Label, Subtask, Comment, Attachment


class LabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Label
        fields = ["id", "project", "name", "color"]
        read_only_fields = ["id"]


class SubtaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ["id", "task", "title", "completed", "position"]
        read_only_fields = ["id", "task"]


class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ["id", "task", "author", "body", "created_at"]
        read_only_fields = ["id", "task", "author", "created_at"]


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        fields = ["id", "task", "uploaded_by", "file_url", "filename", "created_at"]
        read_only_fields = ["id", "task", "uploaded_by", "created_at"]


class TaskSerializer(serializers.ModelSerializer):
    subtasks = SubtaskSerializer(many=True, read_only=True)
    labels = LabelSerializer(many=True, read_only=True)
    assignee = UserSerializer(read_only=True)
    assignee_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    label_ids = serializers.ListField(
        child=serializers.IntegerField(), write_only=True, required=False,
    )
    comments_count = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            "id", "column", "title", "description", "position",
            "assignee", "assignee_id", "reporter", "priority",
            "due_date", "story_points", "cover_image",
            "labels", "label_ids", "subtasks", "comments_count",
            "version", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "reporter", "version", "created_at", "updated_at"]

    def get_comments_count(self, obj):
        return obj.comments.count()

    def create(self, validated_data):
        label_ids = validated_data.pop("label_ids", [])
        assignee_id = validated_data.pop("assignee_id", None)
        if assignee_id:
            validated_data["assignee_id"] = assignee_id
        task = Task.objects.create(**validated_data)
        if label_ids:
            task.labels.set(label_ids)
        return task

    def update(self, instance, validated_data):
        label_ids = validated_data.pop("label_ids", None)
        assignee_id = validated_data.pop("assignee_id", None)
        if assignee_id is not None:
            validated_data["assignee_id"] = assignee_id if assignee_id else None
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.version += 1
        instance.save()
        if label_ids is not None:
            instance.labels.set(label_ids)
        return instance


class TaskMoveSerializer(serializers.Serializer):
    column_id = serializers.IntegerField()
    position = serializers.FloatField()
