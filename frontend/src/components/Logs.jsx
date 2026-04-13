import { useState } from "react";

const getLogTypeColor = (type) => {
  const colors = {
    WORKFLOW_START: "#2563eb",
    WORKFLOW_COMPLETE: "#10b981",
    WORKFLOW_ERROR: "#ef4444",
    WORKFLOW_CANCELLED: "#f59e0b",
    STEP_START: "#3b82f6",
    STEP_COMPLETE: "#34d399",
    STEP_ERROR: "#f87171",
    STEP_INFO: "#60a5fa",
  };
  return colors[type] || "#6b7280";
};

const getLogTypeIcon = (type) => {
  const icons = {
    WORKFLOW_START: "▶️",
    WORKFLOW_COMPLETE: "✅",
    WORKFLOW_ERROR: "❌",
    WORKFLOW_CANCELLED: "⏹️",
    STEP_START: "▶️",
    STEP_COMPLETE: "✔️",
    STEP_ERROR: "⚠️",
    STEP_INFO: "ℹ️",
  };
  return icons[type] || "📝";
};

export default function Logs({ execution }) {
  const [collapsed, setCollapsed] = useState(false);

  if (!execution) {
    return (
      <div className="logs-card">
        <div className="card-header">
          <h2>📊 Execution Logs</h2>
        </div>
        <div className="empty-state">
          <p>Execute a workflow to view logs</p>
        </div>
      </div>
    );
  }

  const { logs = [], summary = {} } = execution;

  return (
    <div className="logs-card">
      <div className="card-header">
        <div>
          <h2>📊 Execution Logs</h2>
          {summary && (
            <div className="execution-summary">
              <span className="summary-badge success">
                ✅ {summary.successCount} Success
              </span>
              {summary.failureCount > 0 && (
                <span className="summary-badge danger">
                  ❌ {summary.failureCount} Failed
                </span>
              )}
              <span className="summary-badge info">
                ⏱️ {(summary.duration / 1000).toFixed(2)}s
              </span>
            </div>
          )}
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "Expand" : "Collapse"}
        </button>
      </div>

      {!collapsed && (
        <div className="logs-container">
          {logs.length === 0 ? (
            <div className="empty-state">
              <p>No logs available</p>
            </div>
          ) : (
            <div className="logs-list">
              {logs.map((log, index) => (
                <div
                  key={index}
                  className="log-entry"
                  style={{
                    borderLeftColor: getLogTypeColor(log.type),
                  }}
                >
                  <div className="log-header">
                    <span className="log-icon">
                      {getLogTypeIcon(log.type)}
                    </span>
                    <span className="log-type">{log.type}</span>
                    {log.stepName && (
                      <span className="log-step-name">({log.stepName})</span>
                    )}
                    <span className="log-time">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="log-message">{log.message}</div>
                  {log.error && (
                    <div className="log-error">Error: {log.error}</div>
                  )}
                  {log.duration !== undefined && (
                    <div className="log-meta">
                      Duration: {log.duration}ms
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}