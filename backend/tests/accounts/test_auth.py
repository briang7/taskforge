import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
def test_register_user(api_client):
    resp = api_client.post("/api/v1/auth/register/", {
        "email": "test@taskforge.dev",
        "password": "Test1234!",
        "display_name": "Test User",
    })
    assert resp.status_code == 201
    assert "access" in resp.data
    assert "refresh" in resp.data


@pytest.mark.django_db
def test_login_user(api_client):
    User.objects.create_user(email="test@taskforge.dev", password="Test1234!", username="test")
    resp = api_client.post("/api/v1/auth/login/", {
        "email": "test@taskforge.dev",
        "password": "Test1234!",
    })
    assert resp.status_code == 200
    assert "access" in resp.data


@pytest.mark.django_db
def test_me_endpoint(api_client):
    user = User.objects.create_user(
        email="test@taskforge.dev", password="Test1234!",
        username="test", display_name="Test",
    )
    api_client.force_authenticate(user=user)
    resp = api_client.get("/api/v1/auth/me/")
    assert resp.status_code == 200
    assert resp.data["email"] == "test@taskforge.dev"
    assert resp.data["display_name"] == "Test"
