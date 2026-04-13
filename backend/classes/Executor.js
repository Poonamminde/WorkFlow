const EventSystem = require('./EventSystem');

/**
 * Executor class - Handles workflow execution
 */
class Executor {
  constructor(workflow) {
    this.workflow = workflow;
    this.eventSystem = new EventSystem();
    this.executionLogs = [];
    this.isRunning = false;
    this.isPaused = false;
  }

  /**
   * Subscribe to execution events
   * @param {string} eventName - Event name ('stepStart', 'stepComplete', 'stepError', 'workflowComplete', 'workflowError')
   * @param {Function} callback - Callback function
   * @returns {Function} Unsubscribe function
   */
  on(eventName, callback) {
    return this.eventSystem.subscribe(eventName, callback);
  }

  /**
   * Unsubscribe from execution events
   * @param {string} eventName - Event name
   * @param {Function} callback - Callback function
   */
  off(eventName, callback) {
    this.eventSystem.unsubscribe(eventName, callback);
  }

  /**
   * Add a log entry
   * @param {Object} logEntry - Log entry object
   */
  addLog(logEntry) {
    const log = {
      timestamp: new Date(),
      ...logEntry,
    };
    this.executionLogs.push(log);
    return log;
  }

  /**
   * Get all execution logs
   * @returns {Object[]} Array of log entries
   */
  getLogs() {
    return this.executionLogs;
  }

  /**
   * Clear execution logs
   */
  clearLogs() {
    this.executionLogs = [];
  }

  /**
   * Execute a single step
   * @param {Step} step - Step to execute
   * @param {number} stepIndex - Step index in workflow
   * @returns {Promise<boolean>} Success status
   */
  async executeStep(step, stepIndex) {
    const stepNumber = stepIndex + 1;

    this.addLog({
      stepIndex,
      stepName: step.name,
      type: 'STEP_START',
      message: `Starting step ${stepNumber}: ${step.name}`,
    });

    this.eventSystem.emit('stepStart', {
      stepIndex,
      stepNumber,
      step: step.getDetails(),
    });

    try {
      // Execute the step using its own execute method
      const result = await step.execute();

      this.addLog({
        stepIndex,
        stepName: step.name,
        type: 'STEP_COMPLETE',
        message: `Step ${stepNumber} completed: ${step.name} - ${result.message}`,
      });

      this.eventSystem.emit('stepComplete', {
        stepIndex,
        stepNumber,
        step: step.getDetails(),
        result,
      });

      return true;
    } catch (error) {
      this.addLog({
        stepIndex,
        stepName: step.name,
        type: 'STEP_ERROR',
        message: `Step ${stepNumber} failed: ${error.message}`,
        error: error.message,
      });

      this.eventSystem.emit('stepError', {
        stepIndex,
        stepNumber,
        step: step.getDetails(),
        error: error.message,
      });

      return false;
    }
  }

  /**
   * Execute entire workflow sequentially
   * @returns {Promise<Object>} Execution result with logs
   */
  async execute() {
    // Validate workflow before execution
    const validation = this.workflow.validate();
    if (!validation.valid) {
      const error = new Error(`Workflow validation failed: ${validation.errors.join(', ')}`);
      this.addLog({
        type: 'WORKFLOW_ERROR',
        message: 'Workflow validation failed',
        error: error.message,
      });
      this.eventSystem.emit('workflowError', {
        error: error.message,
      });
      throw error;
    }

    this.isRunning = true;
    this.clearLogs();

    this.addLog({
      type: 'WORKFLOW_START',
      message: `Workflow execution started: ${this.workflow.name}`,
    });

    this.eventSystem.emit('workflowStart', {
      workflow: this.workflow.getDetails(),
    });

    const steps = this.workflow.getSteps();
    let successCount = 0;
    let failureCount = 0;
    const startTime = Date.now();

    try {
      for (let i = 0; i < steps.length; i++) {
        if (!this.isRunning) {
          this.addLog({
            type: 'WORKFLOW_CANCELLED',
            message: 'Workflow execution cancelled',
          });
          break;
        }

        const success = await this.executeStep(steps[i], i);
        if (success) {
          successCount++;
        } else {
          failureCount++;
        }
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      this.addLog({
        type: 'WORKFLOW_COMPLETE',
        message: `Workflow execution completed: ${this.workflow.name}`,
        totalSteps: steps.length,
        successCount,
        failureCount,
        duration,
      });

      this.eventSystem.emit('workflowComplete', {
        workflow: this.workflow.getDetails(),
        executionSummary: {
          totalSteps: steps.length,
          successCount,
          failureCount,
          duration,
        },
        logs: this.executionLogs,
      });

      return {
        success: failureCount === 0,
        executionSummary: {
          totalSteps: steps.length,
          successCount,
          failureCount,
          duration,
        },
        logs: this.executionLogs,
      };
    } catch (error) {
      const endTime = Date.now();
      const duration = endTime - startTime;

      this.addLog({
        type: 'WORKFLOW_ERROR',
        message: `Workflow execution failed: ${error.message}`,
        error: error.message,
        duration,
      });

      this.eventSystem.emit('workflowError', {
        error: error.message,
        logs: this.executionLogs,
      });

      throw error;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Cancel ongoing execution
   */
  cancel() {
    this.isRunning = false;
    this.addLog({
      type: 'WORKFLOW_CANCELLED',
      message: 'Workflow execution cancelled by user',
    });
  }

  /**
   * Helper function to delay execution
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = Executor;
