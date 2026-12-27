import { request } from "./http";

export async function getProjects(token) {
  const data = await request("/api/projects", { token });
  return data.projects;
}

export async function getProjectById(id, token) {
  const data = await request(`/api/projects/${id}`, { token });
  return data.project;
}