// Small colour helpers. Input must be a 6-digit hex like "#0f766e".
const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHex(value) {
  return typeof value === "string" && HEX.test(value);
}

function toRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function toHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}

// mix(color, white, 0.9) -> very light tint of the colour
export function mix(hex, otherHex, weightOfOther) {
  const a = toRgb(hex);
  const b = toRgb(otherHex);
  return toHex(a.map((v, i) => v * (1 - weightOfOther) + b[i] * weightOfOther));
}

// WCAG relative luminance, used to choose readable text on top of the brand colour
function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function readableTextOn(hex) {
  return luminance(hex) > 0.5 ? "#111827" : "#ffffff";
}

// Everything the UI needs, derived from the one primary colour
export function buildPalette(primary) {
  return {
    "--primary": primary,
    "--primary-dark": mix(primary, "#000000", 0.15),
    "--primary-soft": mix(primary, "#ffffff", 0.9),
    "--primary-ring": primary + "33",       // 20% opacity, for focus outlines
    "--primary-contrast": readableTextOn(primary),
  };
}