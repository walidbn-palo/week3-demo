import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CreateTodoForm from '@/components/features/CreateTodoForm.vue'
import { useTodoStore } from '@/stores/useTodoStore'

// Mock the store
vi.mock('@/stores/useTodoStore')

describe('CreateTodoForm Component', () => {
  let wrapper
  let mockStore

  beforeEach(() => {
    setActivePinia(createPinia())
    
    // Create a mock store
    mockStore = {
      createTodo: vi.fn(),
      loading: false,
      error: null
    }
    
    useTodoStore.mockReturnValue(mockStore)
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ===========================
  // Rendering Tests
  // ===========================

  describe('Form Rendering', () => {
    it('should render all required form fields', () => {
      /**
       * Test that all form fields are rendered.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: All form fields should be present
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      expect(wrapper.find('#title').exists()).toBe(true)
      expect(wrapper.find('#description').exists()).toBe(true)
      expect(wrapper.find('#status').exists()).toBe(true)
      expect(wrapper.find('#priority').exists()).toBe(true)
      expect(wrapper.find('#due_date').exists()).toBe(true)
    })

    it('should have title input field', () => {
      /**
       * Test title input field rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Title input field should exist with correct type
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const titleInput = wrapper.find('#title')
      expect(titleInput.exists()).toBe(true)
      expect(titleInput.element.tagName).toBe('INPUT')
      expect(titleInput.attributes('type')).toBe('text')
    })

    it('should have description textarea', () => {
      /**
       * Test description textarea rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Description textarea should exist
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const descriptionField = wrapper.find('#description')
      expect(descriptionField.exists()).toBe(true)
      expect(descriptionField.element.tagName).toBe('TEXTAREA')
    })

    it('should have status dropdown', () => {
      /**
       * Test status dropdown rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Status dropdown should exist with correct options
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const statusSelect = wrapper.find('#status')
      expect(statusSelect.exists()).toBe(true)
      expect(statusSelect.element.tagName).toBe('SELECT')
      
      const options = statusSelect.findAll('option')
      expect(options).toHaveLength(3)
      expect(options[0].text()).toBe('Pending')
      expect(options[1].text()).toBe('In Progress')
      expect(options[2].text()).toBe('Completed')
    })

    it('should have priority dropdown', () => {
      /**
       * Test priority dropdown rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Priority dropdown should exist with correct options
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const prioritySelect = wrapper.find('#priority')
      expect(prioritySelect.exists()).toBe(true)
      expect(prioritySelect.element.tagName).toBe('SELECT')
      
      const options = prioritySelect.findAll('option')
      expect(options).toHaveLength(3)
      expect(options[0].text()).toBe('Low')
      expect(options[1].text()).toBe('Medium')
      expect(options[2].text()).toBe('High')
    })

    it('should have due date input', () => {
      /**
       * Test due date input rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Due date input should exist with correct type
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const dueDateInput = wrapper.find('#due_date')
      expect(dueDateInput.exists()).toBe(true)
      expect(dueDateInput.attributes('type')).toBe('date')
    })

    it('should have submit and cancel buttons', () => {
      /**
       * Test button rendering.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Submit and cancel buttons should exist
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const buttons = wrapper.findAll('button')
      expect(buttons.length).toBeGreaterThanOrEqual(2)
      
      const submitButton = wrapper.find('button[type="submit"]')
      expect(submitButton.exists()).toBe(true)
      expect(submitButton.text()).toContain('Create')
      
      const cancelButton = wrapper.find('button[type="button"]')
      expect(cancelButton.exists()).toBe(true)
      expect(cancelButton.text()).toContain('Cancel')
    })
  })

  // ===========================
  // Form Interaction Tests
  // ===========================

  describe('Form Interactions', () => {
    it('should update form data when user types', async () => {
      /**
       * Test form data binding.
       * 
       * Given: Component is mounted
       * When: User types in input fields
       * Then: Form data should be updated
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      const titleInput = wrapper.find('#title')

      // Act
      await titleInput.setValue('Buy groceries')

      // Assert
      expect(titleInput.element.value).toBe('Buy groceries')
    })

    it('should call submit handler with form data', async () => {
      /**
       * Test form submission.
       * 
       * Given: Form has valid data
       * When: User submits the form
       * Then: Submit handler should be called with form data
       */
      // Arrange
      mockStore.createTodo.mockResolvedValue({ id: 1, title: 'Test' })
      wrapper = mount(CreateTodoForm)
      
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#description').setValue('Get milk, eggs, bread')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')
      await wrapper.find('#due_date').setValue('2026-03-20')

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      expect(mockStore.createTodo).toHaveBeenCalledWith({
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      })
    })

    it('should emit "cancel" event when cancel button clicked', async () => {
      /**
       * Test cancel button functionality.
       * 
       * Given: Component is mounted
       * When: User clicks cancel button
       * Then: "cancel" event should be emitted
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      const cancelButton = wrapper.find('button[type="button"]')

      // Act
      await cancelButton.trigger('click')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('cancel')
      expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('should emit "created" event after successful submission', async () => {
      /**
       * Test success event emission.
       * 
       * Given: Form has valid data
       * When: Form is successfully submitted
       * Then: "created" event should be emitted with the new todo
       */
      // Arrange
      const createdTodo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      mockStore.createTodo.mockResolvedValue(createdTodo)
      wrapper = mount(CreateTodoForm)
      
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      expect(wrapper.emitted()).toHaveProperty('created')
      expect(wrapper.emitted('created')[0][0]).toEqual(createdTodo)
    })
  })

  // ===========================
  // Validation Tests
  // ===========================

  describe('Form Validation', () => {
    it('should show error when title is empty', async () => {
      /**
       * Test empty title validation.
       * 
       * Given: Component is mounted
       * When: User submits form with empty title
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      
      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="title-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('required')
    })

    it('should show error when title is too short (<3 chars)', async () => {
      /**
       * Test minimum title length validation.
       * 
       * Given: User enters title less than 3 characters
       * When: Form is submitted
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      await wrapper.find('#title').setValue('ab')

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="title-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('at least 3 characters')
    })

    it('should show error when title is too long (>100 chars)', async () => {
      /**
       * Test maximum title length validation.
       * 
       * Given: User enters title more than 100 characters
       * When: Form is validated
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      const longTitle = 'a'.repeat(101)
      await wrapper.find('#title').setValue(longTitle)

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="title-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('100 characters')
    })

    it('should show error when description is too long (>500 chars)', async () => {
      /**
       * Test maximum description length validation.
       * 
       * Given: User enters description more than 500 characters
       * When: Form is validated
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      const longDescription = 'a'.repeat(501)
      await wrapper.find('#description').setValue(longDescription)

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="description-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('500 characters')
    })

    it('should show error when status is invalid', async () => {
      /**
       * Test status validation.
       * 
       * Given: Status is not selected or invalid
       * When: Form is submitted
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      await wrapper.find('#title').setValue('Valid Title')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="status-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('required')
    })

    it('should show error when priority is invalid', async () => {
      /**
       * Test priority validation.
       * 
       * Given: Priority is not selected or invalid
       * When: Form is submitted
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      await wrapper.find('#title').setValue('Valid Title')
      await wrapper.find('#status').setValue('pending')

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="priority-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('required')
    })

    it('should show error when due date is in the past', async () => {
      /**
       * Test past date validation.
       * 
       * Given: User enters a past due date
       * When: Form is validated
       * Then: Validation error should be displayed
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      await wrapper.find('#title').setValue('Valid Title')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')
      await wrapper.find('#due_date').setValue('2020-01-01')

      // Act
      await wrapper.find('form').trigger('submit.prevent')

      // Assert
      const errorMessage = wrapper.find('[data-testid="due-date-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('past')
    })

    it('should disable submit button when form is invalid', async () => {
      /**
       * Test submit button disabled state.
       * 
       * Given: Form has invalid data
       * When: Component renders
       * Then: Submit button should be disabled
       */
      // Arrange
      wrapper = mount(CreateTodoForm)

      // Act
      const submitButton = wrapper.find('button[type="submit"]')

      // Assert
      expect(submitButton.attributes('disabled')).toBeDefined()
    })

    it('should enable submit button when form is valid', async () => {
      /**
       * Test submit button enabled state.
       * 
       * Given: Form has valid data
       * When: Component renders
       * Then: Submit button should be enabled
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      
      // Act
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')
      await wrapper.vm.$nextTick()

      const submitButton = wrapper.find('button[type="submit"]')

      // Assert
      expect(submitButton.attributes('disabled')).toBeUndefined()
    })
  })

  // ===========================
  // Submission Tests
  // ===========================

  describe('Form Submission', () => {
    it('should show loading state during submission', async () => {
      /**
       * Test loading state during submission.
       * 
       * Given: Form is being submitted
       * When: API call is in progress
       * Then: Loading indicator should be shown
       */
      // Arrange
      let resolveCreate
      const createPromise = new Promise(resolve => { resolveCreate = resolve })
      mockStore.createTodo.mockReturnValue(createPromise)
      mockStore.loading = true
      
      wrapper = mount(CreateTodoForm)
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      const submitButton = wrapper.find('button[type="submit"]')
      expect(submitButton.attributes('disabled')).toBeDefined()
      expect(wrapper.text()).toContain('Creating')
      
      // Cleanup
      resolveCreate({ id: 1, title: 'Buy groceries' })
    })

    it('should reset form after successful submission', async () => {
      /**
       * Test form reset after success.
       * 
       * Given: Form is successfully submitted
       * When: API call completes successfully
       * Then: Form fields should be reset to initial values
       */
      // Arrange
      mockStore.createTodo.mockResolvedValue({ id: 1, title: 'Test' })
      wrapper = mount(CreateTodoForm)
      
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#description').setValue('Get milk')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      expect(wrapper.find('#title').element.value).toBe('')
      expect(wrapper.find('#description').element.value).toBe('')
    })

    it('should display API error messages', async () => {
      /**
       * Test API error display.
       * 
       * Given: API returns an error
       * When: Form is submitted
       * Then: Error message should be displayed
       */
      // Arrange
      mockStore.createTodo.mockRejectedValue(new Error('API Error'))
      mockStore.error = 'Failed to create todo'
      wrapper = mount(CreateTodoForm)
      
      await wrapper.find('#title').setValue('Buy groceries')
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      const errorMessage = wrapper.find('[data-testid="api-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('Failed to create todo')
    })

    it('should not reset form if submission fails', async () => {
      /**
       * Test form state on submission failure.
       * 
       * Given: API call fails
       * When: Form is submitted
       * Then: Form data should not be cleared
       */
      // Arrange
      mockStore.createTodo.mockRejectedValue(new Error('API Error'))
      wrapper = mount(CreateTodoForm)
      
      const titleValue = 'Buy groceries'
      await wrapper.find('#title').setValue(titleValue)
      await wrapper.find('#status').setValue('pending')
      await wrapper.find('#priority').setValue('medium')

      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      expect(wrapper.find('#title').element.value).toBe(titleValue)
    })
  })

  // ===========================
  // Accessibility Tests
  // ===========================

  describe('Accessibility', () => {
    it('should have proper labels for all fields', () => {
      /**
       * Test label presence for accessibility.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: All form fields should have labels
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      expect(wrapper.find('label[for="title"]').exists()).toBe(true)
      expect(wrapper.find('label[for="description"]').exists()).toBe(true)
      expect(wrapper.find('label[for="status"]').exists()).toBe(true)
      expect(wrapper.find('label[for="priority"]').exists()).toBe(true)
      expect(wrapper.find('label[for="due_date"]').exists()).toBe(true)
    })

    it('should associate labels with inputs using "for" attribute', () => {
      /**
       * Test label-input association.
       * 
       * Given: Component is mounted
       * When: Component renders
       * Then: Labels should be properly associated with inputs via "for" attribute
       */
      // Arrange & Act
      wrapper = mount(CreateTodoForm)

      // Assert
      const titleLabel = wrapper.find('label[for="title"]')
      const titleInput = wrapper.find('#title')
      expect(titleLabel.attributes('for')).toBe(titleInput.attributes('id'))
      
      const statusLabel = wrapper.find('label[for="status"]')
      const statusSelect = wrapper.find('#status')
      expect(statusLabel.attributes('for')).toBe(statusSelect.attributes('id'))
    })

    it('should show validation errors with aria-invalid', async () => {
      /**
       * Test aria-invalid attribute for accessibility.
       * 
       * Given: Form has validation errors
       * When: Form is submitted
       * Then: Invalid fields should have aria-invalid="true"
       */
      // Arrange
      wrapper = mount(CreateTodoForm)
      
      // Act
      await wrapper.find('form').trigger('submit.prevent')
      await wrapper.vm.$nextTick()

      // Assert
      const titleInput = wrapper.find('#title')
      expect(titleInput.attributes('aria-invalid')).toBe('true')
    })
  })
})
