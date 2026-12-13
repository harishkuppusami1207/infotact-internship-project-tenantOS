import { request } from "./http";

export async function getProjects(token) {
  const data = await request("/api/projects", { token });
  return data.projects;
}
