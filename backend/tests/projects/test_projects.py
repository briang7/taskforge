import pytest
from rest_framework.test import APIClient
from apps.accounts.models import User, Team, TeamMembership


@pytest.fixture
def user_and_team(db):
    user = User.objects.create_user(
        email="alice@taskforge.dev", password="Demo123!",
        username="alice", display_name="Alice",
    )
    team = Team.objects.create(name="Core", slug="core", owner=user)
    TeamMembership.objects.create(team=team, user=user, role="owner")
    return user, team


@pytest.fixture
def auth_client(user_and_team):
    user, team = user_and_team
    client = APIClient()
    client.force_authenticate(user=user)
    return client, team


@pytest.mark.django_db
def test_create_project(auth_client):
    client, team = auth_client
    resp = client.post("/api/v1/projects/", {"name": "TaskForge v2", "team": team.id})
    assert resp.status_code == 201
    assert resp.data["name"] == "TaskForge v2"
    assert resp.data["slug"] == "taskforge-v2"


@pytest.mark.django_db
def test_create_board(auth_client):
    client, team = auth_client
    proj = client.post("/api/v1/projects/", {"name": "Test", "team": team.id}).data
    resp = client.post(f"/api/v1/projects/{proj['id']}/boards/", {"name": "Development"})
    assert resp.status_code == 201


@pytest.mark.django_db
def test_create_column(auth_client):
    client, team = auth_client
    proj = client.post("/api/v1/projects/", {"name": "Test", "team": team.id}).data
    board = client.post(f"/api/v1/projects/{proj['id']}/boards/", {"name": "Dev"}).data
    resp = client.post(f"/api/v1/boards/{board['id']}/columns/", {"name": "To Do"})
    assert resp.status_code == 201
    assert resp.data["position"] == 0
