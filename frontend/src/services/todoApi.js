import axios from 'axios'

/**
 * Todo API service for interacting with the backend API.
 */
export const todoApi = {
  /**
   * Fetch all todos from the API.
   * 
   * @returns {Promise<Array>} Array of todo objects
   * @throws {Error} If the API request fails
   */
  async getAll() {
    try {
      const response = await axios.get('/todos')
      // Backend returns { data: [...], pagination: {...} }
      // Extract just the todos array
      return response.data.data || []
    } catch (error) {
      // Re-throw the error to let the caller handle it
      throw error
    }
  },

  /**
   * Create a new todo
   * @param {Object} todoData - The todo data
   * @returns {Promise<Object>} The created todo
   */
  async create(todoData) {
    try {
      const response = await axios.post('/todos', todoData)
      // Backend returns { data: {...todo...} }
      return response.data.data
    } catch (error) {
      throw error
    }
  },

  /**
   * Update an existing todo
   * @param {number} id - The todo ID
   * @param {Object} updateData - The updated todo data
   * @returns {Promise<Object>} The updated todo
   */
  async update(id, updateData) {
    try {
      const response = await axios.put(`/todos/${id}`, updateData)
      // Backend returns { data: {...todo...} }
      return response.data.data
    } catch (error) {
      throw error
    }
  },

  /**
   * Delete a todo
   * @param {number} id - The todo ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    try {
      await axios.delete(`/todos/${id}`)
    } catch (error) {
      throw error
    }
  }
}
