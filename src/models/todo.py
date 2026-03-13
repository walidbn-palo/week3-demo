"""
TODO model module.

This module defines the TODO item data model with validation.
"""

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Optional
import uuid


class TodoStatus(Enum):
    """Enumeration of possible TODO item statuses."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class TodoPriority(Enum):
    """Enumeration of possible TODO item priorities."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


@dataclass
class Todo:
    """
    TODO item model representing a task in the system.
    
    Attributes:
        id: Unique identifier (UUID)
        title: Task title (1-200 characters, required)
        description: Task description (optional, max 2000 characters)
        status: Current status (default: PENDING)
        priority: Task priority (default: MEDIUM)
        created_at: Creation timestamp (ISO 8601 format)
        updated_at: Last update timestamp (ISO 8601 format)
    """
    title: str
    description: Optional[str] = None
    status: TodoStatus = TodoStatus.PENDING
    priority: TodoPriority = TodoPriority.MEDIUM
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    
    def __post_init__(self):
        """Validate TODO data after initialization."""
        self._validate_title()
        self._validate_description()
        self._validate_status()
        self._validate_priority()
    
    def _validate_title(self) -> None:
        """
        Validate title field.
        
        Raises:
            ValueError: If title is empty or longer than 200 characters
            TypeError: If title is None
        """
        if self.title is None:
            raise TypeError("Title cannot be None")
        
        if not isinstance(self.title, str):
            raise TypeError("Title must be a string")
        
        if not self.title or len(self.title) == 0:
            raise ValueError("Title is required and cannot be empty")
        
        if len(self.title) > 200:
            raise ValueError("Title cannot exceed 200 characters")
    
    def _validate_description(self) -> None:
        """
        Validate description field.
        
        Raises:
            ValueError: If description is longer than 2000 characters
        """
        if self.description is not None and len(self.description) > 2000:
            raise ValueError("Description cannot exceed 2000 characters")
    
    def _validate_status(self) -> None:
        """
        Validate status field.
        
        Raises:
            TypeError: If status is not a TodoStatus enum
        """
        if not isinstance(self.status, TodoStatus):
            raise TypeError("Status must be a TodoStatus enum value")
    
    def _validate_priority(self) -> None:
        """
        Validate priority field.
        
        Raises:
            TypeError: If priority is not a TodoPriority enum
        """
        if not isinstance(self.priority, TodoPriority):
            raise TypeError("Priority must be a TodoPriority enum value")
