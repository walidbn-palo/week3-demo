/**
 * Error formatting utilities for consistent error messages.
 */

/**
 * Format an error message with action and error details.
 * Extracts error details from various error formats (response.data.detail, message, etc.)
 * 
 * @param {Error|Object} error - The error object (may have response.data.detail or message)
 * @param {string} action - The action that failed (e.g., 'create', 'update', 'delete')
 * @returns {string} - Formatted error message
 * 
 * @example
 * formatErrorMessage(error, 'create todo')
 * // Returns: "Failed to create todo: Invalid data"
 * 
 * @example
 * formatErrorMessage(error, 'update todo')
 * // Returns: "Failed to update todo: Network error"
 */
export function formatErrorMessage(error, action) {
  let errorDetail = ''
  
  if (error.response?.data?.detail) {
    errorDetail = `: ${error.response.data.detail}`
  } else if (error.message) {
    errorDetail = `: ${error.message}`
  }
  
  return `Failed to ${action}${errorDetail}`
}
