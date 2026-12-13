import { request } from "./http";

export function loginRequest(email, password) {
  return request("/api/auth/login", { method: "POST", body: { email, password } });
}

export async function getMe(token) {
  const data = await request("/api/auth/me", { token });
  return data.user;
}
