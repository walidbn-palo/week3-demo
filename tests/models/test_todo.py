"""
Tests for TODO model.

This module contains tests for the TODO item data model following TDD principles.
"""

import pytest
from datetime import datetime
from src.models.todo import Todo, TodoStatus, TodoPriority


class TestTodoModel:
    """Tests for TODO item data model."""
    
    @pytest.fixture
    def valid_todo_data(self):
        """Provide valid TODO item data for tests."""
        return {
            'title': 'Complete project documentation',
            'description': 'Write comprehensive README and API docs',
            'priority': TodoPriority.HIGH
        }
    
    def test_create_todo_with_valid_title_succeeds(self):
        """
        Test that creating a TODO with valid title succeeds.
        
        Given: A valid title string
        When: A Todo object is created
        Then: Todo is created successfully with the title
        """
        # Arrange
        title = "Buy groceries"
        
        # Act
        todo = Todo(title=title)
        
        # Assert
        assert todo.title == title
        assert todo.id is not None
        assert len(todo.id) > 0
    
    def test_create_todo_sets_default_status_to_pending(self):
        """
        Test that creating a TODO sets default status to pending.
        
        Given: A TODO is created without explicit status
        When: Todo object is instantiated
        Then: Status is set to pending by default
        """
        # Arrange & Act
        todo = Todo(title="Test task")
        
        # Assert
        assert todo.status == TodoStatus.PENDING
    
    def test_create_todo_sets_default_priority_to_medium(self):
        """
        Test that creating a TODO sets default priority to medium.
        
        Given: A TODO is created without explicit priority
        When: Todo object is instantiated
        Then: Priority is set to medium by default
        """
        # Arrange & Act
        todo = Todo(title="Test task")
        
        # Assert
        assert todo.priority == TodoPriority.MEDIUM
    
    def test_create_todo_generates_unique_id(self):
        """
        Test that each TODO gets a unique ID.
        
        Given: Multiple TODO items are created
        When: Each Todo object is instantiated
        Then: Each has a unique ID
        """
        # Arrange & Act
        todo1 = Todo(title="Task 1")
        todo2 = Todo(title="Task 2")
        
        # Assert
        assert todo1.id != todo2.id
        assert todo1.id is not None
        assert todo2.id is not None
    
    def test_create_todo_sets_created_at_timestamp(self):
        """
        Test that creating a TODO sets created_at timestamp.
        
        Given: A TODO is created
        When: Todo object is instantiated
        Then: created_at is set to current timestamp in ISO 8601 format
        """
        # Arrange & Act
        todo = Todo(title="Test task")
        
        # Assert
        assert todo.created_at is not None
        assert isinstance(todo.created_at, str)
        # Verify ISO 8601 format by parsing
        datetime.fromisoformat(todo.created_at.replace('Z', '+00:00'))
    
    def test_create_todo_sets_updated_at_timestamp(self):
        """
        Test that creating a TODO sets updated_at timestamp.
        
        Given: A TODO is created
        When: Todo object is instantiated
        Then: updated_at is set to current timestamp in ISO 8601 format
        """
        # Arrange & Act
        todo = Todo(title="Test task")
        
        # Assert
        assert todo.updated_at is not None
        assert isinstance(todo.updated_at, str)
        # Verify ISO 8601 format by parsing
        datetime.fromisoformat(todo.updated_at.replace('Z', '+00:00'))
    
    def test_create_todo_without_title_raises_value_error(self):
        """
        Test that creating a TODO without title raises ValueError.
        
        Given: No title is provided
        When: Todo object is instantiated
        Then: ValueError is raised with appropriate message
        """
        # Arrange & Act & Assert
        with pytest.raises(ValueError) as exc_info:
            Todo(title="")
        
        assert "title" in str(exc_info.value).lower()
    
    def test_create_todo_with_none_title_raises_value_error(self):
        """
        Test that creating a TODO with None title raises ValueError.
        
        Given: Title is None
        When: Todo object is instantiated
        Then: ValueError is raised
        """
        # Arrange & Act & Assert
        with pytest.raises((ValueError, TypeError)):
            Todo(title=None)
    
    def test_create_todo_with_title_too_long_raises_value_error(self):
        """
        Test that creating a TODO with title >200 chars raises ValueError.
        
        Given: Title longer than 200 characters
        When: Todo object is instantiated
        Then: ValueError is raised with appropriate message
        """
        # Arrange
        long_title = "x" * 201
        
        # Act & Assert
        with pytest.raises(ValueError) as exc_info:
            Todo(title=long_title)
        
        assert "200" in str(exc_info.value)
    
    def test_create_todo_with_description_succeeds(self, valid_todo_data):
        """
        Test that creating a TODO with description succeeds.
        
        Given: Valid title and description
        When: Todo object is created
        Then: Todo has the provided description
        """
        # Arrange
        title = valid_todo_data['title']
        description = valid_todo_data['description']
        
        # Act
        todo = Todo(title=title, description=description)
        
        # Assert
        assert todo.description == description
    
    def test_create_todo_without_description_succeeds(self):
        """
        Test that creating a TODO without description succeeds.
        
        Given: Only title is provided (description is optional)
        When: Todo object is created
        Then: Todo is created with None or empty description
        """
        # Arrange & Act
        todo = Todo(title="Task without description")
        
        # Assert
        assert todo.description is None or todo.description == ""
    
    def test_create_todo_with_description_too_long_raises_value_error(self):
        """
        Test that creating a TODO with description >2000 chars raises ValueError.
        
        Given: Description longer than 2000 characters
        When: Todo object is instantiated
        Then: ValueError is raised
        """
        # Arrange
        long_description = "x" * 2001
        
        # Act & Assert
        with pytest.raises(ValueError) as exc_info:
            Todo(title="Test", description=long_description)
        
        assert "2000" in str(exc_info.value)
    
    def test_create_todo_with_custom_status_succeeds(self):
        """
        Test that creating a TODO with custom status succeeds.
        
        Given: Valid status value
        When: Todo object is created with status
        Then: Todo has the provided status
        """
        # Arrange & Act
        todo = Todo(title="Test task", status=TodoStatus.IN_PROGRESS)
        
        # Assert
        assert todo.status == TodoStatus.IN_PROGRESS
    
    def test_create_todo_with_invalid_status_raises_error(self):
        """
        Test that creating a TODO with invalid status raises error.
        
        Given: Invalid status value
        When: Todo object is instantiated
        Then: ValueError or TypeError is raised
        """
        # Arrange & Act & Assert
        with pytest.raises((ValueError, TypeError)):
            Todo(title="Test task", status="invalid_status")
    
    def test_create_todo_with_custom_priority_succeeds(self, valid_todo_data):
        """
        Test that creating a TODO with custom priority succeeds.
        
        Given: Valid priority value
        When: Todo object is created with priority
        Then: Todo has the provided priority
        """
        # Arrange & Act
        todo = Todo(
            title=valid_todo_data['title'],
            priority=valid_todo_data['priority']
        )
        
        # Assert
        assert todo.priority == TodoPriority.HIGH
    
    def test_create_todo_with_invalid_priority_raises_error(self):
        """
        Test that creating a TODO with invalid priority raises error.
        
        Given: Invalid priority value
        When: Todo object is instantiated
        Then: ValueError or TypeError is raised
        """
        # Arrange & Act & Assert
        with pytest.raises((ValueError, TypeError)):
            Todo(title="Test task", priority="invalid_priority")
    
    def test_todo_has_all_required_fields(self):
        """
        Test that a TODO has all required fields.
        
        Given: A TODO is created
        When: Checking for required fields
        Then: All fields (id, title, status, priority, created_at, updated_at) exist
        """
        # Arrange & Act
        todo = Todo(title="Complete task")
        
        # Assert
        assert hasattr(todo, 'id')
        assert hasattr(todo, 'title')
        assert hasattr(todo, 'description')
        assert hasattr(todo, 'status')
        assert hasattr(todo, 'priority')
        assert hasattr(todo, 'created_at')
        assert hasattr(todo, 'updated_at')
    
    def test_todo_status_enum_has_correct_values(self):
        """
        Test that TodoStatus enum has correct values.
        
        Given: TodoStatus enum
        When: Checking enum values
        Then: Has PENDING, IN_PROGRESS, COMPLETED values
        """
        # Arrange & Act & Assert
        assert hasattr(TodoStatus, 'PENDING')
        assert hasattr(TodoStatus, 'IN_PROGRESS')
        assert hasattr(TodoStatus, 'COMPLETED')
    
    def test_todo_priority_enum_has_correct_values(self):
        """
        Test that TodoPriority enum has correct values.
        
        Given: TodoPriority enum
        When: Checking enum values
        Then: Has LOW, MEDIUM, HIGH values
        """
        # Arrange & Act & Assert
        assert hasattr(TodoPriority, 'LOW')
        assert hasattr(TodoPriority, 'MEDIUM')
        assert hasattr(TodoPriority, 'HIGH')
