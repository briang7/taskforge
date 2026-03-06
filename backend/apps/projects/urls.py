from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"projects", views.ProjectViewSet, basename="project")

urlpatterns = [
    path("", include(router.urls)),
    path(
        "projects/<int:project_pk>/boards/",
        views.BoardViewSet.as_view({"get": "list", "post": "create"}),
        name="project-boards",
    ),
    path(
        "projects/<int:project_pk>/boards/<int:pk>/",
        views.BoardViewSet.as_view({"get": "retrieve", "put": "update", "delete": "destroy"}),
        name="project-board-detail",
    ),
    path(
        "boards/<int:board_pk>/columns/",
        views.ColumnViewSet.as_view({"get": "list", "post": "create"}),
        name="board-columns",
    ),
    path(
        "boards/<int:board_pk>/columns/<int:pk>/",
        views.ColumnViewSet.as_view({"get": "retrieve", "put": "update", "delete": "destroy"}),
        name="board-column-detail",
    ),
]
