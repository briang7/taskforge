import pytest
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
    task = Task.objects.create(column=col, title="Test task", reporter=user, position=0, version=1)
    client = APIClient()
    client.force_authenticate(user=user)
    return {"client": client, "task": task}


@pytest.mark.django_db
def test_push_apply(setup):
    task = setup["task"]
    resp = setup["client"].post("/api/v1/sync/push/", {
        "changes": [
            {
                "entity_type": "tasks",
                "entity_id": task.id,
                "action": "update",
                "field": "title",
                "value": "Updated title",
                "base_version": 1,
                "timestamp": 1709700000000,
            }
        ]
    }, format="json")
    assert resp.status_code == 200
    assert len(resp.data["applied"]) == 1
    task.refresh_from_db()
    assert task.title == "Updated title"
    assert task.version == 2


@pytest.mark.django_db
def test_push_conflict(setup):
    task = setup["task"]
    task.version = 5
    task.save()

    resp = setup["client"].post("/api/v1/sync/push/", {
        "changes": [
            {
                "entity_type": "tasks",
                "entity_id": task.id,
                "action": "update",
                "field": "title",
                "value": "My change",
                "base_version": 1,
                "timestamp": 1709700000000,
            }
        ]
    }, format="json")
    assert resp.status_code == 200
    assert len(resp.data["conflicts"]) == 1


@pytest.mark.django_db
def test_pull(setup):
    resp = setup["client"].get("/api/v1/sync/pull/?since=1970-01-01T00:00:00Z")
    assert resp.status_code == 200
