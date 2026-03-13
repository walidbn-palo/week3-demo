"""
Tests for TODO API endpoints.

This module contains integration tests for the TODO API endpoints.
"""

import pytest
from fastapi.testclient import TestClient
from src.api.main import app
from src.models.todo import TodoStatus, TodoPriority


@pytest.fixture
def client():
    """Provide a test client for the API."""
    return TestClient(app)


@pytest.fixture
def valid_todo_payload():
    """Provide valid TODO creation payload."""
    return {
        "title": "Complete project documentation",
        "description": "Write comprehensive README and API docs",
        "priority": "high"
    }


class TestCreateTodoEndpoint:
    """Tests for POST /api/v1/todos endpoint."""
    
    def test_create_todo_with_valid_data_returns_201(self, client, valid_todo_payload):
        """
        Test that creating a TODO with valid data returns 201.
        
        Given: Valid TODO data
        When: POST request is sent to /api/v1/todos
        Then: Response has status 201 Created
        And: Response contains created TODO with ID
        """
        # Act
        response = client.post("/api/v1/todos", json=valid_todo_payload)
        
        # Assert
        assert response.status_code == 201
        data = response.json()
        assert "data" in data
        assert "id" in data["data"]
        assert data["data"]["title"] == valid_todo_payload["title"]
        assert data["data"]["description"] == valid_todo_payload["description"]
    
    def test_create_todo_sets_default_status_to_pending(self, client):
        """
        Test that creating a TODO without status sets it to pending.
        
        Given: TODO data without explicit status
        When: POST request is sent
        Then: Created TODO has status "pending"
        """
        # Arrange
        payload = {"title": "Test task"}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 201
        data = response.json()
        assert data["data"]["status"] == "pending"
    
    def test_create_todo_sets_default_priority_to_medium(self, client):
        """
        Test that creating a TODO without priority sets it to medium.
        
        Given: TODO data without explicit priority
        When: POST request is sent
        Then: Created TODO has priority "medium"
        """
        # Arrange
        payload = {"title": "Test task"}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 201
        data = response.json()
        assert data["data"]["priority"] == "medium"
    
    def test_create_todo_includes_timestamps(self, client):
        """
        Test that created TODO includes created_at and updated_at timestamps.
        
        Given: Valid TODO data
        When: POST request is sent
        Then: Response includes created_at and updated_at in ISO 8601 format
        """
        # Arrange
        payload = {"title": "Test task"}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 201
        data = response.json()["data"]
        assert "created_at" in data
        assert "updated_at" in data
        assert isinstance(data["created_at"], str)
        assert isinstance(data["updated_at"], str)
    
    def test_create_todo_without_title_returns_400(self, client):
        """
        Test that creating a TODO without title returns 400.
        
        Given: TODO data without title
        When: POST request is sent
        Then: Response has status 400 Bad Request
        And: Error message indicates title is required
        """
        # Arrange
        payload = {"description": "Task without title"}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "title" in data["error"]["message"].lower()
    
    def test_create_todo_with_empty_title_returns_400(self, client):
        """
        Test that creating a TODO with empty title returns 400.
        
        Given: TODO data with empty string title
        When: POST request is sent
        Then: Response has status 400 Bad Request
        """
        # Arrange
        payload = {"title": ""}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
    
    def test_create_todo_with_title_too_long_returns_400(self, client):
        """
        Test that creating a TODO with title >200 chars returns 400.
        
        Given: TODO data with title longer than 200 characters
        When: POST request is sent
        Then: Response has status 400 Bad Request
        And: Error message indicates title length limit
        """
        # Arrange
        payload = {"title": "x" * 201}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "200" in data["error"]["message"]
    
    def test_create_todo_with_description_too_long_returns_400(self, client):
        """
        Test that creating a TODO with description >2000 chars returns 400.
        
        Given: TODO data with description longer than 2000 characters
        When: POST request is sent
        Then: Response has status 400 Bad Request
        """
        # Arrange
        payload = {
            "title": "Test task",
            "description": "x" * 2001
        }
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
    
    def test_create_todo_with_invalid_status_returns_400(self, client):
        """
        Test that creating a TODO with invalid status returns 400.
        
        Given: TODO data with invalid status value
        When: POST request is sent
        Then: Response has status 400 Bad Request
        """
        # Arrange
        payload = {
            "title": "Test task",
            "status": "invalid_status"
        }
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
    
    def test_create_todo_with_invalid_priority_returns_400(self, client):
        """
        Test that creating a TODO with invalid priority returns 400.
        
        Given: TODO data with invalid priority value
        When: POST request is sent
        Then: Response has status 400 Bad Request
        """
        # Arrange
        payload = {
            "title": "Test task",
            "priority": "invalid_priority"
        }
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 400
    
    def test_create_todo_response_follows_standard_format(self, client):
        """
        Test that create TODO response follows the standard format.
        
        Given: Valid TODO data
        When: POST request is sent
        Then: Response has "data" wrapper with TODO object
        """
        # Arrange
        payload = {"title": "Test task"}
        
        # Act
        response = client.post("/api/v1/todos", json=payload)
        
        # Assert
        assert response.status_code == 201
        data = response.json()
        assert "data" in data
        assert isinstance(data["data"], dict)
        # Verify all required fields present
        required_fields = ["id", "title", "status", "priority", "created_at", "updated_at"]
        for field in required_fields:
            assert field in data["data"]
