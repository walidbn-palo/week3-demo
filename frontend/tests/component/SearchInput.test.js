import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SearchInput from '@/components/features/SearchInput.vue'

describe('SearchInput Component', () => {
  let wrapper

  beforeEach(() => {
    // Use fake timers for debouncing tests
    vi.useFakeTimers()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.restoreAllMocks()
  })

  describe('Component Rendering - AC-F8.1', () => {
    it('should render search input field', () => {
      /**
       * Test rendering of search input.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Should display search input field
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search todos...'
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="search-input"]').exists()).toBe(true)
    })

    it('should display provided placeholder text', () => {
      /**
       * Test placeholder text.
       * 
       * Given: Component is mounted with placeholder prop
       * When: Component is rendered
       * Then: Input should display the placeholder
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search your tasks...'
        }
      })

      // Assert
      const input = wrapper.find('[data-testid="search-input"]')
      expect(input.attributes('placeholder')).toBe('Search your tasks...')
    })

    it('should render search icon', () => {
      /**
       * Test search icon rendering.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Should display search icon
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="search-icon"]').exists()).toBe(true)
    })
  })

  describe('Input Binding - AC-F8.1', () => {
    it('should display initial modelValue in input', () => {
      /**
       * Test initial value binding.
       * 
       * Given: Component is mounted with initial modelValue
       * When: Component is rendered
       * Then: Input should display the initial value
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'initial search',
          placeholder: 'Search...'
        }
      })

      // Assert
      const input = wrapper.find('[data-testid="search-input"]')
      expect(input.element.value).toBe('initial search')
    })

    it('should update when modelValue prop changes', async () => {
      /**
       * Test reactive value updates.
       * 
       * Given: Component is mounted with empty value
       * When: modelValue prop is updated
       * Then: Input should display new value
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      await wrapper.setProps({ modelValue: 'new search query' })

      // Assert
      const input = wrapper.find('[data-testid="search-input"]')
      expect(input.element.value).toBe('new search query')
    })
  })

  describe('Real-time Search with Debouncing - AC-F8.4', () => {
    it('should emit update:modelValue after 300ms debounce', async () => {
      /**
       * Test debounced search emission.
       * 
       * Given: Component is mounted
       * When: User types and 300ms passes
       * Then: Should emit update:modelValue with the typed value
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('search query')

      // Advance timers by 300ms
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['search query'])
    })

    it('should not emit update:modelValue before 300ms delay', async () => {
      /**
       * Test debounce prevents early emission.
       * 
       * Given: Component is mounted
       * When: User types but less than 300ms passes
       * Then: Should not emit update:modelValue yet
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('search')

      // Advance timers by only 200ms (not enough)
      vi.advanceTimersByTime(200)

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    })

    it('should debounce multiple rapid inputs and only emit last value', async () => {
      /**
       * Test debouncing with multiple rapid inputs.
       * 
       * Given: Component is mounted
       * When: User types rapidly (multiple keystrokes within 300ms)
       * Then: Should only emit the final value after debounce period
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      const input = wrapper.find('[data-testid="search-input"]')

      // Act - Simulate rapid typing
      await input.setValue('s')
      vi.advanceTimersByTime(100)

      await input.setValue('se')
      vi.advanceTimersByTime(100)

      await input.setValue('sea')
      vi.advanceTimersByTime(100)

      await input.setValue('search')
      vi.advanceTimersByTime(300)

      // Assert - Should only emit once with final value
      const emissions = wrapper.emitted('update:modelValue')
      expect(emissions).toBeTruthy()
      expect(emissions[emissions.length - 1]).toEqual(['search'])
    })

    it('should restart debounce timer on each keystroke', async () => {
      /**
       * Test debounce timer restart.
       * 
       * Given: Component is mounted and user is typing
       * When: User types again before 300ms expires
       * Then: Timer should restart and wait another 300ms
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      const input = wrapper.find('[data-testid="search-input"]')

      // Act
      await input.setValue('search')
      vi.advanceTimersByTime(250) // Almost 300ms

      await input.setValue('searching') // Reset timer
      vi.advanceTimersByTime(250) // Not enough yet

      // Assert - Should not have emitted yet
      expect(wrapper.emitted('update:modelValue')).toBeFalsy()

      // Act - Complete the debounce
      vi.advanceTimersByTime(50)

      // Assert - Now it should emit
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    })
  })

  describe('Clear Button - AC-F8.5', () => {
    it('should show clear button when input has value', async () => {
      /**
       * Test clear button visibility with value.
       * 
       * Given: Component has text in input
       * When: Component is rendered
       * Then: Clear button should be visible
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search text',
          placeholder: 'Search...'
        }
      })

      // Assert
      expect(wrapper.find('[data-testid="search-clear"]').exists()).toBe(true)
    })

    it('should hide clear button when input is empty', () => {
      /**
       * Test clear button hidden when empty.
       * 
       * Given: Component has empty input
       * When: Component is rendered
       * Then: Clear button should be hidden
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Assert
      const clearButton = wrapper.find('[data-testid="search-clear"]')
      expect(clearButton.exists()).toBe(false)
    })

    it('should emit clear event when clear button is clicked', async () => {
      /**
       * Test clear button click.
       * 
       * Given: Component has value and clear button is visible
       * When: User clicks clear button
       * Then: Should emit clear event
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search text',
          placeholder: 'Search...'
        }
      })

      // Act
      await wrapper.find('[data-testid="search-clear"]').trigger('click')

      // Assert
      expect(wrapper.emitted('clear')).toBeTruthy()
    })

    it('should emit update:modelValue with empty string when cleared', async () => {
      /**
       * Test clear emits empty value.
       * 
       * Given: Component has value in input
       * When: User clicks clear button
       * Then: Should emit update:modelValue with empty string
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search text',
          placeholder: 'Search...'
        }
      })

      // Act
      await wrapper.find('[data-testid="search-clear"]').trigger('click')

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual([''])
    })

    it('should hide clear button after clearing', async () => {
      /**
       * Test clear button hides after clearing.
       * 
       * Given: Component has value with clear button visible
       * When: User clicks clear and value becomes empty
       * Then: Clear button should be hidden
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search text',
          placeholder: 'Search...'
        }
      })

      // Act
      await wrapper.find('[data-testid="search-clear"]').trigger('click')
      await wrapper.setProps({ modelValue: '' })

      // Assert
      expect(wrapper.find('[data-testid="search-clear"]').exists()).toBe(false)
    })
  })

  describe('Case Insensitivity - AC-F8.2', () => {
    it('should handle uppercase input', async () => {
      /**
       * Test uppercase input handling.
       * 
       * Given: Component is mounted
       * When: User types uppercase text
       * Then: Should emit the value as typed (case handling in store)
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('SEARCH QUERY')
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['SEARCH QUERY'])
    })

    it('should handle mixed case input', async () => {
      /**
       * Test mixed case input handling.
       * 
       * Given: Component is mounted
       * When: User types mixed case text
       * Then: Should emit the value as typed
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('SeArCh QuErY')
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['SeArCh QuErY'])
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty string input', async () => {
      /**
       * Test empty string handling.
       * 
       * Given: Component has value
       * When: User deletes all text
       * Then: Should emit empty string
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('')
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual([''])
    })

    it('should handle whitespace-only input', async () => {
      /**
       * Test whitespace-only handling.
       * 
       * Given: Component is mounted
       * When: User types only spaces
       * Then: Should emit the whitespace (validation in store)
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('   ')
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['   '])
    })

    it('should handle special characters in search', async () => {
      /**
       * Test special character handling.
       * 
       * Given: Component is mounted
       * When: User types special characters
       * Then: Should emit value with special characters
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue('search @#$% query')
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')[0]).toEqual(['search @#$% query'])
    })

    it('should handle very long search strings', async () => {
      /**
       * Test long string handling.
       * 
       * Given: Component is mounted
       * When: User types a very long string
       * Then: Should emit the full string
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      const longString = 'a'.repeat(500)

      // Act
      const input = wrapper.find('[data-testid="search-input"]')
      await input.setValue(longString)
      vi.advanceTimersByTime(300)

      // Assert
      expect(wrapper.emitted('update:modelValue')[0]).toEqual([longString])
    })
  })

  describe('Accessibility', () => {
    it('should have proper label for screen readers', () => {
      /**
       * Test accessibility label.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Input should have aria-label
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Assert
      const input = wrapper.find('[data-testid="search-input"]')
      expect(input.attributes('aria-label')).toBeDefined()
    })

    it('should have type="search" for semantic HTML', () => {
      /**
       * Test input type.
       * 
       * Given: Component is mounted
       * When: Component is rendered
       * Then: Input should have type="search"
       */
      // Arrange & Act
      wrapper = mount(SearchInput, {
        props: {
          modelValue: '',
          placeholder: 'Search...'
        }
      })

      // Assert
      const input = wrapper.find('[data-testid="search-input"]')
      expect(input.attributes('type')).toBe('search')
    })

    it('should have proper aria-label on clear button', async () => {
      /**
       * Test clear button accessibility.
       * 
       * Given: Component has value with clear button visible
       * When: Component is rendered
       * Then: Clear button should have aria-label
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search',
          placeholder: 'Search...'
        }
      })

      // Assert
      const clearButton = wrapper.find('[data-testid="search-clear"]')
      expect(clearButton.attributes('aria-label')).toBe('Clear search')
    })
  })

  describe('Focus Management', () => {
    it('should maintain focus after clearing', async () => {
      /**
       * Test focus after clear.
       * 
       * Given: Input is focused with value
       * When: User clicks clear button
       * Then: Input should remain focused
       */
      // Arrange
      wrapper = mount(SearchInput, {
        props: {
          modelValue: 'search',
          placeholder: 'Search...'
        },
        attachTo: document.body
      })

      const input = wrapper.find('[data-testid="search-input"]')
      input.element.focus()

      // Act
      await wrapper.find('[data-testid="search-clear"]').trigger('click')

      // Assert
      expect(document.activeElement).toBe(input.element)

      // Cleanup
      wrapper.unmount()
    })
  })
})
