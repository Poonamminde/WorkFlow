// src/services/api.js
const BASE_URL = "http://localhost:5000/api";

// Create a new workflow
export const createWorkflow = async (workflowData) => {
  try {
    const res = await fetch(`${BASE_URL}/workflow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(workflowData),
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error('Error creating workflow:', error);
    throw error;
  }
};

// Get all workflows
export const getWorkflows = async () => {
  try {
    const res = await fetch(`${BASE_URL}/workflow`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching workflows:', error);
    throw error;
  }
};

// Get a single workflow by ID
export const getWorkflowById = async (id) => {
  try {
    const res = await fetch(`${BASE_URL}/workflow/${id}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching workflow:', error);
    throw error;
  }
};

// Execute a workflow
export const executeWorkflow = async (id) => {
  try {
    const res = await fetch(`${BASE_URL}/workflow/${id}/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error('Error executing workflow:', error);
    throw error;
  }
};

// Get execution logs for a workflow
export const getExecutionLogs = async (workflowId, limit = 10, skip = 0) => {
  try {
    const res = await fetch(`${BASE_URL}/workflow/${workflowId}/logs?limit=${limit}&skip=${skip}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching execution logs:', error);
    throw error;
  }
};

// Delete a workflow
export const deleteWorkflow = async (id) => {
  try {
    const res = await fetch(`${BASE_URL}/workflow/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error('Error deleting workflow:', error);
    throw error;
  }
};