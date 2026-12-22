import { request } from "./http";

const send = (method, path, token, body) => request(path, { method, token, body });

export const getTasks = (token) => send("GET", "/api/tasks", token).then((d) => d.tasks);

export const createProject = (token, body) => send("POST", "/api/projects", token, body);
export const updateProject = (token, id, body) => send("PATCH", `/api/projects/${id}`, token, body);
export const deleteProject = (token, id) => send("DELETE", `/api/projects/${id}`, token);

export const createTask = (token, body) => send("POST", "/api/tasks", token, body);
export const updateTask = (token, id, body) => send("PATCH", `/api/tasks/${id}`, token, body);

export const createEmployee = (token, body) => send("POST", "/api/employees", token, body);
export const updateEmployee = (token, id, body) => send("PATCH", `/api/employees/${id}`, token, body);
export const deleteEmployee = (token, id) => send("DELETE", `/api/employees/${id}`, token);

export const updateSettings = (token, body) => send("PATCH", "/api/tenant/settings", token, body).then((d) => d.branding);