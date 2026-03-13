<template>
  <div data-testid="todo-list-view" class="todo-list-view">
    <header>
      <h1>TODO List</h1>
      <button
        v-if="!showForm"
        @click="showForm = true"
        data-testid="add-todo-button"
        class="add-button"
      >
        Add TODO
      </button>
    </header>

    <!-- Create Todo Form -->
    <CreateTodoForm
      v-if="showForm"
      @created="handleTodoCreated"
      @cancel="handleFormCancel"
    />

    <!-- Controls: Filter, Sort, Search -->
    <div v-if="store.hasTodos && !store.loading && !store.error" data-testid="todo-controls" class="controls">
      <FilterTabs 
        :active-filter="store.currentFilter"
        :todo-counts="store.todoCounts"
        @filter-change="store.setFilter"
      />
      <div class="controls-row">
        <SortDropdown
          :current-sort="store.sortBy"
          :current-order="store.sortOrder"
          @sort-change="store.setSort"
        />
        <SearchInput
          :model-value="store.searchQuery"
          placeholder="Search todos..."
          @update:model-value="store.setSearchQuery"
          @clear="store.setSearchQuery('')"
        />
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" data-testid="loading-indicator" class="loading">
      Loading todos...
    </div>

    <!-- Error State -->
    <div v-else-if="store.error" data-testid="error-message" class="error">
      Error: {{ store.error }}
    </div>

    <!-- Empty State -->
    <div v-else-if="!store.hasTodos" data-testid="empty-state" class="empty">
      No TODOs yet. Create your first todo to get started!
    </div>

    <!-- Filter Empty State -->
    <div 
      v-else-if="store.hasTodos && store.filteredAndSortedTodos.length === 0 && store.currentFilter !== 'all'"
      data-testid="filter-empty-state" 
      class="empty"
    >
      No todos match the current filter.
    </div>

    <!-- Search No Results -->
    <div 
      v-else-if="store.hasTodos && store.filteredAndSortedTodos.length === 0 && store.searchQuery"
      data-testid="search-no-results" 
      class="empty"
    >
      No results found for your search.
    </div>

    <!-- Todo List -->
    <TodoList v-else :todos="store.filteredAndSortedTodos" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useTodoStore } from '@/stores/useTodoStore'
import TodoList from '@/components/features/TodoList.vue'
import CreateTodoForm from '@/components/features/CreateTodoForm.vue'
import FilterTabs from '@/components/features/FilterTabs.vue'
import SortDropdown from '@/components/features/SortDropdown.vue'
import SearchInput from '@/components/features/SearchInput.vue'

/**
 * TodoListView component - Main view for displaying todos.
 * 
 * @component
 */

const store = useTodoStore()
const showForm = ref(false)

/**
 * Fetch todos when component mounts.
 */
onMounted(() => {
  store.fetchTodos()
})

/**
 * Handle todo created event.
 */
const handleTodoCreated = () => {
  showForm.value = false
  store.fetchTodos()
}

/**
 * Handle form cancel event.
 */
const handleFormCancel = () => {
  showForm.value = false
}
</script>

<style scoped>
.todo-list-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

h1 {
  margin: 0;
  color: #333;
}

.add-button {
  padding: 0.75rem 1.5rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-button:hover {
  background: #1565c0;
}

.loading,
.error,
.empty {
  padding: 2rem;
  text-align: center;
  border-radius: 4px;
  margin-top: 1rem;
}

.loading {
  background: #e3f2fd;
  color: #1976d2;
}

.error {
  background: #ffebee;
  color: #c62828;
}

.empty {
  background: #f5f5f5;
  color: #666;
}

.controls {
  margin-bottom: 1.5rem;
}

.controls-row {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-top: 1rem;
}
</style>
