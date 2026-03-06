import pytest
from rest_framework.test import APIClient
from apps.accounts.models import User, Team, TeamMembership
from apps.projects.models import Project, Board, Column
from apps.tasks.models import Task, Label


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
    col_todo = Column.objects.create(board=board, name="To Do", position=0)
    col_doing = Column.objects.create(board=board, name="Doing", position=1)
    client = APIClient()
    client.force_authenticate(user=user)
    return {
        "client": client, "user": user, "team": team,
        "project": project, "board": board,
        "col_todo": col_todo, "col_doing": col_doing,
    }


@pytest.mark.django_db
def test_create_task(setup):
    resp = setup["client"].post("/api/v1/tasks/", {
        "column": setup["col_todo"].id,
        "title": "Implement login",
        "priority": "high",
    })
    assert resp.status_code == 201
    assert resp.data["title"] == "Implement login"
    assert resp.data["priority"] == "high"


@pytest.mark.django_db
def test_move_task(setup):
    task = Task.objects.create(
        column=setup["col_todo"], title="Move me",
        reporter=setup["user"], position=0,
    )
    resp = setup["client"].post(f"/api/v1/tasks/{task.id}/move/", {
        "column_id": setup["col_doing"].id,
        "position": 0.5,
    })
    assert resp.status_code == 200
    task.refresh_from_db()
    assert task.column_id == setup["col_doing"].id
    assert task.position == 0.5


@pytest.mark.django_db
def test_filter_by_priority(setup):
    Task.objects.create(
        column=setup["col_todo"], title="High task",
        reporter=setup["user"], priority="high", position=0,
    )
    Task.objects.create(
        column=setup["col_todo"], title="Low task",
        reporter=setup["user"], priority="low", position=1,
    )
    resp = setup["client"].get("/api/v1/tasks/?priority=high")
    assert resp.status_code == 200
    assert len(resp.data["results"]) == 1
    assert resp.data["results"][0]["title"] == "High task"


@pytest.mark.django_db
def test_add_comment(setup):
    task = Task.objects.create(
        column=setup["col_todo"], title="Task",
        reporter=setup["user"], position=0,
    )
    resp = setup["client"].post(f"/api/v1/tasks/{task.id}/comments/", {
        "body": "Looks good!",
    })
    assert resp.status_code == 201
    assert resp.data["body"] == "Looks good!"


@pytest.mark.django_db
def test_add_subtask(setup):
    task = Task.objects.create(
        column=setup["col_todo"], title="Task",
        reporter=setup["user"], position=0,
    )
    resp = setup["client"].post(f"/api/v1/tasks/{task.id}/subtasks/", {
        "title": "Step 1",
    })
    assert resp.status_code == 201
    assert resp.data["title"] == "Step 1"
    assert resp.data["position"] == 0
