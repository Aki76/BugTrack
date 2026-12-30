import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Folders,
  Bug,
  ClipboardCheck,
  Users,
  ChartNoAxesColumn,
  Activity,
  LogOut,
  PanelLeft,
  ChevronRight,
  Search,
  Bell,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.js";
import ThemePicker from "./ThemePicker.jsx";
import { Logo, Avatar } from "./Common.jsx";

const links = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/projects", label: "Projects", icon: Folders },
  { path: "/bugs", label: "Bugs", icon: Bug },
  { path: "/testcases", label: "Test cases", icon: ClipboardCheck },
  { path: "/reports", label: "Reports", icon: ChartNoAxesColumn },
  { path: "/activity", label: "Activity", icon: Activity },
  { path: "/users", label: "Users", icon: Users },
];

export default function Layout({ children }) {
  const { user, run, signOut } = useWorkspace();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const currentPage = links.find((link) => pathname.startsWith(link.path));

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname, search]);

  function searchBugs(event) {
    event.preventDefault();
    const query = event.currentTarget.elements.q.value;
    navigate("/bugs?q=" + encodeURIComponent(query));
  }

  return (
    <div className={menuOpen ? "shell toggle" : "shell"}>
      <aside>
        <Logo />
        <small>Workspace</small>
        {links.map(({ path, label, icon: Icon }) => {
          if (path === "/users" && user.role !== "Admin") return null;
          return (
            <React.Fragment key={path}>
              {path === "/users" && <small>Administration</small>}
              <NavLink to={path}>
                <Icon />
                {label}
              </NavLink>
            </React.Fragment>
          );
        })}
        <div className="bottom">
          <Link to="/profile">
            <Avatar name={user.name} />
            <div>
              {user.name}
              <p>{user.role}</p>
            </div>
          </Link>
          <button title="Sign out" onClick={() => run(signOut)}>
            <LogOut />
          </button>
        </div>
      </aside>
      <main>
        <header>
          <button
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <PanelLeft />
          </button>
          <span>Workspace</span>
          <ChevronRight size={14} />
          <b>{currentPage?.label || "Profile"}</b>
          <form onSubmit={searchBugs}>
            <Search size={17} />
            <input
              name="q"
              aria-label="Search bugs"
              placeholder="Search bugs…"
            />
          </form>
          <ThemePicker userId={user._id} />
          <Link to="/activity" aria-label="Activity">
            <Bell size={20} />
          </Link>
          <Link to="/profile">
            <Avatar name={user.name} />
          </Link>
        </header>
        <article key={pathname + search}>{children}</article>
      </main>
    </div>
  );
}
