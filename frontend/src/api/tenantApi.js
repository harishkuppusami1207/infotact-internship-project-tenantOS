import { request } from "./http";

export async function resolveTenant() {
  const data = await request("/api/tenant/resolve");
  return data.tenant;
}
