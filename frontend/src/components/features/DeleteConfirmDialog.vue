<template>
  <div 
    v-if="show" 
    class="modal-backdrop"
    data-testid="delete-dialog-backdrop"
    @click="handleBackdropClick"
    @keydown.esc="handleEscKey"
  >
    <div 
      class="modal"
      data-testid="delete-confirm-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-message"
      @keydown="handleKeyDown"
    >
      <div data-testid="delete-dialog-content" @click.stop>
      <div class="modal-header">
        <h2 id="dialog-title">Confirm Delete</h2>
        <button
          type="button"
          class="close-button"
          data-testid="delete-dialog-close"
          @click="handleCancel"
          :disabled="loading"
          aria-label="Close dialog"
        >
          &times;
        </button>
      </div>

      <div class="modal-body">
        <p id="dialog-message" data-testid="delete-confirm-message">
          Are you sure you want to delete "{{ todoTitle }}"? This action cannot be undone.
        </p>
        
        <div v-if="error" class="error" data-testid="delete-error-message">
          {{ error }}
        </div>
        
        <div v-if="loading" class="loading" data-testid="delete-loading-indicator">
          Deleting...
        </div>
      </div>

      <div class="modal-footer">
        <button
          ref="confirmButton"
          type="button"
          data-testid="delete-confirm-button"
          @click="handleConfirm"
          @keydown.enter="handleConfirm"
          :disabled="loading"
          class="btn-danger"
        >
          Delete
        </button>
        <button
          ref="cancelButton"
          type="button"
          data-testid="delete-cancel-button"
          @click="handleCancel"
          :disabled="loading"
          class="btn-secondary"
        >
          Cancel
        </button>
      </div>
      </div> <!-- close delete-dialog-content -->
    </div> <!-- close modal -->
  </div> <!-- close backdrop -->
</template>

<script>
export default {
  name: 'DeleteConfirmDialog'
}
</script>

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  todoTitle: {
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

const emit = defineEmits(['confirm', 'cancel'])

const confirmButton = ref(null)
const cancelButton = ref(null)

// Focus management - focus confirm button when dialog opens
watch(() => props.show, async (newValue) => {
  if (newValue) {
    await nextTick()
    confirmButton.value?.focus()
  }
})

// Focus trap - keep focus within dialog
const handleKeyDown = (event) => {
  if (event.key === 'Tab') {
    event.preventDefault()
    const currentElement = document.activeElement
    
    if (event.shiftKey) {
      // Shift+Tab: move backward
      if (currentElement === confirmButton.value) {
        cancelButton.value?.focus()
      } else {
        confirmButton.value?.focus()
      }
    } else {
      // Tab: move forward
      if (currentElement === confirmButton.value) {
        cancelButton.value?.focus()
      } else {
        confirmButton.value?.focus()
      }
    }
  }
}

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}

const handleEscKey = () => {
  if (!props.loading) {
    emit('cancel')
  }
}

const handleBackdropClick = () => {
  if (!props.loading) {
    emit('cancel')
  }
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
}

.close-button {
  background: none;
  border: none;
  font-size: 2rem;
  line-height: 1;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-button:hover:not(:disabled) {
  color: #111827;
}

.close-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.modal-body {
  padding: 1.5rem;
}

.modal-body p {
  margin: 0 0 1rem 0;
  color: #374151;
}

.warning {
  color: #dc2626;
  font-weight: 500;
  font-size: 0.875rem;
}

.error {
  color: #dc2626;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  padding: 0.75rem;
  border-radius: 4px;
  margin-top: 1rem;
}

.loading {
  color: #3b82f6;
  text-align: center;
  padding: 0.5rem;
  margin-top: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.modal-footer button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: none;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-danger {
  background-color: #dc2626;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #b91c1c;
}

.btn-danger:disabled {
  background-color: #fca5a5;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #d1d5db;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
