# MERN Workflow Backend API

A Node.js + Express backend for managing and executing workflows with OOP design patterns and a custom event system.

## Features

- ✅ RESTful API for workflow management
- ✅ Sequential workflow execution with step management
- ✅ DELAY step support for pausing execution
- ✅ Comprehensive execution logging
- ✅ OOP-based architecture (Workflow, Step, Executor classes)
- ✅ Custom event system for real-time execution events
- ✅ MongoDB integration for data persistence
- ✅ Error handling and validation

## Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/workflow-db
PORT=5000
```

4. Start the server:
```bash
# Development with nodemon
npm run dev

# Production
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Workflow Management

#### Create Workflow
```
POST /api/workflow
Content-Type: application/json

{
  "name": "My First Workflow",
  "description": "Test workflow",
  "steps": [
    {
      "type": "ACTION",
      "name": "Step 1",
      "description": "First action step",
      "params": {}
    },
    {
      "type": "DELAY",
      "name": "Wait",
      "description": "Wait for 2 seconds",
      "params": {
        "duration": 2000
      }
    },
    {
      "type": "ACTION",
      "name": "Step 2",
      "description": "Second action step",
      "params": {}
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow created successfully",
  "data": {
    "_id": "64abc123...",
    "name": "My First Workflow",
    "description": "Test workflow",
    "steps": [...]
  }
}
```

#### Get All Workflows
```
GET /api/workflow
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "count": 5
}
```

#### Get Single Workflow
```
GET /api/workflow/:id
```

#### Update Workflow
```
PUT /api/workflow/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "steps": [...]
}
```

#### Delete Workflow
```
DELETE /api/workflow/:id
```

### Workflow Execution

#### Execute Workflow
```
POST /api/workflow/:id/execute
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow executed successfully",
  "data": {
    "executionId": "64abc456...",
    "workflowId": "64abc123...",
    "success": true,
    "executionSummary": {
      "totalSteps": 3,
      "successCount": 3,
      "failureCount": 0,
      "duration": 2523
    },
    "logs": [
      {
        "timestamp": "2024-01-15T10:30:00.000Z",
        "stepIndex": 0,
        "stepName": "Step 1",
        "type": "STEP_START",
        "message": "Starting step 1: Step 1"
      },
      ...
    ]
  }
}
```

#### Get Execution Logs
```
GET /api/workflow/:id/logs?limit=10&skip=0
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 15,
    "limit": 10,
    "skip": 0,
    "pages": 2
  }
}
```

#### Get Specific Execution Log
```
GET /api/workflow/logs/:id
```

## Architecture

### Core Classes

#### EventSystem
Custom event system for pub/sub pattern:
```javascript
const eventSystem = new EventSystem();

// Subscribe to events
eventSystem.subscribe('eventName', (data) => {
  console.log('Event received:', data);
});

// Emit events
eventSystem.emit('eventName', { key: 'value' });

// Unsubscribe
eventSystem.unsubscribe('eventName', callback);
```

#### Workflow
Represents a workflow with multiple steps:
```javascript
const workflow = new Workflow({
  name: 'My Workflow',
  steps: [...]
});

// Add steps
workflow.addStep(step);

// Get all steps
const steps = workflow.getSteps();

// Validate
const validation = workflow.validate();
```

#### Step
Represents a single step in a workflow:
```javascript
const step = new Step({
  type: 'ACTION',
  name: 'My Step',
  params: {}
});

// Get step details
const details = step.getDetails();

// Validate
const validation = step.validate();
```

#### Executor
Handles workflow execution:
```javascript
const executor = new Executor(workflow);

// Subscribe to events
executor.on('stepStart', (data) => {
  console.log('Step started:', data);
});

executor.on('stepComplete', (data) => {
  console.log('Step completed:', data);
});

executor.on('workflowComplete', (data) => {
  console.log('Workflow completed:', data);
});

// Execute workflow
const result = await executor.execute();

// Get logs
const logs = executor.getLogs();
```

## Events

The Executor emits the following events:

- `workflowStart`: Workflow execution started
- `stepStart`: Step execution started
- `stepComplete`: Step execution completed
- `stepError`: Step execution failed
- `workflowComplete`: Workflow execution completed
- `workflowError`: Workflow execution failed

## Step Types

### ACTION
Standard action step that can be used for various operations.

### DELAY
Pauses workflow execution for a specified duration (in milliseconds).

Example:
```json
{
  "type": "DELAY",
  "name": "Wait 5 seconds",
  "params": {
    "duration": 5000
  }
}
```

### CONDITION
(Extensible) Can be used for conditional logic in future implementations.

## Database Schema

### Workflow
```
{
  _id: ObjectId,
  name: String,
  description: String,
  steps: [
    {
      type: String,
      name: String,
      description: String,
      params: Mixed,
      order: Number
    }
  ],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### ExecutionLog
```
{
  _id: ObjectId,
  workflowId: ObjectId,
  workflowName: String,
  status: String (RUNNING, COMPLETED, FAILED, CANCELLED),
  executionLogs: [
    {
      timestamp: Date,
      stepIndex: Number,
      stepName: String,
      type: String,
      message: String,
      error: String,
      duration: Number
    }
  ],
  executionSummary: {
    totalSteps: Number,
    successCount: Number,
    failureCount: Number,
    duration: Number
  },
  startTime: Date,
  endTime: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

Error response format:
```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Development

### Project Structure
```
backend/
├── server.js                 # Main server file
├── package.json             # Dependencies
├── .env.example             # Environment variables template
├── config/
│   └── database.js          # MongoDB connection
├── models/
│   └── schemas.js           # Mongoose schemas
├── classes/
│   ├── EventSystem.js       # Custom event system
│   ├── Workflow.js          # Workflow class
│   ├── Step.js              # Step class
│   └── Executor.js          # Executor class
├── controllers/
│   └── workflowController.js # Route handlers
└── routes/
    └── workflowRoutes.js    # API routes
```

### Scripts

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start
```

## Future Enhancements

- [ ] Authentication and authorization
- [ ] User-specific workflows
- [ ] Conditional step execution
- [ ] Parallel step execution
- [ ] Workflow templates
- [ ] Step result mapping/transformation
- [ ] External step handlers (webhooks, API calls)
- [ ] Workflow scheduling
- [ ] Real-time execution updates via WebSocket
- [ ] Execution history and analytics

## License

ISC
