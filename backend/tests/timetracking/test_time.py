import pytest
from datetime import datetime, timezone
from rest_framework.test import APIClient
from apps.accounts.models import User, Team, TeamMembership
from apps.projects.models import Project, Board, Column
from apps.tasks.models import Task


@pytest.fixture
def setup(db):
    user = User.objects.create_user(
        email="alice@taskforge.dev", password="Demo123!",
        username="alice", display_name="Alice",
    )
    team = Team.objects.create(name="Core", slug="core", owner=user)
    TeamMembership.objects.create(team=team, user=user, role="owner")
    project = Project.objects.create(team=team, name="Test", created_by=user)
    board = Board.objects.create(project=project, name="Dev", position=0)
    col = Column.objects.create(board=board, name="To Do", position=0)
    task = Task.objects.create(column=col, title="Task 1", reporter=user, position=0)
    client = APIClient()
    client.force_authenticate(user=user)
    return {"client": client, "task": task, "user": user}


@pytest.mark.django_db
def test_create_time_entry(setup):
    resp = setup["client"].post("/api/v1/time-entries/", {
        "task": setup["task"].id,
        "started_at": "2026-03-06T09:00:00Z",
    })
    assert resp.status_code == 201
    assert resp.data["duration_seconds"] is None  # still running


@pytest.mark.django_db
def test_stop_time_entry(setup):
    resp = setup["client"].post("/api/v1/time-entries/", {
        "task": setup["task"].id,
        "started_at": "2026-03-06T09:00:00Z",
        "ended_at": "2026-03-06T10:30:00Z",
    })
    assert resp.status_code == 201
    assert resp.data["duration_seconds"] == 5400.0


@pytest.mark.django_db
def test_time_report(setup):
    setup["client"].post("/api/v1/time-entries/", {
        "task": setup["task"].id,
        "started_at": "2026-03-06T09:00:00Z",
        "ended_at": "2026-03-06T10:30:00Z",
    })
    resp = setup["client"].get("/api/v1/time-entries/report/")
    assert resp.status_code == 200
    assert len(resp.data) == 1
    assert resp.data[0]["total_seconds"] == 5400.0
