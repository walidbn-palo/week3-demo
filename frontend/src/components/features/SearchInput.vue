<template>
  <div class="search-input-container">
    <span data-testid="search-icon" class="search-icon" aria-hidden="true">🔍</span>
    <input
      type="search"
      data-testid="search-input"
      :value="modelValue"
      @input="handleInput"
      :placeholder="placeholder"
      aria-label="Search todos"
      class="search-input"
    />
    <button
      v-if="modelValue"
      data-testid="search-clear"
      @click="handleClear"
      aria-label="Clear search"
      class="clear-button"
    >
      ✕
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

/**
 * SearchInput component - Search input with debouncing and clear button.
 * 
 * @component
 */

const props = defineProps({
  /**
   * Current search value.
   */
  modelValue: {
    type: String,
    default: ''
  },
  /**
   * Placeholder text for the input.
   */
  placeholder: {
    type: String,
    default: 'Search...'
  }
})

const emit = defineEmits(['update:modelValue', 'clear'])

let debounceTimer = null

/**
 * Handle input with debouncing (300ms delay).
 */
const handleInput = (event) => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(() => {
    emit('update:modelValue', event.target.value)
  }, 300)
}

/**
 * Handle clear button click.
 */
const handleClear = () => {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<style scoped>
.search-input-container {
  position: relative;
  display: inline-block;
}

.search-icon {
  position: absolute;
  left: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 1rem;
  color: #999;
}

.search-input {
  padding: 0.5rem;
  padding-left: 2rem;
  padding-right: 2rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
}

.clear-button {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 1.2rem;
  color: #999;
}

.clear-button:hover {
  color: #333;
}
</style>
