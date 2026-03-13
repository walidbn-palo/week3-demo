<template>
  <div data-testid="filter-tabs" class="filter-tabs">
    <button
      data-testid="filter-tab-all"
      :class="{ active: activeFilter === 'all' }"
      :aria-pressed="activeFilter === 'all'"
      @click="$emit('filter-change', 'all')"
    >
      All (<span data-testid="filter-count-all">{{ todoCounts.all }}</span>)
    </button>
    <button
      data-testid="filter-tab-pending"
      :class="{ active: activeFilter === 'pending' }"
      :aria-pressed="activeFilter === 'pending'"
      @click="$emit('filter-change', 'pending')"
    >
      Pending (<span data-testid="filter-count-pending">{{ todoCounts.pending }}</span>)
    </button>
    <button
      data-testid="filter-tab-in_progress"
      :class="{ active: activeFilter === 'in_progress' }"
      :aria-pressed="activeFilter === 'in_progress'"
      @click="$emit('filter-change', 'in_progress')"
    >
      In Progress (<span data-testid="filter-count-in_progress">{{ todoCounts.in_progress }}</span>)
    </button>
    <button
      data-testid="filter-tab-completed"
      :class="{ active: activeFilter === 'completed' }"
      :aria-pressed="activeFilter === 'completed'"
      @click="$emit('filter-change', 'completed')"
    >
      Completed (<span data-testid="filter-count-completed">{{ todoCounts.completed }}</span>)
    </button>
  </div>
</template>

<script setup>
/**
 * FilterTabs component - Display filter buttons for todo statuses.
 * 
 * @component
 */

defineProps({
  /**
   * Currently active filter.
   */
  activeFilter: {
    type: String,
    required: true
  },
  /**
   * Count of todos for each filter.
   */
  todoCounts: {
    type: Object,
    default: () => ({ all: 0, pending: 0, in_progress: 0, completed: 0 })
  }
})

defineEmits(['filter-change'])
</script>

<style scoped>
.filter-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.filter-tabs button {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
}

.filter-tabs button.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.filter-tabs button:hover {
  background: #f0f0f0;
}

.filter-tabs button.active:hover {
  background: #0056b3;
}
</style>
