import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SortDropdown from '@/components/features/SortDropdown.vue'

describe('SortDropdown Component', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  describe('Component Rendering - AC-F7.1', () => {
    it('should render sort dropdown with all sort options', () => {
      /**
       * Test rendering of sort dropdown.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Should display dropdown with all sort options
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="sort-dropdown"]').exists()).toBe(true)
    })

    it('should display all available sort options in dropdown', async () => {
      /**
       * Test available sort options.
       * 
       * Given: Component is mounted
       * When: Dropdown is opened
       * Then: Should show "Due Date", "Priority", "Created Date", "Title" options
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act - Open dropdown
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')

      // Assert
      expect(wrapper.find('[data-testid="sort-option-due_date"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="sort-option-priority"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="sort-option-created_at"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="sort-option-title"]').exists()).toBe(true)
    })

    it('should display correct labels for sort options', async () => {
      /**
       * Test sort option labels.
       * 
       * Given: Component is mounted and dropdown is open
       * When: Component is rendered
       * Then: Each option should display appropriate label
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')

      // Assert
      expect(wrapper.find('[data-testid="sort-option-due_date"]').text()).toContain('Due Date')
      expect(wrapper.find('[data-testid="sort-option-priority"]').text()).toContain('Priority')
      expect(wrapper.find('[data-testid="sort-option-created_at"]').text()).toContain('Created Date')
      expect(wrapper.find('[data-testid="sort-option-title"]').text()).toContain('Title')
    })
  })

  describe('Default Sort State - AC-F7.2', () => {
    it('should show "Due Date" as selected by default', () => {
      /**
       * Test default sort selection.
       * 
       * Given: Component is mounted with currentSort="due_date"
       * When: Component is rendered
       * Then: Should display "Due Date" as current sort
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Assert
      const selectedText = wrapper.find('[data-testid="sort-selected"]').text()
      expect(selectedText).toContain('Due Date')
    })

    it('should show ascending order indicator by default', () => {
      /**
       * Test default order indicator.
       * 
       * Given: Component is mounted with currentOrder="asc"
       * When: Component is rendered
       * Then: Should display ascending order indicator
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Assert
      const orderIcon = wrapper.find('[data-testid="sort-order-icon"]')
      expect(orderIcon.exists()).toBe(true)
      expect(orderIcon.classes()).toContain('ascending')
    })
  })

  describe('Sort Selection - AC-F7.1', () => {
    it('should emit sort-change event when "Priority" is selected', async () => {
      /**
       * Test sort change to Priority.
       * 
       * Given: Component is rendered with "due_date" sort
       * When: User selects "Priority" option
       * Then: Should emit sort-change event with priority and current order
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')
      await wrapper.find('[data-testid="sort-option-priority"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change')[0]).toEqual([{
        sortBy: 'priority',
        order: 'asc'
      }])
    })

    it('should emit sort-change event when "Created Date" is selected', async () => {
      /**
       * Test sort change to Created Date.
       * 
       * Given: Component is rendered with "due_date" sort
       * When: User selects "Created Date" option
       * Then: Should emit sort-change event with created_at and current order
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')
      await wrapper.find('[data-testid="sort-option-created_at"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change')[0]).toEqual([{
        sortBy: 'created_at',
        order: 'asc'
      }])
    })

    it('should emit sort-change event when "Title" is selected', async () => {
      /**
       * Test sort change to Title.
       * 
       * Given: Component is rendered with "due_date" sort
       * When: User selects "Title" option
       * Then: Should emit sort-change event with title and current order
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')
      await wrapper.find('[data-testid="sort-option-title"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change')[0]).toEqual([{
        sortBy: 'title',
        order: 'asc'
      }])
    })
  })

  describe('Sort Order Toggle - AC-F7.3', () => {
    it('should emit sort-change with descending order when order button is clicked', async () => {
      /**
       * Test toggle to descending order.
       * 
       * Given: Component is rendered with ascending order
       * When: User clicks order toggle button
       * Then: Should emit sort-change with descending order
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-order-toggle"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change')[0]).toEqual([{
        sortBy: 'due_date',
        order: 'desc'
      }])
    })

    it('should emit sort-change with ascending order when toggled from descending', async () => {
      /**
       * Test toggle to ascending order.
       * 
       * Given: Component is rendered with descending order
       * When: User clicks order toggle button
       * Then: Should emit sort-change with ascending order
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'priority',
          currentOrder: 'desc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-order-toggle"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change')[0]).toEqual([{
        sortBy: 'priority',
        order: 'asc'
      }])
    })

    it('should display descending order icon when order is desc', () => {
      /**
       * Test descending order visual indicator.
       * 
       * Given: Component is mounted with currentOrder="desc"
       * When: Component is rendered
       * Then: Should display descending order icon
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'desc'
        }
      })

      // Assert
      const orderIcon = wrapper.find('[data-testid="sort-order-icon"]')
      expect(orderIcon.classes()).toContain('descending')
    })
  })

  describe('Combined Sort and Order Changes', () => {
    it('should handle sort option change followed by order toggle', async () => {
      /**
       * Test sequential sort and order changes.
       * 
       * Given: Component starts with due_date asc
       * When: User selects Priority then toggles order
       * Then: Should emit both events correctly
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act - Change sort
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')
      await wrapper.find('[data-testid="sort-option-priority"]').trigger('click')

      // Update props to reflect change
      await wrapper.setProps({ currentSort: 'priority' })

      // Act - Toggle order
      await wrapper.find('[data-testid="sort-order-toggle"]').trigger('click')

      // Assert
      expect(wrapper.emitted('sort-change')).toBeTruthy()
      expect(wrapper.emitted('sort-change').length).toBe(2)
      expect(wrapper.emitted('sort-change')[0]).toEqual([{ sortBy: 'priority', order: 'asc' }])
      expect(wrapper.emitted('sort-change')[1]).toEqual([{ sortBy: 'priority', order: 'desc' }])
    })
  })

  describe('Visual State Updates', () => {
    it('should highlight currently selected sort option', async () => {
      /**
       * Test visual highlighting of selected sort.
       * 
       * Given: Component is rendered with "priority" sort
       * When: Dropdown is opened
       * Then: Priority option should be visually highlighted
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'priority',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')

      // Assert
      const priorityOption = wrapper.find('[data-testid="sort-option-priority"]')
      expect(priorityOption.classes()).toContain('selected')
    })

    it('should update selected text when sort changes', async () => {
      /**
       * Test update of selected sort display.
       * 
       * Given: Component is rendered with initial sort
       * When: currentSort prop changes
       * Then: Display should update to show new sort
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.setProps({ currentSort: 'title' })

      // Assert
      const selectedText = wrapper.find('[data-testid="sort-selected"]').text()
      expect(selectedText).toContain('Title')
    })
  })

  describe('Edge Cases', () => {
    it('should handle invalid sort option gracefully', () => {
      /**
       * Test handling of invalid sort value.
       * 
       * Given: Component is mounted with unrecognized sort value
       * When: Component is rendered
       * Then: Should handle gracefully without errors
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'invalid_sort',
          currentOrder: 'asc'
        }
      })

      // Assert - Component should still render
      expect(wrapper.find('[data-testid="sort-dropdown"]').exists()).toBe(true)
    })

    it('should handle invalid order value gracefully', () => {
      /**
       * Test handling of invalid order value.
       * 
       * Given: Component is mounted with unrecognized order value
       * When: Component is rendered
       * Then: Should default to ascending or handle gracefully
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'invalid'
        }
      })

      // Assert - Component should still render
      expect(wrapper.find('[data-testid="sort-dropdown"]').exists()).toBe(true)
    })

    it('should close dropdown after selecting an option', async () => {
      /**
       * Test dropdown closing after selection.
       * 
       * Given: Dropdown is open
       * When: User selects an option
       * Then: Dropdown should close
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Act
      await wrapper.find('[data-testid="sort-dropdown"]').trigger('click')
      expect(wrapper.find('[data-testid="sort-options-list"]').isVisible()).toBe(true)
      
      await wrapper.find('[data-testid="sort-option-priority"]').trigger('click')

      // Assert
      expect(wrapper.find('[data-testid="sort-options-list"]').isVisible()).toBe(false)
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels for dropdown', () => {
      /**
       * Test ARIA attributes for accessibility.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Should have proper ARIA labels
       */
      // Arrange & Act
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Assert
      const dropdown = wrapper.find('[data-testid="sort-dropdown"]')
      expect(dropdown.attributes('aria-label')).toBeDefined()
      expect(dropdown.attributes('aria-haspopup')).toBe('true')
    })

    it('should have aria-expanded attribute that changes with dropdown state', async () => {
      /**
       * Test aria-expanded attribute.
       * 
       * Given: Component is mounted
       * When: Dropdown is toggled
       * Then: aria-expanded should reflect open/closed state
       */
      // Arrange
      wrapper = mount(SortDropdown, {
        props: {
          currentSort: 'due_date',
          currentOrder: 'asc'
        }
      })

      // Assert initial state
      const dropdown = wrapper.find('[data-testid="sort-dropdown"]')
      expect(dropdown.attributes('aria-expanded')).toBe('false')

      // Act - Open dropdown
      await dropdown.trigger('click')

      // Assert expanded state
      expect(dropdown.attributes('aria-expanded')).toBe('true')
    })
  })
})
