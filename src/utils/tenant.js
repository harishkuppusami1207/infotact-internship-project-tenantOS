const BASE_DOMAIN = import.meta.env.VITE_BASE_DOMAIN || "localhost";

// window.location.host looks like "abc.localhost:5173"
export function getSubdomain() {
  const host = window.location.host;
  const hostname = host.split(":")[0].toLowerCase(); // remove the port -> "abc.localhost"
  const suffix = `.${BASE_DOMAIN}`;

  if (!hostname.endsWith(suffix)) return null;       // plain "localhost" -> no company

  const sub = hostname.slice(0, -suffix.length);     // "abc.localhost" -> "abc"
  if (!sub || sub === "www" || sub.includes(".")) return null;

  return sub;
}
