<script setup>
import TodoListView from './views/TodoListView.vue'
</script>

<template>
  <div id="app">
    <TodoListView />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  min-height: 100vh;
  background: #f5f5f5;
  padding: 2rem;
}

body {
  margin: 0;
  background: #f5f5f5;
}
</style>
