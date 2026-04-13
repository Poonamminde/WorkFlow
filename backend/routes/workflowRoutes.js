const express = require('express');
const router = express.Router();
const {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
  executeWorkflow,
  getExecutionLogs,
  getExecutionLog,
} = require('../controllers/workflowController');

router.post('/', createWorkflow);
router.get('/', getWorkflows);
router.get('/:id', getWorkflowById);
router.put('/:id', updateWorkflow);
router.delete('/:id', deleteWorkflow);

router.post('/:id/execute', executeWorkflow);
router.get('/:id/logs', getExecutionLogs);

// Additional route for getting a specific execution log
router.get('/logs/:id', getExecutionLog);

module.exports = router;
