import { useState } from "react";
import StepItem from "./StepItem";
import { createWorkflow } from "../services/api";

export default function WorkflowForm({ onSuccess }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const addStep = () => {
    setSteps([
      ...steps,
      {
        type: "ACTION",
        name: "",
        description: "",
        params: {},
      },
    ]);
  };

  const updateStep = (index, updates) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], ...updates };
    setSteps(newSteps);
  };

  const removeStep = (index) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const validate = () => {
    if (!name.trim()) {
      return "Workflow name is required";
    }
    if (steps.length === 0) {
      return "Add at least one step";
    }

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (!step.name.trim()) {
        return `Step ${i + 1}: Name is required`;
      }
      if (step.type === "DELAY") {
        if (!step.params.duration || step.params.duration <= 0) {
          return `Step ${i + 1}: DELAY requires duration in milliseconds`;
        }
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const response = await createWorkflow({
        name,
        description,
        steps,
      });

      if (response.success) {
        setSuccess(`Workflow "${name}" created successfully!`);
        setName("");
        setDescription("");
        setSteps([]);
        setTimeout(() => setSuccess(""), 3000);
        if (onSuccess) onSuccess();
      } else {
        setError(response.message || "Failed to create workflow");
      }
    } catch (err) {
      setError(err.message || "Error creating workflow");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <div className="form-header">
        <h2>📋 Create New Workflow</h2>
        <p>Build automated workflows by chaining multiple steps together</p>
      </div>

      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-group">
          <label htmlFor="workflow-name">Workflow Name *</label>
          <input
            id="workflow-name"
            type="text"
            value={name}
            placeholder="e.g., Daily Report Generator"
            onChange={(e) => setName(e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="workflow-desc">Description</label>
          <textarea
            id="workflow-desc"
            value={description}
            placeholder="Add a description of what this workflow does..."
            onChange={(e) => setDescription(e.target.value)}
            className="form-textarea"
            rows="3"
          />
        </div>

        <div className="steps-section">
          <div className="section-header">
            <h3>Workflow Steps ({steps.length})</h3>
            <button type="button" onClick={addStep} className="btn btn-secondary">
              ➕ Add Step
            </button>
          </div>

          {steps.length === 0 && (
            <div className="empty-state">
              <p>No steps added yet. Click "Add Step" to begin.</p>
            </div>
          )}

          {steps.map((step, index) => (
            <StepItem
              key={index}
              index={index}
              step={step}
              onUpdate={(updates) => updateStep(index, updates)}
              onRemove={() => removeStep(index)}
              stepCount={steps.length}
            />
          ))}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? "Creating..." : "💾 Create Workflow"}
          </button>
          <button
            type="reset"
            onClick={() => {
              setName("");
              setDescription("");
              setSteps([]);
              setError("");
            }}
            className="btn btn-tertiary"
          >
            Clear Form
          </button>
        </div>
      </form>
    </div>
  );
}