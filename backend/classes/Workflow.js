const Step = require('./Step');

/**
 * Workflow class - Represents a workflow with multiple steps
 */
class Workflow {
  constructor(workflowData) {
    this.id = workflowData._id || workflowData.id;
    this.name = workflowData.name;
    this.description = workflowData.description || '';
    this.steps = (workflowData.steps || []).map(step => new Step(step));
    this.createdAt = workflowData.createdAt || new Date();
    this.updatedAt = workflowData.updatedAt || new Date();
  }

  /**
   * Add a step to the workflow
   * @param {Step} step - Step object
   */
  addStep(step) {
    if (!(step instanceof Step)) {
      step = new Step(step);
    }
    step.order = this.steps.length;
    this.steps.push(step);
  }

  /**
   * Remove a step by index
   * @param {number} index - Step index
   */
  removeStep(index) {
    if (index >= 0 && index < this.steps.length) {
      this.steps.splice(index, 1);
      // Reorder remaining steps
      this.steps.forEach((step, i) => {
        step.order = i;
      });
    }
  }

  /**
   * Get all steps in order
   * @returns {Step[]} Ordered steps
   */
  getSteps() {
    return this.steps.sort((a, b) => a.order - b.order);
  }

  /**
   * Get a specific step by index
   * @param {number} index - Step index
   * @returns {Step} Step object or null
   */
  getStep(index) {
    if (index >= 0 && index < this.steps.length) {
      return this.steps[index];
    }
    return null;
  }

  /**
   * Get workflow details
   * @returns {Object} Workflow data
   */
  getDetails() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      steps: this.steps.map(step => step.getDetails()),
      stepCount: this.steps.length,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Validate entire workflow
   * @returns {Object} {valid: boolean, errors: []}
   */
  validate() {
    const errors = [];

    if (!this.name) errors.push('Workflow name is required');
    if (this.steps.length === 0) errors.push('Workflow must have at least one step');

    // Validate each step
    this.steps.forEach((step, index) => {
      const validation = step.validate();
      if (!validation.valid) {
        validation.errors.forEach(error => {
          errors.push(`Step ${index + 1}: ${error}`);
        });
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get total expected execution time (considering DELAY steps)
   * @returns {number} Time in milliseconds
   */
  getTotalDelayTime() {
    return this.steps.reduce((total, step) => {
      return total + step.getDelayDuration();
    }, 0);
  }
}

module.exports = Workflow;
