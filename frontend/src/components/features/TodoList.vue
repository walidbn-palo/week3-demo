<template>
  <ul data-testid="todo-list" class="todo-list">
    <TodoItem
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
    />
  </ul>
</template>

<script setup>
import TodoItem from './TodoItem.vue'

/**
 * TodoList component displays a list of todos.
 * 
 * @component
 */

const props = defineProps({
  todos: {
    type: Array,
    required: true
  }
})
</script>

<style scoped>
.todo-list {
  padding: 0;
  margin: 0;
  list-style: none;
}
</style>
