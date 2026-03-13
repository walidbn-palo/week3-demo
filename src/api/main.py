"""
FastAPI application for TODO API.

This module provides the main FastAPI application and routes.
"""

from fastapi import FastAPI, HTTPException, status, Request, Query
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict
from src.models.todo import Todo, TodoStatus, TodoPriority


app = FastAPI(
    title="TODO API",
    description="REST API for managing TODO items",
    version="1.0.0"
)

# In-memory storage for TODOs
todos_db: Dict[str, Todo] = {}


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Convert validation errors to 400 Bad Request."""
    errors = exc.errors()
    error_messages = [f"{err['loc'][-1]}: {err['msg']}" for err in errors]
    
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "; ".join(error_messages) if error_messages else "Validation error",
                "details": error_messages
            }
        }
    )


class TodoCreateRequest(BaseModel):
    """Request model for creating a TODO item."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[str] = Field(None)
    priority: Optional[str] = Field(None)
    
    @validator('title')
    def validate_title(cls, v):
        """Validate title is not empty."""
        if not v or v.strip() == "":
            raise ValueError("Title cannot be empty")
        return v
    
    @validator('description')
    def validate_description(cls, v):
        """Validate description length."""
        if v is not None and len(v) > 2000:
            raise ValueError("Description cannot exceed 2000 characters")
        return v
    
    @validator('status')
    def validate_status(cls, v):
        """Validate status is a valid enum value."""
        if v is not None:
            valid_statuses = [s.value for s in TodoStatus]
            if v not in valid_statuses:
                raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v
    
    @validator('priority')
    def validate_priority(cls, v):
        """Validate priority is a valid enum value."""
        if v is not None:
            valid_priorities = [p.value for p in TodoPriority]
            if v not in valid_priorities:
                raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
        return v


class TodoUpdateRequest(BaseModel):
    """Request model for updating a TODO item."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[str] = Field(None)
    priority: Optional[str] = Field(None)
    
    @validator('title')
    def validate_title(cls, v):
        """Validate title is not empty."""
        if v is not None and (not v or v.strip() == ""):
            raise ValueError("Title cannot be empty")
        return v
    
    @validator('description')
    def validate_description(cls, v):
        """Validate description length."""
        if v is not None and len(v) > 2000:
            raise ValueError("Description cannot exceed 2000 characters")
        return v
    
    @validator('status')
    def validate_status(cls, v):
        """Validate status is a valid enum value."""
        if v is not None:
            valid_statuses = [s.value for s in TodoStatus]
            if v not in valid_statuses:
                raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v
    
    @validator('priority')
    def validate_priority(cls, v):
        """Validate priority is a valid enum value."""
        if v is not None:
            valid_priorities = [p.value for p in TodoPriority]
            if v not in valid_priorities:
                raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
        return v


class TodoResponse(BaseModel):
    """Response model for TODO item."""
    id: str
    title: str
    description: Optional[str]
    status: str
    priority: str
    created_at: str
    updated_at: str


class TodoListResponse(BaseModel):
    """Response model for TODO list."""
    data: List[TodoResponse]
    pagination: dict


class StandardResponse(BaseModel):
    """Standard API response wrapper."""
    data: TodoResponse


class ErrorResponse(BaseModel):
    """Error response model."""
    error: dict


@app.post(
    "/api/v1/todos",
    response_model=StandardResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        400: {"model": ErrorResponse, "description": "Bad Request"},
    }
)
async def create_todo(request: TodoCreateRequest):
    """
    Create a new TODO item.
    
    Args:
        request: TODO creation request data
        
    Returns:
        StandardResponse with created TODO data
        
    Raises:
        HTTPException: If validation fails
    """
    try:
        # Convert status and priority strings to enums
        status_enum = TodoStatus.PENDING
        if request.status:
            status_enum = TodoStatus(request.status)
        
        priority_enum = TodoPriority.MEDIUM
        if request.priority:
            priority_enum = TodoPriority(request.priority)
        
        # Create TODO object
        todo = Todo(
            title=request.title,
            description=request.description,
            status=status_enum,
            priority=priority_enum
        )
        
        # Store TODO in database
        todos_db[todo.id] = todo
        
        # Convert to response format
        todo_response = TodoResponse(
            id=todo.id,
            title=todo.title,
            description=todo.description,
            status=todo.status.value,
            priority=todo.priority.value,
            created_at=todo.created_at,
            updated_at=todo.updated_at
        )
        
        return StandardResponse(data=todo_response)
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": str(e),
                    "details": [str(e)]
                }
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": str(e),
                    "details": [str(e)]
                }
            }
        )


@app.get(
    "/api/v1/todos",
    response_model=TodoListResponse,
    status_code=status.HTTP_200_OK
)
async def get_all_todos(
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, description="Items per page")
):
    """
    Get all TODO items with pagination.
    
    Args:
        page: Page number (default: 1)
        per_page: Items per page (default: 20, max: 100)
        
    Returns:
        TodoListResponse with paginated TODO list
    """
    # Cap per_page at 100
    per_page = min(per_page, 100)
    
    # Get all TODOs
    all_todos = list(todos_db.values())
    total_items = len(all_todos)
    
    # Calculate pagination
    total_pages = (total_items + per_page - 1) // per_page if total_items > 0 else 1
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    
    # Get page of TODOs
    paginated_todos = all_todos[start_idx:end_idx]
    
    # Convert to response format
    todo_responses = [
        TodoResponse(
            id=todo.id,
            title=todo.title,
            description=todo.description,
            status=todo.status.value,
            priority=todo.priority.value,
            created_at=todo.created_at,
            updated_at=todo.updated_at
        )
        for todo in paginated_todos
    ]
    
    return TodoListResponse(
        data=todo_responses,
        pagination={
            "page": page,
            "per_page": per_page,
            "total_items": total_items,
            "total_pages": total_pages
        }
    )


@app.get(
    "/api/v1/todos/{todo_id}",
    response_model=StandardResponse,
    status_code=status.HTTP_200_OK,
    responses={
        404: {"model": ErrorResponse, "description": "TODO not found"},
    }
)
async def get_todo_by_id(todo_id: str):
    """
    Get a specific TODO item by ID.
    
    Args:
        todo_id: UUID of the TODO item
        
    Returns:
        StandardResponse with TODO data
        
    Raises:
        HTTPException: If TODO not found
    """
    # Check if TODO exists
    if todo_id not in todos_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "NOT_FOUND",
                    "message": f"TODO with ID {todo_id} not found",
                    "details": [f"No TODO exists with ID: {todo_id}"]
                }
            }
        )
    
    todo = todos_db[todo_id]
    
    # Convert to response format
    todo_response = TodoResponse(
        id=todo.id,
        title=todo.title,
        description=todo.description,
        status=todo.status.value,
        priority=todo.priority.value,
        created_at=todo.created_at,
        updated_at=todo.updated_at
    )
    
    return StandardResponse(data=todo_response)


@app.put(
    "/api/v1/todos/{todo_id}",
    response_model=StandardResponse,
    status_code=status.HTTP_200_OK,
    responses={
        404: {"model": ErrorResponse, "description": "TODO not found"},
        400: {"model": ErrorResponse, "description": "Bad Request"},
    }
)
async def update_todo(todo_id: str, request: TodoUpdateRequest):
    """
    Update an existing TODO item.
    
    Args:
        todo_id: UUID of the TODO item
        request: TODO update request data (partial updates supported)
        
    Returns:
        StandardResponse with updated TODO data
        
    Raises:
        HTTPException: If TODO not found or validation fails
    """
    # Check if TODO exists
    if todo_id not in todos_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "NOT_FOUND",
                    "message": f"TODO with ID {todo_id} not found",
                    "details": [f"No TODO exists with ID: {todo_id}"]
                }
            }
        )
    
    try:
        # Get existing TODO
        todo = todos_db[todo_id]
        
        # Update only provided fields
        if request.title is not None:
            todo.title = request.title
        
        if request.description is not None:
            todo.description = request.description
        
        if request.status is not None:
            todo.status = TodoStatus(request.status)
        
        if request.priority is not None:
            todo.priority = TodoPriority(request.priority)
        
        # Update timestamp
        from datetime import datetime, timezone
        todo.updated_at = datetime.now(timezone.utc).isoformat()
        
        # Convert to response format
        todo_response = TodoResponse(
            id=todo.id,
            title=todo.title,
            description=todo.description,
            status=todo.status.value,
            priority=todo.priority.value,
            created_at=todo.created_at,
            updated_at=todo.updated_at
        )
        
        return StandardResponse(data=todo_response)
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": str(e),
                    "details": [str(e)]
                }
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "BAD_REQUEST",
                    "message": str(e),
                    "details": [str(e)]
                }
            }
        )


@app.delete(
    "/api/v1/todos/{todo_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        404: {"model": ErrorResponse, "description": "TODO not found"},
    }
)
async def delete_todo(todo_id: str):
    """
    Delete a TODO item by ID.
    
    Args:
        todo_id: UUID of the TODO item to delete
        
    Returns:
        No content (204)
        
    Raises:
        HTTPException: If TODO not found
    """
    # Check if TODO exists
    if todo_id not in todos_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "NOT_FOUND",
                    "message": f"TODO with ID {todo_id} not found",
                    "details": [f"No TODO exists with ID: {todo_id}"]
                }
            }
        )
    
    # Delete TODO from database
    del todos_db[todo_id]
    
    # Return 204 No Content (FastAPI handles empty response)
    return


@app.get("/")
async def root():
    """Health check endpoint."""
    return {"status": "ok", "message": "TODO API is running"}
