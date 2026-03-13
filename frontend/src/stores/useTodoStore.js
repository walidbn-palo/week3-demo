import { defineStore } from 'pinia'
import { todoApi } from '@/services/todoApi'
import { saveToLocalStorage, loadFromLocalStorage } from '@/utils/storage'
import { formatErrorMessage } from '@/utils/errorUtils'

/**
 * Todo store for managing todo state.
 */
export const useTodoStore = defineStore('todo', {
  state: () => {
    // Load persisted filter/sort from localStorage
    const currentFilter = loadFromLocalStorage('todoFilter', 'all')
    const sortBy = loadFromLocalStorage('todoSortBy', 'due_date')
    const sortOrder = loadFromLocalStorage('todoSortOrder', 'asc')

    return {
      todos: [],
      loading: false,
      error: null,
      currentFilter,
      sortBy,
      sortOrder,
      searchQuery: ''
    }
  },

  getters: {
    /**
     * Get all todos.
     */
    allTodos: (state) => state.todos,

    /**
     * Get only pending todos.
     */
    pendingTodos: (state) => state.todos.filter(todo => todo.status === 'pending'),

    /**
     * Get only completed todos.
     */
    completedTodos: (state) => state.todos.filter(todo => todo.status === 'completed'),

    /**
     * Check if there are any todos.
     */
    hasTodos: (state) => state.todos.length > 0,

    /**
     * Get counts for each status filter.
     */
    todoCounts: (state) => ({
      all: state.todos.length,
      pending: state.todos.filter(t => t.status === 'pending').length,
      in_progress: state.todos.filter(t => t.status === 'in_progress').length,
      completed: state.todos.filter(t => t.status === 'completed').length
    }),

    /**
     * Get filtered, searched, and sorted todos.
     */
    filteredAndSortedTodos: (state) => {
      let result = [...state.todos]

      // Apply filter
      if (state.currentFilter !== 'all') {
        result = result.filter(todo => todo.status === state.currentFilter)
      }

      // Apply search
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase()
        result = result.filter(todo =>
          todo.title.toLowerCase().includes(query) ||
          (todo.description && todo.description.toLowerCase().includes(query))
        )
      }

      // Apply sort
      result.sort((a, b) => {
        let comparison = 0

        if (state.sortBy === 'priority') {
          const priorityMap = { low: 1, medium: 2, high: 3 }
          comparison = priorityMap[a.priority] - priorityMap[b.priority]
        } else if (state.sortBy === 'due_date' || state.sortBy === 'created_at') {
          const dateA = new Date(a[state.sortBy])
          const dateB = new Date(b[state.sortBy])
          comparison = dateA - dateB
        } else if (state.sortBy === 'title') {
          comparison = a.title.localeCompare(b.title)
        }

        return state.sortOrder === 'asc' ? comparison : -comparison
      })

      return result
    }
  },

  actions: {
    /**
     * Fetch all todos from the API.
     */
    async fetchTodos() {
      this.loading = true
      this.error = null

      try {
        const todos = await todoApi.getAll()
        this.todos = Array.isArray(todos) ? todos : []
      } catch (error) {
        this.error = error.message || 'Failed to fetch todos'
      } finally {
        this.loading = false
      }
    },

    /**
     * Create a new todo.
     */
    async createTodo(todoData) {
      this.loading = true
      this.error = null

      try {
        const createdTodo = await todoApi.create(todoData)
        if (!Array.isArray(this.todos)) {
          this.todos = []
        }
        this.todos.push(createdTodo)
        return createdTodo
      } catch (error) {
        this.error = formatErrorMessage(error, 'create todo')
        // Don't re-throw - just set error state
      } finally {
        this.loading = false
      }
    },

    /**
     * Update an existing todo.
     */
    async updateTodo(id, updateData) {
      this.loading = true
      this.error = null

      try {
        const updatedTodo = await todoApi.update(id, updateData)
        
        // Find and replace todo in array
        const index = this.todos.findIndex(t => t.id === id)
        if (index !== -1) {
          this.todos[index] = updatedTodo
        }
        
        return updatedTodo
      } catch (error) {
        this.error = formatErrorMessage(error, 'update todo')
        // Don't re-throw - just set error state
      } finally {
        this.loading = false
      }
    },

    /**
     * Delete a todo.
     */
    async deleteTodo(id) {
      this.loading = true
      this.error = null

      try {
        await todoApi.delete(id)
        
        // Remove todo from array
        const index = this.todos.findIndex(t => t.id === id)
        if (index !== -1) {
          this.todos.splice(index, 1)
        }
        
        return true
      } catch (error) {
        this.error = formatErrorMessage(error, 'delete todo')
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Set the current filter and persist to localStorage.
     */
    setFilter(filter) {
      this.currentFilter = filter
      saveToLocalStorage('todoFilter', filter)
    },

    /**
     * Set sort options and persist to localStorage.
     */
    setSort({ sortBy, order }) {
      if (sortBy) {
        this.sortBy = sortBy
        saveToLocalStorage('todoSortBy', sortBy)
      }
      if (order) {
        this.sortOrder = order
        saveToLocalStorage('todoSortOrder', order)
      }
    },

    /**
     * Set the search query.
     */
    setSearchQuery(query) {
      this.searchQuery = query
    }
  }
})
