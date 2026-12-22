import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { can } from "../utils/permissions";

// Items with "to" are real pages. Items without it are placeholders for later weeks.
const MAIN = [
  { label: "Overview", icon: "grid", to: "/dashboard" },
  { label: "Projects", icon: "folder", to: "/projects" },
  { label: "Employees", icon: "users", to: "/employees" },
  { label: "Schedule", icon: "calendar" },
  { label: "Document", icon: "file" },
];
const OTHER = [
  { label: "Profile", icon: "user" },
  { label: "Setting", icon: "sliders" },
  { label: "Support", icon: "help" },
];

function Item({ item }) {
  if (item.to) {
    return (
      <NavLink to={item.to} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
        <Icon name={item.icon} size={17} />
        <span>{item.label}</span>
      </NavLink>
    );
  }
  return (
    <div className="nav-item" title="Coming in a later week" aria-disabled="true">
      <Icon name={item.icon} size={17} />
      <span>{item.label}</span>
    </div>
  );
}

export default function Sidebar({ onLogout }) {
  const { user } = useAuth();
  const other = OTHER.map((i) =>
    i.label === "Setting" && can(user?.role, "settings.manage") ? { ...i, to: "/settings" } : i
  );
  return (
    <aside className="sidebar">
      <div className="sidebar-logo"><Logo /></div>
      <nav>
        {MAIN.map((i) => <Item key={i.label} item={i} />)}
        <hr />
        {other.map((i) => <Item key={i.label} item={i} />)}
      </nav>
      <button className="nav-item logout" onClick={onLogout}>
        <Icon name="logout" size={17} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
