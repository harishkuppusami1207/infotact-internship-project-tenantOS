const API_PORT = import.meta.env.VITE_API_PORT || 5000;

// Same subdomain, backend port: abc.localhost:5173 -> abc.localhost:5000
export function apiBase() {
  return `${window.location.protocol}//${window.location.hostname}:${API_PORT}`;
}

export async function request(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${apiBase()}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error("Cannot reach the server.");
    err.code = "NETWORK_ERROR";
    throw err;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || "Request failed.");
    err.code = data.code || "REQUEST_FAILED";
    err.status = res.status;
    throw err;
  }
  return data;
}
