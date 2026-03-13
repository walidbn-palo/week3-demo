/**
 * localStorage utility functions with error handling.
 * Provides safe access to localStorage with try-catch protection.
 */

/**
 * Save a value to localStorage with error handling.
 * 
 * @param {string} key - The localStorage key
 * @param {string} value - The value to save (will be converted to string)
 * @returns {boolean} - True if saved successfully, false otherwise
 */
export function saveToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch (error) {
    console.error(`Failed to save ${key} to localStorage:`, error)
    return false
  }
}

/**
 * Load a value from localStorage with error handling.
 * 
 * @param {string} key - The localStorage key
 * @param {*} defaultValue - The default value to return if key doesn't exist or error occurs
 * @returns {*} - The stored value or defaultValue
 */
export function loadFromLocalStorage(key, defaultValue) {
  try {
    const value = localStorage.getItem(key)
    return value !== null ? value : defaultValue
  } catch (error) {
    console.error(`Failed to load ${key} from localStorage:`, error)
    return defaultValue
  }
}
