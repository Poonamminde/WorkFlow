
## 🎯 Features

### ✅ Complete Implementation
- **Backend**: Node.js + Express with custom Event System
- **Frontend**: React + Pure CSS (Flexbox/Grid)
- **Database**: MongoDB with Mongoose ODM
- **OOP Design**: Workflow, Step, and Executor classes
- **Event-Driven**: Custom EventSystem for workflow events
- **Responsive UI**: Works on desktop, tablet, and mobile

### 📊 Workflow Management
- Create workflows with dynamic steps
- Two step types: ACTION (process) and DELAY (wait)
- View all workflows with detailed information
- Execute workflows with real-time logging
- Delete workflows with confirmation
- Expandable workflow details

### 📝 Execution Features
- Sequential step execution
- DELAY steps pause execution for specified duration
- Detailed execution logs with timestamps
- Color-coded log entries by type
- Execution summary (success count, failures, duration)
- Real-time log display
- Support for step-level error handling

### 🎨 Modern UI/UX
- Professional gradient design
- Two-column responsive layout
- Pure CSS styling (no external UI libraries)
- Smooth animations and transitions
- Form validation with error messages
- Success notifications
- Sticky logs sidebar
- Mobile-friendly interface

## 🏗️ Architecture

### Backend Structure
```
backend/
├── classes/
│   ├── EventSystem.js       (Custom event system)
│   ├── Executor.js          (Workflow execution engine)
│   ├── Step.js              (Step definition and execution)
│   └── Workflow.js          (Workflow management)
├── config/
│   └── database.js          (MongoDB connection)
├── controllers/
│   └── workflowController.js (API logic)
├── models/
│   └── schemas.js           (MongoDB schemas)
├── routes/
│   └── workflowRoutes.js    (Route definitions)
├── server.js                (Express app entry point)
└── package.json
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── App.jsx          (Main component)
│   │   ├── WorkflowForm.jsx (Workflow creation)
│   │   ├── StepItem.jsx     (Step configuration)
│   │   ├── WorkflowList.jsx (Workflow management)
│   │   └── Logs.jsx         (Execution logs)
│   ├── services/
│   │   └── api.js           (API client)
│   ├── App.css              (Professional styling)
│   └── main.jsx             (React entry point)
├── package.json
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** 16+ and npm
- **MongoDB** running locally or accessible via URI
- Two terminal windows (one for backend, one for frontend)

### Installation

#### 1. Clone or Navigate to Project
```bash
cd /Users/poonam/Desktop/MERN/Workflow
```

#### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

#### 3. Install Frontend Dependencies
```bash
cd frontend
npm install
```

#### 4. Start Backend Server
```bash
cd backend
node server.js
# Server will run on http://localhost:5000
```

#### 5. Start Frontend Development Server
```bash
cd frontend
npm run dev
# Frontend will run on http://localhost:5174
```

#### 6. Open in Browser
Navigate to **http://localhost:5174** and start creating workflows!

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Create Workflow
```
POST /workflow
Content-Type: application/json

{
  "name": "My Workflow",
  "description": "Workflow description",
  "steps": [
    {
      "type": "ACTION",
      "name": "Process Data",
      "description": "Step description",
      "params": {}
    },
    {
      "type": "DELAY",
      "name": "Wait",
      "description": "Wait 2 seconds",
      "params": { "duration": 2000 }
    }
  ]
}
```

#### Get All Workflows
```
GET /workflow
```

#### Get Single Workflow
```
GET /workflow/:id
```

#### Execute Workflow
```
POST /workflow/:id/execute
```

#### Get Execution Logs
```
GET /workflow/:id/logs?limit=10&skip=0
```

#### Delete Workflow
```
DELETE /workflow/:id
```

## 🎮 How to Use

### Creating a Workflow

1. **Fill in Workflow Details**
   - Workflow Name (required)
   - Description (optional)

2. **Add Steps**
   - Click "Add Step" button
   - Select step type (ACTION or DELAY)
   - Enter step name (required)
   - Add description (optional)
   - For DELAY steps, specify duration in milliseconds

3. **Manage Steps**
   - Add multiple steps for complex workflows
   - Remove steps using the Delete button
   - Steps execute in the order shown

4. **Create Workflow**
   - Click "Create Workflow" button
   - Success notification confirms creation
   - Workflow appears in the Workflows list

### Executing a Workflow

1. **View Workflows**
   - All created workflows appear in the Workflows card
   - Click on a workflow to see its steps

2. **Execute**
   - Click "Execute Now" button
   - Watch real-time execution in the Logs panel
   - View step-by-step progress

3. **Monitor Execution**
   - Each step logs its start, progress, and completion
   - DELAY steps show countdown duration
   - Errors are logged with details
   - Summary shows success/failure counts and total time

### Managing Workflows

- **View Details**: Click workflow name to expand
- **Execute**: Click "Execute Now" to run the workflow
- **Delete**: Click "Delete" and confirm to remove
- **Refresh**: Click "Refresh" to reload workflow list

## 🛠️ Technical Details

### Custom Event System
```javascript
// Subscribe to events
executor.on('stepStart', (data) => {
  console.log(`Step ${data.stepNumber} started`);
});

executor.on('stepComplete', (data) => {
  console.log(`Step ${data.stepNumber} completed`);
});

executor.on('workflowComplete', (data) => {
  console.log('Workflow finished');
});
```

### Step Execution Flow
1. **Validation**: Workflow and steps are validated
2. **Start**: `WORKFLOW_START` event emitted
3. **For Each Step**:
   - Emit `stepStart` event
   - If DELAY: Wait for duration
   - If ACTION: Simulate processing (500ms)
   - Emit `stepComplete` or `stepError` event
4. **Complete**: `WORKFLOW_COMPLETE` event with summary
5. **Logs**: All events and steps logged for review

### State Management
- Frontend uses React Hooks (useState, useEffect)
- Backend maintains execution logs in Executor class
- Database stores workflow definitions and execution history
- Events trigger real-time UI updates

## 📊 Data Models

### Workflow Schema
```javascript
{
  name: String (required),
  description: String,
  steps: [StepSchema],
  createdAt: Date,
  updatedAt: Date
}
```

### Step Schema
```javascript
{
  type: String (ACTION, DELAY),
  name: String (required),
  description: String,
  params: Mixed (object),
  order: Number
}
```

### Execution Log Schema
```javascript
{
  workflowId: ObjectId,
  workflowName: String,
  status: String (COMPLETED, FAILED, CANCELLED),
  executionLogs: [LogEntry],
  executionSummary: {
    totalSteps: Number,
    successCount: Number,
    failureCount: Number,
    duration: Number
  },
  timestamp: Date
}
```

## 🧪 Testing

### Test Workflow Creation
```bash
curl -X POST http://localhost:5000/api/workflow \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Workflow",
    "description": "Testing workflow",
    "steps": [
      {
        "type": "ACTION",
        "name": "Step 1",
        "description": "First step",
        "params": {}
      }
    ]
  }'
```

### Test Workflow Execution
```bash
curl -X POST http://localhost:5000/api/workflow/{workflow_id}/execute
```

### Get Workflows
```bash
curl http://localhost:5000/api/workflow
```

## 🔍 Troubleshooting

### Issue: "Cannot connect to backend"
**Solution**:
```bash
# Check backend is running
curl http://localhost:5000/health

# If not, start it:
cd backend && node server.js
```
