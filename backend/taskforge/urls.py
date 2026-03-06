from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.projects.urls")),
    path("api/v1/", include("apps.tasks.urls")),
    path("api/v1/", include("apps.sprints.urls")),
    path("api/v1/", include("apps.timetracking.urls")),
    path("api/v1/", include("apps.notifications.urls")),
    path("api/v1/sync/", include("apps.sync.urls")),
]
