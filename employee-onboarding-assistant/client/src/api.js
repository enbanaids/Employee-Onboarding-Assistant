import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

export const getEmployees = () => api.get("/employees").then(r=>r.data);
export const createEmployee = (data) => api.post("/employees", data).then(r=>r.data);
export const updateTask = (employeeId, taskId, completed) =>
  api.patch(`/employees/${employeeId}/tasks/${taskId}`, {completed}).then(r=>r.data);

export const getResources = () => api.get("/resources").then(r=>r.data);
export const createResource = (data) => api.post("/resources", data).then(r=>r.data);

export const askAI = (question) => api.post("/ai/ask", {question}).then(r=>r.data);
export const getSuggestions = () => api.get("/ai/suggestions").then(r=>r.data);
