const { Workflow, ExecutionLog } = require('../models/schemas');
const WorkflowClass = require('../classes/Workflow');
const Executor = require('../classes/Executor');

/**
 * Create a new workflow
 * POST /workflow
 */
const createWorkflow = async (req, res) => {
  try {
    const { name, description, steps } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Workflow name is required' });
    }

    if (!steps || steps.length === 0) {
      return res.status(400).json({ error: 'Workflow must have at least one step' });
    }

    // Validate steps
    const stepsWithOrder = steps.map((step, index) => ({
      ...step,
      order: index,
    }));

    const workflow = new Workflow({
      name,
      description: description || '',
      steps: stepsWithOrder,
    });

    await workflow.save();

    res.status(201).json({
      success: true,
      message: 'Workflow created successfully',
      data: workflow,
    });
  } catch (error) {
    console.error('Error creating workflow:', error);
    res.status(500).json({
      error: 'Failed to create workflow',
      message: error.message,
    });
  }
};

/**
 * Get all workflows
 * GET /workflow
 */
const getWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: workflows,
      count: workflows.length,
    });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    res.status(500).json({
      error: 'Failed to fetch workflows',
      message: error.message,
    });
  }
};

/**
 * Get a single workflow by ID
 * GET /workflow/:id
 */
const getWorkflowById = async (req, res) => {
  try {
    const { id } = req.params;

    const workflow = await Workflow.findById(id);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    console.error('Error fetching workflow:', error);
    res.status(500).json({
      error: 'Failed to fetch workflow',
      message: error.message,
    });
  }
};

/**
 * Update a workflow
 * PUT /workflow/:id
 */
const updateWorkflow = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, steps } = req.body;

    const workflow = await Workflow.findById(id);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    if (name) workflow.name = name;
    if (description !== undefined) workflow.description = description;
    if (steps) {
      const stepsWithOrder = steps.map((step, index) => ({
        ...step,
        order: index,
      }));
      workflow.steps = stepsWithOrder;
    }

    await workflow.save();

    res.status(200).json({
      success: true,
      message: 'Workflow updated successfully',
      data: workflow,
    });
  } catch (error) {
    console.error('Error updating workflow:', error);
    res.status(500).json({
      error: 'Failed to update workflow',
      message: error.message,
    });
  }
};

/**
 * Delete a workflow
 * DELETE /workflow/:id
 */
const deleteWorkflow = async (req, res) => {
  try {
    const { id } = req.params;

    const workflow = await Workflow.findByIdAndDelete(id);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Workflow deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    res.status(500).json({
      error: 'Failed to delete workflow',
      message: error.message,
    });
  }
};

/**
 * Execute a workflow
 * POST /workflow/:id/execute
 */
const executeWorkflow = async (req, res) => {
  try {
    const { id } = req.params;

    const workflowData = await Workflow.findById(id);

    if (!workflowData) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    // Create workflow instance
    const workflow = new WorkflowClass(workflowData.toObject());

    // Create executor
    const executor = new Executor(workflow);

    // Subscribe to execution events
    executor.on('workflowStart', (data) => {
      console.log('Workflow started:', data.workflow.name);
    });

    executor.on('stepStart', (data) => {
      console.log(`Step ${data.stepNumber} started: ${data.step.name}`);
    });

    executor.on('stepComplete', (data) => {
      console.log(`Step ${data.stepNumber} completed: ${data.step.name}`);
    });

    executor.on('stepError', (data) => {
      console.error(`Step ${data.stepNumber} error: ${data.error}`);
    });

    executor.on('workflowComplete', (data) => {
      console.log('Workflow completed:', data.workflow.name);
    });

    executor.on('workflowError', (data) => {
      console.error('Workflow error:', data.error);
    });

    // Execute the workflow
    const result = await executor.execute();

    // Save execution log to database
    const executionLog = new ExecutionLog({
      workflowId: id,
      workflowName: workflowData.name,
      status: result.success ? 'COMPLETED' : 'FAILED',
      executionLogs: result.logs,
      executionSummary: result.executionSummary,
      endTime: new Date(),
    });

    await executionLog.save();

    res.status(200).json({
      success: true,
      message: 'Workflow executed successfully',
      data: {
        executionId: executionLog._id,
        workflowId: id,
        ...result,
      },
    });
  } catch (error) {
    console.error('Error executing workflow:', error);
    res.status(500).json({
      error: 'Failed to execute workflow',
      message: error.message,
    });
  }
};

/**
 * Get execution logs for a workflow
 * GET /workflow/:id/logs
 */
const getExecutionLogs = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10, skip = 0 } = req.query;

    const logs = await ExecutionLog.find({ workflowId: id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await ExecutionLog.countDocuments({ workflowId: id });

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error fetching execution logs:', error);
    res.status(500).json({
      error: 'Failed to fetch execution logs',
      message: error.message,
    });
  }
};

/**
 * Get a specific execution log
 * GET /execution-log/:id
 */
const getExecutionLog = async (req, res) => {
  try {
    const { id } = req.params;

    const log = await ExecutionLog.findById(id);

    if (!log) {
      return res.status(404).json({ error: 'Execution log not found' });
    }

    res.status(200).json({
      success: true,
      data: log,
    });
  } catch (error) {
    console.error('Error fetching execution log:', error);
    res.status(500).json({
      error: 'Failed to fetch execution log',
      message: error.message,
    });
  }
};

module.exports = {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
  executeWorkflow,
  getExecutionLogs,
  getExecutionLog,
};
