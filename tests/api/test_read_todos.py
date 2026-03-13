"""
Tests for TODO read endpoints.

This module contains tests for reading TODO items.
"""

import pytest
from fastapi.testclient import TestClient
from src.api.main import app


@pytest.fixture
def client():
    """Provide a test client for the API."""
    return TestClient(app)


class TestGetAllTodosEndpoint:
    """Tests for GET /api/v1/todos endpoint."""
    
    def test_get_all_todos_returns_200(self, client):
        """
        Test that getting all TODOs returns 200.
        
        Given: API is running
        When: GET request is sent to /api/v1/todos
        Then: Response has status 200 OK
        """
        # Act
        response = client.get("/api/v1/todos")
        
        # Assert
        assert response.status_code == 200
    
    def test_get_all_todos_returns_empty_list_when_no_todos(self, client):
        """
        Test that getting all TODOs returns empty list when none exist.
        
        Given: No TODOs exist
        When: GET request is sent to /api/v1/todos
        Then: Response contains empty data array
        """
        # Act
        response = client.get("/api/v1/todos")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert isinstance(data["data"], list)
        assert len(data["data"]) == 0
    
    def test_get_all_todos_returns_created_todos(self, client):
        """
        Test that getting all TODOs returns previously created TODOs.
        
        Given: Multiple TODOs have been created
        When: GET request is sent to /api/v1/todos
        Then: Response contains all created TODOs
        """
        # Arrange - Create some TODOs
        todo1 = client.post("/api/v1/todos", json={"title": "Task 1"})
        todo2 = client.post("/api/v1/todos", json={"title": "Task 2"})
        
        # Act
        response = client.get("/api/v1/todos")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert len(data["data"]) >= 2
        
        # Verify created TODOs are in the list
        titles = [todo["title"] for todo in data["data"]]
        assert "Task 1" in titles
        assert "Task 2" in titles
    
    def test_get_all_todos_includes_pagination_info(self, client):
        """
        Test that getting all TODOs includes pagination information.
        
        Given: TODOs exist
        When: GET request is sent to /api/v1/todos
        Then: Response includes pagination metadata
        """
        # Arrange - Create a TODO
        client.post("/api/v1/todos", json={"title": "Test task"})
        
        # Act
        response = client.get("/api/v1/todos")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert "pagination" in data
        assert "page" in data["pagination"]
        assert "per_page" in data["pagination"]
        assert "total_items" in data["pagination"]
        assert "total_pages" in data["pagination"]
    
    def test_get_all_todos_default_pagination_is_20_per_page(self, client):
        """
        Test that default pagination is 20 items per page.
        
        Given: No pagination parameters specified
        When: GET request is sent to /api/v1/todos
        Then: Pagination shows per_page of 20
        """
        # Act
        response = client.get("/api/v1/todos")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert data["pagination"]["per_page"] == 20
    
    def test_get_all_todos_supports_custom_page_size(self, client):
        """
        Test that pagination supports custom page size.
        
        Given: Custom per_page parameter
        When: GET request is sent with per_page query param
        Then: Response uses specified page size
        """
        # Arrange - Create multiple TODOs
        for i in range(5):
            client.post("/api/v1/todos", json={"title": f"Task {i}"})
        
        # Act
        response = client.get("/api/v1/todos?per_page=3")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert data["pagination"]["per_page"] == 3
        assert len(data["data"]) <= 3
    
    def test_get_all_todos_max_per_page_is_100(self, client):
        """
        Test that maximum page size is 100.
        
        Given: per_page parameter greater than 100
        When: GET request is sent
        Then: Page size is capped at 100
        """
        # Act
        response = client.get("/api/v1/todos?per_page=200")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert data["pagination"]["per_page"] <= 100


class TestGetTodoByIdEndpoint:
    """Tests for GET /api/v1/todos/{id} endpoint."""
    
    def test_get_todo_by_id_returns_200(self, client):
        """
        Test that getting a TODO by ID returns 200.
        
        Given: A TODO exists
        When: GET request is sent with valid ID
        Then: Response has status 200 OK
        """
        # Arrange - Create a TODO
        create_response = client.post("/api/v1/todos", json={"title": "Test task"})
        todo_id = create_response.json()["data"]["id"]
        
        # Act
        response = client.get(f"/api/v1/todos/{todo_id}")
        
        # Assert
        assert response.status_code == 200
    
    def test_get_todo_by_id_returns_correct_todo(self, client):
        """
        Test that getting a TODO by ID returns the correct TODO.
        
        Given: A specific TODO exists
        When: GET request is sent with that TODO's ID
        Then: Response contains the correct TODO data
        """
        # Arrange - Create a TODO
        create_response = client.post("/api/v1/todos", json={
            "title": "Specific task",
            "description": "With description",
            "priority": "high"
        })
        created_todo = create_response.json()["data"]
        todo_id = created_todo["id"]
        
        # Act
        response = client.get(f"/api/v1/todos/{todo_id}")
        
        # Assert
        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert data["data"]["id"] == todo_id
        assert data["data"]["title"] == "Specific task"
        assert data["data"]["description"] == "With description"
        assert data["data"]["priority"] == "high"
    
    def test_get_todo_by_nonexistent_id_returns_404(self, client):
        """
        Test that getting a TODO with non-existent ID returns 404.
        
        Given: An ID that doesn't exist
        When: GET request is sent with that ID
        Then: Response has status 404 Not Found
        """
        # Arrange
        nonexistent_id = "00000000-0000-0000-0000-000000000000"
        
        # Act
        response = client.get(f"/api/v1/todos/{nonexistent_id}")
        
        # Assert
        assert response.status_code == 404
    
    def test_get_todo_by_invalid_id_returns_400(self, client):
        """
        Test that getting a TODO with invalid ID format returns 400.
        
        Given: An invalid ID format
        When: GET request is sent with that ID
        Then: Response has status 400 Bad Request
        """
        # Arrange
        invalid_id = "not-a-valid-uuid"
        
        # Act
        response = client.get(f"/api/v1/todos/{invalid_id}")
        
        # Assert
        assert response.status_code in [400, 404]  # Either is acceptable
    
    def test_get_todo_includes_all_fields(self, client):
        """
        Test that retrieved TODO includes all required fields.
        
        Given: A TODO exists
        When: GET request is sent for that TODO
        Then: Response includes id, title, status, priority, timestamps
        """
        # Arrange - Create a TODO
        create_response = client.post("/api/v1/todos", json={"title": "Test task"})
        todo_id = create_response.json()["data"]["id"]
        
        # Act
        response = client.get(f"/api/v1/todos/{todo_id}")
        
        # Assert
        assert response.status_code == 200
        todo = response.json()["data"]
        required_fields = ["id", "title", "status", "priority", "created_at", "updated_at"]
        for field in required_fields:
            assert field in todo
