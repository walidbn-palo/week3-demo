import { config } from '@vue/test-utils'
import { vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

// Set up Pinia for all tests
beforeEach(() => {
  setActivePinia(createPinia())
  // Clear localStorage to ensure test isolation
  localStorage.clear()
})

// Mock global properties
config.global.mocks = {
  // Add global mocks here if needed
}

// Suppress console warnings in tests
global.console = {
  ...console,
  warn: vi.fn(),
  error: vi.fn(),
}
