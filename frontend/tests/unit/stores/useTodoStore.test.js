import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTodoStore } from '@/stores/useTodoStore'
import { todoApi } from '@/services/todoApi'

// Mock the todoApi service
vi.mock('@/services/todoApi', () => ({
  todoApi: {
    getAll: vi.fn()
  }
}))

describe('useTodoStore', () => {
  beforeEach(() => {
    // Create a fresh pinia instance for each test
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with empty todos array', () => {
      /**
       * Test initial state of the store.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: todos should be an empty array
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.todos).toEqual([])
      expect(store.todos).toBeInstanceOf(Array)
    })

    it('should initialize with loading set to false', () => {
      /**
       * Test initial loading state.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: loading should be false
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.loading).toBe(false)
    })

    it('should initialize with null error', () => {
      /**
       * Test initial error state.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: error should be null
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.error).toBeNull()
    })
  })

  describe('fetchTodos Action', () => {
    it('should set loading to true when fetching todos', async () => {
      /**
       * Test loading state during fetch.
       * 
       * Given: Store is initialized
       * When: fetchTodos is called
       * Then: loading should be set to true during the fetch
       */
      // Arrange
      const store = useTodoStore()
      let loadingDuringFetch = false
      
      todoApi.getAll.mockImplementation(async () => {
        // Capture loading state during the API call
        loadingDuringFetch = store.loading
        return []
      })

      // Act
      await store.fetchTodos()

      // Assert
      expect(loadingDuringFetch).toBe(true)
    })

    it('should populate todos array on successful fetch', async () => {
      /**
       * Test successful todos fetch.
       * 
       * Given: API returns a list of todos
       * When: fetchTodos is called
       * Then: todos state should be populated with the returned data
       */
      // Arrange
      const store = useTodoStore()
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
      todoApi.getAll.mockResolvedValue(mockTodos)

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.todos).toEqual(mockTodos)
      expect(store.todos).toHaveLength(3)
      expect(store.todos[0].title).toBe('Buy groceries')
    })

    it('should set loading to false after successful fetch', async () => {
      /**
       * Test loading state after successful fetch.
       * 
       * Given: API returns todos successfully
       * When: fetchTodos completes
       * Then: loading should be set back to false
       */
      // Arrange
      const store = useTodoStore()
      const mockTodos = [
        { id: 1, title: 'Test Todo', description: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.loading).toBe(false)
    })

    it('should clear error state on successful fetch', async () => {
      /**
       * Test error clearing on successful fetch.
       * 
       * Given: Store has a previous error
       * When: fetchTodos succeeds
       * Then: error should be cleared (set to null)
       */
      // Arrange
      const store = useTodoStore()
      store.error = 'Previous error'
      const mockTodos = [
        { id: 1, title: 'Test Todo', description: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.error).toBeNull()
    })

    it('should set error state when fetch fails', async () => {
      /**
       * Test error handling on fetch failure.
       * 
       * Given: API request fails
       * When: fetchTodos is called
       * Then: error state should contain error message
       */
      // Arrange
      const store = useTodoStore()
      const errorMessage = 'Network Error: Failed to fetch todos'
      todoApi.getAll.mockRejectedValue(new Error(errorMessage))

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to fetch todos')
    })

    it('should set loading to false after fetch failure', async () => {
      /**
       * Test loading state after fetch failure.
       * 
       * Given: API request fails
       * When: fetchTodos completes with error
       * Then: loading should be set to false
       */
      // Arrange
      const store = useTodoStore()
      todoApi.getAll.mockRejectedValue(new Error('Network Error'))

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.loading).toBe(false)
    })

    it('should not populate todos on fetch failure', async () => {
      /**
       * Test that todos remain unchanged on failure.
       * 
       * Given: Store has existing todos
       * When: fetchTodos fails
       * Then: todos array should remain empty
       */
      // Arrange
      const store = useTodoStore()
      todoApi.getAll.mockRejectedValue(new Error('Network Error'))

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.todos).toEqual([])
    })

    it('should handle empty todos array from API', async () => {
      /**
       * Test handling of empty response.
       * 
       * Given: API returns empty array
       * When: fetchTodos is called
       * Then: todos should be an empty array with no errors
       */
      // Arrange
      const store = useTodoStore()
      todoApi.getAll.mockResolvedValue([])

      // Act
      await store.fetchTodos()

      // Assert
      expect(store.todos).toEqual([])
      expect(store.error).toBeNull()
      expect(store.loading).toBe(false)
    })

    it('should call todoApi.getAll exactly once', async () => {
      /**
       * Test that API is called correctly.
       * 
       * Given: Store is initialized
       * When: fetchTodos is called
       * Then: todoApi.getAll should be called exactly once
       */
      // Arrange
      const store = useTodoStore()
      todoApi.getAll.mockResolvedValue([])

      // Act
      await store.fetchTodos()

      // Assert
      expect(todoApi.getAll).toHaveBeenCalledTimes(1)
    })
  })

  describe('createTodo action', () => {
    beforeEach(() => {
      // Add create method to the mocked todoApi
      todoApi.create = vi.fn()
    })

    it('should call todoApi.create() with todo data', async () => {
      /**
       * Test that createTodo calls the API with correct data.
       * 
       * Given: Valid todo data is provided
       * When: createTodo is called
       * Then: todoApi.create should be called with the todo data
       */
      // Arrange
      const store = useTodoStore()
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 1, ...newTodo }
      todoApi.create.mockResolvedValue(createdTodo)

      // Act
      await store.createTodo(newTodo)

      // Assert
      expect(todoApi.create).toHaveBeenCalledWith(newTodo)
      expect(todoApi.create).toHaveBeenCalledTimes(1)
    })

    it('should add created todo to todos array', async () => {
      /**
       * Test that created todo is added to the store state.
       * 
       * Given: Store has existing todos
       * When: createTodo successfully creates a new todo
       * Then: The new todo should be added to the todos array
       */
      // Arrange
      const store = useTodoStore()
      const existingTodos = [
        { id: 1, title: 'Existing Todo', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      store.todos = [...existingTodos]
      
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 2, ...newTodo }
      todoApi.create.mockResolvedValue(createdTodo)

      // Act
      await store.createTodo(newTodo)

      // Assert
      expect(store.todos).toHaveLength(2)
      expect(store.todos[1]).toEqual(createdTodo)
      expect(store.todos[1].id).toBe(2)
      expect(store.todos[1].title).toBe('Buy groceries')
    })

    it('should set loading state during creation', async () => {
      /**
       * Test that loading state is managed correctly.
       * 
       * Given: Store is initialized
       * When: createTodo is called
       * Then: loading should be true during the API call  
       */
      // Arrange
      const store = useTodoStore()
      let loadingDuringCreate = false
      
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 1, ...newTodo }
      
      todoApi.create.mockImplementation(async () => {
        loadingDuringCreate = store.loading
        return createdTodo
      })

      // Act
      await store.createTodo(newTodo)

      // Assert
      expect(loadingDuringCreate).toBe(true)
      expect(store.loading).toBe(false) // Should be false after completion
    })

    it('should handle API errors and set error state', async () => {
      /**
       * Test that errors are handled properly.
       * 
       * Given: API returns an error
       * When: createTodo is called
       * Then: error state should be set with error message
       */
      // Arrange
      const store = useTodoStore()
      const newTodo = {
        title: 'ab', // Too short
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const validationError = {
        response: {
          status: 400,
          data: { detail: 'Validation error: Title too short' }
        }
      }
      todoApi.create.mockRejectedValue(validationError)

      // Act
      await store.createTodo(newTodo)

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to create todo')
    })

    it('should not add todo if API call fails', async () => {
      /**
       * Test that todos array is not modified on failure.
       * 
       * Given: Store has existing todos
       * When: createTodo fails
       * Then: todos array should remain unchanged
       */
      // Arrange
      const store = useTodoStore()
      const existingTodos = [
        { id: 1, title: 'Existing Todo', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      store.todos = [...existingTodos]
      
      const newTodo = {
        title: 'Buy groceries',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      todoApi.create.mockRejectedValue(new Error('Network error'))

      // Act
      await store.createTodo(newTodo)

      // Assert
      expect(store.todos).toHaveLength(1)
      expect(store.todos).toEqual(existingTodos)
    })

    it('should return created todo on success', async () => {
      /**
       * Test that created todo is returned.
       * 
       * Given: API successfully creates a todo
       * When: createTodo is called
       * Then: The created todo should be returned
       */
      // Arrange
      const store = useTodoStore()
      const newTodo = {
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const createdTodo = { id: 1, ...newTodo }
      todoApi.create.mockResolvedValue(createdTodo)

      // Act
      const result = await store.createTodo(newTodo)

      // Assert
      expect(result).toEqual(createdTodo)
      expect(result.id).toBe(1)
    })
  })

  describe('Getters', () => {
    it('should return all todos with allTodos getter', async () => {
      /**
       * Test allTodos getter.
       * 
       * Given: Store has todos
       * When: allTodos getter is accessed
       * Then: All todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      const mockTodos = [
        { id: 1, title: 'Todo 1', description: 'Desc 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', description: 'Desc 2', status: 'completed', due_date: '2026-03-10' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)
      await store.fetchTodos()

      // Act
      const allTodos = store.allTodos

      // Assert
      expect(allTodos).toHaveLength(2)
      expect(allTodos).toEqual(mockTodos)
    })

    it('should return only pending todos with pendingTodos getter', async () => {
      /**
       * Test pendingTodos getter filtering.
       * 
       * Given: Store has both pending and completed todos
       * When: pendingTodos getter is accessed
       * Then: Only todos with status 'pending' should be returned
       */
      // Arrange
      const store = useTodoStore()
      const mockTodos = [
        { id: 1, title: 'Todo 1', description: 'Desc 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', description: 'Desc 2', status: 'completed', due_date: '2026-03-10' },
        { id: 3, title: 'Todo 3', description: 'Desc 3', status: 'pending', due_date: '2026-03-20' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)
      await store.fetchTodos()

      // Act
      const pendingTodos = store.pendingTodos

      // Assert
      expect(pendingTodos).toHaveLength(2)
      expect(pendingTodos.every(todo => todo.status === 'pending')).toBe(true)
    })

    it('should return only completed todos with completedTodos getter', async () => {
      /**
       * Test completedTodos getter filtering.
       * 
       * Given: Store has both pending and completed todos
       * When: completedTodos getter is accessed
       * Then: Only todos with status 'completed' should be returned
       */
      // Arrange
      const store = useTodoStore()
      const mockTodos = [
        { id: 1, title: 'Todo 1', description: 'Desc 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', description: 'Desc 2', status: 'completed', due_date: '2026-03-10' },
        { id: 3, title: 'Todo 3', description: 'Desc 3', status: 'completed', due_date: '2026-03-11' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)
      await store.fetchTodos()

      // Act
      const completedTodos = store.completedTodos

      // Assert
      expect(completedTodos).toHaveLength(2)
      expect(completedTodos.every(todo => todo.status === 'completed')).toBe(true)
    })

    it('should return true for hasTodos getter when todos exist', async () => {
      /**
       * Test hasTodos getter with todos.
       * 
       * Given: Store has todos
       * When: hasTodos getter is accessed
       * Then: Should return true
       */
      // Arrange
      const store = useTodoStore()
      const mockTodos = [
        { id: 1, title: 'Todo 1', description: 'Desc 1', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.getAll.mockResolvedValue(mockTodos)
      await store.fetchTodos()

      // Act
      const hasTodos = store.hasTodos

      // Assert
      expect(hasTodos).toBe(true)
    })

    it('should return false for hasTodos getter when no todos exist', () => {
      /**
       * Test hasTodos getter with empty todos.
       * 
       * Given: Store has no todos
       * When: hasTodos getter is accessed
       * Then: Should return false
       */
      // Arrange
      const store = useTodoStore()

      // Act
      const hasTodos = store.hasTodos

      // Assert
      expect(hasTodos).toBe(false)
    })
  })

  describe('updateTodo action', () => {
    beforeEach(() => {
      // Add update method to the mocked todoApi
      todoApi.update = vi.fn()
    })

    it('should call todoApi.update() with todo id and update data', async () => {
      /**
       * Test that updateTodo calls the API with correct parameters.
       * 
       * Given: A todo needs to be updated
       * When: updateTodo is called with id and update data
       * Then: todoApi.update should be called with correct parameters
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      const todoId = 1
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 1, title: 'Original', status: 'completed', priority: 'low', due_date: '2026-03-15' }
      todoApi.update.mockResolvedValue(updatedTodo)

      // Act
      await store.updateTodo(todoId, updateData)

      // Assert
      expect(todoApi.update).toHaveBeenCalledWith(todoId, updateData)
      expect(todoApi.update).toHaveBeenCalledTimes(1)
    })

    it('should update todo in todos array on success', async () => {
      /**
       * Test that updated todo replaces the old one in state.
       * 
       * Given: Store has a todo with id 1
       * When: updateTodo successfully updates that todo
       * Then: The todo in the array should be replaced with updated version
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Original', description: 'Old desc', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 2, title: 'Other', description: 'Other desc', status: 'pending', priority: 'medium', due_date: '2026-03-16' }
      ]
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 1, title: 'Original', description: 'Old desc', status: 'completed', priority: 'low', due_date: '2026-03-15' }
      todoApi.update.mockResolvedValue(updatedTodo)

      // Act
      await store.updateTodo(1, updateData)

      // Assert
      expect(store.todos[0]).toEqual(updatedTodo)
      expect(store.todos[0].status).toBe('completed')
      expect(store.todos[1].id).toBe(2) // Other todo unchanged
      expect(store.todos[1].status).toBe('pending')
    })

    it('should maintain array order after update', async () => {
      /**
       * Test that todo order is preserved after update.
       * 
       * Given: Store has multiple todos in specific order
       * When: A todo in the middle is updated
       * Then: The array order should remain the same
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'First', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 2, title: 'Second', status: 'pending', priority: 'medium', due_date: '2026-03-16' },
        { id: 3, title: 'Third', status: 'pending', priority: 'high', due_date: '2026-03-17' }
      ]
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 2, title: 'Second', status: 'completed', priority: 'medium', due_date: '2026-03-16' }
      todoApi.update.mockResolvedValue(updatedTodo)

      // Act
      await store.updateTodo(2, updateData)

      // Assert
      expect(store.todos[0].id).toBe(1)
      expect(store.todos[1].id).toBe(2)
      expect(store.todos[1].status).toBe('completed')
      expect(store.todos[2].id).toBe(3)
    })

    it('should set loading state during update', async () => {
      /**
       * Test that loading state is managed correctly.
       * 
       * Given: Store is initialized
       * When: updateTodo is called
       * Then: loading should be true during the API call
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      let loadingDuringUpdate = false
      
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 1, title: 'Original', status: 'completed', priority: 'low', due_date: '2026-03-15' }
      
      todoApi.update.mockImplementation(async () => {
        loadingDuringUpdate = store.loading
        return updatedTodo
      })

      // Act
      await store.updateTodo(1, updateData)

      // Assert
      expect(loadingDuringUpdate).toBe(true)
      expect(store.loading).toBe(false) // Should be false after completion
    })

    it('should handle API errors and set error state', async () => {
      /**
       * Test that errors are handled properly.
       * 
       * Given: API returns an error
       * When: updateTodo is called
       * Then: error state should be set with error message
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      const updateData = { title: 'ab' } // Too short
      const validationError = {
        response: {
          status: 400,
          data: { detail: 'Validation error: Title too short' }
        }
      }
      todoApi.update.mockRejectedValue(validationError)

      // Act
      await store.updateTodo(1, updateData)

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to update todo')
    })

    it('should not update todos array if API call fails', async () => {
      /**
       * Test that todos array is not modified on failure.
       * 
       * Given: Store has existing todos
       * When: updateTodo fails
       * Then: todos array should remain unchanged
       */
      // Arrange
      const store = useTodoStore()
      const originalTodos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 2, title: 'Other', status: 'pending', priority: 'medium', due_date: '2026-03-16' }
      ]
      store.todos = [...originalTodos]
      
      const updateData = { status: 'completed' }
      todoApi.update.mockRejectedValue(new Error('Network error'))

      // Act
      await store.updateTodo(1, updateData)

      // Assert
      expect(store.todos).toHaveLength(2)
      expect(store.todos[0].status).toBe('pending') // Status unchanged
      expect(store.todos).toEqual(originalTodos)
    })

    it('should return updated todo on success', async () => {
      /**
       * Test that updated todo is returned.
       * 
       * Given: API successfully updates a todo
       * When: updateTodo is called
       * Then: The updated todo should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 1, title: 'Original', status: 'completed', priority: 'low', due_date: '2026-03-15' }
      todoApi.update.mockResolvedValue(updatedTodo)

      // Act
      const result = await store.updateTodo(1, updateData)

      // Assert
      expect(result).toEqual(updatedTodo)
      expect(result.id).toBe(1)
      expect(result.status).toBe('completed')
    })

    it('should handle updating non-existent todo (404)', async () => {
      /**
       * Test handling of 404 error when todo doesn't exist.
       * 
       * Given: A todo with given id doesn't exist
       * When: updateTodo is called with that id
       * Then: error state should indicate todo not found
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Existing', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      const updateData = { status: 'completed' }
      const error404 = {
        response: {
          status: 404,
          data: { message: 'Todo not found' }
        }
      }
      todoApi.update.mockRejectedValue(error404)

      // Act
      await store.updateTodo(999, updateData)

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to update todo')
      expect(store.todos).toHaveLength(1) // Original todos unchanged
    })

    it('should clear previous error on successful update', async () => {
      /**
       * Test that previous errors are cleared on success.
       * 
       * Given: Store has a previous error
       * When: updateTodo succeeds
       * Then: error should be cleared (set to null)
       */
      // Arrange
      const store = useTodoStore()
      store.error = 'Previous error'
      store.todos = [
        { id: 1, title: 'Original', status: 'pending', priority: 'low', due_date: '2026-03-15' }
      ]
      const updateData = { status: 'completed' }
      const updatedTodo = { id: 1, title: 'Original', status: 'completed', priority: 'low', due_date: '2026-03-15' }
      todoApi.update.mockResolvedValue(updatedTodo)

      // Act
      await store.updateTodo(1, updateData)

      // Assert
      expect(store.error).toBeNull()
    })
  })

  describe('deleteTodo action', () => {
    beforeEach(() => {
      // Add delete method to the mocked todoApi
      todoApi.delete = vi.fn()
    })

    it('should call todoApi.delete() with todo id', async () => {
      /**
       * Test that deleteTodo calls the API with correct id.
       * 
       * Given: A todo needs to be deleted
       * When: deleteTodo is called with id
       * Then: todoApi.delete should be called with correct id
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'First', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Second', status: 'pending', due_date: '2026-03-16' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(todoApi.delete).toHaveBeenCalledWith(1)
      expect(todoApi.delete).toHaveBeenCalledTimes(1)
    })

    it('should remove todo from todos array on success', async () => {
      /**
       * Test that successful deletion removes todo from state.
       * 
       * Given: Store has three todos
       * When: deleteTodo successfully deletes one
       * Then: The todo should be removed from the array
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'First', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Second', status: 'pending', due_date: '2026-03-16' },
        { id: 3, title: 'Third', status: 'pending', due_date: '2026-03-17' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      await store.deleteTodo(2)

      // Assert
      expect(store.todos).toHaveLength(2)
      expect(store.todos[0].id).toBe(1)
      expect(store.todos[1].id).toBe(3)
      expect(store.todos.find(t => t.id === 2)).toBeUndefined()
    })

    it('should maintain array order after deletion', async () => {
      /**
       * Test that remaining todos maintain their order.
       * 
       * Given: Store has multiple todos in order
       * When: A middle todo is deleted
       * Then: Remaining todos should maintain their original order
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'First', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Second', status: 'completed', due_date: '2026-03-16' },
        { id: 3, title: 'Third', status: 'pending', due_date: '2026-03-17' },
        { id: 4, title: 'Fourth', status: 'in_progress', due_date: '2026-03-18' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      await store.deleteTodo(2)

      // Assert
      expect(store.todos).toHaveLength(3)
      expect(store.todos[0].title).toBe('First')
      expect(store.todos[1].title).toBe('Third')
      expect(store.todos[2].title).toBe('Fourth')
    })

    it('should set loading to true during deletion', async () => {
      /**
       * Test loading state during delete.
       * 
       * Given: Store is initialized
       * When: deleteTodo is called
       * Then: loading should be set to true during the deletion
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      let loadingDuringDelete = false

      todoApi.delete.mockImplementation(async () => {
        // Capture loading state during the API call
        loadingDuringDelete = store.loading
      })

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(loadingDuringDelete).toBe(true)
    })

    it('should set loading to false after successful deletion', async () => {
      /**
       * Test loading state after successful deletion.
       * 
       * Given: API successfully deletes a todo
       * When: deleteTodo completes
       * Then: loading should be set back to false
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(store.loading).toBe(false)
    })

    it('should handle API errors and set error state', async () => {
      /**
       * Test error handling on delete failure.
       * 
       * Given: API request fails
       * When: deleteTodo is called
       * Then: error state should contain error message
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      const errorMessage = 'Network Error: Failed to delete todo'
      todoApi.delete.mockRejectedValue(new Error(errorMessage))

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to delete todo')
    })

    it('should set loading to false after delete failure', async () => {
      /**
       * Test loading state after delete failure.
       * 
       * Given: API request fails
       * When: deleteTodo completes with error
       * Then: loading should be set to false
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.delete.mockRejectedValue(new Error('Network Error'))

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(store.loading).toBe(false)
    })

    it('should not remove todo from array if API call fails', async () => {
      /**
       * Test that todos remain unchanged on failure.
       * 
       * Given: Store has a todo
       * When: deleteTodo fails
       * Then: todo should remain in the array
       */
      // Arrange
      const store = useTodoStore()
      const originalTodos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Another', status: 'pending', due_date: '2026-03-16' }
      ]
      store.todos = [...originalTodos]
      todoApi.delete.mockRejectedValue(new Error('Network Error'))

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(store.todos).toHaveLength(2)
      expect(store.todos[0].id).toBe(1)
      expect(store.todos[1].id).toBe(2)
    })

    it('should handle deleting non-existent todo (404)', async () => {
      /**
       * Test handling of 404 error when todo doesn't exist.
       * 
       * Given: A todo with given id doesn't exist in backend
       * When: deleteTodo is called with that id
       * Then: error state should indicate todo not found
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Existing', status: 'pending', due_date: '2026-03-15' }
      ]
      const error404 = {
        response: {
          status: 404,
          data: { detail: 'Todo not found' }
        }
      }
      todoApi.delete.mockRejectedValue(error404)

      // Act
      await store.deleteTodo(999)

      // Assert
      expect(store.error).toBeTruthy()
      expect(store.error).toContain('Failed to delete todo')
      expect(store.todos).toHaveLength(1) // Original todos unchanged
    })

    it('should return true on successful deletion', async () => {
      /**
       * Test that deleteTodo returns success indicator.
       * 
       * Given: API successfully deletes a todo
       * When: deleteTodo is called
       * Then: Should return true
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      const result = await store.deleteTodo(1)

      // Assert
      expect(result).toBe(true)
    })

    it('should return false on failed deletion', async () => {
      /**
       * Test that deleteTodo returns failure indicator.
       * 
       * Given: API fails to delete a todo
       * When: deleteTodo is called
       * Then: Should return false
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.delete.mockRejectedValue(new Error('Network Error'))

      // Act
      const result = await store.deleteTodo(1)

      // Assert
      expect(result).toBe(false)
    })

    it('should clear previous error on successful deletion', async () => {
      /**
       * Test that previous errors are cleared on success.
       * 
       * Given: Store has a previous error
       * When: deleteTodo succeeds
       * Then: error should be cleared (set to null)
       */
      // Arrange
      const store = useTodoStore()
      store.error = 'Previous error'
      store.todos = [
        { id: 1, title: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      todoApi.delete.mockResolvedValue()

      // Act
      await store.deleteTodo(1)

      // Assert
      expect(store.error).toBeNull()
    })
  })

  describe('Filter State - US-F6', () => {
    it('should initialize with currentFilter set to "all" - AC-F6.2', () => {
      /**
       * Test initial filter state.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: currentFilter should be "all"
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.currentFilter).toBe('all')
    })

    it('should load currentFilter from localStorage if available - AC-F6.5', () => {
      /**
       * Test filter persistence from localStorage.
       * 
       * Given: localStorage has a saved filter
       * When: Store is created
       * Then: currentFilter should be loaded from localStorage
       */
      // Arrange
      localStorage.setItem('todoFilter', 'pending')

      // Act
      const store = useTodoStore()

      // Assert
      expect(store.currentFilter).toBe('pending')

      // Cleanup
      localStorage.removeItem('todoFilter')
    })
  })

  describe('setFilter Action - AC-F6.3, AC-F6.5', () => {
    it('should update currentFilter when setFilter is called', () => {
      /**
       * Test filter update.
       * 
       * Given: Store is initialized
       * When: setFilter is called with "pending"
       * Then: currentFilter should be updated to "pending"
       */
      // Arrange
      const store = useTodoStore()
      expect(store.currentFilter).toBe('all')

      // Act
      store.setFilter('pending')

      // Assert
      expect(store.currentFilter).toBe('pending')
    })

    it('should save filter to localStorage - AC-F6.5', () => {
      /**
       * Test filter persistence to localStorage.
       * 
       * Given: Store is initialized
       * When: setFilter is called
       * Then: Filter should be saved to localStorage
       */
      // Arrange
      const store = useTodoStore()
      localStorage.removeItem('todoFilter') // Clean slate

      // Act
      store.setFilter('completed')

      // Assert
      expect(localStorage.getItem('todoFilter')).toBe('completed')

      // Cleanup
      localStorage.removeItem('todoFilter')
    })

    it('should accept all valid filter values', () => {
      /**
       * Test all valid filter values.
       * 
       * Given: Store is initialized
       * When: setFilter is called with each valid value
       * Then: currentFilter should update for each value
       */
      // Arrange
      const store = useTodoStore()
      const validFilters = ['all', 'pending', 'in_progress', 'completed']

      // Act & Assert
      validFilters.forEach(filter => {
        store.setFilter(filter)
        expect(store.currentFilter).toBe(filter)
      })
    })
  })

  describe('filteredAndSortedTodos Getter - Filter Logic - AC-F6.3', () => {
    it('should return all todos when filter is "all"', () => {
      /**
       * Test "all" filter returns all todos.
       * 
       * Given: Store has todos with various statuses
       * When: currentFilter is "all"
       * Then: All todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'in_progress', due_date: '2026-03-16' },
        { id: 3, title: 'Todo 3', status: 'completed', due_date: '2026-03-17' }
      ]
      store.currentFilter = 'all'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(3)
      expect(filtered.map(t => t.id)).toEqual([1, 2, 3])
    })

    it('should return only pending todos when filter is "pending"', () => {
      /**
       * Test "pending" filter.
       * 
       * Given: Store has todos with various statuses
       * When: currentFilter is "pending"
       * Then: Only pending todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'in_progress', due_date: '2026-03-16' },
        { id: 3, title: 'Todo 3', status: 'pending', due_date: '2026-03-17' }
      ]
      store.currentFilter = 'pending'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
      expect(filtered.every(t => t.status === 'pending')).toBe(true)
      expect(filtered.map(t => t.id)).toEqual([1, 3])
    })

    it('should return only in_progress todos when filter is "in_progress"', () => {
      /**
       * Test "in_progress" filter.
       * 
       * Given: Store has todos with various statuses
       * When: currentFilter is "in_progress"
       * Then: Only in_progress todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'in_progress', due_date: '2026-03-16' },
        { id: 3, title: 'Todo 3', status: 'in_progress', due_date: '2026-03-17' }
      ]
      store.currentFilter = 'in_progress'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
      expect(filtered.every(t => t.status === 'in_progress')).toBe(true)
      expect(filtered.map(t => t.id)).toEqual([2, 3])
    })

    it('should return only completed todos when filter is "completed"', () => {
      /**
       * Test "completed" filter.
       * 
       * Given: Store has todos with various statuses
       * When: currentFilter is "completed"
       * Then: Only completed todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'completed', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'in_progress', due_date: '2026-03-16' },
        { id: 3, title: 'Todo 3', status: 'completed', due_date: '2026-03-17' }
      ]
      store.currentFilter = 'completed'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
      expect(filtered.every(t => t.status === 'completed')).toBe(true)
      expect(filtered.map(t => t.id)).toEqual([1, 3])
    })

    it('should return empty array when no todos match filter', () => {
      /**
       * Test empty result for filter.
       * 
       * Given: Store has todos but none match the filter
       * When: currentFilter is set to a status with no todos
       * Then: Empty array should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'pending', due_date: '2026-03-16' }
      ]
      store.currentFilter = 'completed'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(0)
      expect(filtered).toEqual([])
    })
  })

  describe('todoCounts Getter - AC-F6.6', () => {
    it('should compute counts for each status', () => {
      /**
       * Test count computation.
       * 
       * Given: Store has todos with various statuses
       * When: todoCounts getter is accessed
       * Then: Should return correct count for each status
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending' },
        { id: 2, title: 'Todo 2', status: 'in_progress' },
        { id: 3, title: 'Todo 3', status: 'completed' },
        { id: 4, title: 'Todo 4', status: 'pending' },
        { id: 5, title: 'Todo 5', status: 'pending' }
      ]

      // Act
      const counts = store.todoCounts

      // Assert
      expect(counts.all).toBe(5)
      expect(counts.pending).toBe(3)
      expect(counts.in_progress).toBe(1)
      expect(counts.completed).toBe(1)
    })

    it('should return all zeros when no todos exist', () => {
      /**
       * Test counts with empty todos.
       * 
       * Given: Store has no todos
       * When: todoCounts getter is accessed
       * Then: All counts should be zero
       */
      // Arrange
      const store = useTodoStore()
      store.todos = []

      // Act
      const counts = store.todoCounts

      // Assert
      expect(counts.all).toBe(0)
      expect(counts.pending).toBe(0)
      expect(counts.in_progress).toBe(0)
      expect(counts.completed).toBe(0)
    })

    it('should update counts when todos change', () => {
      /**
       * Test reactive count updates.
       * 
       * Given: Store has initial todos
       * When: Todos array is modified
       * Then: Counts should update accordingly
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending' }
      ]
      expect(store.todoCounts.pending).toBe(1)

      // Act
      store.todos.push({ id: 2, title: 'Todo 2', status: 'pending' })

      // Assert
      expect(store.todoCounts.all).toBe(2)
      expect(store.todoCounts.pending).toBe(2)
    })
  })

  describe('Sort State - US-F7', () => {
    it('should initialize with sortBy set to "due_date" - AC-F7.2', () => {
      /**
       * Test initial sort field.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: sortBy should be "due_date"
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.sortBy).toBe('due_date')
    })

    it('should initialize with sortOrder set to "asc" - AC-F7.2', () => {
      /**
       * Test initial sort order.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: sortOrder should be "asc"
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.sortOrder).toBe('asc')
    })

    it('should load sortBy from localStorage if available - AC-F7.4', () => {
      /**
       * Test sort field persistence from localStorage.
       * 
       * Given: localStorage has saved sort settings
       * When: Store is created
       * Then: sortBy should be loaded from localStorage
       */
      // Arrange
      localStorage.setItem('todoSortBy', 'priority')

      // Act
      const store = useTodoStore()

      // Assert
      expect(store.sortBy).toBe('priority')

      // Cleanup
      localStorage.removeItem('todoSortBy')
    })

    it('should load sortOrder from localStorage if available - AC-F7.4', () => {
      /**
       * Test sort order persistence from localStorage.
       * 
       * Given: localStorage has saved sort order
       * When: Store is created
       * Then: sortOrder should be loaded from localStorage
       */
      // Arrange
      localStorage.setItem('todoSortOrder', 'desc')

      // Act
      const store = useTodoStore()

      // Assert
      expect(store.sortOrder).toBe('desc')

      // Cleanup
      localStorage.removeItem('todoSortOrder')
    })
  })

  describe('setSort Action - AC-F7.1, AC-F7.3, AC-F7.4', () => {
    it('should update sortBy and sortOrder when setSort is called', () => {
      /**
       * Test sort update.
       * 
       * Given: Store is initialized with defaults
       * When: setSort is called with new criteria
       * Then: sortBy and sortOrder should be updated
       */
      // Arrange
      const store = useTodoStore()
      expect(store.sortBy).toBe('due_date')
      expect(store.sortOrder).toBe('asc')

      // Act
      store.setSort({ sortBy: 'priority', order: 'desc' })

      // Assert
      expect(store.sortBy).toBe('priority')
      expect(store.sortOrder).toBe('desc')
    })

    it('should save sort settings to localStorage - AC-F7.4', () => {
      /**
       * Test sort persistence to localStorage.
       * 
       * Given: Store is initialized
       * When: setSort is called
       * Then: Sort settings should be saved to localStorage
       */
      // Arrange
      const store = useTodoStore()
      localStorage.removeItem('todoSortBy')
      localStorage.removeItem('todoSortOrder')

      // Act
      store.setSort({ sortBy: 'title', order: 'asc' })

      // Assert
      expect(localStorage.getItem('todoSortBy')).toBe('title')
      expect(localStorage.getItem('todoSortOrder')).toBe('asc')

      // Cleanup
      localStorage.removeItem('todoSortBy')
      localStorage.removeItem('todoSortOrder')
    })

    it('should accept all valid sortBy values - AC-F7.1', () => {
      /**
       * Test all valid sort fields.
       * 
       * Given: Store is initialized
       * When: setSort is called with each valid sortBy value
       * Then: sortBy should update for each value
       */
      // Arrange
      const store = useTodoStore()
      const validSortFields = ['due_date', 'priority', 'created_at', 'title']

      // Act & Assert
      validSortFields.forEach(field => {
        store.setSort({ sortBy: field, order: 'asc' })
        expect(store.sortBy).toBe(field)
      })
    })

    it('should accept both asc and desc order values - AC-F7.3', () => {
      /**
       * Test ascending and descending order.
       * 
       * Given: Store is initialized
       * When: setSort is called with different order values
       * Then: sortOrder should update correctly
       */
      // Arrange
      const store = useTodoStore()

      // Act & Assert - Ascending
      store.setSort({ sortBy: 'title', order: 'asc' })
      expect(store.sortOrder).toBe('asc')

      // Act & Assert - Descending
      store.setSort({ sortBy: 'title', order: 'desc' })
      expect(store.sortOrder).toBe('desc')
    })
  })

  describe('filteredAndSortedTodos Getter - Sort Logic', () => {
    it('should sort todos by due_date ascending - AC-F7.2', () => {
      /**
       * Test sorting by due date ascending.
       * 
       * Given: Store has todos with different due dates
       * When: sortBy is "due_date" and sortOrder is "asc"
       * Then: Todos should be sorted by due date from earliest to latest
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-20' },
        { id: 2, title: 'Todo 2', status: 'pending', due_date: '2026-03-15' },
        { id: 3, title: 'Todo 3', status: 'pending', due_date: '2026-03-18' }
      ]
      store.sortBy = 'due_date'
      store.sortOrder = 'asc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([2, 3, 1])
      expect(sorted[0].due_date).toBe('2026-03-15')
      expect(sorted[2].due_date).toBe('2026-03-20')
    })

    it('should sort todos by due_date descending - AC-F7.3', () => {
      /**
       * Test sorting by due date descending.
       * 
       * Given: Store has todos with different due dates
       * When: sortBy is "due_date" and sortOrder is "desc"
       * Then: Todos should be sorted by due date from latest to earliest
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-20' },
        { id: 2, title: 'Todo 2', status: 'pending', due_date: '2026-03-15' },
        { id: 3, title: 'Todo 3', status: 'pending', due_date: '2026-03-18' }
      ]
      store.sortBy = 'due_date'
      store.sortOrder = 'desc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([1, 3, 2])
      expect(sorted[0].due_date).toBe('2026-03-20')
      expect(sorted[2].due_date).toBe('2026-03-15')
    })

    it('should sort todos by priority ascending', () => {
      /**
       * Test sorting by priority ascending (low to high).
       * 
       * Given: Store has todos with different priorities
       * When: sortBy is "priority" and sortOrder is "asc"
       * Then: Todos should be sorted low, medium, high
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', priority: 'high', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 3, title: 'Todo 3', status: 'pending', priority: 'medium', due_date: '2026-03-15' }
      ]
      store.sortBy = 'priority'
      store.sortOrder = 'asc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([2, 3, 1])
      expect(sorted[0].priority).toBe('low')
      expect(sorted[2].priority).toBe('high')
    })

    it('should sort todos by priority descending', () => {
      /**
       * Test sorting by priority descending (high to low).
       * 
       * Given: Store has todos with different priorities
       * When: sortBy is "priority" and sortOrder is "desc"
       * Then: Todos should be sorted high, medium, low
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', priority: 'high', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 3, title: 'Todo 3', status: 'pending', priority: 'medium', due_date: '2026-03-15' }
      ]
      store.sortBy = 'priority'
      store.sortOrder = 'desc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([1, 3, 2])
      expect(sorted[0].priority).toBe('high')
      expect(sorted[2].priority).toBe('low')
    })

    it('should sort todos by title ascending', () => {
      /**
       * Test sorting by title alphabetically.
       * 
       * Given: Store has todos with different titles
       * When: sortBy is "title" and sortOrder is "asc"
       * Then: Todos should be sorted A to Z
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Zebra task', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Alpha task', status: 'pending', due_date: '2026-03-15' },
        { id: 3, title: 'Bravo task', status: 'pending', due_date: '2026-03-15' }
      ]
      store.sortBy = 'title'
      store.sortOrder = 'asc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([2, 3, 1])
      expect(sorted[0].title).toBe('Alpha task')
      expect(sorted[2].title).toBe('Zebra task')
    })

    it('should sort todos by title descending', () => {
      /**
       * Test sorting by title reverse alphabetically.
       * 
       * Given: Store has todos with different titles
       * When: sortBy is "title" and sortOrder is "desc"
       * Then: Todos should be sorted Z to A
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Zebra task', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Alpha task', status: 'pending', due_date: '2026-03-15' },
        { id: 3, title: 'Bravo task', status: 'pending', due_date: '2026-03-15' }
      ]
      store.sortBy = 'title'
      store.sortOrder = 'desc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([1, 3, 2])
      expect(sorted[0].title).toBe('Zebra task')
      expect(sorted[2].title).toBe('Alpha task')
    })

    it('should sort todos by created_at ascending', () => {
      /**
       * Test sorting by creation date ascending.
       * 
       * Given: Store has todos with different created_at timestamps
       * When: sortBy is "created_at" and sortOrder is "asc"
       * Then: Todos should be sorted from oldest to newest
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', created_at: '2026-03-15T12:00:00Z', due_date: '2026-03-20' },
        { id: 2, title: 'Todo 2', status: 'pending', created_at: '2026-03-10T12:00:00Z', due_date: '2026-03-20' },
        { id: 3, title: 'Todo 3', status: 'pending', created_at: '2026-03-12T12:00:00Z', due_date: '2026-03-20' }
      ]
      store.sortBy = 'created_at'
      store.sortOrder = 'asc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([2, 3, 1])
    })

    it('should sort todos by created_at descending', () => {
      /**
       * Test sorting by creation date descending.
       * 
       * Given: Store has todos with different created_at timestamps
       * When: sortBy is "created_at" and sortOrder is "desc"
       * Then: Todos should be sorted from newest to oldest
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', created_at: '2026-03-15T12:00:00Z', due_date: '2026-03-20' },
        { id: 2, title: 'Todo 2', status: 'pending', created_at: '2026-03-10T12:00:00Z', due_date: '2026-03-20' },
        { id: 3, title: 'Todo 3', status: 'pending', created_at: '2026-03-12T12:00:00Z', due_date: '2026-03-20' }
      ]
      store.sortBy = 'created_at'
      store.sortOrder = 'desc'

      // Act
      const sorted = store.filteredAndSortedTodos

      // Assert
      expect(sorted.map(t => t.id)).toEqual([1, 3, 2])
    })
  })

  describe('Search State - US-F8', () => {
    it('should initialize with empty searchQuery', () => {
      /**
       * Test initial search query state.
       * 
       * Given: Store is created
       * When: Store is accessed for the first time
       * Then: searchQuery should be empty string
       */
      // Arrange & Act
      const store = useTodoStore()

      // Assert
      expect(store.searchQuery).toBe('')
    })
  })

  describe('setSearchQuery Action - AC-F8.4', () => {
    it('should update searchQuery when setSearchQuery is called', () => {
      /**
       * Test search query update.
       * 
       * Given: Store is initialized
       * When: setSearchQuery is called with a query
       * Then: searchQuery should be updated
       */
      // Arrange
      const store = useTodoStore()
      expect(store.searchQuery).toBe('')

      // Act
      store.setSearchQuery('project')

      // Assert
      expect(store.searchQuery).toBe('project')
    })

    it('should accept empty string to clear search', () => {
      /**
       * Test clearing search query.
       * 
       * Given: Store has active search query
       * When: setSearchQuery is called with empty string
       * Then: searchQuery should be cleared
       */
      // Arrange
      const store = useTodoStore()
      store.searchQuery = 'existing query'

      // Act
      store.setSearchQuery('')

      // Assert
      expect(store.searchQuery).toBe('')
    })
  })

  describe('filteredAndSortedTodos Getter - Search Logic', () => {
    it('should return all todos when searchQuery is empty', () => {
      /**
       * Test no search returns all todos.
       * 
       * Given: Store has todos and empty search query
       * When: filteredAndSortedTodos is accessed
       * Then: All todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Complete project', description: 'TDD', status: 'pending', due_date: '2026-03-16' }
      ]
      store.searchQuery = ''

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
    })

    it('should filter todos by title - AC-F8.3', () => {
      /**
       * Test search by title.
       * 
       * Given: Store has todos with different titles
       * When: searchQuery matches some titles
       * Then: Only matching todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Complete project', description: 'Work', status: 'pending', due_date: '2026-03-16' },
        { id: 3, title: 'Buy supplies', description: 'Paper', status: 'pending', due_date: '2026-03-17' }
      ]
      store.searchQuery = 'Buy'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
      expect(filtered.map(t => t.id)).toEqual([1, 3])
    })

    it('should filter todos by description - AC-F8.3', () => {
      /**
       * Test search by description.
       * 
       * Given: Store has todos with different descriptions
       * When: searchQuery matches some descriptions
       * Then: Only matching todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Task 1', description: 'Complete the TDD assessment', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Task 2', description: 'Review code changes', status: 'pending', due_date: '2026-03-16' },
        { id: 3, title: 'Task 3', description: 'Write documentation', status: 'pending', due_date: '2026-03-17' }
      ]
      store.searchQuery = 'assessment'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(1)
    })

    it('should perform case-insensitive search - AC-F8.2', () => {
      /**
       * Test case-insensitive search.
       * 
       * Given: Store has todos with mixed case text
       * When: searchQuery is in different case
       * Then: Should match regardless of case
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy Groceries', description: 'MILK and eggs', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'complete PROJECT', description: 'tdd work', status: 'pending', due_date: '2026-03-16' }
      ]

      // Act & Assert - Uppercase query
      store.searchQuery = 'GROCERIES'
      let filtered = store.filteredAndSortedTodos
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(1)

      // Act & Assert - Lowercase query
      store.searchQuery = 'project'
      filtered = store.filteredAndSortedTodos
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(2)

      // Act & Assert - Mixed case query
      store.searchQuery = 'MiLk'
      filtered = store.filteredAndSortedTodos
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(1)
    })

    it('should search in both title and description', () => {
      /**
       * Test search across multiple fields.
       * 
       * Given: Store has todos
       * When: searchQuery matches either title or description
       * Then: All matching todos should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Schedule meeting', description: 'Buy supplies first', status: 'pending', due_date: '2026-03-16' },
        { id: 3, title: 'Review code', description: 'PR review', status: 'pending', due_date: '2026-03-17' }
      ]
      store.searchQuery = 'Buy'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
      expect(filtered.map(t => t.id)).toEqual([1, 2])
    })

    it('should return empty array when no todos match search - AC-F8.6', () => {
      /**
       * Test no results for search.
       * 
       * Given: Store has todos
       * When: searchQuery matches no todos
       * Then: Empty array should be returned
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Complete project', description: 'Work', status: 'pending', due_date: '2026-03-16' }
      ]
      store.searchQuery = 'nonexistent query'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(0)
      expect(filtered).toEqual([])
    })

    it('should handle partial word matches', () => {
      /**
       * Test partial string matching.
       * 
       * Given: Store has todos
       * When: searchQuery is a partial word
       * Then: Should match todos containing that substring
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Implementation task', description: 'Code', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Testing phase', description: 'Implement tests', status: 'pending', due_date: '2026-03-16' }
      ]
      store.searchQuery = 'Implement'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(2)
    })

    it('should handle special characters in search query', () => {
      /**
       * Test search with special characters.
       * 
       * Given: Store has todos with special characters
       * When: searchQuery contains special characters
       * Then: Should match correctly
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Fix bug #123', description: 'Critical issue', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Update docs', description: 'Version 2.0', status: 'pending', due_date: '2026-03-16' }
      ]
      store.searchQuery = '#123'

      // Act
      const filtered = store.filteredAndSortedTodos

      // Assert
      expect(filtered).toHaveLength(1)
      expect(filtered[0].id).toBe(1)
    })
  })

  describe('Combined Filter, Sort, and Search - AC-F7.5', () => {
    it('should apply filter, then search, then sort', () => {
      /**
       * Test combined filter, search, and sort.
       * 
       * Given: Store has multiple todos
       * When: Filter, search, and sort are all active
       * Then: Should return correctly filtered, searched, and sorted results
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-20', priority: 'low' },
        { id: 2, title: 'Buy supplies', description: 'Paper', status: 'pending', due_date: '2026-03-15', priority: 'high' },
        { id: 3, title: 'Complete project', description: 'TDD', status: 'in_progress', due_date: '2026-03-16', priority: 'high' },
        { id: 4, title: 'Buy tickets', description: 'Show', status: 'completed', due_date: '2026-03-14', priority: 'medium' }
      ]
      store.currentFilter = 'pending'
      store.searchQuery = 'Buy'
      store.sortBy = 'due_date'
      store.sortOrder = 'asc'

      // Act
      const result = store.filteredAndSortedTodos

      // Assert - Should have only pending todos matching "Buy", sorted by due_date asc
      expect(result).toHaveLength(2)
      expect(result[0].id).toBe(2) // Buy supplies, 2026-03-15
      expect(result[1].id).toBe(1) // Buy groceries, 2026-03-20
      expect(result.every(t => t.status === 'pending')).toBe(true)
      expect(result.every(t => t.title.toLowerCase().includes('buy'))).toBe(true)
    })

    it('should apply filter and sort without search', () => {
      /**
       * Test filter and sort without search.
       * 
       * Given: Store has multiple todos
       * When: Only filter and sort are active
       * Then: Should return filtered and sorted results
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Task A', status: 'pending', priority: 'high', due_date: '2026-03-15' },
        { id: 2, title: 'Task B', status: 'pending', priority: 'low', due_date: '2026-03-15' },
        { id: 3, title: 'Task C', status: 'completed', priority: 'high', due_date: '2026-03-15' }
      ]
      store.currentFilter = 'pending'
      store.sortBy = 'priority'
      store.sortOrder = 'desc'
      store.searchQuery = ''

      // Act
      const result = store.filteredAndSortedTodos

      // Assert
      expect(result).toHaveLength(2)
      expect(result[0].id).toBe(1) // High priority first
      expect(result[1].id).toBe(2) // Low priority second
    })

    it('should apply search and sort without filter (filter is "all")', () => {
      /**
       * Test search and sort with "all" filter.
       * 
       * Given: Store has multiple todos
       * When: Filter is "all", search and sort are active
       * Then: Should return searched and sorted results from all todos
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Complete project', status: 'pending', due_date: '2026-03-20' },
        { id: 2, title: 'Complete review', status: 'in_progress', due_date: '2026-03-15' },
        { id: 3, title: 'Complete docs', status: 'completed', due_date: '2026-03-18' }
      ]
      store.currentFilter = 'all'
      store.searchQuery = 'Complete'
      store.sortBy = 'due_date'
      store.sortOrder = 'asc'

      // Act
      const result = store.filteredAndSortedTodos

      // Assert
      expect(result).toHaveLength(3)
      expect(result.map(t => t.id)).toEqual([2, 3, 1]) // Sorted by due_date asc
    })

    it('should return empty array when combined filters yield no results', () => {
      /**
       * Test combined filters with no matches.
       * 
       * Given: Store has todos
       * When: Combined filter, search, and sort yield no matches
       * Then: Should return empty array
       */
      // Arrange
      const store = useTodoStore()
      store.todos = [
        { id: 1, title: 'Buy groceries', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Complete project', status: 'completed', due_date: '2026-03-16' }
      ]
      store.currentFilter = 'in_progress' // No in_progress todos
      store.searchQuery = 'project' // Would match id:2 but status is completed
      store.sortBy = 'due_date'
      store.sortOrder = 'asc'

      // Act
      const result = store.filteredAndSortedTodos

      // Assert
      expect(result).toHaveLength(0)
      expect(result).toEqual([])
    })
  })
})
