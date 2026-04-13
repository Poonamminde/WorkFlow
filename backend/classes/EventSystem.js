/**
 * Custom Event System
 * Allows subscribing, unsubscribing, and emitting events
 */
class EventSystem {
  constructor() {
    this.events = {};
  }

  /**
   * Subscribe to an event
   * @param {string} eventName - Name of the event
   * @param {Function} callback - Callback function to execute
   */
  subscribe(eventName, callback) {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(callback);
    
    // Return unsubscribe function for convenience
    return () => this.unsubscribe(eventName, callback);
  }

  /**
   * Unsubscribe from an event
   * @param {string} eventName - Name of the event
   * @param {Function} callback - Callback function to remove
   */
  unsubscribe(eventName, callback) {
    if (!this.events[eventName]) {
      return;
    }
    this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
  }

  /**
   * Emit an event with data
   * @param {string} eventName - Name of the event
   * @param {*} data - Data to pass to callbacks
   */
  emit(eventName, data) {
    if (!this.events[eventName]) {
      return;
    }
    this.events[eventName].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event handler for ${eventName}:`, error);
      }
    });
  }

  /**
   * Get all listeners for an event
   * @param {string} eventName - Name of the event
   * @returns {Function[]} Array of callbacks
   */
  listeners(eventName) {
    return this.events[eventName] || [];
  }

  /**
   * Clear all listeners for an event
   * @param {string} eventName - Name of the event (optional, clears all if not provided)
   */
  clear(eventName) {
    if (eventName) {
      delete this.events[eventName];
    } else {
      this.events = {};
    }
  }
}

module.exports = EventSystem;
