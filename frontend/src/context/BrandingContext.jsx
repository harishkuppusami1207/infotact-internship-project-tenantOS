import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchBranding } from "../api/brandingApi";
import { buildPalette, isHex } from "../utils/color";

// ---------------------------------------------------------------------------
// BrandingProvider (Week 2: Dynamic Theming)
//   1. fetches the current company's brand settings from the API
//   2. writes them into CSS variables on <html>  (--primary, --primary-soft, ...)
//   3. shares { primaryColor, logoUrl, companyName, tagline } through context
// The page title and favicon follow the company too.
// ---------------------------------------------------------------------------

const DEFAULT_BRANDING = {
  companyName: "TenantOS",
  primaryColor: "#2563eb",
  logoUrl: "",
  tagline: "",
};

// localStorage is per origin (abc.localhost vs xyz.localhost), so each company
// keeps its own copy. It only avoids a flash of the wrong colour on reload; the
// API answer always replaces it.
const CACHE_KEY = "tenantos_branding";

function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (saved && isHex(saved.primaryColor)) return { ...DEFAULT_BRANDING, ...saved };
  } catch {}
  return null;
}
function writeCache(branding) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(branding));
  } catch {}
}

function applyTheme(branding) {
  const root = document.documentElement;
  const palette = buildPalette(isHex(branding.primaryColor) ? branding.primaryColor : DEFAULT_BRANDING.primaryColor);
  Object.entries(palette).forEach(([name, value]) => root.style.setProperty(name, value));

  document.title = branding.companyName ? `${branding.companyName} | TenantOS` : "TenantOS";

  // Favicon follows the company logo when there is one
  if (branding.logoUrl) {
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = branding.logoUrl;
  }
}

const BrandingContext = createContext({ ...DEFAULT_BRANDING, status: "loading" });

export function BrandingProvider({ children }) {
  const cached = useMemo(readCache, []);
  const [branding, setBranding] = useState(cached || DEFAULT_BRANDING);
  const [status, setStatus] = useState(cached ? "ready" : "loading");

  // Apply whatever we have right away (cache or defaults)
  useEffect(() => {
    applyTheme(branding);
  }, [branding]);

  useEffect(() => {
    let cancelled = false;
    fetchBranding()
      .then((fresh) => {
        if (cancelled) return;
        const next = { ...DEFAULT_BRANDING, ...fresh };
        setBranding(next);
        writeCache(next);
        setStatus("ready");
      })
      .catch(() => {
        // Branding is cosmetic: if it fails, the app still works with the default theme
        if (!cancelled) setStatus("ready");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Used by the Settings page: apply a new branding object straight away
  const update = useCallback((fresh) => {
    const next = { ...DEFAULT_BRANDING, ...fresh };
    setBranding(next);
    writeCache(next);
  }, []);

  const value = useMemo(() => ({ ...branding, status, update }), [branding, status, update]);

  // Wait for the first answer so users never see the wrong company colour
  if (status === "loading") return <div className="card"><p>Loading company...</p></div>;

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  return useContext(BrandingContext);
}