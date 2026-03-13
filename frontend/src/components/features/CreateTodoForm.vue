<template>
  <form 
    @submit.prevent="handleSubmit" 
    data-testid="create-todo-form"
    class="create-todo-form"
  >
    <h2>Create New TODO</h2>
    
    <!-- Title Field -->
    <div class="form-field">
      <label for="title">Title *</label>
      <input
        id="title"
        v-model="formData.title"
        data-testid="title-input"
        type="text"
        :aria-invalid="errors.title ? 'true' : 'false'"
        @blur="validateTitle"
      />
      <span v-if="errors.title" class="error" data-testid="title-error">
        {{ errors.title }}
      </span>
    </div>
    
    <!-- Description Field -->
    <div class="form-field">
      <label for="description">Description</label>
      <textarea
        id="description"
        v-model="formData.description"
        data-testid="description-input"
        :aria-invalid="errors.description ? 'true' : 'false'"
        @blur="validateDescription"
      />
      <span v-if="errors.description" class="error" data-testid="description-error">
        {{ errors.description }}
      </span>
    </div>
    
    <!-- Status Dropdown -->
    <div class="form-field">
      <label for="status">Status *</label>
      <select
        id="status"
        v-model="formData.status"
        data-testid="status-select"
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
    
    <!-- Priority Dropdown -->
    <div class="form-field">
      <label for="priority">Priority *</label>
      <select
        id="priority"
        v-model="formData.priority"
        data-testid="priority-select"
        :aria-invalid="errors.priority ? 'true' : 'false'"
        @blur="validatePriority"
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <span v-if="errors.priority" class="error" data-testid="priority-error">
        {{ errors.priority }}
      </span>
    </div>
    
    <!-- Due Date Input -->
    <div class="form-field">
      <label for="due_date">Due Date</label>
      <input
        id="due_date"
        v-model="formData.due_date"
        data-testid="due-date-input"
        type="date"
        :aria-invalid="errors.due_date ? 'true' : 'false'"
        @blur="validateDueDate"
      />
      <span v-if="errors.due_date" class="error" data-testid="due-date-error">
        {{ errors.due_date }}
      </span>
    </div>
    
    <!-- Error Display -->
    <div v-if="store.error || apiError" class="error" data-testid="api-error">
      {{ store.error || apiError }}
    </div>
    
    <!-- Loading Indicator -->
    <div v-if="isSubmitting" data-testid="loading-indicator" class="loading">
      Creating...
    </div>
    
    <!-- Buttons -->
    <div class="form-actions">
      <button
        type="submit"
        data-testid="submit-button"
        :disabled="!isFormValid || isSubmitting"
      >
        Create TODO
      </button>
      <button
        type="button"
        data-testid="cancel-button"
        @click="handleCancel"
        :disabled="isSubmitting"
      >
        Cancel
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTodoStore } from '@/stores/useTodoStore'

const emit = defineEmits(['created', 'cancel'])
const store = useTodoStore()

const formData = ref({
  title: '',
  description: '',
  status: '',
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

const apiError = ref('')
const isSubmitting = ref(false)

// Validation functions
const validateTitle = () => {
  if (!formData.value.title) {
    errors.value.title = 'Title is required'
    return false
  }
  if (formData.value.title.length < 3) {
    errors.value.title = 'Title must be at least 3 characters'
    return false
  }
  if (formData.value.title.length > 100) {
    errors.value.title = 'Title must not exceed 100 characters'
    return false
  }
  errors.value.title = ''
  return true
}

const validateDescription = () => {
  if (formData.value.description.length > 500) {
    errors.value.description = 'Description must not exceed 500 characters'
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
  if (!formData.value.priority) {
    errors.value.priority = 'Priority is required'
    return false
  }
  if (!['low', 'medium', 'high'].includes(formData.value.priority)) {
    errors.value.priority = 'Invalid priority value'
    return false
  }
  errors.value.priority = ''
  return true
}

const validateDueDate = () => {
  if (formData.value.due_date) {
    const selectedDate = new Date(formData.value.due_date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      errors.value.due_date = 'Due date cannot be in the past'
      return false
    }
  }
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

// Computed property for form validity
const isFormValid = computed(() => {
  return (
    formData.value.title.length >= 3 &&
    formData.value.title.length <= 100 &&
    formData.value.description.length <= 500 &&
    ['pending', 'in_progress', 'completed'].includes(formData.value.status) &&
    ['low', 'medium', 'high'].includes(formData.value.priority) &&
    (formData.value.due_date === '' || (new Date(formData.value.due_date) >= new Date(new Date().setHours(0, 0, 0, 0))))
  )
})

// Handlers
const handleSubmit = async () => {
  apiError.value = ''
  
  // Validate all fields
  if (!validateAllFields()) {
    return
  }
  
  isSubmitting.value = true
  
  try {
    // Prepare data for submission
    const todoData = {
      title: formData.value.title,
      description: formData.value.description,
      status: formData.value.status,
      priority: formData.value.priority
    }
    
    // Only include due_date if it's not empty
    if (formData.value.due_date) {
      todoData.due_date = formData.value.due_date
    }
    
    // Call store action
    const createdTodo = await store.createTodo(todoData)
    
    // Check if creation was successful
    if (createdTodo) {
      // Emit success event with created todo
      emit('created', createdTodo)
      
      // Reset form
      resetForm()
    } else {
      // Store has error set, display it
      apiError.value = store.error || 'Failed to create todo'
    }
  } catch (error) {
    apiError.value = error.message || 'Failed to create todo'
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  emit('cancel')
  resetForm()
}

const resetForm = () => {
  formData.value = {
    title: '',
    description: '',
    status: '',
    priority: '',
    due_date: ''
  }
  
  errors.value = {
    title: '',
    description: '',
    status: '',
    priority: '',
    due_date: ''
  }
  
  apiError.value = ''
}
</script>

<style scoped>
.create-todo-form {
  max-width: 600px;
  margin: 2rem auto;
  padding: 2rem;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.form-field {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
}

input[type="text"],
input[type="date"],
textarea,
select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
  transition: border-color 0.2s;
}

input[type="text"]:focus,
input[type="date"]:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: #1976d2;
}

textarea {
  min-height: 100px;
  resize: vertical;
}

.error {
  display: block;
  margin-top: 0.5rem;
  color: #c62828;
  font-size: 0.875rem;
}

.loading {
  padding: 1rem;
  text-align: center;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

button {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

button[type="submit"] {
  background: #1976d2;
  color: white;
}

button[type="submit"]:hover:not(:disabled) {
  background: #1565c0;
}

button[type="button"] {
  background: #f5f5f5;
  color: #333;
}

button[type="button"]:hover:not(:disabled) {
  background: #e0e0e0;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
