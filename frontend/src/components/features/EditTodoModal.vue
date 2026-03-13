<template>
  <div 
    v-if="show" 
    class="modal-backdrop"
    @keydown.esc="handleCancel"
  >
    <div 
      class="modal"
      data-testid="edit-modal"
      role="dialog"
      aria-modal="true"
    >
      <div class="modal-header">
        <h2>Edit TODO</h2>
        <button
          type="button"
          class="close-button"
          data-testid="close-button"
          @click="handleCancel"
          :disabled="loading"
          aria-label="Close modal"
        >
          &times;
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-body">
        <!-- Title Field -->
        <div class="form-field">
          <label for="edit-title">Title *</label>
          <input
            id="edit-title"
            v-model="formData.title"
            type="text"
            :disabled="loading"
            :aria-invalid="errors.title ? 'true' : 'false'"
            @blur="validateTitle"
          />
          <span v-if="errors.title" class="error" data-testid="title-error">
            {{ errors.title }}
          </span>
        </div>

        <!-- Description Field -->
        <div class="form-field">
          <label for="edit-description">Description</label>
          <textarea
            id="edit-description"
            v-model="formData.description"
            :disabled="loading"
            :aria-invalid="errors.description ? 'true' : 'false'"
            @blur="validateDescription"
          />
          <span v-if="errors.description" class="error" data-testid="description-error">
            {{ errors.description }}
          </span>
        </div>

        <!-- Status Field -->
        <div class="form-field">
          <label for="edit-status">Status *</label>
          <select
            id="edit-status"
            v-model="formData.status"
            :disabled="loading"
            :aria-invalid="errors.status ? 'true' : 'false'"
            @blur="validateStatus"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <span v-if="errors.status" class="error" data-testid="status-error">
            {{ errors.status }}
          </span>
        </div>

        <!-- Priority Field -->
        <div class="form-field">
          <label for="edit-priority">Priority</label>
          <select
            id="edit-priority"
            v-model="formData.priority"
            :disabled="loading"
            :aria-invalid="errors.priority ? 'true' : 'false'"
            @blur="validatePriority"
          >
            <option value="">Select priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <span v-if="errors.priority" class="error" data-testid="priority-error">
            {{ errors.priority }}
          </span>
        </div>

        <!-- Due Date Field -->
        <div class="form-field">
          <label for="edit-due-date">Due Date</label>
          <input
            id="edit-due-date"
            v-model="formData.due_date"
            type="date"
            :disabled="loading"
            :aria-invalid="errors.due_date ? 'true' : 'false'"
            @blur="validateDueDate"
          />
          <span v-if="errors.due_date" class="error" data-testid="due-date-error">
            {{ errors.due_date }}
          </span>
        </div>

        <!-- API Error Display -->
        <div v-if="error" class="error" data-testid="api-error">
          {{ error }}
        </div>

        <!-- Loading Indicator -->
        <div v-if="loading" class="loading">
          Saving...
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
          <button
            type="submit"
            data-testid="save-button"
            :disabled="loading"
            class="btn-save"
            @click.prevent="handleSaveClick"
          >
            Save
          </button>
          <button
            type="button"
            data-testid="cancel-button"
            @click="handleCancel"
            :disabled="loading"
            class="btn-cancel"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  todo: {
    type: Object,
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

const emit = defineEmits(['save', 'cancel'])

const formData = ref({
  id: 0,
  title: '',
  description: '',
  status: 'pending',
  priority: '',
  due_date: ''
})

const errors = ref({
  title: '',
  description: '',
  status: '',
  priority: '',
  due_date: ''
})

// Watch for todo prop changes to pre-fill form
watch(() => props.todo, (newTodo) => {
  if (newTodo) {
    formData.value = {
      id: newTodo.id,
      title: newTodo.title || '',
      description: newTodo.description || '',
      status: newTodo.status || 'pending',
      priority: newTodo.priority || '',
      due_date: newTodo.due_date || ''
    }
  }
}, { immediate: true })

// Validation functions
const validateTitle = () => {
  if (!formData.value.title) {
    errors.value.title = 'Title is required'
    return false
  }
  if (formData.value.title.length < 1) {
    errors.value.title = 'Title must be at least 1 character'
    return false
  }
  if (formData.value.title.length > 200) {
    errors.value.title = 'Title must not exceed 200 characters'
    return false
  }
  errors.value.title = ''
  return true
}

const validateDescription = () => {
  if (formData.value.description && formData.value.description.length > 1000) {
    errors.value.description = 'Description must not exceed 1000 characters'
    return false
  }
  errors.value.description = ''
  return true
}

const validateStatus = () => {
  if (!formData.value.status) {
    errors.value.status = 'Status is required'
    return false
  }
  if (!['pending', 'in_progress', 'completed'].includes(formData.value.status)) {
    errors.value.status = 'Invalid status value'
    return false
  }
  errors.value.status = ''
  return true
}

const validatePriority = () => {
  if (formData.value.priority && !['low', 'medium', 'high'].includes(formData.value.priority)) {
    errors.value.priority = 'Invalid priority value'
    return false
  }
  errors.value.priority = ''
  return true
}

const validateDueDate = () => {
  // Due date is optional, so no validation needed
  errors.value.due_date = ''
  return true
}

const validateAllFields = () => {
  const titleValid = validateTitle()
  const descriptionValid = validateDescription()
  const statusValid = validateStatus()
  const priorityValid = validatePriority()
  const dueDateValid = validateDueDate()
  
  return titleValid && descriptionValid && statusValid && priorityValid && dueDateValid
}

// Handlers
const handleSaveClick = () => {
  handleSubmit()
}

const handleSubmit = async () => {
  // Validate all fields
  if (!validateAllFields()) {
    // Validation errors are already set in errors.value by validateAllFields()
    return
  }
  
  // Prepare data for submission
  const updateData = {
    id: formData.value.id,
    title: formData.value.title,
    description: formData.value.description,
    status: formData.value.status
  }
  
  // Include optional fields if they have values
  if (formData.value.priority) {
    updateData.priority = formData.value.priority
  }
  
  if (formData.value.due_date) {
    updateData.due_date = formData.value.due_date
  }
  
  // Emit save event
  emit('save', updateData)
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
}

.close-button {
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
  padding: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

.close-button:hover {
  color: #000;
}

.close-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-body {
  padding: 1.5rem;
}

.form-field {
  margin-bottom: 1.5rem;
}

.form-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.form-field input,
.form-field textarea,
.form-field select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
}

.form-field textarea {
  min-height: 100px;
  resize: vertical;
}

.form-field input:disabled,
.form-field textarea:disabled,
.form-field select:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.6;
}

.error {
  color: #d32f2f;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  display: block;
}

.loading {
  text-align: center;
  padding: 1rem;
  color: #666;
  font-style: italic;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.form-actions button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-save {
  background-color: #4caf50;
  color: white;
}

.btn-save:hover:not(:disabled) {
  background-color: #45a049;
}

.btn-cancel {
  background-color: #f44336;
  color: white;
}

.btn-cancel:hover:not(:disabled) {
  background-color: #da190b;
}

.form-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
