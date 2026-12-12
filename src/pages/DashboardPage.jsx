import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboard } from "../api/dashboardApi";
import AppLayout from "../components/AppLayout";
import Icon from "../components/Icon";
import Avatar from "../components/Avatar";
import ProjectBarChart from "../components/ProjectBarChart";
import TaskDonut from "../components/TaskDonut";
import "../styles/dashboard.css";

const titleCase = (value = "") => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const shortDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { day: "2-digit", month: "short" }) : "—";
const PROJECT_STATUS = { planning: "Planning", active: "On progress", completed: "Completed", on_hold: "On hold" };

function PanelTitle({ title, subtitle, action }) {
  return <div className="ref-panel-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}
function Empty({ children }) { return <div className="ref-empty">{children}</div>; }

function Loading({ tenant }) {
  return <AppLayout title="Employee Overview"><main className="ref-dashboard"><div className="ref-loading"><span/><span/><div/><div/><div/></div></main></AppLayout>;
}

export default function DashboardPage({ tenant }) {
  const { token, logout, user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true); setError(null);
    try { setData(await getDashboard(token)); }
    catch (err) {
      if (err.status === 401 || err.status === 403) { logout(); return; }
      setError(err);
    } finally { setBusy(false); }
  }, [token, logout]);
  useEffect(() => { refresh(); }, [refresh]);

  const model = useMemo(() => {
    if (!data) return null;
    const projects = data.projects || [];
    const team = data.team || [];
    const tasks = data.upcomingTasks || [];
    const counts = Object.fromEntries((data.tasksByStatus || []).map((x) => [x.status, Number(x.count) || 0]));
    const totalTasks = Object.values(counts).reduce((a, b) => a + b, 0);
    const project = projects.find((x) => x.status === "active") || projects[0];
    return { projects, team, tasks, counts, totalTasks, project };
  }, [data]);

  if (!data && !error) return <Loading tenant={tenant} />;
  const tasksInProgress = model?.tasks.filter((x) => x.status === "in_progress") || [];
  const tasksTodo = model?.tasks.filter((x) => x.status === "todo") || [];
  const dateText = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  const headerActions = <Link className="ref-add-btn" to="/projects"><Icon name="plus" size={15}/> Add a project</Link>;

  return (
    <AppLayout title="Employee Overview" headerExtra={headerActions}>
      <main className="ref-dashboard">
        {error ? <section className="ref-error"><Icon name="alertCircle" size={24}/><h2>Dashboard unavailable</h2><p>{error.message || "Unable to load workspace data."}</p><button onClick={refresh} disabled={busy}><Icon name="refresh" size={15}/>{busy ? "Loading…" : "Try again"}</button></section> : <>
          <div className="ref-greeting"><div><span className="ref-kicker">INFOTACT SOLUTIONS <i/> WORKSPACE</span><h1>Welcome back, {user?.name?.split(" ")[0] || "there"}</h1><p>Here’s your team’s overview for {dateText}.</p></div><div className="ref-greeting-mark"><span>IS</span><i/><i/><i/></div></div>

          <section className="ref-top-grid">
            <article className="ref-panel ref-duties">
              <PanelTitle title="Duties" subtitle="Your team’s task board" action={<Link to="/projects" className="ref-icon-action" aria-label="View projects"><Icon name="arrowRight" size={16}/></Link>}/>
              <div className="ref-duty-block">
                <div className="ref-duty-heading"><span className="ref-dot blue"/> On progress <b>{model.counts.in_progress || 0}</b></div>
                {tasksInProgress.length ? tasksInProgress.slice(0, 3).map((task) => <div className="ref-duty-card blue-card" key={task.id}><strong>{task.title}</strong><small>{task.assignee || "Team member"} · Due {shortDate(task.dueDate)}</small></div>) : <Empty>No tasks are currently in progress.</Empty>}
              </div>
              <div className="ref-duty-block">
                <div className="ref-duty-heading"><span className="ref-dot green"/> To do <b>{model.counts.todo || 0}</b></div>
                {tasksTodo.length ? tasksTodo.slice(0, 3).map((task) => <div className="ref-duty-card green-card" key={task.id}><strong>{task.title}</strong><small>{task.assignee || "Team member"} · Due {shortDate(task.dueDate)}</small></div>) : <Empty>Nothing waiting to be started.</Empty>}
              </div>
            </article>

            <article className="ref-panel ref-analytics">
              <PanelTitle title="Performance" subtitle="Project progress overview" action={<span className="ref-pill">Live data</span>}/>
              <div className="ref-analytics-total"><strong>{model.projects.length}</strong><span>Projects</span><em>{model.projects.filter((x) => x.status === "completed").length} completed</em></div>
              {model.projects.length ? <ProjectBarChart projects={model.projects.slice(0, 7)}/> : <Empty>Project analytics will appear here.</Empty>}
              <div className="ref-server-block"><div><strong>Task status</strong><small>Overall workload</small></div>{model.totalTasks ? <TaskDonut tasksByStatus={data.tasksByStatus || []}/> : <Empty>No task data yet.</Empty>}</div>
            </article>

            <article className="ref-panel ref-current">
              <PanelTitle title="Current Project" subtitle="Your team’s focus" action={<Link to="/projects" className="ref-see-all">See all <Icon name="chevronRight" size={13}/></Link>}/>
              {model.project ? <>
                <div className="ref-project-name"><span className="ref-project-icon"><Icon name="folder" size={17}/></span><div><small>Project name</small><strong>{model.project.name}</strong></div></div>
                <div className="ref-project-status"><small>Status</small><span className={`ref-status status-${model.project.status}`}>{PROJECT_STATUS[model.project.status] || titleCase(model.project.status)}</span></div>
                <div className="ref-project-meta"><div><small>Project manager</small><strong>{model.project.owner || "Not assigned"}</strong></div><div><small>Team</small><strong>{model.team.length} people</strong></div><div><small>Due date</small><strong>{shortDate(model.project.dueDate)}</strong></div><div><small>Progress</small><strong>{Number(model.project.progress) || 0}%</strong></div></div>
                <div className="ref-progress"><span style={{width:`${Math.min(100,Math.max(0,Number(model.project.progress)||0))}%`}}/></div>
              </> : <Empty>No active projects yet. Add a project to see it here.</Empty>}
              <div className="ref-team-preview"><strong>Team members</strong><div className="ref-avatar-stack">{model.team.slice(0, 5).map((person) => <Avatar key={person.id} name={person.name} size={29}/>)}<span>{model.team.length} people</span></div></div>
            </article>
          </section>

          <section className="ref-bottom-grid">
            <article className="ref-panel ref-schedule">
              <PanelTitle title="Employee Schedule" subtitle="Upcoming assignments and due dates" action={<Link to="/projects" className="ref-add-small"><Icon name="plus" size={13}/> View projects</Link>}/>
              {model.tasks.length ? <div className="ref-table-wrap"><table className="ref-table"><thead><tr><th>Name</th><th>Task</th><th>Schedule</th><th>Priority</th><th>Status</th></tr></thead><tbody>{model.tasks.slice(0, 7).map((task) => <tr key={task.id}><td><span className="ref-person"><Avatar name={task.assignee || "Unassigned"} size={26}/>{task.assignee || "Unassigned"}</span></td><td>{task.title}</td><td>{shortDate(task.dueDate)}</td><td><span className={`ref-priority priority-${task.priority}`}>{titleCase(task.priority || "Normal")}</span></td><td><span className={`ref-status status-${task.status}`}>{titleCase(task.status)}</span></td></tr>)}</tbody></table></div> : <Empty>No upcoming tasks have been scheduled.</Empty>}
            </article>
            <article className="ref-panel ref-employees">
              <PanelTitle title="List Employee" subtitle="People in your workspace" action={<Link to="/employees" className="ref-see-all">See more <Icon name="chevronRight" size={13}/></Link>}/>
              {model.team.length ? <div className="ref-employee-list">{model.team.slice(0, 7).map((person) => <div className="ref-employee" key={person.id}><Avatar name={person.name} size={34}/><div><strong>{person.name}</strong><small>{titleCase(person.role || "Team member")}</small></div><span className="ref-member-dot"/></div>)}</div> : <Empty>No employees have been added yet.</Empty>}
            </article>
          </section>
          <footer className="ref-footer"><span>© {new Date().getFullYear()} Infotact Solutions</span><span>Teamwork, made clearer <b>✦</b></span></footer>
        </>}
      </main>
    </AppLayout>
  );
}
