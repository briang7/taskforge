import pytest
from datetime import date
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
    task = Task.objects.create(column=col, title="Task 1", reporter=user, position=0, story_points=5)
    client = APIClient()
    client.force_authenticate(user=user)
    return {"client": client, "project": project, "task": task}


@pytest.mark.django_db
def test_create_sprint(setup):
    resp = setup["client"].post("/api/v1/sprints/", {
        "project": setup["project"].id,
        "name": "Sprint 1",
        "start_date": "2026-03-01",
        "end_date": "2026-03-14",
    })
    assert resp.status_code == 201
    assert resp.data["name"] == "Sprint 1"
    assert resp.data["status"] == "planning"


@pytest.mark.django_db
def test_add_task_to_sprint(setup):
    sprint_resp = setup["client"].post("/api/v1/sprints/", {
        "project": setup["project"].id,
        "name": "Sprint 1",
        "start_date": "2026-03-01",
        "end_date": "2026-03-14",
    })
    sprint_id = sprint_resp.data["id"]
    resp = setup["client"].post(f"/api/v1/sprints/{sprint_id}/tasks/", {
        "task_id": setup["task"].id,
    })
    assert resp.status_code == 201


@pytest.mark.django_db
def test_remove_task_from_sprint(setup):
    sprint_resp = setup["client"].post("/api/v1/sprints/", {
        "project": setup["project"].id,
        "name": "Sprint 1",
        "start_date": "2026-03-01",
        "end_date": "2026-03-14",
    })
    sprint_id = sprint_resp.data["id"]
    setup["client"].post(f"/api/v1/sprints/{sprint_id}/tasks/", {
        "task_id": setup["task"].id,
    })
    resp = setup["client"].delete(f"/api/v1/sprints/{sprint_id}/tasks/", {
        "task_id": setup["task"].id,
    })
    assert resp.status_code == 204


@pytest.mark.django_db
def test_retrospective(setup):
    sprint_resp = setup["client"].post("/api/v1/sprints/", {
        "project": setup["project"].id,
        "name": "Sprint 1",
        "start_date": "2026-03-01",
        "end_date": "2026-03-14",
    })
    sprint_id = sprint_resp.data["id"]
    resp = setup["client"].put(
        f"/api/v1/sprints/{sprint_id}/retrospective/",
        {"went_well": "Good teamwork", "to_improve": "Testing", "action_items": "Add more tests"},
        format="json",
    )
    assert resp.status_code == 200
    assert resp.data["went_well"] == "Good teamwork"
