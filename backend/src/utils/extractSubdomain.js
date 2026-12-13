// A valid subdomain: letters, numbers, hyphens. Cannot start or end with a hyphen.
const VALID_SUBDOMAIN = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
const RESERVED = ["www"];

export function extractSubdomain(hostname, baseDomain) {
  const host = (hostname || "").toLowerCase();
  const suffix = `.${baseDomain.toLowerCase()}`;

  // "localhost" alone, or a totally different domain -> no company part
  if (!host.endsWith(suffix)) {
    return { subdomain: null, reason: "NO_SUBDOMAIN" };
  }

  const sub = host.slice(0, -suffix.length); // "abc.localhost" -> "abc"

  if (RESERVED.includes(sub)) {
    return { subdomain: null, reason: "NO_SUBDOMAIN" };
  }
  if (!VALID_SUBDOMAIN.test(sub)) {
    return { subdomain: null, reason: "INVALID_SUBDOMAIN" }; // e.g. "a.b", "-bad"
  }
  return { subdomain: sub, reason: null };
}
