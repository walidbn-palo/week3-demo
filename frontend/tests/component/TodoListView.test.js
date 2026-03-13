import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TodoListView from '@/views/TodoListView.vue'
import TodoList from '@/components/features/TodoList.vue'
import { useTodoStore } from '@/stores/useTodoStore'

// Mock the store
vi.mock('@/stores/useTodoStore')

describe('TodoListView Component', () => {
  let wrapper
  let mockStore

  beforeEach(() => {
    setActivePinia(createPinia())
    
    // Create a mock store with default values
    const _todos = []
    mockStore = {
      get todos() { return _todos },
      set todos(value) { 
        _todos.length = 0
        _todos.push(...value)
        // Auto-sync filteredAndSortedTodos with todos
        this.filteredAndSortedTodos = value
      },
      loading: false,
      error: null,
      fetchTodos: vi.fn(),
      hasTodos: false,
      // Cycle 5: Filtering, sorting, search
      currentFilter: 'all',
      sortBy: 'due_date',
      sortOrder: 'asc',
      searchQuery: '',
      filteredAndSortedTodos: [],
      todoCounts: { all: 0, pending: 0, in_progress: 0, completed: 0 },
      setFilter: vi.fn(),
      setSort: vi.fn(),
      setSearchQuery: vi.fn()
    }

    useTodoStore.mockReturnValue(mockStore)
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  describe('Component Lifecycle', () => {
    it('should call fetchTodos on component mount', () => {
      /**
       * Test that todos are fetched when component mounts.
       * 
       * Given: Component is about to mount
       * When: Component is mounted
       * Then: fetchTodos should be called
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      expect(mockStore.fetchTodos).toHaveBeenCalledTimes(1)
    })

    it('should call fetchTodos only once on mount', () => {
      /**
       * Test that fetchTodos is not called multiple times.
       * 
       * Given: Component is mounted
       * When: Component finishes mounting
       * Then: fetchTodos should be called exactly once
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      expect(mockStore.fetchTodos).toHaveBeenCalledTimes(1)
    })
  })

  describe('Loading State - AC-F1.5', () => {
    it('should display loading indicator when loading is true', () => {
      /**
       * Test loading state display.
       * 
       * Given: Store loading state is true
       * When: Component is rendered
       * Then: Loading indicator should be displayed
       */
      // Arrange
      mockStore.loading = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const loadingElement = wrapper.find('[data-testid="loading-indicator"]')
      expect(loadingElement.exists()).toBe(true)
      expect(loadingElement.text()).toContain('Loading')
    })

    it('should not display loading indicator when loading is false', () => {
      /**
       * Test loading indicator hidden when not loading.
       * 
       * Given: Store loading state is false
       * When: Component is rendered
       * Then: Loading indicator should not be displayed
       */
      // Arrange
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const loadingElement = wrapper.find('[data-testid="loading-indicator"]')
      expect(loadingElement.exists()).toBe(false)
    })

    it('should hide other content while loading', () => {
      /**
       * Test that content is hidden during loading.
       * 
       * Given: Store is in loading state
       * When: Component is rendered
       * Then: Todo list and empty state should not be displayed
       */
      // Arrange
      mockStore.loading = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      const emptyState = wrapper.find('[data-testid="empty-state"]')
      expect(todoList.exists()).toBe(false)
      expect(emptyState.exists()).toBe(false)
    })
  })

  describe('Error State - AC-F1.4', () => {
    it('should display error message when error exists', () => {
      /**
       * Test error message display.
       * 
       * Given: Store has an error
       * When: Component is rendered
       * Then: Error message should be displayed
       */
      // Arrange
      mockStore.error = 'Failed to fetch todos from server'
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const errorElement = wrapper.find('[data-testid="error-message"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain('Failed to fetch todos')
    })

    it('should display user-friendly error message for network errors', () => {
      /**
       * Test network error message formatting.
       * 
       * Given: API request fails with network error
       * When: Component is rendered with error
       * Then: User-friendly error message should be displayed
       */
      // Arrange
      mockStore.error = 'Network Error: Failed to fetch todos'
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const errorElement = wrapper.find('[data-testid="error-message"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toMatch(/error|failed/i)
    })

    it('should not display error message when error is null', () => {
      /**
       * Test no error message when no error.
       * 
       * Given: Store has no error
       * When: Component is rendered
       * Then: Error message should not be displayed
       */
      // Arrange
      mockStore.error = null
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const errorElement = wrapper.find('[data-testid="error-message"]')
      expect(errorElement.exists()).toBe(false)
    })

    it('should hide todo list when error exists', () => {
      /**
       * Test that todo list is hidden on error.
       * 
       * Given: Store has an error
       * When: Component is rendered
       * Then: Todo list should not be displayed
       */
      // Arrange
      mockStore.error = 'API Error'
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.exists()).toBe(false)
    })
  })

  describe('Empty State - AC-F1.2', () => {
    it('should display "No TODOs yet" message when todos array is empty', () => {
      /**
       * Test empty state message display.
       * 
       * Given: Store has no todos
       * When: Component is rendered
       * Then: Empty state message should be displayed
       */
      // Arrange
      mockStore.todos = []
      mockStore.hasTodos = false
      mockStore.loading = false
      mockStore.error = null

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const emptyState = wrapper.find('[data-testid="empty-state"]')
      expect(emptyState.exists()).toBe(true)
      expect(emptyState.text()).toContain('No TODOs yet')
    })

    it('should not display empty state when todos exist', () => {
      /**
       * Test empty state hidden when todos exist.
       * 
       * Given: Store has todos
       * When: Component is rendered
       * Then: Empty state message should not be displayed
       */
      // Arrange
      mockStore.todos = [
        { id: 1, title: 'Test Todo', description: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      mockStore.hasTodos = true
      mockStore.loading = false
      mockStore.error = null

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const emptyState = wrapper.find('[data-testid="empty-state"]')
      expect(emptyState.exists()).toBe(false)
    })

    it('should not display empty state while loading', () => {
      /**
       * Test empty state hidden during loading.
       * 
       * Given: Store is loading with no todos
       * When: Component is rendered
       * Then: Empty state should not be displayed
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = true
      mockStore.error = null

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const emptyState = wrapper.find('[data-testid="empty-state"]')
      expect(emptyState.exists()).toBe(false)
    })
  })

  describe('Todo List Display - AC-F1.1 & AC-F1.3', () => {
    it('should render TodoList component when todos exist', () => {
      /**
       * Test TodoList component rendering.
       * 
       * Given: Store has todos
       * When: Component is rendered
       * Then: TodoList component should be rendered
       */
      // Arrange
      mockStore.todos = [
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
      mockStore.hasTodos = true
      mockStore.loading = false
      mockStore.error = null

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.exists()).toBe(true)
    })

    it('should pass todos prop to TodoList component', () => {
      /**
       * Test todos prop passing to TodoList.
       * 
       * Given: Store has todos
       * When: TodoList component is rendered
       * Then: todos prop should be passed with correct data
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
      mockStore.todos = mockTodos
      mockStore.hasTodos = true
      mockStore.loading = false
      mockStore.error = null

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.props('todos')).toEqual(mockTodos)
    })

    it('should not render TodoList when loading', () => {
      /**
       * Test TodoList hidden during loading.
       * 
       * Given: Store is loading
       * When: Component is rendered
       * Then: TodoList component should not be rendered
       */
      // Arrange
      mockStore.todos = [
        { id: 1, title: 'Test', description: 'Test', status: 'pending', due_date: '2026-03-15' }
      ]
      mockStore.loading = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.exists()).toBe(false)
    })

    it('should not render TodoList when error exists', () => {
      /**
       * Test TodoList hidden when error exists.
       * 
       * Given: Store has an error
       * When: Component is rendered
       * Then: TodoList component should not be rendered
       */
      // Arrange
      mockStore.todos = []
      mockStore.error = 'Network Error'
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.exists()).toBe(false)
    })
  })

  describe('Component Structure', () => {
    it('should have proper semantic HTML structure', () => {
      /**
       * Test component HTML structure.
       * 
       * Given: Component is rendered
       * When: DOM is inspected
       * Then: Component should have proper semantic structure
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const container = wrapper.find('[data-testid="todo-list-view"]')
      expect(container.exists()).toBe(true)
    })

    it('should have accessible page title', () => {
      /**
       * Test page title exists.
       * 
       * Given: Component is rendered
       * When: Page is viewed
       * Then: Page title should be present
       */
      // Arrange
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const title = wrapper.find('h1')
      expect(title.exists()).toBe(true)
      expect(title.text()).toMatch(/todo|list/i)
    })
  })

  describe('Create TODO Integration - AC-F2', () => {
    it('should show CreateTodoForm when add button is clicked', async () => {
      /**
       * Test that clicking add button shows the create form.
       * 
       * Given: Component is rendered with todos
       * When: User clicks the "Add TODO" button
       * Then: CreateTodoForm should be displayed
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = false
      wrapper = mount(TodoListView)
      
      const addButton = wrapper.find('[data-testid="add-todo-button"]')
      expect(addButton.exists()).toBe(true)

      // Act
      await addButton.trigger('click')
      await wrapper.vm.$nextTick()

      // Assert
      const createForm = wrapper.findComponent({ name: 'CreateTodoForm' })
      expect(createForm.exists()).toBe(true)
    })

    it('should hide form after TODO is created', async () => {
      /**
       * Test that form is hidden after successful creation.
       * 
       * Given: CreateTodoForm is visible
       * When: User successfully creates a TODO
       * Then: The form should be hidden
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = false
      wrapper = mount(TodoListView)
      
      // Show the form first
      await wrapper.find('[data-testid="add-todo-button"]').trigger('click')
      await wrapper.vm.$nextTick()
      
      const createForm = wrapper.findComponent({ name: 'CreateTodoForm' })
      expect(createForm.exists()).toBe(true)

      // Act
      const newTodo = {
        id: 1,
        title: 'Buy groceries',
        status: 'pending',
        priority: 'medium'
      }
      createForm.vm.$emit('created', newTodo)
      await wrapper.vm.$nextTick()

      // Assert
      const formAfterCreate = wrapper.findComponent({ name: 'CreateTodoForm' })
      expect(formAfterCreate.exists()).toBe(false)
    })

    it('should refresh list after TODO is created', async () => {
      /**
       * Test that todo list is refreshed after creation.
       * 
       * Given: CreateTodoForm is visible
       * When: User successfully creates a TODO
       * Then: fetchTodos should be called to refresh the list
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = false
      mockStore.fetchTodos = vi.fn()
      wrapper = mount(TodoListView)
      
      // Show the form first
      await wrapper.find('[data-testid="add-todo-button"]').trigger('click')
      await wrapper.vm.$nextTick()
      
      const createForm = wrapper.findComponent({ name: 'CreateTodoForm' })
      
      // Clear the initial fetchTodos call from mount
      mockStore.fetchTodos.mockClear()

      // Act
      const newTodo = {
        id: 1,
        title: 'Buy groceries',
        status: 'pending',
        priority: 'medium'
      }
      createForm.vm.$emit('created', newTodo)
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.fetchTodos).toHaveBeenCalledTimes(1)
    })

    it('should hide form when cancel is clicked', async () => {
      /**
       * Test that form is hidden when user cancels.
       * 
       * Given: CreateTodoForm is visible
       * When: User clicks cancel
       * Then: The form should be hidden without API calls
       */
      // Arrange
      mockStore.todos = []
      mockStore.loading = false
      mockStore.fetchTodos = vi.fn()
      wrapper = mount(TodoListView)
      
      // Show the form first
      await wrapper.find('[data-testid="add-todo-button"]').trigger('click')
      await wrapper.vm.$nextTick()
      
      const createForm = wrapper.findComponent({ name: 'CreateTodoForm' })
      expect(createForm.exists()).toBe(true)
      
      // Clear the initial fetchTodos call from mount
      mockStore.fetchTodos.mockClear()

      // Act
      createForm.vm.$emit('cancel')
      await wrapper.vm.$nextTick()

      // Assert
      const formAfterCancel = wrapper.findComponent({ name: 'CreateTodoForm' })
      expect(formAfterCancel.exists()).toBe(false)
      expect(mockStore.fetchTodos).not.toHaveBeenCalled()
    })
  })

  describe('Filter Integration - US-F6', () => {
    beforeEach(() => {
      mockStore.todos = [
        { id: 1, title: 'Todo 1', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo 2', status: 'in_progress', due_date: '2026-03-16' },
        { id: 3, title: 'Todo 3', status: 'completed', due_date: '2026-03-17' }
      ]
      mockStore.loading = false
      mockStore.error = null
      mockStore.hasTodos = true
      mockStore.currentFilter = 'all'
      mockStore.filteredAndSortedTodos = mockStore.todos
      mockStore.setFilter = vi.fn()
      mockStore.todoCounts = { all: 3, pending: 1, in_progress: 1, completed: 1 }
    })

    it('should render FilterTabs component - AC-F6.1', () => {
      /**
       * Test FilterTabs component rendering.
       * 
       * Given: TodoListView is mounted with todos
       * When: Component is rendered
       * Then: FilterTabs component should be present
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      expect(wrapper.findComponent({ name: 'FilterTabs' }).exists()).toBe(true)
    })

    it('should pass activeFilter prop to FilterTabs', () => {
      /**
       * Test filter prop passing.
       * 
       * Given: Store has currentFilter set to "pending"
       * When: TodoListView is rendered
       * Then: FilterTabs should receive "pending" as activeFilter prop
       */
      // Arrange
      mockStore.currentFilter = 'pending'

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const filterTabs = wrapper.findComponent({ name: 'FilterTabs' })
      expect(filterTabs.props('activeFilter')).toBe('pending')
    })

    it('should pass todoCounts to FilterTabs - AC-F6.6', () => {
      /**
       * Test todo counts prop passing.
       * 
       * Given: Store has todoCounts computed
       * When: TodoListView is rendered
       * Then: FilterTabs should receive todoCounts prop
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      const filterTabs = wrapper.findComponent({ name: 'FilterTabs' })
      expect(filterTabs.props('todoCounts')).toEqual({ all: 3, pending: 1, in_progress: 1, completed: 1 })
    })

    it('should call store.setFilter when filter changes - AC-F6.3', async () => {
      /**
       * Test filter change handling.
       * 
       * Given: TodoListView is mounted
       * When: FilterTabs emits filter-change event
       * Then: Store setFilter should be called with new filter
       */
      // Arrange
      wrapper = mount(TodoListView)
      const filterTabs = wrapper.findComponent({ name: 'FilterTabs' })

      // Act
      filterTabs.vm.$emit('filter-change', 'completed')
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.setFilter).toHaveBeenCalledWith('completed')
    })

    it('should display filtered todos from store', () => {
      /**
       * Test display of filtered todos.
       * 
       * Given: Store returns filtered todos
       * When: TodoListView is rendered
       * Then: TodoList should receive filtered todos
       */
      // Arrange
      mockStore.filteredAndSortedTodos = [
        { id: 3, title: 'Todo 3', status: 'completed', due_date: '2026-03-17' }
      ]

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.props('todos')).toEqual(mockStore.filteredAndSortedTodos)
      expect(todoList.props('todos')).toHaveLength(1)
    })

    it('should show empty state when filter yields no results', () => {
      /**
       * Test empty state with active filter.
       * 
       * Given: Filter is active but no todos match
       * When: TodoListView is rendered
       * Then: Should show empty state message
       */
      // Arrange
      mockStore.filteredAndSortedTodos = []
      mockStore.currentFilter = 'completed'
      mockStore.hasTodos = true // Has todos but none match filter

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const emptyState = wrapper.find('[data-testid="filter-empty-state"]')
      expect(emptyState.exists()).toBe(true)
      expect(emptyState.text()).toContain('No todos match')
    })
  })

  describe('Sort Integration - US-F7', () => {
    beforeEach(() => {
      mockStore.todos = [
        { id: 1, title: 'Todo A', status: 'pending', due_date: '2026-03-15', priority: 'high' },
        { id: 2, title: 'Todo B', status: 'in_progress', due_date: '2026-03-16', priority: 'low' },
        { id: 3, title: 'Todo C', status: 'completed', due_date: '2026-03-14', priority: 'medium' }
      ]
      mockStore.loading = false
      mockStore.error = null
      mockStore.hasTodos = true
      mockStore.sortBy = 'due_date'
      mockStore.sortOrder = 'asc'
      mockStore.filteredAndSortedTodos = mockStore.todos
      mockStore.setSort = vi.fn()
    })

    it('should render SortDropdown component - AC-F7.1', () => {
      /**
       * Test SortDropdown component rendering.
       * 
       * Given: TodoListView is mounted with todos
       * When: Component is rendered
       * Then: SortDropdown component should be present
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      expect(wrapper.findComponent({ name: 'SortDropdown' }).exists()).toBe(true)
    })

    it('should pass currentSort prop to SortDropdown', () => {
      /**
       * Test sort prop passing.
       * 
       * Given: Store has sortBy set to "priority"
       * When: TodoListView is rendered
       * Then: SortDropdown should receive "priority" as currentSort prop
       */
      // Arrange
      mockStore.sortBy = 'priority'

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const sortDropdown = wrapper.findComponent({ name: 'SortDropdown' })
      expect(sortDropdown.props('currentSort')).toBe('priority')
    })

    it('should pass currentOrder prop to SortDropdown - AC-F7.3', () => {
      /**
       * Test sort order prop passing.
       * 
       * Given: Store has sortOrder set to "desc"
       * When: TodoListView is rendered
       * Then: SortDropdown should receive "desc" as currentOrder prop
       */
      // Arrange
      mockStore.sortOrder = 'desc'

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const sortDropdown = wrapper.findComponent({ name: 'SortDropdown' })
      expect(sortDropdown.props('currentOrder')).toBe('desc')
    })

    it('should call store.setSort when sort changes', async () => {
      /**
       * Test sort change handling.
       * 
       * Given: TodoListView is mounted
       * When: SortDropdown emits sort-change event
       * Then: Store setSort should be called with new sort criteria
       */
      // Arrange
      wrapper = mount(TodoListView)
      const sortDropdown = wrapper.findComponent({ name: 'SortDropdown' })

      // Act
      sortDropdown.vm.$emit('sort-change', { sortBy: 'title', order: 'desc' })
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.setSort).toHaveBeenCalledWith({ sortBy: 'title', order: 'desc' })
    })

    it('should display sorted todos from store - AC-F7.5', () => {
      /**
       * Test display of sorted todos.
       * 
       * Given: Store returns sorted todos
       * When: TodoListView is rendered
       * Then: TodoList should receive todos in sorted order
       */
      // Arrange
      mockStore.filteredAndSortedTodos = [
        { id: 3, title: 'Todo C', status: 'completed', due_date: '2026-03-14' },
        { id: 1, title: 'Todo A', status: 'pending', due_date: '2026-03-15' },
        { id: 2, title: 'Todo B', status: 'in_progress', due_date: '2026-03-16' }
      ]

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.props('todos')[0].id).toBe(3)
      expect(todoList.props('todos')[1].id).toBe(1)
      expect(todoList.props('todos')[2].id).toBe(2)
    })
  })

  describe('Search Integration - US-F8', () => {
    beforeEach(() => {
      mockStore.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk and eggs', status: 'pending' },
        { id: 2, title: 'Complete project', description: 'TDD assessment', status: 'in_progress' },
        { id: 3, title: 'Call dentist', description: 'Schedule appointment', status: 'pending' }
      ]
      mockStore.loading = false
      mockStore.error = null
      mockStore.hasTodos = true
      mockStore.searchQuery = ''
      mockStore.filteredAndSortedTodos = mockStore.todos
      mockStore.setSearchQuery = vi.fn()
    })

    it('should render SearchInput component - AC-F8.1', () => {
      /**
       * Test SearchInput component rendering.
       * 
       * Given: TodoListView is mounted with todos
       * When: Component is rendered
       * Then: SearchInput component should be present
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      expect(wrapper.findComponent({ name: 'SearchInput' }).exists()).toBe(true)
    })

    it('should bind searchQuery to SearchInput modelValue', () => {
      /**
       * Test search query binding.
       * 
       * Given: Store has searchQuery set
       * When: TodoListView is rendered
       * Then: SearchInput should receive searchQuery as modelValue
       */
      // Arrange
      mockStore.searchQuery = 'groceries'

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const searchInput = wrapper.findComponent({ name: 'SearchInput' })
      expect(searchInput.props('modelValue')).toBe('groceries')
    })

    it('should pass placeholder to SearchInput', () => {
      /**
       * Test placeholder prop passing.
       * 
       * Given: TodoListView is mounted
       * When: Component is rendered
       * Then: SearchInput should receive placeholder prop
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      const searchInput = wrapper.findComponent({ name: 'SearchInput' })
      expect(searchInput.props('placeholder')).toBeTruthy()
    })

    it('should call store.setSearchQuery when search changes - AC-F8.4', async () => {
      /**
       * Test search query update handling.
       * 
       * Given: TodoListView is mounted
       * When: SearchInput emits update:modelValue event
       * Then: Store setSearchQuery should be called with new query
       */
      // Arrange
      wrapper = mount(TodoListView)
      const searchInput = wrapper.findComponent({ name: 'SearchInput' })

      // Act
      searchInput.vm.$emit('update:modelValue', 'project')
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.setSearchQuery).toHaveBeenCalledWith('project')
    })

    it('should call store.setSearchQuery with empty string when cleared - AC-F8.5', async () => {
      /**
       * Test search clear handling.
       * 
       * Given: TodoListView is mounted with active search
       * When: SearchInput emits clear event
       * Then: Store setSearchQuery should be called with empty string
       */
      // Arrange
      mockStore.searchQuery = 'groceries'
      wrapper = mount(TodoListView)
      const searchInput = wrapper.findComponent({ name: 'SearchInput' })

      // Act
      searchInput.vm.$emit('clear')
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.setSearchQuery).toHaveBeenCalledWith('')
    })

    it('should display filtered search results from store', () => {
      /**
       * Test display of search results.
       * 
       * Given: Store returns search-filtered todos
       * When: TodoListView is rendered
       * Then: TodoList should receive filtered todos
       */
      // Arrange
      mockStore.searchQuery = 'project'
      mockStore.filteredAndSortedTodos = [
        { id: 2, title: 'Complete project', description: 'TDD assessment', status: 'in_progress' }
      ]

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.props('todos')).toHaveLength(1)
      expect(todoList.props('todos')[0].title).toBe('Complete project')
    })

    it('should show "No results" message when search yields no results - AC-F8.6', () => {
      /**
       * Test no results message.
       * 
       * Given: Search is active but no todos match
       * When: TodoListView is rendered
       * Then: Should show no results message
       */
      // Arrange
      mockStore.searchQuery = 'nonexistent'
      mockStore.filteredAndSortedTodos = []
      mockStore.hasTodos = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const noResults = wrapper.find('[data-testid="search-no-results"]')
      expect(noResults.exists()).toBe(true)
      expect(noResults.text()).toContain('No results')
    })
  })

  describe('Combined Filter, Sort, and Search - AC-F7.5', () => {
    beforeEach(() => {
      mockStore.todos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', due_date: '2026-03-15', priority: 'high' },
        { id: 2, title: 'Complete project', description: 'TDD', status: 'in_progress', due_date: '2026-03-16', priority: 'high' },
        { id: 3, title: 'Buy supplies', description: 'Paper', status: 'pending', due_date: '2026-03-14', priority: 'low' },
        { id: 4, title: 'Review code', description: 'PR review', status: 'completed', due_date: '2026-03-17', priority: 'medium' }
      ]
      mockStore.loading = false
      mockStore.error = null
      mockStore.hasTodos = true
      mockStore.currentFilter = 'all'
      mockStore.sortBy = 'due_date'
      mockStore.sortOrder = 'asc'
      mockStore.searchQuery = ''
      mockStore.filteredAndSortedTodos = mockStore.todos
      mockStore.setFilter = vi.fn()
      mockStore.setSort = vi.fn()
      mockStore.setSearchQuery = vi.fn()
    })

    it('should apply filter, sort, and search together', () => {
      /**
       * Test combined filtering, sorting, and searching.
       * 
       * Given: Filter is "pending", sort is "priority desc", search is "Buy"
       * When: TodoListView is rendered
       * Then: Should display filtered, sorted, and searched results
       */
      // Arrange
      mockStore.currentFilter = 'pending'
      mockStore.sortBy = 'priority'
      mockStore.sortOrder = 'desc'
      mockStore.searchQuery = 'Buy'
      mockStore.filteredAndSortedTodos = [
        { id: 1, title: 'Buy groceries', description: 'Milk', status: 'pending', priority: 'high' },
        { id: 3, title: 'Buy supplies', description: 'Paper', status: 'pending', priority: 'low' }
      ]

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const todoList = wrapper.findComponent(TodoList)
      expect(todoList.props('todos')).toHaveLength(2)
      expect(todoList.props('todos')[0].id).toBe(1) // High priority first
      expect(todoList.props('todos')[1].id).toBe(3) // Low priority second
    })

    it('should update all three controls independently', async () => {
      /**
       * Test independent control updates.
       * 
       * Given: TodoListView is mounted
       * When: User changes filter, sort, and search
       * Then: Each should call its respective store method
       */
      // Arrange
      wrapper = mount(TodoListView)
      const filterTabs = wrapper.findComponent({ name: 'FilterTabs' })
      const sortDropdown = wrapper.findComponent({ name: 'SortDropdown' })
      const searchInput = wrapper.findComponent({ name: 'SearchInput' })

      // Act
      filterTabs.vm.$emit('filter-change', 'in_progress')
      await wrapper.vm.$nextTick()

      sortDropdown.vm.$emit('sort-change', { sortBy: 'title', order: 'asc' })
      await wrapper.vm.$nextTick()

      searchInput.vm.$emit('update:modelValue', 'project')
      await wrapper.vm.$nextTick()

      // Assert
      expect(mockStore.setFilter).toHaveBeenCalledWith('in_progress')
      expect(mockStore.setSort).toHaveBeenCalledWith({ sortBy: 'title', order: 'asc' })
      expect(mockStore.setSearchQuery).toHaveBeenCalledWith('project')
    })

    it('should show appropriate empty state when combined filters yield no results', () => {
      /**
       * Test empty state with all filters active.
       * 
       * Given: Filter, sort, and search are all active but no matches
       * When: TodoListView is rendered
       * Then: Should show appropriate empty state message
       */
      // Arrange
      mockStore.currentFilter = 'completed'
      mockStore.searchQuery = 'nonexistent'
      mockStore.filteredAndSortedTodos = []
      mockStore.hasTodos = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const emptyState = wrapper.find('[data-testid="filter-empty-state"]')
      expect(emptyState.exists()).toBe(true)
    })
  })

  describe('Controls Layout', () => {
    beforeEach(() => {
      mockStore.todos = [{ id: 1, title: 'Test', status: 'pending' }]
      mockStore.loading = false
      mockStore.hasTodos = true
    })

    it('should render controls container with all three controls', () => {
      /**
       * Test controls container rendering.
       * 
       * Given: TodoListView is mounted with todos
       * When: Component is rendered
       * Then: Should have controls container with FilterTabs, SortDropdown, and SearchInput
       */
      // Arrange & Act
      wrapper = mount(TodoListView)

      // Assert
      const controlsContainer = wrapper.find('[data-testid="todo-controls"]')
      expect(controlsContainer.exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'FilterTabs' }).exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'SortDropdown' }).exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'SearchInput' }).exists()).toBe(true)
    })

    it('should hide controls when loading', () => {
      /**
       * Test controls hidden during loading.
       * 
       * Given: Store is in loading state
       * When: TodoListView is rendered
       * Then: Controls should not be displayed
       */
      // Arrange
      mockStore.loading = true

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const controlsContainer = wrapper.find('[data-testid="todo-controls"]')
      expect(controlsContainer.exists()).toBe(false)
    })

    it('should hide controls when error exists', () => {
      /**
       * Test controls hidden on error.
       * 
       * Given: Store has an error
       * When: TodoListView is rendered
       * Then: Controls should not be displayed
       */
      // Arrange
      mockStore.error = 'API Error'
      mockStore.loading = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const controlsContainer = wrapper.find('[data-testid="todo-controls"]')
      expect(controlsContainer.exists()).toBe(false)
    })

    it('should hide controls when no todos exist', () => {
      /**
       * Test controls hidden when empty.
       * 
       * Given: Store has no todos
       * When: TodoListView is rendered
       * Then: Controls should not be displayed
       */
      // Arrange
      mockStore.todos = []
      mockStore.hasTodos = false

      // Act
      wrapper = mount(TodoListView)

      // Assert
      const controlsContainer = wrapper.find('[data-testid="todo-controls"]')
      expect(controlsContainer.exists()).toBe(false)
    })
  })
})
