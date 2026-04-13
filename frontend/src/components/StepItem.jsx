export default function StepItem({ step, index, onUpdate, onRemove, stepCount }) {
  const handleTypeChange = (newType) => {
    const params = newType === "DELAY" ? { duration: 1000 } : {};
    onUpdate({ type: newType, params });
  };

  const handleParamsChange = (key, value) => {
    onUpdate({
      params: {
        ...step.params,
        [key]: value,
      },
    });
  };

  return (
    <div className="step-item">
      <div className="step-header">
        <span className="step-number">Step {index + 1}</span>
        {stepCount > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="btn btn-danger btn-sm"
          >
            Delete
          </button>
        )}
      </div>

      <div className="step-content">
        <div className="form-group">
          <label>Step Type *</label>
          <select
            value={step.type}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="form-select"
          >
            <option value="ACTION">Action (Process)</option>
            <option value="DELAY">Delay (Wait)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Step Name *</label>
          <input
            type="text"
            placeholder="e.g., Fetch Data, Send Email"
            value={step.name}
            onChange={(e) => onUpdate({ name: e.target.value })}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <input
            type="text"
            placeholder="Optional: Describe what this step does"
            value={step.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            className="form-input"
          />
        </div>

        {step.type === "DELAY" && (
          <div className="form-group">
            <label>Duration (milliseconds) *</label>
            <input
              type="number"
              min="100"
              step="100"
              placeholder="e.g., 2000 for 2 seconds"
              value={step.params.duration || ""}
              onChange={(e) =>
                handleParamsChange("duration", Number(e.target.value))
              }
              className="form-input"
            />
            {step.params.duration && (
              <small className="help-text">
                ≈ {step.params.duration / 1000} seconds
              </small>
            )}
          </div>
        )}
      </div>
    </div>
  );
}