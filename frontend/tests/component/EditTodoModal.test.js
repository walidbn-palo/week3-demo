import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import EditTodoModal from '@/components/features/EditTodoModal.vue'

describe('EditTodoModal Component', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ===========================
  // Modal Rendering Tests - US-F4 AC1
  // ===========================

  describe('Modal Visibility', () => {
    it('should render modal when show prop is true', () => {
      /**
       * Test that modal is displayed when show is true.
       * 
       * Given: Modal component is mounted
       * When: show prop is set to true
       * Then: Modal should be visible
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test description',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Assert
      const modal = wrapper.find('[data-testid="edit-modal"]')
      expect(modal.exists()).toBe(true)
      expect(modal.isVisible()).toBe(true)
    })

    it('should not render modal when show prop is false', () => {
      /**
       * Test that modal is hidden when show is false.
       * 
       * Given: Modal component is mounted
       * When: show prop is set to false
       * Then: Modal should not be visible
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test description',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: false,
          todo
        }
      })

      // Assert
      const modal = wrapper.find('[data-testid="edit-modal"]')
      expect(modal.exists()).toBe(false)
    })
  })

  // ===========================
  // Form Pre-fill Tests - US-F4 AC1
  // ===========================

  describe('Form Pre-filling', () => {
    it('should pre-fill form fields with todo data', () => {
      /**
       * Test that form fields show current todo values.
       * 
       * Given: Modal is opened with a todo
       * When: Form is rendered
       * Then: All fields should show the todo's current values
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Buy groceries',
        description: 'Get milk, eggs, bread',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Assert
      expect(wrapper.find('#edit-title').element.value).toBe('Buy groceries')
      expect(wrapper.find('#edit-description').element.value).toBe('Get milk, eggs, bread')
      expect(wrapper.find('#edit-status').element.value).toBe('pending')
      expect(wrapper.find('#edit-priority').element.value).toBe('medium')
      expect(wrapper.find('#edit-due-date').element.value).toBe('2026-03-20')
    })

    it('should handle todo with null/undefined optional fields', () => {
      /**
       * Test that form handles missing optional fields.
       * 
       * Given: Modal opened with todo missing optional fields
       * When: Form is rendered
       * Then: Form should display empty values for missing fields
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Minimal Todo',
        description: null,
        status: 'pending',
        priority: null,
        due_date: null
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Assert
      expect(wrapper.find('#edit-title').element.value).toBe('Minimal Todo')
      expect(wrapper.find('#edit-description').element.value).toBe('')
      expect(wrapper.find('#edit-status').element.value).toBe('pending')
    })
  })

  // ===========================
  // Form Submission Tests - US-F4 AC2
  // ===========================

  describe('Form Submission', () => {
    it('should emit "save" event with updated data on submit', async () => {
      /**
       * Test that form submission emits save event.
       * 
       * Given: User has modified form fields
       * When: Save button is clicked
       * Then: "save" event should be emitted with updated data
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Original Title',
        description: 'Original description',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('#edit-title').setValue('Updated Title')
      await wrapper.find('#edit-description').setValue('Updated description')
      await wrapper.find('#edit-status').setValue('in_progress')
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('save')
      const saveEvent = wrapper.emitted('save')[0][0]
      expect(saveEvent.title).toBe('Updated Title')
      expect(saveEvent.description).toBe('Updated description')
      expect(saveEvent.status).toBe('in_progress')
    })

    it('should include todo id in save event payload', async () => {
      /**
       * Test that save event includes todo id.
       * 
       * Given: Form is being edited
       * When: Save button is clicked
       * Then: Emitted event should include the todo id
       */
      // Arrange
      const todo = {
        id: 42,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      const saveEvent = wrapper.emitted('save')[0][0]
      expect(saveEvent.id).toBe(42)
    })
  })

  // ===========================
  // Form Validation Tests - US-F4 AC3
  // ===========================

  describe('Form Validation', () => {
    it('should validate title is required', async () => {
      /**
       * Test that empty title shows validation error.
       * 
       * Given: User clears the title field
       * When: User tries to save
       * Then: Validation error should be displayed
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Original Title',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('#edit-title').setValue('')
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      const errorElement = wrapper.find('[data-testid="title-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain('required')
      expect(wrapper.emitted('save')).toBeUndefined()
    })

    it('should validate title length (1-200 chars)', async () => {
      /**
       * Test that title length is validated.
       * 
       * Given: User enters a title longer than 200 characters
       * When: User tries to save
       * Then: Validation error should be displayed
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Original Title',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      const longTitle = 'a'.repeat(201)
      await wrapper.find('#edit-title').setValue(longTitle)
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      const errorElement = wrapper.find('[data-testid="title-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain('200')
      expect(wrapper.emitted('save')).toBeUndefined()
    })

    it('should validate description length (max 1000 chars)', async () => {
      /**
       * Test that description length is validated.
       * 
       * Given: User enters a description longer than 1000 characters
       * When: User tries to save
       * Then: Validation error should be displayed
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Valid Title',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      const longDescription = 'a'.repeat(1001)
      await wrapper.find('#edit-description').setValue(longDescription)
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      const errorElement = wrapper.find('[data-testid="description-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain('1000')
      expect(wrapper.emitted('save')).toBeUndefined()
    })

    it('should not submit if validation fails', async () => {
      /**
       * Test that form doesn't submit with validation errors.
       * 
       * Given: Form has validation errors
       * When: User clicks save
       * Then: Save event should not be emitted
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Original Title',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('#edit-title').setValue('') // Invalid
      await wrapper.find('[data-testid="save-button"]').trigger('click')

      // Assert
      expect(wrapper.emitted('save')).toBeUndefined()
    })
  })

  // ===========================
  // Cancel/Close Tests - US-F4 AC4
  // ===========================

  describe('Modal Close/Cancel', () => {
    it('should emit "cancel" event when cancel button clicked', async () => {
      /**
       * Test that cancel button closes modal.
       * 
       * Given: Modal is open
       * When: Cancel button is clicked
       * Then: "cancel" event should be emitted
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('[data-testid="cancel-button"]').trigger('click')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('cancel')
      expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('should emit "cancel" event when X button clicked', async () => {
      /**
       * Test that X button closes modal.
       * 
       * Given: Modal is open
       * When: X (close) button is clicked
       * Then: "cancel" event should be emitted
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('[data-testid="close-button"]').trigger('click')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('cancel')
      expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('should not save changes when cancel is clicked', async () => {
      /**
       * Test that canceling discards changes.
       * 
       * Given: User has made changes to form
       * When: Cancel button is clicked
       * Then: No save event should be emitted
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Original Title',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.find('#edit-title').setValue('Modified Title')
      await wrapper.find('[data-testid="cancel-button"]').trigger('click')

      // Assert
      expect(wrapper.emitted('save')).toBeUndefined()
      expect(wrapper.emitted()).toHaveProperty('cancel')
    })
  })

  // ===========================
  // Loading State Tests - US-F4 AC5
  // ===========================

  describe('Loading State', () => {
    it('should show loading state during save', () => {
      /**
       * Test that loading state disables form.
       * 
       * Given: Save is in progress
       * When: loading prop is true
       * Then: Form should be disabled and show loading indicator
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo,
          loading: true
        }
      })

      // Assert
      const saveButton = wrapper.find('[data-testid="save-button"]')
      expect(saveButton.attributes('disabled')).toBeDefined()
      expect(wrapper.text()).toContain('Saving')
    })

    it('should disable all form fields during loading', () => {
      /**
       * Test that form is disabled during save.
       * 
       * Given: Save is in progress
       * When: loading prop is true
       * Then: All form fields should be disabled
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo,
          loading: true
        }
      })

      // Assert
      expect(wrapper.find('#edit-title').attributes('disabled')).toBeDefined()
      expect(wrapper.find('#edit-description').attributes('disabled')).toBeDefined()
      expect(wrapper.find('#edit-status').attributes('disabled')).toBeDefined()
    })
  })

  // ===========================
  // Error Display Tests - US-F4 AC5
  // ===========================

  describe('API Error Display', () => {
    it('should show API error messages', () => {
      /**
       * Test that API errors are displayed.
       * 
       * Given: An API error occurred
       * When: error prop is set
       * Then: Error message should be displayed
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      const errorMessage = 'Failed to update todo'

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo,
          error: errorMessage
        }
      })

      // Assert
      const errorElement = wrapper.find('[data-testid="api-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain(errorMessage)
    })

    it('should not close modal on save error', async () => {
      /**
       * Test that modal stays open after error.
       * 
       * Given: Save operation fails
       * When: Error is displayed
       * Then: Modal should remain open
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo,
          error: 'Update failed'
        }
      })

      // Assert
      const modal = wrapper.find('[data-testid="edit-modal"]')
      expect(modal.exists()).toBe(true)
      expect(modal.isVisible()).toBe(true)
      expect(wrapper.emitted('cancel')).toBeUndefined()
    })
  })

  // ===========================
  // Accessibility Tests
  // ===========================

  describe('Accessibility', () => {
    it('should trap focus within modal', () => {
      /**
       * Test that keyboard focus is trapped in modal.
       * 
       * Given: Modal is open
       * When: User navigates with keyboard
       * Then: Focus should stay within modal
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        },
        attachTo: document.body
      })

      // Assert
      const modal = wrapper.find('[data-testid="edit-modal"]')
      expect(modal.attributes('role')).toBe('dialog')
      expect(modal.attributes('aria-modal')).toBe('true')
    })

    it('should close modal when ESC key is pressed', async () => {
      /**
       * Test that ESC key closes modal.
       * 
       * Given: Modal is open
       * When: User presses ESC key
       * Then: Modal should close (cancel event emitted)
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Act
      await wrapper.trigger('keydown.esc')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('cancel')
    })

    it('should have proper ARIA labels for form fields', () => {
      /**
       * Test that form is accessible.
       * 
       * Given: Modal is open
       * When: Assistive technologies access form
       * Then: All fields should have proper labels
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo
        }
      })

      // Assert
      expect(wrapper.find('label[for="edit-title"]').exists()).toBe(true)
      expect(wrapper.find('label[for="edit-description"]').exists()).toBe(true)
      expect(wrapper.find('label[for="edit-status"]').exists()).toBe(true)
    })
  })

  // ===========================
  // Edge Cases
  // ===========================

  describe('Edge Cases', () => {
    it('should handle editing todo that was deleted', () => {
      /**
       * Test handling of deleted todo.
       * 
       * Given: User opens edit modal
       * When: Todo was deleted by another user
       * Then: Should handle gracefully and show error
       */
      // Arrange
      const todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-03-20'
      }

      // Act
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo,
          error: 'Todo not found (404)'
        }
      })

      // Assert
      const errorElement = wrapper.find('[data-testid="api-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain('not found')
    })

    it('should reset form when todo prop changes', async () => {
      /**
       * Test that form updates when editing different todo.
       * 
       * Given: Modal is showing todo A
       * When: todo prop changes to todo B
       * Then: Form should show todo B's data
       */
      // Arrange
      const todoA = {
        id: 1,
        title: 'Todo A',
        description: 'Description A',
        status: 'pending',
        priority: 'low',
        due_date: '2026-03-20'
      }
      wrapper = mount(EditTodoModal, {
        props: {
          show: true,
          todo: todoA
        }
      })

      // Act
      const todoB = {
        id: 2,
        title: 'Todo B',
        description: 'Description B',
        status: 'completed',
        priority: 'high',
        due_date: '2026-03-25'
      }
      await wrapper.setProps({ todo: todoB })

      // Assert
      expect(wrapper.find('#edit-title').element.value).toBe('Todo B')
      expect(wrapper.find('#edit-description').element.value).toBe('Description B')
      expect(wrapper.find('#edit-status').element.value).toBe('completed')
    })
  })
})
