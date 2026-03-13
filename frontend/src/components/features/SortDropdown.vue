<template>
  <div class="sort-dropdown-container">
    <button
      data-testid="sort-dropdown"
      aria-label="Sort options"
      aria-haspopup="true"
      :aria-expanded="isOpen.toString()"
      @click="toggleDropdown"
      class="sort-button"
    >
      Sort: <span data-testid="sort-selected">{{ sortLabels[currentSort] }}</span>
    </button>
    
    <div 
      v-if="isOpen"
      data-testid="sort-options-list" 
      class="dropdown-menu"
    >
      <button
        v-for="option in sortOptions"
        :key="option.value"
        :data-testid="`sort-option-${option.value}`"
        :class="{ selected: currentSort === option.value }"
        @click="selectSort(option.value)"
        class="dropdown-item"
      >
        {{ option.label }}
      </button>
    </div>
    
    <button
      data-testid="sort-order-toggle"
      @click="toggleOrder"
      :aria-label="`Sort order: ${currentOrder === 'asc' ? 'ascending' : 'descending'}`"
      class="order-toggle"
    >
      <span 
        data-testid="sort-order-icon"
        :class="[currentOrder === 'asc' ? 'ascending' : 'descending']"
      >
        {{ currentOrder === 'asc' ? '↑' : '↓' }}
      </span>
      {{ currentOrder === 'asc' ? 'Ascending' : 'Descending' }}
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

/**
 * SortDropdown component - Dropdown for sorting todos.
 * 
 * @component
 */

const props = defineProps({
  /**
   * Current sort field.
   */
  currentSort: {
    type: String,
    default: 'due_date'
  },
  /**
   * Current sort order (asc or desc).
   */
  currentOrder: {
    type: String,
    default: 'asc'
  }
})

const emit = defineEmits(['sort-change'])

const isOpen = ref(false)

const sortOptions = [
  { value: 'due_date', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'created_at', label: 'Created Date' },
  { value: 'title', label: 'Title' }
]

const sortLabels = {
  due_date: 'Due Date',
  priority: 'Priority',
  created_at: 'Created Date',
  title: 'Title'
}

/**
 * Toggle dropdown open/closed state.
 */
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

/**
 * Handle sort option selection.
 */
const selectSort = (sortBy) => {
  emit('sort-change', {
    sortBy,
    order: props.currentOrder
  })
  // Use setTimeout to ensure the close happens after the event emits
  setTimeout(() => {
    isOpen.value = false
  }, 0)
}

/**
 * Toggle sort order between asc and desc.
 */
const toggleOrder = () => {
  emit('sort-change', {
    sortBy: props.currentSort,
    order: props.currentOrder === 'asc' ? 'desc' : 'asc'
  })
}
</script>

<style scoped>
.sort-dropdown-container {
  position: relative;
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
}

.sort-button {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
  font-size: 0.9rem;
}

.sort-button:hover {
  background: #f5f5f5;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.25rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  min-width: 150px;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 0.5rem 1rem;
  border: none;
  background: white;
  text-align: left;
  cursor: pointer;
  font-size: 0.9rem;
}

.dropdown-item:hover {
  background: #f5f5f5;
}

.dropdown-item.selected {
  background: #e3f2fd;
  font-weight: bold;
}

.order-toggle {
  padding: 0.5rem 0.75rem;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
  font-size: 0.85rem;
  white-space: nowrap;
}

.order-toggle:hover {
  background: #f5f5f5;
}
</style>
