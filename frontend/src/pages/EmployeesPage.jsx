import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getEmployees } from "../api/employeesApi";
import { createEmployee, updateEmployee, deleteEmployee } from "../api/resourcesApi";
import { can } from "../utils/permissions";
import FormModal from "../components/FormModal";
import { employeeFields } from "../components/forms";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import "../styles/dashboard.css";
import "../styles/app.css";

const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "-";

export default function EmployeesPage({ tenant }) {
  const { token, logout, user } = useAuth();
  const details = can(user?.role, "employees.viewDetails");
  const canManage = can(user?.role, "employees.manage");
  const canAssignRole = can(user?.role, "roles.assign");
  const canDelete = can(user?.role, "employees.delete");
  const [editing, setEditing] = useState(null); // {} = new employee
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

  const reload = async () => setEmployees(await getEmployees(token));

  async function save(v) {
    if (editing.id) await updateEmployee(token, editing.id, v);
    else await createEmployee(token, v);
    await reload();
  }

  async function remove(e) {
    if (!window.confirm(`Delete ${e.name}?`)) return;
    try {
      await deleteEmployee(token, e.id);
      await reload();
    } catch (err) {
      setError(err);
    }
  }

  const q = query.trim().toLowerCase();
  const shown = (employees || []).filter((e) => `${e.name} ${e.email || ""} ${e.role}`.toLowerCase().includes(q));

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
              className="search-input" type="search" placeholder={details ? "Search name, email or role" : "Search name or role"}
              value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search employees"
            />
          </div>

          {error && <p className="form-error">{error.message}</p>}
          {canManage && <button className="btn btn-primary" onClick={() => setEditing({})}>Add employee</button>}

          {employees && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Name</th>{details && <th>Email</th>}<th>Role</th>{details && <><th>Status</th><th>Joined</th></>}{canManage && <th>Actions</th>}</tr>
                </thead>
                <tbody>
                  {shown.map((e) => (
                    <tr key={e.id}>
                      <td><span className="cell-name"><Avatar name={e.name} size={28} /> {e.name}</span></td>
                      {details && <td>{e.email}</td>}
                      <td><span className={`chip-outline role-${e.role}`}>{cap(e.role)}</span></td>
                      {details && (
                        <>
                          <td><span className={`chip-outline ${e.status === "active" ? "green" : "st-on_hold"}`}>{cap(e.status)}</span></td>
                          <td>{fmtDate(e.joinedAt)}</td>
                        </>
                      )}
                      {canManage && (
                        <td>
                          {(canAssignRole || e.role === "viewer") && <button className="link-btn" onClick={() => setEditing(e)}>Edit</button>}
                          {canDelete && e.id !== user.id && <button className="link-btn danger" onClick={() => remove(e)}>Delete</button>}
                        </td>
                      )}
                    </tr>
                  ))}
                  {shown.length === 0 && (
                    <tr><td colSpan="6" className="muted">No employees match "{query}".</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      {editing && (
        <FormModal
          title={editing.id ? "Edit employee" : "Add employee"}
          fields={employeeFields({ isNew: !editing.id, canAssignRole })}
          initial={editing} onClose={() => setEditing(null)} onSubmit={save}
        />
      )}
    </AppLayout>
  );
}
