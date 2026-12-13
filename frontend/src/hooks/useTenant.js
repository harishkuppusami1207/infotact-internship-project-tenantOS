import { useEffect, useState } from "react";
import { getSubdomain } from "../utils/tenant";
import { resolveTenant } from "../api/tenantApi";

export default function useTenant() {
  const subdomain = getSubdomain();
  const [state, setState] = useState({
    status: subdomain ? "loading" : "none",
    tenant: null,
    error: null,
  });

  useEffect(() => {
    if (!subdomain) return;
    let cancelled = false;

    resolveTenant()
      .then((tenant) => {
        if (!cancelled) setState({ status: "ready", tenant, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: "error", tenant: null, error });
      });

    return () => {
      cancelled = true;
    };
  }, [subdomain]);

  return state;
}
