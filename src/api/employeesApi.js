import { request } from "./http";

export async function getEmployees(token) {
  const data = await request("/api/employees", { token });
  return data.employees;
}
