require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const workflowRoutes = require('./routes/workflowRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB();

app.use('/api/workflow', workflowRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date(),
  });
});

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'MERN Workflow API Server',
    version: '1.0.0',
    endpoints: {
      create_workflow: 'POST /api/workflow',
      list_workflows: 'GET /api/workflow',
      get_workflow: 'GET /api/workflow/:id',
      update_workflow: 'PUT /api/workflow/:id',
      delete_workflow: 'DELETE /api/workflow/:id',
      execute_workflow: 'POST /api/workflow/:id/execute',
      get_execution_logs: 'GET /api/workflow/:id/logs',
      get_execution_log: 'GET /api/workflow/logs/:id',
    },
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API Documentation available at http://localhost:${PORT}`);
});

module.exports = app;
