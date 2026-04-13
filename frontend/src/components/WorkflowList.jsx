import { useEffect, useState } from "react";
import { getWorkflows, executeWorkflow, deleteWorkflow } from "../services/api";

export default function WorkflowList({ onExecutionStart, refreshTrigger }) {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [executing, setExecuting] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getWorkflows();
      setWorkflows(data);
    } catch (err) {
      setError("Failed to load workflows");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, [refreshTrigger]);

  const handleExecute = async (workflowId) => {
    try {
      setExecuting(workflowId);
      const response = await executeWorkflow(workflowId);

      if (response.success) {
        if (onExecutionStart) {
          onExecutionStart({
            workflowId,
            executionId: response.data.executionId,
            logs: response.data.logs,
            summary: response.data.executionSummary,
          });
        }
      }
    } catch (err) {
      alert("Error executing workflow: " + err.message);
    } finally {
      setExecuting(null);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this workflow?")) {
      try {
        await deleteWorkflow(id);
        setWorkflows(workflows.filter((wf) => wf._id !== id));
      } catch (err) {
        alert("Error deleting workflow");
      }
    }
  };

  return (
    <div className="workflows-card">
      <div className="card-header">
        <h2>📚 Workflows</h2>
        <button onClick={loadWorkflows} className="btn btn-secondary btn-sm">
          🔄 Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <p>Loading workflows...</p>
        </div>
      ) : workflows.length === 0 ? (
        <div className="empty-state">
          <p>📭 No workflows found. Create one above!</p>
        </div>
      ) : (
        <div className="workflows-list">
          {workflows.map((workflow) => (
            <div key={workflow._id} className="workflow-item">
              <div
                className="workflow-summary"
                onClick={() =>
                  setExpandedId(
                    expandedId === workflow._id ? null : workflow._id
                  )
                }
              >
                <div className="workflow-info">
                  <h4>{workflow.name}</h4>
                  {workflow.description && (
                    <p className="workflow-desc">{workflow.description}</p>
                  )}
                  <small className="workflow-meta">
                    {workflow.steps.length} step{workflow.steps.length !== 1 ? "s" : ""} •{" "}
                    {new Date(workflow.createdAt).toLocaleDateString()}
                  </small>
                </div>
                <span className="expand-icon">
                  {expandedId === workflow._id ? "▼" : "▶"}
                </span>
              </div>

              {expandedId === workflow._id && (
                <div className="workflow-details">
                  <div className="steps-preview">
                    <h5>Steps:</h5>
                    {workflow.steps.map((step, idx) => (
                      <div key={idx} className="step-preview">
                        <span className="step-type-badge">
                          {step.type}
                        </span>
                        <span className="step-name">{step.name}</span>
                        {step.type === "DELAY" && (
                          <span className="step-param">
                            ({step.params?.duration || 0}ms)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="workflow-actions">
                    <button
                      onClick={() => handleExecute(workflow._id)}
                      disabled={executing === workflow._id}
                      className="btn btn-primary"
                    >
                      {executing === workflow._id ? (
                        "⏳ Executing..."
                      ) : (
                        "▶️ Execute Now"
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(workflow._id)}
                      className="btn btn-danger"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}