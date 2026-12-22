import { useAuth } from "../context/AuthContext";
import useDashboard from "../hooks/usedashboard";
import useEditors from "../hooks/useEditors";
import { can } from "../utils/permissions";
import AppLayout from "../components/AppLayout";
import Icon from "../components/Icon";
import Avatar from "../components/Avatar";
import ProjectBarChart from "../components/ProjectBarChart";
import TaskDonut from "../components/TaskDonut";
import { taskStatusOptions } from "../components/forms";
import "../styles/dashboard.css";
import "../styles/app.css";

const cap = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "-";
const fmtShort = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: "2-digit", month: "short" }) : "-");
const fmtDateTime = (d) =>
  new Date(d).toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const PROJECT_STATUS = { planning: "Planning", active: "On progress", completed: "Completed", on_hold: "On hold" };
const TASK_STATUS = { todo: "To do", in_progress: "In progress", done: "Done" };

export default function DashboardPage({ tenant }) {
  const { user } = useAuth();
  const { data, error, reload } = useDashboard();
  const { newProject, newTask, patchTask, actionError, modal } = useEditors(data, reload);
  const canProjects = can(user?.role, "projects.manage");
  const canTasks = can(user?.role, "tasks.assign");

  const pill = data ? (
    <span className="pill-msg">
      <Icon name="message" size={15} /> {data.stats.openTasks} open tasks
    </span>
  ) : null;

  const shell = (content) => (
    <AppLayout title={`${tenant.companyName} Overview`} headerExtra={pill}>
      {content}
      {modal}
    </AppLayout>
  );

  if (error) return shell(<main className="content"><div className="panel"><p>{error.message}</p></div></main>);
  if (!data) return shell(<main className="content"><p className="muted">Loading dashboard...</p></main>);

  const inProgress = data.upcomingTasks.filter((t) => t.status === "in_progress");
  const todo = data.upcomingTasks.filter((t) => t.status === "todo");
  const count = Object.fromEntries(data.tasksByStatus.map((t) => [t.status, t.count]));
  const avgProgress = data.projects.length
    ? Math.round(data.projects.reduce((s, p) => s + p.progress, 0) / data.projects.length)
    : 0;
  const current = data.projects.find((p) => p.status === "active") || data.projects[0];

  return shell(
    <main className="content grid">
      {/* ---------- Duties ---------- */}
      <section className="panel area-duties">
        <h2>Duties</h2>

        <div className="duty duty-blue">
          <div className="duty-head"><span className="duty-dot blue" /> In progress <b>{count.in_progress || 0}</b></div>
          {inProgress.length === 0 && <p className="muted">Nothing in progress.</p>}
          {inProgress.map((t, i) => (
            <div key={t.id} className={`duty-item ${i === 0 ? "active" : ""}`}>
              <div className="duty-title">{t.title}</div>
              <div className="duty-meta">{t.assignee} · due {fmtShort(t.dueDate)}</div>
            </div>
          ))}
        </div>

        <div className="duty duty-green">
          <div className="duty-head"><span className="duty-dot green" /> To do <b>{count.todo || 0}</b></div>
          {todo.length === 0 && <p className="muted">Nothing waiting.</p>}
          {todo.map((t) => (
            <div key={t.id} className="duty-row">
              <span>{t.title}</span>
              <span className="duty-num">{fmtShort(t.dueDate)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Project progress (bar chart) ---------- */}
      <section className="panel area-chart">
        <h2>Project progress</h2>
        <div className="big-number">
          {avgProgress}% <span className="chip-green">average</span>
        </div>
        <ProjectBarChart projects={data.projects} />
      </section>

      {/* ---------- Current project ---------- */}
      <section className="panel area-project">
        <h2>Current Project</h2>
        {current ? (
          <>
            <div className="kv">
              <div>
                <div className="k">Project name</div>
                <div className="v"><Icon name="folder" size={15} /> {current.name}</div>
              </div>
              <div>
                <div className="k">Status</div>
                <div className="v"><span className="chip-outline green">{PROJECT_STATUS[current.status]}</span></div>
              </div>
              <div>
                <div className="k">Project manager</div>
                <div className="v"><Avatar name={current.owner} size={20} /> {current.owner || "-"}</div>
              </div>
              <div>
                <div className="k">Due date</div>
                <div className="v">{fmtDate(current.dueDate)}</div>
              </div>
            </div>
            <div className="k">Team</div>
            <div className="avatar-row">
              {data.team.slice(0, 5).map((u) => <Avatar key={u.id} name={u.name} size={26} />)}
              <span className="muted">{data.team.length} people</span>
            </div>
            <div className="k" style={{ marginTop: 14 }}>Progress {current.progress}%</div>
            <div className="bar"><div className="bar-fill" style={{ width: `${current.progress}%` }} /></div>
          </>
        ) : (
          <p className="muted">No projects yet.</p>
        )}
      </section>

      {/* ---------- Tasks donut ---------- */}
      <section className="panel area-tasks">
        <h2>Tasks</h2>
        <TaskDonut tasksByStatus={data.tasksByStatus} />
      </section>

      {/* ---------- Team list ---------- */}
      <section className="panel area-team">
        <div className="panel-head">
          <h2>List Employee</h2>
          <span className="muted">{data.team.length} members</span>
        </div>
        <ul className="people">
          {data.team.map((u) => (
            <li key={u.id}>
              <Avatar name={u.name} size={34} />
              <div>
                <div className="p-name">{u.name}</div>
                <div className="p-role">{cap(u.role)}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Task schedule table ---------- */}
      <section className="panel area-schedule">
        <h2>Task Schedule</h2>
        <p className="muted">Upcoming open tasks for your team</p>
        <div className="row-actions">
          {canProjects && <button className="btn btn-primary" onClick={newProject}>New project</button>}
          {canTasks && <button className="btn btn-primary" onClick={newTask}>New task</button>}
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Task</th><th>Due</th><th>Priority</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.upcomingTasks.map((t) => (
                <tr key={t.id}>
                  <td><span className="cell-name"><Avatar name={t.assignee} size={22} /> {t.assignee}</span></td>
                  <td>{t.title}</td>
                  <td>{fmtShort(t.dueDate)}</td>
                  <td><span className={`chip-outline pr-${t.priority}`}>{cap(t.priority)}</span></td>
                  <td>
                    {canTasks ? (
                      <select aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => patchTask(t.id, { status: e.target.value })}>
                        {taskStatusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : TASK_STATUS[t.status]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Recent activity ---------- */}
      <section className="panel area-activity">
        <h2>Recent activity</h2>
        <ul className="activity">
          {data.recentActivity.map((a) => (
            <li key={a.id}>
              <Avatar name={a.userName} size={28} />
              <div>
                <div>{a.message}</div>
                <div className="muted">{a.userName} · {fmtDateTime(a.createdAt)}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
