import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getProjects } from "../api/projectsApi";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import "../styles/dashboard.css";

const STATUS_LABEL = { planning: "Planning", active: "On progress", completed: "Completed", on_hold: "On hold" };
const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "On progress" },
  { key: "planning", label: "Planning" },
  { key: "on_hold", label: "On hold" },
  { key: "completed", label: "Completed" },
];
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "-";

export default function ProjectsPage({ tenant }) {
  const { token, logout } = useAuth();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("all");

  useEffect(() => {
    let cancelled = false;
    getProjects(token)
      .then((list) => {
        if (!cancelled) setProjects(list);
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

  const shown = (projects || []).filter((p) => tab === "all" || p.status === tab);

  return (
    <AppLayout title="Projects">
      <main className="content">
        <div className="toolbar">
          <div>
            <h2 className="page-sub">{tenant.companyName} projects</h2>
            <p className="muted">{projects ? `${projects.length} projects` : "Loading..."}</p>
          </div>
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key} role="tab" aria-selected={tab === t.key}
                className={`tab ${tab === t.key ? "on" : ""}`} onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="form-error">{error.message}</p>}

        <div className="project-grid">
          {shown.map((p) => (
            <article className="panel project-card" key={p.id}>
              <div className="project-top">
                <h3>{p.name}</h3>
                <span className={`chip-outline st-${p.status}`}>{STATUS_LABEL[p.status]}</span>
              </div>
              <div className="k">Project manager</div>
              <div className="v"><Avatar name={p.owner} size={22} /> {p.owner || "-"}</div>
              <div className="k" style={{ marginTop: 12 }}>Due date</div>
              <div className="v">{fmtDate(p.dueDate)}</div>
              <div className="progress-line">
                <span className="k">Progress</span><span className="v">{p.progress}%</span>
              </div>
              <div className="bar"><div className="bar-fill" style={{ width: `${p.progress}%` }} /></div>
            </article>
          ))}
          {projects && shown.length === 0 && <p className="muted">No projects in this group.</p>}
        </div>
      </main>
    </AppLayout>
  );
}
