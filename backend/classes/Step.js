/**
 * Step class - Represents a single step in a workflow
 */
class Step {
  constructor(stepData) {
    this.id = stepData._id || stepData.id;
    this.type = stepData.type; // 'ACTION', 'DELAY', etc.
    this.name = stepData.name;
    this.description = stepData.description || '';
    this.params = stepData.params || {}; // Additional parameters based on step type
    this.order = stepData.order;
  }

  /**
   * Get step details
   * @returns {Object} Step data
   */
  getDetails() {
    return {
      id: this.id,
      type: this.type,
      name: this.name,
      description: this.description,
      params: this.params,
      order: this.order,
    };
  }

  /**
   * Validate step before execution
   * @returns {Object} {valid: boolean, errors: []}
   */
  validate() {
    const errors = [];

    if (!this.type) errors.push('Step type is required');
    if (!this.name) errors.push('Step name is required');

    if (this.type === 'DELAY') {
      if (!this.params.duration || this.params.duration <= 0) {
        errors.push('DELAY step must have a positive duration (in milliseconds)');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get delay duration if this is a DELAY step
   * @returns {number} Duration in milliseconds
   */
  getDelayDuration() {
    if (this.type === 'DELAY') {
      return this.params.duration || 0;
    }
    return 0;
  }

  /**
   * Execute the step
   * @returns {Promise<Object>} Execution result
   */
  async execute() {
    // Default implementation - can be overridden by subclasses
    if (this.type === 'DELAY') {
      const duration = this.getDelayDuration();
      await this.delay(duration);
      return { success: true, message: `Delayed for ${duration}ms` };
    } else {
      // Default action - simulate processing
      await this.delay(500);
      return { success: true, message: `Executed ${this.type} step` };
    }
  }

  /**
   * Helper delay function
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = Step;