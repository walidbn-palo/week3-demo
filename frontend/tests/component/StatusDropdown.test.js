import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusDropdown from '@/components/features/StatusDropdown.vue'

describe('StatusDropdown Component', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  // ===========================
  // Rendering Tests - US-F3 AC1
  // ===========================

  describe('Dropdown Rendering', () => {
    it('should render dropdown with current status selected', () => {
      /**
       * Test that dropdown displays current status.
       * 
       * Given: Component receives a current status
       * When: Component is rendered
       * Then: The current status should be displayed/selected
       */
      // Arrange
      const currentStatus = 'pending'

      // Act
      wrapper = mount(StatusDropdown, {
        props: { currentStatus }
      })

      // Assert
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(select.exists()).toBe(true)
      expect(select.element.value).toBe('pending')
    })

    it('should display all three status options', () => {
      /**
       * Test that all status options are available.
       * 
       * Given: Component is rendered
       * When: Dropdown is accessed
       * Then: All three status options should be present: Pending, In Progress, Completed
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })

      // Assert
      const options = wrapper.findAll('option')
      expect(options).toHaveLength(3)
      expect(options[0].text()).toContain('Pending')
      expect(options[0].element.value).toBe('pending')
      expect(options[1].text()).toContain('Progress')
      expect(options[1].element.value).toBe('in_progress')
      expect(options[2].text()).toContain('Completed')
      expect(options[2].element.value).toBe('completed')
    })
  })

  // ===========================
  // Status Change Tests - US-F3 AC2
  // ===========================

  describe('Status Change Events', () => {
    it('should emit "update" event when status changes', async () => {
      /**
       * Test that status change emits update event.
       * 
       * Given: Dropdown is rendered with initial status
       * When: User selects a different status
       * Then: An "update" event should be emitted
       */
      // Arrange
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })
      const select = wrapper.find('[data-testid="status-dropdown"]')

      // Act
      await select.setValue('completed')

      // Assert
      expect(wrapper.emitted()).toHaveProperty('update')
      expect(wrapper.emitted('update')).toHaveLength(1)
    })

    it('should pass new status value in event payload', async () => {
      /**
       * Test that emitted event contains new status value.
       * 
       * Given: Dropdown is rendered
       * When: User selects a new status
       * Then: The emitted event should contain the new status value
       */
      // Arrange
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })
      const select = wrapper.find('[data-testid="status-dropdown"]')

      // Act
      await select.setValue('in_progress')

      // Assert
      const emittedEvents = wrapper.emitted('update')
      expect(emittedEvents[0][0]).toBe('in_progress')
    })

    it('should not emit event if same status selected', async () => {
      /**
       * Test that selecting the same status doesn't trigger update.
       * 
       * Given: Dropdown is showing current status
       * When: User selects the same status again
       * Then: No update event should be emitted
       */
      // Arrange
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'completed' }
      })
      const select = wrapper.find('[data-testid="status-dropdown"]')

      // Act
      await select.setValue('completed')

      // Assert
      const emittedEvents = wrapper.emitted('update')
      expect(emittedEvents).toBeUndefined()
    })
  })

  // ===========================
  // Loading State Tests - US-F3 AC2
  // ===========================

  describe('Loading State', () => {
    it('should show loading state during update', () => {
      /**
       * Test that component shows loading indicator.
       * 
       * Given: An update is in progress
       * When: Component receives loading prop as true
       * Then: Loading indicator or disabled state should be shown
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: {
          currentStatus: 'pending',
          loading: true
        }
      })

      // Assert
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(select.attributes('disabled')).toBeDefined()
    })

    it('should not show loading state when not updating', () => {
      /**
       * Test that component is interactive when not loading.
       * 
       * Given: No update is in progress
       * When: Component receives loading prop as false
       * Then: Dropdown should be enabled
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: {
          currentStatus: 'pending',
          loading: false
        }
      })

      // Assert
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(select.attributes('disabled')).toBeUndefined()
    })
  })

  // ===========================
  // Error Handling - US-F3 AC4
  // ===========================

  describe('Error Display', () => {
    it('should display error message if update fails', () => {
      /**
       * Test that error messages are displayed.
       * 
       * Given: An update has failed
       * When: Component receives error prop
       * Then: Error message should be displayed
       */
      // Arrange
      const errorMessage = 'Failed to update status'

      // Act
      wrapper = mount(StatusDropdown, {
        props: {
          currentStatus: 'pending',
          error: errorMessage
        }
      })

      // Assert
      const errorElement = wrapper.find('[data-testid="status-error"]')
      expect(errorElement.exists()).toBe(true)
      expect(errorElement.text()).toContain(errorMessage)
    })

    it('should not display error when no error exists', () => {
      /**
       * Test that no error is shown in success state.
       * 
       * Given: No update error exists
       * When: Component receives null/undefined error prop
       * Then: No error message should be displayed
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: {
          currentStatus: 'pending',
          error: null
        }
      })

      // Assert
      const errorElement = wrapper.find('[data-testid="status-error"]')
      expect(errorElement.exists()).toBe(false)
    })
  })

  // ===========================
  // Accessibility Tests
  // ===========================

  describe('Accessibility', () => {
    it('should have proper ARIA label for dropdown', () => {
      /**
       * Test that dropdown is accessible.
       * 
       * Given: Component is rendered
       * When: Assistive technologies access the dropdown
       * Then: Proper ARIA label should be present
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })

      // Assert
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(
        select.attributes('aria-label') || 
        wrapper.find('label').exists()
      ).toBeTruthy()
    })

    it('should have proper label element associated with select', () => {
      /**
       * Test that dropdown has associated label.
       * 
       * Given: Component is rendered
       * When: User needs to understand the dropdown purpose
       * Then: A label element should be present
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })

      // Assert
      const label = wrapper.find('label')
      expect(label.exists()).toBe(true)
      expect(label.text()).toBeTruthy()
    })
  })

  // ===========================
  // Edge Cases
  // ===========================

  describe('Edge Cases', () => {
    it('should handle invalid current status gracefully', () => {
      /**
       * Test that component handles invalid status.
       * 
       * Given: Component receives an invalid status value
       * When: Component renders
       * Then: Component should not crash and show default state
       */
      // Arrange & Act
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'invalid_status' }
      })

      // Assert
      expect(wrapper.exists()).toBe(true)
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(select.exists()).toBe(true)
    })

    it('should update displayed status when prop changes', async () => {
      /**
       * Test that component reacts to prop changes.
       * 
       * Given: Component is rendered with initial status
       * When: currentStatus prop changes
       * Then: Displayed status should update accordingly
       */
      // Arrange
      wrapper = mount(StatusDropdown, {
        props: { currentStatus: 'pending' }
      })

      // Act
      await wrapper.setProps({ currentStatus: 'completed' })

      // Assert
      const select = wrapper.find('[data-testid="status-dropdown"]')
      expect(select.element.value).toBe('completed')
    })
  })
})
