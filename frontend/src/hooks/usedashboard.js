import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getDashboard } from "../api/dashboardApi";

// Loads the dashboard and can reload it after an edit.
export default function useDashboard() {
  const { token, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    return getDashboard(token)
      .then((d) => { setData(d); setError(null); })
      .catch((err) => {
        if (err.status === 401) return logout();
        setError(err);
      });
  }, [token, logout]);

  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}