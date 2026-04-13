// App.jsx
import { useState } from "react";
import WorkflowForm from "./components/WorkflowForm";
import WorkflowList from "./components/WorkflowList";
import Logs from "./components/Logs";
import "./App.css";

export default function App() {
  const [currentSection, setCurrentSection] = useState("create");
  const [currentExecution, setCurrentExecution] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleWorkflowCreated = () => {
    setRefreshTrigger((prev) => prev + 1);
    setCurrentSection("list");
  };

  const handleWorkflowExecuted = (executionData) => {
    setCurrentExecution(executionData);
    setCurrentSection("logs");
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🚀 Workflow Automation Tool</h1>
          <p>Create and execute automated workflows with ease</p>
        </div>
      </header>

      <nav className="app-nav">
        <div className="nav-container">
          <button
            className={`nav-button ${currentSection === "create" ? "active" : ""}`}
            onClick={() => setCurrentSection("create")}
          >
            <span className="nav-icon">📝</span>
            <span className="nav-label">Create Workflow</span>
          </button>
          <button
            className={`nav-button ${currentSection === "list" ? "active" : ""}`}
            onClick={() => setCurrentSection("list")}
          >
            <span className="nav-icon">📋</span>
            <span className="nav-label">My Workflows</span>
          </button>
          <button
            className={`nav-button ${currentSection === "logs" ? "active" : ""}`}
            onClick={() => setCurrentSection("logs")}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-label">Execution Logs</span>
          </button>
        </div>
      </nav>

      <main className="app-main">
        <div className="container">
          <div className="content-section">
            {currentSection === "create" && (
              <div className="section-wrapper">
                <WorkflowForm onSuccess={handleWorkflowCreated} />
              </div>
            )}

            {currentSection === "list" && (
              <div className="section-wrapper">
                <WorkflowList
                  onExecutionStart={handleWorkflowExecuted}
                  refreshTrigger={refreshTrigger}
                />
              </div>
            )}

            {currentSection === "logs" && (
              <div className="section-wrapper">
                <Logs execution={currentExecution} />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>© 2026 MERN Workflow System • Automate Your Tasks</p>
      </footer>
    </div>
  );
}