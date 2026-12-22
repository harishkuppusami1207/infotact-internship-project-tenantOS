import { request } from "./http";

export async function fetchBranding() {
  const data = await request("/api/tenant/branding");
  return data.branding;
}