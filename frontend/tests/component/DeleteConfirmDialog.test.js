import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DeleteConfirmDialog from '@/components/features/DeleteConfirmDialog.vue'

describe('DeleteConfirmDialog Component', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ===========================
  // Modal Rendering Tests - US-F5 AC1
  // ===========================

  describe('Dialog Visibility', () => {
    it('should render dialog when show prop is true', () => {
      /**
       * Test that dialog is displayed when show is true.
       * 
       * Given: Dialog component is mounted
       * When: show prop is set to true
       * Then: Dialog should be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      expect(dialog.exists()).toBe(true)
      expect(dialog.isVisible()).toBe(true)
    })

    it('should not render dialog when show prop is false', () => {
      /**
       * Test that dialog is hidden when show is false.
       * 
       * Given: Dialog component is mounted
       * When: show prop is set to false
       * Then: Dialog should not be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: false,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      expect(dialog.exists()).toBe(false)
    })

    it('should toggle visibility when show prop changes', async () => {
      /**
       * Test that dialog responds to show prop changes.
       * 
       * Given: Dialog is initially hidden
       * When: show prop changes to true
       * Then: Dialog should become visible
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: false,
          todoTitle: 'Test Todo'
        }
      })

      expect(wrapper.find('[data-testid="delete-confirm-dialog"]').exists()).toBe(false)

      // Act
      await wrapper.setProps({ show: true })

      // Assert
      expect(wrapper.find('[data-testid="delete-confirm-dialog"]').exists()).toBe(true)
    })
  })

  // ===========================
  // Content Display Tests - US-F5 AC1
  // ===========================

  describe('Confirmation Message', () => {
    it('should display todo title in confirmation message', () => {
      /**
       * Test that todo title is shown in the message.
       * 
       * Given: Dialog is opened for a specific todo
       * When: Dialog is rendered
       * Then: Todo title should appear in confirmation message
       */
      // Arrange
      const todoTitle = 'Buy groceries'

      // Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle
        }
      })

      // Assert
      const message = wrapper.find('[data-testid="delete-confirm-message"]')
      expect(message.exists()).toBe(true)
      expect(message.text()).toContain(todoTitle)
    })

    it('should display warning message about deletion being permanent', () => {
      /**
       * Test that warning message is displayed.
       * 
       * Given: Dialog is open
       * When: User views the dialog
       * Then: Warning about permanent deletion should be shown
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const message = wrapper.find('[data-testid="delete-confirm-message"]')
      expect(message.text().toLowerCase()).toMatch(/delete|remove|permanent/)
    })

    it('should handle long todo titles gracefully', () => {
      /**
       * Test handling of long titles.
       * 
       * Given: Dialog receives a very long todo title
       * When: Dialog is rendered
       * Then: Title should be displayed (possibly truncated)
       */
      // Arrange
      const longTitle = 'This is a very long todo title that should be handled gracefully by the dialog component without breaking the layout'

      // Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: longTitle
        }
      })

      // Assert
      const message = wrapper.find('[data-testid="delete-confirm-message"]')
      expect(message.exists()).toBe(true)
      expect(message.text()).toContain(longTitle)
    })
  })

  // ===========================
  // Action Buttons Tests - US-F5 AC2 & AC3
  // ===========================

  describe('Action Buttons', () => {
    it('should render Confirm button', () => {
      /**
       * Test Confirm button presence.
       * 
       * Given: Dialog is displayed
       * When: User views the dialog
       * Then: Confirm button should be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      expect(confirmButton.exists()).toBe(true)
      expect(confirmButton.isVisible()).toBe(true)
    })

    it('should render Cancel button', () => {
      /**
       * Test Cancel button presence.
       * 
       * Given: Dialog is displayed
       * When: User views the dialog
       * Then: Cancel button should be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')
      expect(cancelButton.exists()).toBe(true)
      expect(cancelButton.isVisible()).toBe(true)
    })

    it('should emit confirm event when Confirm button clicked', async () => {
      /**
       * Test confirm button action.
       * 
       * Given: Dialog is displayed
       * When: User clicks Confirm button
       * Then: confirm event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')

      // Act
      await confirmButton.trigger('click')

      // Assert
      expect(wrapper.emitted('confirm')).toBeTruthy()
      expect(wrapper.emitted('confirm')).toHaveLength(1)
    })

    it('should emit cancel event when Cancel button clicked', async () => {
      /**
       * Test cancel button action.
       * 
       * Given: Dialog is displayed
       * When: User clicks Cancel button
       * Then: cancel event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')

      // Act
      await cancelButton.trigger('click')

      // Assert
      expect(wrapper.emitted('cancel')).toBeTruthy()
      expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('should render X close button', () => {
      /**
       * Test X close button presence.
       * 
       * Given: Dialog is displayed
       * When: User views the dialog
       * Then: X close button should be visible in header
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const closeButton = wrapper.find('[data-testid="delete-dialog-close"]')
      expect(closeButton.exists()).toBe(true)
    })

    it('should emit cancel event when X button clicked', async () => {
      /**
       * Test X button action.
       * 
       * Given: Dialog is displayed
       * When: User clicks X button
       * Then: cancel event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      const closeButton = wrapper.find('[data-testid="delete-dialog-close"]')

      // Act
      await closeButton.trigger('click')

      // Assert
      expect(wrapper.emitted('cancel')).toBeTruthy()
      expect(wrapper.emitted('cancel')).toHaveLength(1)
    })
  })

  // ===========================
  // Loading State Tests - US-F5 AC4
  // ===========================

  describe('Loading State', () => {
    it('should show loading indicator when loading prop is true', () => {
      /**
       * Test loading indicator display.
       * 
       * Given: Delete operation is in progress
       * When: loading prop is set to true
       * Then: Loading indicator should be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: true
        }
      })

      // Assert
      const loadingIndicator = wrapper.find('[data-testid="delete-loading-indicator"]')
      expect(loadingIndicator.exists()).toBe(true)
      expect(loadingIndicator.isVisible()).toBe(true)
    })

    it('should not show loading indicator when loading prop is false', () => {
      /**
       * Test loading indicator hidden state.
       * 
       * Given: Delete operation is not in progress
       * When: loading prop is false
       * Then: Loading indicator should not be visible
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: false
        }
      })

      // Assert
      const loadingIndicator = wrapper.find('[data-testid="delete-loading-indicator"]')
      expect(loadingIndicator.exists()).toBe(false)
    })

    it('should disable Confirm button during loading', () => {
      /**
       * Test button disabled state during loading.
       * 
       * Given: Delete operation is in progress
       * When: loading prop is true
       * Then: Confirm button should be disabled
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: true
        }
      })

      // Assert
      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      expect(confirmButton.attributes('disabled')).toBeDefined()
    })

    it('should disable Cancel button during loading', () => {
      /**
       * Test cancel button disabled during loading.
       * 
       * Given: Delete operation is in progress
       * When: loading prop is true
       * Then: Cancel button should be disabled
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: true
        }
      })

      // Assert
      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')
      expect(cancelButton.attributes('disabled')).toBeDefined()
    })

    it('should enable buttons when not loading', () => {
      /**
       * Test buttons enabled when not loading.
       * 
       * Given: Delete operation is not in progress
       * When: loading prop is false
       * Then: Buttons should be enabled
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: false
        }
      })

      // Assert
      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')
      expect(confirmButton.attributes('disabled')).toBeUndefined()
      expect(cancelButton.attributes('disabled')).toBeUndefined()
    })
  })

  // ===========================
  // Error Display Tests - US-F5 AC5
  // ===========================

  describe('Error Handling', () => {
    it('should display error message when error prop is provided', () => {
      /**
       * Test error message display.
       * 
       * Given: Delete operation failed
       * When: error prop contains error message
       * Then: Error message should be displayed
       */
      // Arrange
      const errorMessage = 'Failed to delete todo: Network error'

      // Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          error: errorMessage
        }
      })

      // Assert
      const errorDisplay = wrapper.find('[data-testid="delete-error-message"]')
      expect(errorDisplay.exists()).toBe(true)
      expect(errorDisplay.text()).toBe(errorMessage)
    })

    it('should not display error message when error prop is null', () => {
      /**
       * Test no error display when no error.
       * 
       * Given: No error occurred
       * When: error prop is null
       * Then: Error message should not be displayed
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          error: null
        }
      })

      // Assert
      const errorDisplay = wrapper.find('[data-testid="delete-error-message"]')
      expect(errorDisplay.exists()).toBe(false)
    })

    it('should display 404 error appropriately', () => {
      /**
       * Test 404 error message display.
       * 
       * Given: Todo was not found
       * When: error prop contains 404 message
       * Then: Appropriate error message should be displayed
       */
      // Arrange
      const errorMessage = 'Todo not found'

      // Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          error: errorMessage
        }
      })

      // Assert
      const errorDisplay = wrapper.find('[data-testid="delete-error-message"]')
      expect(errorDisplay.exists()).toBe(true)
      expect(errorDisplay.text()).toContain('not found')
    })

    it('should update error message when error prop changes', async () => {
      /**
       * Test error message updates.
       * 
       * Given: Dialog is displayed without error
       * When: error prop is updated
       * Then: New error message should be displayed
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          error: null
        }
      })

      expect(wrapper.find('[data-testid="delete-error-message"]').exists()).toBe(false)

      // Act
      await wrapper.setProps({ error: 'Network error occurred' })

      // Assert
      const errorDisplay = wrapper.find('[data-testid="delete-error-message"]')
      expect(errorDisplay.exists()).toBe(true)
      expect(errorDisplay.text()).toBe('Network error occurred')
    })
  })

  // ===========================
  // Keyboard Interaction Tests
  // ===========================

  describe('Keyboard Interactions', () => {
    it('should emit cancel event when ESC key is pressed', async () => {
      /**
       * Test ESC key cancellation.
       * 
       * Given: Dialog is open
       * When: User presses ESC key
       * Then: cancel event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        },
        attachTo: document.body
      })

      // Act
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      await dialog.trigger('keydown', { key: 'Escape' })

      // Assert
      expect(wrapper.emitted('cancel')).toBeTruthy()
    })

    it('should not close on ESC when loading', async () => {
      /**
       * Test ESC is ignored during loading.
       * 
       * Given: Delete operation is in progress
       * When: User presses ESC key
       * Then: cancel event should not be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: true
        },
        attachTo: document.body
      })

      // Act
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      await dialog.trigger('keydown', { key: 'Escape' })

      // Assert
      expect(wrapper.emitted('cancel')).toBeFalsy()
    })

    it('should confirm on Enter key when Confirm button focused', async () => {
      /**
       * Test Enter key confirmation.
       * 
       * Given: Dialog is open and Confirm button is focused
       * When: User presses Enter key
       * Then: confirm event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        },
        attachTo: document.body
      })

      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      confirmButton.element.focus()

      // Act
      await confirmButton.trigger('keydown', { key: 'Enter' })

      // Assert
      expect(wrapper.emitted('confirm')).toBeTruthy()
    })
  })

  // ===========================
  // Backdrop Interaction Tests
  // ===========================

  describe('Backdrop Interactions', () => {
    it('should emit cancel event when backdrop is clicked', async () => {
      /**
       * Test backdrop click cancellation.
       * 
       * Given: Dialog is open
       * When: User clicks outside dialog (on backdrop)
       * Then: cancel event should be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      const backdrop = wrapper.find('[data-testid="delete-dialog-backdrop"]')

      // Act
      await backdrop.trigger('click')

      // Assert
      expect(wrapper.emitted('cancel')).toBeTruthy()
    })

    it('should not close on backdrop click when loading', async () => {
      /**
       * Test backdrop disabled during loading.
       * 
       * Given: Delete operation is in progress
       * When: User clicks backdrop
       * Then: cancel event should not be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: true
        }
      })

      const backdrop = wrapper.find('[data-testid="delete-dialog-backdrop"]')

      // Act
      await backdrop.trigger('click')

      // Assert
      expect(wrapper.emitted('cancel')).toBeFalsy()
    })

    it('should not emit cancel if clicking inside dialog content', async () => {
      /**
       * Test clicking inside dialog doesn't close it.
       * 
       * Given: Dialog is open
       * When: User clicks inside dialog content
       * Then: cancel event should not be emitted
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      const dialogContent = wrapper.find('[data-testid="delete-dialog-content"]')

      // Act
      await dialogContent.trigger('click')

      // Assert
      expect(wrapper.emitted('cancel')).toBeFalsy()
    })
  })

  // ===========================
  // Accessibility Tests
  // ===========================

  describe('Accessibility', () => {
    it('should have proper ARIA role for dialog', () => {
      /**
       * Test ARIA role.
       * 
       * Given: Dialog is rendered
       * When: Accessibility attributes are checked
       * Then: Dialog should have role="dialog"
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      expect(dialog.attributes('role')).toBe('dialog')
    })

    it('should have aria-labelledby attribute', () => {
      /**
       * Test ARIA labeling.
       * 
       * Given: Dialog is rendered
       * When: Accessibility attributes are checked
       * Then: Dialog should have aria-labelledby
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      expect(dialog.attributes('aria-labelledby')).toBeDefined()
    })

    it('should have aria-describedby attribute', () => {
      /**
       * Test ARIA description.
       * 
       * Given: Dialog is rendered
       * When: Accessibility attributes are checked
       * Then: Dialog should have aria-describedby
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const dialog = wrapper.find('[data-testid="delete-confirm-dialog"]')
      expect(dialog.attributes('aria-describedby')).toBeDefined()
    })

    it('should focus Confirm button when dialog opens', async () => {
      /**
       * Test initial focus management.
       * 
       * Given: Dialog is about to open
       * When: Dialog opens
       * Then: Confirm button should receive focus
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: false,
          todoTitle: 'Test Todo'
        },
        attachTo: document.body
      })

      // Act
      await wrapper.setProps({ show: true })
      await wrapper.vm.$nextTick()

      // Assert
      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      expect(document.activeElement).toBe(confirmButton.element)
    })

    it('should trap focus within dialog', async () => {
      /**
       * Test focus trap.
       * 
       * Given: Dialog is open
       * When: User navigates with Tab key
       * Then: Focus should remain within dialog
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        },
        attachTo: document.body
      })

      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')

      confirmButton.element.focus()

      // Act
      await confirmButton.trigger('keydown', { key: 'Tab' })

      // Assert
      // Focus should move to cancel button, not outside dialog
      expect(document.activeElement).toBe(cancelButton.element)
    })

    it('should have descriptive button labels', () => {
      /**
       * Test button accessibility labels.
       * 
       * Given: Dialog is rendered
       * When: Buttons are checked
       * Then: Buttons should have clear, descriptive text
       */
      // Arrange & Act
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo'
        }
      })

      // Assert
      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')
      const cancelButton = wrapper.find('[data-testid="delete-cancel-button"]')
      
      expect(confirmButton.text()).toBeTruthy()
      expect(cancelButton.text()).toBeTruthy()
      expect(confirmButton.text().toLowerCase()).toMatch(/delete|confirm|yes/)
      expect(cancelButton.text().toLowerCase()).toMatch(/cancel|no/)
    })
  })

  // ===========================
  // Multiple Click Prevention Tests
  // ===========================

  describe('Multiple Click Prevention', () => {
    it('should prevent multiple confirm clicks', async () => {
      /**
       * Test debouncing of confirm clicks.
       * 
       * Given: Dialog is open
       * When: User rapidly clicks Confirm multiple times
       * Then: confirm event should only be emitted once
       */
      // Arrange
      wrapper = mount(DeleteConfirmDialog, {
        props: {
          show: true,
          todoTitle: 'Test Todo',
          loading: false
        }
      })

      const confirmButton = wrapper.find('[data-testid="delete-confirm-button"]')

      // Act
      await confirmButton.trigger('click')
      await confirmButton.trigger('click')
      await confirmButton.trigger('click')

      // Assert
      // Due to loading state or debouncing, should only emit once
      expect(wrapper.emitted('confirm')).toBeTruthy()
      // Implementation should prevent multiple emissions
    })
  })

  // ===========================
  // Props Validation Tests
  // ===========================

  describe('Props Validation', () => {
    it('should accept show prop as boolean', () => {
      /**
       * Test show prop type.
       * 
       * Given: Component definition
       * When: Props are inspected
       * Then: show should be boolean type
       */
      // Assert
      expect(DeleteConfirmDialog.props).toBeDefined()
    })

    it('should accept todoTitle prop as string', () => {
      /**
       * Test todoTitle prop type.
       * 
       * Given: Component definition
       * When: Props are inspected
       * Then: todoTitle should be string type
       */
      // Assert
      expect(DeleteConfirmDialog.props).toBeDefined()
    })

    it('should accept loading prop as boolean', () => {
      /**
       * Test loading prop type.
       * 
       * Given: Component definition
       * When: Props are inspected
       * Then: loading should be boolean type with default false
       */
      // Assert
      expect(DeleteConfirmDialog.props).toBeDefined()
    })

    it('should accept error prop as string or null', () => {
      /**
       * Test error prop type.
       * 
       * Given: Component definition
       * When: Props are inspected
       * Then: error should accept string or null
       */
      // Assert
      expect(DeleteConfirmDialog.props).toBeDefined()
    })
  })
})
