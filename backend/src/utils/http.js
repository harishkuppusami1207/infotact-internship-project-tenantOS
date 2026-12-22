export const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export const fail = (res, status, code, message) => res.status(status).json({ success: false, code, message });

// Copies only allowed fields, and only plain strings/numbers/null (blocks operator injection)
export function pick(body, keys) {
  const out = {};
  for (const key of keys) {
    const value = body?.[key];
    if (value === undefined) continue;
    if (value !== null && !["string", "number"].includes(typeof value)) {
      throw Object.assign(new Error(`Invalid value for ${key}.`), { status: 400 });
    }
    out[key] = value;
  }
  return out;
}
