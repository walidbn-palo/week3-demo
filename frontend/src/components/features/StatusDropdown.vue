<template>
  <div class="status-dropdown">
    <label for="status-dropdown-select">Status</label>
    <select
      id="status-dropdown-select"
      v-model="selectedStatus"
      @change="handleStatusChange"
      :disabled="loading"
      data-testid="status-dropdown"
      aria-label="Todo status"
    >
      <option value="pending">Pending</option>
      <option value="in_progress">In Progress</option>
      <option value="completed">Completed</option>
    </select>
    <span v-if="error" class="error" data-testid="status-error">{{ error }}</span>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  currentStatus: {
    type: String,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update'])

const selectedStatus = ref(props.currentStatus)

watch(() => props.currentStatus, (newStatus) => {
  selectedStatus.value = newStatus
})

const handleStatusChange = () => {
  if (selectedStatus.value !== props.currentStatus) {
    emit('update', selectedStatus.value)
  }
}
</script>

<style scoped>
.status-dropdown {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

select {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: #d32f2f;
  font-size: 0.875rem;
}
</style>
