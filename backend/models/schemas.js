const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true, // Allow any string for easy addition of new step types
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  params: {
    type: mongoose.Schema.Types.Mixed, // Flexible params for differentypes
    default: {},
  },
  order: {
    type: Number,
    required: true,
  },
});

const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    steps: [stepSchema],
  },
  {
    timestamps: true,
  }
);

const executionLogSchema = new mongoose.Schema(
  {
    workflowId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    workflowName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['COMPLETED', 'FAILED', 'CANCELLED'],
      required: true,
    },
    executionLogs: [new mongoose.Schema(
      {
        timestamp: {
          type: Date,
          default: Date.now,
        },
        stepIndex: Number,
        stepName: String,
        type: {
          type: String,
          default: 'INFO',
        },
        message: String,
        error: String,
        totalSteps: Number,
        successCount: Number,
        failureCount: Number,
        duration: Number,
      },
      { _id: false }
    )],
    executionSummary: {
      totalSteps: Number,
      successCount: Number,
      failureCount: Number,
      duration: Number,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Workflow = mongoose.model('Workflow', workflowSchema);
const ExecutionLog = mongoose.model('ExecutionLog', executionLogSchema);

module.exports = {
  Workflow,
  ExecutionLog,
};
