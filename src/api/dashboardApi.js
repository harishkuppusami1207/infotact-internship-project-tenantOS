import { request } from "./http";

export function getDashboard(token) {
  return request("/api/dashboard", { token });
}
