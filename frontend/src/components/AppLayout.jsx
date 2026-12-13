import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import Icon from "./Icon";
import Avatar from "./Avatar";

// Every logged-in page uses this: sidebar on the left, header on top.
export default function AppLayout({ title, headerExtra, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <Sidebar onLogout={logout} />
      <div className="app-main">
        <header className="header">
          <h1>{title}</h1>
          <div className="header-right">
            <button className="icon-btn" aria-label="Search" title="Not available yet"><Icon name="search" /></button>
            <button className="icon-btn" aria-label="Notifications" title="Not available yet"><Icon name="bell" /></button>
            {headerExtra}
            {user && (
              <span className="user-chip">
                <Avatar name={user.name} size={30} />
                <span>
                  <span className="user-name">{user.name}</span>
                  <span className="role">{user.role}</span>
                </span>
              </span>
            )}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
