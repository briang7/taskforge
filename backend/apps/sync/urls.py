from django.urls import path
from . import views

urlpatterns = [
    path("push/", views.SyncPushView.as_view()),
    path("pull/", views.SyncPullView.as_view()),
    path("conflicts/<int:pk>/resolve/", views.SyncConflictResolveView.as_view()),
]
