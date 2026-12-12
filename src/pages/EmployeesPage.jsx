import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getEmployees } from "../api/employeesApi";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import "../styles/dashboard.css";

const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "-";

export default function EmployeesPage({ tenant }) {
  const { token, logout } = useAuth();
  const [employees, setEmployees] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    getEmployees(token)
      .then((list) => {
        if (!cancelled) setEmployees(list);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          logout();
          return;
        }
        setError(err);
      });
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const q = query.trim().toLowerCase();
  const shown = (employees || []).filter((e) => `${e.name} ${e.email} ${e.role}`.toLowerCase().includes(q));

  return (
    <AppLayout title="Employees">
      <main className="content">
        <section className="panel">
          <div className="toolbar">
            <div>
              <h2>{tenant.companyName} team</h2>
              <p className="muted">{employees ? `${employees.length} employees` : "Loading..."}</p>
            </div>
            <input
              className="search-input" type="search" placeholder="Search name, email or role"
              value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search employees"
            />
          </div>

          {error && <p className="form-error">{error.message}</p>}

          {employees && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr>
                </thead>
                <tbody>
                  {shown.map((e) => (
                    <tr key={e.id}>
                      <td><span className="cell-name"><Avatar name={e.name} size={28} /> {e.name}</span></td>
                      <td>{e.email}</td>
                      <td><span className={`chip-outline role-${e.role}`}>{cap(e.role)}</span></td>
                      <td><span className={`chip-outline ${e.status === "active" ? "green" : "st-on_hold"}`}>{cap(e.status)}</span></td>
                      <td>{fmtDate(e.joinedAt)}</td>
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr><td colSpan="5" className="muted">No employees match "{query}".</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </AppLayout>
  );
}
