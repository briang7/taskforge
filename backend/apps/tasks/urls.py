from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"tasks", views.TaskViewSet, basename="task")
router.register(r"labels", views.LabelViewSet, basename="label")

urlpatterns = [
    path("", include(router.urls)),
    path(
        "tasks/<int:task_pk>/subtasks/",
        views.SubtaskViewSet.as_view({"get": "list", "post": "create"}),
        name="task-subtasks",
    ),
    path(
        "tasks/<int:task_pk>/subtasks/<int:pk>/",
        views.SubtaskViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}),
        name="task-subtask-detail",
    ),
    path(
        "tasks/<int:task_pk>/comments/",
        views.CommentViewSet.as_view({"get": "list", "post": "create"}),
        name="task-comments",
    ),
    path(
        "tasks/<int:task_pk>/comments/<int:pk>/",
        views.CommentViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}),
        name="task-comment-detail",
    ),
    path(
        "tasks/<int:task_pk>/attachments/",
        views.AttachmentViewSet.as_view({"get": "list", "post": "create"}),
        name="task-attachments",
    ),
    path(
        "tasks/<int:task_pk>/attachments/<int:pk>/",
        views.AttachmentViewSet.as_view({"get": "retrieve", "delete": "destroy"}),
        name="task-attachment-detail",
    ),
]
