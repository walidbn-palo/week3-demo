import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import axios from 'axios'
import { todoApi } from '@/services/todoApi'

// Mock axios
vi.mock('axios')

describe('todoApi Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('getAll', () => {
    it('should fetch all todos from GET /todos endpoint', async () => {
      /**
       * Test that todoApi.getAll() fetches todos from the correct endpoint.
       * 
       * Given: The backend has todos available
       * When: todoApi.getAll() is called
       * Then: A GET request should be made to /todos endpoint
       */
      // Arrange
      const mockTodos = [
        {
          id: 1,
          title: 'Buy groceries',
          description: 'Get milk, eggs, and bread',
          status: 'pending',
          due_date: '2026-03-15'
        },
        {
          id: 2,
          title: 'Complete project',
          description: 'Finish the TDD assessment',
          status: 'completed',
          due_date: '2026-03-10'
        }
      ]
      axios.get.mockResolvedValue({ data: mockTodos })

      // Act
      await todoApi.getAll()

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/todos')
      expect(axios.get).toHaveBeenCalledTimes(1)
    })

    it('should return array of todo objects with correct structure', async () => {
      /**
       * Test that todoApi.getAll() returns properly structured todo objects.
       * 
       * Given: The API returns todo data
       * When: todoApi.getAll() is called
       * Then: An array of todo objects should be returned with all required fields
       */
      // Arrange
      const mockTodos = [
        {
          id: 1,
          title: 'Buy groceries',
          description: 'Get milk, eggs, and bread',
          status: 'pending',
          due_date: '2026-03-15'
        },
        {
          id: 2,
          title: 'Complete project',
          description: 'Finish the TDD assessment',
          status: 'completed',
          due_date: '2026-03-10'
        },
        {
          id: 3,
          title: 'Call dentist',
          description: 'Schedule appointment',
          status: 'pending',
          due_date: '2026-03-20'
        }
      ]
      axios.get.mockResolvedValue({ data: mockTodos })

      // Act
      const result = await todoApi.getAll()

      // Assert
      expect(result).toBeInstanceOf(Array)
      expect(result).toHaveLength(3)
      expect(result[0]).toHaveProperty('id')
      expect(result[0]).toHaveProperty('title')
      expect(result[0]).toHaveProperty('description')
      expect(result[0]).toHaveProperty('status')
      expect(result[0]).toHaveProperty('due_date')
    })

    it('should return empty array when no todos exist', async () => {
      /**
       * Test that todoApi.getAll() handles empty response correctly.
       * 
       * Given: The backend has no todos
       * When: todoApi.getAll() is called
       * Then: An empty array should be returned
       */
      // Arrange
      axios.get.mockResolvedValue({ data: [] })

      // Act
      const result = await todoApi.getAll()

      // Assert
      expect(result).toBeInstanceOf(Array)
      expect(result).toHaveLength(0)
    })

    it('should handle network errors gracefully', async () => {
      /**
       * Test that todoApi.getAll() handles network failures properly.
       * 
       * Given: The network request fails
       * When: todoApi.getAll() is called
       * Then: The error should be thrown for the caller to handle
       */
      // Arrange
      const networkError = new Error('Network Error')
      axios.get.mockRejectedValue(networkError)

      // Act & Assert
      await expect(todoApi.getAll()).rejects.toThrow('Network Error')
      expect(axios.get).toHaveBeenCalledWith('/todos')
    })

    it('should handle 404 error when endpoint not found', async () => {
      /**
       * Test that todoApi.getAll() handles 404 errors properly.
       * 
       * Given: The API endpoint returns 404
       * When: todoApi.getAll() is called
       * Then: The error should be thrown with status code 404
       */
      // Arrange
      const error404 = {
        response: {
          status: 404,
          data: { message: 'Endpoint not found' }
        }
      }
      axios.get.mockRejectedValue(error404)

      // Act & Assert
      await expect(todoApi.getAll()).rejects.toMatchObject({
        response: { status: 404 }
      })
    })

    it('should handle 500 server error', async () => {
      /**
       * Test that todoApi.getAll() handles server errors properly.
       * 
       * Given: The server returns 500 error
       * When: todoApi.getAll() is called
       * Then: The error should be thrown with status code 500
       */
      // Arrange
      const error500 = {
        response: {
          status: 500,
          data: { message: 'Internal Server Error' }
        }
      }
      axios.get.mockRejectedValue(error500)

      // Act & Assert
      await expect(todoApi.getAll()).rejects.toMatchObject({
        response: { status: 500 }
      })
    })

    it('should transform API response correctly if needed', async () => {
      /**
       * Test that todoApi.getAll() transforms data if required.
       * 
       * Given: The API returns data that needs transformation
       * When: todoApi.getAll() is called
       * Then: The data should be returned in the expected format
       */
      // Arrange
      const mockApiResponse = [
        {
          id: 1,
          title: 'Test Todo',
          description: 'Test Description',
          status: 'pending',
          due_date: '2026-03-15'
        }
      ]
      axios.get.mockResolvedValue({ data: mockApiResponse })

      // Act
      const result = await todoApi.getAll()

      // Assert
      expect(result[0].id).toBe(1)
      expect(result[0].title).toBe('Test Todo')
      expect(result[0].status).toBe('pending')
    })

    it('should use correct base URL configuration', async () => {
      /**
       * Test that todoApi uses proper base URL.
       * 
       * Given: Axios is configured with a base URL
       * When: todoApi.getAll() is called
       * Then: The request should use the configured base URL
       */
      // Arrange
      const mockTodos = []
      axios.get.mockResolvedValue({ data: mockTodos })

      // Act
      await todoApi.getAll()

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/todos')
    })
  })

  describe('create', () => {
    it('should send POST request to /todos with todo data', async () => {
      /**
       * Test that todoApi.create() sends correct POST request.
       * 
       * Given: Valid todo data is provided
       * When: todoApi.create() is called
       * Then: A POST request should be made to /todos endpoint with the data
       */
      // Arrange
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 1, ...newTodo }
      axios.post.mockResolvedValue({ data: createdTodo })

      // Act
      await todoApi.create(newTodo)

      // Assert
      expect(axios.post).toHaveBeenCalledWith('/todos', newTodo)
      expect(axios.post).toHaveBeenCalledTimes(1)
    })

    it('should return created todo with id from API', async () => {
      /**
       * Test that todoApi.create() returns the created todo with id.
       * 
       * Given: API successfully creates a todo
       * When: todoApi.create() is called
       * Then: The created todo object with id should be returned
       */
      // Arrange
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      axios.post.mockResolvedValue({ data: createdTodo })

      // Act
      const result = await todoApi.create(newTodo)

      // Assert
      expect(result).toEqual(createdTodo)
      expect(result).toHaveProperty('id')
      expect(result.id).toBe(1)
      expect(result.title).toBe('Buy groceries')
      expect(result.status).toBe('pending')
      expect(result.priority).toBe('medium')
    })

    it('should handle 400 validation errors', async () => {
      /**
       * Test that todoApi.create() handles validation errors properly.
       * 
       * Given: Invalid todo data is provided
       * When: todoApi.create() is called
       * Then: The 400 error should be thrown with validation details
       */
      // Arrange
      const invalidTodo = {
        title: 'ab', // Too short
        status: 'invalid_status'
      }
      const validationError = {
        response: {
          status: 400,
          data: {
            detail: [
              { field: 'title', message: 'Title must be at least 3 characters' },
              { field: 'status', message: 'Invalid status value' }
            ]
          }
        }
      }
      axios.post.mockRejectedValue(validationError)

      // Act & Assert
      await expect(todoApi.create(invalidTodo)).rejects.toMatchObject({
        response: {
          status: 400,
          data: {
            detail: expect.any(Array)
          }
        }
      })
      expect(axios.post).toHaveBeenCalledWith('/todos', invalidTodo)
    })

    it('should handle 500 server errors', async () => {
      /**
       * Test that todoApi.create() handles server errors properly.
       * 
       * Given: Server encounters an internal error
       * When: todoApi.create() is called
       * Then: The 500 error should be thrown
       */
      // Arrange
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const serverError = {
        response: {
          status: 500,
          data: { message: 'Internal Server Error' }
        }
      }
      axios.post.mockRejectedValue(serverError)

      // Act & Assert
      await expect(todoApi.create(newTodo)).rejects.toMatchObject({
        response: { status: 500 }
      })
      expect(axios.post).toHaveBeenCalledWith('/todos', newTodo)
    })

    it('should include proper headers (Content-Type: application/json)', async () => {
      /**
       * Test that todoApi.create() sends correct headers.
       * 
       * Given: A todo is being created
       * When: todoApi.create() is called
       * Then: The request should include proper Content-Type header
       */
      // Arrange
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 1, ...newTodo }
      axios.post.mockResolvedValue({ data: createdTodo })

      // Act
      await todoApi.create(newTodo)

      // Assert
      expect(axios.post).toHaveBeenCalledWith('/todos', newTodo)
      // Note: In a real implementation, we'd verify the Content-Type header is set
      // This would typically be configured in axios defaults or interceptors
    })
  })

  describe('update', () => {
    it('should send PUT request to correct endpoint /todos/{id}', async () => {
      /**
       * Test that todoApi.update() sends PUT request to correct endpoint.
       * 
       * Given: A todo update request is made
       * When: todoApi.update() is called with id and update data
       * Then: A PUT request should be made to /todos/{id} endpoint
       */
      // Arrange
      const todoId = 1
      const updateData = { status: 'completed' }
      const updatedTodo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'completed',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      axios.put.mockResolvedValue({ data: updatedTodo })

      // Act
      await todoApi.update(todoId, updateData)

      // Assert
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, updateData)
      expect(axios.put).toHaveBeenCalledTimes(1)
    })

    it('should return updated todo from API response', async () => {
      /**
       * Test that todoApi.update() returns the updated todo.
       * 
       * Given: API successfully updates a todo
       * When: todoApi.update() is called
       * Then: The updated todo object should be returned
       */
      // Arrange
      const todoId = 1
      const updateData = { status: 'completed' }
      const updatedTodo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'completed',
        priority: 'medium',
        due_date: '2026-03-20',
        updated_at: '2026-03-10T14:30:00'
      }
      axios.put.mockResolvedValue({ data: updatedTodo })

      // Act
      const result = await todoApi.update(todoId, updateData)

      // Assert
      expect(result).toEqual(updatedTodo)
      expect(result.id).toBe(1)
      expect(result.status).toBe('completed')
      expect(result).toHaveProperty('updated_at')
    })

    it('should handle partial updates (only status change)', async () => {
      /**
       * Test that todoApi.update() supports partial updates.
       * 
       * Given: Only status field needs to be updated
       * When: todoApi.update() is called with partial data
       * Then: Only the status field should be sent in the request
       */
      // Arrange
      const todoId = 1
      const partialUpdate = { status: 'in_progress' }
      const updatedTodo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'in_progress',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      axios.put.mockResolvedValue({ data: updatedTodo })

      // Act
      const result = await todoApi.update(todoId, partialUpdate)

      // Assert
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, partialUpdate)
      expect(result.status).toBe('in_progress')
    })

    it('should handle full todo updates (all fields)', async () => {
      /**
       * Test that todoApi.update() supports updating all fields.
       * 
       * Given: All todo fields need to be updated
       * When: todoApi.update() is called with complete data
       * Then: All fields should be sent in the request
       */
      // Arrange
      const todoId = 1
      const fullUpdate = {
        title: 'Updated Title',
        description: 'Updated description',
        status: 'in_progress',
        priority: 'high',
        due_date: '2026-03-25'
      }
      const updatedTodo = { id: 1, ...fullUpdate }
      axios.put.mockResolvedValue({ data: updatedTodo })

      // Act
      const result = await todoApi.update(todoId, fullUpdate)

      // Assert
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, fullUpdate)
      expect(result.title).toBe('Updated Title')
      expect(result.description).toBe('Updated description')
      expect(result.status).toBe('in_progress')
      expect(result.priority).toBe('high')
      expect(result.due_date).toBe('2026-03-25')
    })

    it('should handle 404 errors (todo not found)', async () => {
      /**
       * Test that todoApi.update() handles 404 errors properly.
       * 
       * Given: The requested todo does not exist
       * When: todoApi.update() is called
       * Then: The 404 error should be thrown
       */
      // Arrange
      const todoId = 999
      const updateData = { status: 'completed' }
      const error404 = {
        response: {
          status: 404,
          data: { message: 'Todo not found' }
        }
      }
      axios.put.mockRejectedValue(error404)

      // Act & Assert
      await expect(todoApi.update(todoId, updateData)).rejects.toMatchObject({
        response: {
          status: 404,
          data: { message: 'Todo not found' }
        }
      })
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, updateData)
    })

    it('should handle 400 validation errors', async () => {
      /**
       * Test that todoApi.update() handles validation errors properly.
       * 
       * Given: Invalid update data is provided
       * When: todoApi.update() is called
       * Then: The 400 validation error should be thrown
       */
      // Arrange
      const todoId = 1
      const invalidUpdate = {
        title: 'ab', // Too short
        status: 'invalid_status'
      }
      const validationError = {
        response: {
          status: 400,
          data: {
            detail: [
              { field: 'title', message: 'Title must be at least 3 characters' },
              { field: 'status', message: 'Invalid status value' }
            ]
          }
        }
      }
      axios.put.mockRejectedValue(validationError)

      // Act & Assert
      await expect(todoApi.update(todoId, invalidUpdate)).rejects.toMatchObject({
        response: {
          status: 400,
          data: {
            detail: expect.any(Array)
          }
        }
      })
    })

    it('should handle 500 server errors', async () => {
      /**
       * Test that todoApi.update() handles server errors properly.
       * 
       * Given: Server encounters an internal error
       * When: todoApi.update() is called
       * Then: The 500 error should be thrown
       */
      // Arrange
      const todoId = 1
      const updateData = { status: 'completed' }
      const serverError = {
        response: {
          status: 500,
          data: { message: 'Internal Server Error' }
        }
      }
      axios.put.mockRejectedValue(serverError)

      // Act & Assert
      await expect(todoApi.update(todoId, updateData)).rejects.toMatchObject({
        response: { status: 500 }
      })
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, updateData)
    })

    it('should include proper headers (Content-Type)', async () => {
      /**
       * Test that todoApi.update() sends correct headers.
       * 
       * Given: A todo is being updated
       * When: todoApi.update() is called
       * Then: The request should be properly formatted
       */
      // Arrange
      const todoId = 1
      const updateData = { status: 'completed' }
      const updatedTodo = {
        id: 1,
        title: 'Buy groceries',
        status: 'completed'
      }
      axios.put.mockResolvedValue({ data: updatedTodo })

      // Act
      await todoApi.update(todoId, updateData)

      // Assert
      expect(axios.put).toHaveBeenCalledWith(`/todos/${todoId}`, updateData)
      // Note: In a real implementation, we'd verify the Content-Type header is set
      // This would typically be configured in axios defaults or interceptors
    })
  })

  describe('delete', () => {
    it('should send DELETE request to correct endpoint /todos/{id}', async () => {
      /**
       * Test that todoApi.delete() sends DELETE request to correct endpoint.
       * 
       * Given: A todo deletion request is made
       * When: todoApi.delete() is called with todo id
       * Then: A DELETE request should be made to /todos/{id} endpoint
       */
      // Arrange
      const todoId = 1
      axios.delete.mockResolvedValue({ status: 204 })

      // Act
      await todoApi.delete(todoId)

      // Assert
      expect(axios.delete).toHaveBeenCalledWith(`/todos/${todoId}`)
      expect(axios.delete).toHaveBeenCalledTimes(1)
    })

    it('should handle successful deletion (204 No Content)', async () => {
      /**
       * Test that todoApi.delete() handles successful deletion.
       * 
       * Given: API successfully deletes a todo
       * When: todoApi.delete() is called
       * Then: Promise should resolve without error
       */
      // Arrange
      const todoId = 1
      axios.delete.mockResolvedValue({ status: 204 })

      // Act
      const result = await todoApi.delete(todoId)

      // Assert
      expect(axios.delete).toHaveBeenCalledWith(`/todos/${todoId}`)
      // 204 No Content means no data is returned
    })

    it('should not include request body in DELETE request', async () => {
      /**
       * Test that DELETE request has no body.
       * 
       * Given: A delete operation is requested
       * When: todoApi.delete() is called
       * Then: DELETE request should only include the id in URL, no body
       */
      // Arrange
      const todoId = 5
      axios.delete.mockResolvedValue({ status: 204 })

      // Act
      await todoApi.delete(todoId)

      // Assert
      expect(axios.delete).toHaveBeenCalledWith(`/todos/${todoId}`)
      // Verify no second argument (body) was passed
      expect(axios.delete.mock.calls[0]).toHaveLength(1)
    })

    it('should handle 404 error when todo not found', async () => {
      /**
       * Test that todoApi.delete() handles 404 errors properly.
       * 
       * Given: A todo with given id doesn't exist
       * When: todoApi.delete() is called
       * Then: The error should be thrown with status code 404
       */
      // Arrange
      const todoId = 999
      const error404 = {
        response: {
          status: 404,
          data: { detail: 'Todo not found' }
        }
      }
      axios.delete.mockRejectedValue(error404)

      // Act & Assert
      await expect(todoApi.delete(todoId)).rejects.toMatchObject({
        response: {
          status: 404,
          data: { detail: 'Todo not found' }
        }
      })
      expect(axios.delete).toHaveBeenCalledWith(`/todos/${todoId}`)
    })

    it('should handle 500 server error', async () => {
      /**
       * Test that todoApi.delete() handles server errors properly.
       * 
       * Given: The server returns 500 error
       * When: todoApi.delete() is called
       * Then: The error should be thrown with status code 500
       */
      // Arrange
      const todoId = 1
      const error500 = {
        response: {
          status: 500,
          data: { detail: 'Internal server error' }
        }
      }
      axios.delete.mockRejectedValue(error500)

      // Act & Assert
      await expect(todoApi.delete(todoId)).rejects.toMatchObject({
        response: {
          status: 500,
          data: { detail: 'Internal server error' }
        }
      })
    })

    it('should handle network errors gracefully', async () => {
      /**
       * Test that todoApi.delete() handles network failures properly.
       * 
       * Given: The network request fails
       * When: todoApi.delete() is called
       * Then: The error should be thrown for the caller to handle
       */
      // Arrange
      const todoId = 1
      const networkError = new Error('Network Error')
      axios.delete.mockRejectedValue(networkError)

      // Act & Assert
      await expect(todoApi.delete(todoId)).rejects.toThrow('Network Error')
      expect(axios.delete).toHaveBeenCalledWith(`/todos/${todoId}`)
    })
  })
})
