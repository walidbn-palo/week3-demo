import { describe, it, expect, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FilterTabs from '@/components/features/FilterTabs.vue'

describe('FilterTabs Component', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  describe('Component Rendering - AC-F6.1', () => {
    it('should render all filter tab buttons', () => {
      /**
       * Test rendering of all filter tabs.
       * 
       * Given: Component is mounted with default props
       * When: Component is rendered
       * Then: Should display "All", "Pending", "In Progress", and "Completed" tabs
       */
      // Arrange
      const todoCounts = { all: 10, pending: 3, in_progress: 4, completed: 3 }

      // Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-tab-all"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="filter-tab-pending"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="filter-tab-in_progress"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="filter-tab-completed"]').exists()).toBe(true)
    })

    it('should display correct text labels for each filter tab', () => {
      /**
       * Test filter tab labels.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Each tab should display appropriate label text
       */
      // Arrange
      const todoCounts = { all: 10, pending: 3, in_progress: 4, completed: 3 }

      // Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-tab-all"]').text()).toContain('All')
      expect(wrapper.find('[data-testid="filter-tab-pending"]').text()).toContain('Pending')
      expect(wrapper.find('[data-testid="filter-tab-in_progress"]').text()).toContain('In Progress')
      expect(wrapper.find('[data-testid="filter-tab-completed"]').text()).toContain('Completed')
    })
  })

  describe('Default Filter State - AC-F6.2', () => {
    it('should mark "All" filter as active by default', () => {
      /**
       * Test default active filter.
       * 
       * Given: Component is mounted with activeFilter="all"
       * When: Component is rendered
       * Then: "All" tab should have active class
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const allTab = wrapper.find('[data-testid="filter-tab-all"]')
      expect(allTab.classes()).toContain('active')
    })

    it('should not mark other filters as active when "All" is selected', () => {
      /**
       * Test non-active filters.
       * 
       * Given: Component is mounted with activeFilter="all"
       * When: Component is rendered
       * Then: Other tabs should not have active class
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-tab-pending"]').classes()).not.toContain('active')
      expect(wrapper.find('[data-testid="filter-tab-in_progress"]').classes()).not.toContain('active')
      expect(wrapper.find('[data-testid="filter-tab-completed"]').classes()).not.toContain('active')
    })
  })

  describe('Filter Selection - AC-F6.3', () => {
    it('should emit filter-change event when "Pending" tab is clicked', async () => {
      /**
       * Test filter change for Pending.
       * 
       * Given: Component is rendered with "All" filter active
       * When: User clicks on "Pending" tab
       * Then: Should emit filter-change event with "pending" value
       */
      // Arrange
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Act
      await wrapper.find('[data-testid="filter-tab-pending"]').trigger('click')

      // Assert
      expect(wrapper.emitted('filter-change')).toBeTruthy()
      expect(wrapper.emitted('filter-change')[0]).toEqual(['pending'])
    })

    it('should emit filter-change event when "In Progress" tab is clicked', async () => {
      /**
       * Test filter change for In Progress.
       * 
       * Given: Component is rendered with "All" filter active
       * When: User clicks on "In Progress" tab
       * Then: Should emit filter-change event with "in_progress" value
       */
      // Arrange
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Act
      await wrapper.find('[data-testid="filter-tab-in_progress"]').trigger('click')

      // Assert
      expect(wrapper.emitted('filter-change')).toBeTruthy()
      expect(wrapper.emitted('filter-change')[0]).toEqual(['in_progress'])
    })

    it('should emit filter-change event when "Completed" tab is clicked', async () => {
      /**
       * Test filter change for Completed.
       * 
       * Given: Component is rendered with "All" filter active
       * When: User clicks on "Completed" tab
       * Then: Should emit filter-change event with "completed" value
       */
      // Arrange
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Act
      await wrapper.find('[data-testid="filter-tab-completed"]').trigger('click')

      // Assert
      expect(wrapper.emitted('filter-change')).toBeTruthy()
      expect(wrapper.emitted('filter-change')[0]).toEqual(['completed'])
    })

    it('should emit filter-change event when clicking back to "All"', async () => {
      /**
       * Test returning to All filter.
       * 
       * Given: Component is rendered with "pending" filter active
       * When: User clicks on "All" tab
       * Then: Should emit filter-change event with "all" value
       */
      // Arrange
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'pending',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Act
      await wrapper.find('[data-testid="filter-tab-all"]').trigger('click')

      // Assert
      expect(wrapper.emitted('filter-change')).toBeTruthy()
      expect(wrapper.emitted('filter-change')[0]).toEqual(['all'])
    })
  })

  describe('Active Visual State - AC-F6.4', () => {
    it('should highlight "Pending" tab when it is active', () => {
      /**
       * Test visual highlighting of active Pending filter.
       * 
       * Given: Component is mounted with activeFilter="pending"
       * When: Component is rendered
       * Then: "Pending" tab should have active class
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'pending',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const pendingTab = wrapper.find('[data-testid="filter-tab-pending"]')
      expect(pendingTab.classes()).toContain('active')
      expect(wrapper.find('[data-testid="filter-tab-all"]').classes()).not.toContain('active')
    })

    it('should highlight "In Progress" tab when it is active', () => {
      /**
       * Test visual highlighting of active In Progress filter.
       * 
       * Given: Component is mounted with activeFilter="in_progress"
       * When: Component is rendered
       * Then: "In Progress" tab should have active class
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'in_progress',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const inProgressTab = wrapper.find('[data-testid="filter-tab-in_progress"]')
      expect(inProgressTab.classes()).toContain('active')
    })

    it('should highlight "Completed" tab when it is active', () => {
      /**
       * Test visual highlighting of active Completed filter.
       * 
       * Given: Component is mounted with activeFilter="completed"
       * When: Component is rendered
       * Then: "Completed" tab should have active class
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'completed',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const completedTab = wrapper.find('[data-testid="filter-tab-completed"]')
      expect(completedTab.classes()).toContain('active')
    })
  })

  describe('Todo Counts Display - AC-F6.6', () => {
    it('should display count for each filter status', () => {
      /**
       * Test display of todo counts.
       * 
       * Given: Component is mounted with todoCounts data
       * When: Component is rendered
       * Then: Should display count for each status
       */
      // Arrange
      const todoCounts = { all: 10, pending: 3, in_progress: 4, completed: 3 }

      // Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-count-all"]').text()).toBe('10')
      expect(wrapper.find('[data-testid="filter-count-pending"]').text()).toBe('3')
      expect(wrapper.find('[data-testid="filter-count-in_progress"]').text()).toBe('4')
      expect(wrapper.find('[data-testid="filter-count-completed"]').text()).toBe('3')
    })

    it('should display zero counts correctly', () => {
      /**
       * Test display of zero counts.
       * 
       * Given: Component is mounted with some zero counts
       * When: Component is rendered
       * Then: Should display "0" for statuses with no todos
       */
      // Arrange
      const todoCounts = { all: 5, pending: 0, in_progress: 5, completed: 0 }

      // Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-count-pending"]').text()).toBe('0')
      expect(wrapper.find('[data-testid="filter-count-completed"]').text()).toBe('0')
    })

    it('should update counts when todoCounts prop changes', async () => {
      /**
       * Test reactivity of count updates.
       * 
       * Given: Component is mounted with initial counts
       * When: todoCounts prop is updated
       * Then: Displayed counts should update accordingly
       */
      // Arrange
      const initialCounts = { all: 10, pending: 3, in_progress: 4, completed: 3 }
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: initialCounts
        }
      })

      // Act
      const updatedCounts = { all: 12, pending: 5, in_progress: 4, completed: 3 }
      await wrapper.setProps({ todoCounts: updatedCounts })

      // Assert
      expect(wrapper.find('[data-testid="filter-count-all"]').text()).toBe('12')
      expect(wrapper.find('[data-testid="filter-count-pending"]').text()).toBe('5')
    })
  })

  describe('Edge Cases', () => {
    it('should handle missing todoCounts gracefully', () => {
      /**
       * Test handling of undefined todoCounts.
       * 
       * Given: Component is mounted without todoCounts prop
       * When: Component is rendered
       * Then: Should display 0 for all counts or handle gracefully
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all'
        }
      })

      // Assert - Component should still render
      expect(wrapper.find('[data-testid="filter-tab-all"]').exists()).toBe(true)
    })

    it('should handle clicking on already active filter', async () => {
      /**
       * Test clicking already active filter.
       * 
       * Given: Component is rendered with "all" filter active
       * When: User clicks on "All" tab again
       * Then: Should still emit filter-change event
       */
      // Arrange
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Act
      await wrapper.find('[data-testid="filter-tab-all"]').trigger('click')

      // Assert
      expect(wrapper.emitted('filter-change')).toBeTruthy()
      expect(wrapper.emitted('filter-change')[0]).toEqual(['all'])
    })

    it('should handle large count numbers', () => {
      /**
       * Test display of large counts.
       * 
       * Given: Component is mounted with large count numbers
       * When: Component is rendered
       * Then: Should display counts correctly without truncation
       */
      // Arrange
      const todoCounts = { all: 9999, pending: 3456, in_progress: 2543, completed: 4000 }

      // Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="filter-count-all"]').text()).toBe('9999')
      expect(wrapper.find('[data-testid="filter-count-pending"]').text()).toBe('3456')
    })
  })

  describe('Accessibility', () => {
    it('should have proper button elements for keyboard navigation', () => {
      /**
       * Test accessibility with button elements.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Filter tabs should be button elements
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'all',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const allTab = wrapper.find('[data-testid="filter-tab-all"]')
      expect(allTab.element.tagName).toBe('BUTTON')
    })

    it('should have aria-pressed attribute on active filter', () => {
      /**
       * Test ARIA attributes for active filter.
       * 
       * Given: Component is mounted with activeFilter="pending"
       * When: Component is rendered
       * Then: Active tab should have aria-pressed="true"
       */
      // Arrange & Act
      wrapper = mount(FilterTabs, {
        props: {
          activeFilter: 'pending',
          todoCounts: { all: 10, pending: 3, in_progress: 4, completed: 3 }
        }
      })

      // Assert
      const pendingTab = wrapper.find('[data-testid="filter-tab-pending"]')
      expect(pendingTab.attributes('aria-pressed')).toBe('true')
    })
  })
})
